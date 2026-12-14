/* Tile Tile service worker — makes the whole app work offline.
 * When you change any file later, bump VERSION so phones pick up the new files. */
var VERSION = 'tiletile-1.2.0';
var ASSETS = [
  './', './index.html', './styles.css', './config.js', './engine.js', './qr.js', './sounds.js', './app.js', './relay-notice.js', './manifest.webmanifest',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];
var OPTIONAL = ['./ads.js', './privacy.html'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return c.addAll(ASSETS).then(function () {
      return Promise.all(OPTIONAL.map(function (u) { return c.add(u).catch(function () {}); }));
    });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('tiletile-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;              // ads, Relay Relay and other sites go straight to the network
  var scope = new URL(self.registration.scope).pathname;
  if (req.mode === 'navigate') {
    if (url.pathname === scope || url.pathname === scope + 'index.html') {
      e.respondWith(caches.match('./index.html').then(function (hit) { return hit || fetch(req); }).catch(function () { return fetch(req); }));
    } else {
      // other pages (like the download page): live first, saved copy when offline
      e.respondWith(fetch(req).then(function (res) {
        var copy = res.clone(); if (res.ok) caches.open(VERSION).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () { return caches.match(req).then(function (hit) { return hit || caches.match('./index.html'); }); }));
    }
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      if (res && res.ok && res.type === 'basic' && url.pathname.indexOf(scope) === 0) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
      }
      return res;
    });
  }));
});
