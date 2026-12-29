// Le ciel des lettres : avant les royaumes, on y apprend le son de chaque lettre.
// Chaque lettre est une étoile endormie. Trois jeux la réveillent : elle ouvre les yeux, elle sourit, puis elle chante, et son ami apparaît dans le jardin.
// Quand toute une constellation est réveillée, elle se dessine. Les lettres réveillées chantent quand on les touche, et à deux quand on les réunit : m + a, « ma ».

const VOYELLES = 'aeiouyé';
// ami : le mot de la lettre, qui apparaît dans le jardin. pres : les lettres qui lui ressemblent. grandes : majuscules à écarter.
// mots : [le bon, deux autres] pour « dans quel mot entends-tu ce son ? » ; syl : un mot où trouver la syllabe ; oreille : [juste, autres].
const LETTRE = {
  a: { ami: 'abeille', pres: 'oed', grandes: 'oé', mots: [['avion', 'moto', 'lune'], ['chat', 'bijou', 'école']], syl: 'caribou' },
  e: { ami: 'renard', pres: 'aco', grandes: 'au', mots: [['cheval', 'moto', 'lama'], ['renard', 'bijou', 'mouton']], syl: 'cheval' },
  i: { ami: 'iris', pres: 'ljt', grandes: 'au', mots: [['île', 'moto', 'vache'], ['bijou', 'lama', 'école']], syl: 'bijou' },
  o: { ami: 'orange', pres: 'ace', grandes: 'ie', mots: [['moto', 'lama', 'île'], ['orange', 'vache', 'bijou']], syl: 'école' },
  u: { ami: 'tortue', pres: 'nvo', grandes: 'oi', mots: [['lune', 'moto', 'chat'], ['usine', 'lama', 'école']], syl: 'voiture' },
  y: { ami: 'cygne', pres: 'vjg', grandes: 'iu', mots: [['cygne', 'moto', 'vache']], oreille: ['y', 'a', 'o'] },
  é: { ami: 'éléphant', pres: 'eèa', grandes: 'ia', mots: [['étoile', 'lama', 'moto'], ['fée', 'lune', 'chat']], syl: 'étoile' },
  l: { ami: 'lune', pres: 'itf', grandes: 'mr', mots: [['lama', 'moto', 'chat'], ['lune', 'roi', 'vache']], oreille: ['la', 'ma', 'ra'] },
  m: { ami: 'moulin', pres: 'nur', grandes: 'ln', mots: [['moto', 'chat', 'bijou'], ['mouche', 'roi', 'étoile']], oreille: ['ma', 'la', 'ra'] },
  r: { ami: 'ruche', pres: 'nvt', grandes: 'pl', mots: [['roi', 'chat', 'moto'], ['renard', 'lama', 'bijou']], oreille: ['ra', 'la', 'ma'] },
  s: { ami: 'sapin', pres: 'ace', grandes: 'lr', mots: [['serpent', 'moto', 'roi'], ['iris', 'lama', 'bijou']], oreille: ['sa', 'ma', 'la'] },
  f: { ami: 'fontaine', pres: 'tlj', grandes: 'es', mots: [['fée', 'roi', 'lama'], ['éléphant', 'moto', 'chat']], oreille: ['fa', 'la', 'ra'] },
  v: { ami: 'vache', pres: 'uyn', grandes: 'nu', mots: [['voiture', 'lama', 'moto'], ['avion', 'chat', 'roi']], oreille: ['va', 'sa', 'ma'] },
  n: { ami: 'nuage', pres: 'mur', grandes: 'mv', mots: [['nuage', 'moto', 'roi'], ['lune', 'vache', 'bijou']], oreille: ['na', 'va', 'la'] },
  p: { ami: 'pont', pres: 'qbd', grandes: 'fr', mots: [['poire', 'lune', 'vache'], ['serpent', 'moto', 'roi']], oreille: ['pa', 'la', 'fa'] },
  d: { ami: 'doudou', pres: 'baq', grandes: 'po', mots: [['dauphin', 'roi', 'lune'], ['doudou', 'moto', 'vache']], oreille: ['da', 'sa', 'fa'] },
  t: { ami: 'tente', pres: 'lfi', grandes: 'fl', mots: [['tigre', 'lune', 'vache'], ['moto', 'lama', 'roi']], oreille: ['ta', 'ma', 'sa'] },
  c: { ami: 'cabane', pres: 'oea', grandes: 'os', mots: [['caribou', 'lune', 'vache'], ['école', 'roi', 'moto']], oreille: ['ca', 'va', 'na'] },
  b: { ami: 'buisson', pres: 'dph', grandes: 'rf', mots: [['ballon', 'lune', 'roi'], ['bijou', 'moto', 'vache']], oreille: ['ba', 'fa', 'ra'] },
  z: { ami: 'zèbre', pres: 'xsn', grandes: 'sn', mots: [['zèbre', 'moto', 'lama'], ['lézard', 'vache', 'lune']], oreille: ['za', 'sa', 'va'] },
  g: { ami: 'gâteau', pres: 'qyp', grandes: 'cq', mots: [['gâteau', 'lune', 'iris'], ['guitare', 'moto', 'vache']], syl: 'gâteau' },
  k: { ami: 'koala', pres: 'hxl', grandes: 'hr', mots: [['koala', 'lune', 'vache'], ['kiwi', 'moto', 'lama']], syl: 'koala' },
  q: { ami: 'coq', pres: 'pgd', grandes: 'og', mots: [['coq', 'lune', 'vache'], ['quatre', 'moto', 'lama']], oreille: ['qui', 'ri', 'li'] },
  h: { ami: 'hibou', pres: 'nbk', grandes: 'nk', muette: ['hibou', 'hérisson', 'hôpital'] },
  w: { ami: 'kiwi', pres: 'vmx', grandes: 'vm', mots: [['kiwi', 'moto', 'lune'], ['sandwich', 'vache', 'lama']], syl: 'kiwi' },
  x: { ami: 'taxi', pres: 'zkv', grandes: 'zk', mots: [['taxi', 'moto', 'vache'], ['saxophone', 'lune', 'lama']], syl: 'taxi' },
  j: { ami: 'bijou', pres: 'igl', grandes: 'lt', mots: [['bijou', 'moto', 'lama']], oreille: ['ju', 'lu', 'tu'] },
};
const LETTRES = Object.keys(LETTRE);

