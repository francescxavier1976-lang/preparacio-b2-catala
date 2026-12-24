/* Pont a pont: desa l'app al mòbil perquè funcioni sense connexió.
   Amb connexió, busca sempre la versió nova; si triga més de 3 segons o no n'hi ha, fa servir la desada. */
const NOM = "pont-a-pont-1";
const FITXERS = ["./", "manifest.webmanifest", "icona-192.png", "icona-512.png", "icona-retallable-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(NOM).then(c => c.addAll(FITXERS))) });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith("pont-a-pont-") && k !== NOM).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const clau = e.request.mode === "navigate" ? "./" : e.request;
  const xarxa = fetch(e.request).then(async r => { if (r.ok) await (await caches.open(NOM)).put(clau, r.clone()); return r });
  const desada = () => caches.open(NOM).then(c => c.match(clau));
  e.waitUntil(xarxa.catch(() => {}));
  e.respondWith(Promise.race([xarxa, new Promise((_, no) => setTimeout(no, 3000))]).catch(async () => await desada() || xarxa));
});
