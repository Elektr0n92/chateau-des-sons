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
const visage = document.getElementById('princesse').innerHTML;
const PRINCESSE = '<svg aria-hidden="true"><use href="#princesse"/></svg>';

/* ---------- Journal : ce que faisait le jeu avant d'être fermé de force. Reste sur l'appareil. ---------- */
const VERSION = 37; // le même numéro que dans sw.js
function noter(quoi) {
  try { const j = JSON.parse(localStorage.journal || '[]'); j.push(new Date().toTimeString().slice(0, 8) + ' ' + quoi); localStorage.journal = JSON.stringify(j.slice(-14)); } catch { /* stockage indisponible */ }
}

// Les derniers mots écoutés, montrés aux parents : dit pourquoi un mot bien lu a été refusé. Du texte seulement, jamais la voix.
const VERDICTS = { bon: 'accepté', autre: 'refusé', doute: 'à redire', rien: 'rien entendu', panne: 'panne' };
const ecoutes = () => { try { return JSON.parse(localStorage.ecoutes || '[]'); } catch { return []; } };
function retenir(mot, verdict, entendus) {
  const quoi = entendus.map(e => `${e.mot === '[unk]' ? '?' : e.mot} ${Math.round(e.sur * 100)} %`).join(', ');
  try { localStorage.ecoutes = JSON.stringify([...ecoutes(), [mot, VERDICTS[verdict], quoi]].slice(-12)); } catch { /* stockage indisponible */ }
}

/* ---------- Mémoire (sur l'appareil uniquement) ---------- */
const etat = Object.assign({ faits: {}, rates: {}, micro: true, ecoute: true, lecon: 0, tenue: {}, niveau: 1, neuf: [], toutOuvert: false, muettes: true }, lireEtat());
function lireEtat() { try { return JSON.parse(localStorage.getItem('chateau')) || {}; } catch { return {}; } }
// La carte a grandi par le début : le ciel des lettres, puis la vallée, avant « ou ».
if (etat.carte !== 2) { const vu = Object.keys(etat.faits).length; if (vu) etat.lecon++; etat.lieu = vu ? 'royaumes' : 'ciel'; etat.carte = 2; }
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
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); }
  catch { return; }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
document.addEventListener('pointerdown', reveillerSon);

function voixFr() {
  const v = speechSynthesis.getVoices().filter(x => /^fr/i.test(x.lang));
  return v.find(x => x.localService && /fr.FR/i.test(x.lang)) || v.find(x => x.localService) || v[0];
}
// Lecteur multimédia réutilisé : la première lecture est lancée dans le geste
// d'ouverture, y compris si le contexte Web Audio reste suspendu sur mobile.
const lecteurVoix = new Audio();
let arreterMedia;
function media(texte) {
  const blob = voix.get(texte);
  const url = blob ? URL.createObjectURL(blob) : 'sons/' + SONS[texte];
  return new Promise((ok, erreur) => {
    let fini = false;
    const fin = succes => {
      if (fini) return;
      fini = true;
      clearTimeout(limite);
      lecteurVoix.onended = lecteurVoix.onerror = lecteurVoix.onplaying = null;
      lecteurVoix.pause();
      arreterMedia = null;
      if (blob) URL.revokeObjectURL(url);
      if (succes) ok(); else erreur(new Error('Lecture audio indisponible'));
    };
    let limite = setTimeout(() => fin(false), 6000);
    arreterMedia = () => fin(true);
    lecteurVoix.onended = () => fin(true);
    lecteurVoix.onerror = () => fin(false);
    lecteurVoix.onplaying = () => {
      clearTimeout(limite);
      limite = setTimeout(() => fin(false), 3000 + 1000 * (lecteurVoix.duration || 20));
    };
    lecteurVoix.src = url;
    lecteurVoix.play().catch(() => fin(false));
  });
}
function taire() { arreterMedia?.(); if (window.speechSynthesis) speechSynthesis.cancel(); if (taire.source) { try { taire.source.stop(); } catch { /* déjà fini */ } taire.source = null; } }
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
  micro.sourd = true; document.body.classList.toggle('bruitage',String(texte).startsWith('bruit:')); document.body.classList.add('parle');
  try {
    const disponible = voix.has(texte) || SONS[texte];
    if (disponible && (app.querySelector('.conte, .bibliotheque') || ctx?.state !== 'running')) {
      try { await media(texte); return; } catch { /* Deuxième voie : Web Audio. */ }
      if (tour !== taire.tour) return;
    }
    const son = voix.get(texte) || (SONS[texte] && await (await fetch('sons/' + SONS[texte])).blob());
    if (tour !== taire.tour) return;
    if (son && ctx?.state === 'running') {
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
    o.frequency.value = f;
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(micro.sourd ? .018 : .055, t + .014);
    g.gain.exponentialRampToValueAtTime(.0001,t + .38);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .5);
  });
}

/* ---------- Micro : détecte seulement qu'une voix a parlé. Rien n'est enregistré ni envoyé. ---------- */
const micro = { flux: null, sourd: false, fond: .008 };
async function ouvrirMicro() {
  if (!(etat.micro || etat.ecoute) || !navigator.mediaDevices?.getUserMedia) return false;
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

/* ---------- Comparer ce qui a été entendu (ecoute.js) au mot affiché ---------- */
// Rapproche les homophones : « bijoux » = « bijou », « mot tôt » = « moto », « carie boue » = « caribou ».
const sonner = m => m.replace(/eau|au/g, 'o').replace(/qu|k/g, 'c').replace(/y/g, 'i').replace(/(.)\1/g, '$1')
  .replace(/(.)[stxpdz]+$/, '$1').replace(/(..)e$/, '$1');
const sansAccent = t => t.toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const sonDe = t => sansAccent(t).split(/[^a-z[\]]+/).filter(Boolean).map(sonner).join('');
// « un ch'val », comme on le dit à l'oral, est écrit « un che val ».
// Ce que le moteur écrit pour une syllabe dite seule, mesuré sur des lectures découpées : { mot: { entendu: [de la syllabe, à la syllabe] } }
const PAREILS = { œuf: { 'un neuf':[0,0] }, ballon: { long: [1, 1] }, voiture: { turent: [1, 2] }, cheval: { cheveux: [0, 0], che: [0, 0] }, lama: { lame: [0, 0] }, étoile: { 'tout voile': [1, 2] }, bijou: { 'je joue': [1, 1] } };
// Plus bref que cela, ce n'est que la première syllabe : « mo » seul était pris pour « moto ».
// Un mot dit vite peut être aussi bref : on le croit si le moteur est sûr de lui.
const DUREE_MIN = { moto: .5, doudou: .5 }, SUR_MIN = .7;
// Suit les syllabes dans ce qui a été entendu, même dites lentement, une par une, ou reprises (« lou… lou », « mo… moto »).
// entendus : [{ mot, sur, duree, lie : enchaîné au mot d'avant, « une moto » }]. Renvoie { fini : tout le mot est lu, debut : c'est juste jusqu'ici, sur : confiance moyenne }.
function suivre(entendus, mot) {
  const syl = MOTS[mot].syl.map(s => s.filter(g => g[0] !== '_').map(sansAccent).join('').replace('k', 'c').replace('ll','l').replace(/eau|au/g,'o')).filter(Boolean), n = syl.length;
  const morceaux = (k, l) => {
    const t = entendus.slice(k, k + l).map(e => e.mot).join(' '), r = [], pareil = PAREILS[mot]?.[t];
    if (pareil) r.push(pareil);
    if (l === 1) for (let i = 0; i < n; i++) for (let j = i; j < n; j++) if ([sonDe(t), sonDe(t).replace(/^([^aeiouy]+)e$/, '$1')].includes(syl.slice(i, j + 1).join('')))
      r.push(!entendus[k].lie && n > 1 && j - i === n - 1 && entendus[k].duree < (DUREE_MIN[mot] || 0) && entendus[k].sur < SUR_MIN ? [0, 0] : [i, j]);
    return r;
  };
  const res = { fini: false, debut: false, sur: 0 };
  const avancer = (k, lue, depart) => {
    if (k === entendus.length) {
      if (lue < n - 1) { res.debut = true; return; }
      const u = entendus.slice(depart); res.fini = true; res.sur = Math.max(res.sur, u.reduce((s, e) => s + e.sur, 0) / u.length);
      return;
    }
    for (const l of [1, 2]) if (k + l <= entendus.length) for (const [i, j] of morceaux(k, l)) if (i <= lue + 1) avancer(k + l, j, depart);
  };
  entendus.forEach((_, k) => avancer(k, -1, k));
  return res;
}

/* ---------- Écrans ---------- */
let partie = 0; // change dès qu'on quitte un jeu : l'ancien s'arrête tout seul
class Quitte extends Error {}

// Comment l'enfant lit un mot, dans « Je lis », le karaoké et les histoires.
const NIVEAUX = [
  ['Syllabe par syllabe', ['une', 'va', 'che', 'une vache'], "Crochets et couleurs. Chaque syllabe, puis le mot entier."],
  ["Tout d'un coup", ['une vache'], "Les couleurs restent, les crochets disparaissent."],
  ['Sans aide', ['une vache'], "Le mot est écrit normalement, sans couleur."],
];
function niveaux() {
  partie++; taire();
  app.innerHTML = `<div class="garde offre niveaux"><h2>Choisir le niveau</h2>${NIVEAUX.map(([nom, morceaux, aide], i) => `<button data-n="${i + 1}" class="${etat.niveau === i + 1 ? 'choisi' : ''}" aria-pressed="${etat.niveau === i + 1}">
    <b>${i + 1}. ${nom}</b><span class="exemple">${morceaux.map(m => `<i>${m}</i>`).join('')}</span><small>${aide}</small></button>`).join('')}
    <button class="discret" id="retour">Retour</button></div>`;
  app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { etat.niveau = +b.dataset.n; garder(); carillon([880]); parents(); });
  app.querySelector('#retour').onclick = parents;
}

