// Contenu pédagogique. Un mot = une liste de syllabes, une syllabe = une liste de sons écrits.
// Plusieurs lettres dans la même case (« ou ») forment un seul son et ne sont jamais séparées.
// Un tiret bas marque une lettre muette : '_t' s'affiche « t » en gris et ne se prononce pas.
const MOTS = {
  lama:    { syl: [['l', 'a'], ['m', 'a']], img: '🦙' },
  moto:    { syl: [['m', 'o'], ['t', 'o']], img: '🏍️' },
  ami:     { syl: [['a'], ['m', 'i']], img: '🧑‍🤝‍🧑' },
  mou:     { syl: [['m', 'ou']] },
  loulou:  { syl: [['l', 'ou'], ['l', 'ou']], img: '🐺' },
  bijou:   { syl: [['b', 'i'], ['j', 'ou']], img: '💎' },
  doudou:  { syl: [['d', 'ou'], ['d', 'ou']], img: '🧸' },
  coucou:  { syl: [['c', 'ou'], ['c', 'ou']], img: '👋' },
  caribou: { syl: [['c', 'a'], ['r', 'i'], ['b', 'ou']], img: '🦌' },

  chou:    { syl: [['ch', 'ou']], img: '🥬' },
  chat:    { syl: [['ch', 'a', '_t']], img: '🐱' },
  vache:   { syl: [['v', 'a'], ['ch', '_e']], img: '🐮' },
  mouche:  { syl: [['m', 'ou'], ['ch', '_e']], img: '🪰' },
  cheval:  { syl: [['ch', 'e'], ['v', 'a', 'l']], img: '🐎' },
  bouche:  { syl: [['b', 'ou'], ['ch', '_e']], img: '👄' },
  douche:  { syl: [['d', 'ou'], ['ch', '_e']], img: '🚿' },

  roi:     { syl: [['r', 'oi']], img: '🤴' },
  moi:     { syl: [['m', 'oi']] },
  toi:     { syl: [['t', 'oi']] },
  poire:   { syl: [['p', 'oi'], ['r', '_e']], img: '🍐' },
  étoile:  { syl: [['é'], ['t', 'oi'], ['l', '_e']], img: '⭐' },
  voiture: { syl: [['v', 'oi'], ['t', 'u'], ['r', '_e']], img: '🚗' },
  voile:   { syl: [['v', 'oi'], ['l', '_e']], img: '⛵' },

  // Mots réservés à la chasse aux sons : ils contiennent des sons pas encore appris.
  mouton:   { syl: [['m', 'ou'], ['t', 'on']] },
  boulot:   { syl: [['b', 'ou'], ['l', 'o', '_t']] },
  cochon:   { syl: [['c', 'o'], ['ch', 'on']] },
  cloche:   { syl: [['c', 'l', 'o'], ['ch', '_e']] },
  noisette: { syl: [['n', 'oi'], ['s', 'e', 'tt', '_e']] },
};

// aide : 'bloc' (couleur + bloc), 'couleur' (couleur seule), 'aucune' (mot en noir)
const etape = (id, titre, signe, jeu, reste) => ({ id, titre, signe, jeu, ...reste });

