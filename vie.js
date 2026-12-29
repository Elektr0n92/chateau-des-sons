'use strict';
const Vie = (() => {
  const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const entree = '<button class="rond" id="carnet" aria-label="Mon carnet"><svg viewBox="0 0 48 48"><path d="M8 5h30q4 0 4 4v31H10q-5 0-5-5V10q0-5 3-5" fill="#087e81"/><path d="M12 5v31" stroke="#55cbb4" stroke-width="4"/><path d="m27 9 3 8 9 1-7 6 2 9-7-5-8 5 2-9-6-6 9-1Z" fill="#ffda59"/><path d="M10 38h30v4H10q-5-2 0-4" fill="#ffeaca"/></svg></button>';

  function souvenir(m, lu=false) {
    if (!MOTS[m] || MOTS[m].invente) return;
    const collection = etat.souvenirs ||= {};
    if (!collection[m] || lu && collection[m] !== 2) {
      collection[m] = lu ? 2 : 1;
      garder();
    }
  }

  function carnet() {
    taire(); partie++;
    const mots = new Set(Object.keys(etat.souvenirs || {}));
    for (const e of [CIEL[0].conte,...TOUTES.filter(e=>e.jeu==='conte')])
      if (etat.faits[e.id]) for (const p of e.pas) if(!p.lettre) mots.add(p.mot);
    const amis = LETTRES.filter(l=>eveil(l)===3 || (etat.faits[CIEL[0].conte.id] && CIEL[0].conte.pas.some(p=>p.lettre===l)));
    const cartes = [...mots].filter(m=>MOTS[m]).reverse().map(m=>({m,lu:etat.souvenirs?.[m]===2}));
    for (const l of amis) if (!mots.has(LETTRE[l].ami)) cartes.push({m:LETTRE[l].ami,l});
    app.innerHTML = '<div class="recueil"><header><button class="rond" aria-label="Retour">'+ICONES.maison+'</button><h1>Mon carnet</h1><b>★ '+cartes.length+'</b></header><main></main></div>';
    const page=app.querySelector('.recueil main');
    app.querySelector('header button').onclick=()=>{taire();accueil()};
    const liste=()=>{
      taire();
      page.innerHTML = cartes.length ? '<div class="collection">'+cartes.map(({m,l,lu})=>
        '<button>'+(lu?'<i aria-label="Lecture reconnue">★</i>':'')+'<span>'+(imageDe(m)||'✦')+'</span><b>'+(l||m)+'</b></button>').join('')+'</div>'
        : '<div class="vide-livre"><img src="papier/abeille.webp" alt=""><h2>Réveille ta première étoile !</h2><p>Ses amis viendront vivre ici.</p><button class="gros">Jouer</button></div>';
      if (!cartes.length) {page.querySelector('button').onclick=()=>{etat.lieu='ciel';ciel(0)};return}
      page.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>ouvrir(cartes[i],page.scrollTop));
    };
    function ouvrir({m,l},pos) {
      const syl = MOTS[m]?.syl;
      const parties = !l && syl?.length>1 && syl.every((s,i)=>SONS[sonSyl(m,i)]);
      page.innerHTML='<div class="page-mot"><button class="petit retour-liste">‹ Mon carnet</button><button class="portrait" aria-label="Écouter le mot">'+(imageDe(m)||'✦')+'</button><div class="mot-carnet">'+(l?'<button>'+l+'</button>':dessinerSyllabes(m,'couleur'))+'</div><div class="jeu-carnet"></div></div>';
      if ('abeille renard cygne tortue éléphant caribou loulou cheval lama vache chat mouche koala zèbre dauphin tigre coq hibou mouton cochon panda lapin taupe chameau'.split(' ').includes(m)){
        const choix=document.createElement('button');choix.className='petit mon-ami';
        const actualiser=()=>{
          choix.textContent=etat.compagnon===m?'♥ Mon compagnon':'♡ Choisir cet ami';
          choix.setAttribute('aria-pressed',String(etat.compagnon===m));
        };
        choix.onclick=()=>{
          etat.compagnon=etat.compagnon===m?null:m;garder();actualiser();
          if(etat.compagnon){gerbe(page.querySelector('.portrait'));dire(m)}
        };
        actualiser();page.querySelector('.page-mot').append(choix);
      }
      page.scrollTop=0;
      const zone=page.querySelector('.jeu-carnet'), titre=page.querySelector('.mot-carnet');
      page.querySelector('.retour-liste').onclick=()=>{liste();page.scrollTop=pos};
      page.querySelector('.portrait').onclick=()=>dire(m);
      if (l) {titre.firstChild.onclick=()=>dire(l==='h'?PHRASES.estMuette:l);return}
      const ecouter=(i)=>{const son=sonSyl(m,i);return dire(SONS[son]?son:m)};
      [...titre.children].forEach((s,i)=>{
        const b=document.createElement('button');s.replaceWith(b);b.append(s);
        b.onclick=()=>ecouter(i);
      });
      if (!parties) return;
      const depart=()=>{
        zone.innerHTML='<button class="gros">Recomposer le mot</button>';
        zone.firstChild.onclick=()=>{
          let n=0, occupe=false;
          dire(PHRASES.morceaux);
          const ordre=melange(syl.map((_,i)=>i));
          if(ordre.every((k,i)=>sylTexte(syl[k])===sylTexte(syl[i]))) ordre.push(ordre.shift());
          zone.innerHTML='';
          for (const i of ordre) {
            const b=document.createElement('button');b.innerHTML=avecMuettes(syl[i]);b.className='tuile-mot';zone.append(b);
            b.onclick=async()=>{
              if(occupe)return;
              if(sylTexte(syl[i])!==sylTexte(syl[n])){animer(titre.children[n],'indice');return}
              occupe=true;b.disabled=true;titre.children[n].classList.add('pose');
              await ecouter(n++);
              if(!b.isConnected)return;
              if(n===syl.length){gerbe(titre);await dire(m);if(!b.isConnected)return;depart();[...titre.children].forEach(e=>e.classList.remove('pose'))}
              occupe=false;
            };
          }
        };
      };
      depart();
    }
    liste();
  }

  function parents() {
    const bloc=app.querySelector('#sons-parents'), q=bloc.querySelector('input[type=search]'), liste=bloc.querySelector('div');
    const notes=new Set(etat.aRevoir||[]);
    const compteur=bloc.querySelector('summary');
    function remplir(){
      compteur.textContent='Écouter les voix · '+notes.size+' à vérifier';
      liste.replaceChildren();
      for(const mot of Object.keys(SONS)){
        if(!mot.toLowerCase().includes(q.value.toLowerCase().trim()) || (bloc.querySelector('#notes').checked&&!notes.has(mot)))continue;
        const ligne=document.createElement('div'),b=document.createElement('button'),marque=document.createElement('button');
        b.textContent='▶  '+mot;b.onclick=()=>dire(mot);
        marque.textContent=notes.has(mot)?'✓ Noté':'À vérifier';
        marque.setAttribute('aria-pressed',String(notes.has(mot)));
        marque.onclick=()=>{
          if(notes.has(mot))notes.delete(mot);else notes.add(mot);
          etat.aRevoir=[...notes];garder();remplir();
        };
        ligne.append(b,marque);liste.append(ligne);
      }
    }
    bloc.ontoggle=()=>{if(bloc.open)remplir();else taire()};
    bloc.querySelector('#notes').onchange=q.oninput=remplir;
    app.querySelector('#nature').onchange=e=>{etat.nature=e.target.checked;garder()};
  }

  function gerbe(el) {
    if(calme())return;
    const r=el.getBoundingClientRect();
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6, x=Math.cos(a)*Math.max(r.width,el.offsetWidth)*.62,y=Math.sin(a)*Math.max(r.height,el.offsetHeight)*.58;
      const e=document.createElement('i');e.className='paillettes-carnet';e.ariaHidden='true';e.textContent=i%3?'✦':'✧';
      e.style.left=r.left+r.width/2+x+'px';e.style.top=r.top+r.height/2+y+'px';
      el.closest('.partie,.recueil,.accueil')?.append(e);
      e.animate([{opacity:0,transform:'scale(.3)'},{opacity:1,offset:.24},{opacity:0,transform:'translate('+Math.cos(a)*44+'px,'+(Math.sin(a)*42-12)+'px) rotate(105deg)'}],{duration:570+i*18}).onfinish=()=>e.remove();
    }
  }

  // Les deux disques rejoignent leur centre commun avant que le son soit dit.
  async function joindre(g,d,j){
    if(calme())return;
    const p=g.getBoundingClientRect(),q=d.getBoundingClientRect(),r=j.plateau.getBoundingClientRect();
    for(const [e,b,s] of [[g,p,1],[d,q,-1]]){
      const x=r.left+r.width/2-b.left-b.width/2-s*b.width*.33,y=r.top+r.height/2-b.top-b.height/2;
      e.style.pointerEvents='none';
      e.animate([{translate:'0px 0px'},{translate:x+'px '+y+'px',scale:'.84'}],{duration:210,easing:'ease-out',fill:'forwards'});
    }
    await j.pause(210);
  }

  function paysage(terre){
    const saison=+terre.dataset.l;
    const bande=document.createElement('div');bande.className='brise';bande.ariaHidden='true';
    for(let i=0;i<11;i++){
      const e=document.createElement('i');
      e.style.cssText='left:'+((i*37+7)%96)+'%;top:'+(20+(i*17)%47)+'%;animation-delay:-'+i*1.7+'s;animation-duration:'+(5+i%6)+'s';
      bande.append(e);
    }
    if(saison===3||saison===0)for(let i=0;i<3;i++){
      const o=document.createElement('b');o.style.cssText='top:'+(18+i*5)+'%;animation-delay:-'+(3+i*1.35)+'s';bande.append(o);
    }
    terre.append(bande);
  }

  // Un souffle de vent ou de ressac ponctuel. Aucun son pendant la lecture ou la parole.
  function nature(scene,decor){
    if(etat.nature===false||!ctx)return;
    const mer=['rivage','phare'].includes(decor), froid=['plaine','lanternes'].includes(decor);
    let suivant=0, source;
    const couper=()=>{if(source){const t=ctx.currentTime,volume=source.gain.value;
        source.gain.cancelScheduledValues(t);source.gain.setValueAtTime(volume,t);source.gain.linearRampToValueAtTime(0,t+.012);source=null}};
    const verifier=()=>{
      if(!scene.isConnected){clearInterval(timer);observateur.disconnect();couper();return}
      if(document.hidden||ctx.state!=='running'||document.body.classList.contains('parle')||scene.parentNode.querySelector('.lecture:not(.cachee)')||app.querySelector('.ecoute.la')){couper();return}
      if(ctx.currentTime<suivant)return;
      const t=ctx.currentTime;
      suivant=t+4+Math.random()*4;
      const g=source=ctx.createGain();g.connect(ctx.destination);
      const duree=mer?2.6:froid?2:.55;
      const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=mer ? .7 : 2;f.frequency.value=mer?420:315;
      const o=mer||froid?ctx.createBufferSource():ctx.createOscillator();
      if(mer||froid){
        const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*duree),ctx.sampleRate);
        const data=b.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
        o.buffer=b; o.connect(f).connect(g);
        f.frequency.linearRampToValueAtTime(mer?900:505,t+duree*.5);f.frequency.linearRampToValueAtTime(250,t+duree);
      }else{
        o.frequency.setValueAtTime(1410,t);o.frequency.exponentialRampToValueAtTime(2310,t+.13);
        o.frequency.exponentialRampToValueAtTime(1550,t+.26);o.frequency.exponentialRampToValueAtTime(2040,t+.46);o.connect(g);
      }
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(mer||froid ? .06 : .009,t+duree*.34);g.gain.linearRampToValueAtTime(0,t+duree);
      o.start(t);o.stop(t+duree);
    };
    const observateur=new MutationObserver(()=>{
      if(document.body.classList.contains('parle') || scene.parentNode?.querySelector('.lecture:not(.cachee)')) couper();
    });
    const options={attributes:true,attributeFilter:['class']};
    observateur.observe(document.body, options);
    observateur.observe(scene.parentNode.querySelector('.lecture'),options);
    const timer=setInterval(verifier,140);
  }

  // Le dernier tableau se construit avec les trois amis choisis par l'enfant.
  function final(scene,decor) {
    const bande=document.createElement('div');bande.className='souvenir-final';
    bande.setAttribute('aria-hidden','true');
    const nuit=['plaine','lanternes','phare','rivage'].includes(decor);
    const choisis=new Set();
    for(let i=0;i<3;i++){const place=document.createElement('span');place.textContent=nuit?'✧':'✿';bande.append(place)}
    scene.append(bande);
    return e=>{
      const mot=e.dataset.mot;
      if(choisis.has(mot))return;
      if(choisis.size===3){
        choisis.clear();
        [...bande.children].forEach(b=>b.textContent=nuit?'✧':'✿');
        bande.classList.remove('complet');
      }
      const place=bande.children[choisis.size], p=e.getBoundingClientRect(), q=place.getBoundingClientRect();
      choisis.add(mot); place.innerHTML=imageDe(mot)||'★';
      if(!calme())place.animate([{translate:(p.left+p.width/2-q.left-q.width/2)+'px '+(p.top+p.height/2-q.top-q.height/2)+'px',scale:'.45',opacity:.25},{rotate:'-12deg',offset:.65},{translate:'0px 0px',rotate:'0deg',opacity:1}],{duration:570,easing:'ease-out'});
      if(choisis.size===3){
        bande.classList.add('complet');
        setTimeout(()=>{if(bande.isConnected)gerbe(bande)},530);
        if(!calme()) for(let i=0;i<15;i++){
          const feuille=document.createElement('i');feuille.className='petale';
          feuille.textContent=nuit?'✦':'✿';feuille.style.left=(i*37%98)+'%';scene.append(feuille);
          feuille.animate([{transform:'translateY(0)'},{transform:'translate(32px,45cqh) rotate(140deg)'},{transform:'translate(-12px,104cqh) rotate(340deg)'}],{duration:2200+Math.random()*1800,delay:i*65}).onfinish=()=>feuille.remove();
        }
      }
    };
  }

  // Uniquement dans la série d'images de la leçon. Aucune attente imposée.
  function revision(m,juste){
    const calendrier=etat.revisions ||= {};
    const palier=juste ? Math.min((calendrier[m]?.palier||0)+1,4) : 0;
    calendrier[m]={palier,date:Date.now()+[0,1,3,7,14][palier]*86400000};
    garder();
  }
  function priorite(m){
    const r=etat.revisions?.[m];
    return 4*(etat.rates[m]||0)+(!r?1:r.date<=Date.now()?2:0);
  }
  function compagnon(){
    const m=etat.compagnon;
    if(!m||!MOTS[m]||!vignette(m))return '';
    const n=Object.keys(etat.souvenirs||{}).length;
    return '<span class="compagnon" aria-hidden="true" style="--taille:'+(n>=12?1:n>=5?.85:.7)+'">'+vignette(m)+'</span>';
  }
  return {revision,priorite,final,compagnon,get entree(){return compagnon()?entree.replace(/<svg.*<\/svg>/,compagnon()):entree},carnet,parents,gerbe,joindre,souvenir,paysage,nature};
})();
