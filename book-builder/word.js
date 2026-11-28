import {unzip, zip} from './zip.js';
import {paragraph, run, safeURL} from './model.js';
const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const WS = 'http://purl.oclc.org/ooxml/wordprocessingml/main';
const attr = (e, key) => e?.getAttributeNS(e.namespaceURI, key) || '';
const children = (e, name) => [...(e?.children || [])].filter(c => c.localName === name && [W, WS].includes(c.namespaceURI));
const child = (e, name) => children(e, name)[0];
const descendants = (e, name) => [...e.getElementsByTagNameNS('*', name)];
const path = (e, ...parts) => parts.reduce((p, name) => child(p, name), e);
function xml(bytes) {
  if (!bytes) return null;
  let text = new TextDecoder(bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le' : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : 'utf-8', {fatal: true}).decode(bytes);
  if (/<!\s*(DOCTYPE|ENTITY)\b/i.test(text.replaceAll('\0', ''))) throw Error('Word XML declarations and entities are not supported.');
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (doc.querySelector('parsererror')) throw Error('Word XML is damaged. Save a new .docx copy in Word.');
  return doc;
}
export async function readWord(bytes) {
  const archive = await unzip(bytes);
  if (!archive.names.includes('[Content_Types].xml') || !archive.names.includes('word/document.xml')) throw Error('Choose a standard Word .docx file.');
  const read = async name => { const b = await archive.read(name); if (b?.length > 16 * 1024 * 1024) throw Error('A Word section is too large to read.'); return xml(b); };
  const main = await read('word/document.xml'), styles = await read('word/styles.xml'), numbering = await read('word/numbering.xml');
  const relation = await read('word/_rels/document.xml.rels'), links = new Map();
  for (const r of relation?.documentElement.children || []) if (r.getAttribute('Type')?.endsWith('/hyperlink')) links.set(r.getAttribute('Id'), safeURL(r.getAttribute('Target')));
  const body = child(main.documentElement, 'body');
  if (![W, WS].includes(main.documentElement.namespaceURI) || !body) throw Error('This Word document has no readable body.');
  const styleMap = new Map();
  for (const s of styles ? descendants(styles, 'style') : []) styleMap.set(attr(s, 'styleId'), s);
  function properties(p) {
    const direct = child(p, 'pPr'), stack = []; let key = attr(child(direct, 'pStyle'), 'val'), seen = new Set();
    while (key && !seen.has(key) && stack.length < 30) { seen.add(key); const s = styleMap.get(key); if (!s) break; stack.unshift(child(s, 'pPr')); key = attr(child(s, 'basedOn'), 'val'); }
    stack.push(direct); const result = {};
    for (const props of stack.filter(Boolean)) for (const prop of props.children) result[prop.localName] = prop;
    const name = attr(child(direct, 'pStyle'), 'val'), matched = name.match(/^(?:heading|title)\s*([1-6])?$/i);
    const outline = Number(attr(result.outlineLvl, 'val'));
    return {level: result.outlineLvl && outline >= 0 && outline < 6 ? outline + 1 : matched ? Number(matched[1] || 1) : null, num: result.numPr, align: attr(result.jc, 'val')};
  }
  const numbers = new Map(), abstracts = new Map();
  if (numbering) {
    for (const a of descendants(numbering, 'abstractNum')) {
      const levels = new Map(); for (const l of children(a, 'lvl')) levels.set(attr(l, 'ilvl'), {ordered: attr(child(l, 'numFmt'), 'val') !== 'bullet', start: Number(attr(child(l, 'start'), 'val')) || 1, format: attr(child(l, 'numFmt'), 'val')});
      abstracts.set(attr(a, 'abstractNumId'), levels);
    }
    for (const n of descendants(numbering, 'num')) numbers.set(attr(n, 'numId'), abstracts.get(attr(child(n, 'abstractNumId'), 'val')));
  }
  const warnings = ['Editable text, headings, bold/italic/underline, basic lists, table cells and footnotes/endnotes are supported. This is not a page-for-page Word reproduction. The exact original is preserved in your project.'], flags = new Set();
  function inline(parent, inherited = {}) {
    const result = [];
    for (const e of parent.children) {
      if (['del', 'moveFrom'].includes(e.localName)) { flags.add('Tracked changes are read in final view; revision history remains in the original.'); continue; }
      if (['ins', 'moveTo'].includes(e.localName)) flags.add('Tracked changes are read in final view; revision history remains in the original.');
      if (e.localName === 'r') {
        const props = child(e, 'rPr'), marks = {...inherited};
        for (const [name, field] of [['b', 'bold'], ['i', 'italic'], ['u', 'underline']]) {
          const mark = child(props, name); if (mark) marks[field] = !['0', 'false', 'off', 'none'].includes(attr(mark, 'val'));
        }
        for (const t of e.children) {
          if (t.localName === 't') result.push({...marks, text: t.textContent});
          else if (t.localName === 'tab') result.push({...marks, text: '\t'});
          else if (['br', 'cr'].includes(t.localName)) result.push({...marks, text: '\n'});
          else if (['footnoteReference', 'endnoteReference'].includes(t.localName)) {
            const note = (t.localName === 'footnoteReference' ? 'f' : 'e') + attr(t, 'id'); result.push({text: '[' + note + ']', note});
          }
        }
      } else if (e.localName === 'hyperlink') {
        const key = [...e.attributes].find(a => a.localName === 'id')?.value, href = links.get(key);
        result.push(...inline(e, {...inherited, ...(href ? {href} : {})}));
      } else if (!['pPr', 'rPr'].includes(e.localName)) result.push(...inline(e, inherited));
    }
    return result;
  }
  function blocks(parent, depth = 0) {
    if (depth > 4) { flags.add('Deeply nested content was omitted; consult the preserved original.'); return []; }
    const result = [];
    for (const e of parent.children) {
      if (['del', 'moveFrom'].includes(e.localName)) { flags.add('Tracked changes are read in final view; revision history remains in the original.'); continue; }
      if (e.localName === 'p') {
        const props = properties(e), b = {type: props.level ? 'heading' : 'paragraph', runs: inline(e)}; if (props.level) b.level = props.level;
        if (props.num && attr(child(props.num, 'numId'), 'val') !== '0') {
          const level = Math.max(0, Math.min(8, Number(attr(child(props.num, 'ilvl'), 'val')) || 0)), num = numbers.get(attr(child(props.num, 'numId'), 'val'))?.get(String(level));
          Object.assign(b, {type: 'list', level, ordered: num?.ordered ?? false, start: num?.start || 1});
          if (!num || !['bullet', 'decimal'].includes(num.format)) flags.add('Special list formats, continuation and numbering overrides may differ. Review lists before exporting.');
        }
        const align = props.align === 'both' ? 'justify' : props.align; if (['center', 'right', 'justify'].includes(align)) b.align = align;
        result.push(b);
      } else if (e.localName === 'tbl') result.push({type: 'table', rows: children(e, 'tr').map(tr => children(tr, 'tc').map(tc => blocks(tc, depth + 1)))});
      else if (e.localName !== 'sectPr') result.push(...blocks(e, depth + 1));
    }
    return result;
  }
  const content = blocks(body), notes = {};
  for (const [filename, type, prefix] of [['word/footnotes.xml', 'footnote', 'f'], ['word/endnotes.xml', 'endnote', 'e']]) {
    const doc = await read(filename); if (!doc) continue;
    for (const note of doc.documentElement.children) {
      const key = attr(note, 'id'); if (!/^\d+$/.test(key) || attr(note, 'type')) continue;
      notes[prefix + key] = {kind: type, blocks: blocks(note)};
    }
  }
  if (!content.length) throw Error('No editable manuscript text was found. Image-only documents require a separate transcription.');
  if (archive.names.some(n => n.startsWith('word/media/'))) flags.add('Images remain in the original and are not included in the editable manuscript or new exports.');
  if (archive.names.some(n => /word\/(header|footer|comments)/.test(n))) flags.add('Headers, footers and review comments remain in the original.');
  if (descendants(main, 'gridSpan').length || descendants(main, 'vMerge').length) flags.add('Merged table cells are simplified to individual cells.');
  if (descendants(main, 'fldChar').length || descendants(main, 'fldSimple').length) flags.add('Field results are text, not live fields.');
  if (descendants(main, 'oMath').length || descendants(main, 'altChunk').length || descendants(main, 'txbxContent').length) flags.add('Equations, embedded documents and text boxes are not fully represented.');
  warnings.push(...flags);
  return {blocks: content, notes, warnings};
}
const esc = text => String(text).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'}[c]));
export function writeWord(docs) {
  const notes = [], numbering = [], relationships = [], noteMap = new Map(); let numId = 0, relId = 0;
  const relation = href => { const id = 'rLink' + (++relId); relationships.push(`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${esc(href)}" TargetMode="External"/>`); return id; };
  function runs(items, doc) {
    return items.map(r => {
      if (r.note && doc.notes[r.note]) {
        const key = doc.id + ':' + r.note;
        if (!noteMap.has(key)) { noteMap.set(key, notes.length + 1); notes.push({id: notes.length + 1, blocks: doc.notes[r.note].blocks, doc}); }
        return `<w:r><w:footnoteReference w:id="${noteMap.get(key)}"/></w:r>`;
      }
      const p = (r.bold ? '<w:b/>' : '') + (r.italic ? '<w:i/>' : '') + (r.underline ? '<w:u w:val="single"/>' : '');
      const body = `<w:r>${p ? '<w:rPr>' + p + '</w:rPr>' : ''}${r.text.split(/(\n|\t)/).map(t => t === '\n' ? '<w:br/>' : t === '\t' ? '<w:tab/>' : `<w:t xml:space="preserve">${esc(t)}</w:t>`).join('')}</w:r>`;
      return r.href && safeURL(r.href) ? `<w:hyperlink r:id="${relation(r.href)}">${body}</w:hyperlink>` : body;
    }).join('');
  }
  function blocks(values, doc) {
    let current = null;
    return values.map(b => {
      if (b.type === 'table') { current = null; return `<w:tbl><w:tblPr><w:tblBorders>${['top','left','bottom','right','insideH','insideV'].map(n => `<w:${n} w:val="single" w:sz="4" w:color="999999"/>`).join('')}</w:tblBorders></w:tblPr>${b.rows.map(row => `<w:tr>${row.map(cell => `<w:tc>${blocks(cell.length ? cell : [paragraph('')], doc)}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>`; }
      let properties = b.type === 'heading' ? `<w:pStyle w:val="Heading${b.level}"/>` : '';
      if (b.type === 'list') {
        if (!current || current.ordered !== b.ordered) { current = {ordered: b.ordered, id: ++numId, start: b.start || 1}; numbering.push(current); }
        properties += `<w:numPr><w:ilvl w:val="${b.level || 0}"/><w:numId w:val="${current.id}"/></w:numPr>`;
      } else current = null;
      if (b.align) properties += `<w:jc w:val="${b.align === 'justify' ? 'both' : b.align}"/>`;
      return `<w:p>${properties ? '<w:pPr>' + properties + '</w:pPr>' : ''}${runs(b.runs, doc)}</w:p>`;
    }).join('');
  }
  const content = docs.map((d, i) => (i ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : '') + blocks(d.blocks, d)).join('');
  // Notes have their own relationship scope. Export links inside notes as readable text.
  const noteBlocks = values => values.map(b => b.type === 'table' ? {...b, rows: b.rows.map(row => row.map(noteBlocks))} : {...b, runs: b.runs.map(r => ({text: r.text, bold: r.bold, italic: r.italic, underline: r.underline}))});
  const noteXML = notes.map(n => `<w:footnote w:id="${n.id}">${blocks(noteBlocks(n.blocks), n.doc)}</w:footnote>`).join('');
  const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const relType = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
  const files = {
    '[Content_Types].xml': declaration + `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${[['document','document.main'],['styles','styles'],['numbering','numbering'],...(notes.length ? [['footnotes','footnotes']] : [])].map(([n, type]) => `<Override PartName="/word/${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${type}+xml"/>`).join('')}</Types>`,
    '_rels/.rels': declaration + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rDocument" Type="${relType}officeDocument" Target="word/document.xml"/></Relationships>`,
    'word/document.xml': declaration + `<w:document xmlns:w="${W}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${content}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:bottom="1440" w:left="1440" w:right="1440"/></w:sectPr></w:body></w:document>`,
    'word/styles.xml': declaration + `<w:styles xmlns:w="${W}"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${[1,2,3,4,5,6].map(n => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:pPr><w:outlineLvl w:val="${n-1}"/></w:pPr><w:rPr><w:b/><w:sz w:val="${38-n*2}"/></w:rPr></w:style>`).join('')}</w:styles>`,
    'word/numbering.xml': declaration + `<w:numbering xmlns:w="${W}">${numbering.map(n => `<w:abstractNum w:abstractNumId="${n.id}">${Array.from({length:9}, (_, level) => `<w:lvl w:ilvl="${level}"><w:start w:val="${level ? 1 : n.start}"/><w:numFmt w:val="${n.ordered ? 'decimal' : 'bullet'}"/><w:lvlText w:val="${n.ordered ? '%' + (level+1) + '.' : '•'}"/><w:pPr><w:ind w:left="${720*(level+1)}" w:hanging="360"/></w:pPr></w:lvl>`).join('')}</w:abstractNum><w:num w:numId="${n.id}"><w:abstractNumId w:val="${n.id}"/></w:num>`).join('')}</w:numbering>`
  };
  files['word/_rels/document.xml.rels'] = declaration + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rStyles" Type="${relType}styles" Target="styles.xml"/><Relationship Id="rNumbers" Type="${relType}numbering" Target="numbering.xml"/>${notes.length ? `<Relationship Id="rNotes" Type="${relType}footnotes" Target="footnotes.xml"/>` : ''}${relationships.join('')}</Relationships>`;
  if (notes.length) files['word/footnotes.xml'] = declaration + `<w:footnotes xmlns:w="${W}"><w:footnote w:type="separator" w:id="-1"><w:p><w:r><w:separator/></w:r></w:p></w:footnote><w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>${noteXML}</w:footnotes>`;
  return zip(files);
}
