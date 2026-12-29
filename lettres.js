// Les jeux des lettres : rencontrer une lettre, la tracer, la reconnaître, l'entendre dans un mot.
// Ils servent avant les premiers mots lus, et pour chaque nouvelle lettre.

// L'image d'un mot : un émoji, ou le dessin de l'histoire ou du décor.
const EN_DECOR = { moulin: 'moulin', ruche: 'ruche', sapin: 'sapins', fontaine: 'fontaine', nuage: 'nuages', pont: 'pont', tente: 'tente', cabane: 'cabane', buisson: 'buissons' };
const dessinDe = mot => PERSOS[mot]?.svg || DECORS[EN_DECOR[mot]] || '';
// Le même dessin dans la leçon, la constellation et le royaume.
const ALBUM = new Set('renard lune cygne fée serpent dauphin tigre zèbre gâteau koala coq hibou kiwi taxi château moulin ruche fontaine nuage tente cabane buisson bouche douche moto caribou avion île usine école'.split(' '));
const PAPIER = new Set('pont mouton cochon ballon bosquet moulinon abeille iris éléphant orange tortue lama mare mur ami rame bijou loulou cheval vache chat mouche chou roi voiture poire voile étoile sapin doudou'.split(' '));
function vignette(mot) {
  const dossier = ALBUM.has(mot) ? 'atelier' : PAPIER.has(mot) ? 'papier' : null;
  if (!dossier) return '';
  const nom = mot === 'doudou' ? 'ours' : mot.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return `<img class="vignette" draggable="false" alt="${mot}" src="${dossier}/${nom}.webp">`;
}
const symboles = new Map(Object.entries(MOTS).filter(([m,info])=>info.img && vignette(m)).map(([m,info])=>[info.img,m]));
symboles.set('🛶','rame');
function illustrerPhrase(s) {
  if(s.includes('|')) return Voyages.illustrer(s);
  for (const [symbole,mot] of symboles) s = s.replaceAll(symbole,vignette(mot));
  return s;
}
const imageDe = mot => vignette(mot) || MOTS[mot]?.img || (dessinDe(mot) && `<svg class="vignette" viewBox="0 0 200 200" aria-hidden="true">${dessinDe(mot)}</svg>`);
const grande = l => l.toLocaleUpperCase('fr');

// Le geste de chaque lettre, trait par trait, dans l'ordre et le sens de l'écriture (cadre 100 × 120, ligne du bas à 90).
const TRACES = {
  z: ['M32 42H68L32 90H68'],
  g: ['M70 52C60 34 28 38 28 66S60 98 70 78', 'M70 42V96C70 114 42 114 34 106'],
  k: ['M34 10V90', 'M66 42 36 68 68 90'],
  q: ['M70 52C60 34 28 38 28 66S60 98 70 78', 'M70 42V112'],
  h: ['M32 10V90', 'M32 60C38 36 70 36 70 60V90'],
  w: ['M20 42 35 90 50 48 65 90 80 42'],
  x: ['M30 42 70 90', 'M70 42 30 90'],
  e: ['M31 67H69C68 32 31 34 31 67S58 98 70 82'],
  y: ['M28 42 50 88', 'M72 42 44 112'],
  s: ['M67 50C58 38 34 40 35 54S68 64 67 78 40 96 31 82'],
  f: ['M66 15C52 8 44 16 44 30V90', 'M30 42H62'],
  v: ['M28 42 50 90 72 42'],
  n: ['M30 42V90', 'M30 60C36 36 70 36 70 60V90'],
  j: ['M56 42V96C56 110 44 112 36 108', 'M56 20V26'],
  p: ['M32 42V112', 'M32 56C42 36 74 38 74 66S42 98 32 78'],
  t: ['M46 20V76C46 90 56 92 66 88', 'M30 42H64'],
  c: ['M70 52C58 36 30 40 30 66S58 96 70 80'],
  b: ['M32 10V90', 'M32 56C42 36 74 38 74 66S42 98 32 76'],
  d: ['M68 52C58 34 26 38 26 66S58 98 68 78', 'M68 10V90'],
  a: ['M71 52C62 36 28 36 28 65S62 94 71 78', 'M72 40V90'],
  é: ['M29 65H71C71 30 29 31 29 65S57 97 70 80', 'M63 12 49 28'],
  i: ['M50 42V90', 'M50 20V26'],
  o: ['M52 40C18 38 18 92 50 91S84 42 52 40'],
  u: ['M30 42V70C30 97 70 97 70 68', 'M70 42V90'],
  l: ['M50 10V90'],
  m: ['M20 42V90', 'M20 58C24 36 50 34 50 58V90', 'M50 58C54 36 80 34 80 58V90'],
  r: ['M36 42V90', 'M36 62C40 44 54 38 68 45'],
};