const etapesDe = l => {
  const d = LETTRE[l], id = n => `l-${l}-${n}`;
  return [
    etape(id(1), 'Je la découvre', l, 'suite', { ciel: true, parts: [['lettres', { cartes: [[l, d.ami]] }], ['trace', { lettres: [l] }]] }),
    etape(id(2), 'Je la retrouve', l, 'suite', { ciel: true, parts: [['cherche', { grilles: [[l, [...d.pres, ...d.pres]]] }], ['majuscules', { series: [[l, ...d.grandes]] }]] }),
    etape(id(3), d.muette ? 'Elle est muette' : "Je l'entends", l, 'suite', { ciel: true, parts: d.muette ? [['muette', { mots: d.muette }]] : [['debut', { series: d.mots.map(m => [l, ...m]) }], d.syl ? ['syllabe', { series: [[l, d.syl]] }] : ['oreille', { series: [d.oreille] }]] }),
  ];
};
// places : où est chaque étoile (en % du ciel) ; dessin : la figure, dans un cadre 100 × 100 ; jardin : où est chaque ami [x %, y % depuis le bas, taille].
const CIEL = [
  { nom: 'Les voyelles', lettres: ['a', 'e', 'i', 'o', 'u', 'y', 'é'], figure: "Une couronne !", nuit: ['#2a2462', '#6d58b8', '#e7a6c8'],
    places: { a: [12, 34], e: [31, 56], i: [50, 24], o: [69, 56], u: [88, 34], y: [77, 86], é: [23, 86] }, dessin: 'M12 34 31 56 50 24 69 56 88 34 77 86H23Z',
    jardin: { abeille: [30, 66, 12], renard: [13, 34, 20], iris: [38, 24, 15], orange: [41, 5, 10], tortue: [24, 4, 15], cygne: [84, 46, 19], éléphant: [59, 36, 25] },
    conte: etape('v-conte', 'Histoire', '✨', 'conte', { ciel: true, decor: 'jardin', debut: "Il était une fois un jardin, tout calme et tout vide.", fin: "Les amis se reposent dans le jardin. Tu as créé toute l'histoire.", pas: [
      { dit: "Une fleur violette pousse dans l'herbe : un iris. Quelle lettre chante au début ?", mot: 'iris', lettre: 'i', parmi: ['i', 'a', 'o'], x: 22, y: 8, t: 1.1,
        suite: "Un iris ! Il sent très bon." },
      { dit: "Bzzz ! Une abeille arrive. Quelle lettre chante au début ?", mot: 'abeille', lettre: 'a', parmi: ['a', 'u', 'é'], x: 56, y: 58, t: 0.7,
        suite: "Une abeille ! Elle cherche une fleur.",
        geste: { dit: "Pose l'abeille sur l'iris.", glisse: 'abeille', vers: ['iris'], place: [.62, .62], taille: .5, puis: "Elle goûte le bon nectar." } },
      { dit: "Le sol tremble ! Un éléphant arrive. Quelle lettre chante au début ?", mot: 'éléphant', lettre: 'é', parmi: ['é', 'i', 'a'], x: 60, y: 20, t: 1.6,
        suite: "Un éléphant ! Il a une très longue trompe.",
        geste: { dit: "Touche l'éléphant pour le faire avancer.", touche: 'éléphant', va: [[74, 14]] } },
      { dit: "Il a faim. Il voit une belle orange. Quelle lettre chante au début ?", mot: 'orange', lettre: 'o', parmi: ['o', 'u', 'é'], x: 42, y: 4, t: 0.55,
        suite: "Une orange ! Elle est bien ronde.",
        geste: { dit: "Donne l'orange à l'éléphant.", glisse: 'orange', vers: ['éléphant'], place: [.9, .16], taille: .3, puis: "Miam ! Quel régal." } },
      { dit: "Une tortue arrive, tout doucement. Quelle lettre chante à la fin ?", mot: 'tortue', lettre: 'u', parmi: ['u', 'o', 'i'], x: 12, y: 2, t: 0.95,
        suite: "Une tortue ! Elle voulait voir ses amis.",
        geste: { dit: "Touche la tortue pour l'aider à avancer.", touche: 'tortue', va: [[26, 3], [40, 4]] } }] }) },
  { nom: 'Le cerf-volant', lettres: ['l', 'm', 'r', 's'], figure: "Un cerf-volant !", nuit: ['#152a5c', '#3a6db0', '#a9e0e8'],
    places: { l: [50, 20], m: [22, 47], r: [78, 47], s: [50, 84] }, dessin: 'M50 20 78 47 50 84 22 47Z',
    jardin: { lune: [87, 72, 13], moulin: [20, 36, 30], ruche: [37, 8, 16], sapin: [64, 40, 27] } },
  { nom: 'Le cœur', lettres: ['f', 'v', 'n', 'p', 'd'], figure: "Un cœur !", nuit: ['#3b1d56', '#a2458f', '#ffc2b0'],
    places: { f: [20, 30], v: [50, 42], n: [80, 30], p: [31, 72], d: [69, 72] }, dessin: 'M50 42C42 8 6 14 14 44 20 64 40 80 50 94 60 80 80 64 86 44 94 14 58 8 50 42Z',
    jardin: { fontaine: [48, 34, 22], vache: [17, 12, 24], nuage: [80, 76, 18], pont: [78, 40, 26], doudou: [40, 4, 13] } },
  { nom: 'Le papillon', lettres: ['t', 'c', 'b', 'j'], figure: "Un papillon !", nuit: ['#0f3550', '#22809a', '#c9f0c4'],
    places: { t: [22, 28], c: [78, 28], b: [27, 76], j: [73, 76] }, dessin: 'M50 50C44 8 4 4 8 34 10 52 34 54 48 52 24 54 10 74 22 88 38 98 50 72 50 60 50 72 62 98 78 88 90 74 76 54 52 52 66 54 90 52 92 34 96 4 56 8 50 50Z',
    jardin: { cabane: [18, 38, 32], tente: [50, 36, 23], buisson: [79, 42, 22], bijou: [44, 6, 11] } },
  // Les plus rares et les plus malines, pour finir : elles n'empêchent aucun royaume de s'ouvrir.
  { nom: 'La fusée', lettres: ['z', 'g', 'k', 'q'], figure: "Une fusée !", nuit: ['#1b1440', '#4b3fa0', '#f0a58f'],
    places: { z: [50, 22], g: [30, 52], k: [70, 52], q: [50, 80] }, dessin: 'M50 2C72 20 80 44 76 66L94 92 68 86 50 98 32 86 6 92 24 66C20 44 28 20 50 2Z',
    jardin: { zèbre: [17, 36, 26], gâteau: [36, 5, 15], koala: [58, 40, 19], coq: [36, 34, 17] } },
  { nom: 'La baguette magique', lettres: ['h', 'w', 'x'], figure: "Une baguette magique !", nuit: ['#2b1238', '#6b2f86', '#f7c7d9'],
    places: { h: [62, 30], w: [43, 58], x: [24, 78] }, dessin: 'M62 -4 71 18 96 22 78 40 82 64 62 53 26 90 16 84 48 48 46 40 28 22 53 18Z',
    jardin: { hibou: [22, 46, 20], kiwi: [34, 6, 13], taxi: [56, 35, 27] } },
];
CIEL.forEach(c => { c.etapes = Object.fromEntries(c.lettres.map(l => [l, etapesDe(l)])); });

