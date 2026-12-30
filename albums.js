'use strict';
// Le texte est lu par l’enfant. Seuls les mots touchés sont prononcés.
const Albums=(()=>{
  const livres=[
  [
    "Le train de la reine",
    "La reine a un petit train bleu. Ce matin, elle va à la fête.",
    "Dans le train, il y a du pain et un gros gâteau.",
    "Le train roule dans la plaine. La neige tombe.",
    "Tout à coup, le train freine. Un sapin barre la voie !",
    "La reine pousse le sapin. Rien ne bouge.",
    "Un lapin arrive. Puis deux. Puis dix ! « Venez ! »",
    "La reine et les lapins poussent ensemble. La voie est libre !",
    "Mais où est la fête ? Les lapins ont une idée.",
    "La reine coupe le gâteau. La fête aura lieu dans le train !"
  ],
  [
    "Le soleil dans le puits",
    "À la fin du jour, près du portail, une grenouille saute sur le bord du puits.",
    "Au fond du puits, elle voit un rond jaune. « Le soleil est tombé ! »",
    "Elle appelle son ami, le petit écureuil. Il arrive en pyjama.",
    "« Vite ! Il faut sortir le soleil de là avant la nuit ! »",
    "Le petit écureuil fait glisser un seau au bout de la corde.",
    "La grenouille tire de toutes ses forces. Le seau remonte.",
    "Le seau est plein de lumière. Mais le soleil est encore au fond !",
    "Un nuage passe dans le ciel. Le rond jaune disparaît.",
    "Le nuage file. Le soleil revient, dans le ciel et dans le puits. « Ah ! Il se regarde dans son miroir ! »"
  ],
  [
    "Le tambour de minuit",
    "Au château, un petit dragon impatient attend minuit. Il veut jouer du tambour pour la fête.",
    "Il pose son tambour dans sa chambre et va chercher une baguette.",
    "À son retour, le tambour a disparu ! Il reste une plume sur le tapis.",
    "« Une plume ! » Le dragon pense au pigeon qui vit en haut de la tour.",
    "Il grimpe les marches. Le pigeon dort, la tête sous son aile.",
    "Soudain, un bruit vient du jardin. Boum ! Puis un autre. Boum !",
    "Le dragon allume sa lampe. Une drôle de boule roule sous le pont.",
    "Son tambour ! Un hérisson est coincé dedans. Il a fait un trou dans la peau du tambour.",
    "Le dragon ouvre le tambour. Le hérisson sort et sourit. À minuit, ils font de la musique ensemble, avec deux casseroles !"
  ]
];
  const aides={};
  for(const code of `
l.e t.r.ain d.e l.a r.ei/n._e a un p.e/t.i._t b.l.eu c.e m.a/t.in e.ll._e v.a à f.ê/t._e
d.an._s i.l y d.u p.ain et g.r.o._s g.â/t.eau r.ou/l._e p.l.ai/n._e n.ei/g._e t.om/b._e
t.ou._t c.ou._p f.r.ei/n._e s.a/p.in b.a.rr._e v.oi._e p.ou/ss._e r.ien n.e b.ou/g._e
l.a/p.in a/rr.i/v._e p.ui._s d.eu._x d.i.x v.e/n.ez l.es l.a/p.in._s p.ou/ss._ent
en/s.em/b.l._e est l.i/b.r._e m.ai._s où on._t u.n._e i/d.é._e c.ou/p._e au/r.a l.ieu
s.o/l.eil p.ui._ts f.in j.ou.r p.r.è._s p.o.r/t.ail g.r.e/n.ouill._e s.au/t._e s.u.r
b.o.r._d au f.on._d v.oi._t r.on._d j.au/n._e t.om/b.é a/pp.e/ll._e s.on a/m.i
é/c.u/r.euil en p.y/j.a/m.a v.i/t._e f.au._t s.o.r/t.i.r l.à a/v.an._t n.ui._t f.ai._t
g.l.i/ss.er s.eau b.ou._t c.o.r/d._e t.i/r._e t.ou/t._es s.es f.o.r/c._es r.e/m.on/t._e
p.l.ein l.u/m.i.è.r._e en/c.o.r._e n.u/a.g._e p.a/ss._e c.i.e.l d.i.s/p.a/r.aî._t
f.i/l._e r.e/v.ien._t a._h s.e r.e/g.a.r/d._e m.i/r.oi.r t.am/b.ou.r m.i/n.ui._t
ch.â/t.eau d.r.a/g.on im/p.a/t.i.en._t a/tt.en._d v.eu._t j.ou/er p.ou.r p.o/s._e s.a
ch.am/b.r._e ch.e.r/ch.er b.a/gu.e.tt._e r.e/t.ou.r d.i.s/p.a/r.u r.e.s/t._e p.l.u/m._e
t.a/p.i._s p.en/s._e p.i/ge.on qu.i v.i._t _h.au._t t.ou.r g.r.im/p._e m.a.r/ch._es
d.o.r._t t.ê/t._e s.ou._s ai/l._e s.ou/d.ain b.r.ui._t v.ien._t j.a.r/d.in b.ou.m
au/t.r._e a/ll.u/m._e l.am/p._e d.r.ô/l._e b.ou/l._e p.on._t _h.é/r.i/ss.on c.oin/c.é
d.e/d.an._s t.r.ou p.eau ou/v.r._e s.o.r._t s.ou/r.i._t i.l._s f.on._t m.u/s.i/qu._e
a/v.e.c c.a/ss.e/r.o/l._es
  `.trim().split(/\s+/)){
    aides[code.replace(/[./_]/g,'')]=code.split('/').map(s=>s.split('.'));
  }
  // Les deux intrus doivent sonner autrement dans ce mot.
  const ateliers=[
    [['train','ain','ou','an'],['neige','ei','ou','au'],['fête','ê','a','u'],['mais','ai','ou','oi']],
    [['venez','ez','on','ir'],['glisser','er','on','ir'],['pousse','ss','ch','s'],['bouge','g','l','t']],
    [['nuit','ui','ou','oi'],['rien','ien','on','ou'],['plein','ein','ou','an'],['près','è','i','u']],
    [['soleil','eil','on','ou'],['portail','ail','eau','ou'],['écureuil','euil','on','in'],['grenouille','ouill','in','on']],
    [['tambour','am','ou','om'],['ensemble','em','ou','om'],['grimpe','im','om','ou'],['tombe','om','am','ou']],
    [['baguette','gu','ch','l'],['pigeon','ge','g','t'],['coincé','c','t','l'],['musique','s','ss','ch']]
  ];
  const questions=[
    [['Que transporte la reine pour la fête ?','gâteau','sapin','neige'],['Qui aide la reine ?','lapins','dragon','pigeon'],['Où a lieu la fête ?','train','tour','jardin']],
    [['Qui arrive en pyjama ?','écureuil','reine','dragon'],['Que tire la grenouille ?','corde','plume','lampe'],['Que voit la grenouille au fond du puits ?','soleil','château','sapin']],
    [['Que reste-t-il sur le tapis ?','plume','lampe','baguette'],['Qui dort en haut de la tour ?','pigeon','hérisson','lapin'],['Avec quoi font-ils de la musique à la fin ?','casseroles','tambour','seau']]
  ];
  const image=(i,p)=>'papier/page-'+i+'-'+p+'.webp';
  function bilan(){
    return '<p>Lecture autonome · '+livres.filter((_,i)=>etat.albums?.[i]?.lu).length+' / 3 albums terminés · '+ateliers.filter((_,i)=>etat.albums?.ateliers?.[i]).length+' / 6 ateliers réussis</p>';
  }
  function ouvrir(demo=false){
    const suivi=demo?{}:(etat.albums||={});
    const sauver=()=>{if(!demo)garder()};
    function cadre(titre,retour){
      partie++;taire();fermerMicro();Ecoute.arret?.();
      app.innerHTML='<section class="albums"><header><button aria-label="Retour">‹</button><strong>'+titre+'</strong></header><main></main></section>';
      app.querySelector('header button').onclick=retour;
      return app.querySelector('main');
    }
    function menu(){
      const zone=cadre('Je lis tout seul',()=>Escales.menu(demo));
      for(const [i,[titre]] of livres.entries()){
        const fiche=document.createElement('article');zone.append(fiche);
        const info=suivi[i]||{};
        const b=bouton(fiche,'<img alt="" src="'+image(i,[0,1,0][i])+'"><span>'+titre+'<small>'+(info.page?'Continuer · page '+(info.page+1):info.lu?'★ Relire':'Lire · 9 pages')+'</small></span>','couverture-album');
        b.onclick=()=>page(i,info.page||0);
        for(const k of [2*i,2*i+1]){
          bouton(fiche,(suivi.ateliers?.[k]?'★ ':'')+ateliers[k].map(a=>a[1]).join(' · '),'graphies').onclick=()=>atelier(k);
        }
      }
      zone.insertAdjacentHTML('beforeend','<p>Les boutons sous chaque livre permettent de préparer les sons.'+(demo?' Essai sans sauvegarde.':'')+'</p>');
    }
    function mot(m){
      const cle=m.toLowerCase();
      const html=dessinerSyllabes(cle,null,aides[cle]);
      return m===cle?html:html.replace(/>(\p{L})/u,(_,l)=>'>'+l.toUpperCase());
    }
    function page(i,p){
      const info=suivi[i]||={};info.page=p;sauver();
      const zone=cadre(livres[i][0],menu);
      zone.className='lecture-album';
      zone.innerHTML='<img alt="" src="'+image(i,p)+'"><div><div class="texte-album aide-'+aideLecture()+'"></div><small>Touche un mot pour l’écouter.</small><footer></footer></div>';
      const ligne=zone.querySelector('.texte-album');
      const phrase=livres[i][p+1].replace(/ ([!?»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
      for(const morceau of phrase.split(' ')){
        const m=morceau.match(/\p{L}+/u)[0];
        const b=bouton(ligne,morceau.replace(m,mot(m)),'lire-mot',m);
        b.onclick=async()=>{
          reveillerSon();ligne.querySelector('.actif')?.classList.remove('actif');
          b.classList.add('actif');await dire(m.toLowerCase());b.classList.remove('actif');
        };
      }
      const nav=zone.querySelector('footer');
      bouton(nav,'‹','','Page précédente').onclick=()=>p?page(i,p-1):menu();
      nav.insertAdjacentHTML('beforeend','<b>'+(p+1)+' / 9</b>');
      bouton(nav,p===8?'Le défi':'›','suite','Suite').onclick=()=>p===8?quiz(i,0):page(i,p+1);
    }

    function choix(zone,options,afficher,suite){
      const groupe=document.createElement('div');groupe.className='choix-album';zone.append(groupe);
      for(const m of melange(options)){
        const b=bouton(groupe,afficher(m),'',m);
        b.onclick=()=>{
          if(m!==options[0]){
            b.disabled=true;zone.querySelector('small').textContent='Essaie encore…';return;
          }
          groupe.inert=true;b.classList.add('juste');
          zone.querySelector('small').textContent='Bravo !';
          setTimeout(()=>{if(zone.isConnected)suite()},550);
        };
      }
    }
    function atelier(k,n=0){
      const zone=cadre('Les sons du livre · '+(n+1)+' / 4',menu);
      const [m,g,a,b]=ateliers[k][n];
      zone.className='defi-album';
      zone.innerHTML='<small>Écoute et complète le mot.</small>';
      const son=bouton(zone,ICONES.son+' '+m.replace(g,'…'),'trou','Écouter le mot');
      son.onclick=()=>{reveillerSon();dire(m)};
      son.onclick();
      choix(zone,[g,a,b],x=>x,()=>{
        zone.innerHTML='<small>Lis le mot en entier.</small>';
        bouton(zone,mot(m),'trou aide-'+aideLecture(),m).onclick=()=>dire(m);
        bouton(zone,n===3?'Terminé !':'Suite','suite').onclick=()=>{
          if(n<3)return atelier(k,n+1);
          (suivi.ateliers||={})[k]=true;sauver();menu();
        };
      });
    }
    function quiz(i,n){
      const zone=cadre('Le défi · '+(n+1)+' / 3',()=>page(i,8));
      const [q,...options]=questions[i][n];
      zone.className='defi-album aide-'+aideLecture();
      zone.innerHTML='<h2>'+q+'</h2><small>Choisis le bon mot.</small>';
      choix(zone,options,mot,()=>{
        if(n<2)return quiz(i,n+1);
        suivi[i]={lu:true,page:0};sauver();
        zone.innerHTML='<img alt="" src="'+image(i,8)+'"><h2>Bravo, tu as lu tout le livre !</h2>';
        bouton(zone,'Mes livres','suite').onclick=menu;
      });
      bouton(zone,'Relire','relire').onclick=()=>page(i,0);
    }
    menu();
  }
  return {ouvrir,bilan,livres,aides,questions,ateliers,image};
})();
