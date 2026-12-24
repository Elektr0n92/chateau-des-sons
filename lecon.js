// Contenu pédagogique. Un mot = une liste de syllabes, une syllabe = une liste de sons écrits.
// Deux lettres dans la même case (« ou ») forment un seul son et ne sont jamais séparées.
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
  // Mots réservés à la chasse aux sons : ils contiennent des sons pas encore appris.
  mouton:  { syl: [['m', 'ou'], ['t', 'on']] },
  boulot:  { syl: [['b', 'ou'], ['l', 'o', 't']] },
};

// aide : 'bloc' (couleur + bloc), 'couleur' (couleur seule), 'aucune' (mot en noir)
const ETAPES = [
  { id: 'chauffe', titre: 'Je lis', signe: 'ma', jeu: 'karaoke',
    mots: [['lama', 'bloc'], ['moto', 'bloc'], ['ami', 'bloc']] },
  { id: 'copains', titre: 'Les copains', signe: 'o+u', jeu: 'fusion',
    paires: [['o', 'u', 'ou'], ['m', 'ou', 'mou'], ['l', 'ou', 'lou'], ['j', 'ou', 'jou']] },
  { id: 'chasse', titre: 'La chasse', signe: 'ou ?', jeu: 'chasse', son: 'ou',
    mots: ['mou', 'bijou', 'loulou', 'mouton', 'boulot'] },
  { id: 'karaoke', titre: 'Karaoké', signe: 'bijou', jeu: 'karaoke',
    mots: [['mou', 'bloc'], ['loulou', 'bloc'], ['bijou', 'couleur'], ['doudou', 'couleur'], ['caribou', 'aucune']] },
  { id: 'oreille', titre: "J'écoute", signe: 'lou', jeu: 'oreille',
    series: [['lou', 'lo', 'lu'], ['mo', 'mou', 'mu'], ['jou', 'jo', 'ju'], ['bu', 'bou', 'bo']] },
  { id: 'seule', titre: 'Toute seule', signe: '★', jeu: 'images',
    mots: ['bijou', 'lama', 'doudou', 'caribou', 'coucou'] },
];

const PHRASES = {
  bonjour: "Bonjour ! Allume les fenêtres du château avec moi.",
  karaoke: "Lis la syllabe qui brille.",
  fusion: "Rapproche les deux copains.",
  copains: "O et U côte à côte, ça fait : ou !",
  chasse: "Trouve les copains : ou.",
  chasseAide: "Cherche le O et le U côte à côte.",
  oreille: "Écoute bien, et touche ce que tu entends.",
  images: "Lis le mot, puis touche la bonne image.",
  aide: "Lis doucement, syllabe par syllabe.",
  encore: "Presque ! Écoute encore.",
  lireMot: "Lis le mot à voix haute.",
  bienLu: "Bravo, tu as bien lu !",
  ensemble: "Je n'ai pas bien entendu. Lisons-le ensemble.",
  relis: "À toi, relis le mot.",
  compare: "Écoute, et compare.",
  termine: "C'est terminé ! Une fenêtre du château s'allume.",
  fini: "Bravo ! Une fenêtre du château s'allume.",
};
