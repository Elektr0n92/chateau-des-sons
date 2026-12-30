// Écoute intégrée : reconnaît un mot lu, sur l'appareil, sans rien envoyer.
// Moteur Vosk (vosk-browser 0.0.8) et modèle vosk-model-small-fr-0.22, licence Apache 2.0, rangés dans essai/.
// Le moteur choisit toujours le mot le plus proche dans la liste qu'on lui donne :
// chaque mot reçoit donc ses propres pièges, sinon « pire » ou « mota » passeraient pour « poire » et « moto ».

// Vrais mots proches : mêmes consonnes, autre voyelle, comme quand on déchiffre mal.
// Sans « lolo » ni « dodo » : le moteur les écrit pour des « loulou » et « doudou » bien lus.
const PIEGES = {
  lama: 'limer limon lame', moto: 'métaux météo mater matou mouton photo manteau monter mettez', ami: 'mamie amas ému mis émis',
  rame: 'rime rhume lame âme arme rome rhum rare larme', salami: 'salle samedi salade sali tsunami solide',
  mou: 'mais me ma moi mot mieux mue mis', loulou: 'lilas lala lulu', bijou: 'bougie bouger beige bisou bocaux',
  doudou: 'dada dédé dodu toutou', coucou: 'coco caca cocu kiki cocotte', caribou: 'carreau crabe carabine calibre corbeau',
  chou: 'chaud chat chez chut choix chien joue', chat: 'chou chaud chez choix chut chien cas', vache: 'va hache lâche vague biche riche fiche poche bouche',
  mouche: 'moche mâche mèche miches bouche louche', cheval: 'chevaux cheveux avale chevelu', bouche: 'biche bâche bûche boche bêche mouche',
  douche: 'dèche doute douze mouche bouche louche', roi: 'rat rue riz rot raie roue rond loi', moi: 'ma mais mot mou me mis mue loi',
  toi: 'ta tu tes tôt tout te taille', poire: 'pire porc pour père peur par pur boire poil foire voir',
  étoile: 'toile étale hôtel utile étole', voiture: 'toiture voilure voir vautour', voile: 'ville vol val voir poil toile vole',
  // Mots du ciel : ceux de plusieurs syllabes, mieux reconnus d'un seul tenant (ENTIERS), et leurs pièges.
  robot: 'rabot', rigolo: 'régal', cacao: 'coco', tomate: 'timide', cabane: 'cabine cabanon', pile: 'pale poil pull',
};
// Mots inventés en déchiffrant : une syllabe change. [syllabes justes, remplaçantes de chaque syllabe],
// écrites avec des mots que le moteur connaît.
const INVENTES = {
  lama: [['la', 'mas'], ['lit lot loup lu les le', 'mis mot mou mue mes me']],
  moto: [['mot', 'tôt'], ['ma mi mou mue mes me', 'ta tee tout tu tes te ton']],
  ami: [['a', 'mis'], ['oh ou eu et', 'mas mot mou mue mes me']],
  rame: [['rat', 'me'], ['riz rue roue ré la', 'mis mot ma le re']],
  salami: [['sa', 'la', 'mis'], ['si sous su se saut', 'lit lot loup lu les le', 'mas mot mou mue mes me']],
  loulou: [['loup', 'loup'], ['la lit lu les', 'la lit lot lu les']],
  bijou: [['bi', 'joue'], ['bas beau bout bu bé', 'jas gi jo jus je g']],
  doudou: [['doux', 'doux'], ['da dis dos du dé de', 'da dis dos du dé de']],
  coucou: [['coup', 'coup'], ['cas qui co cul que', 'cas qui co cul que']],
  caribou: [['cas', 'riz', 'bout'], ['co qui coup cul', 'rat rot roux rue ré', 'bas bi beau bu bé']],
  cheval: [['che', 'val'], ['chat chaud', 'vol ville va vous vu vie veut']],
  étoile: [['et', 'toile'], ['a ou y', 'tout tôle étole tous']],
  // Syllabe finale en « e », dite à part : « va… che », « voi… le ».
  vache: [['va', 'che'], ['vu vos vie vous', 'chie chat']],
  mouche: [['mou', 'che'], ['mot mue ma mis', 'chie chat']],
  bouche: [['bout', 'che'], ['beau bu bas bi', 'chie chat']],
  douche: [['doux', 'che'], ['dos du da dis', 'chie chat']],
  poire: [['poids', 're'], ['beau peu pas pis', 'riz rat rue']],
  voile: [['voix', 'le'], ['vu vos va vie', 'lit la lu']],
  voiture: [['voix', 'turent'], ['va vie vos vous vue', 'ta tee tôt tout tu te tard tour']],
};
// Autres mots du jeu et syllabes courantes, communs à toutes les écoutes.
const COMMUNS = 'lama salami rame moto ami mou loulou bijou doudou coucou caribou chou chat vache mouche cheval bouche douche roi moi toi poire étoile voiture voile mouton boulot cochon cloche noisette la ma lou lot lu mu joue jus chie cou cas voix poids tu riz bi beau che va mot eau eu oh u o i a jo ju jeu ri ro hache patate maman papa';

