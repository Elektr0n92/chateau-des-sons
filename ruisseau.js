'use strict';
// On garde les images de chasse séparées des réponses à lire dans les premiers royaumes.
const Ruisseau = (() => {
  const textes = [
  "O et N côte à côte, ça fait on !",
  "Touche les deux lettres qui font on.",
  "Cherche le O et le N côte à côte.",
  "Le mouton a un ballon.",
  "Le cochon a un ballon.",
  "Le mouton a vu le cochon.",
  "Au bord du ruisseau, c'est l'heure de jouer !",
  "Qui bondit dans l'herbe ?",
  "Un mouton ! Il a apporté son jouet préféré.",
  "Qu'est-ce qui roule à ses pieds ?",
  "Un ballon ! Il est rouge comme une pomme.",
  "Touche le ballon pour le faire rouler.",
  "Oh ! Il est passé de l'autre côté ! Qui va le rattraper ?",
  "Un cochon ! Il a arrêté le ballon avec son nez.",
  "Pour jouer ensemble, il faut traverser le ruisseau. Que manque-t-il ?",
  "Un pont ! Mais il manque trois planches.",
  "Touche les trois planches pour réparer le pont.",
  "Bravo ! Le ballon peut revenir. Fais-le rouler jusqu'au mouton.",
  "Et depuis ce jour, les deux amis jouent ensemble au bord de l'eau.",
  "Un pont de bois !",
  "Un buisson en fleurs !"
];
  Object.assign(PHRASES,{'copains-on':textes[0],'chasse-on':textes[1],'aide-on':textes[2]});
  Object.assign(PIEGES,{
    mouton:'moto bouton menton matou montons mousse mouche',
    cochon:'cocon coton chouchou cochons bouchon',
    ballon:'balai balle vélo salon talon vallon bateau',
    pont:'peau pain pan pot pou bon pomme'
  });
  // Reconnaître aussi « mou ... ton » et « bas ... long », sans confondre o et on.
  Object.assign(INVENTES,{
    mouton:[['mou','ton'],['ma mot mon','tôt tout ta']],
    cochon:[['co','chon'],['cas cou','chat chou chaud']],
    ballon:[['bas','long'],['bi beau','lot lit loup']]
  });

  const mots=['mouton','ballon','cochon','pont'];
  for(const m of mots) PERSOS[m]={entre:'bond-ruisseau'};
  LECONS.push({son:'on',etapes:[
    etape('on-chauffe','Je lis','chou','karaoke',{mots:[['mou','bloc'],['chou','couleur'],['roi','aucune']]}),
    etape('on-fusion','Les copains','o+n','fusion',{paires:[['o','n','on'],['t','on','ton'],['ch','on','chon'],['l','on','lon'],['ll','on','llon'],['ba','llon','ballon']]}),
    etape('on-chasse','La chasse','on ?','chasse',{mots:['pont','mouton','cochon','ballon']}),
    etape('on-karaoke','Karaoké','mouton','karaoke',{mots:[['mouton','bloc'],['cochon','couleur'],['ballon','couleur'],['pont','aucune']]}),
    etape('on-oreille',"J'écoute",'ton','oreille',{series:[['on','ou','o'],['ton','to','ti'],['chon','chou','cho'],['lon','lo','lou']]}),
    etape('on-seule','Toute seule','★','images',{mots,parmi:[...mots,'chat','moto']}),
    etape('on-phrases','Phrases','le mouton','phrases',{phrases:[
      [textes[3],'🐑🎈','🐷🎈','🐑🐷'],
      [textes[4],'🐷🎈','🐑🎈','🐷🐑'],
      [textes[5],'🐑🐷','🐑🎈','🐷🎈']
    ]}),
    etape('on-conte','Histoire','✨','conte',{decor:'ruisseau',debut:textes[6],fin:textes[18],pas:[
      {dit:textes[7],mot:'mouton',art:'un',x:16,y:20,t:1.26,suite:textes[8]},
      {dit:textes[9],mot:'ballon',art:'un',x:31,y:17,t:.6,suite:textes[10]},
      {dit:textes[12],mot:'cochon',art:'un',x:85,y:21,t:1.16,suite:textes[13]},
      {dit:textes[14],mot:'pont',art:'un',x:49,y:14,t:1.6,suite:textes[15]}
    ]})
  ]});
  ROYAUMES.push({nom:'Le ruisseau',sol:'#c0d97a',loin:'#84b85f',ciel:'#95dada',objets:[
    ['bosquet',textes[20],[[14,53,160],[88,62,132]]],
    ['fleurs','Des fleurs !',[[21,80,74],[64,91,92],[72,66,72]]],
    ['moulinon','Un moulin !',[[77,48,195]]],
    ['papillons','Des papillons !',[[21,33,78],[65,51,60]]],
    ['fanions','Des fanions !',[[25,51,160]]],
    ['soleil','Un grand soleil !',[[15,26,125]]],
    ['arc','Un arc-en-ciel !',[[48,44,520]]]
  ],amis:{mouton:[[29,89,175]],pont:[[50,91,196]],ballon:[[61,94,83]],cochon:[[73,89,144]]}});

  function attendre(b) {
    b.disabled=false;b.classList.add('attire');
    return new Promise(ok=>b.onclick=()=>{
      b.disabled=true;b.onclick=null;b.classList.remove('attire');ok();
    });
  }
  async function rouler(scene,b,x,retour,j) {
    const depart=parseFloat(b.style.left),dx=(x-depart)*scene.clientWidth/100;
    const duree=retour?1500:1150;
    b.style.left=x+'%';
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const distance=Math.abs(dx)/Math.max(1,b.offsetWidth);
    const frames=Array.from({length:61},(_,i)=>{
      const t=i/60,u=t*t*(3-2*t);
      const h=retour?Math.sin(u*Math.PI)*scene.clientHeight*.14:Math.abs(Math.sin(t*2*Math.PI))*(1-t)*scene.clientHeight*.38;
      return {translate:dx*(u-1)+'px '+(-h)+'px',rotate:(retour?-1:1)*distance*u*2+'rad'};
    });
    b.firstElementChild.animate(frames,{duration:duree});
    await j.pause(duree);
  }
  async function jeu(scene,mot,j,raconter){
    const cible=m=>scene.querySelector('[data-mot="'+m+'"]');
    const balle=cible('ballon');
    if(mot==='ballon'){
      await raconter(textes[11]);
      await j.attendre(attendre(balle));
      await rouler(scene,balle,69,false,j);
    }
    if(mot!=='pont')return;
    const pont=cible('pont');
    const bois=document.createElement('div');bois.className='planches';
    scene.append(bois);
    const pieces=[0,1,2].map(i=>{
      const b=document.createElement('button');b.setAttribute('aria-label','Planche '+(i+1));
      b.style.setProperty('--indice',i);bois.append(b);return b;
    });
    const reparer=pieces.map((b,i)=>attendre(b).then(()=>{
      if(!b.isConnected)return;
      const r=b.getBoundingClientRect(),p=pont.getBoundingClientRect();
      b.classList.add('posee');
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
        b.animate([{translate:'0px 0px',opacity:1},{translate:(p.left+p.width*(.3+i*.2)-r.left-r.width/2)+'px '+(p.top+p.height*.67-r.top-r.height/2)+'px',rotate:'90deg',opacity:1,scale:.54}],{duration:480,easing:'ease-in-out',fill:'forwards'});
      carillon([550+i*120]);
    }));
    await raconter(textes[16]);await j.attendre(Promise.all(reparer));await j.pause(500);
    bois.remove();pont.classList.add('repare');Vie.gerbe(pont);
    await raconter(textes[17]);
    await j.attendre(attendre(balle));
    await rouler(scene,balle,30,true,j);
    animer(cible('mouton'),'saute',700);
  }
  return {jeu};
})();
