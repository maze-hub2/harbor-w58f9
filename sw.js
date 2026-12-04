// 뜨개노트 서비스 워커: 앱 파일을 폰에 저장해 두고 인터넷 없이도 열리게 해요.
// 앱을 업데이트할 때는 아래 버전 숫자를 올려 주세요.
const CACHE = 'knit-notes-v0.9.3';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './NanumDaSiSiJagHae.ttf', './pdfjs.min.js', './pdfjs.worker.min.js', './jua.woff2', './gowun-batang.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      // 같은 주소(github.io)에 있는 다른 앱의 저장 파일은 건드리지 않고, 이 앱의 예전 버전만 지워요
      .then(keys => Promise.all(keys.filter(k => k.startsWith('knit-notes-v') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 저장해 둔 파일을 먼저 보여 주고, 인터넷이 되면 뒤에서 새 버전을 받아 둬요.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cached => {
      const net = fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => cached || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
      return cached || net;
    })
  );
});