/* La malle : l'enfant habille la princesse avec les cadeaux gagnés. */
const NOMS = { robe: 'Robe', cheveux: 'Cheveux', gemme: 'Bijou', plus: 'Magie' };
const DESSINS = { baguette: '★', boucles: '◆', flocon: '❄︎' };
function malle(parler = true) {
  partie++;
  const n = nbCadeaux(), t = { ...DEPART, ...etat.tenue };
  const tous = [...Object.entries(DEPART).map(c => ({ c, ouvert: true })), ...CADEAUX.map((c, i) => ({ c, ouvert: i < n }))];
  app.innerHTML = `<div class="malle-ecran"><svg class="heroine" viewBox="0 0 200 240" aria-hidden="true">${visage}</svg>
    <div class="tiroirs">${Object.keys(NOMS).map(type => `<div class="tiroir"><span>${NOMS[type]}</span><div>${tous.filter(x => x.c[0] === type).map(({ c, ouvert }) => {
      const mis = type === 'plus' ? (t.plus || []).includes(c[1]) : t[type] === c[1];
      return `<button data-c="${c.join('|')}" class="${mis ? 'mis' : ''}" ${ouvert ? '' : 'disabled'} aria-pressed="${mis}" aria-label="${NOMS[type]}${ouvert ? '' : ', à gagner'}" style="${type === 'plus' || !ouvert ? '' : 'background:' + c[1]}">${!ouvert ? ICONES.cadenas : type === 'plus' ? DESSINS[c[1]] : ''}</button>`;
    }).join('')}</div></div>`).join('')}<button class="gros">Mon royaume</button></div></div>`;
  app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { mettre(b.dataset.c.split('|')); carillon([880]); malle(false); });
  app.querySelector('.gros').onclick = accueil;
  if (parler === true || parler instanceof Event) dire(PHRASES.malle, .95);
}

async function jouer(etape, apercu = false) {
  const moi = ++partie; noter('jeu ' + etape.id);
  if (etat.ecoute && [etape.jeu, ...(etape.parts || []).map(p => p[0])].some(x => x === 'karaoke' || x === 'conte')) Ecoute.preparer();
  app.innerHTML = `<div class="partie">
    <div class="haut"><button class="sortie" aria-label="Quitter (rester appuyé)">${ICONES.maison}</button><div class="points"></div></div>
    <div class="plateau"></div>
    <div class="pied"><svg class="guide" viewBox="0 0 200 240" aria-hidden="true">${visage}</svg><div class="bulle"><p class="parole" aria-live="polite"></p><button class="redire" aria-label="Réécouter la princesse">${ICONES.son}</button></div><div class="actions"></div></div>
  </div>`;
  const $ = s => app.querySelector(s);

  // Il faut rester appuyé pour sortir : un doigt qui traîne ne quitte pas le jeu.
  const quitter = etape.escale!=null && !apercu ? ()=>{fermerMicro();Ecoute.arret?.();Escales.menu()} : apercu ? () => location.reload() : accueil;
  const sortie = $('.sortie'); let tenue;
  const lacher = () => { clearTimeout(tenue); sortie.classList.remove('tenu'); };
  sortie.onpointerdown = () => { sortie.classList.add('tenu'); tenue = setTimeout(quitter, 900); };
  sortie.onpointerup = sortie.onpointerleave = sortie.onpointercancel = lacher;
  sortie.onclick = e => { if (e.detail === 0) quitter(); }; // clavier et lecteurs d'écran

  const vivant = v => { if (moi !== partie) throw new Quitte(); return v; };
  let dernier = '';
  const j = {
    apercu,
    plateau: $('.plateau'), actions: $('.actions'),
    dire: async (t, v) => { vivant(); await dire(t, v); vivant(); },
    pause: async ms => { await pause(ms); vivant(); },
    consigne: async (cle) => { j.montrer(PHRASES[cle]); await j.dire(PHRASES[cle], .95); },
    attendre: async p => vivant(await p),
    points: (n, total) => { $('.points').innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'fait' : ''}"></i>`).join(''); },
    montrer: t => { $('.parole').textContent = t; if (t !== PHRASES.aToi) dernier = t; },
    encore: null, // dans une histoire : ce qu'il faut redire, à la place de la dernière consigne
    vivant,
    // Toucher la bulle ou la princesse : elle répète. Jamais par-dessus une autre phrase, ni pendant que le jeu écoute l'enfant.
    redire: async () => {
      if (moi !== partie || document.body.classList.contains('parle') || $('.ecoute.la.mot-entier')) return;
      for (const [i, t] of (j.encore || [dernier]).filter(Boolean).entries()) {
        if (i === 0) $('.parole').textContent = t;
        const dit = dire(t, .85), tour = taire.tour; await dit;
        if (moi !== partie || tour !== taire.tour) return; // le jeu a repris la parole
      }
    },
  };
  $('.bulle').onclick = $('.guide').onclick = j.redire;
  try {
    const verifie = await JEUX[etape.jeu](j, etape);
    vivant();
    if(etape.escale!=null && (!apercu || location.hash==='#escales' || etape.jeu==='passage')){
      if(!apercu && etape.jeu==='conte')Escales.enregistrer(etape.escale,{lu:true});
      return Escales.menu(apercu);
    }
    if(etape.jeu==='passage'||etape.jeu==='tigre')return Passages.menu(apercu);
    if (apercu) { location.replace(location.pathname + location.search + "#histoires"); return location.reload(); }
    if (etape.bonus) return accueil();
    const avant = nbCadeaux();
    const premiere = !etat.faits[etape.id];
    etat.faits[etape.id] = (etat.faits[etape.id] || 0) + 1;
    if (premiere && !etape.ciel) etat.neuf = [...(etat.neuf || []), etape.id]; // attend dans le royaume (royaume.js)
    if (etape.ciel) { if (premiere) etat.eveil = etape.id; garder(); return accueil(); } // la récompense, c'est la lettre qui se réveille
    garder(); recompense(verifie !== false, nbCadeaux() > avant ? CADEAUX[avant] : null, premiere);
  } catch (e) { if (!(e instanceof Quitte)) { console.error(e); accueil(); } }
}