// La suite, toujours avec ce qui est déjà su : p + a, « pa » ; « papi » ; « le papa » ; puis pi, ra, te : « pirate ».
// Pour chaque consonne réveillée : deux mots, dont souvent un inventé, qu'on ne peut pas deviner. Tous ont été mesurés avec le moteur d'écoute.
const LUS = {
  l: ['lola', 'lalo'], m: ['lama', 'mola'], r: ['rami', 'ralo'], s: ['sali', 'solo'], f: ['safari', 'falo'], v: ['vali', 'vola'], n: ['nalo', 'nola'], p: ['papi', 'papo'],
  d: ['domino', 'dola'], t: ['moto', 'tilo'], c: ['cacao', 'canapé'], b: ['robot', 'bati'], j: ['jopa'], z: ['zalo'], g: ['légo', 'gola'], k: ['kimono', 'kalo'],
};
const sonne = l => (l === 'k' ? 'aio' : l === 'c' || l === 'g' ? 'aou' : 'aioué'); // ce, ci, ge, gi se lisent autrement : plus tard
const syllabesDe = l => {
  const s = [...sonne(l)].map(v => l + v), n = s.length, mots = LUS[l];
  return etape('s-' + l, 'Les syllabes', l + 'a', 'suite', { ciel: true, parts: [
    ['fusion', { simple: true, paires: s.map(x => [x[0], x[1], x]) }],
    ['oreille', { series: s.slice(0, 3).map((x, i) => [x, s[(i + 1) % n], s[(i + 2) % n]]) }],
    ['karaoke', { mots: mots.map(m => [m, 'bloc', MOTS[m].invente ? { seul: 'motInvente' } : {}]) }]] });
};
// Quand toute une constellation est réveillée : [petit mot, mot], puis les grands mots à construire.
const GROUPES = {
  1: [[['le', 'lama'], ['un', 'ami'], ['une', 'rame']], ['salami']],
  2: [[['le', 'papa'], ['la', 'pile'], ['un', 'domino']], ['domino', 'safari']],
  3: [[['le', 'robot'], ['la', 'tomate'], ['une', 'cabane']], ['pirate', 'tomate']],
  4: [[], ['kimono', 'rigolo']],
};
const motsDe = i => {
  const [groupes, grands] = GROUPES[i] || [[], []];
  return [
    ...(groupes.length ? [etape('g-' + i, 'Les petits mots', 'le', 'suite', { ciel: true, parts: [...(i === 1 ? [['outils', { mots: ['un', 'une', 'le', 'la'] }]] : []),
      ['oreille', { series: [['un', 'une', 'le'], ['la', 'le', 'une'], ['une', 'un', 'la'], ['le', 'la', 'un']].slice(i === 1 ? 0 : 2) }],
      ['karaoke', { mots: groupes.map(([art, m]) => [m, 'couleur', { art }]) }]] })] : []),
    ...(grands.length ? [etape('h-' + i, 'Les grands mots', '★', 'suite', { ciel: true, parts: grands.flatMap(m => [['construire', { mot: m }], ['karaoke', { mots: [[m, 'bloc', { seul: 'lireMot' }]] }]]) })] : []),
  ];
};
CIEL.forEach((c, i) => { c.syllabes = Object.fromEntries(c.lettres.filter(l => LUS[l]).map(l => [l, syllabesDe(l)])); c.mots = motsDe(i); });
const lue = l => { const e = CIEL.find(c => c.lettres.includes(l)).syllabes[l]; return !!e && !!etat.faits[e.id]; };
const syllabesLues = c => Object.keys(c.syllabes).every(lue), motsLus = c => c.mots.every(e => etat.faits[e.id]);
const acheve = c => brille(c) && syllabesLues(c) && motsLus(c);
const eveil = l => { const c = CIEL.find(c => c.lettres.includes(l)); return c.etapes[l].filter(e => etat.faits[e.id]).length; };
const INVITEES = 'aeioué'; // les voyelles viennent chanter avec les consonnes : m + a, « ma »
const brille = c => c.lettres.every(l => eveil(l) === 3);
const cielOuvert = i => i === 0 || !!etat.toutOuvert || TOUTES.some(e => etat.faits[e.id]) || brille(CIEL[i - 1]);

