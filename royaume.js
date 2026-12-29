// L'accueil : un chemin qui traverse les royaumes. Chaque royaume commence vide et blanc.
// Une étape réussie y fait apparaître quelque chose ; l'histoire y amène ses personnages ; quand tout est là, le château s'allume et la brume du royaume suivant s'en va.
// Rien de plus à mémoriser que les étapes réussies (etat.faits) et ce qui attend encore d'être touché (etat.neuf).

// Dessins du décor (200 × 200, posés sur le bas du cadre).
const DECORS = (() => {
  const buisson = (x, y, t) => `<g transform="translate(${x} ${y}) scale(${t})"><path d="M-60 0q-22-34 12-48 6-34 44-28 34-10 42 24 36 10 20 52Z" fill="#5dad60"/><path d="M-20 0q60-10 58-52 36 10 20 52Z" fill="#4e9a52"/><g fill="#fffdf8"><circle cx="-32" cy="-24" r="6"/><circle cx="2" cy="-50" r="6"/><circle cx="26" cy="-20" r="6"/></g></g>`;
  const champi = (x, y, t, c) => `<g transform="translate(${x} ${y}) scale(${t})"><path d="M-13 0q-2-26 0-44h26q2 18 0 44Z" fill="#fff1dc"/><path d="M-44-38Q-38-92 0-92t44 54q-44 14-88 0Z" fill="${c}"/><g fill="#fffdf8"><circle cx="-16" cy="-62" r="8"/><circle cx="14" cy="-72" r="7"/><circle cx="24" cy="-48" r="6"/></g></g>`;
  const sapin = (x, y, t) => `<g transform="translate(${x} ${y}) scale(${t})"><path d="M-6-14h12V0h-12Z" fill="#7a4a2a"/><path d="M0-150 34-92H18l28 42H26l30 38H-56l30-38h-20l28-42h-16Z" fill="#3b6f7d"/><path d="M0-150 34-92H18l28 42H26l30 38H0Z" fill="#2f5d6b"/><path d="m0-150 20 34q-20-10-40 0ZM18-92l16 24q-34-14-68 0l16-24q18 8 36 0Z" fill="#fffdf8"/></g>`;
  const fleur = (x, y, c) => `<g class="danse"><path d="M${x} ${y}v-46" stroke="#3f8a45" stroke-width="6"/><path d="M${x} ${y - 14}q18-4 22-20-20 0-22 20Z" fill="#4fa356"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${x + 13 * Math.cos(a / 57.3)}" cy="${y - 54 + 13 * Math.sin(a / 57.3)}" r="10" fill="${c}"/>`).join('')}<circle cx="${x}" cy="${y - 54}" r="8" fill="#ffd35c"/></g>`;
  return {
    buissons: buisson(100, 192, 1.35),
    fontaine: '<ellipse cx="100" cy="186" rx="84" ry="12" fill="#2b2150" opacity=".14"/><path d="M18 150h164l-14 36H32Z" fill="#b9aede"/><path d="M128 150h54l-14 36h-40Z" fill="#a096cc"/><ellipse cx="100" cy="150" rx="82" ry="16" fill="#cfc6ec"/><ellipse cx="100" cy="150" rx="70" ry="11" fill="#6fc3e6"/><path d="M92 150V92h16v58Z" fill="#b9aede"/><ellipse cx="100" cy="92" rx="38" ry="10" fill="#cfc6ec"/><ellipse cx="100" cy="90" rx="29" ry="6" fill="#6fc3e6"/><path d="M100 88V40M100 44q-26-6-30 44M100 44q26-6 30 44M66 94q-16 14-16 52M134 94q16 14 16 52" fill="none" stroke="#bfe8f8" stroke-width="7" stroke-linecap="round"/>',
    champignons: champi(70, 190, 1.15, '#d8322f') + champi(146, 194, .75, '#e07a2f'),
    cabane: '<path d="M84 190q8-60-2-110h36q-10 50 2 110Z" fill="#8a5a3b"/><path d="M84 96 50 66M116 96l34-30" stroke="#8a5a3b" stroke-width="12" stroke-linecap="round"/><circle cx="46" cy="50" r="36" fill="#4e9a52"/><circle cx="154" cy="50" r="36" fill="#4e9a52"/><circle cx="100" cy="32" r="32" fill="#5dad60"/><path d="M58 60h84v52H58Z" fill="#dba066"/><path d="M58 78h84M58 95h84" stroke="#c98b52" stroke-width="3"/><path d="m46 64 54-40 54 40Z" fill="#c8195f"/><path d="M90 112V88a10 10 0 0 1 20 0v24Z" fill="#6b3b25"/><path d="M50 112h100v8H50Z" fill="#8a5a3b"/><path d="M126 120v70M142 120v70M126 134h16M126 150h16M126 166h16M126 182h16" stroke="#c98b52" stroke-width="5"/>',
    nuages: '<path d="M36 140q-30 0-30-26t30-26q4-36 42-36 28 0 38 26 34-6 40 24 34 2 34 22t-30 16Z" fill="#fffdf8"/><path d="M36 140q-24 0-29-18 60 16 178-4-2 24-26 22Z" fill="#dfe5fa"/>',
    collines: '<path d="M0 190q40-96 96-70 50-60 104 70Z" fill="#8fb867"/><path d="M96 120q50-60 104 70H60q10-50 36-70Z" fill="#7da75a"/><path d="M40 190q20-30 60-20t70 20Z" fill="#a5c47a"/>',
    pont: '<ellipse cx="100" cy="176" rx="98" ry="18" fill="#6fc3e6"/><path d="M4 170q96-96 192 0h-26q-70-58-140 0Z" fill="#a89d92"/><path d="M4 150q96-96 192 0v20q-96-92-192 0Z" fill="#cdc2b4"/><path d="M40 130l6 16M70 112l4 18M100 104v18M130 112l-4 18M160 130l-6 16" stroke="#a89d92" stroke-width="4"/>',
    ruche: '<path d="M92 190v-40h16v40Z" fill="#8a5a3b"/><path d="M40 146q0-26 14-40 0-26 20-38 6-24 26-24t26 24q20 12 20 38 14 14 14 40 0 12-14 12H54q-14 0-14-12Z" fill="#f7b92f"/><path d="M46 124h108M54 100h92M68 74h64" stroke="#d9992a" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="134" r="13" fill="#5b3b27"/>',
    tente: '<path d="M100 40 14 186h172Z" fill="#e07a2f"/><path d="m100 40 86 146h-50Z" fill="#c2622a"/><path d="m100 78 32 108H68Z" fill="#5b3b27"/><path d="M100 78 68 186H50Z" fill="#fff1dc"/><path d="M100 40V14" stroke="#5b3b27" stroke-width="5"/><path d="m100 14 26 8-26 9Z" fill="#c8195f"/>',
    feu: '<path d="m30 186 140-26M30 160l140 26" stroke="#7a4a2a" stroke-width="18" stroke-linecap="round"/><g class="danse"><path d="M100 30q50 50 44 96-4 40-44 40t-44-40q0-26 20-46 2 16 12 18 0-38 12-68Z" fill="#f08a2c"/><path d="M102 86q26 26 22 50-4 26-24 26t-24-26q0-16 12-28 4 8 8 8 0-16 6-30Z" fill="#ffd35c"/></g>',
    fanions: '<path d="M14 190V60M186 190V60" stroke="#8a5a3b" stroke-width="8" stroke-linecap="round"/><path d="M14 66q86 60 172 0" fill="none" stroke="#5b3b27" stroke-width="4"/><g class="danse"><path d="m30 76 26 14-20 22Z" fill="#c8195f"/><path d="m64 92 28 4-16 26Z" fill="#ffd35c"/><path d="m104 97 28-4-10 28Z" fill="#0f7c80"/><path d="m142 90 26-14-4 30Z" fill="#6a4fc4"/></g>',
    ballon: '<path d="M70 130 84 160M130 130l-14 30" stroke="#8a5a3b" stroke-width="4"/><path d="M100 6q66 0 66 62 0 40-44 66H78Q34 108 34 68 34 6 100 6Z" fill="#c8195f"/><path d="M100 6q-34 14-34 62 0 40 18 66H78Q34 108 34 68 34 6 100 6ZM100 6q34 14 34 62 0 40-18 66h6q44-26 44-66 0-62-66-62Z" fill="#6a4fc4"/><path d="M100 6q14 20 14 62t-10 66h-8q-10-24-10-66t14-62Z" fill="#ffd35c"/><path d="M80 158h40l-4 32H84Z" fill="#dba066"/><path d="M80 168h40" stroke="#b07a45" stroke-width="4"/>',
    sapins: sapin(100, 192, 1.2),
    bonhomme: '<ellipse cx="100" cy="190" rx="62" ry="8" fill="#2b2150" opacity=".14"/><circle cx="100" cy="146" r="46" fill="#fffdf8"/><path d="M146 146a46 46 0 0 1-78 33q50 6 68-61 10 12 10 28Z" fill="#dfe5fa"/><g class="tete-d"><circle cx="100" cy="78" r="32" fill="#fffdf8"/><circle cx="89" cy="72" r="4.500" fill="#2b2150"/><circle cx="111" cy="72" r="4.500" fill="#2b2150"/><path d="m100 78 34 7-34 5Z" fill="#f08a2c"/><path d="M88 94q12 9 24 0" fill="none" stroke="#2b2150" stroke-width="3" stroke-linecap="round"/><path d="M76 50h48v-30H76ZM64 50h72v8H64Z" fill="#2b2150"/><path d="M76 40h48v8H76Z" fill="#c8195f"/></g><path d="M72 104q28 16 56 0l2 11q-30 16-60 0ZM116 112l18 32-14 4-12-32Z" fill="#c8195f"/><path d="m56 138-32-26M144 138l32-26M34 120l-14 2M166 120l14 2" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="136" r="5" fill="#2b2150"/><circle cx="100" cy="158" r="5" fill="#2b2150"/>',
    maison: '<path d="M34 100h132v90H34Z" fill="#b9714a"/><path d="M34 118h132M34 138h132M34 158h132" stroke="#9a5a38" stroke-width="4"/><path d="M130 30h20v44h-20Z" fill="#8d86a8"/><path class="vapeur" d="M140 22q-12-10 0-18t0-16" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/><path d="m16 106 84-78 84 78Z" fill="#fffdf8"/><path d="m100 28 84 78h-34L88 40Z" fill="#dfe5fa"/><path d="M84 190v-46a16 16 0 0 1 32 0v46Z" fill="#6b3b25"/><g fill="#ffd35c" stroke="#fffdf8" stroke-width="4"><path d="M46 126h26v26H46ZM128 126h26v26h-26Z"/></g>',
    montagnes: '<path d="M0 190 62 66l40 70 32-46 66 100Z" fill="#8fa0d8"/><path d="m62 66 40 70-20 54H70l6-60Z" fill="#7a8bc6"/><path d="m62 66 26 45-14-6-12 12-10-14-13 9ZM134 90l24 36-14-4-10 9-9-11-10 4Z" fill="#fffdf8"/>',
    lac: '<ellipse cx="100" cy="162" rx="98" ry="26" fill="#fffdf8"/><ellipse cx="100" cy="160" rx="88" ry="21" fill="#8fd0ee"/><path d="M40 154q34-12 70-6M84 170q34 4 62-8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>',
    lanternes: '<path d="M94 190V66h12v124Z" fill="#4b3f7c"/><circle class="brille-d" cx="100" cy="50" r="46" fill="#ffd35c" opacity=".4"/><path d="M80 30h40l-6 44H86Z" fill="#ffd35c"/><path d="M76 24h48l-10-14H86ZM82 74h36v8H82Z" fill="#4b3f7c"/>',
    fleurs: fleur(50, 190, '#e0548a') + fleur(104, 194, '#fffdf8') + fleur(152, 188, '#8a6fe0'),
    pommier: '<path d="M88 104h24l6 86H82Z" fill="#8a5a3b"/><g class="danse"><circle cx="100" cy="64" r="56" fill="#5dad60"/><circle cx="54" cy="88" r="36" fill="#4e9a52"/><circle cx="146" cy="88" r="36" fill="#4e9a52"/><g fill="#e0483e"><circle cx="72" cy="56" r="9"/><circle cx="120" cy="42" r="9"/><circle cx="142" cy="86" r="9"/><circle cx="52" cy="92" r="9"/><circle cx="100" cy="88" r="9"/></g></g>',
    barriere: '<g fill="#fffdf8" stroke="#d8c3a5" stroke-width="3"><path d="M0 132h200v14H0ZM0 162h200v14H0Z"/><path d="M18 190v-70l12-14 12 14v70ZM68 190v-70l12-14 12 14v70ZM118 190v-70l12-14 12 14v70ZM168 190v-70l12-14 12 14v70Z"/></g>',
    moulin: '<path d="m72 80-14 110h84L128 80Z" fill="#fff1dc"/><path d="m108 80 6 110h28L128 80Z" fill="#ecd3b0"/><path d="M66 84q34-52 68 0Z" fill="#c8195f"/><path d="M86 190v-30a14 14 0 0 1 28 0v30Z" fill="#8a5a3b"/><g class="tourne-d"><path d="M100 74h0l-9-66h22ZM100 74l66-9v22ZM100 74l9 66H91ZM100 74l-66 9V61Z" fill="#fffdf8" stroke="#8a5a3b" stroke-width="4" stroke-linejoin="round"/></g><circle cx="100" cy="74" r="8" fill="#8a5a3b"/>',
    mare: '<ellipse cx="100" cy="162" rx="98" ry="27" fill="#5a9c4a"/><ellipse cx="100" cy="160" rx="87" ry="21" fill="#4fb0dc"/><path d="M48 156q24-9 48-3M96 171q24 4 44-6" fill="none" stroke="#d8f1ff" stroke-width="5" stroke-linecap="round"/><path d="M150 152a16 7 0 1 1-6-6l-10 5Z" fill="#3f8a45"/><path d="M22 160v-50M34 164v-38" stroke="#3f8a45" stroke-width="5" stroke-linecap="round"/><path d="M22 116V96M34 130v-16" stroke="#8a5a3b" stroke-width="10" stroke-linecap="round"/>',
    papillons: '<g class="volette-d"><g class="ailes"><path d="M100 104Q44 34 30 84q-6 40 70 32ZM100 104q56-70 70-20 6 40-70 32Z" fill="#8a6fe0"/><path d="M100 112q-54 10-42 46 26 18 42-34ZM100 112q54 10 42 46-26 18-42-34Z" fill="#e0548a"/></g><path d="M100 82v66" stroke="#2b2150" stroke-width="9" stroke-linecap="round"/></g>',
    arc: ['#e0483e', '#f08a2c', '#ffd35c', '#5dad60', '#4fb0dc', '#8a6fe0'].map((c, i) => `<path d="M${10 + i * 8} 190A${90 - i * 8} ${90 - i * 8} 0 0 1 ${190 - i * 8} 190" fill="none" stroke="${c}" stroke-width="8.500"/>`).join(''),
    palmiers: '<path d="M88 190q-10-70 18-126l14 6q-22 56-8 120Z" fill="#b07a45"/><g class="danse" fill="#3f9a5a"><path d="M112 66Q60 20 18 62q50-10 94 4ZM112 66Q96 6 44 12q46 16 68 54ZM112 66q10-56 62-48-46 14-62 48ZM112 66q52-32 80 16-40-22-80-16ZM112 66q-50-4-64 42 28-32 64-42ZM112 66q40 6 44 50-16-34-44-50Z"/></g><g fill="#7a4a2a"><circle cx="104" cy="74" r="8"/><circle cx="120" cy="76" r="8"/></g>',
    phare: '<path d="M60 178q40-22 84 0l10 12H50Z" fill="#8d86a8"/><path d="m78 66-10 114h64L122 66Z" fill="#fffdf8"/><path d="m76 88-3 28h54l-3-28ZM71 142l-3 28h64l-3-28Z" fill="#c8195f"/><path class="brille-d" d="M100 48-10 16v64ZM100 48 210 16v64Z" fill="#ffd35c" opacity=".45"/><path d="M82 34h36v32H82Z" fill="#ffd35c"/><path d="M76 34h48L100 10ZM74 62h52v8H74Z" fill="#2b2150"/>',
    coquillages: '<path d="M100 186Q20 170 32 116q20-36 68-36t68 36q12 54-68 70Z" fill="#f6b3a4"/><path d="M100 184V82M96 184 60 92M104 184l36-92M90 184 36 118M110 184l54-66" stroke="#e58c7c" stroke-width="5" stroke-linecap="round"/><path d="M78 176h44v14H78Z" fill="#e58c7c"/>',
    parasol: '<ellipse cx="104" cy="188" rx="70" ry="8" fill="#2b2150" opacity=".14"/><path d="M98 40h7v150h-7Z" fill="#8a5a3b"/><path d="M10 104Q22 30 101 28t91 76q-14-12-30 0-15-12-31 0-15-12-30 0-15-12-31 0-15-12-30 0-16-12-30 0Z" fill="#c8195f"/><path d="M40 104q8-60 61-76 53 16 61 76-15-12-31 0-15-12-30 0-15-12-31 0-15-12-30 0Z" fill="#fffdf8"/><path d="M70 104q4-50 31-76 27 26 30 76-15-12-30 0-15-12-31 0Z" fill="#c8195f"/>',
    mouettes: '<g class="volette-d"><path d="M18 96q42-44 82 6 40-50 82-6-42-16-82 26-40-42-82-26Z" fill="#fffdf8" stroke="#8d86a8" stroke-width="4" stroke-linejoin="round"/></g>',
    soleil: `<g class="tourne-lent">${Array.from({ length: 12 }, (_, i) => `<path d="m100 6 8 26H92Z" fill="#f7b92f" transform="rotate(${i * 30} 100 100)"/>`).join('')}</g><circle cx="100" cy="100" r="58" fill="#ffd35c"/><circle cx="82" cy="94" r="5" fill="#2b2150"/><circle cx="118" cy="94" r="5" fill="#2b2150"/><path d="M80 112q20 18 40 0" fill="none" stroke="#2b2150" stroke-width="5" stroke-linecap="round"/>`,
  };
})();

// objets : un par étape avant l'histoire, dans l'ordre. places : [x %, y % du bas de l'objet, taille en millièmes de royaume].
// amis : où vivent les personnages de l'histoire. fond : sans places, l'objet remplit le fond du royaume.
const ROYAUMES = [
  { nom: 'La vallée', sol: '#c8dd8c', loin: '#a5c47a', ciel: '#f6cfae', objets: [
    ['collines', 'Des collines !', [[20, 42, 330], [74, 42, 380]]],
    ['pont', 'Un petit pont !', [[88, 80, 200]]],
    ['ruche', 'Une ruche !', [[7, 62, 100]]],
    ['tente', 'Une tente !', [[70, 53, 150]]],
    ['feu', 'Un feu de camp !', [[60, 88, 80]]],
    ['fanions', 'Des fanions !', [[24, 52, 190]]],
    ['ballon', 'Une montgolfière !', [[84, 34, 190]]]],
    amis: { lama: [[28, 90, 180]], ami: [[45, 92, 150]], mur: [[92, 62, 110]], mare: [[13, 97, 190]], rame: [[72, 96, 100]] } },
  { nom: 'La plaine blanche', sol: '#c9dcfa', loin: '#b5cbf3', ciel: '#8fb4ee', objets: [
    ['sapins', 'Des sapins !', [[7, 52, 170], [94, 55, 180], [18, 47, 120]]],
    ['bonhomme', 'Un bonhomme de neige !', [[87, 85, 130]]],
    ['maison', 'Une petite maison !', [[72, 50, 160]]],
    ['montagnes', 'De grandes montagnes !', [[24, 41, 380], [82, 41, 330]]],
    ['lac', 'Un lac gelé !', [[14, 97, 260]]],
    ['lanternes', 'Des lanternes !', [[11, 62, 100], [58, 61, 100], [92, 66, 100]]],
    ['aurore', 'Une aurore dans le ciel !']],
    amis: { caribou: [[36, 92, 160]], loulou: [[53, 95, 130]], moto: [[69, 92, 140]], bijou: [[22, 80, 60]], doudou: [[49, 80, 65], [58, 80, 70]] } },
  { nom: 'La prairie', sol: '#9fd07c', loin: '#83bd6a', ciel: '#9ad4f2', objets: [
    ['fleurs', 'Des fleurs !', [[9, 74, 110], [37, 97, 110], [61, 78, 90]]],
    ['pommier', 'Un pommier !', [[10, 56, 220]]],
    ['barriere', 'Une barrière en bois !', [[66, 48, 140], [79.500, 48, 140]]],
    ['moulin', 'Un moulin !', [[91, 52, 230]]],
    ['mare', 'Une mare !', [[13, 97, 250]]],
    ['papillons', 'Des papillons !', [[30, 42, 60], [63, 38, 55], [36, 76, 50]]],
    ['arc', 'Un arc-en-ciel !', [[47, 41, 620]]]],
    amis: { cheval: [[29, 92, 175]], vache: [[62, 94, 170]], chat: [[47, 88, 120]], mouche: [[53, 74, 60]], chou: [[74, 82, 70], [80, 85, 60]] } },
  { nom: 'Le rivage', sol: '#f3d796', loin: '#e9c67c', ciel: '#8fcdf0', objets: [
    ['mer', 'La mer !'],
    ['palmiers', 'Des palmiers !', [[8, 60, 230], [95, 58, 210]]],
    ['phare', 'Un grand phare !', [[84, 45, 230]]],
    ['coquillages', 'Des coquillages !', [[8, 76, 55], [38, 80, 50], [58, 97, 55]]],
    ['parasol', 'Un parasol !', [[17, 96, 230]]],
    ['mouettes', 'Des mouettes !', [[29, 27, 80], [62, 20, 70], [71, 30, 60]]],
    ['soleil', 'Un grand soleil !', [[14, 31, 150]]]],
    amis: { roi: [[43, 95, 160]], voiture: [[64, 92, 160]], poire: [[31, 90, 60]], voile: [[66, 47, 150]], étoile: [[38, 22, 55], [50, 17, 60], [81, 24, 50]] } },
];
const PORTES = [['Découvrir', 'loulou', 0, 3], ["S'entraîner", 'mouche', 3, 5], ['Lire seule', 'étoile', 5, 7]];
const LIVRE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 9q12-5 19 2 7-7 19-2v29q-12-4-19 3-7-7-19-3Z" fill="#c8195f"/><path d="M9 11q9-3 14 3v23q-6-5-14-3ZM39 11q-9-3-14 3v23q6-5 14-3Z" fill="#fffdf8"/><path d="M12 18q5-1 8 2M12 24q5-1 8 2M36 18q-5-1-8 2M36 24q-5-1-8 2" stroke="#b9aede" stroke-width="2" fill="none"/></svg>';
const SUITE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.500v17L21 12Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

const reussie = e => !!etat.faits[e.id];
const plein = i => LECONS[i].etapes.every(reussie);
// La vallée s'ouvre avec les deux premières constellations, le royaume « ou » avec toutes (ciel.js).
const lettresSues = i => CIEL.slice(0, i ? 4 : 2).every(brille);
const ouvert = i => !!etat.toutOuvert || LECONS.slice(i).some(l => l.etapes.some(reussie)) || ((i === 0 || plein(i - 1)) && (i > 1 || lettresSues(i))); // on ne referme pas ce qui est derrière l'enfant
const livreOuvert = l => !!etat.toutOuvert || l.etapes.every(e => e.jeu === 'conte' || reussie(e)) || l.etapes.some(e => e.jeu === 'conte' && reussie(e));
const moinsJouee = t => t.reduce((a, b) => (etat.faits[b.id] || 0) < (etat.faits[a.id] || 0) ? b : a);
// La prochaine chose à faire : finir le royaume où l'on est, sinon le premier inachevé, sinon rejouer.
function prochaine() {
  const i = [etat.lecon, ...LECONS.keys()].find(k => LECONS[k] && ouvert(k) && !plein(k));
  return i === undefined ? [etat.lecon, moinsJouee(lecon().etapes)] : [i, LECONS[i].etapes.find(e => !reussie(e))];
}
function lancer(i, etape) { etat.lecon = i; garder(); taire(); jouer(etape); }

function chateau(l) {
  const f = (x, y) => `<path class="fenetre allumee" d="M${x - 11} ${y + 30}v-20a11 11 0 0 1 22 0v20Z"/>`;
  const creneaux = (x, y) => [0, 1, 2, 3].map(i => `M${x + i * 12} ${y}h7v-8h-7z`).join('');
  const drapeau = (x, y) => `<path d="M${x} ${y}v-16" stroke="var(--encre)" stroke-width="2"/><path d="M${x} ${y - 16}l15 5-15 5Z" fill="var(--lumiere)"/>`;
  return `<svg class="chateau l-${l.son}" viewBox="80 -10 276 282" aria-hidden="true">${drapeau(218, 8)}${drapeau(118, 112)}${drapeau(318, 112)}
    <path d="M94 166h50v104H94zM292 166h50v104h-50z" fill="var(--mur1)"/><path d="M144 118h48v152h-48zM244 118h48v152h-48z" fill="var(--mur2)"/><path d="M190 70h56v200h-56z" fill="var(--mur3)"/>
    <path d="${creneaux(97, 214)}${creneaux(295, 214)}" fill="var(--mur2)"/>
    <path d="m84 168 34-58 34 58ZM284 168l34-58 34 58Z" fill="var(--toit1)"/><path d="m134 120 34-62 34 62ZM234 120l34-62 34 62Z" fill="var(--toit2)"/><path d="m178 72 40-66 40 66Z" fill="var(--toit1)"/>
    <path d="m118 110-9 16q9 6 18 0ZM318 110l-9 16q9 6 18 0ZM168 58l-9 17q9 6 18 0ZM268 58l-9 17q9 6 18 0ZM218 6l-11 18q11 7 22 0Z" fill="#fffdf8"/>
    <path d="M198 270v-34a20 20 0 0 1 40 0v34Z" fill="var(--mur1)"/><path class="porte allumee" d="M202 270v-32a16 16 0 0 1 32 0v32Z"/>
    ${[[118, 184], [168, 136], [218, 88], [218, 146], [268, 136], [318, 184]].map(p => f(...p)).join('')}</svg>`;
}

function poserObjet(terre, [nom, phrase, places], neuf) {
  if (!places) { const z = document.createElement('div'); z.className = `fond-${nom} ${neuf ? 'nait' : ''}`; terre.querySelector('.lointain').append(z); return; }
  places.forEach(([x, y, t], n) => {
    const e = document.createElement('div'); e.className = `objet o-${nom} ${neuf ? 'nait' : ''}`; e.setAttribute('aria-hidden', 'true');
    e.style.cssText = `left:${x}%;bottom:${100 - y}%;--t:${t};z-index:${nom === 'arc' ? 1 : nom === 'lac' || nom === 'mare' ? 10 : Math.round(y)};--retard:${n * .25}s`;
    e.innerHTML = (nom !== 'ballon' && vignette(({sapins:'sapin',maison:'cabane'})[nom] || nom)) || `<svg viewBox="0 0 200 200">${DECORS[nom]}</svg>`; terre.append(e);
  });
}
// Un personnage de l'histoire venu habiter ici. Le toucher le fait bouger, et montre son mot en syllabes.
function poserAmi(terre, mot, places, neuf) {
  places.forEach(([x, y, t], n) => {
    const e = creerPerso(terre, mot, [x, 100 - y], t);
    e.disabled = false; e.style.zIndex = Math.round(y); e.dataset.x = x; e.style.setProperty('--retard', n * .22 + 's');
    if (!neuf) e.classList.add('chez-lui');
    if (y > 84) e.classList.add('devant');
    if (mot === 'étoile') e.classList.add('allume');
    e.onclick = async () => {
      animer(e, 'joue', 1600); animer(e, 'saute', 700);
      const voisin = [...terre.querySelectorAll('.perso')].filter(o=>o!==e).sort((a,b)=>Math.abs(+a.dataset.x-x)-Math.abs(+b.dataset.x-x))[0];
      if(voisin) setTimeout(()=>{if(voisin.isConnected)animer(voisin,'coucou',850)},380);
      terre.querySelector('.etiquette')?.remove();
      const m = document.createElement('div'); m.className = 'etiquette' + (y > 84 ? ' devant' : ''); m.innerHTML = dessinerSyllabes(mot, 'couleur');
      m.style.cssText = `left:${Math.min(88, Math.max(12, x))}%;bottom:calc(${100 - y}% + var(--u) * ${t} + 8px)`; terre.append(m); setTimeout(() => m.remove(), 2600);
      const moi = partie; await bruit(mot); if (moi === partie && m.isConnected) dire(mot, .75);
    };
  });
}
function poserChateau(terre, i, neuf) {
  const e = document.createElement('button'); e.className = `objet o-chateau ${neuf ? 'nait' : ''}`; e.setAttribute('aria-label', 'Le château');
  e.style.cssText = 'left:45%;bottom:46%;--t:300;z-index:54'; e.innerHTML = vignette('château');
  e.onclick = () => { carillon([523, 659, 784, 1047]); etincelles(36, 'confetti'); };
  terre.append(e);
}
const vie = (terre, n) => { terre.style.setProperty('--vie', n / 8); terre.querySelector('.panneau i').textContent = '★'.repeat(n) + '☆'.repeat(8 - n); };

function accueil() {
  if (etat.lieu === 'ciel' && !etat.neuf?.length) return ciel();
  const moi = ++partie; noter('accueil'); taire(); fermerMicro(); Ecoute.arret?.();
  etat.neuf = (etat.neuf || []).filter(id => TOUTES.some(e => e.id === id));
  const neuf = etat.neuf[0], cache = e => etat.neuf.includes(e.id); // gagné, mais pas encore touché
  if (neuf) etat.lecon = LECONS.findIndex(l => l.etapes.some(e => e.id === neuf));
  const [ou, suite] = prochaine(), enFete = LECONS.map((l, i) => plein(i) && l.etapes.some(cache));
  const libre = i => ouvert(i) && !(enFete[i - 1] && !LECONS[i].etapes.some(reussie) && !etat.toutOuvert);
  const ici = neuf ? etat.lecon : ou;
  app.innerHTML = `<div class="accueil"><div class="monde">${LECONS.map((l, i) => {
    const r = ROYAUMES[i], jeux = l.etapes.filter(e => e.jeu !== 'conte'), conte = l.etapes.find(e => e.jeu === 'conte'), finis = jeux.every(reussie);
    return `<section class="terre" data-l="${i}" aria-label="${r.nom}" style="--sol:${r.sol};--loin:${r.loin};--ciel-r:${r.ciel}"><div class="lointain"></div><div class="sol-r"></div>
      <svg class="chemin" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M-1 72C10 72 14 66 25 66S62 74 76 66 92 72 101 72"/><path d="M-1 71C10 71 14 65 25 65S62 73 76 65 92 71 101 71"/></svg>
      <div class="panneau"><b>${r.nom}</b><i></i></div>
      ${libre(i) ? `<button class="noeud ${finis ? 'fait' : ''} ${!neuf && i === ou && suite !== conte ? 'ici' : ''}" data-son="${i}" style="left:25%;top:65%" aria-label="Le son ${l.son}">${l.son}</button>
      <button class="noeud livre ${reussie(conte) ? 'fait' : ''} ${livreOuvert(l) ? '' : 'loin'} ${!neuf && i === ou && suite === conte ? 'ici' : ''}" data-livre="${i}" style="left:76%;top:65%" aria-label="L'histoire">${LIVRE}</button>` : ''}
      ${!neuf && i === ou ? `<button class="heroine" style="left:${suite === conte ? 86 : 15}%" aria-label="Écouter la princesse">${PRINCESSE}</button>` : ''}
      ${libre(i) ? '' : `<button class="brume" data-brume="${i}" aria-label="Un royaume dans la brume"><b>?</b></button>`}</section>`;
  }).join('')}</div>
    <div class="haut"><h1>Le château des sons</h1><button class="rond vers-ciel ${etat.cielVu ? '' : 'appel'}" id="ciel" aria-label="Le ciel des lettres">${ETOILE}</button>${Vie.entree}<button class="rond" id="malle" aria-label="Habiller la princesse">${PRINCESSE}</button><button class="discret" id="parents">Parents</button></div>
    ${neuf ? '' : `<button class="gros jouer" id="jouer">${SUITE}<span>Jouer</span></button>`}</div>`;
  const $ = s => app.querySelector(s), monde = $('.monde'), terres = [...app.querySelectorAll('.terre')];
  terres.forEach((t, i) => {
    let n = 0;
    LECONS[i].etapes.forEach((e, k) => {
      if (!reussie(e) || cache(e)) return;
      n++;
      if (e.jeu === 'conte') Object.entries(ROYAUMES[i].amis).forEach(([m, p]) => poserAmi(t, m, p)); else poserObjet(t, ROYAUMES[i].objets[k]);
    });
    vie(t, n); if (n === 8) poserChateau(t, i);
  });
  // Seul le royaume à l'écran est dessiné : iPhone et iPad ferment une page trop lourde.
  terres.forEach(Vie.paysage);
  const oeil = new IntersectionObserver(l => l.forEach(x => x.target.classList.toggle('vue', x.isIntersecting)), { root: monde, rootMargin: '0px -2px' });
  terres.forEach(t => oeil.observe(t)); terres[ici].classList.add('vue');
  const montrer = (i, doux) => monde.scrollTo({ left: terres[i].offsetLeft + (i === ou && suite.jeu === 'conte' && !neuf ? terres[i].offsetWidth - monde.clientWidth : 0), behavior: doux ? 'smooth' : 'instant' });
  let large = monde.clientWidth; montrer(ici);
  new ResizeObserver(() => { if (moi !== partie || large === monde.clientWidth) return; large = monde.clientWidth; const b = $('.lumiere'); b ? b.scrollIntoView({ inline: 'center' }) : montrer(ici); }).observe(monde); // appareil tourné

  $('#carnet').onclick = Vie.carnet; $('#parents').onclick = garde; $('#malle').onclick = malle; $('#ciel').onclick = () => { etat.lieu = 'ciel'; garder(); ciel(); };
  if ($('#jouer')) $('#jouer').onclick = () => lancer(ou, suite);
  if ($('#jouer')) Etoiles.carte();
  const bonjour = () => dire(TOUTES.some(reussie) ? PHRASES.bonjour : PHRASES.vide, .95);
  if ($('.heroine')) $('.heroine').onclick = bonjour;
  app.querySelectorAll('[data-son]').forEach(b => b.onclick = () => portes(+b.dataset.son));
  app.querySelectorAll('[data-livre]').forEach(b => b.onclick = () => { const i = +b.dataset.livre; livreOuvert(LECONS[i]) ? Theatre.choisir(i, LECONS[i].etapes.find(e => e.jeu === 'conte'), accueil) : dire(PHRASES.livre, .95); });
  app.querySelectorAll('[data-brume]').forEach(b => b.onclick = () => { animer(b, 'non', 400); dire(+b.dataset.brume < 2 && !lettresSues(+b.dataset.brume) ? PHRASES.brumeCiel : PHRASES.brume, .95); });
  promener(moi);
  if (neuf) faireNaitre(moi, neuf, terres, montrer);
  else if (!TOUTES.some(reussie) && !accueil.dit && navigator.userActivation?.hasBeenActive) { accueil.dit = true; bonjour(); }
}

// De temps en temps, un habitant fait quelques pas.
function promener(moi) {
  const h = setInterval(() => {
    if (moi !== partie) return clearInterval(h);
    const t = [...app.querySelectorAll('.perso.marche, .perso.roule:not([data-mot="voile"]), .perso[data-mot="chat"], .perso[data-mot="mouche"]')].filter(e => { const r = e.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth; });
    const e = t[Math.floor(Math.random() * t.length)]; if (!e) return;
    const x = +e.dataset.x + Math.random() * 8 - 4;
    e.firstElementChild.firstElementChild.style.scale = x < parseFloat(e.style.left) ? '-1 1' : '1 1';
    animer(e, 'joue', 1000); e.style.left = x + '%';
  }, 3500);
}

// Une lumière attend dans le royaume : l'enfant la touche, et ce qu'elle a gagné apparaît.
async function faireNaitre(moi, id, terres, montrer) {
  const i = etat.lecon, l = LECONS[i], k = l.etapes.findIndex(e => e.id === id), conte = l.etapes[k].jeu === 'conte', r = ROYAUMES[i], terre = terres[i], objet = r.objets[k];
  const vivant = () => moi === partie;
  let [x, y] = conte ? [45, 86] : objet[2]?.[0] || [45, 30];
  if (!conte && objet[2]) y -= 5;
  const b = document.createElement('button'); b.className = 'lumiere'; b.setAttribute('aria-label', 'Toucher la lumière'); b.innerHTML = '<span>★</span>';
  b.style.cssText = `left:${Math.min(88, Math.max(12, x))}%;top:${Math.min(86, Math.max(24, y))}%`; terre.append(b);
  const monde = terre.parentNode; monde.scrollLeft = terre.offsetLeft + terre.offsetWidth * x / 100 - monde.clientWidth / 2;
  const dit = conte ? PHRASES.amis : PHRASES.lumiere;
  const rappel = setInterval(() => { if (!vivant() || !b.isConnected) clearInterval(rappel); else if (!micro.sourd) dire(dit, .95); }, 12000);
  dire(dit, .95);
  await clic(b); if (!vivant()) return;
  clearInterval(rappel); b.remove(); taire();
  etat.neuf = etat.neuf.filter(n => n !== id); garder();
  vie(terre, l.etapes.filter(e => reussie(e) && !etat.neuf.includes(e.id)).length);
  carillon([660, 880, 1100]); etincelles(12);
  if (conte) for (const [m, p] of Object.entries(r.amis)) { poserAmi(terre, m, p, true); monde.scrollTo({ left: terre.offsetLeft + terre.offsetWidth * p[0][0] / 100 - monde.clientWidth / 2, behavior: 'smooth' }); await bruit(m); await pause(350); if (!vivant()) return; }
  else { poserObjet(terre, objet, true); await pause(500); if (!vivant()) return; await dire(objet[1], .9); await pause(700); }
  if (!vivant()) return;
  if (etat.neuf.length || !plein(i)) return accueil();
  // Le royaume est complet : le château, la fête, puis le royaume suivant sort de la brume.
  monde.scrollTo({ left: terre.offsetLeft + terre.offsetWidth * .45 - monde.clientWidth / 2, behavior: 'smooth' });
  poserChateau(terre, i, true); carillon([523, 659, 784, 1047]); etincelles(40, 'confetti');
  await dire(PHRASES.complet, .95); await pause(1200); if (!vivant()) return;
  const n = LECONS.findIndex((_, x) => !plein(x) && ouvert(x));
  if (n < 0 && !LECONS.every((_, x) => plein(x))) { etat.lieu = 'ciel'; garder(); await dire(PHRASES.versCiel, .95); if (vivant()) accueil(); return; }
  if (n < 0) { await dire(PHRASES.tousVivants, .95); if (vivant()) accueil(); return; }
  etat.lecon = n; garder(); montrer(n, true); await pause(900); if (!vivant()) return;
  terres[n].querySelector('.brume')?.classList.add('partie-la');
  await dire(PHRASES.nouveau, .95); await pause(600);
  if (vivant()) accueil();
}

// Les trois portes d'un son. Une porte propose le premier jeu pas encore réussi, puis le moins joué.
function portes(i) {
  partie++; taire();
  const l = LECONS[i]; etat.lecon = i; garder();
  const G = PORTES.map(([nom, ami, a, b]) => ({ nom, ami, jeux: l.etapes.slice(a, b) })), finie = g => g.jeux.every(reussie);
  const permise = k => k === 0 || !!etat.toutOuvert || finie(G[k - 1]) || G[k].jeux.some(reussie), brille = G.findIndex((g, k) => permise(k) && !finie(g));
  app.innerHTML = `<div class="portes-ecran l-${l.son}"><div class="haut"><button class="rond" id="retour" aria-label="Retour au royaume">${ICONES.maison}</button><button class="son-titre" aria-label="Écouter le son ${l.son}">${l.son}</button><span class="rond vide"></span></div>
    <div class="portes chateau l-${l.son}">${G.map((g, k) => `<button class="entree ${finie(g) ? 'finie' : ''} ${k === brille ? 'ici' : ''} ${permise(k) ? '' : 'loin'}" data-k="${k}"><span class="ami" aria-hidden="true">${vignette(g.ami)}</span><span><b>${g.nom}</b><small>${g.jeux.map(e => e.titre).join(' · ')}</small><i aria-label="${g.jeux.filter(reussie).length} sur ${g.jeux.length}">${g.jeux.map(e => reussie(e) ? '★' : '☆').join('')}</i></span></button>`).join('')}</div></div>`;
  app.querySelector('#retour').onclick = accueil;
  app.querySelector('.son-titre').onclick = () => dire(l.son, .7);
  app.querySelectorAll('.entree').forEach(b => b.onclick = () => {
    const k = +b.dataset.k, g = G[k];
    if (!permise(k)) { animer(b, 'non', 400); return dire(PHRASES.porte, .95); }
    lancer(i, g.jeux.find(e => !reussie(e)) || moinsJouee(g.jeux));
  });
  dire(l.son, .7);
}
