import {initAppearance, createThemeView} from './theme-manager.js';
import * as model from './model.js';
import * as store from './storage.js';
import {readWord, writeWord} from './word.js';
import {node, renderBlocks, readBlocks} from './editor.js';

initAppearance();
const $ = id => document.getElementById(id);
for (const b of document.querySelectorAll('.home-action')) b.setAttribute('aria-label', b.querySelector('strong').textContent);
const state = {project: null, version: 0, chapter: null, generation: 0, downloaded: -1, queue: Promise.resolve(), timer: null, source: null, selected: null, referenceGeneration: 0, storageFailed: false, histories: new Map()};
const button = (label, action, className = '') => { const b = node('button', label, className); b.type = 'button'; b.addEventListener('click', () => void safely(action)); return b; };
const caption = value => node('p', value, 'caption');
let noticeTimer;
function notice(text, persistent = false) { clearTimeout(noticeTimer); $('notice').textContent = text; $('notice').hidden = false; if (!persistent) noticeTimer = setTimeout(() => $('notice').hidden = true, 6500); }
async function safely(action) { try { await action(); } catch (error) { notice(error.message || 'Something went wrong. Your current work remains open.', true); } }
function modal(title, content) { $('dialog-title').textContent = title; $('dialog-body').replaceChildren(...content); if (!$('action-dialog').open) $('action-dialog').showModal(); }
function closeModal() { $('action-dialog').close(); }
$('dialog-close').addEventListener('click', closeModal);
const filename = value => (value.replace(/[<>:"/\\|?*\x00-\x1f]/g, '-').replace(/[. ]+$/g, '').trim().slice(0, 100) || 'My book');
function download(blob, name) {
  const url = URL.createObjectURL(blob), a = node('a'); a.href = url; a.download = name; a.hidden = true; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function changed() {
  if (!state.project) return;
  state.project.updatedAt = model.stamp(); state.generation++;
  $('file-status').textContent = state.downloaded < 0 ? 'Project not downloaded' : 'Changes since last download';
  $('recovery-status').textContent = state.storageFailed ? 'Recovery unavailable · download your project' : 'Keeping a recovery copy…';
  clearTimeout(state.timer); state.timer = setTimeout(() => void recover(), 450);
  updateCount();
}
function recover() {
  clearTimeout(state.timer);
  if (!state.project || state.storageFailed) return state.queue;
  const project = model.clone(state.project), projectId = project.id;
  state.queue = state.queue.catch(() => {}).then(async () => {
    if (state.project?.id !== projectId) return;
    try { state.version = await store.recover(project, state.version); $('recovery-status').textContent = 'Recovery kept in this browser'; }
    catch (error) { state.storageFailed = true; $('recovery-status').textContent = 'Recovery unavailable · download your project'; notice(error.message, true); }
  });
  return state.queue;
}
async function home() {
  await recover(); $('home').hidden = false; $('workspace').hidden = true; closePanels();
  let entries = [];
  try { entries = await store.list(); $('continue-description').textContent = entries.length ? `${entries.length} ${entries.length === 1 ? 'project' : 'projects'} kept in this browser.` : 'No previous work on this device yet.'; }
  catch { $('continue-description').textContent = 'Browser recovery unavailable. Open a saved project instead.'; }
  document.body.dataset.ready = 'home';
}
function closePanels() { for (const key of ['chapters', 'resources']) { $(key + '-panel').hidden = true; $(key + '-button').setAttribute('aria-expanded', 'false'); } }
function togglePanel(key) { const open = $(key + '-panel').hidden; closePanels(); $(key + '-panel').hidden = !open; $(key + '-button').setAttribute('aria-expanded', String(open)); if (key === 'resources' && open) renderSources(); }
$('home-button').addEventListener('click', () => void safely(home));
$('chapters-button').addEventListener('click', () => togglePanel('chapters'));
$('resources-button').addEventListener('click', () => togglePanel('resources'));
for (const b of document.querySelectorAll('.close-panel')) b.addEventListener('click', closePanels);
$('new-button').addEventListener('click', () => void safely(async () => { await recover(); await openProject(model.newProject(), 0); $('editor').focus(); }));
$('open-button').addEventListener('click', () => $('book-file').click());
$('library-button').addEventListener('click', () => void safely(showLibrary));
$('continue-button').addEventListener('click', () => void safely(async () => {
  const entries = await store.list();
  const content = [caption('These recovery copies are stored only in this browser. Download a project for a portable backup.')];
  for (const entry of entries) content.push(button(entry.title + ' · ' + new Date(entry.updatedAt).toLocaleString(), async () => { await recover(); const current = await store.get(entry.id); if (!current) throw Error('This recovery copy is no longer available. Open a saved project instead.'); const project = model.validateProject(current.project); closeModal(); await openProject(project, current.version); }, 'entry'));
  if (!entries.length) content.push(caption('Nothing to recover yet. Start fresh or open a saved project.'));
  modal('Continue your work', content);
}));
$('clear-button').addEventListener('click', () => modal('Clear work from this browser?', [caption('This removes this browser’s Book Builder recovery copies and reference library. Download any projects you want to keep first. Files on your computer and the separate local Book Builder are not changed.'), button('Keep my work', closeModal, 'primary'), button('Clear browser work', async () => { await state.queue; clearTimeout(state.timer); await store.clearDevice(); state.project = null; state.chapter = null; state.storageFailed = false; closeModal(); await home(); notice('Book Builder recovery and library cleared from this browser.'); })]));
async function openProject(project, version = 0, downloaded = false) {
  state.project = project; state.chapter = null; state.version = version; state.storageFailed = false; state.generation = 0; state.downloaded = downloaded ? 0 : -1; state.source = null; state.selected = null; state.histories.clear(); savedSelection = null;
  $('book-title').value = project.title; $('project-notes').value = project.notes;
  $('home').hidden = true; $('workspace').hidden = false; document.body.dataset.ready = 'workspace'; closePanels();
  selectChapter(project.activeChapter || project.chapters[0].id);
  $('file-status').textContent = downloaded ? 'Opened from project file' : 'Project not downloaded';
  await recover();
}
function updateCount() { if (state.project) $('word-count').textContent = state.project.chapters.reduce((sum, c) => sum + (model.documentText(c).match(/\S+/g) || []).length, 0).toLocaleString() + ' words'; }
function rememberPosition() { if (state.chapter) state.project.positions[state.chapter.id] = $('page-scroll').scrollTop; }
function selectChapter(identity) {
  rememberPosition(); state.chapter = state.project.chapters.find(c => c.id === identity) || state.project.chapters[0]; state.project.activeChapter = state.chapter.id;
  if (state.histories.has(state.chapter.id)) state.histories.get(state.chapter.id).group = '';
  $('chapter-title').value = state.chapter.title; renderBlocks($('editor'), state.chapter.blocks);
  const notes = $('footnotes'); notes.replaceChildren();
  if (Object.keys(state.chapter.notes).length) {
    notes.append(node('h3', 'Footnotes & endnotes'));
    for (const [key, note] of Object.entries(state.chapter.notes)) {
      const label = node('label', `${note.kind === 'endnote' ? 'Endnote' : 'Footnote'} ${key}`), input = node('textarea'); input.rows = 2; input.value = note.blocks.map(model.blockText).join('\n\n'); input.setAttribute('aria-label', label.textContent); label.append(input); notes.append(label);
      input.addEventListener('input', () => { note.blocks = model.fromText(input.value); changed(); });
    }
  }
  $('import-details').hidden = !state.chapter.original; $('import-warnings').replaceChildren(...(state.chapter.warnings || []).map(caption));
  const at = state.project.positions[state.chapter.id] || 0; requestAnimationFrame(() => { $('page-scroll').scrollTop = at; });
  renderChapters(); updateCount();
}
function renderChapters() {
  const list = $('chapter-list'); list.replaceChildren();
  for (const chapter of state.project.chapters) {
    const b = button(chapter.title, () => { selectChapter(chapter.id); if (matchMedia('(max-width:720px)').matches) closePanels(); changed(); }, 'entry'); b.setAttribute('aria-current', String(chapter.id === state.chapter.id)); list.append(b);
  }
}
$('book-title').addEventListener('input', () => { state.project.title = $('book-title').value || 'Untitled book'; changed(); });
$('chapter-title').addEventListener('input', () => { state.chapter.title = $('chapter-title').value || 'Untitled chapter'; renderChapters(); changed(); });
$('project-notes').addEventListener('input', () => { state.project.notes = $('project-notes').value; changed(); });
$('add-chapter').addEventListener('click', () => { const c = {id: model.id(), title: 'Chapter ' + (state.project.chapters.length + 1), blocks: [model.paragraph('')], notes: {}}; state.project.chapters.push(c); selectChapter(c.id); closePanels(); changed(); $('chapter-title').focus(); $('chapter-title').select(); });
let positionTimer;
$('page-scroll').addEventListener('scroll', () => { rememberPosition(); clearTimeout(positionTimer); positionTimer = setTimeout(() => void recover(), 600); }, {passive: true});
function chapterHistory() { if (!state.histories.has(state.chapter.id)) state.histories.set(state.chapter.id, {past: [], future: [], last: 0, group: ''}); return state.histories.get(state.chapter.id); }
function readEditor(event = {}) {
  const blocks = readBlocks($('editor')), before = JSON.stringify(state.chapter.blocks), after = JSON.stringify(blocks); if (before === after) return;
  const history = chapterHistory(), group = event.inputType === 'insertText' ? 'typing' : event.inputType?.startsWith('delete') ? 'delete' : '';
  if (!group || group !== history.group || Date.now() - history.last > 900) history.past.push(before);
  while (history.past.length > 30 || history.past.length > 1 && history.past.reduce((n, t) => n + t.length, 0) > 4000000) history.past.shift();
  history.last = Date.now(); history.group = group; history.future = []; state.chapter.blocks = blocks; changed();
}
function undo(redo = false) {
  const history = chapterHistory(), from = redo ? history.future : history.past, to = redo ? history.past : history.future;
  if (!from.length) return; to.push(JSON.stringify(state.chapter.blocks)); state.chapter.blocks = JSON.parse(from.pop()); history.group = ''; history.last = 0;
  renderBlocks($('editor'), state.chapter.blocks); savedSelection = null; $('editor').focus();
  const range = document.createRange(); range.selectNodeContents($('editor')); range.collapse(false); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); changed();
}
$('editor').addEventListener('input', event => void safely(() => { if (['historyUndo', 'historyRedo'].includes(event.inputType)) { undo(event.inputType === 'historyRedo'); renderBlocks($('editor'), state.chapter.blocks); } else readEditor(event); }));
$('editor').addEventListener('beforeinput', event => { if (event.cancelable && ['historyUndo', 'historyRedo'].includes(event.inputType)) { event.preventDefault(); undo(event.inputType === 'historyRedo'); } });
$('editor').addEventListener('keydown', event => { if ((event.ctrlKey || event.metaKey) && ['z', 'y'].includes(event.key.toLowerCase())) { event.preventDefault(); undo(event.key.toLowerCase() === 'y' || event.shiftKey); } });
$('editor').addEventListener('click', event => { if (event.target.closest('a')) event.preventDefault(); });
function pasteText(text) { document.execCommand('insertText', false, text); }
$('editor').addEventListener('paste', event => { event.preventDefault(); pasteText(event.clipboardData.getData('text/plain')); });
$('editor').addEventListener('drop', event => { event.preventDefault(); notice('Use Open a book or Add resources for files. Paste text to add writing here.'); });
let savedSelection;
document.addEventListener('selectionchange', () => { const selection = getSelection(); if (selection?.rangeCount && $('editor').contains(selection.anchorNode) && $('editor').contains(selection.focusNode)) savedSelection = selection.getRangeAt(0).cloneRange(); });
function format(command, value = null) { $('editor').focus(); if (savedSelection && $('editor').contains(savedSelection.startContainer)) { const selection = getSelection(); selection.removeAllRanges(); selection.addRange(savedSelection); } document.execCommand(command, false, value); readEditor(); }
for (const b of document.querySelectorAll('[data-command]')) { b.addEventListener('mousedown', e => e.preventDefault()); b.addEventListener('click', () => format(b.dataset.command)); }
$('block-style').addEventListener('change', e => format('formatBlock', e.target.value));
$('undo-button').addEventListener('mousedown', e => e.preventDefault()); $('redo-button').addEventListener('mousedown', e => e.preventDefault());
$('undo-button').addEventListener('click', () => undo()); $('redo-button').addEventListener('click', () => undo(true));
$('download-original').addEventListener('click', () => { const o = state.chapter.original; if (o) download(new Blob([model.decode(o.data)]), filename(o.name)); });
$('save-button').addEventListener('click', () => void safely(async () => {
  rememberPosition(); const project = model.validateProject(state.project), text = JSON.stringify(project, null, 2), blob = new Blob([text], {type: 'application/json'});
  if (blob.size > model.MAX_PROJECT) throw Error('This project exceeds the 100 MB portable-file limit. Use smaller source documents.');
  download(blob, filename(project.title) + '.bookbuilder'); state.downloaded = state.generation; $('file-status').textContent = 'Project download started';
  notice('Project download started. Keep the .bookbuilder file to reopen your chapters, notes, sources and connections.'); await recover();
}));
$('export-button').addEventListener('click', () => {
  const scope = node('select'), format = node('select');
  for (const [value, label] of [['book', 'Entire manuscript'], ['chapter', 'Current chapter']]) { const o = node('option', label); o.value = value; scope.append(o); }
  for (const [value, label] of [['docx', 'Word (.docx)'], ['md', 'Markdown (.md)'], ['txt', 'Plain text (.txt)']]) { const o = node('option', label); o.value = value; format.append(o); }
  scope.setAttribute('aria-label', 'Export scope'); format.setAttribute('aria-label', 'Export format');
  modal('Export your manuscript', [caption('Exports contain manuscript text and manuscript footnotes. Use Save project to retain sources, editorial notes and connections. Word exports use a simple layout; imported images, page design and review history stay in the preserved original. Endnotes export as footnotes.'), scope, format, button('Download manuscript', () => {
    const p = model.validateProject(state.project), docs = (scope.value === 'book' ? p.chapters : p.chapters.filter(c => c.id === state.chapter.id)).map(d => ({...d, blocks: d.blocks[0]?.type === 'heading' ? d.blocks : [{type: 'heading', level: 1, runs: [model.run(d.title)]}, ...d.blocks]}));
    const data = format.value === 'docx' ? writeWord(docs) : new Blob([docs.map(d => format.value === 'md' ? model.markdown(d) : model.documentText(d) + Object.entries(d.notes).map(([key, note]) => '\n\n[' + key + '] ' + note.blocks.map(model.blockText).join('\n')).join('')).join('\n\n')], {type: 'text/plain;charset=utf-8'});
    download(data, filename(scope.value === 'book' ? p.title : state.chapter.title) + '.' + format.value); closeModal(); notice('Manuscript download started. Your editable project remains open.');
  }, 'primary')]);
});
async function readImport(file) {
  if (!file) return null;
  const suffix = file.name.split('.').at(-1).toLowerCase();
  if (suffix === 'doc') throw Error('For an older .doc file, use Save As in Word or LibreOffice to make a .docx copy. Your original is not changed.');
  if (file.size > (['bookbuilder', 'json'].includes(suffix) ? model.MAX_PROJECT : model.MAX_FILE)) throw Error('Choose a manuscript no larger than 30 MB, or a Book Builder project no larger than 100 MB.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (['bookbuilder', 'json'].includes(suffix)) {
    let raw; try { raw = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes)); } catch { throw Error('This is not a readable Book Builder project file.'); }
    const project = model.validateProject(raw); await model.verifyOriginals(project); return {project};
  }
  if (!['docx', 'md', 'markdown', 'txt'].includes(suffix)) throw Error('Choose Word (.docx), Markdown, text or a saved Book Builder project.');
  let result;
  if (suffix === 'docx') result = await readWord(bytes);
  else {
    let text; try { text = new TextDecoder('utf-8', {fatal: true}).decode(bytes); } catch { throw Error('Save a UTF-8 text or Markdown copy before opening this file.'); }
    if (text.includes('\0')) throw Error('This is not a supported text manuscript.');
    result = {blocks: model.fromText(text, suffix !== 'txt'), notes: {}, warnings: [suffix === 'txt' ? 'Plain text is imported as paragraphs. The original is preserved.' : 'Headings, basic emphasis and simple lists are editable. Advanced Markdown, links and embedded HTML remain literal text; review before exporting. The original is preserved.']};
  }
  const doc = {id: model.id(), title: file.name.replace(/\.[^.]+$/, '').slice(0, 160) || 'Imported manuscript', ...result, original: {name: file.name.slice(0, 240), format: suffix, sha256: await model.digest(bytes), data: model.encode(bytes)}};
  const bounded = model.newProject(doc.title); bounded.chapters = [doc];
  return {doc: model.validateProject(bounded).chapters[0]};
}
async function importFile(file, reference) {
  if (!file) return;
  notice('Reading your file on this device…', true);
  const result = await readImport(file); $('notice').hidden = true;
  if (reference && result.project) throw Error('Open a project through Open a book. Add resources accepts individual source documents.');
  const content = [], title = result.project?.title || result.doc.title;
  content.push(node('h3', title));
  if (result.project) content.push(caption(`${result.project.chapters.length} chapters · ${result.project.sources.length} sources. This opens a separate working copy and does not replace another project’s recovery.`));
  else {
    for (const warning of result.doc.warnings) content.push(caption(warning));
    content.push(node('p', model.documentText(result.doc).slice(0, 1800) || '(Blank document)', 'import-sample'));
  }
  content.push(button(reference ? 'Add to library' + (state.project && !$('workspace').hidden ? ' and this project' : '') : 'Open working copy', async () => {
    if (reference) {
      let doc = result.doc; const existing = (await store.library()).find(d => d.original?.sha256 === doc.original.sha256); if (existing) doc = existing;
      else await store.rememberSource({...doc, kind: 'reference'});
      if (state.project && !$('workspace').hidden && !state.project.sources.some(d => d.id === doc.id)) { state.project.sources.push(model.clone(doc)); changed(); renderSources(); }
      closeModal(); notice('Resource added. Its original is preserved; manuscript text is unchanged.');
    } else {
      await recover(); const project = result.project || model.newProject(result.doc.title);
      if (result.doc) { project.chapters = [result.doc]; project.activeChapter = result.doc.id; }
      project.id = model.id(); closeModal(); await openProject(project, 0, Boolean(result.project));
    }
  }, 'primary'), button('Cancel', closeModal));
  modal(reference ? 'Review your resource' : 'Review before opening', content);
}
for (const [key, reference] of [['book-file', false], ['source-file', true]]) $(key).addEventListener('change', () => { const file = $(key).files[0]; $(key).value = ''; void safely(() => importFile(file, reference)); });
$('add-source').addEventListener('click', () => $('source-file').click());
$('use-library').addEventListener('click', () => void safely(showLibrary));
async function showLibrary() {
  const docs = await store.library(), content = [caption('Reference material belongs to your library. Choose what this book uses without changing the originals.'), button('Choose a resource file', () => { closeModal(); $('source-file').click(); }, 'primary')];
  for (const d of docs) {
    const attached = state.project?.sources.some(s => s.id === d.id) && !$('workspace').hidden;
    content.push(button(d.title + (attached ? ' · In this project' : ''), () => {
      if (state.project && !$('workspace').hidden) { if (!attached) { state.project.sources.push(model.clone(d)); changed(); } closeModal(); closePanels(); togglePanel('resources'); }
      else modal(d.title, [caption('Saved in your browser library. Open or start a book to use it there.'), node('p', model.documentText(d).slice(0, 2000), 'import-sample'), button('Back to library', showLibrary)]);
    }, 'entry'));
  }
  if (!docs.length) content.push(caption('Your library is empty. You can add resources before creating a project.'));
  modal('Your reference library', content);
}
function renderSources() {
  $('reference-view').hidden = true; $('source-list').hidden = false; const list = $('source-list'); list.replaceChildren();
  const query = model.normalize($('search-library').value);
  const docs = query ? [...state.project.chapters, ...state.project.sources] : state.project.sources;
  let shown = 0;
  for (const doc of docs) {
    const matches = query ? doc.blocks.map((b, index) => ({index, text: model.blockText(b)})).filter(b => model.normalize(b.text).includes(query)) : [{index: 0, text: 'Reference · original preserved'}];
    for (const match of matches) {
      if (++shown > 100) break;
      const b = button('', () => state.project.chapters.includes(doc) ? (selectChapter(doc.id), closePanels()) : openSource(doc, match.index), 'entry'); b.append(node('strong', doc.title), node('small', match.text.slice(0, 200))); list.append(b);
    }
  }
  if (!shown) list.append(caption(query ? 'No matching passages.' : 'Add a resource or choose one from your library.'));
  if (shown > 100) list.append(caption('First 100 matches shown. Use more specific words.'));
}
$('search-library').addEventListener('input', renderSources);
$('reference-back').addEventListener('click', renderSources);
async function openSource(doc, index = 0) {
  const sequence = ++state.referenceGeneration; const refs = await model.references(doc); if (sequence !== state.referenceGeneration) return;
  state.source = doc; state.selected = null; $('source-list').hidden = true; $('reference-view').hidden = false; $('reference-title').textContent = doc.title;
  renderBlocks($('reference-content'), doc.blocks, {references: refs}); $('link-source').disabled = true; $('reference-selection').textContent = 'Select a paragraph to connect it to your current chapter.';
  for (const e of $('reference-content').querySelectorAll('[data-passage]')) {
    const select = () => { state.selected = refs.find(r => r.passageId === e.dataset.passage); for (const p of $('reference-content').querySelectorAll('[data-passage]')) p.dataset.selected = String(p === e); $('link-source').disabled = false; $('reference-selection').textContent = 'Selected: ' + state.selected.text.slice(0, 160); };
    e.addEventListener('click', select); e.addEventListener('keydown', event => { if (['Enter', ' '].includes(event.key)) { event.preventDefault(); select(); } });
  }
  $('reference-content').children[index]?.scrollIntoView({block: 'nearest'}); await renderLinks();
}
async function renderLinks() {
  const panel = $('source-links'); panel.replaceChildren(); if (!state.source) return;
  const sourceRefs = await model.references(state.source);
  for (const edge of state.project.ledger.relationships.filter(e => e.source.resourceId === state.source.id)) {
    const chapter = state.project.chapters.find(c => c.id === edge.target.resourceId), current = sourceRefs[0]?.revision === edge.source.revision && chapter && (await model.references(chapter))[0]?.revision === edge.target.revision;
    panel.append(button((chapter?.title || 'Unavailable chapter') + (current ? ' · Connected' : ' · Earlier revision'), () => { if (chapter) { selectChapter(chapter.id); closePanels(); notice(current ? 'Connected chapter opened.' : 'This connection points to an earlier revision. Current chapter shown; the passage was not silently relocated.'); } }, 'entry'));
  }
}
$('link-source').addEventListener('click', () => void safely(async () => {
  if (!state.selected) return;
  const target = (await model.references(state.chapter))[0];
  const pick = ({resourceId, revision, passageId}) => ({resourceId, revision, passageId});
  const source = pick(state.selected);
  if (state.project.ledger.relationships.some(e => e.source.resourceId === source.resourceId && e.source.passageId === source.passageId && e.source.revision === source.revision && e.target.resourceId === target.resourceId && e.target.revision === target.revision)) { notice('This passage is already connected to this chapter revision.'); return; }
  state.project.ledger.relationships.push({id: model.id(), kind: 'related', status: 'unreviewed', source, target: pick(target), note: ''}); changed(); await renderLinks(); notice('Passage connected to this chapter. This records a relationship, not an incorporation or approval decision.');
}));
const themeFrame = {data: {}}, themeView = createThemeView({node, text: caption, button, cluster: (...nodes) => { const row = node('div', '', 'dialog-actions'); row.append(...nodes); return row; }});
$('theme-button').addEventListener('click', () => { $('theme-content').replaceChildren(); themeView($('theme-content'), themeFrame); $('theme-dialog').showModal(); });
$('theme-close').addEventListener('click', () => $('theme-dialog').close()); $('theme-dialog').addEventListener('close', () => themeFrame.onLeave?.());
window.addEventListener('beforeunload', event => { if (state.project && state.generation !== state.downloaded) { event.preventDefault(); event.returnValue = ''; } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void recover(); });
window.addEventListener('pagehide', () => void recover());
// Keep the editor's layout in normal flow. Only the usable height follows the visual viewport.
function viewport() { const v = window.visualViewport; if (v && v.scale === 1) document.body.style.height = Math.round(v.height) + 'px'; else document.body.style.removeProperty('height'); }
window.visualViewport?.addEventListener('resize', viewport); window.addEventListener('resize', viewport); viewport();
void home();
