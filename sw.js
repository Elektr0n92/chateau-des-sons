// Jeu hors ligne. Changer le numéro à chaque mise à jour des fichiers.
importScripts('sons.js'); // liste des voix (deux textes peuvent partager un fichier : addAll refuse les doublons)
const CACHE = 'chateau-10';
const FICHIERS = [...[...new Set(Object.values(SONS))].map(f => 'sons/' + f), 'sons.js', './', 'index.html', 'style.css', 'lecon.js', 'persos.js', 'ecoute.js', 'royaume.js', 'app.js', 'manifest.webmanifest',
  'polices/andika-latin-400-normal.woff2', 'polices/andika-latin-700-normal.woff2',
  'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('chateau-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET') e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