const JEUX_LETTRES = {
  // Plusieurs petits jeux à la file.
  async suite(j, { parts }) {
    let verifie;
    for (const [k, [jeu, reste]] of parts.entries()) {
      j.points(k, parts.length); j.actions.innerHTML = '';
      verifie = await JEUX[jeu]({ ...j, points: () => {} }, reste);
    }
    j.points(parts.length, parts.length);
    return verifie;
  },

  // La lettre se présente : « i… comme… iris », avec de vrais silences. Le jeu suivant redit le son : ne pas le répéter à la fin.
  async lettres(j, { cartes }) {
    j.points(0, cartes.length);
    for (const [n, [l, mot]] of cartes.entries()) {
      let vu = false; const lettreDuMot = mot.split('').map(x => { if (x !== l || vu) return x; vu = true; return `<em>${x}</em>`; }).join('');
      j.plateau.innerHTML = `<div class="carte-lettre"><button class="grande-lettre" aria-label="Écouter ${l}"><b>${l}</b><i>${grande(l)}</i></button><button class="mot-image" hidden aria-label="${mot}">${imageDe(mot)}<span>${lettreDuMot}</span></button></div>`;
      const [g, m] = j.plateau.querySelectorAll('button');
      await j.dire(l, .7);
      j.consigne('toucheLettre').catch(() => {});
      await j.attendre(clic(g));
      animer(g, 'pousse-lettre', 500); etincelles(8);
      if (l === 'h') { await j.consigne('estMuette'); await j.pause(300); }
      else { await j.dire(l, .7); await j.pause(450); await j.dire(PHRASES.comme, .75); await j.pause(450); }
      m.hidden = false;
      await j.dire(mot, .75); await j.pause(500);
      g.onclick = () => dire(l, .7);
      j.consigne('toucheImage').catch(() => {});
      await j.attendre(clic(m));
      carillon([660, 880]);
      await j.dire(mot, .75);
      j.points(n + 1, cartes.length);
      await j.pause(700);
    }
  },

  // Tracer la lettre du doigt. On peut lever le doigt et reprendre ; à côté du chemin, rien ne se perd.
  async trace(j, { lettres }) {
    j.points(0, lettres.length);
    for (const [n, l] of lettres.entries()) {
      j.plateau.innerHTML = `<svg class="ardoise" viewBox="0 0 100 120" role="img" aria-label="Trace la lettre ${l}"><path class="ligne-b" d="M4 90H96M4 40H96"/>${TRACES[l].map(d => `<path class="creux" d="${d}"/>`).join('')}${TRACES[l].map(d => `<path class="encre" d="${d}"/>`).join('')}<path class="fleche" d="M5 0 0-4.200V-1.500H-5V1.500H0V4.200Z"/><circle class="depart" r="6.500"/></svg>`;
      const svg = j.plateau.querySelector('.ardoise'), encres = [...svg.querySelectorAll('.encre')], depart = svg.querySelector('.depart'), fleche = svg.querySelector('.fleche');
      encres.forEach(e => { const t = e.getTotalLength(); e.style.strokeDasharray = `${t} ${t + 40}`; e.style.strokeDashoffset = t; e.style.visibility = 'hidden'; });
      await j.dire(l, .7);
      j.consigne(n ? 'traceEncore' : 'trace').catch(() => {});
      for (const e of encres) {
        const total = e.getTotalLength(); let fait = 0;
        const montrer = () => {
          const p = e.getPointAtLength(fait), q = e.getPointAtLength(Math.min(total, fait + 2)), o = e.getPointAtLength(Math.max(0, fait - 2)), a = Math.atan2(q.y - o.y, q.x - o.x) * 57.3;
          e.style.visibility = fait ? 'visible' : 'hidden'; e.style.strokeDashoffset = total - fait;
          depart.setAttribute('transform', `translate(${p.x} ${p.y})`); fleche.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${a})`);
        };
        montrer(); svg.append(depart, fleche);
        await j.attendre(new Promise(res => {
          let tient = false;
          const suivre = x => {
            const m = svg.getScreenCTM().inverse(), d = new DOMPoint(x.clientX, x.clientY).matrixTransform(m);
            // Le trait avance jusqu'au point du chemin le plus proche du doigt, juste devant : impossible de couper à travers la lettre.
            let mieux = 0, ecart = 15;
            for (let s = 0; s <= 16 && fait + s <= total; s++) { const p = e.getPointAtLength(fait + s), k = Math.hypot(p.x - d.x, p.y - d.y); if (k <= ecart) { ecart = k; mieux = s; } }
            fait += mieux; montrer();
            if (total - fait < 6) { fait = total; montrer(); svg.onpointerdown = svg.onpointermove = svg.onpointerup = svg.onpointercancel = null; res(); }
          };
          svg.onpointerdown = x => { x.preventDefault(); try { svg.setPointerCapture(x.pointerId); } catch { /* pointeur déjà levé */ } tient = true; suivre(x); };
          svg.onpointermove = x => { if (tient) for (const y of x.getCoalescedEvents?.().length ? x.getCoalescedEvents() : [x]) { if (svg.onpointermove) suivre(y); } };
          svg.onpointerup = svg.onpointercancel = () => { tient = false; };
        }));
        carillon([660 + 110 * encres.indexOf(e)]);
      }
      depart.remove(); fleche.remove(); svg.classList.add('finie'); carillon(); etincelles();
      await j.dire(l, .7);
      j.points(n + 1, lettres.length);
      await j.pause(600);
    }
  },

  // Retrouver une lettre parmi celles qui lui ressemblent.
  async cherche(j, { grilles }) {
    j.points(0, grilles.length);
    for (const [n, [l, autres]] of grilles.entries()) {
      const cases = melange([l, l, l, ...autres]);
      j.plateau.innerHTML = `<div class="modele">${l}</div><div class="grille">${cases.map((c, i) => `<button data-i="${i}">${c}</button>`).join('')}</div>`;
      let reste = 3;
      const tout = new Promise(res => j.plateau.querySelectorAll('.grille button').forEach(b => {
        b.onclick = () => {
          if (b.textContent !== l) { animer(b, 'non', 400); dire(l, .7); return; }
          b.disabled = true; b.classList.add('bon'); carillon([660 + 110 * (3 - reste)]); etincelles(6); dire(l, .7);
          if (!--reste) res();
        };
      }));
      (async () => { if (n === 0) await j.consigne('cherche'); else j.montrer(PHRASES.cherche); await j.dire(l, .7); })().catch(() => {});
      await j.attendre(tout);
      await j.pause(900);
      j.points(n + 1, grilles.length);
    }
  },

  // La petite lettre et la grande : a et A.
  async majuscules(j, { series }) {
    j.points(0, series.length);
    for (const [n, s] of series.entries()) {
      await choisir(j, melange(s), x => x === s[0], grande, async faux => { rate(s[0]); await j.dire(faux, .7); }, async () => { if (n === 0) await j.consigne('majuscules'); await j.dire(s[0], .7); }, `<div class="modele">${s[0]}</div>`);
      await j.dire(s[0], .7);
      j.points(n + 1, series.length);
      await j.pause(500);
    }
  },

  // Quel mot commence par ce son ? Le jeu nomme chaque image.
  async debut(j, { series }) {
    j.points(0, series.length);
    for (const [n, [l, ...mots]] of series.entries()) {
      const file = melange(mots);
      let choisi = false;
      const nommer = async () => {
        await j.consigne('debut'); await j.dire(l, .7);
        for (const m of file) { if (choisi) return; const b = j.plateau.querySelector(`[data-i="${file.indexOf(m)}"]`); animer(b, 'nomme', 900); await j.dire(m, .75); await j.pause(200); }
      };
      const encore = bouton(j.actions, ICONES.son, 'gros rond', 'Réécouter'); encore.onclick = () => nommer().catch(() => {});
      const juste = await choisir(j, file, x => x === mots[0] && (choisi = true), imageDe, async faux => { rate(l); await j.dire(faux, .75); await j.consigne('debut'); await j.dire(l, .7); }, nommer, `<div class="modele">${l}</div>`);
      encore.remove(); if (juste) acquis(l);
      await j.dire(mots[0], .75);
      j.points(n + 1, series.length);
      await j.pause(500);
    }
  },

  // Les tout petits mots, reconnus d'un coup d'œil : un, une, le, la.
  async outils(j, { mots }) {
    j.plateau.innerHTML = `<div class="outils">${mots.map(m => `<button>${m}</button>`).join('')}</div>`;
    const restent = new Set(mots), b = [...j.plateau.querySelectorAll('button')];
    j.consigne('petitsMots').catch(() => {});
    await j.attendre(new Promise(res => b.forEach((el, i) => {
      el.onclick = async () => { animer(el, 'nomme', 900); el.classList.add('bon'); restent.delete(mots[i]); await dire(mots[i], .7); if (!restent.size) res(); };
    })));
    carillon(); await j.pause(500);
  },

  // Construire un grand mot : p + i, r + a, t + e, puis les trois morceaux s'accrochent. Le jeu ne dit pas le mot : c'est à elle de le lire.
  async construire(j, { mot }) {
    const syl = MOTS[mot].syl;
    await JEUX.fusion(j, { simple: true, paires: syl.filter(s => s.length === 2 && !finMuette(s)).map(s => [...s.map(lisible), sylTexte(s)]) });
    j.plateau.innerHTML = `<div class="blocs">${syl.map(s => `<button>${avecMuettes(s)}</button>`).join('')}</div>`;
    const b = [...j.plateau.querySelectorAll('.blocs button')];
    j.consigne('morceaux').catch(() => {});
    for (const [i, el] of b.entries()) {
      el.classList.add('appelle');
      await j.attendre(new Promise(res => b.forEach((x, k) => { x.onclick = () => (k === i ? res() : k > i && animer(x, 'non', 400)); })));
      el.classList.remove('appelle'); el.classList.add('pose'); carillon([660 + i * 110]);
      await j.dire(sonBref(syl[i]), .7);
    }
    j.plateau.querySelector('.blocs').classList.add('accroches'); carillon(); etincelles();
    await j.consigne('grandMot'); await j.pause(300);
  },

  // La lettre qu'on n'entend pas : elle devient grise, comme toutes les lettres muettes du jeu.
  async muette(j, { mots }) {
    j.points(0, mots.length);
    for (const [n, mot] of mots.entries()) {
      const sons = MOTS[mot].syl.flat();
      j.plateau.innerHTML = `<p class="image la">${imageDe(mot)}</p><div class="choix-muette">${sons.map((g, i) => `<button data-i="${i}">${lisible(g)}</button>`).join('')}</div>`;
      const b = [...j.plateau.querySelectorAll('.choix-muette button')];
      const demander = async () => { await j.dire(mot, .75); if (n === 0) await j.consigne('trouveMuette'); else j.montrer(PHRASES.trouveMuette); };
      const encore = bouton(j.actions, ICONES.son, 'gros rond', 'Réécouter'); encore.onclick = () => demander().catch(() => {});
      demander().catch(() => {});
      await j.attendre(new Promise(res => b.forEach((el, i) => {
        el.onclick = async () => {
          if (sons[i][0] === '_') { b.forEach(x => { x.onclick = null; }); el.classList.add('muette-la'); carillon(); etincelles(); return res(); }
          animer(el, 'non', 400);
          try { await j.dire(mot, .75); } catch { /* partie quittée */ }
        };
      })));
      encore.remove(); await j.dire(mot, .75);
      j.points(n + 1, mots.length);
      await j.pause(700);
    }
  },

  // Dans quelle syllabe est le son ? Chaque arc est une syllabe ; la bonne s'ouvre et montre ses lettres.
  async syllabe(j, { series }) {
    j.points(0, series.length);
    for (const [n, [l, mot]] of series.entries()) {
      const syl = MOTS[mot].syl;
      j.plateau.innerHTML = `<div class="ou-est"><div class="modele">${l}</div><p class="image la">${imageDe(mot)}</p></div><div class="arcs">${syl.map((s, i) => `<button data-i="${i}" aria-label="Syllabe ${i + 1}"><span>${s.map(g => (lisible(g) === l ? `<em>${l}</em>` : avecMuettes([g]))).join('')}</span></button>`).join('')}</div>`;
      const b = [...j.plateau.querySelectorAll('.arcs button')];
      const trouve = new Promise(res => b.forEach((el, i) => {
        el.onclick = async () => {
          if (syl[i].includes(l)) { b.forEach(x => { x.onclick = null; }); el.classList.add('ouverte', 'bon'); carillon(); etincelles(); return res(); }
          rate(l); animer(el, 'non', 400);
          try { await j.dire(sonBref(syl[i]), .7); await j.dire(l, .7); } catch { /* partie quittée */ }
        };
      }));
      const demander = async () => {
        if (n === 0) await j.consigne('syllabe'); else j.montrer(PHRASES.syllabe);
        await j.dire(l, .7); await j.dire(mot, .75);
        for (const [i, s] of syl.entries()) { if (b[i].classList.contains('bon') || b.some(x => x.classList.contains('bon'))) return; animer(b[i], 'nomme', 900); await j.dire(sonBref(s), .7); }
      };
      const encore = bouton(j.actions, ICONES.son, 'gros rond', 'Réécouter'); encore.onclick = () => demander().catch(() => {});
      demander().catch(() => {});
      await j.attendre(trouve);
      encore.remove(); await j.pause(300);
      for (const [i, s] of syl.entries()) { b[i].classList.add('ouverte'); await j.dire(sonBref(s), .7); }
      await j.dire(mot, .75);
      j.points(n + 1, series.length);
      await j.pause(800);
    }
  },
};

// Dans l'histoire des voyelles, on ne lit pas encore de mot : la bonne lettre fait apparaître le personnage.
async function choisirLettre(j, carte, { dit, lettre, parmi, mot, trou }) {
  const lecteur = [...carte.childNodes]; // la zone où se lisent les mots : remise en place après le choix
  // Le mot est écrit, avec la lettre à trouver en couleur : « iris » pour le début, « tortue » pour la fin. Le toucher le fait réentendre.
  const ou = /à la fin/.test(dit) ? mot.lastIndexOf(lettre) : mot.indexOf(lettre), suite = mot.slice(ou + lettre.length);
  j.encore = trou ? [dit, PHRASES.trou, mot] : [dit, mot];
  carte.innerHTML = `${trou ? `<p class="a-trou">${trou[0]}<b></b>${trou[1]}</p>` : `<button class="a-trou mot-aide" aria-label="Réécouter le mot">${mot.slice(0, ou)}<b class="plein">${lettre}</b>${ou && suite ? `<i>${suite}</i>` : suite}</button>`}<div class="lettres-conte">${melange(parmi).map(l => `<button data-l="${l}">${l}</button>`).join('')}</div>`;
  let juste = true;
  if (trou) (async () => { await j.consigne('trou'); await j.dire(mot, .75); })().catch(() => {});
  else { carte.querySelector('.mot-aide').onclick = () => { if (!document.body.classList.contains('parle')) dire(mot, .75); }; j.dire(mot, .75).catch(() => {}); }
  // Elle hésite : la princesse répète, deux fois au plus.
  let rappels = 0; const rappel = setInterval(() => { if (!carte.isConnected || rappels++ >= 2) clearInterval(rappel); else j.redire(); }, 14000);
  await j.attendre(new Promise(res => carte.querySelectorAll('.lettres-conte button').forEach(b => {
    b.onclick = async () => {
      if (b.dataset.l === lettre) { clearInterval(rappel); carte.querySelectorAll('button').forEach(x => { x.onclick = null; }); b.classList.add('bon'); carillon(); etincelles(); return res(); }
      juste = false; b.disabled = true; animer(b, 'non', 400);
      if (trou) { const v = carte.querySelector('.a-trou b'); v.textContent = lettre; v.className = 'indice'; } // après une erreur, la réponse se devine en gris
      try { await j.dire(b.dataset.l, .7); await j.consigne('ecouteMot'); await j.dire(mot, .75); } catch { /* partie quittée */ }
    };
  })));
  await j.dire(lettre, .7);
  if (trou) { const b = carte.querySelector('.a-trou b'); b.textContent = lettre; b.className = 'plein'; carte.querySelector('.lettres-conte').remove(); await j.dire(mot, .75); await j.pause(500); }
  carte.replaceChildren(...lecteur);
  return juste;
}
