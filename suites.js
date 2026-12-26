'use strict';
// Les suites empruntent leurs mots et leurs répliques aux leçons déjà apprises.
// Ne pas les ajouter aux étapes obligatoires ni au calcul des récompenses.
const Suites = (() => {
  const sources = LECONS.flatMap(l=>l.etapes).filter(e=>e.jeu==='conte');
  function livre(decor, origine, titre, photo, construire) {
    const base=sources.find(e=>e.decor===origine);
    const mot=(nom,options={})=>({...base.pas.find(p=>p.mot===nom),...options});
    return {...base, id:'bonus-'+decor, decor, origine, titre, photo, bonus:true, pas:construire(mot)};
  }
  const livres=[
    livre('lanternes','plaine','La nuit des lanternes','lampion',m=>[
      m('moto',{x:76,y:8}),
      m('loulou',{x:88,y:32}),
      m('caribou',{x:20,y:14,dit:"Un ami arrive ! Qui est-ce ?",geste:{dit:"Touche le caribou pour le faire avancer.",touche:'caribou',va:[[32,8]]}}),
      m('bijou',{x:57,y:6}),
      m('doudou',{nuit:false,x:9,y:4,aussi:[[54,3]]})
    ]),
    livre('moulin','prairie','Le chat du moulin','tour',m=>[
      m('chat',{x:43,y:4,geste:null}),
      m('mouche',{x:54,y:23,geste:{...m('mouche').geste,va:[[24,48],[76,52],[87,78]]}}),
      m('cheval',{x:20,y:15}),
      m('vache',{x:79,y:12,geste:m('chat').geste}),
      m('chou',{x:34,y:3,aussi:[[62,3]]})
    ]),
    livre('phare','rivage','Le phare aux étoiles','balise',m=>[
      m('roi',{x:32,y:5}),
      m('voiture',{x:13,y:4}),
      m('étoile',{nuit:false,x:80,y:78,aussi:[[57,73],[34,80]],geste:null}),
      m('voile',{x:75,y:36}),
      m('poire',{x:48,y:3})
    ])
  ];
  const image=nom=>`<img draggable="false" alt="" src="papier/${nom}.webp">`;
  const calme=()=>document.body.classList.contains('calme')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  function installer(scene,decor) {
    scene.classList.add('suite-livre');
    const fond=document.createElement('div');
    fond.className='pays-suite';
    fond.style.setProperty('--large',`url(papier/${decor}.webp)`);
    fond.style.setProperty('--haut',`url(papier/${decor}-mobile.webp)`);
    scene.prepend(fond);
    if(decor==='lanternes'){
      scene.classList.add('plaine');
      fond.insertAdjacentHTML('beforeend','<div class="aurore"></div>');
    }else{
      scene.classList.add('theatre');
      if(decor==='moulin'){
        fond.insertAdjacentHTML('afterend',`<div class="batiment">${image('tour')}<div class="rotor">${image('ailes')}</div></div>`);
      }else{
        fond.insertAdjacentHTML('afterend',`<div class="vigie">${image('balise')}<i class="rayon"></i></div><div class="reflets"></div>`);
      }
    }
  }
  function cible(scene,nom,classe,contenu){
    const b=document.createElement('button');
    b.className=classe;b.setAttribute('aria-label',nom);b.innerHTML=contenu;
    scene.append(b);return b;
  }
  // L'étincelle passe d'un lampion à l'autre. On peut recommencer sans rien perdre.
  async function lanternes(scene,j,raconter){
    const lampions=[16,39,62,85].map((x,i)=>{
      const b=cible(scene,'Lanterne '+(i+1),'lampion',image('lampion'));
      b.style.left=x+'%';b.style.top=(i===1||i===2?10:4)+'%';
      b.style.setProperty('--decalage',-i*.48+'s');return b;
    });
    const ordre=[1,2,0,3];let n=0;
    const suite=new Promise(ok=>{
      lampions[ordre[0]].classList.add('guidee');
      lampions.forEach((b,i)=>b.onclick=()=>{
        if(i!==ordre[n]){animer(lampions[ordre[n]],'indice-lampe',550);return}
        b.classList.remove('guidee');b.classList.add('eclairee');b.disabled=true;
        carillon([523+n*85]);n++;
        if(n===4)ok();else lampions[ordre[n]].classList.add('guidee');
      });
    });
    await raconter('Des lanternes !');
    await raconter('Touche la lumière pour le faire apparaître.');
    await j.attendre(suite);scene.classList.add('illuminee');
    await raconter('Une aurore dans le ciel !');
  }
  // Mesurer le chemin circulaire indépendamment du sens et du point de départ.
  async function tourner(scene,j,raconter){
    const rotor=scene.querySelector('.rotor');
    const b=cible(rotor,'Faire tourner les ailes','manivelle','<i>↻</i>');
    let angle=0,dernier=0,parcours=0;
    const tour=new Promise(ok=>{
      function pivoter(delta){
        angle+=delta;parcours+=Math.abs(delta);
        rotor.style.setProperty('--angle',angle+'deg');
        b.style.setProperty('--part',Math.min(100,parcours/2.7)+'%');
        if(parcours>=270)ok();
      }
      function azimut(e){
        const r=rotor.getBoundingClientRect();
        return Math.atan2(e.clientY-r.y-r.height/2,e.clientX-r.x-r.width/2)*180/Math.PI;
      }
      b.onpointerdown=e=>{
        b.setPointerCapture(e.pointerId);dernier=azimut(e);
        b.onpointermove=m=>{const a=azimut(m);pivoter((a-dernier+540)%360-180);dernier=a};
      };
      b.onpointercancel=b.onpointerup=()=>{b.onpointermove=null};
      b.onclick=()=>pivoter(90);
    });
    await raconter('Un moulin !');await raconter('Suis le chemin avec ton doigt.');
    await j.attendre(tour);b.remove();scene.classList.add('vent');
    carillon([523,659,784]);
    for(let i=0;i<18;i++){
      const p=document.createElement('i');p.className='grain';
      p.style.cssText=`--i:${i};top:${14+(i*19)%72}%;left:${(i*41)%98}%`;scene.append(p);
    }
    await j.pause(950);
  }
  // Orienter le faisceau vers chaque étoile. Le dernier éclat révèle le voilier.
  async function guider(scene,j,raconter){
    const rayon=scene.querySelector('.rayon');
    const etoiles=[...scene.querySelectorAll('[data-mot="étoile"]')];
    const viser=e=>{
      const a=rayon.parentElement.getBoundingClientRect(),b=e.getBoundingClientRect();
      const dx=b.left+b.width/2-a.left-a.width*.5,dy=b.top+b.height/2-a.top-a.height*.165;
      rayon.style.width=Math.hypot(dx,dy)+'px';
      rayon.style.rotate=Math.atan2(dy,dx)+'rad';
    };
    await raconter('Un grand phare !');
    scene.classList.add('signal');
    const eclats=etoiles.map(e=>new Promise(ok=>{
      e.disabled=false;
      e.onclick=()=>{
        e.disabled=true;e.onclick=null;viser(e);
        setTimeout(()=>{e.classList.add('allume');carillon([659,880]);ok()},calme()?0:410);
      };
    }));
    await raconter('Touche les étoiles pour les allumer.');
    await j.attendre(Promise.all(eclats));
    rayon.style.rotate='-190deg';rayon.style.width='82cqw';
    scene.classList.add('port-ouvert');await j.pause(800);
  }
  async function jeu(scene,mot,j,raconter){
    if(mot==='bijou')await lanternes(scene,j,raconter);
    if(mot==='doudou')scene.classList.add('bonne-nuit');
    if(mot==='mouche')await tourner(scene,j,raconter);
    if(mot==='étoile')await guider(scene,j,raconter);
    if(mot==='voile'){
      const bateau=scene.querySelector('[data-mot="voile"]');
      bateau.style.left='32%';bateau.style.bottom='33%';
      await j.pause(1600);
    }
    if(mot==='poire'){
      scene.classList.add('arrivee');
      await j.pause(1800);
    }
  }
  return {livres,installer,jeu};
})();
