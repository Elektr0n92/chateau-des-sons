'use strict';
const app = document.getElementById('app');
const pause = ms => new Promise(r => setTimeout(r, ms));
const melange = t => t.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
const ICONES = {
  maison: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round"><path d="M3 11 12 3l9 8v10h-6v-6H9v6H3Z"/></svg>',
  son: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor"/><path d="M16.500 8.500q3 3.500 0 7M19 6q5 6 0 12"/></svg>',
  micro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"><rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/></svg>',
};
const PRINCESSE = '<svg aria-hidden="true"><use href="#princesse"/></svg>';

/* ---------- Mémoire (sur l'appareil uniquement) ---------- */
const etat = Object.assign({ faits: {}, rates: {}, micro: true, reconnaissance: false }, lireEtat());
function lireEtat() { try { return JSON.parse(localStorage.getItem('chateau')) || {}; } catch { return {}; } }
function garder() { try { localStorage.setItem('chateau', JSON.stringify(etat)); } catch { /* stockage indisponible */ } }
function rate(quoi) { etat.rates[quoi] = (etat.rates[quoi] || 0) + 1; garder(); }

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
  micro.sourd = true;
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
  finally { if (tour === taire.tour) micro.sourd = false; }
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
  .replace(/(.)[stxpdz]+$/, '$1').replace(/([aiou])e$/, '$1');
