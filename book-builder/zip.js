// Small, bounded OOXML ZIP reader/writer. No remote converter or executable imports.
const encoder = new TextEncoder();
export const utf8 = value => encoder.encode(value);
export function crc32(bytes) {
  let crc = 0xffffffff;
  for (const b of bytes) {
    crc ^= b;
    for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}
export async function unzip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = n => view.getUint16(n, true), u32 = n => view.getUint32(n, true);
  let end = -1;
  for (let p = bytes.length - 22; p >= Math.max(0, bytes.length - 65557); p--) {
    if (u32(p) === 0x06054b50 && p + 22 + u16(p + 20) === bytes.length) { end = p; break; }
  }
  if (end < 0 || u16(end + 4) || u16(end + 6) || u16(end + 8) !== u16(end + 10)) throw Error('Choose a complete, standard .docx file.');
  const count = u16(end + 10), start = u32(end + 16), length = u32(end + 12);
  if (count > 4096 || start + length !== end) throw Error('This Word package is too large or unsupported.');
  const entries = new Map(); let p = start, total = 0;
  for (let i = 0; i < count; i++) {
    if (p + 46 > end || u32(p) !== 0x02014b50) throw Error('The Word package is damaged.');
    const flags = u16(p + 8), method = u16(p + 10), crc = u32(p + 16), packed = u32(p + 20), size = u32(p + 24);
    const nameLength = u16(p + 28), next = p + 46 + nameLength + u16(p + 30) + u16(p + 32), local = u32(p + 42);
    if (next > end) throw Error('The Word package directory is damaged.');
    const name = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nameLength));
    if (entries.has(name) || /(^\/|\\|(^|\/)\.\.(\/|$)|\x00)/.test(name) || local + 30 > start || u32(local) !== 0x04034b50) throw Error('The Word package contains an unsafe entry.');
    if (flags & 1 || ![0, 8].includes(method)) throw Error('Save an unlocked, standard .docx copy first.');
    if (/vbaproject\.bin$/i.test(name)) throw Error('Macro-enabled documents are not supported. Save a plain .docx copy.');
    const data = local + 30 + u16(local + 26) + u16(local + 28);
    const localName = new TextDecoder().decode(bytes.subarray(local + 30, local + 30 + u16(local + 26)));
    if (localName !== name || u16(local + 8) !== method || data + packed > start) throw Error('The Word package contains inconsistent entries.');
    total += size;
    if (size > 32 * 1024 * 1024 || total > 80 * 1024 * 1024) throw Error('This Word package expands beyond the reading limit. Split it into smaller documents.');
    entries.set(name, {method, crc, size, data, packed}); p = next;
  }
  if (p !== end) throw Error('The Word package directory is damaged.');
  return {
    names: [...entries.keys()],
    async read(name) {
      const e = entries.get(name); if (!e) return null;
      let result = bytes.subarray(e.data, e.data + e.packed);
      if (e.method === 8) {
        let stream;
        try { stream = new Blob([result]).stream().pipeThrough(new DecompressionStream('deflate-raw')); }
        catch { throw Error('This browser cannot unpack this Word file. Try an updated browser, or open a Markdown/text copy.'); }
        const reader = stream.getReader(), chunks = []; let size = 0;
        try {
          while (true) { const chunk = await reader.read(); if (chunk.done) break; size += chunk.value.length;
            if (size > e.size) { await reader.cancel(); throw Error('A Word section exceeds its declared size.'); } chunks.push(chunk.value); }
        } finally { reader.releaseLock(); }
        result = new Uint8Array(size); let at = 0; for (const chunk of chunks) { result.set(chunk, at); at += chunk.length; }
      }
      if (result.length !== e.size || crc32(result) !== e.crc) throw Error('A Word section is damaged. Save a new .docx copy in Word.');
      return result;
    }
  };
}
export function zip(files) {
  const parts = [], directory = []; let offset = 0;
  for (const [name, value] of Object.entries(files)) {
    const bytes = typeof value === 'string' ? utf8(value) : value, label = utf8(name), crc = crc32(bytes);
    const header = new Uint8Array(30 + label.length), h = new DataView(header.buffer);
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true);
    h.setUint32(14, crc, true); h.setUint32(18, bytes.length, true); h.setUint32(22, bytes.length, true); h.setUint16(26, label.length, true); header.set(label, 30);
    const central = new Uint8Array(46 + label.length), c = new DataView(central.buffer);
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true);
    c.setUint32(16, crc, true); c.setUint32(20, bytes.length, true); c.setUint32(24, bytes.length, true); c.setUint16(28, label.length, true); c.setUint32(42, offset, true); central.set(label, 46);
    parts.push(header, bytes); directory.push(central); offset += header.length + bytes.length;
  }
  const end = new Uint8Array(22), e = new DataView(end.buffer), length = directory.reduce((sum, b) => sum + b.length, 0);
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, directory.length, true); e.setUint16(10, directory.length, true); e.setUint32(12, length, true); e.setUint32(16, offset, true);
  return new Blob([...parts, ...directory, end], {type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
