// Recovery is device-local convenience. Downloaded project files are the portable backup.
const NAME = 'homegroups-book-builder-browser-v1';
let database;
async function db() {
  if (!database) database = new Promise((resolve, reject) => {
    const request = indexedDB.open(NAME, 2);
    request.onupgradeneeded = event => {
      if (event.oldVersion < 1) { request.result.createObjectStore('projects', {keyPath: 'id'}); request.result.createObjectStore('library', {keyPath: 'id'}); }
      if (event.oldVersion < 2) {
        const summaries = request.result.createObjectStore('summaries', {keyPath: 'id'});
        request.transaction.objectStore('projects').openCursor().onsuccess = e => { const cursor = e.target.result; if (cursor) { const {id, title, updatedAt, version} = cursor.value; summaries.put({id, title, updatedAt, version}); cursor.continue(); } };
      }
    };
    request.onsuccess = () => { const result = request.result; result.onversionchange = () => result.close(); resolve(result); };
    request.onerror = () => { database = null; reject(Error('Browser recovery is unavailable. Download your project to keep your work.')); };
    request.onblocked = () => reject(Error('Close older Book Builder tabs to enable browser recovery.'));
  });
  return database;
}
async function transact(store, mode, work) {
  const connection = await db();
  return new Promise((resolve, reject) => {
    const tx = connection.transaction(store, mode); let result, failure;
    tx.oncomplete = () => resolve(result);
    tx.onerror = tx.onabort = () => reject(failure || Error('Browser recovery could not be stored. Download your project now.'));
    try { work(tx.objectStore(Array.isArray(store) ? store[0] : store), v => { result = v; }, message => { failure = Error(message); tx.abort(); }); }
    catch (error) { failure = error; tx.abort(); }
  });
}
export const list = () => transact('summaries', 'readonly', (s, done) => { s.getAll().onsuccess = e => done(e.target.result.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))); });
export const get = id => transact('projects', 'readonly', (s, done) => { s.get(id).onsuccess = e => done(e.target.result); });
export const library = () => transact('library', 'readonly', (s, done) => { s.getAll().onsuccess = e => done(e.target.result); });
export const rememberSource = doc => transact('library', 'readwrite', (s, done) => { s.put(doc); done(true); });
export const clearDevice = () => transact(['projects', 'summaries', 'library'], 'readwrite', (s, done) => { for (const name of ['projects', 'summaries', 'library']) s.transaction.objectStore(name).clear(); done(true); });
export const recover = (project, expected) => transact(['projects', 'summaries'], 'readwrite', (s, done, fail) => {
  s.get(project.id).onsuccess = event => {
    const prior = event.target.result;
    if ((prior?.version || 0) !== expected) { fail('Another tab changed this project’s recovery copy. Download your work before reopening it; nothing was overwritten.'); return; }
    const version = expected + 1;
    const summary = {id: project.id, title: project.title, updatedAt: project.updatedAt, version};
    s.put({...summary, project}); s.transaction.objectStore('summaries').put(summary); done(version);
  };
});