const LECONS = [
  { son: 'ou', etapes: [
    etape('chauffe', 'Je lis', 'ma', 'karaoke', { mots: [['lama', 'bloc'], ['moto', 'bloc'], ['ami', 'bloc']] }),
    etape('copains', 'Les copains', 'o+u', 'fusion', { paires: [['o', 'u', 'ou'], ['m', 'ou', 'mou'], ['l', 'ou', 'lou'], ['j', 'ou', 'jou']] }),
    etape('chasse', 'La chasse', 'ou ?', 'chasse', { mots: ['mou', 'bijou', 'loulou', 'mouton', 'boulot'] }),
    etape('karaoke', 'Karaoké', 'bijou', 'karaoke', { mots: [['mou', 'bloc'], ['loulou', 'bloc'], ['bijou', 'couleur'], ['doudou', 'couleur'], ['caribou', 'aucune']] }),
    etape('oreille', "J'écoute", 'lou', 'oreille', { series: [['lou', 'lo', 'lu'], ['mo', 'mou', 'mu'], ['jou', 'jo', 'ju'], ['bu', 'bou', 'bo']] }),
    etape('seule', 'Toute seule', '★', 'images', { mots: ['bijou', 'lama', 'doudou', 'caribou', 'coucou', 'loulou', 'moto'] }),
    etape('histoire', 'Phrases', 'le lama', 'phrases', { phrases: [
      ['Le caribou a un bijou.', '🦌💎', '🦌🧸', '🦙💎'],
      ['Le lama a un doudou.', '🦙🧸', '🦙💎', '🦌🧸'],
      ['Loulou a une moto.', '🐺🏍️', '🐺🧸', '🦌🏍️']] }),
    // x, y : place dans le décor en % ; t : taille ; nuit : le ciel s'assombrit avant ce mot
    etape('conte', 'Histoire', '✨', 'conte', { decor: 'plaine', debut: "Il était une fois une grande plaine, toute blanche et toute vide.", fin: "Bonne nuit, les amis ! Tu as créé toute l'histoire.", pas: [
      { dit: "Tout à coup, quelqu'un arrive. Qui est-ce ?", mot: 'caribou', x: 30, y: 24, t: 1.5 },
      { dit: "Il cherche un trésor dans la neige. Que trouve-t-il ?", mot: 'bijou', x: 50, y: 12, t: 0.7 },
      { dit: "Vroum ! Quel est ce bruit ?", mot: 'moto', x: 72, y: 10, t: 1.2 },
      { dit: "Un ami arrive ! Qui est-ce ?", mot: 'loulou', x: 88, y: 26, t: 1.1 },
      { dit: "Il fait nuit. Pour bien dormir, il leur faut quelque chose de doux.", mot: 'doudou', x: 14, y: 8, t: 1, nuit: true }] }),
  ] },
  { son: 'ch', etapes: [
    etape('ch-chauffe', 'Je lis', 'bijou', 'karaoke', { mots: [['bijou', 'bloc'], ['doudou', 'couleur'], ['moto', 'aucune']] }),
    etape('ch-copains', 'Les copains', 'c+h', 'fusion', { paires: [['c', 'h', 'ch'], ['ch', 'a', 'cha'], ['ch', 'ou', 'chou'], ['ch', 'i', 'chi']] }),
    etape('ch-chasse', 'La chasse', 'ch ?', 'chasse', { mots: ['chat', 'vache', 'mouche', 'cloche', 'cochon'] }),
    etape('ch-karaoke', 'Karaoké', 'chat', 'karaoke', { mots: [['chou', 'bloc'], ['chat', 'bloc'], ['vache', 'couleur'], ['mouche', 'couleur'], ['bouche', 'aucune']] }),
    etape('ch-oreille', "J'écoute", 'cha', 'oreille', { series: [['cha', 'ca', 'ma'], ['cou', 'chou', 'mou'], ['cho', 'co', 'lo'], ['li', 'chi', 'mi']] }),
    etape('ch-seule', 'Toute seule', '★', 'images', { mots: ['chat', 'vache', 'mouche', 'chou', 'bouche', 'douche'] }),
    etape('ch-histoire', 'Phrases', 'le chat', 'phrases', { phrases: [
      ['Le chat a vu la mouche.', '🐱🪰', '🐱🐮', '🐮🪰'],
      ['La vache a un chou.', '🐮🥬', '🐱🥬', '🐮🧸'],
      ['Le chat a une moto.', '🐱🏍️', '🐮🏍️', '🐱🥬']] }),
    // x, y : place dans le décor en % ; t : taille ; nuit : le ciel s'assombrit avant ce mot
    etape('ch-conte', 'Histoire', '✨', 'conte', { decor: 'prairie', debut: "Il était une fois une prairie, toute verte et toute vide.", fin: "Et ils font un grand festin ! Tu as créé toute l'histoire.", pas: [
      { dit: "Un animal arrive au galop. Qui est-ce ?", mot: 'cheval', x: 28, y: 24, t: 1.6 },
      { dit: "Une amie vient manger de l'herbe. Qui est-ce ?", mot: 'vache', x: 72, y: 22, t: 1.4 },
      { dit: "Un petit animal dort au soleil. Qui est-ce ?", mot: 'chat', x: 50, y: 8, t: 0.9 },
      { dit: "Bzzz ! Quelque chose le réveille.", mot: 'mouche', x: 53, y: 58, t: 0.6 },
      { dit: "Tout le monde a faim ! Que trouvent-ils dans le jardin ?", mot: 'chou', x: 13, y: 8, t: 1 }] }),
  ] },
  { son: 'oi', etapes: [
    etape('oi-chauffe', 'Je lis', 'chat', 'karaoke', { mots: [['chat', 'couleur'], ['vache', 'couleur'], ['loulou', 'aucune']] }),
    etape('oi-copains', 'Les copains', 'o+i', 'fusion', { paires: [['o', 'i', 'oi'], ['m', 'oi', 'moi'], ['r', 'oi', 'roi'], ['t', 'oi', 'toi']] }),
    etape('oi-chasse', 'La chasse', 'oi ?', 'chasse', { mots: ['roi', 'poire', 'étoile', 'voiture', 'noisette'] }),
    etape('oi-karaoke', 'Karaoké', 'roi', 'karaoke', { mots: [['roi', 'bloc'], ['moi', 'bloc'], ['poire', 'couleur'], ['voiture', 'couleur'], ['étoile', 'aucune']] }),
    etape('oi-oreille', "J'écoute", 'moi', 'oreille', { series: [['moi', 'mo', 'mi'], ['ro', 'roi', 'ri'], ['toi', 'to', 'ti'], ['li', 'lo', 'loi']] }),
    etape('oi-seule', 'Toute seule', '★', 'images', { mots: ['roi', 'étoile', 'voiture', 'poire', 'voile', 'chat'] }),
    etape('oi-histoire', 'Phrases', 'le roi', 'phrases', { phrases: [
      ['Le roi a une voiture.', '🤴🚗', '🤴🍐', '🐱🚗'],
      ['Le roi a vu une étoile.', '🤴⭐', '🤴🚗', '🐱⭐'],
      ['Le chat a une poire.', '🐱🍐', '🐱⭐', '🤴🍐']] }),
    // x, y : place dans le décor en % ; t : taille ; nuit : le ciel s'assombrit avant ce mot
    etape('oi-conte', 'Histoire', '✨', 'conte', { decor: 'rivage', debut: "Il était une fois un royaume, au bord de la mer.", fin: "Le roi fait un vœu, et il s'endort. Tu as créé toute l'histoire.", pas: [
      { dit: "Quelqu'un arrive avec une couronne. Qui est-ce ?", mot: 'roi', x: 34, y: 8, t: 1.5 },
      { dit: "Il est venu de très loin. Avec quoi ?", mot: 'voiture', x: 12, y: 6, t: 1.3 },
      { dit: "Il a faim. Que mange-t-il ?", mot: 'poire', x: 50, y: 8, t: 0.7 },
      { dit: "Il regarde la mer. Que voit-il au loin ?", mot: 'voile', x: 78, y: 38, t: 1.1 },
      { dit: "La nuit tombe. Qu'est-ce qui brille dans le ciel ?", mot: 'étoile', x: 58, y: 70, t: 1, nuit: true }] }),
  ] },
];

