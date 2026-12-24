'use strict';
const app = document.getElementById('app');
const pause = ms => new Promise(r => setTimeout(r, ms));
const melange = t => t.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
const ICONES = {
  maison: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round"><path d="M3 11 12 3l9 8v10h-6v-6H9v6H3Z"/></svg>',
  son: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor"/><path d="M16.500 8.500q3 3.500 0 7M19 6q5 6 0 12"/></svg>',
  micro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"><rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/></svg>',
};
ICONES.robe = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 2h2q2 3 4 0h2l1 6-2 3 5 11H4L9 11 7 8Z"/></svg>';
ICONES.cadenas = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
const PRINCESSE = '<svg aria-hidden="true"><use href="#princesse"/></svg>';

/* ---------- Mémoire (sur l'appareil uniquement) ---------- */
const etat = Object.assign({ faits: {}, rates: {}, micro: true, reconnaissance: false, lecon: 0, tenue: {} }, lireEtat());
function lireEtat() { try { return JSON.parse(localStorage.getItem('chateau')) || {}; } catch { return {}; } }
function garder() { try { localStorage.setItem('chateau', JSON.stringify(etat)); } catch { /* stockage indisponible */ } }
function rate(quoi) { etat.rates[quoi] = (etat.rates[quoi] || 0) + 1; garder(); }
function acquis(quoi) { if (!etat.rates[quoi]) return; if (!--etat.rates[quoi]) delete etat.rates[quoi]; garder(); }

const lecon = () => LECONS[etat.lecon] || LECONS[0];
const TOUTES = LECONS.flatMap(l => l.etapes);
const nbCadeaux = () => Math.min(CADEAUX.length, TOUTES.filter(e => etat.faits[e.id]).length);
function mettre([type, valeur]) {
  const t = etat.tenue;
  if (type !== 'plus') t[type] = valeur;
  else t.plus = (t.plus || []).includes(valeur) ? t.plus.filter(x => x !== valeur) : [...(t.plus || []), valeur];
  garder(); habiller();
}
function habiller() {
  const t = { ...DEPART, ...etat.tenue }, style = document.documentElement.style;
  for (const k of Object.keys(DEPART)) style.setProperty('--' + k, t[k]);
  for (const p of ['baguette', 'boucles', 'flocon']) style.setProperty('--' + p, (t.plus || []).includes(p) ? 'inline' : 'none');
}
function etincelles(n = 14, classe = 'eclat') {
  const z = document.createElement('div'); z.className = 'effets'; z.setAttribute('aria-hidden', 'true');
  z.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${classe}" style="--a:${Math.round(360 * i / n)}deg;--x:${Math.round(Math.random() * 100)}vw;--d:${(Math.random() * .8).toFixed(2)}s;--c:var(--c${i % 4})"></i>`).join('');
  document.body.append(z); setTimeout(() => z.remove(), classe === 'eclat' ? 1000 : 4500);
}

/* ---------- Voix enregistrées par le parent (IndexedDB) ---------- */
const voix = new Map();
const base = new Promise(res => {
  try {
    const d = indexedDB.open('chateau', 1);
    d.onupgradeneeded = () => d.result.createObjectStore('voix');
    d.onsuccess = () => res(d.result);
    d.onerror = () => res(null);
  } catch { res(null); }
});
const voixPretes = base.then(db => db && new Promise(res => {
  const c = db.transaction('voix').objectStore('voix').openCursor();
  c.onsuccess = () => { const k = c.result; if (!k) return res(); voix.set(k.key, k.value); k.continue(); };
  c.onerror = () => res();
}));
async function rangerVoix(cle, son) {
  if (son) voix.set(cle, son); else voix.delete(cle);
  const db = await base;
  if (!db) return;
  const m = db.transaction('voix', 'readwrite').objectStore('voix');
  if (son) m.put(son, cle); else m.delete(cle);
}

/* ---------- Son ---------- */
let ctx;
function reveillerSon() {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
document.addEventListener('pointerdown', reveillerSon);

function voixFr() {
  const v = speechSynthesis.getVoices().filter(x => /^fr/i.test(x.lang));
  return v.find(x => x.localService && /fr.FR/i.test(x.lang)) || v.find(x => x.localService) || v[0];
}
function taire() { if (window.speechSynthesis) speechSynthesis.cancel(); if (taire.source) { try { taire.source.stop(); } catch { /* déjà fini */ } taire.source = null; } }
function synthese(texte, vitesse) {
  if (!window.speechSynthesis) return pause(600);
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(texte);
    u.lang = 'fr-FR'; u.rate = vitesse;
    const v = voixFr(); if (v) u.voice = v;
    u.onend = u.onerror = res;
    synthese.u = u; // garde une référence, sinon « onend » peut se perdre
    speechSynthesis.speak(u);
    setTimeout(res, 2500 + texte.length * 110); // filet si iOS oublie « onend »
  });
}
// texte : ce qui est dit ; un enregistrement du parent portant ce nom est prioritaire
// sinon la voix livrée avec le jeu (sons.js), et en dernier recours la synthèse de l'appareil.
async function dire(texte, vitesse = 0.8) {
  taire(); if (ctx) reveillerSon();
  const tour = taire.tour = (taire.tour || 0) + 1;
  micro.sourd = true; document.body.classList.add('parle');
  try {
    const son = voix.get(texte) || (SONS[texte] && await (await fetch('sons/' + SONS[texte])).blob());
    if (son && ctx) {
      const tampon = await ctx.decodeAudioData(await son.arrayBuffer());
      if (tour !== taire.tour) return; // une autre phrase a pris la place
      await new Promise(res => {
        const s = ctx.createBufferSource(); s.buffer = tampon; s.connect(ctx.destination);
        s.onended = res; taire.source = s; s.start();
        setTimeout(res, tampon.duration * 1000 + 500);
      });
    } else await synthese(texte, vitesse);
  } catch { await synthese(texte, vitesse); }
  finally { if (tour === taire.tour) { micro.sourd = false; document.body.classList.remove('parle'); } }
}
function carillon(notes = [659, 880]) {
  if (!ctx) return;
  notes.forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * .12;
    o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .5);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .5);
  });
}

