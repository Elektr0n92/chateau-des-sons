// Jeu hors ligne. Changer les deux numéros (et VERSION dans app.js) à chaque mise à jour des fichiers.
importScripts('sons.js?v=37'); // liste des voix (deux textes peuvent partager un fichier : addAll refuse les doublons)
const CACHE = 'chateau-37';
const VOIX = [...new Set(Object.values(SONS))].map(f => 'sons/' + f);
const FICHIERS = ['albums.js','albums.css',
  ...Array.from({length:27},(_,j)=>'papier/page-'+Math.floor(j/9)+'-'+j%9+'.webp'),
  'sons.js', './', 'index.html', 'style.css', 'lecon.js', 'persos.js', 'plaine.css', 'plaine.js',
  'atelier.css', 'vie.css', 'vie.js', 'ruisseau.js', 'ruisseau.css',
  'voyages.css', 'etoiles.js', 'etoiles.css', 'passages.js', 'passages.css', 'escales.js', 'escales.css',
  'papier/feu.webp','papier/bleu.webp','papier/fleur.webp','papier/cœur.webp','papier/œuf.webp','papier/nœud.webp','papier/foin.webp','papier/coin.webp','papier/point.webp','papier/fille.webp','papier/bille.webp','papier/papillon.webp','papier/agneau.webp','papier/montagne.webp','papier/nid.webp','papier/ligne.webp','papier/veilleuse.webp','papier/berceau.webp','papier/carte.webp','papier/alpage.webp', 'voyages.js',
  'papier/panda.webp','papier/ruban.webp','papier/maman.webp','papier/lapin.webp','papier/lutin.webp','papier/lait.webp','papier/balai.webp','papier/palais.webp','papier/taupe.webp','papier/saule.webp','papier/jaune.webp','papier/bateau.webp','papier/chapeau.webp','papier/chameau.webp','papier/cadeau.webp','papier/astre.webp','papier/bambous.webp','papier/clairiere.webp','papier/roses.webp','papier/couleurs.webp','papier/oasis.webp',
  'papier/ballon.webp', 'papier/mouton.webp', 'papier/cochon.webp', 'papier/pont.webp', 'papier/bosquet.webp', 'papier/moulinon.webp', 'papier/ruisseau.webp', 'papier/ruisseau-mobile.webp',
  'atelier/avion.webp', 'atelier/ballon.webp', 'atelier/bouche.webp', 'atelier/buisson.webp', 'atelier/cabane.webp',
  'atelier/caribou.webp', 'atelier/chateau.webp', 'atelier/ciel-m.webp', 'atelier/ciel.webp', 'atelier/coq.webp',
  'atelier/cour-m.webp', 'atelier/cour.webp', 'atelier/cygne.webp', 'atelier/dauphin.webp', 'atelier/douche.webp',
  'atelier/ecole.webp', 'atelier/fee.webp', 'atelier/fontaine.webp', 'atelier/gateau.webp', 'atelier/hibou.webp',
  'atelier/ile.webp', 'atelier/kiwi.webp', 'atelier/koala.webp', 'atelier/lecture-m.webp', 'atelier/lecture.webp',
  'atelier/lune.webp', 'atelier/moto.webp', 'atelier/moulin.webp', 'atelier/nuage.webp', 'atelier/palais-m.webp',
  'atelier/palais.webp', 'atelier/pont.webp', 'atelier/renard.webp', 'atelier/ruche.webp', 'atelier/serpent.webp',
  'atelier/taxi.webp', 'atelier/tente.webp', 'atelier/tigre.webp', 'atelier/usine.webp', 'atelier/zebre.webp',
  'theatre.css', 'theatre.js', 'suites.css', 'suites.js',
  'papier/ailes.webp', 'papier/balise.webp', 'papier/fete-mobile.webp', 'papier/fete.webp', 'papier/lampion.webp', 'papier/lanternes-mobile.webp', 'papier/lanternes.webp', 'papier/moulin-mobile.webp', 'papier/moulin.webp', 'papier/phare-mobile.webp', 'papier/phare.webp', 'papier/tour.webp',
  'papier/jardin-mobile.webp', 'papier/vallee-mobile.webp', 'papier/prairie-mobile.webp', 'papier/rivage-mobile.webp',
  'papier/abeille.webp', 'papier/ami.webp', 'papier/bijou.webp', 'papier/chat.webp', 'papier/cheval.webp',
  'papier/cheval0.webp', 'papier/cheval1.webp', 'papier/cheval2.webp', 'papier/cheval3.webp', 'papier/chou.webp',
  'papier/corps.webp', 'papier/elephant.webp', 'papier/elephant0.webp', 'papier/elephant1.webp', 'papier/elephant2.webp',
  'papier/elephant3.webp', 'papier/etoile.webp', 'papier/iris.webp', 'papier/jardin.webp', 'papier/lama.webp',
  'papier/lama0.webp', 'papier/lama1.webp', 'papier/lama2.webp', 'papier/lama3.webp', 'papier/loulou.webp',
  'papier/mare.webp', 'papier/moto.webp', 'papier/mouche.webp', 'papier/mur.webp', 'papier/orange.webp',
  'papier/ours.webp', 'papier/patte.webp', 'papier/paysage.webp', 'papier/poire.webp', 'papier/prairie.webp',
  'papier/rame.webp', 'papier/repos.webp', 'papier/rivage.webp', 'papier/roi.webp', 'papier/roue.webp',
  'papier/sapin.webp', 'papier/soleil.webp', 'papier/sommeil.webp', 'papier/tete.webp', 'papier/tortue.webp',
  'papier/vache.webp', 'papier/vallee.webp', 'papier/voile.webp', 'papier/voiture.webp',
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
// Les lecteurs multimédias mobiles demandent parfois un fragment du MP3.
// Répondre avec la plage demandée même si le fichier complet est en cache.
async function lireExtrait(requete, reponse) {
  const plage = /^bytes=(\d+)-(\d*)$/.exec(requete.headers.get('range') || '');
  if (!plage || reponse.status !== 200 || !new URL(requete.url).pathname.endsWith('.mp3')) return reponse;
  const donnees = await reponse.blob();
  const debut = Number(plage[1]), fin = Math.min(donnees.size - 1, plage[2] ? Number(plage[2]) : Infinity);
  if (debut > fin) return new Response(null, {status:416,headers:{'Content-Range':'bytes */'+donnees.size}});
  return new Response(donnees.slice(debut,fin+1), {status:206, headers:{
    'Content-Type':'audio/mpeg', 'Accept-Ranges':'bytes', 'Content-Length':String(fin-debut+1),
    'Content-Range':`bytes ${debut}-${fin}/${donnees.size}`
  }});
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Le jeu d'abord dans sa version, sinon une ancienne pourrait répondre pendant le rangement.
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || caches.match(e.request, { ignoreSearch: true })).then(r => r ? lireExtrait(e.request, r) : fetch(e.request)));
});
