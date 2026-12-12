/* 离线缓存：打开时直接用本机缓存（网络慢或被墙也能秒开），同时在后台取新版本，下次打开生效。
   只缓存本站文件，应用不向任何其他服务器发请求。发布新版时把 V 加一。 */
const V = 'lumen-v4';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'fonts/outfit.woff2', 'fonts/jetbrains-mono.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

/* 先给缓存里的版本；后台联网更新缓存。缓存里没有时才等网络。 */
function cacheFirst(e, key) {
  let store = Promise.resolve();
  const update = fetch(e.request).then((res) => {
    if (res.ok) {
      const copy = res.clone();
      store = caches.open(V).then((c) => c.put(key, copy));
    }
    return res;
  });
  e.waitUntil(update.then(() => store).catch(() => {}));
  e.respondWith(caches.match(key).then((hit) => hit || update));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  /* 打开应用（含 ?new=1 这样的快捷入口）都用同一份页面 */
  if (req.mode === 'navigate') cacheFirst(e, 'index.html');
  else cacheFirst(e, req);
});
