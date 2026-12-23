// كل حاجة بتتحفظ على الموبايل نفسه بس.
(function () {
  const KEY = 'electronics.v1';
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  for (const k of ['done', 'quiz', 'labq', 'pos', 'bought']) s[k] = s[k] || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  window.Store = {
    get: (k, id) => s[k][id],
    set(k, id, v) { if (v === undefined || v === false) delete s[k][id]; else s[k][id] = v; save(); },
    get speed() { return s.speed || 1; },
    set speed(v) { s.speed = v; save(); },
    count: k => Object.keys(s[k]).length
  };
})();
