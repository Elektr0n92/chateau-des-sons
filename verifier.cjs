// Lancer avec node verifier.cjs depuis le dossier du jeu.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const lire=f=>fs.readFileSync(f,'utf8');
const env=vm.createContext({console,assert,existe:fs.existsSync});
for(const f of ['sons','lecon','persos','ecoute','royaume','lettres','ciel','ruisseau','voyages','suites','escales','theatre','vie','etoiles','passages','albums'])
  vm.runInContext(lire(f+'.js'),env,{filename:f+'.js'});
const app=lire('app.js');
vm.runInContext(app.slice(app.indexOf('const sonner ='),app.indexOf('const NIVEAUX')).split('function niveaux')[0],env);
vm.runInContext('('+controle.toString()+')()',env);
vm.runInContext(`
  const etat={faits:{},rates:{},revisions:{}},melange=t=>[...t],garder=()=>{};
  const acquis=m=>{},rate=m=>{etat.rates[m]=1};
  assert.equal(Etoiles.serie().length,0);
  const premier=LECONS[0].etapes.find(e=>e.jeu==='images');
  etat.faits[premier.id]=1;
  assert(Etoiles.serie().every(q=>premier.mots.includes(q.nom)));
  for(const l of LECONS)for(const e of l.etapes)etat.faits[e.id]=1;
  const question=Etoiles.reserve().find(q=>q.nom==='chapeau');
  Etoiles.compter(question,false);
  assert.equal(Etoiles.serie()[0].nom,'chapeau');
  assert.equal(etat.revisions.chapeau.palier,0);
  Etoiles.compter(question,true);
  assert.equal(etat.revisions.chapeau.palier,1);
  assert.equal(Etoiles.serie().length,5);
`,env);
function controle(){
 const candidats=grammaire('mou');
 const accepte=t=>suivre(t.split(' ').map(mot=>({mot,sur:1,duree:.32})),'mou').fini;
 for(const t of ['mou','mou mou','mou mou mou'])assert(candidats.includes(t)&&accepte(t),t);
 for(const t of ['mot','mue','ma','mis','me','moi','ou','lou','chou','bou','mouton','mouche','moulin','[unk]']){
   assert(candidats.includes(t)&&!accepte(t),t);
 }
 const manques=new Set(),ids=new Set(),expositions=new Set();
 const voix=t=>{if(t&&!SONS[t])manques.add(t)};
 const connu=m=>{assert(MOTS[m],m);voix(m);assert.equal(MOTS[m].syl.flat().map(g=>g.replace('_','')).join(''),m)};
 function lecture(m){
   connu(m);
   for(const s of MOTS[m].syl){
     voix(s.map(g=>g.replace('_','')).join(''));
     for(const g of s)assert(g.startsWith('_')||expositions.has(g),m+' utilise '+g);
   }
 }
 function livre(e){
   if(Voyages.livres[e.decor])for(const {mot} of e.pas){
     assert(grammaire(mot).includes(mot),mot);
     assert(suivre([{mot,sur:1,duree:.6}],mot).fini,mot);
   }
   voix(e.debut);voix(e.fin);
   for(const p of e.pas){
     connu(p.mot);if(!p.lettre)lecture(p.mot);
     for(const t of [p.dit,p.suite,p.art,p.geste?.dit,p.geste?.puis])voix(t);
     if(p.parmi)assert(p.parmi.includes(p.lettre));
   }
 }
 Object.values(PHRASES).forEach(voix);
 for(const f of Object.values(SONS))assert(existe('sons/'+f),f);
 for(const l of LETTRES){const a=LETTRE[l];voix(a.ami);if(l!=='h')voix(l);for(const mots of a.mots||[])mots.forEach(voix)}
 let ciel=0;
 const prets=new Set();
 for(const c of CIEL){
  for(const l of c.lettres){
    prets.add(l);assert.equal(c.etapes[l].length,3);assert(TRACES[l],l);
    for(const e of c.etapes[l]){
      ciel++;
      for(const [jeu,o] of e.parts){
        assert(JEUX_LETTRES[jeu]||jeu==='oreille',jeu);
        if(jeu==='oreille')o.series.flat().forEach(voix);
        if(jeu==='debut')for(const [lettre,cible] of o.series)assert(cible.includes(lettre)||['i île','f éléphant'].includes(lettre+' '+cible),cible);
      }
    }
  }
  for(const e of [...Object.values(c.syllabes),...c.mots]){
    ciel++;
    for(const [jeu,o] of e.parts){
      if(jeu==='oreille')o.series.flat().forEach(voix);
      if(jeu==='fusion')for(const [a,b,r] of o.paires){assert.equal(a+b,r);[a,b,r].forEach(voix)}
      if(jeu==='karaoke')for(const [m,,options] of o.mots){
        connu(m);voix(options?.art);
        for(const s of MOTS[m].syl){
          voix(s.map(g=>g.replace('_','')).join(''));
          for(const g of s)assert(g.startsWith('_')||prets.has(g),e.id+' utilise '+g);
        }
      }
    }
  }
 }
 console.log(ciel,'étapes du ciel hors histoire');
 assert.equal(LECONS.length,ROYAUMES.length);
 let fusions=0,phrases=0;
 LECONS.forEach((l,i)=>{
   assert.equal(l.etapes.length,8);
   assert.equal(ROYAUMES[i].objets.length,7);
   ROYAUMES[i].objets.forEach(o=>voix(o[1]));
   for(const c of CIEL.slice(0,i===0?2:4))for(const lettre of c.lettres)expositions.add(lettre);
   for(const e of l.etapes){
    assert(!ids.has(e.id));ids.add(e.id);
    for(const [a,b,r] of e.paires||[]){
      assert.equal(a+b,r);[a,b,r].forEach(voix);fusions++;
      if(r===l.son)expositions.add(r);
      if(a==='ll')expositions.add(a);
    }
    if(e.jeu==='fusion'){
      const r=e.paires[0][2], annonce=PHRASES['copains-'+r];assert(annonce&&annonce.endsWith(r+' !'),r);
    }
    if(e.jeu==='chasse')for(const m of e.mots){connu(m);assert(MOTS[m].syl.flat().includes(l.son))}
    if(e.jeu==='karaoke')for(const [m] of e.mots)lecture(m);
    if(e.jeu==='images')e.mots.forEach(lecture);
    if(e.jeu==='oreille')e.series.flat().forEach(voix);
    if(e.jeu==='phrases')for(const [p,...choix] of e.phrases){
      for(const scene of choix)if(scene.includes('|'))assert.equal((illustrerPhrase(scene).match(/<img/g)||[]).length,2,scene);
      phrases++;assert.equal(new Set(choix).size,3);
      voix(p);for(const mot of p.toLowerCase().replace('.','').split(' ')){
        if(MOTS[mot])lecture(mot);else voix(mot)
      }
    }
    if(e.jeu==='conte')livre(e);
   }
 });
 livre(CIEL[0].conte);Suites.livres.forEach(livre);
 for(const [m,bon,mauvais] of [['mouton','mou ton','mou tôt'],['ballon','bas long','bas lot'],['cochon','co chon','co chaud'],['pont','pont','peau']]){
   const lu=t=>suivre(t.split(' ').map(mot=>({mot,sur:1,duree:.6})),m).fini;
   assert(grammaire(m).includes(m));assert(lu(m)&&lu(bon)&&!lu(mauvais),m);
 }
 console.log(ids.size,'étapes,',phrases,'phrases,',fusions,'fusions,',LECONS.length+1+Suites.livres.length+Escales.contes.length,'histoires guidées et cinq livres autonomes');
 const oeuf=t=>suivre(t.split(' ').map(mot=>({mot,sur:.95,duree:.5})),'œuf').fini;
 assert(oeuf('un neuf') && oeuf('un oeuf') && !oeuf('neuf') && !oeuf('eux'));
 for(const [i,[titre,...pages]] of Albums.livres.entries()){
   assert.equal(pages.length,9);
   pages.forEach((p,j)=>assert(existe(Albums.image(i,j))));
   for(const m of [titre,...pages].join(' ').toLowerCase().match(/\p{L}+/gu)){
     voix(m);assert.equal(Albums.aides[m]?.flat().join('').replaceAll('_',''),m);
   }
   for(const [, ...options] of Albums.questions[i])for(const m of options)assert(Albums.aides[m],m);
 }
 for(const atelier of Albums.ateliers)for(const [m,g] of atelier){
   assert(Albums.aides[m].flat().includes(g),m);voix(m);
 }
 for(const [i,e] of Escales.contes.entries()){
   Escales.textes[i].forEach(voix);
   for(const {mot} of e.pas){
     connu(mot);
     assert(grammaire(mot).includes(mot==='œuf'?'oeuf':mot),mot);
     assert(suivre([{mot,sur:1,duree:.65}],mot).fini,mot);
     assert(imageDe(mot),mot);
   }
   for(const [m,g,x,y] of Escales.lecons[i][2]){
     assert(m.includes(g));assert.equal(new Set([g,x,y]).size,3);
   }
 }
 assert.deepEqual([...manques],[]);
 for(const [phrase,a,b,c,fond] of [...Etoiles.pages,...Passages.pages]){
   assert(existe('papier/'+fond+'.webp'));
   assert.equal(new Set([a,b,c]).size,3);
   for(const m of phrase.toLowerCase().replace('.','').split(' '))assert(SONS[m],m);
   for(const duo of [a,b,c])assert.equal((illustrerPhrase(duo).match(/<img/g)||[]).length,2,duo);
   assert(a.split('|').every(m=>phrase.toLowerCase().includes(m)));
 }
 for(const t of Passages.voix.slice(1))assert(SONS[t],t);
 for(const [,,ms] of Passages.lecons)for(const [m,g,x,y] of ms){
   assert(m.includes(g)&&SONS[m]&&imageDe(m),m);
   assert.equal(new Set([g,x,y]).size,3);
 }
 for(const q of Etoiles.reserve(true)){
   assert(SONS[q.nom],q.nom);
   assert(new Set(q.options).size>=3,q.nom);
   if(q.type==='images')for(const m of q.options)assert(imageDe(m),m);
 }

}