/* ---------- Micro : détecte seulement qu'une voix a parlé. Rien n'est enregistré ni envoyé. ---------- */
const micro = { flux: null, sourd: false, fond: .008 };
async function ouvrirMicro() {
  if (!etat.micro || !navigator.mediaDevices?.getUserMedia) return false;
  if (micro.flux?.getAudioTracks()[0].readyState === 'live') return true;
  try {
    reveillerSon();
    micro.flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    micro.analyse = ctx.createAnalyser(); micro.analyse.fftSize = 1024;
    ctx.createMediaStreamSource(micro.flux).connect(micro.analyse);
    return true;
  } catch { micro.flux = null; return false; }
}
function fermerMicro() { micro.flux?.getTracks().forEach(t => t.stop()); micro.flux = null; }
function attendreVoix(surNiveau) {
  const d = new Float32Array(1024);
  let minuterie;
  const promesse = new Promise(res => {
    let fort = 0, calme = 0;
    minuterie = setInterval(() => {
      if (micro.sourd) { fort = calme = 0; return; }
      micro.analyse.getFloatTimeDomainData(d);
      const v = Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length);
      const seuil = Math.max(.015, micro.fond * 3);
      surNiveau(Math.min(1, v / (seuil * 4)));
      if (v > seuil) { fort += 40; calme = 0; }
      else { micro.fond = micro.fond * .95 + v * .05; if (fort) calme += 40; }
      if (fort >= 120 && (calme >= 360 || fort > 2500)) res();
      else if (calme >= 360) fort = calme = 0; // bruit trop bref
    }, 40);
  });
  return { promesse, stop: () => clearInterval(minuterie) };
}

/* ---------- Reconnaissance vocale de l'appareil (activée par le parent) ---------- */
const Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
// Rapproche les homophones : « bijoux » = « bijou », « mot tôt » = « moto », « carie boue » = « caribou ».
const sonner = m => m.replace(/eau|au/g, 'o').replace(/qu|k/g, 'c').replace(/y/g, 'i').replace(/(.)\1/g, '$1')
  .replace(/(.)[stxpdz]+$/, '$1').replace(/(..)e$/, '$1');
const sansAccent = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function memeMot(entendu, mot) {
  const e = sansAccent(entendu).split(/[^a-z]+/).filter(Boolean).map(sonner);
  const syl = MOTS[mot].syl.map(s => s.filter(g => g[0] !== '_').map(sansAccent).join(''));
  const cible = syl.join('');
  const coupures = new Set([0]); syl.reduce((n, x) => (coupures.add(n + x.length), n + x.length), 0);
  return e.some((_, i) => {
    let suite = '';
    for (let k = i; k < e.length; k++) {
      if (!coupures.has(suite.length)) return false; // « bi jo u » : le son « ou » a été séparé
      suite += e[k];
      if (suite === cible) return true;
      if (!cible.startsWith(suite)) return false;
    }
    return false;
  });
}
// Renvoie 'bon', 'autre' (autre chose entendu), 'rien' ou 'panne'.
function reconnaitre(mot, surTexte = () => {}) {
  return new Promise(res => {
    let r, entendu = [], erreur = '', fini = false;
    const finir = () => {
      if (fini) return;
      fini = true; clearTimeout(limite); reconnaitre.arret = null;
      try { r.abort(); } catch { /* déjà arrêtée */ }
      surTexte(entendu[0] || '', erreur);
      if (entendu.some(t => memeMot(t, mot))) res('bon');
      else if (entendu.length) res('autre');
      else res(['', 'no-speech', 'aborted'].includes(erreur) ? 'rien' : 'panne');
    };
    let limite;
    const armer = ms => {
      clearTimeout(limite);
      limite = setTimeout(() => { try { r.stop(); } catch { /* déjà arrêtée */ } limite = setTimeout(finir, 2000); }, ms); // iOS oublie parfois « end »
    };
    armer(20000); // laisse le temps d'accepter le micro la première fois
    try {
      r = new Reco();
      r.lang = 'fr-FR'; r.interimResults = true; r.maxAlternatives = 5;
      r.onresult = e => {
        const d = e.results[e.results.length - 1];
        entendu = Array.from(d, a => a.transcript.trim()).filter(Boolean);
        if (d.isFinal) finir();
      };
      r.onstart = () => armer(7000);
      r.onerror = e => { erreur = e.error; };
      r.onend = finir;
      reconnaitre.arret = finir;
      r.start();
    } catch { erreur = 'demarrage'; finir(); }
  });
}

/* ---------- Écrans ---------- */
let partie = 0; // change dès qu'on quitte un jeu : l'ancien s'arrête tout seul
class Quitte extends Error {}