const ETOILE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5l5.600 12 13 1.600-9.600 9 2.500 13L24 34l-11.500 6.600 2.500-13-9.600-9 13-1.600Z" fill="#ffd35c" stroke="#e0a21f" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="23" r="1.800" fill="#2b2150"/><circle cx="28" cy="23" r="1.800" fill="#2b2150"/><path d="M20 28q4 3.500 8 0" fill="none" stroke="#2b2150" stroke-width="1.800" stroke-linecap="round"/></svg>';
const BLOCS = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="24" width="20" height="20" rx="4" fill="#ffd35c"/><rect x="25" y="24" width="20" height="20" rx="4" fill="#9fd8f0"/><rect x="14" y="3" width="20" height="20" rx="4" fill="#ffb3c7"/><g font-family="Andika, sans-serif" font-weight="700" font-size="14" text-anchor="middle" fill="#2b2150"><text x="13" y="39">pi</text><text x="35" y="39">ra</text><text x="24" y="18">te</text></g></svg>';
const CHATEAU = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 24h9v18H8zM31 24h9v18h-9z" fill="#a798d8"/><path d="M17 17h14v25H17z" fill="#bbaee4"/><path d="m6 25 6.500-11L19 25ZM29 25l6.500-11L42 25ZM15 18 24 4l9 14Z" fill="#c8195f"/><path d="M20 42v-8a4 4 0 0 1 8 0v8Z" fill="#ffd35c"/></svg>';

