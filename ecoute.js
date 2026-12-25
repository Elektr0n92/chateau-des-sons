// Écoute intégrée : reconnaît un mot lu, sur l'appareil, sans rien envoyer.
// Moteur Vosk (vosk-browser 0.0.8) et modèle vosk-model-small-fr-0.22, licence Apache 2.0, rangés dans essai/.
// Le moteur choisit toujours le mot le plus proche dans la liste qu'on lui donne :
// chaque mot reçoit donc ses propres pièges, sinon « pire » ou « mota » passeraient pour « poire » et « moto ».

// Vrais mots proches : mêmes consonnes, autre voyelle, comme quand on déchiffre mal.
const PIEGES = {
  lama: 'limer limon lame', moto: 'métaux météo mater matou mouton photo manteau monter mettez', ami: 'mamie amas ému mis émis',
  mou: 'mais me ma moi mot mieux mue mis', loulou: 'lilas lala lulu lolo', bijou: 'bougie bouger beige bisou bocaux',
  doudou: 'dodo dada dédé dodu toutou', coucou: 'coco caca cocu kiki cocotte', caribou: 'carreau crabe carabine calibre corbeau',
  chou: 'chaud chat chez chut choix chien joue', chat: 'chou chaud chez choix chut chien cas', vache: 'va hache lâche vague biche riche fiche poche bouche',
  mouche: 'moche mâche mèche miches bouche louche', cheval: 'chevaux cheveux avale chevelu', bouche: 'biche bâche bûche boche bêche mouche',
  douche: 'dèche doute douze mouche bouche louche', roi: 'rat rue riz rot raie roue rond loi', moi: 'ma mais mot mou me mis mue loi',
  toi: 'ta tu tes tôt tout te taille', poire: 'pire porc pour père peur par pur boire poil foire voir',
  étoile: 'toile étale hôtel utile étole', voiture: 'toiture voilure voir vautour', voile: 'ville vol val voir poil toile vole',
};
// Mots inventés en déchiffrant : une syllabe change. [syllabes justes, remplaçantes de chaque syllabe],
// écrites avec des mots que le moteur connaît.
const INVENTES = {
  lama: [['la', 'mas'], ['lit lot loup lu les le', 'mis mot mou mue mes me']],
  moto: [['mot', 'tôt'], ['ma mi mou mue mes me', 'ta tee tout tu tes te ton']],
  ami: [['a', 'mis'], ['oh ou eu et', 'mas mot mou mue mes me']],
  loulou: [['loup', 'loup'], ['la lit lot lu les le', 'la lit lot lu les le']],
  bijou: [['bi', 'joue'], ['bas beau bout bu bé', 'jas gi jo jus je g']],
  doudou: [['doux', 'doux'], ['da dis dos du dé de', 'da dis dos du dé de']],
  coucou: [['coup', 'coup'], ['cas qui co cul que', 'cas qui co cul que']],
  caribou: [['cas', 'riz', 'bout'], ['co qui coup cul', 'rat rot roux rue ré', 'bas bi beau bu bé']],
  cheval: [['che', 'val'], ['chat chaud chou', 'vol ville va vous vu vie veut']],
  étoile: [['et', 'toile'], ['a ou y', 'tout tôle étole tous']],
  voiture: [['voix', 'turent'], ['va vie vos vous vue', 'ta tee tôt tout tu te tard tour']],
};
// Autres mots du jeu et syllabes courantes, communs à toutes les écoutes.
const COMMUNS = 'lama moto ami mou loulou bijou doudou coucou caribou chou chat vache mouche cheval bouche douche roi moi toi poire étoile voiture voile mouton boulot cochon cloche noisette la ma lou lot lu mu joue jus chie cou cas voix poids tu riz bi beau che va mot eau eu oh u o i a jo ju jeu ri ro hache patate maman papa';

// art : petit mot lu devant (« des étoiles »). Les pièges le reçoivent aussi, sinon il ferait pencher vers le bon mot.
function grammaire(mot, art = '') {
  const [justes, autres] = INVENTES[mot] || [[], []];
  const suites = autres.flatMap((l, i) => l.split(' ').map(x => justes.map((s, k) => (k === i ? x : s)).join(' ')));
  const proches = [mot, ...PIEGES[mot].split(' '), justes.join(' '), ...suites].filter(Boolean);
  return [...new Set([...proches, ...(art ? [art, ...proches.map(x => art + ' ' + x)] : []), ...COMMUNS.split(' ')])].concat('[unk]');
}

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
  // S'arrête dès que le mot est reconnu, 1,8 s après une autre réponse, ou après 10 s de silence.
  ecouter(mot, ctx, flux, surNiveau = () => {}, art = '') {
    return new Promise(res => {
      let r, source, relais, horloge, fini = false, finVoix = 0, fort = 0;
      const textes = [], conf = [], debut = performance.now();
      const finir = v => {
        if (fini) return;
        fini = true; clearInterval(horloge); this.arret = null; surNiveau(0);
        try { source?.disconnect(); relais?.disconnect(); r?.remove(); } catch { /* déjà arrêté */ }
        const sur = conf.length ? Math.min(...conf) : 0;
        if ((v === 'autre' && sur < .7) || (v === 'bon' && sur < .6)) v = 'doute'; // hésitation : ni bravo, ni faute
        res({ verdict: v, entendu: textes.join(' ').replaceAll('[unk]', '?') });
      };
      this.arret = () => finir('rien');
      try {
        r = new this.modele.KaldiRecognizer(ctx.sampleRate, JSON.stringify(grammaire(mot, art))); r.setWords(true);
        r.on('result', e => {
          if (fini || !e.result.text) return;
          textes.push(e.result.text); (e.result.result || []).forEach(m => conf.push(m.conf));
          if (memeMot(textes.join(' '), mot)) finir('bon');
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
        if (textes.length && t - finVoix > 1800) finir('autre');
        else if (!textes.length && fort > 1 && t - finVoix > 3500) finir('autre');
        else if (t - debut > 20000 || (!fort && t - debut > 10000)) finir(textes.length || fort > 1 ? 'autre' : 'rien');
      }, 100);
    });
  },
};
