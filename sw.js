// Offline support: network-first for everything, falling back to the cache when offline.
// VERSION and VERSIONED are rewritten by tools/build-data.js (a hash of the app's css/js) — do not edit by hand.
// Every css/js URL carries ?v=VERSION, so an update can never mix old and new files.
const VERSION = 'c2dce69630';
const VERSIONED = ['css/style.css', 'js/tamil.js', 'js/data.js', 'js/app.js', 'js/palette.js', 'js/icons.js', 'js/home-art.js', 'js/views/home.js', 'js/write-art.js', 'js/sign-art.js', 'js/ladder-art.js', 'js/views/numbers.js', 'js/views/fractions.js', 'js/table-art.js', 'js/views/tables.js', 'js/views/measures.js', 'js/views/methods.js', 'js/puzzle-art.js', 'js/puzzle-scene.js', 'js/practice-art.js', 'js/method-art.js', 'js/views/puzzles.js', 'js/views/practice.js', 'js/history-art.js', 'js/views/history.js', 'js/about-art.js', 'js/views/about.js'];

const CACHE = 'kanakkathikaram-' + VERSION;
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/AnekTamil-Regular.woff2', 'fonts/AnekTamil-Medium.woff2', 'fonts/AnekTamil-SemiBold.woff2', 'fonts/AnekTamil-Bold.woff2', 'fonts/NotoSerifTamil.woff2',
  ...VERSIONED.map((url) => url + '?v=' + VERSION),
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS.map((url) => new Request(url, { cache: 'no-cache' }))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // cache: 'no-cache' revalidates with the server so a new release shows up on the next load.
  const sameOrigin = new URL(e.request.url).origin === self.location.origin;
  e.respondWith(
    fetch(sameOrigin ? new Request(e.request, { cache: 'no-cache' }) : e.request)
      .then((res) => {
        if (res.ok && sameOrigin) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      // offline: exact match first, then the same file ignoring its ?v= stamp
      .catch(() => caches.match(e.request).then((hit) => hit || caches.match(e.request, { ignoreSearch: true })))
  );
});