// Une lettre-étoile. n : 0 elle dort, 1 elle ouvre les yeux, 2 elle sourit, 3 elle est réveillée.
function etoileLettre(l, n) {
  const branches = 'M60 6Q68 34 74 38T112 44Q94 64 90 70T96 110Q70 98 60 96T24 110Q32 78 30 70T8 44Q40 42 46 38T60 6Z', N = '#2b2150';
  const yeux = n ? '<g class="yeux"><ellipse cx="48" cy="40" rx="4" ry="5.200" fill="' + N + '"/><ellipse cx="72" cy="40" rx="4" ry="5.200" fill="' + N + '"/><circle cx="49.500" cy="38" r="1.500" fill="#fff"/><circle cx="73.500" cy="38" r="1.500" fill="#fff"/></g>'
    : `<path d="M43 40q5 4 10 0M67 40q5 4 10 0" fill="none" stroke="${N}" stroke-width="2.600" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><path class="branches" d="${branches}"/>${yeux}${n > 1 ? `<path d="M55 45q5 5 10 0" fill="none" stroke="${N}" stroke-width="2.600" stroke-linecap="round"/><circle cx="40" cy="47" r="4" fill="#ee6f86" opacity=".55"/><circle cx="80" cy="47" r="4" fill="#ee6f86" opacity=".55"/>` : ''}<text x="60" y="84" text-anchor="middle">${l}</text>${n ? '' : '<text class="zzz" x="96" y="26">z</text>'}</svg>`;
}

function poserAmiCiel(jardin, l, [x, y, t], ne) {
  const mot = LETTRE[l].ami, e = document.createElement('button');
  e.className = 'ami-ciel' + (ne ? ' nait' : ''); e.dataset.ami = mot; e.setAttribute('aria-label', mot);
  e.style.cssText = `left:${x}%;bottom:${y}%;--t:${t};z-index:${100 - Math.round(y)}`;
  e.innerHTML = imageDe(mot);
  e.onclick = () => {
    animer(e, 'bondit', 700); dire(mot, .75);
    jardin.querySelector('.etiquette')?.remove();
    const nom = document.createElement('div');
    nom.className = 'etiquette'; nom.innerHTML = dessinerSyllabes(mot,'couleur');
    nom.style.cssText = `bottom:calc(${y}% + ${e.offsetHeight}px + 6px);left:${x}%`;
    jardin.append(nom);
    const marge = nom.offsetWidth / 2 + 8;
    nom.style.left = Math.max(marge,Math.min(jardin.clientWidth-marge,jardin.clientWidth*x/100)) + 'px';
    setTimeout(()=>nom.remove(),2600);
  };
  jardin.append(e); return e;
}

// La prochaine lettre à réveiller : [constellation, lettre, jeu].
function prochaineLettre() {
  for (const [i, c] of CIEL.entries()) if (cielOuvert(i)) {
    for (const l of c.lettres) { const e = [...c.etapes[l], ...(c.syllabes[l] ? [c.syllabes[l]] : [])].find(e => !etat.faits[e.id]); if (e) return [i, l, e]; }
    const m = c.mots.find(e => !etat.faits[e.id]); if (m) return [i, null, m];
  }
  return null;
}
const jouerLettre = l => { const c = CIEL.find(c => c.lettres.includes(l)), t = [...c.etapes[l], ...(c.syllabes[l] ? [c.syllabes[l]] : [])]; taire(); jouer(t.find(e => !etat.faits[e.id]) || moinsJouee(t)); };

