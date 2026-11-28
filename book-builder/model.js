// Portable content and relationship contract; independent of filesystem or browser storage.
export const SCHEMA = 'book-builder.portable/1';
export const MAX_FILE = 30 * 1024 * 1024;
export const MAX_PROJECT = 100 * 1024 * 1024;
export const normalize = value => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().replace(/\s+/g, ' ').trim();
export const id = () => crypto.randomUUID();
export const stamp = () => new Date().toISOString();
export const clone = value => structuredClone(value);
export const run = text => ({text});
export const paragraph = text => ({type: 'paragraph', runs: [run(text)]});
export const safeURL = text => /^(https?:|mailto:)/i.test(text || '') ? text : '';
export async function digest(data) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', typeof data === 'string' ? new TextEncoder().encode(data) : data))].map(x => x.toString(16).padStart(2, '0')).join(''); }
export function encode(bytes) { let text = ''; for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(text); }
export function decode(text) { return Uint8Array.from(atob(text), c => c.charCodeAt(0)); }
export function newProject(title = 'Untitled book', blocks = [paragraph('')]) {
  return {schema: SCHEMA, id: id(), title, createdAt: stamp(), updatedAt: stamp(), chapters: [{id: id(), title: 'Chapter 1', blocks, notes: {}}], sources: [],
    ledger: {schema: 'homegroups.corpus-relationships/1', relationships: [], threads: [], roadmap: []}, positions: {}, activeChapter: null, notes: ''};
}
export function blockText(block) {
  if (block.type === 'table') return block.rows.map(row => row.map(cell => cell.map(blockText).join('\n')).join('\t')).join('\n');
  return block.runs.map(r => r.text).join('');
}
export function documentText(doc) { return doc.blocks.map(blockText).join('\n\n'); }
export function fromText(text, markdown = false) {
  const blocks = []; let pending = [];
  const flush = () => { if (pending.length) { blocks.push(paragraph(pending.join('\n'))); pending = []; } };
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const heading = markdown && line.match(/^(#{1,6})\s+(.+)$/), list = markdown && line.match(/^\s*(?:([-*+])|(\d+)[.)])\s+(.+)$/);
    if (!line.trim()) flush();
    else if (heading) { flush(); blocks.push({type: 'heading', level: heading[1].length, runs: inlineMarkdown(heading[2])}); }
    else if (list) { flush(); blocks.push({type: 'list', ordered: Boolean(list[2]), level: Math.min(8, Math.floor((line.match(/^ */)[0].length) / 2)), start: list[2] ? Number(list[2]) : 1, runs: inlineMarkdown(list[3])}); }
    else pending.push(line);
  }
  flush();
  if (markdown) for (const b of blocks) if (b.type === 'paragraph') b.runs = inlineMarkdown(b.runs[0].text);
  return blocks.length ? blocks : [paragraph('')];
}
function inlineMarkdown(text) {
  return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/).filter(Boolean).map(t => t.startsWith('**') ? {text: t.slice(2, -2), bold: true} : t.startsWith('*') ? {text: t.slice(1, -1), italic: true} : t.startsWith('`') ? {text: t.slice(1, -1), code: true} : run(t));
}
export function markdown(doc) {
  return doc.blocks.map(b => {
    if (b.type === 'table') return b.rows.map(row => row.map(cell => cell.map(blockText).join(' / ')).join(' | ')).join('\n');
    const text = b.runs.map(r => r.note ? `[^${r.note}]` : r.bold ? `**${r.text}**` : r.italic ? `*${r.text}*` : r.code ? '`' + r.text + '`' : r.text).join('');
    return (b.type === 'heading' ? '#'.repeat(b.level) + ' ' : b.type === 'list' ? '  '.repeat(b.level || 0) + (b.ordered ? `${b.start || 1}. ` : '- ') : '') + text;
  }).join('\n\n') + Object.entries(doc.notes || {}).map(([key, note]) => `\n\n[^${key}]: ${note.blocks.map(blockText).join(' ')}`).join('');
}
export async function references(doc) {
  const revision = await digest(JSON.stringify({blocks: doc.blocks, notes: doc.notes})), counts = new Map();
  const passages = [];
  for (let i = 0; i < doc.blocks.length; i++) {
    const text = blockText(doc.blocks[i]), hash = (await digest(text)).slice(0, 24), count = (counts.get(hash) || 0) + 1; counts.set(hash, count);
    passages.push({resourceId: doc.id, revision, passageId: hash + '-' + count, index: i, text});
  }
  return passages;
}
// Imported project JSON is untrusted. Rebuild the allowed shape, bound work and nesting.
export function validateProject(raw) {
  let nodes = 0, characters = 0;
  const string = (v, max = 2000000) => { if (typeof v !== 'string' || v.length > max || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v)) throw Error('The project contains invalid or oversized text.'); characters += v.length; if (characters > 12000000) throw Error('The project contains too much text.'); return v; };
  const identity = v => { if (typeof v !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(v) || ['__proto__', 'constructor', 'prototype'].includes(v)) throw Error('The project contains an invalid identity.'); return v; };
  function blocks(values, depth = 0) {
    if (!Array.isArray(values) || values.length > 30000 || depth > 4) throw Error('The project contains unsupported content.');
    return values.map(b => {
      if (!b || ++nodes > 80000) throw Error('The project contains too much content.');
      if (b.type === 'table') {
        if (!Array.isArray(b.rows) || b.rows.length > 2000) throw Error('Invalid table.');
        return {type: 'table', rows: b.rows.map(row => { if (!Array.isArray(row) || row.length > 100) throw Error('Invalid table row.'); return row.map(cell => blocks(cell, depth + 1)); })};
      }
      if (!['paragraph', 'heading', 'list'].includes(b.type) || !Array.isArray(b.runs) || b.runs.length > 20000) throw Error('Unsupported manuscript block.');
      const result = {type: b.type, runs: b.runs.map(r => {
        if (++nodes > 80000) throw Error('The project contains too much content.');
        const v = {text: string(r.text)};
        for (const mark of ['bold', 'italic', 'underline', 'code']) if (r[mark] === true) v[mark] = true;
        if (r.href) { v.href = safeURL(string(r.href, 4000)); if (!v.href) delete v.href; }
        if (r.note) v.note = identity(r.note); return v;
      })};
      if (b.type === 'heading') { if (!Number.isInteger(b.level) || b.level < 1 || b.level > 6) throw Error('Invalid heading.'); result.level = b.level; }
      if (b.type === 'list') Object.assign(result, {ordered: b.ordered === true, level: Math.max(0, Math.min(8, Number(b.level) || 0)), start: Math.max(1, Math.min(1000000, Number(b.start) || 1))});
      if (['center', 'right', 'justify'].includes(b.align)) result.align = b.align;
      return result;
    });
  }
  const used = new Set();
  function document(d, source = false) {
    const docId = identity(d.id); if (used.has(docId)) throw Error('Duplicate document identity.'); used.add(docId);
    const notes = {};
    if (!d.notes || typeof d.notes !== 'object' || Array.isArray(d.notes) || Object.keys(d.notes).length > 5000) throw Error('Invalid manuscript notes.');
    for (const [key, value] of Object.entries(d.notes)) { identity(key); Object.defineProperty(notes, key, {enumerable: true, value: {kind: value.kind === 'endnote' ? 'endnote' : 'footnote', blocks: blocks(value.blocks)}}); }
    const doc = {id: docId, title: string(d.title, 160), blocks: blocks(d.blocks), notes};
    if (d.original) {
      const o = d.original, name = string(o.name, 240), data = o.data;
      if (typeof data !== 'string' || data.length > 42 * 1024 * 1024) throw Error('Invalid preserved original size.');
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(data) || data.length % 4 || !/^[a-f0-9]{64}$/.test(o.sha256)) throw Error('Invalid preserved original.');
      doc.original = {name, data, sha256: o.sha256, format: string(o.format, 20)};
    }
    if (Array.isArray(d.warnings)) doc.warnings = d.warnings.slice(0, 30).map(v => string(v, 1500));
    if (source) doc.kind = 'reference';
    return doc;
  }
  if (!raw || raw.schema !== SCHEMA || !Array.isArray(raw.chapters) || !raw.chapters.length || raw.chapters.length > 200 || !Array.isArray(raw.sources) || raw.sources.length > 500) throw Error('Choose a supported Book Builder project file.');
  const ref = r => ({resourceId: identity(r.resourceId), revision: /^[a-f0-9]{64}$/.test(r.revision) ? r.revision : (() => { throw Error('Invalid reference revision.'); })(), passageId: /^[a-f0-9]{24}-\d+$/.test(r.passageId) ? r.passageId : (() => { throw Error('Invalid passage reference.'); })()});
  const ledger = raw.ledger;
  if (!ledger || ledger.schema !== 'homegroups.corpus-relationships/1' || !Array.isArray(ledger.relationships) || ledger.relationships.length > 10000 || !Array.isArray(ledger.threads) || ledger.threads.length > 1000 || !Array.isArray(ledger.roadmap) || ledger.roadmap.length > 1000) throw Error('Invalid relationship ledger.');
  const project = {schema: SCHEMA, id: identity(raw.id), title: string(raw.title, 160), createdAt: string(raw.createdAt, 80), updatedAt: string(raw.updatedAt, 80), chapters: raw.chapters.map(d => document(d)), sources: raw.sources.map(d => document(d, true)), notes: string(raw.notes || ''),
    ledger: {schema: ledger.schema, relationships: ledger.relationships.map(e => ({id: identity(e.id), kind: e.kind === 'incorporation' ? 'incorporation' : 'related', source: ref(e.source), target: ref(e.target), status: ['unreviewed', 'incorporated', 'partial', 'deferred', 'not-used'].includes(e.status) ? e.status : 'unreviewed', note: string(e.note || '', 2000)})), threads: ledger.threads.map(t => { if (!Array.isArray(t.references) || t.references.length > 10000) throw Error('Invalid thread.'); return {id: identity(t.id), title: string(t.title, 160), references: t.references.map(ref)}; }), roadmap: ledger.roadmap.map(t => ({id: identity(t.id), title: string(t.title, 160), status: ['decision-needed', 'planned', 'in-progress', 'resolved'].includes(t.status) ? t.status : 'decision-needed'}))}, positions: {}};
  for (const [key, pos] of Object.entries(raw.positions || {}).slice(0, 1000)) if (used.has(key) && Number.isFinite(pos) && pos >= 0) project.positions[key] = Math.min(pos, 10000000);
  project.activeChapter = project.chapters.some(c => c.id === raw.activeChapter) ? raw.activeChapter : project.chapters[0].id;
  return project;
}
export async function verifyOriginals(project) {
  for (const doc of [...project.chapters, ...project.sources]) if (doc.original && await digest(decode(doc.original.data)) !== doc.original.sha256) throw Error('A preserved original fails its integrity check. The project was not opened.');
}
