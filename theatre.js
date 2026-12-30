'use strict';
// Les personnages, comme les objets qu'ils reçoivent, restent des boutons du conte.
const Theatre = (() => {
  const livres = {
    ...Escales.livres,
    ...Voyages.livres,
    ...Object.fromEntries(Suites.livres.map(e=>[e.decor,[e.titre,e.photo]])),
    jardin:['Le jardin des voyelles','iris'], vallee:['La rame perdue','lama'],
    plaine:['La plaine du caribou','tete'], prairie:['Le festin de la prairie','chat'],
    rivage:['Le vœu du roi','voile'], ruisseau:['Le ballon du mouton','mouton']
  };
  const fichier = nom => 'papier/'+(nom==='bal'?'roses':nom).normalize('NFD').replace(/[\u0300-\u036f]/g,'')+'.webp';
  const image = nom => `<img draggable="false" alt="" src="${fichier(nom)}">`;
  const calme = () => document.body.classList.contains('calme') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const marcheurs = ['cheval','lama','éléphant'];
  function dessin(mot) {
    if(mot==='moulin')return image('moulinon');
    const pas = marcheurs.includes(mot) ? [0,1,2,3].map(i=>image(mot+i)).join('') : '';
    const ailes = mot==='abeille'?'<i class="aile-papier"></i><i class="aile-papier bis"></i>':'';
    return ailes+image(mot)+pas;
  }
  function installer(scene,decor) {
    scene.classList.add('theatre');
    const fond=document.createElement('div');
    fond.className='fond-livre';
    fond.style.backgroundImage=`url("${fichier(decor)}")`;
    fond.style.setProperty('--vertical',`url("${fichier((Escales.livres[decor]||Voyages.livres[decor])?decor:decor+'-mobile')}")`);
    scene.prepend(fond);
    const plan=document.createElement('div');
    plan.className='premier-plan';
    plan.setAttribute('aria-hidden','true');
    for(let i=0;i<12;i++){
      const feuille=document.createElement('i');
      feuille.style.cssText=`left:${(i*37)%99}%;top:${(i*19)%72}%;--i:${i}`;
      plan.append(feuille);
    }
    fond.after(plan);
    if(Escales.livres[decor])Escales.installer(scene,decor);
  }
  // Les quatre poses sont synchronisées avec le déplacement et la suspension du galop.
  function marche(e,dx,dy,duree,tour=false) {
    if(calme())return;
    const cheval=e.dataset.mot==='cheval', l=e.offsetWidth, scene=e.parentElement;
    const cycles=Math.max(2,Math.round(duree/(cheval?395:575)));
    const poses=[...e.querySelectorAll(':scope > span > img')];
    const cadres=[],images=poses.map(()=>[]);
    for(let k=0;k<=cycles*16;k++){
      const t=k/(cycles*16), phase=(k%16)/16;
      const bond=Math.sin(phase*Math.PI)**2*l*(cheval ? .102 : .027);
      const x=tour?t*dx:-(1-t)*dx;
      const y=(1-t)*dy-bond;
      const seuil=(scene.clientWidth-e.offsetLeft+l*.6)/dx;
      cadres.push({translate:`${tour && t>=seuil ? x-dx : x}px ${y}px`});
      images.forEach((a,i)=>a.push({opacity:i===1+Math.floor(phase*4)?1:0}));
    }
    poses.forEach((p,i)=>p.animate(images[i],{duration:duree,easing:'steps('+cycles*16+',end)'}));
    e.animate(cadres,{duration:duree});
  }
  function entrer(scene,e,mot){
    if(marcheurs.includes(mot))marche(e,e.offsetLeft+e.offsetWidth*.55,0,mot==='éléphant'?2400:1600);
    if(mot==='voile')e.style.bottom='37%';
    if(mot==='chou' && scene.querySelectorAll('[data-mot="chou"]').length===3){
      e.style.left='43%';e.style.bottom='4%';
    }
    if(mot==='ami'||mot==='voile'||mot==='vache'||mot==='éléphant')scene.classList.add('panoramique');
  }
  function action(scene,e,g,position){
    const mot=e.dataset.mot;
    if(g.tour && mot==='cheval'){
      marche(e,scene.clientWidth+e.offsetWidth*1.2,0,2600,true);
      scene.classList.add('galop');
      setTimeout(()=>scene.classList.remove('galop'),2600);
    }else if(position){
      const dx=(position[0]-parseFloat(e.style.left))*scene.clientWidth/100;
      const dy=(position[1]-parseFloat(e.style.bottom))*scene.clientHeight/100;
      e.style.left=position[0]+'%';e.style.bottom=position[1]+'%';
      if(marcheurs.includes(mot))marche(e,dx,dy,1100);
      else if(!calme())e.animate([{translate:`${-dx}px ${dy}px`},{translate:`${-dx*.46}px ${dy*.45-(mot==='mouche'?25:4)}px`},{translate:'0px 0px'}],{duration:900,easing:'ease-in-out'});
    }
  }
  function bouton(zone,texte,nom,x,y) {
    const b=document.createElement('button');
    b.innerHTML=texte;b.setAttribute('aria-label',nom);
    b.style.left=x+'%';b.style.top=y+'%';zone.append(b);return b;
  }
  async function arroser(zone,j,raconter){
    const gouttes=[[20,34],[43,19],[68,36]].map(([x,y],i)=>bouton(zone,'<i></i>','Goutte '+(i+1),x,y));
    const jeu=gouttes.map((b,i)=>new Promise(ok=>{
      b.onclick=()=>{
        b.disabled=true;
        const iris=zone.parentElement.querySelector('[data-mot="iris"]');
        const a=b.getBoundingClientRect(),r=iris.getBoundingClientRect();
        if(!calme())b.animate([{translate:'0px 0px'},{translate:`${r.x+r.width*.5-a.x-a.width/2}px ${r.y+r.height*.22-a.y}px`}],{duration:520,easing:'ease-in',fill:'forwards'});
        setTimeout(()=>{b.hidden=true;animer(iris,'fleurit',650);carillon([523+i*110,784]);ok()},540);
      };
    }));
    await raconter('Regarde dans le jardin !');
    await j.attendre(Promise.all(jeu));
  }
  async function mur(zone,j,raconter){
    const mur=zone.parentElement.querySelector('[data-mot="mur"]');
    // Chaque éclat libère une pierre du passage. Les trois marches sont
    // accessibles dans les deux sens, sans pénalité en cas d'hésitation.
    const pierres=[[59,49],[74,41],[88,52]].map(([x,y],i)=>{
      const b=bouton(zone,'✦','Pierre '+(i+1),x,y);
      return new Promise(ok=>{
        b.onclick=()=>{
          b.disabled=true;
          carillon([523+i*130]);
          if(!calme())b.animate([{translate:'0 0'},{translate:'0 -13cqh',rotate:'24deg',opacity:0}],{duration:420,fill:'forwards'});
          setTimeout(()=>{b.hidden=true;ok()},430);
        };
      });
    });
    await raconter("Touche les morceaux, l'un après l'autre.");
    await j.attendre(Promise.all(pierres));
    mur.classList.add('ecarte');
    await j.pause(750);
  }
  async function cris(zone,j,raconter){
    const scene=zone.parentElement;
    const animaux=['cheval','vache','chat'];
    const choix=animaux.map(m=>scene.querySelector(`[data-mot="${m}"]`));
    await raconter('Écoute bien, et touche ce que tu entends.');
    for(const nom of melange(animaux).slice(0,2)){
      const son='bruit:'+nom;
      j.encore=[son];
      await j.dire(son);
      await j.attendre(new Promise(ok=>{

        choix.forEach(e=>{
          e.disabled=false;e.classList.add('a-ecouter');
          e.onclick=ev=>{
            ev.stopPropagation();
            if(e.dataset.mot===nom){
              animer(e,'joue',900);carillon();
              choix.forEach(c=>{c.disabled=true;c.onclick=null;c.classList.remove('a-ecouter','aide')});ok();
            }else{
              choix[animaux.indexOf(nom)].classList.add('aide');
              dire(son);
            }
          };
        });
      }));
      await j.pause(650);
    }
  }
  async function port(zone,j,raconter){
    const bateau=zone.parentElement.querySelector('[data-mot="voile"]');
    const balises=[[65,52],[49,58],[32,50],[17,57]];
    const boutons=balises.map(([x,y],i)=>bouton(zone,'<i></i>','Bouée '+(i+1),x,y));
    let prochain=0;
    const jeu=new Promise(ok=>{
      function viser(i){
        if(i!==prochain)return;
        boutons[i].classList.add('passee');boutons[i].disabled=true;
        bateau.style.left=balises[i][0]+'%';bateau.style.bottom=(100-balises[i][1]-6)+'%';
        carillon([523+85*i]);prochain++;
        if(prochain===boutons.length)ok();else boutons[prochain].classList.add('ici');
      }
      boutons[0].classList.add('ici');
      boutons.forEach((b,i)=>b.onclick=()=>viser(i));
      function suivre(e){
        const r=boutons[prochain]?.getBoundingClientRect();
        if(r && Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)<Math.max(31,r.width*.7))viser(prochain);
      }
      zone.onpointerdown=e=>{zone.setPointerCapture(e.pointerId);suivre(e);zone.onpointermove=suivre};
      zone.onpointerup=zone.onpointercancel=()=>{zone.onpointermove=null};
    });
    await raconter('Suis le chemin avec ton doigt.');
    await j.attendre(jeu);await j.pause(950);
  }
  const jeux={iris:arroser,mur,chat:cris,voile:port};
  async function jeu(scene,mot,j,raconter){
    if(!jeux[mot])return;
    const zone=document.createElement('div');zone.className='defi defi-'+mot;
    scene.append(zone);await jeux[mot](zone,j,raconter);zone.remove();
  }
  function couverture([id,[titre,photo]]){
    const suite=Suites.livres.find(e=>e.decor===id);
    const son=suite && LECONS.find(l=>l.etapes.some(p=>p.decor===suite.origine)).son;
    return `<button data-livre="${id}" ${suite ? `class="nouveau" data-son="${son}"` : ''} style="background-image:url(${fichier(id==='plaine'?'paysage':id)})">${image(photo)}<span>${titre}</span></button>`;
  }
  function choisir(i,original,retour){
    const suite=Suites.livres.find(e=>e.origine===original.decor);
    if(!suite || !reussie(original))return lancer(i,original);
    ++partie;taire();
    const choix=[original,suite];
    app.innerHTML=`<section class="bibliotheque"><header><h1>Choisis ton histoire</h1></header>
      <div class="livres choix-suite">${choix.map(e=>couverture([e.decor,livres[e.decor]])).join('')}</div>
      <button class="gros">Retour</button></section>`;
    app.querySelector('.gros').onclick=retour;
    app.querySelectorAll('[data-livre]').forEach((b,k)=>b.onclick=()=>lancer(i,choix[k]));
  }
  function accueil(lien){
    const etapes=[...Escales.contes,...Suites.livres,...CIEL.map(c=>c.conte).filter(Boolean),...TOUTES.filter(e=>e.jeu==='conte')];
    const nom=lien==='caribou'?'plaine':lien;
    if(!Object.hasOwn(livres,nom)&&lien!=='histoires')return false;
    const liste=Object.entries(livres).filter(([id])=>lien==='histoires'||id===nom);
    app.innerHTML=`<section class="bibliotheque"><header><h1>Les histoires du château</h1>
      <button class="essai-son">${ICONES.son} Tester le son</button></header>
      <div class="livres">${liste.map(couverture).join('')}${lien==='histoires'?'<button id="roi-essai" style="background-image:url(papier/roses.webp)"><img alt="" src="papier/roi.webp"><span>Le cadeau du roi</span></button><button id="tigre-essai" style="background-image:url(papier/clairiere.webp)"><img alt="" src="atelier/tigre.webp"><span>La tente du tigre</span></button>':''}</div>
      <p>Essai sans micro · La progression reste inchangée.</p>
      ${liste.length===1?'<a href="?v=37#histoires">Toutes les histoires</a>':''}</section>`;
    const retour=app.querySelector('a');
    if(lien==='histoires'){
      const b=bouton(app.querySelector('.bibliotheque'),'Je lis tout seul · 3 albums','vers-albums');
      app.querySelector('header').after(b);b.onclick=()=>Albums.ouvrir(true);
    }
    const roi=app.querySelector('#roi-essai');if(roi)roi.onclick=()=>Etoiles.lancer(true,true);
    const tigre=app.querySelector('#tigre-essai');if(tigre)tigre.onclick=()=>Passages.ouvrir(3,true);
    if(retour)retour.onclick=e=>{e.preventDefault();location.hash='histoires';location.reload()};
    app.querySelector('.essai-son').onclick=async()=>{
      reveillerSon();await dire('Un grand soleil !');
    };
    app.querySelectorAll('[data-livre]').forEach(b=>b.onclick=()=>{
      reveillerSon();Object.assign(etat,{ecoute:false,micro:false});
      const histoire=etapes.find(e=>e.decor===b.dataset.livre);
      const index=LECONS.findIndex(l=>l.etapes.includes(histoire));
      if(index>=0)etat.lecon=index;
      jouer(histoire,true);
    });
    return true;
  }
  return {dessin,installer,entrer,action,jeu,accueil,choisir};
})();