function ciel(vers) {
  const moi = ++partie; noter('ciel'); taire(); fermerMicro(); Ecoute.arret?.();
  const premiere = !etat.cielVu; etat.lieu = 'ciel'; etat.cielVu = true;
  const ne = etat.eveil; etat.eveil = null; garder();
  const neL = ne?.startsWith('l-') ? ne.split('-')[1] : null, neS = ne?.startsWith('s-') ? ne[2] : null, neM = /^[gh]-/.test(ne || '') ? +ne[2] : null, suite = prochaineLettre();
  const avant = l => eveil(l) - (l === neL ? 1 : 0); // ce qu'on voyait avant ce jeu
  const nait = neL || neS || neM !== null; // une récompense va se jouer
  const ici = neM ?? (neL || neS ? CIEL.findIndex(c => c.lettres.includes(neL || neS)) : null) ?? vers ?? (ne ? 0 : suite ? suite[0] : 0);
  const fini = c => c.lettres.every(l => avant(l) === 3);
  app.innerHTML = `<div class="accueil ciel"><div class="monde voute">${CIEL.map((c, i) => `<section class="page-ciel ${fini(c) ? 'dessinee' : ''}" data-c="${i}" aria-label="${c.nom}" style="--n1:${c.nuit[0]};--n2:${c.nuit[1]};--n3:${c.nuit[2]}">
      <i class="poussiere" aria-hidden="true"></i><div class="etoiles"><svg class="figure" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${c.dessin}" pathLength="1"/></svg>
      ${c.lettres.map(l => `<button class="lettre-ciel e${avant(l)} ${VOYELLES.includes(l) ? 'voyelle' : 'consonne'} ${cielOuvert(i) ? '' : 'loin'} ${!nait && suite?.[1] === l ? 'ici' : ''}" data-l="${l}" style="left:${c.places[l][0]}%;top:${c.places[l][1]}%" aria-label="La lettre ${l}">${etoileLettre(l, avant(l))}${lue(l) && l !== neS ? medaille(l) : ''}</button>`).join('')}${i && brille(CIEL[0]) && c.lettres.some(l => avant(l) === 3) ? [...INVITEES].map((l, k) => `<button class="lettre-ciel voyelle e3 invitee" data-l="${l}" style="--k:${k};--r:${k % 3};--c:${k < 3 ? 0 : 1}" aria-label="La lettre ${l}">${etoileLettre(l, 3)}</button>`).join('') : ''}</div>
      <div class="jardin-ciel"></div>${c.conte && fini(c) ? `<button class="noeud livre livre-ciel ${etat.faits[c.conte.id] ? 'fait' : 'ici'}" aria-label="L'histoire">${LIVRE}</button>` : ''}${c.mots.length && brille(c) && syllabesLues(c) && !neL && !neS ? `<button class="noeud livre livre-ciel mots-ciel ${motsLus(c) ? 'fait' : 'ici'}" aria-label="Les mots">${BLOCS}</button>` : ''}</section>`).join('')}</div>
    <div class="haut"><h1>Le ciel des lettres</h1><button class="rond" id="royaumes" aria-label="Les royaumes">${CHATEAU}</button>${Vie.entree}<button class="rond" id="malle" aria-label="Habiller la princesse">${PRINCESSE}</button><button class="discret" id="parents">Parents</button></div>
    <button class="rond fleche-c gauche" aria-label="Constellation précédente">${SUITE}</button><button class="rond fleche-c droite" aria-label="Constellation suivante">${SUITE}</button>
    ${nait ? '' : `<button class="gros jouer" id="jouer">${SUITE}<span>Jouer</span></button>`}</div>`;
  const $ = s => app.querySelector(s), voute = $('.voute'), pages = [...app.querySelectorAll('.page-ciel')], vivant = () => moi === partie;
  pages.forEach((p, i) => { const c = CIEL[i], j = p.querySelector('.jardin-ciel'); c.lettres.forEach(l => { if (avant(l) === 3) poserAmiCiel(j, l, c.jardin[LETTRE[l].ami]); }); });
  // Comme dans les royaumes, seule la page à l'écran est dessinée.
  const oeil = new IntersectionObserver(l => l.forEach(x => x.target.classList.toggle('vue', x.isIntersecting)), { root: voute, rootMargin: '0px -2px' });
  pages.forEach(p => oeil.observe(p)); pages[ici].classList.add('vue');
  const page = () => Math.round(voute.scrollLeft / voute.clientWidth), aller = (i, doux = true) => voute.scrollTo({ left: i * voute.clientWidth, behavior: doux ? 'smooth' : 'instant' });
  const bornes = () => { if (!vivant() || !$('.fleche-c')) return; $('.fleche-c.gauche').hidden = page() <= 0; $('.fleche-c.droite').hidden = page() >= CIEL.length - 1; };
  aller(ici, false); voute.onscroll = bornes; bornes();
  let large = voute.clientWidth, vue = ici; voute.addEventListener('scrollend', () => { vue = page(); });
  new ResizeObserver(() => { if (vivant() && large !== voute.clientWidth) { large = voute.clientWidth; aller(vue, false); } }).observe(voute);
  $('.fleche-c.gauche').onclick = () => aller(page() - 1); $('.fleche-c.droite').onclick = () => aller(page() + 1);
  $('#carnet').onclick = Vie.carnet; $('#parents').onclick = garde; $('#malle').onclick = malle;
  $('#royaumes').onclick = () => { etat.lieu = 'royaumes'; garder(); accueil(); };
  app.querySelectorAll('.livre-ciel').forEach(b => b.onclick = () => {
    const c = CIEL[+b.closest('.page-ciel').dataset.c]; taire();
    jouer(b.classList.contains('mots-ciel') ? c.mots.find(e => !etat.faits[e.id]) || moinsJouee(c.mots) : c.conte);
  });
  if ($('#jouer')) $('#jouer').onclick = () => {
    const c = CIEL.find(c => c.conte && brille(c) && !etat.faits[c.conte.id]);
    if (c) { taire(); return jouer(c.conte); }
    // Assez de lettres pour lire : la vallée d'abord, puis la suite du ciel.
    const v = !etat.faits['m-conte'] && ouvert(0) && acheve(CIEL[1]);
    if (v || !suite) { etat.lieu = 'royaumes'; if (v) etat.lecon = 0; garder(); return accueil(); }
    taire(); jouer(suite[2]);
  };
  app.querySelectorAll('.lettre-ciel').forEach(b => brancherLettre(b, moi));
  if (neL) naitreLettre(moi, neL, pages[ici], avant(neL) + 1);
  else if (neS) naitreMot(moi, neS, pages[ici]);
  else if (neM !== null) finirMots(moi, ici);
  else if (premiere && navigator.userActivation?.hasBeenActive) dire(PHRASES.ciel, .95);
}