// verifie : faux si le jeu n'a pas pu contrôler les réponses, il ne félicite alors pas la lecture
async function recompense(verifie, cadeau, premiere) {
  const moi = ++partie; fermerMicro(); carillon([523, 659, 784, 1047]);
  if (cadeau && !(cadeau[0] === 'plus' && etat.tenue.plus?.includes(cadeau[1]))) mettre(cadeau);
  app.innerHTML = `<div class="recompense">${Vie.compagnon()}<svg class="heroine" viewBox="0 0 200 240">${visage}</svg><h2>${verifie ? 'Bravo !' : 'Terminé !'}</h2>
    ${cadeau ? `<p>Nouveau cadeau : ${NOMS[cadeau[0]].toLowerCase()} !</p>` : ''}<div><button class="gros">Mon royaume</button> ${cadeau ? '<button class="gros clair">Habiller</button>' : ''}</div></div>`;
  app.querySelector('.gros').onclick = accueil;
  if (cadeau) app.querySelector('.clair').onclick = malle;
  etincelles(36, 'confetti');
  await dire(PHRASES[(verifie ? 'fini' : 'termine') + (premiere ? '' : 'Encore')], .95);
  if (cadeau && moi === partie) dire(PHRASES.cadeau, .95);
}

/* ---------- Les jeux ---------- */
const lisible = g => g.replace('_', '');
const sylTexte = s => s.map(lisible).join('');
// « voi-le » : à la fin d'un mot, « le » ne s'entend que « l ». Réglage « muettes » : on ne dit pas « voi… leu », mais « voi… voile ».
const finMuette = s => etat.muettes && s.length > 1 && s.at(-1) === '_e' && !/[aeiouyàâéèêîïôûù]/.test(s.slice(0, -1).join(''));
const sonSyl = (mot, i) => { const { syl } = MOTS[mot]; return i > 0 && i === syl.length - 1 && (finMuette(syl[i]) || mot==='montagne') ? mot : sylTexte(syl[i]); };
// Quand le mot entier donnerait la réponse : seulement le son de la consonne, « t » pour « te ». Pas pour « ge » : le « g » du ciel est celui de « gâteau ».
const sonBref = s => (finMuette(s) && s[0] !== 'g' && SONS[sylTexte(s.slice(0, -1))] ? sylTexte(s.slice(0, -1)) : sylTexte(s));
// Les lettres muettes d'un morceau, en gris.
const avecMuettes = s => s.map(g => (etat.muettes && g[0] === '_' ? `<i class="chut">${lisible(g)}</i>` : lisible(g))).join('');
// Le niveau choisi par le parent vaut pour chaque mot, même en fin de séance.
function aideLecture() {
  return etat.niveau === 3 ? 'aucune' : etat.niveau === 2 ? 'couleur' : 'bloc';
}
function dessinerSyllabes(mot, _aide, groupes) {
  const aide = aideLecture();
  const lettre = g => {
    const c = g[0] === '_' ? 'muet' : g.length > 1 ? 'double ' + ((!groupes && g === (MOTS[mot].escale || lecon().son)) ? 'etudie' : '') : '';
    return `<span class="son ${c} ${aide}">${lisible(g)}</span>`;
  };
  // Les lettres muettes restent hors du surlignage : seul ce qui s'entend (« dit ») s'allume.
  return (groupes || MOTS[mot].syl).map(s => {
    const a = s.findIndex(g => g[0] !== '_'), z = s.findLastIndex(g => g[0] !== '_') + 1, dit = s.slice(a, z).map(lettre).join('');
    return `<span class="syl${aide === 'bloc' ? ' repere' : ''}">${etat.muettes && z - a < s.length ? s.slice(0, a).map(lettre).join('') + `<span class="dit">${dit}</span>` + s.slice(z).map(lettre).join('') : s.map(lettre).join('')}</span>`;
  }).join('');
}
// art : petit mot devant ; pluriel : lettre muette ajoutée à la fin
function dessinerMot(mot, _aide, { art = '', pluriel = '' } = {}) {
  const aide = aideLecture();
  const tout = (art && art + ' ') + mot + pluriel;
  return `<div class="mot aide-${aide}" style="--n:${Math.max(4, tout.length)}" data-mot="${mot}" aria-label="${tout}">${art && `<span class="art">${art}</span>`}${dessinerSyllabes(mot)}${pluriel && `<span class="son muet ${aide}">${pluriel}</span>`}</div>`;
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
  let reconnait = etat.ecoute, aMicro = false, premier = true, tour = 0;
  zone.innerHTML = `<div class="zone"></div><div class="ecoute">${ICONES.micro}</div>`;
  const oreille = zone.querySelector('.ecoute');
  const lu = bouton(j.actions, "J'ai lu", 'gros');
  lu.style.visibility = 'hidden';
  let groupe = {}; // dans l'histoire : { art, pluriel, suite }
  const dessiner = (mot, aide) => {
    zone.querySelector('.zone').innerHTML = dessinerMot(mot, aide, groupe);
    return [...zone.querySelectorAll('.art, .syl')]; // les morceaux à lire : une, va, che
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

  // Après « À toi ! », le jeu écoute tout seul, sans rien à toucher.
  const verifier = async mot => {
    let r;
    for (let essai = 0; essai < 2; essai++) {
      if (!await j.attendre(ouvrirMicro())) return 'panne';
      reveillerSon(); j.montrer(PHRASES.aToi); await j.pause(150);
      oreille.classList.add('la', 'mot-entier');
      r = (await j.attendre(Ecoute.ecouter(mot, ctx, micro.flux, n => oreille.style.setProperty('--niveau', n), groupe.art))).verdict;
      oreille.classList.remove('la', 'mot-entier');
      if (r !== 'rien' && r !== 'doute') break;
      if (essai === 0) await j.consigne(r === 'rien' ? 'aToi' : 'redis'); // une seconde chance
    }
    return r;
  };

  // Renvoie 'bon' (reconnu), 'revoir' (pas reconnu) ou 'neutre' (rien n'a été vérifié).
  // Dans l'histoire (suite), le conteur enchaîne avec le mot lu : ni « bravo » ni « compare », le récit continue.
  return async (mot, aide, g = {}) => {
    groupe = g;
    const morceaux = [...(g.art ? [g.art] : []), ...MOTS[mot].syl.map((_, i) => sonSyl(mot, i))];
    // « voile » se dit en entier : tout le mot s'allume avec le modèle.
    const allumer = i => { if (i === morceaux.length - 1 && morceaux[i] === mot) syl.forEach((x, k) => x.classList.toggle('active', !(g.art && k === 0))); };
    const conter = async () => { await montrer(mot); j.encore = [g.suite]; j.montrer(g.suite); await j.dire(g.suite, .9); };
    let syl = dessiner(mot, aide);
    const ouvert = await j.attendre(ouvrirMicro());
    aMicro = ouvert && etat.micro;
    if (reconnait) reconnait = ouvert && await j.attendre(Ecoute.preparer());
    const pas = etat.niveau === 1 && !j.apercu && syl.length > 1 && !g.seul; // au-delà, tout d'un coup
    const modele = (g.art && SONS[g.art + ' ' + mot] ? g.art + ' ' : '') + mot; // « le papa »
    if (pas && premier) { premier = false; syl.forEach(s => s.classList.add('attente')); await j.consigne('karaoke'); }
    if (pas) for (const [i, s] of syl.entries()) {
      syl.forEach((x, k) => { x.classList.toggle('attente', k > i); x.classList.toggle('active', k === i); });
      await aToi(); allumer(i);
      await j.dire(morceaux[i], .7); // le modèle, pour se comparer
    }

    if (reconnait) {
      syl.forEach(x => x.classList.remove('attente', 'active'));
      await j.consigne(g.seul || (pas && tour++ === 0 ? (g.art ? 'toutEnsemble' : 'lireMot') : 'aToi'));
      let r = await verifier(mot);
      if (r !== 'bon' && r !== 'panne') {
        await j.consigne('ensemble');
        syl = dessiner(mot, 'bloc');
        for (const [i, s] of syl.entries()) {
          syl.forEach((x, k) => x.classList.toggle('active', k === i)); allumer(i);
          await j.dire(morceaux[i], .7);
        }
        syl.forEach(x => x.classList.remove('active'));
        await j.consigne('relis');
        r = await verifier(mot);
      }
      if (r === 'bon') {
        if(!j.apercu){ Vie.souvenir(mot,true); acquis(mot); } carillon(); etincelles();
        if (g.suite) await conter(); else { await montrer(mot); await j.consigne('bienLu'); }
        return 'bon';
      }
      if (r !== 'panne') {
        if (r === 'autre' && !j.apercu) rate(mot); // un doute ou un silence n'est pas une faute
        if (g.suite) await conter(); else { await j.consigne('compare'); await j.dire(modele, .75); await montrer(mot); }
        return 'revoir';
      }
      // Écoute indisponible (micro refusé, panne) : on continue sans juger.
      reconnait = false;
      aMicro = await j.attendre(ouvrirMicro()) && etat.micro;
      syl = dessiner(mot, aide);
    }

    syl.forEach(x => { x.classList.remove('attente'); x.classList.add('active'); });
    if (g.seul) await j.consigne(g.seul);
    await aToi();
    if (g.suite) { await conter(); return 'neutre'; }
    // Rien n'a été vérifié : on donne le modèle, sans féliciter.
    if (tour++ % 2 === 0) await j.consigne('compare');
    await j.dire(modele, .75);
    await montrer(mot);
    return 'neutre';
  };
}
// Un personnage de l'histoire, dessiné (persos.js), posé dans le décor.
function creerPerso(scene, mot, [x, y], t) {
  const p = PERSOS[mot], e = document.createElement('button');
  e.className = 'perso ' + p.entre; e.dataset.mot = mot; e.disabled = true; e.setAttribute('aria-label', mot);
  const theatre = scene.classList.contains('theatre');
  const papier = theatre ? Theatre.dessin(mot) : scene.classList.contains('plaine') && Plaine.dessins[mot];
  e.innerHTML = scene.classList.contains('terre') && vignette(mot) ? `<span>${vignette(mot)}</span>` : papier ? `<span aria-hidden="true">${papier}</span>` : `<span><svg viewBox="0 0 200 200" aria-hidden="true">${p.svg}</svg></span>`;
  e.style.cssText = `left:${x}%;bottom:${y}%;--t:${t}`;
  scene.append(e);
  if (theatre) Theatre.entrer(scene, e, mot);
  else if (papier) Plaine.entrer(scene, e, mot);
  return e;
}
function animer(e, classe, ms = 900) {
  e.classList.remove(classe); void e.offsetWidth; e.classList.add(classe);
  setTimeout(() => e.classList.remove(classe), ms);
}
// Le petit geste entre deux lectures. Rien à perdre : à côté, l'objet revient ; si elle hésite, ce qu'il faut toucher brille.
function gesteConte(scene, g) {
  const tous = m => [...scene.querySelectorAll(`.perso[data-mot="${m}"]`)];
  return new Promise(res => {
    const restent = new Set(g.vers || []), sources = tous(g.glisse || g.touche);
    let coups = 0, rates = 0, calme = 0;
    const aider = oui => [...sources.filter(e => !e.pose), ...[...restent].flatMap(tous)].forEach(e => e.classList.toggle('aide', oui));
    const horloge = setInterval(() => {
      if (!scene.isConnected) return clearInterval(horloge);
      if (micro.sourd) return;
      if (++calme === 5) aider(true);
      if (calme % 14 === 0) dire(g.dit, .9);
    }, 1000);
    const finir = () => { clearInterval(horloge); aider(false); sources.forEach(e => { e.disabled = true; e.onclick = e.onpointerdown = null; e.pose = false; e.classList.remove('prenable'); }); res(); };
    const vit = e => { calme = 0; animer(e, 'joue', 1600); };

    if (g.touche) return sources.forEach(e => {
      e.disabled = false;
      e.onclick = () => {
        if (e.pose) return;
        aider(false); vit(e); carillon([660 + coups * 110, 880 + coups * 110]); if (SONS['bruit:' + g.touche]) dire('bruit:' + g.touche);
        if (scene.classList.contains('theatre')) Theatre.action(scene, e, g, g.va?.[coups]);
        else if (g.touche === 'caribou' && scene.classList.contains('plaine')) Plaine.avancer(scene, e, g.va[coups]);
        else if (g.va) [e.style.left, e.style.bottom] = g.va[coups].map(n => n + '%');
        if (g.tour && !scene.classList.contains('theatre')) animer(e, 'tour', 2600);
        coups++;
        if (g.toutes) { e.pose = true; e.classList.add('allume'); }
        if (g.toutes ? sources.every(x => x.pose) : coups >= (g.va?.length || 1)) { sources.forEach(x => { x.pose = true; }); setTimeout(finir, g.tour ? 2600 : 1300); }
      };
    });

    sources.forEach(e => {
      e.disabled = false; e.classList.add('prenable');
      e.onpointerdown = d => {
        if (e.pose) return;
        d.preventDefault(); aider(false); calme = 0;
        try { e.setPointerCapture(d.pointerId); } catch { /* pointeur déjà levé */ }
        const depart = [e.style.left, e.style.bottom], r = e.getBoundingClientRect(), s = scene.getBoundingClientRect();
        const [ex, ey] = [d.clientX - r.left - r.width / 2, d.clientY - r.bottom]; // où le doigt tient l'objet
        e.classList.add('tenu');
        e.onpointermove = m => {
          e.style.left = Math.min(98, Math.max(2, (m.clientX - ex - s.left - scene.clientLeft) / scene.clientWidth * 100)) + '%';
          e.style.bottom = Math.min(88, Math.max(-4, (s.bottom - scene.clientTop - m.clientY + ey) / scene.clientHeight * 100)) + '%';
        };
        const lacher = () => {
          e.onpointermove = e.onpointerup = e.onpointercancel = null; e.classList.remove('tenu'); calme = 0;
          const o = e.getBoundingClientRect(), marge = 1 + rates * .4; // de plus en plus facile
          const proche = [...restent].flatMap(tous).map(c => { const q = c.getBoundingClientRect(); return { c, d: Math.hypot(o.left + o.width / 2 - q.left - q.width / 2, o.top + o.height / 2 - q.top - q.height / 2) / ((q.width + o.width) / 2 * .75) }; }).sort((a, b) => a.d - b.d)[0];
          if (!proche || proche.d > marge) { rates++; [e.style.left, e.style.bottom] = depart; if (rates > 1) aider(true); return; }
          const c = proche.c; restent.delete(c.dataset.mot);
          e.pose = true; e.classList.remove('prenable'); c.append(e); // il suivra celui qui le reçoit
          e.style.left = g.place[0] * 100 + '%'; e.style.bottom = g.place[1] * 100 + '%'; e.style.setProperty('--t', g.taille * getComputedStyle(c).getPropertyValue('--t'));
          Plaine.poser(e, o);
          vit(c); carillon([660, 880, 1100]);
          if (g.tour) setTimeout(() => {
            if (scene.classList.contains('plaine')) Plaine.rouler(scene, c, true);
            else animer(c, 'tour', 2600);
          }, 300);
          const dureeTour = scene.classList.contains('plaine') ? 2900 : 700;
          if (!restent.size) setTimeout(finir, g.tour ? dureeTour : 1300);
        };
        e.onpointerup = e.onpointercancel = lacher;
      };
    });
  });
}
async function bruit(mot) { if (SONS['bruit:' + mot]) await dire('bruit:' + mot); else carillon([523, 784, 1047]); }

const JEUX = {
  passage:Passages.atelier, tigre:Etoiles.livre,
  etoiles:Etoiles.tour, albumRoi:Etoiles.livre,
  ...JEUX_LETTRES,
  async karaoke(j, { mots }) {
    j.points(0, mots.length);
    j.plateau.innerHTML = '<p class="image"></p><div class="lecture"></div>';
    const image = j.plateau.querySelector('.image');
    const lire = creerLecteur(j, j.plateau.querySelector('.lecture'), mot => {
      if (imageDe(mot)) { image.innerHTML = imageDe(mot); image.classList.add('la'); }
    });
    const file = mots.map(([mot, aide, g = {}]) => ({ mot, aide, g, repris: false }));
    let fait = 0, reconnus = 0;
    while (file.length) {
      const q = file.shift();
      image.textContent = ''; image.classList.remove('la');
      const r = await lire(q.mot, q.aide, q.g);
      if (r === 'bon') reconnus++;
      if (r === 'revoir' && !q.repris) file.push({ mot: q.mot, aide: 'bloc', g: { art: q.g.art }, repris: true }); else fait++;
      j.points(fait, fait + file.length);
      await j.pause(1000);
    }
    return reconnus === mots.length; // « Bravo » final seulement si tout a été reconnu
  },

  // L'histoire magique : le décor est vide, chaque mot lu y fait apparaître quelque chose.
  async conte(j, { decor, debut, pas, fin, bonus }) {
    j.points(0, pas.length);
    j.plateau.classList.add('conte');
    j.plateau.innerHTML = `<div class="decor ${decor}"><div class="astres" aria-hidden="true">${'<i></i>'.repeat(12)}</div><div class="sol"></div></div><div class="lecture"></div>`;
    const scene = j.plateau.querySelector('.decor'), carte = j.plateau.querySelector('.lecture');
    if (bonus) Suites.installer(scene, decor);
    else if (decor === 'plaine') Plaine.installer(scene);
    else Theatre.installer(scene, decor);
    let ici;
    const apparaitre = async mot => {
      [[ici.x, ici.y], ...(ici.aussi || [])].forEach((p, i) => creerPerso(scene, mot, p, ici.t).style.setProperty('--retard', i * .22 + 's'));
      await bruit(mot); j.vivant();
    };
    const lire = pas.some(p => !p.lettre) && creerLecteur(j, carte, apparaitre);
    const raconter = async t => { j.encore = [t]; j.montrer(t); await j.dire(t, .9); };
    carte.classList.add('cachee');
    Vie.nature(scene,decor);
    await raconter(debut);
    if (decor === 'plaine') await Plaine.soleil(scene, j, raconter);
    let reconnus = 0;
    for (const [n, p] of pas.entries()) {
      ici = p;
      if (decor === 'plaine') scene.dataset.lecture = p.mot;
      if (p.nuit) scene.classList.add('nuit');
      await raconter(p.dit);
      if (n === 0 && !p.lettre) await j.consigne('magie');
      carte.classList.remove('cachee');
      if (p.lettre) {
        if (await choisirLettre(j, carte, p)) reconnus++;
        await apparaitre(p.mot); await raconter(p.suite);
      } else if (await lire(p.mot, p.aide || 'couleur', p) === 'bon') reconnus++;
      if(!j.apercu && !p.lettre) Vie.souvenir(p.mot);
      carte.classList.add('cachee');
      if (p.geste) {
        const fait = gesteConte(scene, p.geste);
        await raconter(p.geste.dit);
        await j.attendre(fait);
        if (p.geste.puis) await raconter(p.geste.puis);
      }
      if (Escales.livres[decor]) await Escales.jeu(scene,p.mot,j,raconter);
      else if (Voyages.livres[decor]) await Voyages.jeu(scene,p.mot,j,raconter);
      else if (decor === 'ruisseau') await Ruisseau.jeu(scene,p.mot,j,raconter);
      else if (bonus) await Suites.jeu(scene, p.mot, j, raconter);
      else if (decor !== 'plaine') await Theatre.jeu(scene, p.mot, j, raconter);
      j.points(n + 1, pas.length);
      await j.pause(500);
    }
    if (decor === 'plaine') await Plaine.etoiles(scene, j, raconter);
    j.plateau.classList.add('finale'); // la scène prend toute la place
    await raconter(fin);
    const souvenirFinal = Vie.final(scene,decor);
    j.encore = [PHRASES.toucheAmis];
    scene.querySelectorAll('.perso').forEach(e => {
      e.disabled = false;
      e.onclick = x => { x.stopPropagation(); animer(e, 'saute', 700); animer(e, 'joue', 1600); souvenirFinal(e); bruit(e.dataset.mot); };
    });
    j.consigne('toucheAmis').catch(() => {});
    await j.attendre(clic(bouton(j.actions, 'Fin', 'gros')));
    return reconnus === pas.length;
  },

  async fusion(j, { paires, simple }) {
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
      if (a === 'll') {
        j.montrer(PHRASES.fusion);
        j.dire('ll', .7).catch(()=>{});
      } else if (n === 0) j.consigne('fusion').catch(() => {});
      else j.montrer(PHRASES.fusion);
      await j.attendre(reunis);
      await Vie.joindre(g,d,j);
      carillon();
      const son = simple ? '' : lecon().son;
      j.plateau.innerHTML = `<div class="reuni">${simple || lecon().lettres ? tout : tout.replace(son, `<em>${son}</em>`)}</div>`;
      if (tout.length >= 4) j.plateau.querySelector('.reuni').classList.add('longue'); Vie.gerbe(j.plateau.querySelector('.reuni'));
      // Deux exercices d'une même leçon peuvent commencer par des syllabes différentes.
      const annonce = 'copains-' + tout;
      if (n === 0 && !simple && PHRASES[annonce]) await j.consigne(annonce);
      else { j.montrer(tout); await j.dire(tout, .7); }
      j.points(n + 1, paires.length);
      await j.pause(900);
    }
  },

  async chasse(j, { mots }) {
    const son = lecon().son;
    j.points(0, mots.length);
    for (const [n, mot] of mots.entries()) {
      // Repérer les syllabes sans révéler les lettres à trouver.
      const cases = [];
      const groupes = MOTS[mot].syl.map(s => {
        const boutons = s.flatMap(g => {
          const i = cases.length;
          return [...lisible(g)].map((l,k) => {
            cases.push({i,bon:g===son,debut:k===0});
            return `<button class="lettre" data-k="${cases.length-1}">${l}</button>`;
          });
        }).join('');
        return etat.niveau===1 ? `<span class="syl repere">${boutons}</span>` : boutons;
      });
      j.plateau.innerHTML = `<div class="mot chasse-mot" style="--n:${Math.max(4,mot.length)}">${groupes.join('')}</div>`;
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
          b.forEach((x, m) => { if (cases[m].i === c.i) x.classList.add('trouve', cases[m].debut ? 'debut' : cases[m+1]?.i === c.i ? 'milieu' : 'fin'); });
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
        if (!q.repris) rate(cible); await j.dire(faux, .7); await j.consigne('encore'); await j.dire(cible, .7);
      }, () => j.dire(cible, .7));
      await j.dire(cible, .7);
      if (juste && !q.repris) acquis(cible);
      if (!juste && !q.repris) file.push({ s: q.s, repris: true }); else fait++;
      j.points(fait, fait + file.length);
      await j.pause(500);
    }
  },

  async images(j, { mots, parmi }) {
    // Les mots ratés récemment passent en premier.
    const choisis = melange(mots).sort((a, b) => Vie.priorite(b) - Vie.priorite(a)).slice(0, 5);
    const file = choisis.map(m => ({ m, repris: false }));
    let fait = 0;
    j.points(0, file.length);
    let premiere = true;
    while (file.length) {
      const q = file.shift();
      const autres = melange((parmi || Object.keys(MOTS).filter(m => MOTS[m].img && !MOTS[m].hors)).filter(m => m !== q.m)).slice(0, 2);
      const juste = await choisir(j, melange([q.m, ...autres]), m => m === q.m, imageDe, async () => {
        rate(q.m);
        j.plateau.querySelector('.zone').innerHTML = dessinerMot(q.m, 'bloc');
        await j.consigne('aide');
      }, async () => { if (premiere) { premiere = false; await j.consigne('images'); } }, dessinerMot(q.m, 'aucune'));
      if (juste) { acquis(q.m); Vie.souvenir(q.m); }
      Vie.revision(q.m, juste && !q.repris);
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
        const html = MOTS[mot] ? dessinerSyllabes(mot) : mot;
        return `<button data-m="${mot}">${m[0] !== m[0].toLowerCase() ? html.replace(/(^|>)([a-zé])/, (_, a, l) => a + l.toUpperCase()) : html}${point}</button>`;
      }).join('')}</div>`;
      const ecouter = () => j.plateau.querySelectorAll('.phrase button').forEach(b => { b.onclick = () => dire(b.dataset.m, .75); });
      await choisir(j, melange(images), x => x === images[0], illustrerPhrase, async () => {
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

/* ---------- Installer l'écoute ---------- */
const enIcone = () => navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
// Renvoie vrai si l'écoute marche. dit(texte, part) raconte où on en est.
async function installerEcoute(dit) {
  dit('Téléchargement…', 0);
  await Ecoute.installer(n => dit(`Téléchargement : ${Math.round(n * 100)} %`, n));
  etat.ecoute = true; garder(); dit('Préparation…', 1);
  return Ecoute.preparer();
}
// Ouvert par le lien, dans le navigateur : on montre d'abord comment mettre le jeu sur l'écran d'accueil.
let invite = null; // Chrome, Edge : le navigateur nous confie sa fenêtre d'installation, à ouvrir depuis notre bouton
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; if (app.querySelector('.guide-installer')) guider(); });
addEventListener('appinstalled', () => { invite = null; if (app.querySelector('.guide-installer')) guider(true); });
const PARTAGER = '<svg class="signe" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 9H5v12h14V9h-3M12 15V2M8 6l4-4 4 4"/></svg>';
function appareil() {
  const u = navigator.userAgent;
  if (/iPhone|iPod/.test(u)) return 'iphone';
  if (/iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return 'ipad'; // l'iPad se présente comme un Mac
  return /Android/.test(u) ? 'android' : 'ordinateur';
}
const GUIDES = {
  ipad: ["Sur ton iPad", [`Dans <b>Safari</b>, touche <b>Partager</b> ${PARTAGER}, en haut de l'écran.`, "Touche <b>Sur l'écran d'accueil</b> (fais défiler si besoin), puis <b>Ajouter</b>.", "Ferme Safari et ouvre le jeu avec sa <b>nouvelle icône</b>."]],
  iphone: ["Sur ton iPhone", [`Dans <b>Safari</b>, touche <b>Partager</b> ${PARTAGER}. Tu ne le vois pas ? Touche d'abord <b>•••</b>.`, "Touche <b>Sur l'écran d'accueil</b> (fais défiler si besoin), puis <b>Ajouter</b>.", "Ferme Safari et ouvre le jeu avec sa <b>nouvelle icône</b>."]],
  android: ["Sur ton appareil Android", ["Dans <b>Chrome</b>, touche le menu <b>⋮</b>, en haut à droite.", "Touche <b>Ajouter à l'écran d'accueil</b>, puis <b>Installer</b>.", "Ouvre le jeu avec sa <b>nouvelle icône</b>."]],
  ordinateur: ["Pour jouer sur un iPad ou un téléphone", ["Ouvre cette même adresse sur l'appareil, dans <b>Safari</b> (iPad, iPhone) ou <b>Chrome</b> (Android).", "La marche à suivre s'affichera : il suffit de trois gestes.", "Tu peux aussi jouer ici, sur l'ordinateur."]],
};
function guider(fait) {
  partie++;
  const ou = appareil(), [titre, etapes] = GUIDES[ou];
  // Apple n'autorise aucun site à ouvrir l'installation : sur iPad et iPhone, le bouton ouvre au mieux le menu Partager.
  const partage = /^ip/.test(ou) && !!navigator.share, bouton = !fait && (invite || partage);
  app.innerHTML = `<div class="guide-installer"><div class="couverture"><h1>Le château<br>des sons</h1>
    <button class="gros" id="jouerIci">${SUITE} Jouer</button></div><div class="installer">
    <p>${fait ? "C'est installé ! Ferme cette page et ouvre le jeu avec sa nouvelle icône." : "Apprendre à lire en jouant, même hors ligne après installation."}</p>
    ${bouton ? '<button class="gros" id="installerJeu">Installer le jeu</button>' : ''}
    ${bouton && partage ? "<p>Dans le menu qui s'ouvre, choisis <b>Sur l'écran d'accueil</b>, puis <b>Ajouter</b>.</p>" : ''}
    ${fait || invite ? '' : `<details><summary>${bouton ? "Tu ne le vois pas dans ce menu ?" : titre}</summary><ol>${etapes.map(e => `<li><span>${e}</span></li>`).join('')}</ol></details>`}
    </div></div>`;
  app.querySelector('details')?.addEventListener('toggle', e => {
    if (e.target.open) e.target.scrollIntoView({block:'end'});
  });
  app.querySelector('#jouerIci').onclick = () => { accueil(); ouvrirEcoute(); };
  if (bouton) app.querySelector('#installerJeu').onclick = async () => {
    if (!invite) return navigator.share({ title: 'Le château des sons', url: location.href }).catch(() => {}); // menu refermé
    const i = invite; invite = null; // ne sert qu'une fois
    await i.prompt();
    if ((await i.userChoice).outcome !== 'accepted' && app.querySelector('.guide-installer')) guider();
  };
}
// Déjà installée : on prépare l'écoute en avance, pour ne pas faire attendre le premier mot. Sinon, on la propose.
async function ouvrirEcoute() {
  if (!etat.ecoute) return;
  if (await Ecoute.installee()) return; // chargée au premier jeu qui écoute, pas à l'accueil : trop de mémoire d'un coup pour un iPhone
  if (!etat.sansEcoute && navigator.onLine && window.caches && navigator.mediaDevices && app.querySelector('.accueil')) proposerEcoute();
}
// À l'ouverture, tant que l'écoute n'est pas installée. L'adulte peut remettre à plus tard ou refuser.
function proposerEcoute() {
  const moi = ++partie;
  app.innerHTML = `<div class="garde offre"><h2>Pour les parents</h2>
    <p>Le jeu peut écouter ton enfant et vérifier les mots lus. Il faut télécharger l'écoute une seule fois : ${Ecoute.poids} Mo, de préférence en Wi-Fi. Sa voix reste sur l'appareil.</p>
    <progress max="1" value="0" hidden></progress><p class="ou" role="status"></p>
    <div><button class="gros" id="telecharger">Télécharger</button> <button class="gros clair" id="plusTard">Plus tard</button></div>
    <button class="discret" id="jamais">Ne plus demander</button></div>`;
  const $ = s => app.querySelector(s), barre = $('progress'), ou = $('.ou');
  $('#plusTard').onclick = accueil;
  $('#jamais').onclick = () => { etat.sansEcoute = true; garder(); accueil(); };
  $('#telecharger').onclick = async () => {
    $('#telecharger').disabled = true; $('#jamais').hidden = true; barre.hidden = false;
    try {
      const ok = await installerEcoute((t, n) => { ou.textContent = t; barre.value = n; });
      if (moi !== partie) return; // déjà parti jouer : l'écoute servira au prochain mot
      ou.textContent = ok ? "C'est prêt !" : "C'est téléchargé, mais l'écoute ne démarre pas ici. Le jeu marche quand même, sans vérifier.";
      barre.hidden = $('#telecharger').hidden = true; $('#plusTard').textContent = 'Jouer';
    } catch (e) {
      if (moi !== partie) return;
      ou.textContent = 'Échec : ' + e.message + '. Réessaie.'; barre.hidden = true; $('#telecharger').disabled = false; $('#jamais').hidden = false;
    }
  };
}