// Pièges en plusieurs morceaux, mesurés un par un.
const COUPES = {
  // « pirate », dit d'un trait, s'entend « pis rate » ; et « pirote », « pis rote ».
  pirate: ['pis rate', 'pas rate', 'pis rote', 'pas rote', 'pis rite', 'pu rate', 'pé rate'],
  voiture: ['voix tu re', 'voix ti re', 'va tu re'], salami: ['sol ami', 'sol la mis', 'sa mali', 'sa ma lit', 'cil ami'] };

// Les mots du ciel des lettres ne sont faits que de syllabes simples : leurs pièges se fabriquent tout seuls.
// Chaque syllabe s'écrit avec un mot que le moteur connaît ; on propose à sa place les autres voyelles, et les consonnes voisines.
const SIMPLES = {
  l: 'la lit lot lu les', m: 'ma mis mot mue mes', r: 'rat riz rot rue ré', s: 'sa si seau su ses', f: 'fa fit faut fut fée', v: 'va vie vos vu vé', n: 'na ni nos nu nez',
  p: 'pas pis peau pu pé', d: 'da dit dos du des', t: 'ta ti tôt tu tes', c: 'cas qui co cul quai', b: 'bas bi beau bu bé', j: 'jas gi jo jus je', z: 'za zi zoo zut zé', g: 'gars gui go gus gué',
};
// Celles qu'un enfant confond en lisant (b, d, p). Sans « t » à la place de « p » : l'oreille du moteur les confond déjà trop.
const VOISINES = { l: 'r', r: 'l', m: 'l', n: 'r', f: 'vzk', v: 'f', s: 'z', p: 'bd', b: 'dp', d: 'bp', t: 'dl', c: 'gls', j: 'l', z: 'jsf', g: 'j' };
// Un long mot dit d'un trait est mieux reconnu s'il est aussi proposé en entier ; un mot court, seulement en syllabes : « bébé » et « bé bé » se partageraient la confiance.
const ENTIERS = 'safari domino robot rigolo kimono cacao tomate cabane pile'.split(' ');
// Des mots bien différents, pour y ranger ce qui n'a rien à voir.
const AILLEURS = 'moto bijou loulou caribou vache bouche étoile voiture mouton cochon maman chaud oui';
function fabriquer(mot) {
  const son = (c, v) => (v === 'e' ? c + 'e' : SIMPLES[c]?.split(' ')['aioué'.indexOf(v)]); // « pi… ra… te »
  const syl = MOTS[mot].syl.map(s => s.filter(g => g[0] !== '_' || g === '_e').join('').replace('_', '').replace('k', 'c').replace('à', 'a'));
  return [syl.map(s => (s.length > 1 ? son(s[0], s[1]) : { o: 'eau', a: 'a' }[s])), syl.map(s => (s[1] === 'e' ? [son(s[0], 'a')] : s.length > 1
    ? [...[...'aioué'].filter(v => v !== s[1]).map(v => son(s[0], v)), ...[...VOISINES[s[0]]].map(c => son(c, s[1]))] : ['a', 'eau', 'eu', 'ou'].filter(x => x !== (s === 'o' ? 'eau' : 'a'))).join(' '))];
}

