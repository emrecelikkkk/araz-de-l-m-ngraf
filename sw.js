// Limnigraf Defteri servis çalışanı: önce ağ, olmazsa önbellek (güncellemeler hemen gelir, sahada internet yokken de açılır)
var SURUM = "limnigraf-v1";
var DOSYALAR = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(SURUM).then(function (c) { return c.addAll(DOSYALAR); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (adlar) {
      return Promise.all(adlar.filter(function (a) { return a !== SURUM; }).map(function (a) { return caches.delete(a); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var istek = e.request;
  if (istek.method !== "GET" || new URL(istek.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(istek).then(function (cevap) {
      var kopya = cevap.clone();
      caches.open(SURUM).then(function (c) { c.put(istek, kopya); });
      return cevap;
    }).catch(function () {
      return caches.match(istek).then(function (c) { return c || caches.match("./index.html"); });
    })
  );
});