const PLACES = [[118, 184], [168, 136], [218, 88], [218, 146], [268, 136], [318, 184]];
const sapin = (x, y, t) => `<path d="M${x} ${y}l${-14 * t} ${26 * t}h${7 * t}l${-11 * t} ${20 * t}h${36 * t}l${-11 * t} ${-20 * t}h${7 * t}Z" fill="#3b6f7d"/><path d="M${x} ${y}l${-8 * t} ${15 * t}q${8 * t} ${-5 * t} ${16 * t} 0Z" fill="#fffdf8"/>`;
const drapeau = (x, y) => `<path d="M${x} ${y}v-16" stroke="var(--encre)" stroke-width="2"/><path d="M${x} ${y - 16}l15 5-15 5Z" fill="var(--lumiere)"/>`;
const creneaux = (x, y, n) => Array.from({ length: n }, (_, i) => `M${x + i * 12} ${y}h7v-8h-7z`).join('');
function chateau() {
  const e = lecon().etapes, on = i => etat.faits[e[i].id] ? 'allumee' : '';
  return `<svg class="chateau l-${lecon().son}" viewBox="0 0 436 300" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Le château du son ${lecon().son}">
    <path class="lune ${on(7)}" d="M58 14a25 25 0 1 0 24 34 21 21 0 0 1-24-34Z"/>
    <path d="M-900 252H-10q90-66 200-20t256-20h900v90H-900Z" fill="#e6def5"/>
    ${sapin(46, 190, 1.1)}${sapin(74, 214, .8)}${sapin(398, 184, 1.1)}${sapin(372, 214, .8)}
    ${drapeau(218, 8)}${drapeau(118, 112)}${drapeau(318, 112)}
    <path d="M94 166h50v104H94zM292 166h50v104h-50z" fill="var(--mur1)"/>
    <path d="M144 118h48v152h-48zM244 118h48v152h-48z" fill="var(--mur2)"/>
    <path d="M190 70h56v200h-56z" fill="var(--mur3)"/>
    <path d="${creneaux(97, 214, 4)}${creneaux(295, 214, 4)}" fill="var(--mur2)"/>
    <path d="m84 168 34-58 34 58ZM284 168l34-58 34 58Z" fill="var(--toit1)"/>
    <path d="m134 120 34-62 34 62ZM234 120l34-62 34 62Z" fill="var(--toit2)"/>
    <path d="m178 72 40-66 40 66Z" fill="var(--toit1)"/>
    <path d="m118 110-9 16q9 6 18 0ZM318 110l-9 16q9 6 18 0ZM168 58l-9 17q9 6 18 0ZM268 58l-9 17q9 6 18 0ZM218 6l-11 18q11 7 22 0Z" fill="#fffdf8"/>
    <path d="M198 270v-34a20 20 0 0 1 40 0v34Z" fill="var(--mur1)"/>
    <path class="porte ${on(6)}" d="M202 270v-32a16 16 0 0 1 32 0v32Z"/>
    ${PLACES.map(([x, y], i) => `<path class="fenetre ${on(i)}" d="M${x - 11} ${y + 30}v-20a11 11 0 0 1 22 0v20Z"/>`).join('')}
    <path d="M-900 302v-16H20q198-44 396 0h920v16Z" fill="#fffdf8"/></svg>`;
}

function accueil() {
  partie++; taire(); fermerMicro(); reconnaitre.arret?.();
  const l = lecon(), suivante = l.etapes.find(e => !etat.faits[e.id]);
  app.innerHTML = `<div class="accueil">
    <div class="neige" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--t:${8 + (i * 7) % 9}s;--r:${-(i * 13) % 17}s;--g:${5 + (i * 5) % 7}px"></i>`).join('')}</div>
    <div class="haut"><h1>Le château des sons</h1><button class="discret" id="parents">Parents</button></div>
    <div class="scene">${chateau()}<button class="heroine" aria-label="Écouter la princesse">${PRINCESSE}</button>
      <div class="royaumes">${LECONS.map((x, i) => `<button class="royaume ${x === l ? 'ici' : ''}" data-l="${i}" aria-label="Château du son ${x.son}" ${x === l ? 'aria-current="true"' : ''}>${x.son}${x.etapes.every(e => etat.faits[e.id]) ? '<i>★</i>' : ''}</button>`).join('')}
        <button class="royaume malle" id="malle" aria-label="Habiller la princesse">${ICONES.robe}</button></div></div>
    <nav class="etapes">${l.etapes.map((e, i) => `<button class="etape ${e === suivante ? 'suivante' : ''} ${etat.faits[e.id] ? 'faite' : ''}" data-i="${i}"><b>${e.signe}</b><span>${e.titre}</span></button>`).join('')}</nav>
  </div>`;
  app.querySelector('.heroine').onclick = () => dire(PHRASES.bonjour, .95);
  app.querySelector('#parents').onclick = garde;
  app.querySelector('#malle').onclick = malle;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { etat.lecon = +b.dataset.l; garder(); accueil(); dire(lecon().son, .7); });
  app.querySelectorAll('.etape').forEach(b => b.onclick = () => jouer(l.etapes[b.dataset.i]));
}

/* La malle : l'enfant habille la princesse avec les cadeaux gagnés. */
const NOMS = { robe: 'Robe', cheveux: 'Cheveux', gemme: 'Bijou', plus: 'Magie' };
const DESSINS = { baguette: '★', boucles: '◆', flocon: '❄︎' };
function malle(parler = true) {
  partie++;
  const n = nbCadeaux(), t = { ...DEPART, ...etat.tenue };
  const tous = [...Object.entries(DEPART).map(c => ({ c, ouvert: true })), ...CADEAUX.map((c, i) => ({ c, ouvert: i < n }))];
  app.innerHTML = `<div class="malle-ecran"><svg class="heroine" viewBox="0 0 200 240" aria-hidden="true"><use href="#princesse"/></svg>
    <div class="tiroirs">${Object.keys(NOMS).map(type => `<div class="tiroir"><span>${NOMS[type]}</span><div>${tous.filter(x => x.c[0] === type).map(({ c, ouvert }) => {
      const mis = type === 'plus' ? (t.plus || []).includes(c[1]) : t[type] === c[1];
      return `<button data-c="${c.join('|')}" class="${mis ? 'mis' : ''}" ${ouvert ? '' : 'disabled'} aria-pressed="${mis}" aria-label="${NOMS[type]}${ouvert ? '' : ', à gagner'}" style="${type === 'plus' || !ouvert ? '' : 'background:' + c[1]}">${!ouvert ? ICONES.cadenas : type === 'plus' ? DESSINS[c[1]] : ''}</button>`;
    }).join('')}</div></div>`).join('')}<button class="gros">Voir le château</button></div></div>`;
  app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { mettre(b.dataset.c.split('|')); carillon([880]); malle(false); });
  app.querySelector('.gros').onclick = accueil;
  if (parler === true || parler instanceof Event) dire(PHRASES.malle, .95);
}

async function jouer(etape) {
  const moi = ++partie;
  app.innerHTML = `<div class="partie">
    <div class="haut"><button class="sortie" aria-label="Quitter (rester appuyé)">${ICONES.maison}</button><div class="points"></div></div>
    <div class="plateau"></div>
    <div class="pied"><svg class="guide" aria-hidden="true"><use href="#princesse"/></svg><p class="parole" aria-live="polite"></p><div class="actions"></div></div>
  </div>`;
  const $ = s => app.querySelector(s);

  // Il faut rester appuyé pour sortir : un doigt qui traîne ne quitte pas le jeu.
  const sortie = $('.sortie'); let tenue;
  const lacher = () => { clearTimeout(tenue); sortie.classList.remove('tenu'); };
  sortie.onpointerdown = () => { sortie.classList.add('tenu'); tenue = setTimeout(accueil, 900); };
  sortie.onpointerup = sortie.onpointerleave = sortie.onpointercancel = lacher;
  sortie.onclick = e => { if (e.detail === 0) accueil(); }; // clavier et lecteurs d'écran

  const vivant = v => { if (moi !== partie) throw new Quitte(); return v; };
  const j = {
    plateau: $('.plateau'), actions: $('.actions'),
    dire: async (t, v) => { vivant(); await dire(t, v); vivant(); },
    pause: async ms => { await pause(ms); vivant(); },
    consigne: async (cle) => { $('.parole').textContent = PHRASES[cle]; await j.dire(PHRASES[cle], .95); },
    attendre: async p => vivant(await p),
    points: (n, total) => { $('.points').innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'fait' : ''}"></i>`).join(''); },
    montrer: t => { $('.parole').textContent = t; },
    vivant,
  };
  try {
    const verifie = await JEUX[etape.jeu](j, etape);
    vivant();
    const avant = nbCadeaux();
    etat.faits[etape.id] = (etat.faits[etape.id] || 0) + 1; garder();
    recompense(verifie !== false, nbCadeaux() > avant ? CADEAUX[avant] : null);
  } catch (e) { if (!(e instanceof Quitte)) { console.error(e); accueil(); } }
}