/* ---------- Démarrage, et sortie de secours ---------- */
// Un appareil à court de mémoire ferme la page et la rouvre aussitôt, sans fin. À la troisième fois, on s'arrête sur un écran très léger.
function bienOuvert() { try { localStorage.removeItem('ouvertures'); } catch { /* stockage indisponible */ } }
function demarrer() {
  let n = 0;
  try { n = (+localStorage.ouvertures || 0) + 1; localStorage.ouvertures = n; } catch { /* stockage indisponible */ }
  noter(`ouverture ${n}, version ${VERSION}, ${enIcone() ? 'icône' : 'lien'}`);
  setTimeout(bienOuvert, 20000); addEventListener('pagehide', bienOuvert);
  if (n > 2) secours(); else if (enIcone()) { accueil(); ouvrirEcoute(); } else guider();
}
function secours() {
  let journal = []; try { journal = JSON.parse(localStorage.journal || '[]'); } catch { /* illisible */ }
  app.innerHTML = `<div class="garde offre secours"><h2>Le jeu s'est fermé plusieurs fois</h2>
    <p>L'appareil manque sans doute de mémoire. Ferme les autres applications, puis choisis :</p>
    <button class="gros" id="calme">Jouer en version légère</button><p>Sans animations, et sans vérifier les mots lus, jusqu'à la prochaine ouverture.</p>
    <button class="gros clair" id="normal">Jouer normalement</button>
    <button class="discret" id="reparer">Télécharger le jeu à nouveau</button><p role="status">Les progrès sont gardés.</p>
    <small>${journal.join('<br>')}</small></div>`;
  const $ = s => app.querySelector(s);
  $('#calme').onclick = () => { document.body.classList.add('calme'); Ecoute.coupee = true; noter('version légère'); accueil(); };
  $('#normal').onclick = () => { noter('version normale'); accueil(); };
  $('#reparer').onclick = async () => {
    if (!navigator.onLine) { $('[role=status]').textContent = "Il faut être connecté à Internet."; return; }
    for (const c of await caches.keys()) if (c.startsWith('chateau-')) await caches.delete(c);
    await (await navigator.serviceWorker?.getRegistration())?.unregister();
    bienOuvert(); noter('téléchargé à nouveau'); location.reload();
  };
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
    e.cartes?.forEach(p => p.forEach(x => s.add(x)));
    e.phrases?.forEach(([p]) => p.toLowerCase().replace('.', '').split(' ').forEach(m => s.add(m)));
    e.pas?.forEach(p => { s.add(p.mot); if (p.art) s.add(p.art); MOTS[p.mot].syl.forEach(x => s.add(sylTexte(x))); });
    e.mots?.forEach(m => {
      const mot = Array.isArray(m) ? m[0] : m; s.add(mot);
      if (e.jeu === 'karaoke') MOTS[mot].syl.forEach(x => s.add(sylTexte(x)));
    });
  }
  return [...s].sort((a, b) => a.length - b.length || a.localeCompare(b));
}

