'use strict';
const Etoiles = (() => {
  // Deux indices à comprendre par page : chaque mauvaise scène en conserve un.
  const pages = [
    ['Le roi a un cadeau.', 'roi|cadeau','roi|ballon','lutin|cadeau','roses'],
    ['Le roi a un bateau.', 'roi|bateau','roi|voiture','panda|bateau','rivage'],
    ['Le roi a vu un lapin.', 'roi|lapin','roi|panda','lutin|lapin','ruisseau'],
    ['Le lapin a un cadeau.', 'lapin|cadeau','lapin|ballon','panda|cadeau','ruisseau'],
    ['Le lapin a un chapeau.', 'lapin|chapeau','lapin|ruban','lutin|chapeau','fete']
  ];
  const titre='Le cadeau du roi';
  const termine=()=>LECONS.every((_,i)=>plein(i));
  function reserve(demo=false) {
    const pool=new Map();
    for(const l of LECONS)for(const e of l.etapes){
      if(!demo&&!reussie(e))continue;
      const ajout=(nom,options)=>pool.set(e.jeu+'-'+nom,{type:e.jeu,nom,options});
      if(e.jeu==='oreille')for(const s of e.series)ajout(s[0],s);
      if(e.jeu==='phrases')for(const [p,...choix] of e.phrases)ajout(p,choix);
      if(e.jeu==='images')for(const m of e.mots)ajout(m,e.mots);
    }
    if(!demo)for(const [i,[,,ms]] of Passages.lecons.entries()){
      if(!(etat.passages?.niveau>i))continue;
      const options=[...ms.map(x=>x[0]),'lapin'].slice(0,3);
      for(const [nom] of ms)pool.set('images-'+nom,{type:'images',nom,options});
    }
    if(!demo)for(const [i,[,,ms]] of Escales.lecons.entries()){
      if(!etat.escales?.[i]?.fait)continue;
      const options=[...ms.map(x=>x[0]),'lapin'].slice(0,3);
      for(const [nom] of ms)pool.set('images-'+nom,{type:'images',nom,options});
    }
    return [...pool.values()];
  }
  function serie(demo=false){
    const rang=q=>demo?0:Vie.priorite(q.nom);
    const pool=melange(reserve(demo)).sort((a,b)=>rang(b)-rang(a));
    const tour=[];
    while(pool.length && tour.length<5){
      const dernier=tour.at(-1);
      const autre=pool.findIndex(q=>q.type!==dernier?.type && rang(q)>=rang(pool[0]));
      tour.push(...pool.splice(Math.max(0,autre),1));
    }
    return tour;
  }
  function aidePhrase(j,texte,couleur,signal){
    const bloc=document.createElement('div');bloc.className='phrase';
    for(const m of texte.split(' ')){
      const mot=m.toLowerCase().replace('.','');
      let html=MOTS[mot]?dessinerSyllabes(mot,couleur?'couleur':'aucune'):mot;
      if(m[0]!==m[0].toLowerCase())html=html.replace(/(^|>)([a-zé])/,(_,a,l)=>a+l.toUpperCase());
      const b=bouton(bloc,html+(m.endsWith('.')?'.':''),'',m);
      b.onclick=()=>{signal();dire(mot,.75)};
    }
    j.plateau.querySelector('.zone').replaceChildren(bloc);
  }
  async function question(j,q){
    const {type,nom,options}=q;
    const phrase=type==='phrases',son=type==='oreille';
    let aide=false;
    const montrer=c=>aidePhrase(j,nom,c,()=>{aide=true});
    const choix=type==='images'?[nom,...melange(options.filter(m=>m!==nom)).slice(0,2)]:options;
    const cible=phrase?choix[0]:nom;
    const ecouter=async()=>{j.encore=[nom];await j.dire(nom,.75)};
    j.encore=null;
    const juste=await choisir(j,melange(choix),x=>x===cible,phrase?illustrerPhrase:son?x=>x:imageDe,
      async faux=>{
        if(son){await j.dire(faux,.75);await j.consigne('encore');await ecouter()}
        else if(phrase){montrer(true);await j.consigne('toucheMot')}
        else {j.plateau.querySelector('.zone').innerHTML=dessinerMot(nom,'bloc');await j.consigne('aide')}
      },
      async()=>{
        if(phrase)montrer(false);
        const touches=j.plateau.querySelectorAll('.choix button');
        if(son)for(const b of touches)b.disabled=true;
        await j.consigne(type);
        if(son){
          await ecouter();
          for(const b of touches)b.disabled=false;
        }
      },phrase?'':son?'<img class="astre-son" src="papier/astre.webp" alt="">':dessinerMot(nom,'aucune'));
    return juste&&!aide;
  }
  function compter(q,juste){
    if(juste)acquis(q.nom);else rate(q.nom);
    Vie.revision(q.nom,juste);
  }
  async function tour(j){
    const liste=serie(j.apercu),reprises=[];
    let n=0;
    j.plateau.classList.add('constellation');
    j.points(0,liste.length);
    for(const q of liste){
      const juste=await question(j,q);
      if(!j.apercu)compter(q,juste);
      if(!juste)reprises.push(q);
      j.points(++n,liste.length);
      await j.dire(q.nom,.8);await j.pause(400);
    }
    // Une seconde chance au maximum. La correction guidée ne vaut pas un rappel autonome.
    if(reprises.length){
      const q=reprises[0];
      await question(j,q);await j.dire(q.nom,.8);
    }
    if(!j.apercu){
      etat.derniereChasse={total:n,seul:n-reprises.length,revoir:reprises.map(q=>q.nom)};
      garder();
    }
    await fin(j,'Les étoiles du château',n);
  }
  function tableau(i,pages,tigre){
    const [,paire,,,fond]=pages[i];
    return '<div class="tableau-roi '+(tigre?'tigre-':'page-')+i+'" style="background-image:url(papier/'+fond+'.webp)">'+illustrerPhrase(paire)+'</div>';
  }
  async function livre(j,etape){
    const tigre=etape.jeu==='tigre',pages=tigre?Passages.pages:Etoiles.pages;
    const cle=tigre?'albumTigre':'albumRoi';
    const aRevoir=[];
    j.plateau.classList.add('livre-roi');
    j.points(0,pages.length);
    for(const [i,[nom,...reste]] of pages.entries()){
      const ok=await question(j,{type:'phrases',nom,options:reste.slice(0,3)});
      if(!ok)aRevoir.push(i);
      j.points(i+1,pages.length);
      j.plateau.querySelector('.choix').remove();
      j.plateau.insertAdjacentHTML('beforeend',tableau(i,pages,tigre));
      const scene=j.plateau.querySelector('.tableau-roi');
      if(tigre && (i===1||i===6)){
        await Passages.geste(j,scene,i);
      }else if(!tigre && i===3){
        const ouvrir=bouton(scene,vignette('ruban'),'noeud-roi','Ouvrir le cadeau');
        j.encore=['Tire sur le ruban pour ouvrir le cadeau.'];
        j.montrer(j.encore[0]);j.dire(j.encore[0]).catch(()=>{});
        const tire=clic(ouvrir);
        ouvrir.onpointerdown=e=>{
          ouvrir.setPointerCapture(e.pointerId);
          ouvrir.onpointermove=p=>{if(Math.hypot(p.clientX-e.clientX,p.clientY-e.clientY)>36)ouvrir.click()};
          ouvrir.onpointerup=ouvrir.onpointercancel=()=>ouvrir.onpointermove=null;
        };
        await j.attendre(tire);ouvrir.remove();Vie.gerbe(scene);carillon();
      }else{
        j.encore=[PHRASES.toucheMot];j.montrer(PHRASES.toucheMot);
        const suite=bouton(j.actions,'›','gros rond','Page suivante');
        await j.attendre(clic(suite));suite.remove();
      }
      taire();
    }
    if(!j.apercu){etat[cle]={lectures:(etat[cle]?.lectures||0)+1,aRevoir};garder()}
    await fin(j,tigre?Passages.titre:titre,pages.length);
  }
  async function fin(j,nom,n){
    j.plateau.innerHTML='<div class="diplome"><img src="papier/palais.webp" alt=""><h2>'+nom+'</h2><div>'+('<img src="papier/astre.webp" alt="★">'.repeat(n))+'</div></div>';
    j.encore=null;carillon();etincelles();
    const fin=bouton(j.actions,'Fin','gros');
    j.montrer('Bravo !');
    j.encore=[];
    await j.attendre(clic(fin));
  }
  function lancer(livre,demo=false){
    reveillerSon();taire();
    jouer({id:livre?'album-roi':'etoiles',jeu:livre?'albumRoi':'etoiles',bonus:true},demo);
  }
  function carte(){
    if(!reserve().length)return;
    const b=bouton(app.querySelector('.accueil'),'<img src="papier/astre.webp" alt=""> Étoiles','vers-etoiles');
    b.onclick=()=>lancer(false);
    if(termine()){
      const suite=app.querySelector('#jouer');
      suite.querySelector('span').textContent=etat.albumRoi?'Le sentier':'Mon livre';
      suite.onclick=()=>etat.albumRoi?Passages.menu():lancer(true);
    }
  }
  function bilan(){
    const a=etat.derniereChasse,b=etat.albumRoi;
    const mots=new Set(reserve().map(q=>q.nom));
    const dus=[...mots].filter(m=>etat.revisions?.[m]?.date<=Date.now());
    return '<h3>Les étoiles du château</h3><p>Révisions disponibles sur la carte après une première activité d’écoute, d’images ou de phrases. Les rappels reviennent après 1, 3, 7 puis 14 jours de réussite.</p>'+
      (a?'<p>Dernière chasse · '+a.seul+' sur '+a.total+' au premier choix sans aide. '+(a.revoir.filter(m=>mots.has(m)).join(' · '))+'</p>':'')+
      (dus.length?'<p>À reprendre maintenant · '+dus.slice(0,6).join(' · ')+'</p>':'')+
      (b?'<p>'+titre+' · '+b.lectures+' lecture(s). Dernier passage, '+(pages.length-b.aRevoir.length)+' scènes sur '+pages.length+' au premier choix sans aide. '+b.aRevoir.map(i=>pages[i]?.[0]).join(' ')+'</p>':'')+
      '<p>Ces choix indiquent comment l’enfant associe le texte à une image. Pour observer le déchiffrage, écoutez-le lire à voix haute.</p>';
  }
  return {question,fin,pages,carte,lancer,bilan,tour,livre,reserve,serie,compter};
})();