// verifie : faux si le jeu n'a pas pu contrôler les réponses, il ne félicite alors pas la lecture
async function recompense(verifie, cadeau) {
  const moi = ++partie; fermerMicro(); carillon([523, 659, 784, 1047]);
  if (cadeau && !(cadeau[0] === 'plus' && etat.tenue.plus?.includes(cadeau[1]))) mettre(cadeau);
  app.innerHTML = `<div class="recompense"><svg class="heroine" viewBox="0 0 200 240"><use href="#princesse"/></svg><h2>${verifie ? 'Bravo !' : 'Terminé !'}</h2>
    ${cadeau ? `<p>Nouveau cadeau : ${NOMS[cadeau[0]].toLowerCase()} !</p>` : ''}<div><button class="gros">Voir le château</button> ${cadeau ? '<button class="gros clair">Habiller</button>' : ''}</div></div>`;
  app.querySelector('.gros').onclick = accueil;
  if (cadeau) app.querySelector('.clair').onclick = malle;
  etincelles(36, 'confetti');
  await dire(verifie ? PHRASES.fini : PHRASES.termine, .95);
  if (cadeau && moi === partie) dire(PHRASES.cadeau, .95);
}

/* ---------- Les jeux ---------- */
const lisible = g => g.replace('_', '');
const sylTexte = s => s.map(lisible).join('');
function dessinerSyllabes(mot, aide) {
  return MOTS[mot].syl.map(s => `<span class="syl">${s.map(g => {
    const c = g[0] === '_' ? 'muet' : g.length > 1 ? 'double ' + (g === lecon().son ? 'etudie' : '') : '';
    return `<span class="son ${c} ${aide}">${lisible(g)}</span>`;
  }).join('')}</span>`).join('');
}
function dessinerMot(mot, aide) {
  return `<div class="mot aide-${aide}" style="--n:${Math.max(4, mot.length)}" aria-label="${mot}">${dessinerSyllabes(mot, aide)}</div>`;
}
function bouton(parent, html, classe, nom) {
  const b = document.createElement('button'); b.innerHTML = html; b.className = classe;
  if (nom) b.setAttribute('aria-label', nom);
  parent.append(b); return b;
}
const clic = b => new Promise(r => { b.onclick = r; });

