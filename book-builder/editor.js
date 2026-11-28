import {paragraph, safeURL} from './model.js';
export function node(tag, text = '', className = '') { const e = document.createElement(tag); e.textContent = text; if (className) e.className = className; return e; }
function inline(parent, runs) {
  for (const r of runs) {
    let e = node(r.note ? 'sup' : r.href ? 'a' : r.code ? 'code' : 'span', r.text);
    if (r.note) { e.dataset.note = r.note; e.contentEditable = 'false'; e.title = 'See notes below'; }
    if (r.href && safeURL(r.href)) { e.href = safeURL(r.href); e.target = '_blank'; e.rel = 'noopener noreferrer'; }
    if (r.bold) { const wrapper = node('strong'); wrapper.append(e); e = wrapper; }
    if (r.italic) { const wrapper = node('em'); wrapper.append(e); e = wrapper; }
    if (r.underline) { const wrapper = node('u'); wrapper.append(e); e = wrapper; }
    parent.append(e);
  }
  if (!runs.length || !runs.some(r => r.text)) parent.append(node('br'));
}
export function renderBlocks(parent, blocks, {references = null} = {}) {
  parent.replaceChildren(); let lists = [];
  for (const [index, block] of blocks.entries()) {
    let e;
    if (block.type === 'table') {
      lists = []; const wrapper = node('div', '', 'table-scroll'); e = node('table'); const body = node('tbody');
      for (const row of block.rows) { const tr = node('tr'); for (const cell of row) { const td = node('td'); renderBlocks(td, cell); tr.append(td); } body.append(tr); } e.append(body); wrapper.append(e); parent.append(wrapper);
    } else if (block.type === 'list') {
      const level = Math.min(block.level || 0, lists.length), tag = block.ordered ? 'ol' : 'ul';
      lists = lists.slice(0, level + 1);
      if (!lists[level] || lists[level].tagName.toLowerCase() !== tag) {
        const list = node(tag); if (block.ordered) list.start = block.start || 1;
        (level && lists[level - 1]?.lastElementChild ? lists[level - 1].lastElementChild : parent).append(list); lists[level] = list;
      }
      e = node('li'); inline(e, block.runs); lists[level].append(e);
    } else { lists = []; e = node(block.type === 'heading' ? 'h' + block.level : 'p'); inline(e, block.runs); parent.append(e); }
    if (block.align) e.style.textAlign = block.align;
    if (references) { e.dataset.passage = references[index].passageId; e.tabIndex = 0; }
  }
}
function readRuns(parent, inherited = {}) {
  const runs = [];
  for (const n of parent.childNodes) {
    if (n.nodeType === Node.TEXT_NODE) runs.push({...inherited, text: n.textContent.replaceAll('\u00a0', ' ')});
    else if (n.nodeType === Node.ELEMENT_NODE) {
      const tag = n.tagName;
      if (['UL', 'OL', 'TABLE'].includes(tag)) continue;
      if (n.dataset.note) { runs.push({text: n.textContent, note: n.dataset.note}); continue; }
      if (tag === 'BR') { runs.push({...inherited, text: '\n'}); continue; }
      const marks = {...inherited};
      if (['B', 'STRONG'].includes(tag) || ['bold', '700'].includes(n.style.fontWeight)) marks.bold = true;
      if (['I', 'EM'].includes(tag) || n.style.fontStyle === 'italic') marks.italic = true;
      if (tag === 'U' || n.style.textDecoration.includes('underline')) marks.underline = true;
      if (tag === 'CODE') marks.code = true;
      if (tag === 'A' && safeURL(n.getAttribute('href'))) marks.href = n.getAttribute('href');
      runs.push(...readRuns(n, marks));
    }
  }
  if (runs.length === 1 && runs[0].text === '\n') return [];
  return runs;
}
export function readBlocks(parent, depth = 0) {
  if (depth > 8) throw Error('This document contains too much nesting.');
  const result = []; let pending = [];
  const flush = () => { if (pending.length) { const p = node('p'); for (const n of pending) p.append(n.cloneNode(true)); result.push({type: 'paragraph', runs: readRuns(p)}); pending = []; } };
  for (const e of parent.childNodes) {
    if (e.nodeType !== Node.ELEMENT_NODE) { if (e.textContent) pending.push(e); continue; }
    const tag = e.tagName;
    if (['UL', 'OL'].includes(tag)) {
      flush(); let number = Number(e.getAttribute('start')) || 1;
      for (const li of e.children) if (li.tagName === 'LI') {
        result.push({type: 'list', ordered: tag === 'OL', level: depth, start: number++, runs: readRuns(li)});
        for (const nested of li.children) if (['UL', 'OL'].includes(nested.tagName)) { const holder = node('div'); holder.append(nested.cloneNode(true)); result.push(...readBlocks(holder, depth + 1)); }
      }
    } else if (tag === 'TABLE') {
      flush(); result.push({type: 'table', rows: [...e.rows].filter(r => r.closest('table') === e).map(row => [...row.cells].map(cell => readBlocks(cell)))});
    } else if (['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6'].includes(tag) || tag === 'DIV' && !e.querySelector('p,div,table,ul,ol,h1,h2,h3,h4,h5,h6')) {
      flush(); const b = {type: tag.startsWith('H') ? 'heading' : 'paragraph', runs: readRuns(e)}; if (b.type === 'heading') b.level = Number(tag[1]); if (['center','right','justify'].includes(e.style.textAlign)) b.align = e.style.textAlign; result.push(b);
    } else if (['DIV', 'SECTION', 'BLOCKQUOTE'].includes(tag)) { flush(); result.push(...readBlocks(e, depth)); }
    else pending.push(e);
  }
  flush(); return result.length ? result : [paragraph('')];
}