// art : petit mot lu devant (« des étoiles »). Les pièges le reçoivent aussi, sinon il ferait pencher vers le bon mot.
function grammaire(mot, art = '') {
  // Pour « mou » isolé, le grand vocabulaire attire les voix aiguës vers « mais » et « mis ».
  // Les reprises donnent du poids à la syllabe attendue sans accepter les voyelles voisines.
  if(mot==='œuf')return ['un','oeuf','oeuf oeuf','neuf','feu','eau','ou','où','loup','coup','cœur','houx','ou','eu','[unk]'];
  if (mot === 'mou' && !art) return [
    'mou', 'mou mou', 'mou mou mou', 'mot', 'mue', 'ma', 'mis', 'me', 'moi',
    'ou', 'lou', 'bou', 'chou', 'joue', 'mouton', 'mouche', 'moulin', 'maman', 'moto', '[unk]'
  ];
  const simple = !INVENTES[mot], [justes, autres] = INVENTES[mot] || (PIEGES[mot] && !MOTS[mot].hors && !ENTIERS.includes(mot) ? [[], []] : fabriquer(mot));
  // « loup loup » se prononce comme « loulou » : proposer les deux partage la confiance du moteur.
  const entier = mot === 'loulou' ? justes : [justes.join(' ')];
  const suites = autres.flatMap((l, i) => l.split(' ').map(x => justes.map((s, k) => (k === i ? x : s)).join(' ')));
  const proches = [...(simple && justes.length && !ENTIERS.includes(mot) ? [] : [mot]), ...(PIEGES[mot] || '').split(' '), ...entier, ...(COUPES[mot] || []), ...suites].filter(x => x && !(x === 'lame' && art === 'le')); // « le lama » s'entendait « le lame », qui ne se dit pas
  return [...new Set([...proches, ...(art ? [art, ...proches.map(x => art + ' ' + x)] : []), ...(simple && justes.length ? AILLEURS : COMMUNS).split(' ')])].concat('[unk]');
}

// « lou » étiré est parfois écrit « loulou » : s'il est bref, on attend un instant que rien ne vienne le contredire (« lou… la »).
const A_CONFIRMER = { loulou: .5 }, CONTREDIT = .9;