// Fait lire un mot : syllabe par syllabe, puis en entier. Partagé par le karaoké et l'histoire magique.
// zone : où dessiner le mot ; montrer(mot) : ce qui apparaît une fois le mot lu.
function creerLecteur(j, zone, montrer) {
  let reconnait = etat.reconnaissance && !!Reco, aMicro = false, premier = true, tour = 0;
  zone.innerHTML = `<div class="zone"></div><div class="ecoute">${ICONES.micro}</div>`;
  const oreille = zone.querySelector('.ecoute');
  const lu = bouton(j.actions, "J'ai lu", 'gros');
  lu.style.visibility = 'hidden';
  const dessiner = (mot, aide) => {
    zone.querySelector('.zone').innerHTML = dessinerMot(mot, aide);
    return [...zone.querySelectorAll('.syl')];
  };

  // L'enfant lit : on avance quand il a parlé, ou quand il touche « J'ai lu ».
  const aToi = async () => {
    j.montrer(PHRASES.aToi);
    lu.style.visibility = 'visible';
    const attentes = [clic(lu)];
    let v;
    if (aMicro) {
      oreille.classList.add('la');
      v = attendreVoix(n => { if (!oreille.isConnected) v.stop(); oreille.style.setProperty('--niveau', n); });
      attentes.push(v.promesse);
    }
    await Promise.race(attentes);
    v?.stop(); oreille.classList.remove('la'); lu.style.visibility = 'hidden'; j.vivant();
  };

  // Avec reconnaissance : après « À toi ! », le jeu écoute tout seul, sans rien à toucher.
  const verifier = async mot => {
    let r, erreur;
    for (let essai = 0; essai < 2; essai++) {
      taire(); fermerMicro(); // iOS n'accepte qu'une écoute à la fois
      j.montrer(PHRASES.aToi);
      if (reconnaitre.surToucher) { // l'appareil refuse l'écoute automatique : un bouton la lance
        const b = bouton(j.actions, ICONES.micro, 'gros rond', 'Parler');
        await j.attendre(clic(b)); b.remove();
      } else await j.pause(150);
      oreille.classList.add('la', 'mot-entier');
      r = await j.attendre(reconnaitre(mot, (_, e) => { erreur = e; }));
      oreille.classList.remove('la', 'mot-entier'); reveillerSon();
      if (r === 'panne' && erreur === 'not-allowed' && !reconnaitre.surToucher) { reconnaitre.surToucher = true; essai--; continue; }
      if (r !== 'rien') break;
      if (essai === 0) await j.consigne('aToi'); // silence : on lui laisse une seconde chance
    }
    return r;
  };

  // Renvoie 'bon' (reconnu), 'revoir' (pas reconnu) ou 'neutre' (rien n'a été vérifié).
  return async (mot, aide) => {
    let syl = dessiner(mot, aide);
    aMicro = await j.attendre(ouvrirMicro());
    if (premier && syl.length > 1) { premier = false; syl.forEach(s => s.classList.add('attente')); await j.consigne('karaoke'); }
    if (syl.length > 1) for (const [i, s] of syl.entries()) {
      syl.forEach((x, k) => { x.classList.toggle('attente', k > i); x.classList.toggle('active', k === i); });
      await aToi();
      await j.dire(sylTexte(MOTS[mot].syl[i]), .7); // le modèle, pour se comparer
    }

    if (reconnait) {
      syl.forEach(x => x.classList.remove('attente', 'active'));
      await j.consigne(syl.length > 1 && tour++ === 0 ? 'lireMot' : 'aToi');
      let r = await verifier(mot);
      if (r === 'autre' || r === 'rien') {
        await j.consigne('ensemble');
        syl = dessiner(mot, 'bloc');
        for (const [i, s] of syl.entries()) {
          syl.forEach((x, k) => x.classList.toggle('active', k === i));
          await j.dire(sylTexte(MOTS[mot].syl[i]), .7);
        }
        syl.forEach(x => x.classList.remove('active'));
        await j.consigne('relis');
        r = await verifier(mot);
      }
      if (r === 'bon') {
        acquis(mot); carillon(); etincelles(); await montrer(mot); await j.consigne('bienLu');
        return 'bon';
      }
      if (r !== 'panne') {
        rate(mot); await j.consigne('compare'); await j.dire(mot, .75); await montrer(mot);
        return 'revoir';
      }
      // Reconnaissance indisponible (refus, hors ligne…) : on continue sans juger.
      reconnait = false;
      aMicro = await j.attendre(ouvrirMicro());
      syl = dessiner(mot, aide);
    }

    syl.forEach(x => { x.classList.remove('attente'); x.classList.add('active'); });
    await aToi();
    // Rien n'a été vérifié : on donne le modèle, sans féliciter.
    if (tour++ % 2 === 0) await j.consigne('compare');
    await j.dire(mot, .75);
    await montrer(mot);
    return 'neutre';
  };
}
async function bruit(mot) { if (SONS['bruit:' + mot]) await dire('bruit:' + mot); else carillon([523, 784, 1047]); }

