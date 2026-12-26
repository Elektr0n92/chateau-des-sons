// Jeu hors ligne. Changer les deux numéros (et VERSION dans app.js) à chaque mise à jour des fichiers.
importScripts('sons.js?v=23'); // liste des voix (deux textes peuvent partager un fichier : addAll refuse les doublons)
const CACHE = 'chateau-23';
const VOIX = [...new Set(Object.values(SONS))].map(f => 'sons/' + f);
const FICHIERS = ['sons.js', './', 'index.html', 'style.css', 'lecon.js', 'persos.js', 'plaine.css', 'plaine.js',
  'papier/bijou.webp', 'papier/corps.webp', 'papier/loulou.webp', 'papier/moto.webp', 'papier/ours.webp', 'papier/patte.webp', 'papier/paysage.webp', 'papier/repos.webp', 'papier/roue.webp', 'papier/sapin.webp', 'papier/soleil.webp', 'papier/sommeil.webp', 'papier/tete.webp',
  'ecoute.js', 'royaume.js', 'lettres.js', 'ciel.js', 'app.js', 'manifest.webmanifest',
  'polices/andika-latin-400-normal.woff2', 'polices/andika-latin-700-normal.woff2',
  'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png'];

// D'abord le jeu, en quelques secondes : une correction doit pouvoir arriver même si la page plante vite.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
// Puis les voix, gardées d'une version à l'autre et complétées à chaque ouverture, quand la page le demande : l'activation n'attend pas. Une voix refaite doit donc changer de nom.
let rangement = null;
function ranger() {
  return rangement ||= (async () => {
    const c = await caches.open('voix'), la = new Set((await c.keys()).map(r => new URL(r.url).pathname.split('/').pop()));
    const manquent = VOIX.filter(f => !la.has(f.split('/').pop()));
    for (let i = 0; i < manquent.length; i += 12) await Promise.all(manquent.slice(i, i + 12).map(async f => {
      const r = await caches.match(f) || await fetch(f); if (r.ok) await c.put(f, r);
    }));
    await Promise.all((await caches.keys()).filter(n => n.startsWith('chateau-') && n !== CACHE).map(n => caches.delete(n)));
  })().catch(() => {}).finally(() => { rangement = null; });
}
self.addEventListener('message', e => { if (e.data === 'ranger') e.waitUntil(ranger()); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Le jeu d'abord dans sa version, sinon une ancienne pourrait répondre pendant le rangement.
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || caches.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
