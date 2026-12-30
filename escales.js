'use strict';
// Après le sentier du tigre, chaque atelier ouvre son propre conte.
const Escales=(()=>{
  const textes=[
  [
    "Cette nuit, la lune grelotte dans son jardin.",
    "Quelle petite flamme va la réchauffer ?",
    "Un feu ! Mais la lune a aussi perdu ses couleurs.",
    "Quelle couleur manque au ciel ?",
    "Le bleu ! Il en reste une goutte, juste ici.",
    "Passe ton doigt sur le ciel pour le repeindre.",
    "Qu'est-ce qui pousse à la lumière du feu ?",
    "Une fleur ! Ses pétales sont encore tout froissés.",
    "Touche les pétales pour les ouvrir.",
    "La fleur éclot. La lune, bien au chaud, s'endort dans un parfum de miel.",
    "Écoute le son dans feu et dans bleu. Dans fleur, ouvre un peu plus la bouche."
  ],
  [
    "Un petit nid se balance au bout d'une branche.",
    "Qui dort au creux du nid ?",
    "Un œuf ! Il roule dès que le vent se lève.",
    "Que faut-il faire avec le ruban ?",
    "Un nœud ! Voilà de quoi fixer le nid.",
    "Relie les deux bouts du ruban.",
    "Toc, toc ! Qu'est-ce qui bat dans la coquille ?",
    "Un cœur ! Il bat de plus en plus fort.",
    "Touche le cœur trois fois, tout doucement.",
    "Crac ! Un oisillon sort la tête. Son premier chant est pour toi.",
    "Écoute bien. Dans cœur et dans œuf, le son est plus ouvert que dans nœud."
  ],
  [
    "Le petit cheval a perdu le chemin de son goûter.",
    "Que voit-il sur la carte ?",
    "Un point ! C'est le départ de notre chemin.",
    "Où doit-il tourner ?",
    "La route fait un coude.",
    "Suis le chemin du doigt en passant par le coin.",
    "Que sent le cheval au bout du chemin ?",
    "Du foin ! Le vent l'a éparpillé.",
    "Ramasse les trois bottes pour le cheval.",
    "Le cheval croque son goûter. Sur la carte, il reste juste une miette !",
    "Écoute la fin de ces trois mots. Point, coin, foin. Tu entends le même son."
  ],
  [
    "Quelqu'un cherche une toute petite boule de verre.",
    "Qui a perdu son trésor ?",
    "Une fille ! Elle entend quelque chose rouler sous les feuilles.",
    "Qu'est-ce qui brille là-dessous ?",
    "Une bille ! On dirait une planète minuscule.",
    "Fais rouler la bille jusque dans le trou.",
    "Sur quoi la bille a-t-elle rebondi ?",
    "Une fleur ! Un papillon se cache derrière elle.",
    "Trouve le papillon et touche ses ailes.",
    "Le papillon emporte la bille sur la piste. Que le bal commence !",
    "Écoute fille et bille. Les trois lettres en couleur se lisent de la même façon dans ces deux mots."
  ],
  [
    "Tout en haut des alpages, un petit bêlement résonne.",
    "D'où vient ce drôle d'écho ?",
    "De la montagne ! Un petit animal cherche sa maman.",
    "Qui appelle dans la neige ?",
    "Un agneau ! Il a les pattes gelées.",
    "Écarte les nuages pour dégager le sommet.",
    "Que peut-on tracer pour lui montrer le chemin ?",
    "Une ligne !",
    "Trace la ligne entre les étoiles.",
    "Voilà sa maman ! L'agneau se blottit dans sa laine, et la montagne fait silence.",
    "Écoute bien. Montagne, agneau, ligne. Retrouve les deux lettres qui font le même son."
  ]
];
  const mots={
    feu:[['f','eu']], bleu:[['b','l','eu']], fleur:[['f','l','eu','r']],
    œuf:[['œu','f']], nœud:[['n','œu','_d']], cœur:[['c','œu','r']],
    point:[['p','oin','_t']], coin:[['c','oin']], foin:[['f','oin']],
    fille:[['f','ill','_e']], bille:[['b','ill','_e']],
    montagne:[['m','on'],['t','a'],['gn','_e']], agneau:[['a'],['gn','eau']], ligne:[['l','i','gn','_e']]
  };
  Object.assign(PIEGES,{
    feu:'fou fait faux veut',bleu:'blanc blé boule',fleur:'peur flou fleuve',
    œuf:'oeuf neuf feu eux',nœud:'noeud nous nuit nez',cœur:'coeur corps cour peur',
    point:'pont pain coin foin',coin:'point cou pain foin',foin:'fin point fou coin',
    fille:'fil feu ville bille',bille:'bile fille ville belle',
    montagne:'mont mon manteau',agneau:'anneau ami bateau',ligne:'lit lune signe'
  });
  for(const [m,syl] of Object.entries(mots)){
    MOTS[m]={syl};PAPIER.add(m);PERSOS[m]={entre:'arrive-escale'};
  }
  const fiches=[
    ['eu','veilleuse','La lune frileuse','feu bleu fleur','un le une',['ou','on'],[[23,13,1.12],[72,55,.82],[71,12,1.36]]],
    ['œu','berceau','Toc, toc !','œuf nœud cœur','un un un',['ou','oi'],[[47,36,1.01],[67,25,.86],[50,60,.77]]],
    ['oin','carte','La carte du goûter','point coin foin','un un du',['ou','in'],[[23,60,.56],[23,21,.78],[80,21,1.04]]],
    ['ill','bal','La bille du printemps','fille bille fleur','une une une',['in','ou'],[[21,10,1.58],[45,22,.55],[78,12,1.31]]],
    ['gn','alpage','Un écho dans la neige','montagne agneau ligne','la un une',['ch','ph'],[[54,47,1.88],[69,40,.87],[48,19,1.05]]]
  ];
  const lecons=[],livres={},contes=[];
  fiches.forEach(([son,decor,titre,liste,articles,autres,positions],i)=>{
    const t=textes[i],ms=liste.split(' ');
    const exercices=ms.filter(m=>m.includes(son)).map(m=>[m,son,...autres,7]);
    lecons.push([son,ms[0],exercices]);
    for(const [m] of exercices)MOTS[m].escale=son;
    livres[decor]=[titre,ms[0]];
    const pas=ms.map((mot,k)=>{
      const [x,y,taille]=positions[k];
      return {mot,art:articles.split(' ')[k],x,y,t:taille,dit:t[[1,3,6][k]],suite:t[[2,4,7][k]]};
    });
    contes.push({jeu:'conte',id:'escale-'+i,escale:i,decor,debut:t[0],pas,fin:t[9]});
  });
  function menu(demo=false){
    partie++;taire();fermerMicro();Ecoute.arret?.();
    if(demo)Object.assign(etat,{micro:false,ecoute:false});
    const progres=etat.escales||{};
    app.innerHTML='<section class="bibliotheque passages escales"><header><button class="rond" aria-label="Retour">'+ICONES.maison+'</button><h1>Les cinq escales</h1></header><main></main></section>';
    app.querySelector('header button').onclick=()=>demo?location.assign('?v=37#histoires'):Passages.menu(false);
    const liste=app.querySelector('main');
    contes.forEach((e,i)=>{
      const [son,m]=lecons[i], [titre]=livres[e.decor];
      const ligne=document.createElement('div');liste.append(ligne);
      const atelier=bouton(ligne,son,'son-escale','Atelier '+son);
      const histoire=bouton(ligne,vignette(m)+'<span>'+titre+'</span>','conte-escale');
      histoire.style.backgroundImage='url(papier/'+(e.decor==='bal'?'roses':e.decor)+'.webp)';
      if(!demo&&!etat.toutOuvert){
        atelier.disabled=i>0&&!progres[i-1]?.lu;
        histoire.disabled=!progres[i]?.fait;
      }
      for(const b of [atelier,histoire])if(b.disabled)b.insertAdjacentHTML('beforeend','<small>🔒</small>');
      if(!demo&&progres[i]?.lu)histoire.classList.add('relu');
      atelier.onclick=()=>{reveillerSon();jouer({jeu:'passage',id:'atelier-'+son,escale:i},demo)};
      histoire.onclick=()=>{reveillerSon();jouer(e,demo)};
    });
    if(demo||etat.toutOuvert||progres[4]?.lu){
      bouton(liste,'Je lis tout seul · 3 albums','vers-albums').onclick=()=>Albums.ouvrir(demo);
    }
    if(!demo){
      const prochain=contes.findIndex((e,i)=>!progres[i]?.lu);
      liste.children[prochain<0?5:prochain]?.scrollIntoView({block:'nearest'});
    }
  }
  function enregistrer(i,infos){
    const p=etat.escales||={};p[i]={...p[i],...infos};garder();
  }
  function bilan(){
    if(!etat.escales)return '';
    return '<h3>Les cinq escales</h3>'+lecons.map(([son,,ms],i)=>{
      const p=etat.escales[i];if(!p)return '';
      const revoir=ms.map(x=>x[0]).filter(m=>p.revoir?.includes(m));
      return '<p><b>'+son+'</b> · '+(p.lu?'Histoire terminée':'Atelier terminé')+(revoir.length?' · À reprendre ensemble · '+revoir.join(', '):'')+'</p>';
    }).join('');
  }
  const image=m=>'<img alt="" draggable="false" src="papier/'+m+'.webp">';
  function installer(scene,decor){
    scene.classList.add('escale');
    if(decor==='berceau')scene.insertAdjacentHTML('beforeend','<div class="nid">'+image('nid')+'</div>');
    if(decor==='carte')scene.insertAdjacentHTML('beforeend','<div class="poney">'+image('cheval')+'</div>');
    if(decor==='veilleuse')scene.classList.add('gris');
  }
  // Tout tracé accepte aussi des touches successives, ou le clavier.
  async function jeu(scene,mot,j,raconter){
    const i=contes.findIndex(c=>scene.classList.contains(c.decor));
    const k=contes[i].pas.findIndex(p=>p.mot===mot);
    if(k<1)return;
    const t=textes[i], cible=scene.querySelector('[data-mot="'+mot+'"]');
    const zone=document.createElement('div');zone.className='manip';scene.append(zone);
    const placer=(nom,x,y,classe,html='')=>{
      const b=bouton(zone,html,classe,nom);b.style.left=x+'%';b.style.top=y+'%';return b;
    };
    const attendre=async p=>{await raconter(t[k===1?5:8]);await j.attendre(p)};
    const ramasser=(b,action)=>clic(b).then(()=>{b.disabled=true;b.classList.add('pris');action?.();if(b.isConnected)carillon([690])});
    const tracer=async(points,classe)=>{
      let n=0;
      const touches=points.map(([x,y],a)=>placer('Étape '+(a+1),x,y,'balise '+classe,classe==='trajet'?image('astre'):''));
      const p=new Promise(ok=>{
        const avance=b=>{
          if(b!==touches[n])return;
          b.classList.remove('suite');b.disabled=true;b.classList.add('passe');
          if(b.isConnected)carillon([520+n*120]);
          if(++n===touches.length)return ok();
          touches[n].classList.add('suite');
        };
        touches[0].classList.add('suite');
        touches.forEach(b=>b.onclick=()=>avance(b));
        zone.onpointerdown=e=>{if(e.pointerType!=='mouse')zone.setPointerCapture(e.pointerId);zone.onpointermove(e)};
        zone.onpointermove=e=>{
          if(!e.buttons||!touches[n])return;
          const r=touches[n].getBoundingClientRect();
          if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<Math.max(38,r.width*.7))avance(touches[n]);
        };
      });
      await attendre(p);
    };
    if(i===0&&k===1){
      let total=0;
      const peindre=new Promise(ok=>{
        const colorer=n=>{
          total=Math.min(100,total+n);
          scene.style.setProperty('--gris',(100-total)+'%');
          if(total===100)ok();
        };
        const toile=placer('Peindre le ciel',50,32,'toile');
        toile.onpointermove=e=>{if(e.buttons)colorer(4)};
        toile.onclick=()=>colorer(35);
      });
      await attendre(peindre);scene.classList.remove('gris');
    }else if(i===0){
      const petales=[[39,38],[54,25],[69,38]];
      await attendre(Promise.all(petales.map(([x,y])=>ramasser(placer('Pétale',x,y,'petale-lune')))));
      cible.classList.add('eclose');
    }else if(i===1&&k===1){
      await tracer([[24,60],[76,60]],'rubans');
      scene.classList.add('attache');
    }else if(i===1){
      let n=0;
      const coeur=placer('Battement du cœur',50,33,'coeur',image('cœur'));
      const p=new Promise(ok=>coeur.onclick=()=>{animer(coeur,'pouls',230);carillon([480+n*95]);if(++n===3)ok()});
      await attendre(p);scene.classList.add('eclosion');
      scene.insertAdjacentHTML('beforeend','<div class="oisillon">'+vignette('hibou')+'</div>');
    }else if(i===2&&k===1){
      zone.classList.add('piste');
      await tracer([[23,34],[23,72],[78,72]],'trajet');
      scene.classList.add('arrivee');
    }else if(i===2){
      await attendre(Promise.all([[21,20],[49,40],[78,23]].map(([x,y])=>ramasser(placer('Botte de foin',x,y,'botte',image('foin'))))));
      scene.classList.add('festin');
    }else if(i===3&&k===1){
      zone.classList.add('roule');
      const bille=placer('Faire rouler la bille',45,70,'boule',image('bille'));
      const p=new Promise(ok=>{
        bille.onclick=ok;
        bille.onpointerdown=e=>{
          bille.setPointerCapture(e.pointerId);
          bille.onpointerup=bille.onpointercancel=()=>{bille.onpointermove=null;bille.style.translate='';bille.firstChild.style.rotate=''};
          bille.onpointermove=v=>{
            const dx=Math.max(0,v.clientX-e.clientX);
            bille.style.translate=dx+'px 0';bille.firstChild.style.rotate=dx*3+'deg';
            if(dx>scene.clientWidth*.25){bille.onpointermove=null;ok()}
          };
        };
      });
      await attendre(p);scene.classList.add('rebond');
    }else if(i===3){
      const papillon=placer('Papillon',73,54,'papillon',image('papillon'));
      await attendre(clic(papillon));papillon.disabled=true;scene.append(papillon);
      scene.classList.add('danse');
      scene.querySelector('[data-mot="bille"]').classList.add('emportee');
      papillon.insertAdjacentHTML('beforeend',image('bille'));
    }else if(k===1){
      await attendre(Promise.all([[27,29],[51,19],[76,30]].map(([x,y])=>{
        const b=placer('Nuage',x,y,'brume-neige',vignette('nuage'));
        b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);b.onpointermove=v=>{if(Math.abs(v.clientX-e.clientX)>33)b.click()}};
        return ramasser(b);
      })));
    }else{
      zone.insertAdjacentHTML('beforeend','<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%;pointer-events:none"><path d="M69 46L53 57 36 68 21 79" fill="none" stroke="ivory" stroke-width="1"/></svg>');
      await tracer([[69,46],[53,57],[36,68],[21,79]],'trajet');
      scene.insertAdjacentHTML('beforeend','<div class="brebis">'+image('agneau')+'</div>');
      scene.classList.add('retrouves');
    }
    zone.remove();Vie.gerbe(cible);await j.pause(870);
  }
  return {textes,lecons,livres,contes,menu,enregistrer,bilan,installer,jeu};
})();