// Un cadeau par étape réussie, dans cet ordre.
const CADEAUX = [
  ['robe', '#d6447f'], ['plus', 'baguette'], ['cheveux', '#e9b44c'], ['robe', '#6a4fc4'], ['gemme', '#1d9bd1'],
  ['plus', 'boucles'], ['robe', '#2f6fd0'], ['cheveux', '#33252b'], ['robe', '#e07a2f'], ['gemme', '#2fa36b'],
  ['plus', 'flocon'], ['cheveux', '#c2502e'], ['robe', '#3c9a5f'], ['gemme', '#8a4fd3'], ['robe', '#2b2150'],
];
const DEPART = { robe: '#0f7c80', cheveux: '#7a3b2e', gemme: '#c8195f' };

const PHRASES = {
  bonjour: "Bonjour ! Allume les fenêtres du château avec moi.",
  karaoke: "Lis la syllabe qui brille.",
  fusion: "Rapproche les deux copains.",
  'copains-ou': "O et U côte à côte, ça fait : ou !",
  'copains-ch': "C et H côte à côte, ça fait : ch !",
  'copains-oi': "O et I côte à côte, ça fait : oi !",
  'chasse-ou': "Trouve les copains : ou.",
  'chasse-ch': "Touche les deux lettres qui font : ch.",
  'chasse-oi': "Touche les deux lettres qui font : oi.",
  'aide-ou': "Cherche le O et le U côte à côte.",
  'aide-ch': "Cherche le C et le H côte à côte.",
  'aide-oi': "Cherche le O et le I côte à côte.",
  oreille: "Écoute bien, et touche ce que tu entends.",
  images: "Lis le mot, puis touche la bonne image.",
  phrases: "Lis la phrase, puis touche la bonne image.",
  toucheMot: "Touche un mot pour l'entendre.",
  aide: "Lis doucement, syllabe par syllabe.",
  encore: "Presque ! Écoute encore.",
  lireMot: "Maintenant, le mot en entier. À toi !",
  aToi: "À toi !",
  bienLu: "Bravo, tu as bien lu !",
  ensemble: "Je n'ai pas bien entendu. Lisons-le ensemble.",
  redis: "Je n'ai pas bien entendu. Redis le mot !",
  relis: "À toi, relis le mot.",
  compare: "Écoute, et compare.",
  termine: "C'est terminé ! Une fenêtre du château s'allume.",
  fini: "Bravo ! Une fenêtre du château s'allume.",
  magie: "Lis le mot magique pour le faire apparaître.",
  toucheAmis: "Touche les amis de l'histoire pour les entendre.",
  cadeau: "Tu as gagné un cadeau pour la princesse !",
  malle: "Habille la princesse comme tu veux.",
};