// Toucher une lettre : endormie, elle propose son jeu ; réveillée, elle chante. La glisser sur une autre les fait chanter ensemble.
function brancherLettre(b, moi) {
  const l = b.dataset.l, reveillee = () => b.classList.contains('e3');
  const toucher = () => {
    if (b.classList.contains('loin')) { animer(b, 'non', 400); return dire(PHRASES.dort, .95); }
    if (!reveillee()) return jouerLettre(l);
    animer(b, 'chante', 800); etincellesDe(b); dire(l, .7);
    app.querySelector('.rejouer')?.remove();
    const r = document.createElement('button'); r.className = 'rejouer'; r.innerHTML = SUITE; r.setAttribute('aria-label', 'Rejouer avec ' + l);
    sur(r, b); r.onclick = () => jouerLettre(l); b.after(r); setTimeout(() => r.remove(), 4000);
  };
  b.onclick = e => { if (e.detail === 0) toucher(); }; // clavier et lecteurs d'écran
  b.onpointerdown = d => {
    d.preventDefault(); try { b.setPointerCapture(d.pointerId); } catch { /* pointeur déjà levé */ }
    let tire = false;
    b.onpointermove = m => {
      const [x, y] = [m.clientX - d.clientX, m.clientY - d.clientY];
      if (!tire && (!reveillee() || Math.hypot(x, y) < 12)) return;
      tire = true; b.classList.add('tiree'); b.style.translate = `${x}px ${y}px`;
    };
    const lacher = annule => {
      b.onpointermove = b.onpointerup = b.onpointercancel = null;
      if (!tire) return annule || toucher();
      const r = b.getBoundingClientRect(), c = r.left + r.width / 2, h = r.top + r.height / 2;
      const autre = [...b.parentNode.querySelectorAll('.lettre-ciel.e3')].filter(x => x !== b).map(x => { const q = x.getBoundingClientRect(); return [Math.hypot(q.left + q.width / 2 - c, q.top + q.height / 2 - h) / q.width, x]; }).sort((x, y) => x[0] - y[0])[0];
      b.classList.remove('tiree'); b.style.translate = '';
      if (autre && autre[0] < .85) chanterEnsemble(b, autre[1], moi);
    };
    b.onpointerup = () => lacher(false); b.onpointercancel = () => lacher(true);
  };
}
async function chanterEnsemble(b, autre, moi) {
  const [x, y] = [b.dataset.l, autre.dataset.l], syl = [x + y, y + x].find(s => (s === 'ou' || s === 'oi' || (!VOYELLES.includes(s[0]) && VOYELLES.includes(s[1]))) && SONS[s]);
  animer(b, 'chante', 800); animer(autre, 'chante', 800);
  if (!syl) { await dire(x, .7); if (moi === partie) dire(y, .7); return; }
  const e = document.createElement('div'); e.className = 'accord'; e.innerHTML = syl.length === 2 && 'oi ou'.includes(syl) ? `<em>${syl}</em>` : syl === 'qu' ? '<b>qu</b>' : `<b class="${syl[0] === 'h' ? 'chut' : ''}">${syl[0]}</b><em>${syl.slice(1)}</em>`;
  const large = autre.parentNode.clientWidth; sur(e, autre); e.style.left = Math.min(large * .78, Math.max(large * .22, parseFloat(e.style.left))) + 'px'; autre.after(e); setTimeout(() => e.remove(), 2400);
  carillon([660, 880, 1100]); etincelles(10); dire(syl, .7);
}
// Pose e au centre de la lettre b.
const sur = (e, b) => { e.style.left = b.offsetLeft + b.offsetWidth / 2 + 'px'; e.style.top = b.offsetTop + b.offsetHeight / 2 + 'px'; };
function etincellesDe(b) {
  const s = document.createElement('i'); s.className = 'notes'; s.innerHTML = '<b>♪</b><b>♫</b><b>♪</b>'; sur(s, b); b.after(s); setTimeout(() => s.remove(), 1300);
}