function memeMot(entendu, mot) {
  const e = entendu.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter(Boolean).map(sonner);
  const syl = MOTS[mot].syl.map(s => s.join(''));
  const coupures = new Set([0]); syl.reduce((n, s) => (coupures.add(n + s.length), n + s.length), 0);
  return e.some((_, i) => {
    let suite = '';
    for (let k = i; k < e.length; k++) {
      if (!coupures.has(suite.length)) return false; // « bi jo u » : le son « ou » a été séparé
      suite += e[k];
      if (suite === mot) return true;
      if (!mot.startsWith(suite)) return false;
    }
    return false;
  });
}
// Renvoie 'bon', 'autre' (autre chose entendu), 'rien' ou 'panne'. À lancer juste après un toucher.
function reconnaitre(mot, surTexte = () => {}) {
  return new Promise(res => {
    let r, entendu = [], erreur = '', fini = false;
    const finir = () => {
      if (fini) return;
      fini = true; clearTimeout(limite); clearTimeout(filet); reconnaitre.arret = null;
      try { r.abort(); } catch { /* déjà arrêtée */ }
      surTexte(entendu[0] || '', erreur);
      if (entendu.some(t => memeMot(t, mot))) res('bon');
      else if (entendu.length) res('autre');
      else res(['', 'no-speech', 'aborted'].includes(erreur) ? 'rien' : 'panne');
    };
    const limite = setTimeout(() => { try { r.stop(); } catch { finir(); } }, 7000);
    const filet = setTimeout(finir, 9000); // iOS oublie parfois « end »
    try {
      r = new Reco();
      r.lang = 'fr-FR'; r.interimResults = true; r.maxAlternatives = 5;
      r.onresult = e => {
        const d = e.results[e.results.length - 1];
        entendu = Array.from(d, a => a.transcript.trim()).filter(Boolean);
        if (d.isFinal) finir();
      };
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

function chateau() {
  const f = ETAPES.map((e, i) => {
    const [x, y] = [[118, 178], [168, 130], [218, 86], [268, 130], [318, 178], [218, 150]][i];
    return `<path class="fenetre ${etat.faits[e.id] ? 'allumee' : ''}" d="M${x - 11} ${y + 32}v-22a11 11 0 0 1 22 0v22Z"/>`;
  }).join('');
  return `<svg class="chateau" viewBox="0 0 436 300" role="img" aria-label="Le château">
    <path d="M-900 262H0q110-50 218-22t218-14h900v74H-900Z" fill="#fffdf8"/>
    <g fill="#8f7fc4"><path d="M94 160h52v110H94zM290 160h52v110h-52z"/></g>
    <g fill="#a798d8"><path d="M144 112h48v158h-48zM244 112h48v158h-48z"/></g>
    <path d="M190 68h56v202h-56z" fill="#b9acE3"/>
    <g fill="#c8195f"><path d="m86 162 32-52 32 52ZM286 162l32-52 32 52Z"/></g>
    <g fill="#e2557f"><path d="m136 114 32-56 32 56ZM236 114l32-56 32 56Z"/></g>
    <path d="m180 70 38-64 38 64Z" fill="#c8195f"/>
    <path d="M200 270v-32a18 18 0 0 1 36 0v32Z" fill="#7a3b2e"/>
    ${f}<path d="M-900 300v-14H20q198-44 396 0h920v14Z" fill="#ece6f8"/></svg>`;
}

function accueil() {
  partie++; taire(); fermerMicro(); reconnaitre.arret?.();
  const suivante = ETAPES.find(e => !etat.faits[e.id]);
  app.innerHTML = `<div class="accueil">
    <div class="haut"><h1>Le château des sons</h1><button class="discret" id="parents">Parents</button></div>
    <div class="scene">${chateau()}<button class="heroine" aria-label="Écouter la princesse">${PRINCESSE}</button></div>
    <nav class="etapes">${ETAPES.map((e, i) => `<button class="etape ${e === suivante ? 'suivante' : ''}" data-i="${i}"><b>${e.signe}</b><span>${e.titre}</span></button>`).join('')}</nav>
  </div>`;
  app.querySelector('.heroine').onclick = () => dire(PHRASES.bonjour, .95);
  app.querySelector('#parents').onclick = garde;
  app.querySelectorAll('.etape').forEach(b => b.onclick = () => jouer(ETAPES[b.dataset.i]));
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
    vivant,
  };
  try {
    const verifie = await JEUX[etape.jeu](j, etape);
    vivant();
    etat.faits[etape.id] = (etat.faits[etape.id] || 0) + 1; garder();
    recompense(verifie !== false);
  } catch (e) { if (!(e instanceof Quitte)) { console.error(e); accueil(); } }
}

// verifie : faux si le jeu n'a pas pu contrôler les réponses, il ne félicite alors pas la lecture
function recompense(verifie) {
  partie++; fermerMicro(); carillon([523, 659, 784, 1047]);
  app.innerHTML = `<div class="recompense"><svg class="heroine" viewBox="0 0 200 240"><use href="#princesse"/></svg><h2>${verifie ? 'Bravo !' : 'Terminé !'}</h2><button class="gros">Voir le château</button></div>`;
  app.querySelector('button').onclick = accueil;
  dire(verifie ? PHRASES.fini : PHRASES.termine, .95);
}

/* ---------- Les jeux ---------- */
const lettres = mot => MOTS[mot].syl.flat().join('');
function dessinerMot(mot, aide) {
  return `<div class="mot aide-${aide}" style="--n:${Math.max(4, mot.length)}" aria-label="${mot}">${MOTS[mot].syl.map(s =>
    `<span class="syl">${s.map(g => `<span class="son ${g.length > 1 ? 'double ' + aide : ''}">${g}</span>`).join('')}</span>`).join('')}</div>`;
}
function bouton(parent, html, classe, nom) {
  const b = document.createElement('button'); b.innerHTML = html; b.className = classe;
  if (nom) b.setAttribute('aria-label', nom);
  parent.append(b); return b;
}
const clic = b => new Promise(r => { b.onclick = r; });

const JEUX = {
  async karaoke(j, { mots }) {
    j.points(0, mots.length);
    let reconnait = etat.reconnaissance && !!Reco;
    let aMicro = await j.attendre(ouvrirMicro());
    const lu = bouton(j.actions, "J'ai lu", 'gros');
    lu.style.visibility = 'hidden';
    j.plateau.innerHTML = `<p class="image"></p><div class="zone"></div><div class="ecoute">${ICONES.micro}</div>`;
    const oreille = j.plateau.querySelector('.ecoute'), image = j.plateau.querySelector('.image');

    // L'enfant lit : on avance quand il a parlé, ou quand il touche « J'ai lu ».
    const aToi = async () => {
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

    const montrer = (mot, aide) => {
      image.textContent = ''; image.classList.remove('la');
      j.plateau.querySelector('.zone').innerHTML = dessinerMot(mot, aide);
      return [...j.plateau.querySelectorAll('.syl')];
    };
    const montrerImage = mot => { if (MOTS[mot].img) { image.textContent = MOTS[mot].img; image.classList.add('la'); } };

    // Avec reconnaissance : l'enfant touche le micro et lit le mot entier, le jeu vérifie.
    const verifier = async mot => {
      const b = bouton(j.actions, ICONES.micro, 'gros rond', 'Parler');
      await j.attendre(clic(b));
      taire(); fermerMicro(); // iOS n'accepte qu'une écoute à la fois
      b.classList.add('ecoute-active');
      const r = await j.attendre(reconnaitre(mot));
      b.remove(); reveillerSon();
      return r;
    };

    const file = mots.map(([mot, aide]) => ({ mot, aide, repris: false }));
    let fait = 0, premier = true, tour = 0, reconnus = 0;
    while (file.length) {
      const q = file.shift(), { mot, aide } = q;
      let syl = montrer(mot, aide);

      // 1. Syllabe par syllabe, dans tous les modes.
      aMicro = await j.attendre(ouvrirMicro());
      if (premier) { premier = false; syl.forEach(s => s.classList.add('attente')); await j.consigne('karaoke'); }
      if (syl.length > 1) for (const [i, s] of syl.entries()) {
        syl.forEach((x, k) => { x.classList.toggle('attente', k > i); x.classList.toggle('active', k === i); });
        await aToi();
        await j.dire(MOTS[mot].syl[i].join(''), .7); // le modèle, pour se comparer
      }

      // 2. Le mot entier, vérifié si la reconnaissance est activée.
      if (reconnait) {
        syl.forEach(x => x.classList.remove('attente', 'active'));
        if (tour++ === 0) await j.consigne('lireMot');
        let r = await verifier(mot);
        if (r === 'autre' || r === 'rien') {
          await j.consigne('ensemble');
          syl = montrer(mot, 'bloc');
          for (const [i, s] of syl.entries()) {
            syl.forEach((x, k) => x.classList.toggle('active', k === i));
            await j.dire(MOTS[mot].syl[i].join(''), .7);
          }
          syl.forEach(x => x.classList.remove('active'));
          await j.consigne('relis');
          r = await verifier(mot);
        }
        if (r !== 'panne') {
          const bon = r === 'bon';
          if (bon) { reconnus++; carillon(); montrerImage(mot); await j.consigne('bienLu'); }
          else { rate(mot); await j.consigne('compare'); await j.dire(mot, .75); montrerImage(mot); }
          if (!bon && !q.repris) file.push({ mot, aide: 'bloc', repris: true }); else fait++;
          j.points(fait, fait + file.length);
          await j.pause(900);
          continue;
        }
        // Reconnaissance indisponible (refus, hors ligne…) : on continue sans juger.
        reconnait = false;
        aMicro = await j.attendre(ouvrirMicro());
        syl = montrer(mot, aide);
      }

      syl.forEach(x => { x.classList.remove('attente'); x.classList.add('active'); });
      await aToi();
      // Rien n'a été vérifié : on donne le modèle, sans féliciter.
      if (tour++ % 2 === 0) await j.consigne('compare');
      await j.dire(mot, .75);
      montrerImage(mot);
      j.points(++fait, fait + file.length);
      await j.pause(1100);
    }
    return reconnait && reconnus === mots.length; // « Bravo » final seulement si tout a été reconnu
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
          if (bouge < 12 && (/[aeiou]/.test(s) || voix.has(s))) dire(s, .8);
        };
        el.onclick = e => { if (e.detail === 0) res(); };
      }));
      if (n === 0) j.consigne('fusion').catch(() => {});
      await j.attendre(reunis);
      carillon();
      j.plateau.innerHTML = `<div class="reuni">${tout.replace('ou', '<em>ou</em>')}</div>`;
      if (n === 0) await j.consigne('copains'); else await j.dire(tout, .7);
      j.points(n + 1, paires.length);
      await j.pause(900);
    }
  },

  async chasse(j, { mots, son }) {
    j.points(0, mots.length);
    for (const [n, mot] of mots.entries()) {
      const cases = MOTS[mot].syl.flat().flatMap((g, i) => [...g].map((l, k) => ({ l, i, bon: g === son, debut: k === 0 })));
      j.plateau.innerHTML = `<div class="mot" style="--n:${Math.max(4, mot.length)}">${cases.map((c, k) => `<button class="lettre" data-k="${k}">${c.l}</button>`).join('')}</div>`;
      const b = [...j.plateau.querySelectorAll('.lettre')];
      let reste = new Set(cases.filter(c => c.bon).map(c => c.i));
      const trouve = new Promise(res => b.forEach((el, k) => {
        el.onclick = async () => {
          const c = cases[k];
          if (!c.bon) {
            el.classList.remove('non'); void el.offsetWidth; el.classList.add('non');
            rate(mot); j.consigne('chasseAide').catch(() => {}); return;
          }
          if (!reste.delete(c.i)) return;
          b.forEach((x, m) => { if (cases[m].i === c.i) x.classList.add('trouve', cases[m].debut ? 'debut' : 'fin'); });
          carillon([880]);
          await dire(son, .7);
          if (!reste.size) res();
        };
      }));
      if (n === 0) j.consigne('chasse').catch(() => {});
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
    const file = mots.map(m => ({ m, repris: false }));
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
      await j.dire(q.m, .75);
      if (!juste && !q.repris) file.push({ m: q.m, repris: true }); else fait++;
      j.points(fait, fait + file.length);
      await j.pause(600);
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
      if (bon(options[i])) { el.classList.add('bon'); carillon(); return res(); }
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

function aEnregistrer() {
  const s = new Set();
  for (const e of ETAPES) {
    e.paires?.forEach(p => p.forEach(x => s.add(x)));
    e.series?.forEach(p => p.forEach(x => s.add(x)));
    e.mots?.forEach(m => {
      const mot = Array.isArray(m) ? m[0] : m; s.add(mot);
      if (e.jeu === 'karaoke') MOTS[mot].syl.forEach(x => s.add(x.join('')));
    });
  }
  return [...s].sort((a, b) => a.length - b.length || a.localeCompare(b));
}

async function parents() {
  await voixPretes;
  const installe = navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  const rates = Object.entries(etat.rates).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const faits = ETAPES.filter(e => etat.faits[e.id]);
  app.innerHTML = `<div class="parents"><div class="haut"><h1>Espace parents</h1><button class="discret" id="retour">Retour au jeu</button></div>
    ${installe ? '' : `<section><h2>Jouer en plein écran</h2><p>Une fois installé, le jeu s'ouvre sans barre d'adresse ni liens.</p>
      <ol><li>iPad ou iPhone, dans Safari : touche Partager, puis « Sur l'écran d'accueil ». Android, dans Chrome : menu ⋮, puis « Ajouter à l'écran d'accueil ».</li>
      <li>Lance ensuite le jeu avec sa nouvelle icône.</li></ol></section>`}
    <section><h2>Rester dans le jeu</h2><p>Sur iPad, active l'Accès guidé (Réglages, Accessibilité), puis appuie trois fois sur le bouton supérieur ou principal dans le jeu. Sur Android, utilise l'épinglage d'écran.</p></section>
    <section><h2>Progrès</h2><p>${faits.length ? 'Étapes terminées : ' + faits.map(e => `${e.titre} (${etat.faits[e.id]})`).join(', ') + '.' : 'Aucune étape terminée pour le moment.'}</p>
      <p>${rates.length ? 'À revoir ensemble : ' + rates.map(([m, n]) => `<b>${m}</b> (${n})`).join(', ') + '.' : ''}</p>
      <button class="petit" id="effacer">Effacer les progrès</button></section>
    <section><h2>Micro</h2><label><input type="checkbox" id="micro" ${etat.micro ? 'checked' : ''}> Avancer quand l'enfant parle (karaoké)</label>
      <p>Le jeu entend qu'elle a parlé, mais ne vérifie pas si c'est juste. Sa voix n'est ni enregistrée ni envoyée.</p></section>
    <section><h2>Vérifier les mots lus</h2>${Reco ? `<label><input type="checkbox" id="reco" ${etat.reconnaissance ? 'checked' : ''}> Utiliser la reconnaissance vocale de l'appareil</label>
      <p>Le jeu écoute le mot entier et ne félicite que s'il le reconnaît. Attention : l'appareil peut envoyer sa voix à Apple ou à Google pour la reconnaître, et il corrige parfois tout seul un mot mal lu. Reste ton propre juge.</p>
      <p><button class="petit" id="essai">Essayer : dis « bijou »</button> <span id="resultat" aria-live="polite"></span></p>` : '<p>Cet appareil ou ce navigateur ne propose pas de reconnaissance vocale.</p>'}</section>
    <section><h2>Ta voix dans le jeu</h2><p>Enregistre les sons toi-même : ils remplacent la voix du jeu. Pour m, l et j, tiens le son (« mmm », pas « ème »). Tout reste sur cet appareil.</p>
      ${aEnregistrer().map(s => `<div class="ligne" data-s="${s}"><b>${s}</b><button class="petit ecouter">Écouter</button><button class="petit prendre">${voix.has(s) ? 'Refaire' : 'Enregistrer'}</button><button class="petit oter" ${voix.has(s) ? '' : 'hidden'}>Ôter</button></div>`).join('')}</section></div>`;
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
    if (e.target.dataset.sur) { etat.faits = {}; etat.rates = {}; garder(); parents(); }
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
accueil();