const JEUX = {
  async karaoke(j, { mots }) {
    j.points(0, mots.length);
    j.plateau.innerHTML = '<p class="image"></p><div class="lecture"></div>';
    const image = j.plateau.querySelector('.image');
    const lire = creerLecteur(j, j.plateau.querySelector('.lecture'), mot => {
      if (MOTS[mot].img) { image.textContent = MOTS[mot].img; image.classList.add('la'); }
    });
    const file = mots.map(([mot, aide]) => ({ mot, aide, repris: false }));
    let fait = 0, reconnus = 0;
    while (file.length) {
      const q = file.shift();
      image.textContent = ''; image.classList.remove('la');
      const r = await lire(q.mot, q.aide);
      if (r === 'bon') reconnus++;
      if (r === 'revoir' && !q.repris) file.push({ mot: q.mot, aide: 'bloc', repris: true }); else fait++;
      j.points(fait, fait + file.length);
      await j.pause(1000);
    }
    return reconnus === mots.length; // « Bravo » final seulement si tout a été reconnu
  },

  // L'histoire magique : le décor est vide, chaque mot lu y fait apparaître quelque chose.
  async conte(j, { decor, debut, pas, fin }) {
    j.points(0, pas.length);
    j.plateau.classList.add('conte');
    j.plateau.innerHTML = `<div class="decor ${decor}"><div class="astres" aria-hidden="true">${'<i></i>'.repeat(12)}</div><div class="sol"></div></div><div class="lecture"></div>`;
    const scene = j.plateau.querySelector('.decor'), carte = j.plateau.querySelector('.lecture');
    let ici;
    const lire = creerLecteur(j, carte, async mot => {
      const e = document.createElement('button');
      e.className = 'perso'; e.disabled = true; e.setAttribute('aria-label', mot);
      e.innerHTML = `<span>${MOTS[mot].img}</span>`;
      e.style.cssText = `left:${ici.x}%;bottom:${ici.y}%;--t:${ici.t}`;
      scene.append(e);
      await bruit(mot); j.vivant();
    });
    const raconter = async t => { j.montrer(t); await j.dire(t, .9); };
    carte.classList.add('cachee');
    await raconter(debut);
    let reconnus = 0;
    for (const [n, p] of pas.entries()) {
      ici = p;
      if (p.nuit) scene.classList.add('nuit');
      await raconter(p.dit);
      if (n === 0) await j.consigne('magie');
      carte.classList.remove('cachee');
      if (await lire(p.mot, p.aide || 'couleur') === 'bon') reconnus++;
      carte.classList.add('cachee');
      j.points(n + 1, pas.length);
      await j.pause(500);
    }
    j.plateau.classList.add('finale'); // la scène prend toute la place
    await raconter(fin);
    scene.querySelectorAll('.perso').forEach(e => {
      e.disabled = false;
      e.onclick = () => { e.classList.remove('saute'); void e.offsetWidth; e.classList.add('saute'); bruit(e.getAttribute('aria-label')); };
    });
    j.consigne('toucheAmis').catch(() => {});
    await j.attendre(clic(bouton(j.actions, 'Fin', 'gros')));
    return reconnus === pas.length;
  },

  async fusion(j, { paires }) {
    j.points(0, paires.length);
    for (const [n, [a, b, tout]] of paires.entries()) {
      const c = x => `<button class="copain ${x.length > 1 ? 'double' : ''}" data-son="${x}">${x}</button>`;
      j.plateau.innerHTML = `<div class="duo">${c(a)}${c(b)}</div>`;
      const [g, d] = j.plateau.querySelectorAll('.copain');
      const reunis = new Promise(res => [g, d].forEach(el => {
        const autre = el === g ? d : g;
        let depart = null;
        el.onpointerdown = e => { el.setPointerCapture(e.pointerId); depart = [e.clientX, e.clientY]; el.classList.add('tire'); };
        el.onpointermove = e => {
          if (!depart) return;
          el.style.transform = `translate(${e.clientX - depart[0]}px,${e.clientY - depart[1]}px)`;
          const p = el.getBoundingClientRect(), q = autre.getBoundingClientRect();
          if (Math.hypot(p.x - q.x, p.y - q.y) < p.width * .95) { depart = null; res(); }
        };
        el.onpointerup = el.onpointercancel = e => {
          if (!depart) return;
          const bouge = Math.hypot(e.clientX - depart[0], e.clientY - depart[1]);
          depart = null; el.style.transform = ''; el.classList.remove('tire');
          // Une consonne seule n'est dite que si le parent l'a enregistrée : sinon on entendrait « ème ».
          const s = el.dataset.son;
          if (bouge < 12 && (/^[aeiou]/.test(s) || voix.has(s) || SONS[s])) dire(s, .8);
        };
        el.onclick = e => { if (e.detail === 0) res(); };
      }));
      if (n === 0) j.consigne('fusion').catch(() => {});
      await j.attendre(reunis);
      carillon(); etincelles();
      const son = lecon().son;
      j.plateau.innerHTML = `<div class="reuni">${tout.replace(son, `<em>${son}</em>`)}</div>`;
      if (n === 0) await j.consigne('copains-' + son); else await j.dire(tout, .7);
      j.points(n + 1, paires.length);
      await j.pause(900);
    }
  },

  async chasse(j, { mots }) {
    const son = lecon().son;
    j.points(0, mots.length);
    for (const [n, mot] of mots.entries()) {
      const cases = MOTS[mot].syl.flat().flatMap((g, i) => [...lisible(g)].map((l, k) => ({ l, i, bon: g === son, debut: k === 0 })));
      j.plateau.innerHTML = `<div class="mot" style="--n:${Math.max(4, mot.length)}">${cases.map((c, k) => `<button class="lettre" data-k="${k}">${c.l}</button>`).join('')}</div>`;
      const b = [...j.plateau.querySelectorAll('.lettre')];
      let reste = new Set(cases.filter(c => c.bon).map(c => c.i));
      const trouve = new Promise(res => b.forEach((el, k) => {
        el.onclick = async () => {
          const c = cases[k];
          if (!c.bon) {
            el.classList.remove('non'); void el.offsetWidth; el.classList.add('non');
            rate(mot); j.consigne('aide-' + son).catch(() => {}); return;
          }
          if (!reste.delete(c.i)) return;
          b.forEach((x, m) => { if (cases[m].i === c.i) x.classList.add('trouve', cases[m].debut ? 'debut' : 'fin'); });
          carillon([880]); etincelles(8);
          await dire(son, .7);
          if (!reste.size) res();
        };
      }));
      if (n === 0) j.consigne('chasse-' + son).catch(() => {});
      await j.attendre(trouve);
      await j.dire(mot, .75);
      j.points(n + 1, mots.length);
      await j.pause(700);
    }
  },

  async oreille(j, { series }) {
    const file = series.map(s => ({ s, repris: false }));
    let fait = 0;
    j.points(0, file.length);
    const encore = bouton(j.actions, ICONES.son, 'gros rond', 'Réécouter');
    await j.consigne('oreille');
    while (file.length) {
      const q = file.shift(), cible = q.s[0];
      encore.onclick = () => dire(cible, .7);
      const juste = await choisir(j, melange(q.s), x => x === cible, x => x, async (faux) => {
        rate(cible); await j.dire(faux, .7); await j.consigne('encore'); await j.dire(cible, .7);
      }, () => j.dire(cible, .7));
      await j.dire(cible, .7);
      if (!juste && !q.repris) file.push({ s: q.s, repris: true }); else fait++;
      j.points(fait, fait + file.length);
      await j.pause(500);
    }
  },

  async images(j, { mots }) {
    // Les mots ratés récemment passent en premier.
    const choisis = melange(mots).sort((a, b) => (etat.rates[b] || 0) - (etat.rates[a] || 0)).slice(0, 5);
    const file = choisis.map(m => ({ m, repris: false }));
    let fait = 0;
    j.points(0, file.length);
    let premiere = true;
    while (file.length) {
      const q = file.shift();
      const autres = melange(Object.keys(MOTS).filter(m => MOTS[m].img && m !== q.m)).slice(0, 2);
      const juste = await choisir(j, melange([q.m, ...autres]), m => m === q.m, m => MOTS[m].img, async () => {
        rate(q.m);
        j.plateau.querySelector('.zone').innerHTML = dessinerMot(q.m, 'bloc');
        await j.consigne('aide');
      }, async () => { if (premiere) { premiere = false; await j.consigne('images'); } }, dessinerMot(q.m, 'aucune'));
      if (juste) acquis(q.m);
      await j.dire(q.m, .75);
      if (!juste && !q.repris) file.push({ m: q.m, repris: true }); else fait++;
      j.points(fait, fait + file.length);
      await j.pause(600);
    }
  },

  // Lire une phrase et la comprendre. Toucher un mot le fait entendre.
  async phrases(j, { phrases }) {
    j.points(0, phrases.length);
    for (const [n, [phrase, ...images]] of phrases.entries()) {
      const dessin = aide => `<div class="phrase">${phrase.split(' ').map(m => {
        const mot = m.toLowerCase().replace('.', ''), point = m.endsWith('.') ? '.' : '';
        const html = MOTS[mot] ? dessinerSyllabes(mot, aide) : mot;
        return `<button data-m="${mot}">${m[0] !== m[0].toLowerCase() ? html.replace(/(^|>)([a-zé])/, (_, a, l) => a + l.toUpperCase()) : html}${point}</button>`;
      }).join('')}</div>`;
      const ecouter = () => j.plateau.querySelectorAll('.phrase button').forEach(b => { b.onclick = () => dire(b.dataset.m, .75); });
      await choisir(j, melange(images), x => x === images[0], x => x, async () => {
        rate(phrase);
        j.plateau.querySelector('.zone').innerHTML = dessin('couleur'); ecouter();
        await j.consigne('toucheMot');
      }, async () => { ecouter(); await j.consigne(n === 0 ? 'phrases' : 'aToi'); }, dessin('aucune'));
      await j.dire(phrase, .8);
      j.points(n + 1, phrases.length);
      await j.pause(800);
    }
  },
};