// La récompense : la lettre change sous ses yeux, son ami naît dans le jardin, puis la constellation se dessine.
async function naitreLettre(moi, l, page, n) {
  const vivant = () => moi === partie, i = +page.dataset.c, c = CIEL[i], b = page.querySelector(`[data-l="${l}"]`);
  await pause(600); if (!vivant()) return;
  b.className = b.className.replace(/\be\d\b/, 'e' + n); b.innerHTML = etoileLettre(l, n); animer(b, 'eclot', 1000); carillon(n === 3 ? [523, 659, 784, 1047] : [660, 880]); etincelles(n === 3 ? 26 : 12);
  await dire(n === 3 && l === 'h' ? PHRASES.eveilMuette : PHRASES['eveil' + n], .95); if (!vivant()) return;
  if (n === 3) {
    animer(b, 'chante', 800); etincellesDe(b); if (l !== 'h') await dire(l, .7); if (!vivant()) return;
    const mot = LETTRE[l].ami; poserAmiCiel(page.querySelector('.jardin-ciel'), l, c.jardin[mot], true);
    await dire(PHRASES.jardin, .95); if (!vivant()) return;
    await dire(mot, .75); await pause(400); if (!vivant()) return;
    if (brille(c)) {
      page.classList.add('dessinee', 'se-dessine'); etincelles(40, 'confetti');
      await dire(PHRASES.constellation, .95); if (!vivant()) return;
      carillon([523, 659, 784, 1047]); await dire(c.figure, .95); await pause(500); if (!vivant()) return;
      await dire(c.conte && !etat.faits[c.conte.id] ? PHRASES.histoireCiel : i ? PHRASES.duoCouleurs : PHRASES.duo, .95);
    } else if (LETTRES.filter(x => eveil(x) === 3).length === 2) await dire(PHRASES.duo, .95); // elle a de quoi essayer
    else if (i === 1 && c.lettres.filter(x => eveil(x) === 3).length === 1 && brille(CIEL[0])) { ciel(i); return dire(PHRASES.duoCouleurs, .95); } // les voyelles viennent d'arriver
  }
  await pause(300); if (vivant() && !await versRoyaume(moi, i)) ciel(i); // on reste devant ce qui vient de se réveiller
}

// Les lettres et les mots de cette constellation suffisent pour la vallée, puis pour « ou ».
async function versRoyaume(moi, i) {
  const r = i === 1 ? 0 : i === 3 ? 1 : -1;
  if (r < 0 || !acheve(CIEL[i]) || !ouvert(r) || LECONS[r].etapes.some(reussie)) return false;
  await dire(PHRASES.versRoyaume, .95); if (moi !== partie) return true;
  etat.lieu = 'royaumes'; etat.lecon = r; garder(); accueil(); return true;
}
// Les syllabes sont lues : le mot vient se poser sur sa lettre.
const motDe = l => LUS[l].find(imageDe), medaille = l => (motDe(l) ? `<i class="medaille" aria-hidden="true">${imageDe(motDe(l))}</i>` : '<i class="medaille" aria-hidden="true">★</i>');
async function naitreMot(moi, l, page) {
  const vivant = () => moi === partie, i = +page.dataset.c, b = page.querySelector(`[data-l="${l}"]:not(.invitee)`);
  await pause(500); if (!vivant()) return;
  b.insertAdjacentHTML('beforeend', medaille(l)); b.lastElementChild.classList.add('nait'); animer(b, 'chante', 800); carillon([659, 784, 1047]); etincelles(22);
  await pause(500); if (!vivant()) return;
  if (motDe(l)) await dire(motDe(l), .75);
  if (vivant() && syllabesLues(CIEL[i]) && brille(CIEL[i]) && CIEL[i].mots.length && !motsLus(CIEL[i])) await dire(PHRASES.nouveauJeu, .95);
  await pause(300); if (vivant() && !await versRoyaume(moi, i)) ciel(i);
}
async function finirMots(moi, i) {
  await pause(400); if (moi !== partie) return;
  carillon([523, 659, 784, 1047]); etincelles(40, 'confetti');
  await pause(1500); if (moi === partie && !await versRoyaume(moi, i)) ciel(i);
}