async function parents() {
  await voixPretes;
  const prete = await Ecoute.installee();
  const installe = enIcone();
  const rates = Object.entries(etat.rates).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const faits = LECONS.map(l => `${l.titre || l.son} : ${l.etapes.filter(e => etat.faits[e.id]).length} sur ${l.etapes.length}`).join(' · ');
  app.innerHTML = `<div class="parents"><div class="haut"><h1>Espace parents</h1><button class="discret" id="retour">Retour au jeu</button></div>
    ${installe ? '' : `<section><h2>Jouer en plein écran</h2><p>Une fois installé, le jeu s'ouvre sans barre d'adresse ni liens.</p>
      <ol><li>iPad ou iPhone, dans Safari : touche Partager, puis « Sur l'écran d'accueil ». Android, dans Chrome : menu ⋮, puis « Ajouter à l'écran d'accueil ».</li>
      <li>Lance ensuite le jeu avec sa nouvelle icône.</li></ol></section>`}
    <section><h2>Rester dans le jeu</h2><p>Sur iPad, active l'Accès guidé (Réglages, Accessibilité), puis appuie trois fois sur le bouton supérieur ou principal dans le jeu. Sur Android, utilise l'épinglage d'écran.</p></section>
    <section><h2>Niveau de lecture</h2><p>${etat.niveau}. ${NIVEAUX[etat.niveau - 1][0]}. ${NIVEAUX[etat.niveau - 1][2]}</p><button class="petit" id="niveau">Changer de niveau</button></section>
    <section><h2>Lettres muettes</h2><label><input type="checkbox" id="muettes" ${etat.muettes ? 'checked' : ''}> Ne pas prononcer les lettres muettes</label>
      <p>Coché : « voi… voile », et la lettre muette reste grise, sans surlignage. Décoché : « voi… le… voile », chaque syllabe écrite est lue, comme dans certaines classes. Le jeu accepte les deux façons de lire.</p></section>
    <section><h2>Royaumes</h2><label><input type="checkbox" id="toutOuvert" ${etat.toutOuvert ? 'checked' : ''}> Ouvrir tous les royaumes, les portes et les histoires</label>
      <p>Toutes les lettres du ciel s'ouvrent aussi. Sinon, un royaume sort de la brume quand le précédent est complet.</p></section>
    <section><h2>Progrès</h2><p>Lettres réveillées : ${LETTRES.filter(l => eveil(l) === 3).length} sur ${LETTRES.length}. Étapes réussies : ${faits}</p>
      <p>${rates.length ? 'À revoir ensemble : ' + rates.map(([m, n]) => `<b>${m}</b> (${n})`).join(', ') + '.' : ''}</p>
      ${Etoiles.bilan()}${Passages.bilan()}${Escales.bilan()}${Albums.bilan()}
      <button class="petit" id="effacer">Effacer les progrès</button></section>
    <section><h2>Micro</h2><label><input type="checkbox" id="micro" ${etat.micro ? 'checked' : ''}> Avancer quand l'enfant parle (karaoké)</label>
      <p>Le jeu entend qu'elle a parlé, mais ne vérifie pas si c'est juste. Sa voix n'est ni enregistrée ni envoyée.</p></section>
    <section><h2>Vérifier les mots lus</h2>${prete ? `<label><input type="checkbox" id="ecoute" ${etat.ecoute ? 'checked' : ''}> Écouter le mot entier et vérifier</label>
      <p>Le jeu ne félicite que s'il reconnaît le mot. Tout se passe sur l'appareil : sa voix n'est ni enregistrée ni envoyée. Il peut se tromper, surtout sur un mot bien lu qu'il n'a pas compris : reste son vrai juge.</p>
      <p><button class="petit" id="essai">Essayer : dis « bijou »</button> <button class="petit" id="oublier">Désinstaller l'écoute</button> <span id="resultat" role="status"></span></p>
      ${ecoutes().length ? `<details><summary>Les derniers mots écoutés</summary>${ecoutes().reverse().map(([m, v, q]) => `<p><b>${m}</b> : ${v}${q ? ` (entendu : ${q})` : ''}</p>`).join('')}</details>` : ''}`
      : `<p>Le jeu peut écouter le mot entier et vérifier qu'il est bien lu. L'écoute s'installe une seule fois (${Ecoute.poids} Mo, en Wi-Fi), puis marche sans Internet. Sa voix reste sur l'appareil.</p>
      <p><button class="petit" id="installer">Installer l'écoute</button> <span id="resultat" role="status"></span></p>`}</section>
    <section><h2>Histoires et voix</h2><label><input id="nature" type="checkbox" ${etat.nature!==false?'checked':''}> Sons de la nature entre les répliques</label>
      <details id="sons-parents"><summary>Écouter les voix · ${etat.aRevoir?.length||0} à vérifier</summary>
      <p>Les repères restent sur cet appareil. Une voix enregistrée par un parent est prioritaire.</p>
      <input type="search" placeholder="Chercher un mot ou une phrase" aria-label="Chercher une voix">
      <label><input type="checkbox" id="notes"> Mes voix à vérifier</label><div></div></details></section>
    <section><h2>Ta voix dans le jeu</h2><p>Enregistre les sons toi-même : ils remplacent la voix du jeu. Pour les consonnes, tiens le son (« mmm », pas « ème »). Tout reste sur cet appareil.</p>
      <details><summary>Les lettres</summary>${LETTRES.map(s => `<div class="ligne" data-s="${s}"><b>${s}</b><button class="petit ecouter">Écouter</button><button class="petit prendre">${voix.has(s) ? 'Refaire' : 'Enregistrer'}</button><button class="petit oter" ${voix.has(s) ? '' : 'hidden'}>Ôter</button></div>`).join('')}</details>
      ${LECONS.map(l => `<details><summary>${l.titre || `Château « ${l.son} »`}</summary>${aEnregistrer(l).map(s => `<div class="ligne" data-s="${s}"><b>${s}</b><button class="petit ecouter">Écouter</button><button class="petit prendre">${voix.has(s) ? 'Refaire' : 'Enregistrer'}</button><button class="petit oter" ${voix.has(s) ? '' : 'hidden'}>Ôter</button></div>`).join('')}</details>`).join('')}</section>
    <p class="version">Version ${VERSION}</p></div>`;
  const $ = s => app.querySelector(s);
  $('#retour').onclick = () => { taire(); enregistreur?.stop(); Ecoute.arret?.(); accueil(); };
  Vie.parents();
  $('#niveau').onclick = niveaux;
  $('#toutOuvert').onchange = e => { etat.toutOuvert = e.target.checked; garder(); };
  $('#muettes').onchange = e => { etat.muettes = e.target.checked; garder(); };
  $('#micro').onchange = e => { etat.micro = e.target.checked; garder(); };
  const dit = t => { const z = $('#resultat'); if (z) z.textContent = t; };
  if (prete) {
    $('#ecoute').onchange = e => { etat.ecoute = e.target.checked; garder(); };
    $('#oublier').onclick = async () => { await Ecoute.oublier(); parents(); };
    $('#essai').onclick = async e => {
      e.target.disabled = true; dit('Je me prépare…');
      if (!await ouvrirMicro()) dit('Le micro est refusé. Autorise-le dans les réglages de Safari ou de Chrome.');
      else if (!await Ecoute.preparer()) dit("L'écoute ne démarre pas ici. Le jeu marche quand même, sans vérifier.");
      else {
        dit('J’écoute…');
        const r = await Ecoute.ecouter('bijou', ctx, micro.flux);
        dit({ bon: 'Reconnu : « bijou ».', autre: `Entendu : « ${r.entendu || '?'} ». Ce n'est pas « bijou ».`, doute: 'Pas assez sûr pour juger. Recommence.', rien: "Je n'ai rien entendu.", panne: "L'écoute est en panne." }[r.verdict]);
      }
      fermerMicro(); e.target.disabled = false;
    };
  } else $('#installer').onclick = async e => {
    e.target.disabled = true;
    try {
      const ok = await installerEcoute(dit);
      if (e.target.isConnected) { await parents(); app.querySelector('#resultat').textContent = ok ? "C'est installé !" : "Installé, mais l'écoute ne démarre pas ici."; }
    } catch (x) { dit('Échec : ' + x.message + '. Réessaie.'); e.target.disabled = false; }
  };
  $('#effacer').onclick = e => {
    if (e.target.dataset.sur) { etat.faits = {}; etat.souvenirs = {}; etat.revisions = {}; delete etat.derniereChasse; delete etat.albumRoi; delete etat.passages; delete etat.escales; delete etat.albums; delete etat.albumTigre; etat.compagnon = null; etat.neuf = []; etat.lecon = 0; etat.lieu = 'ciel'; etat.eveil = null; etat.rates = {}; etat.tenue = {}; habiller(); garder(); parents(); }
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
document.addEventListener('visibilitychange', () => { if (document.hidden) { bienOuvert(); noter('en arrière-plan'); taire(); if (micro.flux) accueil(); } });
if ('serviceWorker' in navigator) {
  // Nouvelle version installée : on recharge, mais jamais au milieu d'une partie.
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (app.querySelector('.accueil, .guide-installer')) { bienOuvert(); noter('mise à jour'); location.reload(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  navigator.serviceWorker.ready.then(r => r.active.postMessage('ranger')); // les voix manquantes
}
navigator.storage?.persist?.();
habiller();
if(location.hash==='#albums')Albums.ouvrir(true);
else if(location.hash==='#escales')Escales.menu(true);
else if(location.hash==='#passages')Passages.menu(true);
else if(location.hash==='#tente-du-tigre'){
  app.innerHTML='<section class="bibliotheque"><h1>'+Passages.titre+'</h1><div class="livres"><button style="background-image:url(papier/clairiere.webp)">'+vignette('tigre')+'<span>Jouer</span></button></div><p>Essai sans micro · La progression reste inchangée.</p><a href="?v=37#passages">Le sentier du tigre</a></section>';
  app.querySelector('button').onclick=()=>Passages.ouvrir(3,true);
}else if (['#etoiles','#cadeau-du-roi'].includes(location.hash)) {
  const livre=location.hash==='#cadeau-du-roi';
  app.innerHTML='<section class="bibliotheque"><h1>'+(livre?'Le cadeau du roi':'Les étoiles du château')+'</h1><div class="livres"><button style="background-image:url(papier/'+(livre?'roses':'clairiere')+'.webp)"><img alt="" src="papier/'+(livre?'roi':'astre')+'.webp"><span>Jouer</span></button></div><p>Essai sans micro · La progression reste inchangée.</p><a href="?v=37#histoires">Toutes les histoires</a></section>';
  app.querySelector('button').onclick=()=>Etoiles.lancer(livre,true);
} else if (!Theatre.accueil(location.hash.slice(1))) demarrer();
