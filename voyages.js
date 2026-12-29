'use strict';
// Des étapes de même longueur que les royaumes précédents. Les mots de révision
// sont déjà décodables. Les images des nouveaux mots restent dans leur royaume.
const Voyages = (() => {
  const mots={
    panda:[['p','an'],['d','a']], ruban:[['r','u'],['b','an']], maman:[['m','a'],['m','an']],
    lapin:[['l','a'],['p','in']], lutin:[['l','u'],['t','in']],
    lait:[['l','ai','_t']], balai:[['b','a'],['l','ai']], palais:[['p','a'],['l','ai','_s']],
    taupe:[['t','au'],['p','_e']], saule:[['s','au'],['l','_e']], jaune:[['j','au'],['n','_e']],
    chameau:[['ch','a'],['m','eau']], chapeau:[['ch','a'],['p','eau']], bateau:[['b','a'],['t','eau']], cadeau:[['c','a'],['d','eau']]
  };
  const pieges={
    panda:'pendant bande papa dada',ruban:'rubis banc rouge roman',maman:'mamie lama moment',
    lapin:'sapin matin lutin latin lama',sapin:'lapin satin satinée',lutin:'lapin latin lutte',moulin:'mouton melon malin',
    lait:'la lit loupe le',balai:'bateau palais balle',palais:'balai papa parler',
    taupe:'tape soupe top',saule:'sale soupe sel',jaune:'jeune joue jour',
    chameau:'chapeau chat château',chapeau:'chameau château chat',bateau:'balle cadeau bâton',cadeau:'bateau café cacao'
  };
  for(const [m,syl] of Object.entries(mots)){
    MOTS[m]={syl};PAPIER.add(m);
  }
  Object.assign(PIEGES,pieges);
  const textes=[
  [
    "Un vent malicieux souffle dans la forêt de bambous.",
    "Qui prépare une surprise ?",
    "Un panda ! Il veut faire un joli nœud.",
    "Que déroule-t-il ?",
    "Un ruban ! Oh, le vent l'emporte !",
    "Attrape les deux bouts du ruban.",
    "À quoi va-t-il l'attacher ?",
    "Un ballon ! Il flotte au-dessus des feuilles.",
    "Pour qui est la surprise ?",
    "Maman ! Elle ouvre grand les bras.",
    "Fais glisser le ballon jusqu'à maman.",
    "Le panda et sa maman repartent ensemble, le ruban au vent.",
    "Le panda a un ruban.",
    "Maman a un ballon.",
    "Le panda a vu maman.",
    "La lettre A et la lettre N, ça fait an !",
    "Cherche le A et le N côte à côte.",
    "Touche les deux lettres qui font an."
  ],
  [
    "La lune se lève. Dans la clairière, plus rien ne bouge.",
    "Qui entend un drôle de bruit ?",
    "Un lapin ! Ses oreilles se dressent.",
    "Derrière quel arbre se cache son ami ?",
    "Un sapin ! Des lumières brillent entre ses branches.",
    "Allume les étoiles de la plus petite à la plus grande.",
    "Qui sort de sa cachette ?",
    "Un lutin ! Il cherche le vent.",
    "Que veut-il remettre en marche ?",
    "Un moulin ! Ses ailes sont immobiles.",
    "Fais tourner les ailes avec ton doigt.",
    "Les ailes tournent à nouveau. La clairière se réveille.",
    "Le lapin a vu le moulin.",
    "Le lutin a vu le sapin.",
    "Le lapin a vu le lutin.",
    "I et N ensemble, ça fait in !",
    "Cherche le I et le N côte à côte.",
    "Touche les deux lettres qui font in."
  ],
  [
    "Au jardin des roses, c'est le jour du grand bal.",
    "Qui est invité ?",
    "Le lapin ! Il se dépêche tellement qu'il renverse sa boisson.",
    "Qu'a-t-il renversé ?",
    "Du lait ! Il y en a partout.",
    "Essuie les gouttes avec ton doigt.",
    "Quel objet arrive en volant ?",
    "Un balai ! Il connaît le chemin du bal.",
    "Où emmène-t-il le lapin ?",
    "Au palais ! Les portes sont encore fermées.",
    "Touche les fleurs dans le même ordre.",
    "La fête commence ! Le lapin arrive juste à temps pour la première danse.",
    "Le lapin a du lait.",
    "Le lutin a un balai.",
    "Le lapin a vu le palais.",
    "A et I ensemble, ça fait ai !",
    "Cherche le A et le I côte à côte.",
    "Touche le A et le I ensemble."
  ],
  [
    "Ce matin, une couleur a disparu dans le jardin.",
    "Qui sort de terre pour la chercher ?",
    "Une taupe ! Elle a trouvé une feuille.",
    "De quel arbre vient cette feuille ?",
    "Un saule ! Une petite brise emporte ses feuilles.",
    "Fais glisser les feuilles sur l'arbre.",
    "Qui arrive avec ses pinceaux ?",
    "Un lutin ! Il a retrouvé la peinture.",
    "Quelle couleur manque au soleil ?",
    "Le jaune ! Voilà de quoi illuminer le jardin.",
    "Colorie le soleil avec ton doigt.",
    "Le soleil brille à nouveau. La taupe sourit sous le saule.",
    "La taupe a vu le saule.",
    "Le lutin a vu la taupe.",
    "Le lutin a un ballon jaune.",
    "A et U ensemble, ça fait au !",
    "Cherche le A et le U côte à côte.",
    "Touche le A et le U ensemble."
  ],
  [
    "Au bout du désert, il y a un lac bleu comme le ciel.",
    "Qui arrive après un long voyage ?",
    "Un chameau ! Le soleil lui chauffe les oreilles.",
    "Que cherche-t-il pour se protéger ?",
    "Un chapeau ! Il est juste à sa taille.",
    "Pose le chapeau sur sa tête.",
    "Qu'est-ce qui approche sur le lac ?",
    "Un bateau ! Il transporte un paquet mystérieux.",
    "Que contient la petite cabine ?",
    "Un cadeau ! Le ruban est bien serré.",
    "Tire sur le ruban pour ouvrir le cadeau.",
    "Une étoile ! Cette nuit, elle guidera le chameau dans le désert.",
    "Le chameau a un chapeau.",
    "Le lapin a un cadeau.",
    "Le chameau a vu le bateau.",
    "Les lettres E, A, U, ça fait eau !",
    "Cherche la lettre E, puis le A, puis le U.",
    "Touche les trois lettres qui font eau."
  ]
];
  const livres={};
  const fiches=[
    ['an','bambous','Les bambous','Le ruban de maman','panda ruban ballon maman','un un un -','pan man ban','mouton cochon ballon',
     [['an','on','a'],['pan','pa','pi'],['man','ma','mo'],['ban','ba','bo']],
     [[19,9,1.3],[43,19,.78],[34,56,.85],[80,11,1.52]],['01','32','03']],
    ['in','clairiere','La clairière','Le moulin endormi','lapin sapin lutin moulin','un un un un','pin lin tin','panda maman ruban',
     [['in','an','on'],['pin','pan','pi'],['lin','li','lo'],['tin','ti','ton']],
     [[15,10,1.1],[33,27,1.32],[49,8,1.2],[78,22,1.65]],['03','21','02']],
    ['ai','roses','Le jardin des roses','Le balai magique','lapin lait balai palais','le du un un','lai pai','lapin lutin sapin',
     [['ai','in','on'],['lai','la','li'],['pai','pa','pi'],['lai','lo','lu']],
     [[17,13,1.15],[37,10,.72],[52,19,1],[78,32,1.74]],['01','lutin 2','03']],
    ['au','couleurs','La prairie dorée','La couleur disparue','taupe saule lutin jaune','une un un le','tau sau jau','lait palais balai',
     [['au','an','ou'],['tau','tu','ta'],['sau','sa','su'],['jau','ja','ju']],
     [[16,13,1.2],[29,34,1.52],[81,13,1.2],[56,12,.64]],['01','20','2 or']],
    ['eau','oasis',"L’oasis",'Le cadeau du désert','chameau chapeau bateau cadeau','un un un un','meau peau teau deau','taupe saule jaune',
     [['eau','ou','an'],['meau','ma','mi'],['peau','pi','pu'],['teau','ta','ti'],['deau','da','du']],
     [[23,10,1.65],[54,46,.92],[79,31,1.28],[66,8,.95]],['01','lapin 3','02']]
  ];
  const associer=(s,ms)=>s.split(/ *([0-3]) */).filter(Boolean).map(x=>ms[x]||x).join('|');
  function illustrer(s){
    return s.split('|').map(m=>m==='or'?'<span class="ballon-or">'+vignette('ballon')+'</span>':vignette(m)).join('');
  }
  fiches.forEach(([son,decor,nom,titre,liste,articles,blocs,revoir,series,places,duos],i)=>{
    const t=textes[i],ms=liste.split(' '),art=articles.split(' ');
    const a=son[0], b=son.slice(1);
    const paires=[[a,b,son],...blocs.split(' ').map(m=>[m.slice(0,-son.length),son,m])];
    const cibles=ms.filter(m=>MOTS[m].syl.flat().includes(son));
    livres[decor]=[titre,ms[0]];
    PHRASES['copains-'+son]=t[15];PHRASES['aide-'+son]=t[16];PHRASES['chasse-'+son]=t[17];
    const pas=ms.map((mot,k)=>{
      PERSOS[mot] ||= {entre:'conte-voyage'};
      const [x,y,taille]=places[k];
      return {mot,art:art[k]==='-'?'':art[k],x,y,t:taille,dit:t[[1,3,6,8][k]],suite:t[[2,4,7,9][k]]};
    });
    const scenes=duos.map(s=>associer(s,ms));
    const phrases=scenes.map((bonne,k)=>[t[12+k],bonne,...scenes.filter(x=>x!==bonne)]);
    const def=(id,titre,signe,jeu,options)=>etape(son+'-'+id,titre,signe,jeu,options);
    const lire=(m,k)=>[m,k===0?'bloc':k<3?'couleur':'aucune'];
    LECONS.push({son,etapes:[
      def('revision','Je lis',revoir.split(' ')[0],'karaoke',{mots:revoir.split(' ').map(lire)}),
      def('fusion','Les copains',a+'+'+b,'fusion',{paires}),
      def('chasse','La chasse',son+' ?','chasse',{mots:cibles}),
      def('karaoke','Karaoké',cibles[0],'karaoke',{mots:cibles.map(lire)}),
      def('oreille',"J'écoute",paires[1][2],'oreille',{series}),
      def('images','Toute seule','★','images',{mots:ms,parmi:[...ms,'chat','moto']}),
      def('phrases','Phrases',ms[0],'phrases',{phrases}),
      def('conte','Histoire','✨','conte',{decor,debut:t[0],fin:t[11],pas})
    ]});
    const amis=Object.fromEntries(ms.map((m,k)=>[m,[[[21,39,62,81][k],[87,96,88,93][k],[147,104,121,139][k]]]]));
    const fonds=[['fleurs','Des fleurs !',[[12,76,108],[86,69,106]]],['papillons','Des papillons !',[[31,45,68],[62,29,60]]],['fanions','Des fanions !',[[67,49,183]]],['bosquet','Un buisson en fleurs !',[[16,49,155]]],['moulinon','Un moulin !',[[86,40,186]]],['tente','Une tente !',[[31,54,112]]],['arc','Un arc-en-ciel !',[[47,44,505]]]];
    ROYAUMES.push({nom,sol:['#afcb6b','#497190','#ffddbf','#fcd965','#fed191'][i],loin:'#b4e8ac',ciel:'#9bcafa',objets:fonds.slice(i).concat(fonds.slice(0,i)),amis});
  });
  const calme=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('calme');
  const pauseVisuelle=(e,frames,duree)=>{if(!calme())e.animate(frames,{duration:duree,easing:'ease-in-out'})};
  function bouton(zone,nom,x,y,forme,html=''){
    const b=document.createElement('button');b.className=forme;b.ariaLabel=nom;
    b.style.left=x+'%';b.style.top=y+'%';b.innerHTML=html;zone.append(b);return b;
  }
  // Chaque geste est aussi faisable au toucher simple ou au clavier.
  function glisser(source,vers,lie=null){
    return new Promise(ok=>{
      let pris=false,actif=false;
      const finir=()=>{
        if(actif)return;actif=true;
        const b=vers.getBoundingClientRect();
        source.style.pointerEvents='none';const depart=source.style.translate||'0px 0px';source.style.translate='0px 0px';
        const a=source.getBoundingClientRect();
        pauseVisuelle(source,[{translate:depart},{translate:(b.x+b.width/2-a.x-a.width/2)+'px '+(b.y+b.height/2-a.y-a.height/2)+'px'}],340);
        setTimeout(()=>{source.style.visibility='hidden';vers.classList.add('recu');ok()},330);
      };
      source.onpointerdown=e=>{
        const r=source.getBoundingClientRect();pris=true;source.setPointerCapture(e.pointerId);
        source.onpointermove=p=>{source.style.translate=(p.clientX-e.clientX)+'px '+(p.clientY-e.clientY)+'px';if(lie)lie.style.translate=source.style.translate};
        source.onpointerup=p=>{
          const b=vers.getBoundingClientRect();source.onpointermove=null;pris=false;if(lie)lie.style.translate='';
          if(Math.hypot(p.clientX-e.clientX,p.clientY-e.clientY)<10||Math.hypot(p.clientX-b.x-b.width/2,p.clientY-b.y-b.height/2)<Math.max(58,b.width*.8))finir();else source.style.translate='';
        };
        source.onpointercancel=()=>{pris=false;if(lie)lie.style.translate='';source.style.translate='';source.onpointermove=null};
      };
      source.onclick=e=>{if(!pris&&!e.detail)finir()};
    });
  }
  async function jeu(scene,mot,j,raconter){
    const i=fiches.findIndex(f=>scene.classList.contains(f[1])),k=fiches[i][4].split(' ').indexOf(mot);
    const ami=m=>scene.querySelector('[data-mot="'+m+'"]');
    if(i===0&&k===2)ami('ruban').classList.add('attache');
    if(k!==1&&k!==3)return;
    const zone=document.createElement('div');zone.className='jeu-voyage';scene.append(zone);
    const dernier=k===3;
    const prompt=textes[i][dernier?10:5];
    const poser=(nom,x,y,c,h)=>bouton(zone,nom,x,y,c,h);
    const ecouter=()=>raconter(prompt);
    const compte=(b)=>new Promise(ok=>b.onclick=()=>{b.disabled=true;b.classList.add('prise');carillon([790]);ok()});
    const cible=ami(mot);
    if(i===0&&!dernier){
      const bouts=[poser('Bout gauche',26,78,'bout'),poser('Bout droit',59,78,'bout')];
      const p=Promise.all(bouts.map(compte));await ecouter();await j.attendre(p);
      cible.classList.add('noue');
    }else if((i===0&&dernier)||(i===4&&!dernier)){
      const objet=ami(i===0?'ballon':'chapeau'),dest=ami(i===0?'maman':'chameau');
      objet.disabled=false;objet.classList.add('a-donner');const p=glisser(objet,dest,i===0?ami('ruban'):null);
      await ecouter();await j.attendre(p);objet.disabled=true;objet.classList.remove('a-donner');
      objet.style.visibility='';objet.classList.add('en-place');objet.onpointerdown=objet.onpointerup=objet.onclick=null;
      if(i===0)ami('ruban').classList.add('offert');
    }else if(i===1&&!dernier){
      const etoiles=[[48,22,42],[78,39,62],[18,30,83]].map(([x,y,d],n)=>{
        const b=poser('Étoile '+(n+1),x,y,'luciole','<img alt="" src="papier/astre.webp">');b.style.width=d+'px';return b});
      let n=0;
      const p=new Promise(ok=>etoiles.forEach((b,index)=>b.onclick=()=>{
        if(n!==index){animer(etoiles[n],'indice');return}
        b.classList.add('brille');b.disabled=true;carillon([570+n*126]);if(++n===3)ok();
      }));
      await ecouter();await j.attendre(p);
    }else if(i===1){
      const rotor=poser('Tourner les ailes',78,48,'ailes','<img draggable="false" alt="" src="papier/moulinon.webp">');
      let cumul=0;
      const p=new Promise(ok=>{
        const tourne=d=>{cumul+=Math.abs(d);rotor.style.rotate=cumul+'rad';if(cumul>=4){rotor.disabled=true;ok()}};
        rotor.onpointerdown=e=>{
          const r=cible.getBoundingClientRect(),angle=p=>Math.atan2(p.clientY-r.y-r.height*.3644,p.clientX-r.x-r.width/2);
          let a=angle(e);rotor.setPointerCapture(e.pointerId);
          rotor.onpointermove=p=>{const b=angle(p);tourne(Math.atan2(Math.sin(b-a),Math.cos(b-a)));a=b};
          rotor.onpointerup=rotor.onpointercancel=()=>rotor.onpointermove=null;
        };
        rotor.onclick=()=>tourne(1.42);
      });
      await ecouter();await j.attendre(p);rotor.classList.add('tourne');scene.append(rotor);
    }else if(i===2&&!dernier){
      const gouttes=[[24,55],[47,51],[65,61],[76,43]].map(([x,y])=>poser('Goutte de lait',x,y,'lait'));
      const p=Promise.all(gouttes.map(compte));
      zone.classList.add('essuyer');
      zone.onpointermove=e=>{if(!e.buttons)return;for(const b of gouttes){
        const r=b.getBoundingClientRect();if(Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)<43)b.click();
      }};
      await ecouter();await j.attendre(p);
    }else if(i===2){
      const fleurs=[23,50,77].map((x,n)=>poser('Fleur '+(n+1),x,31,'fleur-memoire','✿'));
      const ordre=melange(fleurs);let n=0;
      for(const b of fleurs)b.disabled=true;
      await ecouter();
      const p=new Promise(ok=>fleurs.forEach(b=>b.onclick=()=>{
        if(b!==ordre[n]){animer(ordre[n],'montre');return}
        b.disabled=true;b.classList.add('brille');carillon([650+n*150]);if(++n===3)ok();
      }));
      for(const b of ordre){animer(b,'montre',720);await j.pause(960)}
      for(const b of fleurs)b.disabled=false;
      await j.attendre(p);
    }else if(i===3&&!dernier){
      const feuilles=[[54,26],[76,48],[80,21]].map(([x,y])=>poser('Feuille',x,y,'feuille-or'));
      const p=Promise.all(feuilles.map(b=>glisser(b,cible)));await ecouter();await j.attendre(p);
    }else if(i===3){
      const soleil=poser('Colorier le soleil',56,37,'soleil-gris');
      const p=new Promise(ok=>{
        let niveau=0;
        const colorie=d=>{niveau+=d;soleil.style.setProperty('--peint',Math.min(100,niveau)+'%');if(niveau>=100)ok()};
        soleil.onclick=()=>colorie(35);
        soleil.onpointermove=e=>{if(e.buttons)colorie(4)};
      });
      await ecouter();await j.attendre(p);soleil.disabled=true;scene.append(soleil);
    }else{
      const ruban=poser('Tirer le ruban',67,76,'ouvrir-ruban',vignette('ruban'));
      const p=new Promise(ok=>{
        ruban.onclick=ok;ruban.onpointerdown=e=>{ruban.setPointerCapture(e.pointerId);ruban.onpointermove=t=>{if(Math.hypot(e.clientX-t.clientX,e.clientY-t.clientY)>42)ok()}};
      });
      await ecouter();await j.attendre(p);ruban.remove();
      const star=poser('Étoile',63,19,'astre-libre','<img src="papier/astre.webp" alt="">');star.disabled=true;scene.append(star);
      pauseVisuelle(star,[{translate:'0 50cqh',scale:'.1'},{translate:'0 0',scale:'1'}],900);
    }
    Vie.gerbe(cible);await j.pause(650);zone.remove();
  }
  return {livres,jeu,illustrer};
})();