// Trois réponses ; renvoie true si la première touchée est la bonne.
async function choisir(j, options, bon, afficher, siFaux, avant, entete = '') {
  j.plateau.innerHTML = `<div class="zone">${entete}</div><div class="choix">${options.map((o, i) => `<button data-i="${i}">${afficher(o)}</button>`).join('')}</div>`;
  const b = [...j.plateau.querySelectorAll('.choix button')];
  let premier = true, occupe = false;
  const fini = new Promise(res => b.forEach((el, i) => {
    el.onclick = async () => {
      if (occupe) return;
      occupe = true;
      if (bon(options[i])) { el.classList.add('bon'); carillon(); etincelles(); return res(); }
      premier = false; el.classList.add('non', 'passe'); el.disabled = true;
      try { await siFaux(options[i]); } catch { return; } // partie quittée
      occupe = false;
    };
  }));
  avant().catch(() => {});
  await j.attendre(fini);
  return premier;
}

/* ---------- Espace parents ---------- */
function garde() {
  taire();
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  app.innerHTML = `<form class="garde"><h2>Réservé aux parents</h2><label for="rep">Combien font ${a} × ${b} ?</label>
    <input id="rep" inputmode="numeric" autocomplete="off"><div><button class="gros">Entrer</button> <button type="button" class="discret">Retour</button></div></form>`;
  app.querySelector('form').onsubmit = e => { e.preventDefault(); if (+app.querySelector('#rep').value === a * b) parents(); else garde(); };
  app.querySelector('.discret').onclick = accueil;
}

function aEnregistrer(l) {
  const s = new Set();
  for (const e of l.etapes) {
    e.paires?.forEach(p => p.forEach(x => s.add(x)));
    e.series?.forEach(p => p.forEach(x => s.add(x)));
    e.phrases?.forEach(([p]) => p.toLowerCase().replace('.', '').split(' ').forEach(m => s.add(m)));
    e.pas?.forEach(p => { s.add(p.mot); MOTS[p.mot].syl.forEach(x => s.add(sylTexte(x))); });
    e.mots?.forEach(m => {
      const mot = Array.isArray(m) ? m[0] : m; s.add(mot);
      if (e.jeu === 'karaoke') MOTS[mot].syl.forEach(x => s.add(sylTexte(x)));
    });
  }
  return [...s].sort((a, b) => a.length - b.length || a.localeCompare(b));
}

