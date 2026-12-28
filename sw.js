const CACHE = "resto-africa-v1";
const FICHIERS = [
  "./",
  "./index.html",
  "./admin.html",
  "./commande-en-ligne.html",
  "./firebase.js",
  "./desktop.css",
  "./manifeste.json"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(c =>
      Promise.all(FICHIERS.map(f => c.add(f).catch(() => {})))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(noms => Promise.all(noms.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const memeSite = url.origin === self.location.origin;
  const gstatic = url.hostname.endsWith("gstatic.com");
  if (!memeSite && !gstatic) return;

  e.respondWith(
    fetch(req)
      .then(rep => {
        if (rep && (rep.ok || rep.type === "opaque")) {
          const copie = rep.clone();
          caches.open(CACHE).then(c => c.put(req, copie));
        }
        return rep;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then(rep => {
          if (rep) return rep;
          if (req.mode === "navigate") return caches.match("./index.html");
          return new Response("", { status: 503 });
        })
      )
  );
});
