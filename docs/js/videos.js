// بيوصل الصفحة بفولدر الفيديوهات على الموبايل. مفيش فيديو بيترفع في أي حتة.
(function () {
  const files = {};
  const byOrig = {};
  PLAYLIST.forEach(p => { byOrig[p.orig] = p.n; });
  let handle = null;
  const V = window.Videos = {
    state: 'none', // none | locked | ready
    canFolder: 'showDirectoryPicker' in window,
    count: () => Object.keys(files).length
  };

  function numberOf(name) {
    if (name[0] === '.' || !/\.(mp4|mkv|webm|m4v)$/i.test(name)) return 0;
    let m = name.match(/^(\d{1,2})\s*-/);
    if (m) return +m[1];
    m = name.match(/(?:__|::)\s*(\d+)\s*-/);
    return m ? byOrig[+m[1]] || 0 : 0;
  }
  function db() {
    return new Promise((ok, no) => {
      const r = indexedDB.open('electronics', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
    });
  }
  async function kv(mode, fn) {
    const d = await db();
    return new Promise((ok, no) => {
      const q = fn(d.transaction('kv', mode).objectStore('kv'));
      q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error);
    });
  }
  async function scan() {
    for (const k in files) delete files[k];
    for await (const h of handle.values()) {
      if (h.kind !== 'file') continue;
      const n = numberOf(h.name);
      if (n && (!files[n] || /^\d/.test(h.name))) files[n] = h;
    }
    V.state = V.count() ? 'ready' : 'none';
  }
  V.restore = async function () {
    if (!V.canFolder) return;
    try {
      handle = await kv('readonly', s => s.get('dir'));
      if (!handle) return;
      if (await handle.queryPermission({ mode: 'read' }) === 'granted') await scan();
      else V.state = 'locked';
    } catch (e) { handle = null; }
  };
  V.unlock = async function () {
    if (await handle.requestPermission({ mode: 'read' }) !== 'granted') return false;
    await scan();
    return V.state === 'ready';
  };
  V.pickFolder = async function () {
    handle = await window.showDirectoryPicker({ id: 'videos', mode: 'read' });
    await scan();
    if (V.state === 'ready') await kv('readwrite', s => s.put(handle, 'dir'));
    return V.count();
  };
  V.useFiles = function (list) {
    for (const f of list) { const n = numberOf(f.name); if (n) files[n] = f; }
    V.state = V.count() ? 'ready' : 'none';
    return V.count();
  };
  V.has = n => !!files[n];
  V.file = async n => { const f = files[n]; return f && (f.getFile ? f.getFile() : f); };
})();