// Une étape ne doit pas faire disparaître les repères choisis par le parent.
vm.runInContext(app.slice(app.indexOf('function aideLecture()'),app.indexOf('function bouton(')),env);
vm.runInContext(`
  const lecon=()=>({son:'ou'}), lisible=g=>g.replace('_','');
  for(const niveau of [1,2,3]){
    etat.niveau=niveau;
    for(const aide of ['aucune','couleur','bloc']){
      const html=dessinerMot('caribou',aide);
      assert.equal((html.match(/syl repere/g)||[]).length,niveau===1?3:0);
      assert(html.includes('double etudie '+['','bloc','couleur','aucune'][niveau]));
    }
  }
`,env);

// Une hypothèse stable peut accélérer la réponse, mais ne la valide jamais seule.
vm.runInContext(`
  let temps=0, demandes=0, verdict='', relais, callbacks={};
  const performance={now:()=>temps}, setInterval=()=>1, clearInterval=()=>{};
  const retenir=(_,v)=>{verdict=v};
  const noeud={connect(){},disconnect(){}};
  const ctx={sampleRate:48000,createScriptProcessor:()=>relais={...noeud},createMediaStreamSource:()=>noeud};
  Ecoute.modele={KaldiRecognizer:class {
    setWords(){} acceptWaveformFloat(){} remove(){}
    on(k,fn){callbacks[k]=fn}
    retrieveFinalResult(){demandes++}
  }};
  Ecoute.ecouter('mouton',ctx,{});
  relais.onaudioprocess({inputBuffer:{getChannelData:()=>new Float32Array([.2,.2])}});
  const partiel=partial=>callbacks.partialresult({result:{partial}});
  partiel('mouton');partiel('mouton');
  assert.equal(demandes,0);
  temps=350;partiel('mou');partiel('mou');
  assert.equal(demandes,0);
  partiel('mouton');partiel('mouton');partiel('mouton');
  assert.equal(demandes,1);assert.equal(verdict,'');
  const resultat=conf=>callbacks.result({result:{text:'mouton',result:[{word:'mouton',conf,start:0,end:.62}]}});
  resultat(.2);assert.equal(verdict,'');
  resultat(.97);assert.equal(verdict,'bon');
`,env);
