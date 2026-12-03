/* Aula Virtual Faustino Pre – service worker mínimo (orden del ingeniero 01-dic).
 * Guarda SOLO la página y sus íconos para que abra como app. Nunca guarda respuestas del motor
 * (datos del alumno, links de Zoom o de YouTube): todo lo que no sea de este mismo sitio va directo a la red.
 * Página: primero la red (siempre la versión más nueva); si no hay internet, la copia guardada. */
const CACHE = 'aula-faustino-v4';
const PAGINA = ['aulavirtual.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(PAGINA)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;           // motor, Zoom, YouTube: sin tocar
  const nombre = u.pathname.split('/').pop() || 'aulavirtual.html';
  if (!PAGINA.includes(nombre)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(nombre, copia)); }
    return r;
  }).catch(() => caches.match(nombre)));
});
