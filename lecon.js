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

// Une histoire (conte) : le conteur demande (dit), l'enfant lit « art + mot », le conteur enchaîne (suite).
// x, y : place dans le décor en % ; t : taille ; aussi : autres places, au pluriel ; nuit : le ciel s'assombrit avant ce mot.
// geste : ce que l'enfant fait ensuite avec ce qu'il a créé. touche : toucher un personnage (va : il se déplace à chaque fois ; toutes : tous ceux du nom).
//   glisse / vers : l'amener sur un autre (un par personnage cité) ; place, taille : où il se pose, en part de celui qui le reçoit. tour : départ et retour.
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
    etape('conte', 'Histoire', '✨', 'conte', { decor: 'plaine', debut: "Il était une fois une grande plaine, toute blanche et toute vide.", fin: "Bonne nuit, les amis ! Tu as créé toute l'histoire.", pas: [
      { dit: "Tout à coup, quelqu'un arrive. Qui est-ce ?", mot: 'caribou', art: 'un', x: 16, y: 22, t: 1.4,
        suite: "Un caribou ! Il a de grands bois, et il marche dans la neige.",
        geste: { dit: "Touche le caribou pour le faire avancer.", touche: 'caribou', va: [[40, 14]] } },
      { dit: "Il cherche un trésor dans la neige. Que trouve-t-il ?", mot: 'bijou', art: 'un', x: 66, y: 6, t: 0.7,
        suite: "Un bijou ! Il brille comme le soleil.",
        geste: { dit: "Fais glisser le bijou jusqu'au caribou.", glisse: 'bijou', vers: ['caribou'], place: [.68, .2], taille: .32, puis: "Le caribou est tout fier !" } },
      { dit: "Vroum ! Quel est ce bruit ?", mot: 'moto', art: 'une', x: 74, y: 10, t: 1.15,
        suite: "Une moto ! Elle file sur la neige." },
      { dit: "Un ami descend de la moto. Qui est-ce ?", mot: 'loulou', x: 90, y: 34, t: 1,
        suite: "Loulou ! C'est le petit loup, et il veut jouer.",
        geste: { dit: "Loulou veut faire un tour. Fais-le glisser sur la moto.", glisse: 'loulou', vers: ['moto'], place: [.42, .42], taille: .8, puis: "Vroum ! Loulou roule dans la neige.", tour: true } },
      { dit: "Il fait nuit. Pour bien dormir, il leur faut quelque chose de doux.", mot: 'doudou', art: 'des', pluriel: 's', x: 12, y: 4, t: 0.7, nuit: true, aussi: [[24, 3], [6, 16]],
        suite: "Des doudous ! Un pour chacun, et tout le monde s'endort.",
        geste: { dit: "Donne un doudou à chaque ami.", glisse: 'doudou', vers: ['caribou', 'loulou'], place: [.95, -.05], taille: .5 } }] }),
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
    etape('ch-conte', 'Histoire', '✨', 'conte', { decor: 'prairie', debut: "Il était une fois une prairie, toute verte et toute vide.", fin: "Et ils font un grand festin ! Tu as créé toute l'histoire.", pas: [
      { dit: "Un animal arrive au galop. Qui est-ce ?", mot: 'cheval', art: 'un', x: 24, y: 26, t: 1.4,
        suite: "Un cheval ! Il galope dans l'herbe, puis il s'arrête.",
        geste: { dit: "Touche le cheval pour le faire galoper.", touche: 'cheval', tour: true } },
      { dit: "Une amie vient manger de l'herbe. Qui est-ce ?", mot: 'vache', art: 'une', x: 72, y: 24, t: 1.4,
        suite: "Une vache ! Elle dit bonjour au cheval." },
      { dit: "Un petit animal dort au soleil. Qui est-ce ?", mot: 'chat', art: 'un', x: 46, y: 6, t: 0.95,
        suite: "Un chat ! Il ronronne, bien au chaud.",
        geste: { dit: "Le chat veut mieux voir. Pose-le sur le dos de la vache.", glisse: 'chat', vers: ['vache'], place: [.36, .56], taille: .55, puis: "Il est bien, tout là-haut !" } },
      { dit: "Bzzz ! Quelque chose le réveille.", mot: 'mouche', art: 'une', x: 56, y: 62, t: 0.55,
        suite: "Une mouche ! Elle tourne autour de son nez.",
        geste: { dit: "Touche la mouche pour la chasser.", touche: 'mouche', va: [[22, 66], [80, 72], [44, 74]], puis: "Ouf ! Elle s'en va plus loin." } },
      { dit: "Tout le monde a faim ! Que trouvent-ils dans le jardin ?", mot: 'chou', art: 'des', pluriel: 'x', x: 12, y: 3, t: 0.7 , aussi: [[24, 2], [5, 14]],
        suite: "Des choux ! Il y en a pour tout le monde.",
        geste: { dit: "Donne un chou à la vache, et un chou au cheval.", glisse: 'chou', vers: ['vache', 'cheval'], place: [1, -.02], taille: .45 } }] }),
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
    etape('oi-conte', 'Histoire', '✨', 'conte', { decor: 'rivage', debut: "Il était une fois un royaume, au bord de la mer.", fin: "Le roi fait un vœu, et il s'endort. Tu as créé toute l'histoire.", pas: [
      { dit: "Quelqu'un arrive avec une couronne. Qui est-ce ?", mot: 'roi', art: 'un', x: 34, y: 6, t: 1.3,
        suite: "Un roi ! Il marche sur la plage." },
      { dit: "Le roi est venu de très loin. Qu'y a-t-il derrière lui ?", mot: 'voiture', art: 'une', x: 13, y: 4, t: 1.15,
        suite: "Une voiture ! C'est la plus belle du royaume.",
        geste: { dit: "Touche la voiture pour la faire klaxonner.", touche: 'voiture' } },
      { dit: "Il a faim. Que mange-t-il ?", mot: 'poire', art: 'une', x: 56, y: 4, t: 0.6,
        suite: "Une poire ! Elle est bien sucrée.",
        geste: { dit: "Donne la poire au roi.", glisse: 'poire', vers: ['roi'], place: [.88, .5], taille: .3, puis: "Miam ! Merci pour la poire." } },
      { dit: "Il regarde la mer. Que voit-il au loin ?", mot: 'voile', art: 'une', x: 80, y: 34, t: 1.3,
        suite: "Une voile ! C'est un bateau qui rentre au port.",
        geste: { dit: "Le roi veut prendre le bateau. Fais-le glisser jusqu'à la voile.", glisse: 'roi', vers: ['voile'], place: [.24, .28], taille: .5, puis: "Le roi regarde les vagues." } },
      { dit: "La nuit tombe. Qu'est-ce qui brille dans le ciel ?", mot: 'étoile', art: 'des', pluriel: 's', x: 58, y: 72, t: 0.6, nuit: true, aussi: [[40, 80], [22, 68], [8, 80]],
        suite: "Des étoiles ! Le roi en choisit une pour faire un vœu.",
        geste: { dit: "Touche les étoiles pour les allumer.", touche: 'étoile', toutes: true } }] }),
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
  bonjour: "Bonjour ! Lis avec moi, et ton royaume va prendre vie.",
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
  toutEnsemble: "Maintenant, lis tout ensemble. À toi !",
  aToi: "À toi !",
  bienLu: "Bravo, tu as bien lu !",
  ensemble: "Je n'ai pas bien entendu. Lisons-le ensemble.",
  redis: "Je n'ai pas bien entendu. Redis le mot !",
  relis: "À toi, relis le mot.",
  compare: "Écoute, et compare.",
  termine: "C'est terminé ! Quelque chose arrive dans ton royaume.",
  fini: "Bravo ! Quelque chose arrive dans ton royaume.",
  finiEncore: "Bravo ! Retournons dans ton royaume.",
  termineEncore: "C'est terminé ! Retournons dans ton royaume.",
  vide: "Ici, tout est blanc et vide. À chaque jeu, tu fais vivre ton royaume.",
  lumiere: "Touche la lumière pour le faire apparaître.",
  amis: "Les amis de ton histoire viennent habiter ici. Touche la lumière !",
  complet: "Ton royaume est vivant ! Le château s'allume, et c'est la fête !",
  nouveau: "La brume s'en va. Un nouveau royaume t'attend !",
  brume: "Ce royaume dort encore dans la brume. Fais d'abord vivre le tien.",
  livre: "Le livre s'ouvre quand tu as passé les trois portes.",
  porte: "Passe d'abord par la porte qui brille.",
  tousVivants: "Tous tes royaumes sont vivants ! Tu peux rejouer où tu veux.",
  magie: "Lis le mot magique pour le faire apparaître.",
  toucheAmis: "Touche les amis de l'histoire pour les entendre.",
  cadeau: "Tu as gagné un cadeau pour la princesse !",
  malle: "Habille la princesse comme tu veux.",
};