const Ecoute = {
  modele: null, preparation: null, poids: 48,

  async installee() {
    try { const c = await caches.open('essai-modele'); return !!(await c.match('essai/modele-fr.tar.gz') && await c.match('essai/vosk.js')); } catch { return false; }
  },
  // Télécharge une fois pour toutes ; surProgres reçoit un nombre entre 0 et 1.
  async installer(surProgres = () => {}) {
    const c = await caches.open('essai-modele');
    if (!await c.match('essai/vosk.js')) await c.add('essai/vosk.js');
    if (!await c.match('essai/modele-fr.tar.gz')) {
      const r = await fetch('essai/modele-fr.tar.gz');
      if (!r.ok) throw new Error('téléchargement impossible (' + r.status + ')');
      const total = 42155441, l = r.body.getReader(), bouts = []; let n = 0;
      for (;;) { const { done, value } = await l.read(); if (done) break; bouts.push(value); n += value.length; surProgres(Math.min(1, n / total)); }
      if (n !== total) throw new Error('téléchargement incomplet');
      await c.put('essai/modele-fr.tar.gz', new Response(new Blob(bouts)));
    }
  },
  async oublier() { await caches.delete('essai-modele').catch(() => {}); },

  // Charge le moteur en mémoire. Renvoie vrai s'il est prêt, faux sinon (le jeu continue alors sans juger).
  preparer() {
    if (this.coupee) return Promise.resolve(false); // version légère : le moteur prend environ 300 Mo de mémoire
    if (this.modele) return Promise.resolve(true);
    return this.preparation ||= (async () => {
      let url;
      try {
        if (!await this.installee()) return false;
        noter('écoute : chargement');
        const c = await caches.open('essai-modele');
        if (!window.Vosk) await new Promise((ok, non) => { const s = document.createElement('script'); s.src = 'essai/vosk.js'; s.onload = ok; s.onerror = () => non(new Error('moteur absent')); document.head.append(s); });
        url = URL.createObjectURL(await (await c.match('essai/modele-fr.tar.gz')).blob());
        this.modele = await Promise.race([Vosk.createModel(url, -1), new Promise((_, non) => setTimeout(() => non(new Error('préparation trop longue')), 60000))]);
        noter('écoute : prête');
        return true;
      } catch (e) { console.warn('Écoute indisponible :', e); return false; }
      finally { if (url) URL.revokeObjectURL(url); this.preparation = null; }
    })();
  },

  // Écoute un mot sur le flux du micro. Renvoie { verdict, entendu } :
  // 'bon', 'autre' (autre chose lu), 'doute' (pas assez sûr pour juger), 'rien' ou 'panne'.
  // Un enfant déchiffre lentement : tant que les syllabes entendues sont justes, on lui laisse 6 s pour dire la suivante.
  // S'arrête dès que le mot est complet, 2,5 s après une autre réponse, ou après 10 s de silence.
  ecouter(mot, ctx, flux, surNiveau = () => {}, art = '') {
    return new Promise(res => {
      let r, source, relais, horloge, fini = false, finVoix = 0, fort = 0, reserve = 0;
      const entendus = [], debut = performance.now();
      let lu = { fini: false, debut: false, sur: 0 };
      const finir = v => {
        if (fini) return;
        fini = true; clearInterval(horloge); this.arret = null; surNiveau(0);
        try { source?.disconnect(); relais?.disconnect(); r?.remove(); } catch { /* déjà arrêté */ }
        // Hésitation du moteur, ou mot juste mais inachevé : ni bravo, ni faute.
        if (v === 'autre' && (lu.fini || lu.debut || !entendus.length || Math.min(...entendus.map(e => e.sur)) < .7)) v = 'doute';
        retenir(mot, v, entendus);
        res({ verdict: v, entendu: entendus.map(e => e.mot).join(' ').replaceAll('[unk]', '?') });
      };
      this.arret = () => finir('rien');
      try {
        r = new this.modele.KaldiRecognizer(ctx.sampleRate, JSON.stringify(grammaire(mot, art))); r.setWords(true);
        // Une hypothèse intermédiaire ne donne pas de score. Quand le mot est
        // complet, demander son score à Vosk sans attendre sa longue fin de silence.
        let precedent = '', demande = false;
        r.on('partialresult', e => {
          if (fini || demande || reserve || !fort) return;
          const texte = e.result.partial || '';
          const stable = texte && texte === precedent;
          precedent = texte;
          if (!stable || performance.now() - finVoix < 240) return;
          // Seule la transcription finale fournit la durée et la confiance.
          const essai = texte.split(' ').map(mot => ({mot, sur:0, duree:Infinity}));
          if (suivre(entendus.concat(essai),mot).fini) {
            demande = true;
            r.retrieveFinalResult();
          }
        });
        r.on('result', e => {
          demande = false; precedent = '';
          if (fini || !e.result.text) return;
          const n = entendus.length;
          entendus.push(...(e.result.result || []).map((m, i, l) => ({ mot: m.word, sur: m.conf, duree: m.end - m.start, lie: !!i && m.start - l[i - 1].end < .1 })));
          lu = suivre(entendus, mot);
          if (reserve && !lu.fini) {
            if (entendus.slice(n).every(x => x.sur < CONTREDIT)) return finir('bon');
            reserve = 0;
          }
          // Une syllabe seule est plus dure à reconnaître qu'un mot : la moyenne peut être plus basse s'il y a plusieurs morceaux.
          if (lu.fini && lu.sur >= (entendus.length > 1 ? .4 : .55)) {
            if (entendus.length === 1 && entendus[0].duree < (A_CONFIRMER[mot] || 0) && lu.sur < .9) reserve = performance.now(); else finir('bon');
          }
          else if (art && entendus.at(-1)?.mot === art) lu.debut = true; // « une… », le mot arrive
        });
        relais = ctx.createScriptProcessor(4096, 1, 1); // ancien, mais accepté par tous les iPad
        relais.onaudioprocess = e => {
          if (fini) return;
          const d = e.inputBuffer.getChannelData(0), v = Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length);
          surNiveau(Math.min(1, v * 8));
          if (v > .015) { fort++; finVoix = performance.now(); }
          r.acceptWaveformFloat(new Float32Array(d), ctx.sampleRate);
        };
        source = ctx.createMediaStreamSource(flux); source.connect(relais); relais.connect(ctx.destination);
      } catch (e) { console.warn('Écoute en panne :', e); return finir('panne'); }
      horloge = setInterval(() => {
        const t = performance.now();
        if (reserve) { if (t - Math.max(reserve, finVoix) > 1200 || t - reserve > 5000) finir('bon'); return; }
        if (entendus.length && t - finVoix > (lu.debut && !lu.fini ? 6000 : 2500)) finir('autre');
        else if (!entendus.length && fort > 1 && t - finVoix > 4500) finir('autre');
        else if (t - debut > 30000 || (!fort && t - debut > 10000)) finir(entendus.length || fort > 1 ? 'autre' : 'rien');
      }, 100);
    });
  },
};
