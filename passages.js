'use strict';
const Passages=(()=>{
  const voix=[
  null,
  "Dans serpent, retrouve les deux lettres qui font le son an.",
  "Dans dauphin, les lettres P et H font le son de la lettre F.",
  "Dans éléphant, retrouve les deux lettres qui font le son de la lettre F.",
  "Dans zèbre, écoute bien la fin du mot. On entend le son du B, puis celui du R.",
  "Dans tigre, retrouve le G de gâteau, suivi du R.",
  "Dans quatre, à la fin, on entend le son du T, puis celui du R.",
  "Touche les lettres qui brillent.",
  "Quel morceau manque dans ce mot ?",
  "Le vent a emporté la tente ! Touche les nuages pour les chasser.",
  "Touche la tente pour la déplier.",
  "Bravo ! À toi de lire ton nouveau livre."
];
  const lecons=[
    ['en','serpent',[['serpent','en','on','in',1],['tente','en','in','on',7]]],
    ['ph','dauphin',[['dauphin','ph','ch','qu',2],['éléphant','ph','ch','qu',3]]],
    ['br · gr · tr','tigre',[['zèbre','br','gr','tr',4],['tigre','gr','tr','br',5],['quatre','tr','br','gr',6]]]
  ];
  const titre='La tente du tigre';
  const pages=[
    ['Le tigre a une tente.','tigre|tente','tigre|cabane','zèbre|tente','prairie'],
    ['Le tigre a vu un nuage.','tigre|nuage','tigre|sapin','zèbre|nuage','prairie'],
    ['Le dauphin a vu la tente.','dauphin|tente','dauphin|bateau','lapin|tente','rivage'],
    ['Un éléphant a vu le dauphin.','éléphant|dauphin','éléphant|lapin','zèbre|dauphin','rivage'],
    ['Un éléphant a la tente.','éléphant|tente','éléphant|chapeau','panda|tente','ruisseau'],
    ['Le tigre a vu un éléphant.','tigre|éléphant','tigre|lutin','zèbre|éléphant','ruisseau'],
    ['Le tigre a la tente.','tigre|tente','tigre|cabane','serpent|tente','clairiere']
  ];
  function ouvrir(index,demo){
    reveillerSon();taire();
    jouer({jeu:index===3?'tigre':'passage',id:'passage-'+index,index,bonus:true},demo);
  }
  function menu(demo=false){
    partie++;taire();
    const niveau=demo||etat.toutOuvert?3:etat.passages?.niveau||0;
    app.innerHTML='<section class="bibliotheque passages"><header><button class="rond" aria-label="Retour">'+ICONES.maison+'</button><h1>Le sentier du tigre</h1></header><div class="livres"></div></section>';
    app.querySelector('header button').onclick=()=>demo?location.assign('?v=37#histoires'):accueil();
    const liste=app.querySelector('.livres');

    function ajouter(nom,m,fond,i){
      const b=bouton(liste,vignette(m)+'<span>'+nom+'</span>','carte-passage');
      b.style.backgroundImage='url(papier/'+fond+'.webp)';
      b.disabled=i>niveau;
      if(b.disabled)b.querySelector('span').prepend('🔒 ');
      else b.onclick=()=>ouvrir(i,demo);
      if(!demo && (i<niveau||i===3&&etat.albumTigre))b.querySelector('span').prepend('★ ');
    }
    lecons.forEach(([nom,m],i)=>ajouter(nom,m,['bambous','rivage','prairie'][i],i));
    ajouter(titre,'tente','clairiere',3);
    if(demo||etat.albumTigre||etat.toutOuvert){
      const suite=bouton(app.querySelector('section'),'Les cinq escales ›','gros');
      suite.onclick=()=>Escales.menu(demo);
    }
    const retour=bouton(app.querySelector('section'),'Le cadeau du roi','petit');
    retour.onclick=()=>Etoiles.lancer(true,demo);
  }
  async function direV(j,i){
    j.encore=[voix[i]];j.montrer(voix[i]);await j.dire(voix[i],.92);
  }
  async function atelier(j,{index,escale}){
    const fiche=escale==null?lecons[index]:Escales.lecons[escale];
    const mots=fiche[2],total=mots.length*3;
    if(escale!=null){
      const phrase=Escales.textes[escale][10];
      j.plateau.innerHTML='<div class="assemble">'+fiche[0]+'</div>';
      j.montrer(phrase);await j.dire(phrase,.92);
    }
    let n=0;const revoir=new Set();
    j.plateau.classList.add('atelier-tigre');
    j.points(n,total);
    for(const [m,g,,,num] of mots){
      const [a,b]=m.split(g);
      j.plateau.innerHTML='<div class="portrait-passage">'+imageDe(m)+'</div><div class="assemble">'+a+'<button>'+g+'</button>'+b+'</div>';
      const groupe=j.plateau.querySelector('button');
      const touche=clic(groupe).then(()=>{
        groupe.disabled=true;groupe.classList.add('uni');
      });
      await direV(j,num);
      if(!groupe.disabled && num!==7)await direV(j,7);
      await j.attendre(touche);
      carillon();
      await j.dire(m,.78);j.points(++n,total);await j.pause(350);
    }
    for(const [m,g,x,y] of melange(mots)){
      const [a,b]=m.split(g);
      const entete='<div class="portrait-passage">'+imageDe(m)+'</div><div class="assemble">'+a+'<i>…</i>'+b+'</div>';
      const repeter=async()=>{j.encore=[m];j.montrer(voix[8]);await j.dire(m,.78)};
      const ok=await choisir(j,melange([g,x,y]),v=>v===g,v=>v,async()=>{
        await j.dire(PHRASES.encore);await repeter();
      },async()=>{
        const bloc=j.plateau.querySelector('.assemble');
        if(n===mots.length)await direV(j,8);
        if(bloc.isConnected&&!j.plateau.querySelector('.bon,.passe'))await repeter();
      },entete);
      if(!ok)revoir.add(m);
      j.plateau.querySelector('.assemble i').textContent=g;
      j.points(++n,total);await j.dire(m,.78);await j.pause(450);
    }
    for(const [m] of melange(mots)){
      const options=[...mots.map(x=>x[0]),'lapin','mouton'].slice(0,3);
      const ok=await Etoiles.question(j,{type:'images',nom:m,options});
      if(!ok)revoir.add(m);
      if(!j.apercu){
        Vie.souvenir(m);
        Etoiles.compter({nom:m},ok&&!revoir.has(m));
      }
      j.points(++n,total);await j.dire(m,.78);await j.pause(400);
    }
    if(!j.apercu && escale!=null)Escales.enregistrer(escale,{fait:true,revoir:[...revoir]});
    else if(!j.apercu){
      const p=etat.passages||={niveau:0,revoir:{}};
      p.niveau=Math.max(p.niveau,index+1);p.revoir[index]=[...revoir];garder();
    }
    if(index===2)await direV(j,11);
    await Etoiles.fin(j,fiche[0],mots.length);
  }
  async function geste(j,scene,i){
    if(i===1){
      scene.querySelector('img:nth-child(2)').remove();
      const prises=[14,44,74].map((x,k)=>{
        const b=bouton(scene,vignette('nuage'),'nuage-passage','Nuage '+(k+1));
        b.style.left=x+'%';b.style.top=[13,3,19][k]+'%';
        return clic(b).then(()=>{b.disabled=true;b.classList.add('souffle')});
      });
      await direV(j,9);await j.attendre(Promise.all(prises));
      scene.classList.add('vent');await j.pause(800);
    }else if(i===6){
      const tente=scene.querySelector('img:nth-child(2)');
      const b=bouton(scene,'','ouvrir-tente','Déplier la tente');b.append(tente);
      const p=clic(b);await direV(j,10);await j.attendre(p);
      b.classList.add('deplie');b.disabled=true;Vie.gerbe(b);carillon();await j.pause(1600);
    }
  }
  function bilan(){
    const p=etat.passages,a=etat.albumTigre;
    if(!p&&!a)return '';
    const revoir=lecons.flatMap(([, ,ms],i)=>ms.map(x=>x[0]).filter(m=>p?.revoir[i]?.includes(m)));
    return '<h3>Le sentier du tigre</h3><p>'+ (p?.niveau||0)+' ateliers sur 3 terminés.'+(revoir.length?' À reprendre ensemble · '+revoir.join(' · '):'')+'</p>'+
      (a?'<p>'+titre+' · '+(pages.length-a.aRevoir.length)+' scènes sur 7 au premier choix sans aide. '+a.aRevoir.map(i=>pages[i]?.[0]).join(' ')+'</p>':'');
  }
  return {lecons,pages,titre,ouvrir,menu,atelier,geste,bilan,voix};
})();