async function parents() {
  await voixPretes;
  const installe = navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  const rates = Object.entries(etat.rates).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const faits = LECONS.map(l => `${l.son} : ${l.etapes.filter(e => etat.faits[e.id]).length} sur ${l.etapes.length}`).join(' · ');
  app.innerHTML = `<div class="parents"><div class="haut"><h1>Espace parents</h1><button class="discret" id="retour">Retour au jeu</button></div>
    ${installe ? '' : `<section><h2>Jouer en plein écran</h2><p>Une fois installé, le jeu s'ouvre sans barre d'adresse ni liens.</p>
      <ol><li>iPad ou iPhone, dans Safari : touche Partager, puis « Sur l'écran d'accueil ». Android, dans Chrome : menu ⋮, puis « Ajouter à l'écran d'accueil ».</li>
      <li>Lance ensuite le jeu avec sa nouvelle icône.</li></ol></section>`}
    <section><h2>Rester dans le jeu</h2><p>Sur iPad, active l'Accès guidé (Réglages, Accessibilité), puis appuie trois fois sur le bouton supérieur ou principal dans le jeu. Sur Android, utilise l'épinglage d'écran.</p></section>
    <section><h2>Progrès</h2><p>Étapes réussies : ${faits}</p>
      <p>${rates.length ? 'À revoir ensemble : ' + rates.map(([m, n]) => `<b>${m}</b> (${n})`).join(', ') + '.' : ''}</p>
      <button class="petit" id="effacer">Effacer les progrès</button></section>
    <section><h2>Micro</h2><label><input type="checkbox" id="micro" ${etat.micro ? 'checked' : ''}> Avancer quand l'enfant parle (karaoké)</label>
      <p>Le jeu entend qu'elle a parlé, mais ne vérifie pas si c'est juste. Sa voix n'est ni enregistrée ni envoyée.</p></section>
    <section><h2>Vérifier les mots lus</h2>${Reco ? `<label><input type="checkbox" id="reco" ${etat.reconnaissance ? 'checked' : ''}> Utiliser la reconnaissance vocale de l'appareil</label>
      <p>Le jeu écoute le mot entier et ne félicite que s'il le reconnaît. Attention : l'appareil peut envoyer sa voix à Apple ou à Google pour la reconnaître, et il corrige parfois tout seul un mot mal lu. Reste ton propre juge.</p>
      <p><button class="petit" id="essai">Essayer : dis « bijou »</button> <span id="resultat" aria-live="polite"></span></p>` : '<p>Cet appareil ou ce navigateur ne propose pas de reconnaissance vocale.</p>'}</section>
    <section><h2>Ta voix dans le jeu</h2><p>Enregistre les sons toi-même : ils remplacent la voix du jeu. Pour les consonnes, tiens le son (« mmm », pas « ème »). Tout reste sur cet appareil.</p>
      ${LECONS.map(l => `<details><summary>Château « ${l.son} »</summary>${aEnregistrer(l).map(s => `<div class="ligne" data-s="${s}"><b>${s}</b><button class="petit ecouter">Écouter</button><button class="petit prendre">${voix.has(s) ? 'Refaire' : 'Enregistrer'}</button><button class="petit oter" ${voix.has(s) ? '' : 'hidden'}>Ôter</button></div>`).join('')}</details>`).join('')}</section></div>`;
  const $ = s => app.querySelector(s);
  $('#retour').onclick = () => { enregistreur?.stop(); reconnaitre.arret?.(); accueil(); };
  $('#micro').onchange = e => { etat.micro = e.target.checked; garder(); };
  if (Reco) {
    $('#reco').onchange = e => { etat.reconnaissance = e.target.checked; garder(); };
    $('#essai').onclick = async () => {
      const z = $('#resultat'); z.textContent = 'J’écoute…';
      let texte = '', err = '';
      const r = await reconnaitre('bijou', (t, e) => { texte = t; err = e; });
      z.textContent = { bon: `Reconnu : « ${texte} ».`, autre: `Entendu : « ${texte} ». Ce n'est pas « bijou ».`, rien: "Je n'ai rien entendu.",
        panne: `Indisponible ici (${err}). Vérifie que Siri ou la dictée est activé et que tu as Internet.` }[r];
    };
  }
  $('#effacer').onclick = e => {
    if (e.target.dataset.sur) { etat.faits = {}; etat.rates = {}; etat.tenue = {}; habiller(); garder(); parents(); }
    else { e.target.dataset.sur = 1; e.target.textContent = 'Toucher encore pour confirmer'; }
  };
  app.querySelectorAll('.ligne').forEach(l => {
    const s = l.dataset.s, p = l.querySelector('.prendre'), o = l.querySelector('.oter');
    l.querySelector('.ecouter').onclick = () => dire(s, .7);
    p.onclick = () => enregistrer(s, p, o);
    o.onclick = async () => { await rangerVoix(s, null); o.hidden = true; p.textContent = 'Enregistrer'; };
  });
}

let enregistreur = null;
async function enregistrer(cle, b, oter) {
  if (enregistreur) { if (b.classList.contains('enregistre')) enregistreur.stop(); return; }
  let flux;
  try {
    flux = await navigator.mediaDevices.getUserMedia({ audio: true });
    const bouts = [], r = enregistreur = new MediaRecorder(flux);
    r.ondataavailable = e => bouts.push(e.data);
    r.onstop = async () => {
      flux.getTracks().forEach(t => t.stop()); enregistreur = null;
      b.classList.remove('enregistre'); b.textContent = 'Refaire'; oter.hidden = false;
      await rangerVoix(cle, new Blob(bouts, { type: r.mimeType }));
      if (b.isConnected) dire(cle);
    };
    r.start(); b.classList.add('enregistre'); b.textContent = 'Arrêter';
    setTimeout(() => { if (enregistreur === r) r.stop(); }, 6000);
  } catch { flux?.getTracks().forEach(t => t.stop()); enregistreur = null; b.textContent = 'Micro refusé'; }
}

document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault()); // pas de zoom à deux doigts sur iOS
document.addEventListener('visibilitychange', () => { if (document.hidden) { taire(); if (micro.flux) accueil(); } });
if ('serviceWorker' in navigator) {
  // Nouvelle version installée : on recharge, mais jamais au milieu d'une partie.
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (app.querySelector('.accueil')) location.reload(); });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
navigator.storage?.persist?.();
habiller();
accueil();
