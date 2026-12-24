// بيتولد من build.py. ما تعدلوش بإيدك.
const CACHE = 'electronics-56acdac4e2';
const FILES = ["./", "css/style.css", "data/parts.js", "data/playlist.js", "icons/192.png", "icons/512.png", "js/app.js", "js/lesson.js", "js/store.js", "js/videos.js", "js/widgets.js", "lessons/01.js", "lessons/02.js", "lessons/03.js", "lessons/04.js", "lessons/05.js", "lessons/06.js", "lessons/07.js", "lessons/08.js", "lessons/09.js", "lessons/10.js", "lessons/11.js", "lessons/12.js", "lessons/13.js", "lessons/14.js", "lessons/15.js", "lessons/16.js", "lessons/17.js", "lessons/18.js", "lessons/19.js", "lessons/20.js", "lessons/21.js", "lessons/22.js", "lessons/23.js", "lessons/24.js", "lessons/25.js", "lessons/26.js", "lessons/27.js", "lessons/28.js", "lessons/29.js", "lessons/30.js", "lessons/31.js", "lessons/32.js", "lessons/33.js", "lessons/34.js", "lessons/35.js", "lessons/36.js", "lessons/37.js", "lessons/38.js", "lessons/39.js", "lessons/40.js", "lessons/41.js", "lessons/42.js", "lessons/43.js", "lessons/44.js", "lessons/45.js", "lessons/46.js", "lessons/47.js", "lessons/48.js", "lessons/49.js", "lessons/50.js", "lessons/51.js", "lessons/52.js", "lessons/53.js", "lessons/54.js", "lessons/55.js", "lessons/56.js", "lessons/57.js", "lessons/58.js", "lessons/59.js", "lessons/60.js", "lessons/61.js", "lessons/62.js", "lessons/63.js", "lessons/64.js", "lessons/65.js", "lessons/66.js", "lessons/67.js", "lessons/68.js", "lessons/69.js", "lessons/70.js", "lessons/71.js", "lessons/72.js", "lessons/73.js", "lessons/74.js", "lessons/75.js", "manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('electronics-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })
    .then(r => r || (e.request.mode === 'navigate' ? c.match('./') : fetch(e.request)))));
});
