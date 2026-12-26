'use strict';
// Une marionnette par mot. Les boutons du conte restent les cibles de lecture et de glisser-déposer.
const Plaine = (() => {
  const piece = (nom, classe=nom) => `<img draggable="false" alt="" class="${classe}" src="papier/${nom}.webp">`;
  const patte = n => piece('patte','jambe j'+n);
  const dessins = {
    caribou: patte(0)+patte(1)+piece('corps')+patte(2)+patte(3)+
      `<i class="bois">${piece('tete','veille')}${piece('sommeil','ferme')}</i>`,
    bijou: piece('bijou','pendentif')+'<i class="reflet">✦</i>',
    moto: piece('roue','pneu arriere')+piece('roue','pneu avant')+piece('moto','cadre'),
    loulou: piece('loulou','veille')+piece('repos','ferme'),
    doudou: piece('ours')
  };
  const calme = () => document.body.classList.contains('calme') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const serie = (n, f) => Array.from({length:n}, (_,i) => f(i)).join('');
  function installer(scene) {
    scene.insertAdjacentHTML('afterbegin', `<div class="paysage" aria-hidden="true">
      <div class="horizon"></div>${piece('soleil')}<div class="lune"></div>
      ${piece('sapin','sapin gauche')}${piece('sapin','sapin droite')}
      <div class="traces">${serie(8,i=>`<i style="left:${i*13}%;top:${i*9+i%2*20}%;--i:${i}"></i>`)}</div>
      <div class="tresor">✦ <b>✦</b> ✦</div>
      <div class="flocons">${serie(22,i=>`<i style="left:${(i*37)%99}%;width:${3+i%5}px;animation-delay:-${i*1.7}s;animation-duration:${8+i%6}s"></i>`)}</div>
    </div>`);
  }

  // Sur la portion d'appui, le sabot recule de la distance parcourue par le corps.
  // La foulée de retour se fait au-dessus du sol. Déphasage des quatre pattes.
  function marcher(e, dx, dy, ms) {
    if (calme()) return;
    const taille = e.offsetWidth, pas = Math.max(1,Math.round(dx/(taille*.31)));
    const foulée = dx/pas;
    const cadres = fn => Array.from({length:pas*32+1},(_,i)=>fn(i/(pas*32)));
    const options = {duration:ms,easing:'ease-in-out'};
    e.animate([{translate: `${-dx}px ${dy}px`},{translate:'0px 0px'}],options);
    const corps = e.firstElementChild;
    corps.animate(cadres(t=>({translate:`0 ${-taille*.019*Math.sin(t*pas*2*Math.PI)**2}px`})),options);
    e.querySelectorAll('.jambe').forEach((p,i)=>{
      p.animate(cadres(t=>{
        const f=(t*pas+[0,.5,.75,.25][i])%1, retour=f>.5;
        const arc=retour?Math.sin((f-.5)*Math.PI*2):0;
        const x=foulée*(retour?f-.75:.25-f);
        const amplitude=Math.min(1,t*pas*6,(1-t)*pas*6);
        const angle=Math.asin(Math.max(-.8,Math.min(.8,-x/(taille*.29))))*amplitude;
        const y=taille*(.019*Math.sin(t*pas*2*Math.PI)**2+.29*(1-Math.cos(angle))-.055*arc*amplitude);
        return {transform:`translateY(${y}px) rotate(${angle}rad)`};
      }),options);
    });
  }
  function avancer(scene,e,[x,y]){
    const dx=(x-parseFloat(e.style.left))*scene.clientWidth/100;
    const dy=(y-parseFloat(e.style.bottom))*scene.clientHeight/100;
    e.style.left=x+'%'; e.style.bottom=y+'%';
    scene.classList.add('avance');
    marcher(e,dx,dy,1100);
  }
  function rouler(scene,e,tour){
    if(calme())return;
    const x=e.offsetLeft, largeur=scene.clientWidth, r=e.offsetWidth*.21;
    const fin=largeur+e.offsetWidth-x, debut=-x-e.offsetWidth;
    const distance=tour?fin-debut:-debut;
    const temps=tour?2600:1600;
    const trajet=tour?[[0,0],[fin,fin/distance],[debut,fin/distance],[0,1]]:[[debut,0],[0,1]];
    const options={duration:temps,easing:tour?'ease-in-out':'cubic-bezier(.15,.55,.42,1)'};
    e.animate(trajet.map(([d,offset])=>({translate:d+'px 0',offset})),options);
    e.querySelectorAll('.pneu').forEach(p=>p.animate([{rotate:'0rad'},{rotate:distance/r+'rad'}],options));
    e.classList.add('en-route');
    setTimeout(()=>e.classList.remove('en-route'),temps);
  }
  function entrer(scene,e,mot){
    if (mot==='caribou') marcher(e,e.offsetLeft+e.offsetWidth*.55,0,1800);
    if (mot==='moto') rouler(scene,e,false);
  }
  // L'objet change de parent au lâcher. Relier les deux positions à l'écran
  // pour que le dernier mouvement du doigt se prolonge jusqu'au point d'attache.
  function poser(e,depart){
    if(calme())return;
    const fin=e.getBoundingClientRect();
    const dx=depart.x+depart.width/2-fin.x-fin.width/2;
    const dy=depart.y+depart.height/2-fin.y-fin.height/2;
    e.animate([
      {translate:`${dx}px ${dy}px`,scale:String(depart.width/fin.width)},
      {translate:'0px -3px',scale:'1.03',offset:.84},
      {translate:'0px 0px',scale:'1'}
    ],{duration:380,easing:'ease-out'});
  }
  // Tracé tolérant : départ libre, dans les deux sens, en plusieurs passages si besoin.
  async function soleil(scene,j,raconter){
    const zone=document.createElement('button');
    zone.className='dessin-soleil';zone.setAttribute('aria-label','Tracer le soleil');
    zone.innerHTML=serie(16,i=>`<i style="--angle:${i*22.5}deg"></i>`)+'<b>☀</b>';
    scene.append(zone);
    const vus=new Set();
    let essais=0;
    const trace=new Promise(resolve=>{
      function point(e){
        const r=zone.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
        if(Math.hypot(x,y)<.17 || Math.hypot(x,y)>.62)return;
        const k=(Math.round(Math.atan2(y,x)*8/Math.PI)+16)%16;
        vus.add(k);zone.children[k].classList.add('dore');
        if(vus.size>=11)resolve();
      }
      zone.onpointerdown=e=>{if(e.isTrusted)zone.setPointerCapture(e.pointerId);point(e);zone.onpointermove=point};
      zone.onpointercancel=()=>{zone.onpointermove=null};
      zone.onpointerup=()=>{zone.onpointermove=null;if(++essais>=3)resolve()};
      zone.onclick=e=>{if(!e.detail)resolve()};
    });
    await raconter('Suis le chemin avec ton doigt.');
    await j.attendre(trace);
    const soleil=scene.querySelector('.soleil'), a=zone.getBoundingClientRect();
    zone.remove();scene.classList.add('matin');
    const b=soleil.getBoundingClientRect();
    if(!calme())soleil.animate([
      {transform:`translate(${a.x+a.width/2-b.x-b.width/2}px,${a.y+a.height/2-b.y-b.height/2}px) scale(${a.width/b.width}) rotate(-90deg)`},
      {transform:'translate(-6cqw,-3cqh) scale(1.15) rotate(12deg)',offset:.75},
      {transform:'none'}],{duration:1450,easing:'ease-in-out'});
    carillon([523,659,784]); await raconter('Un grand soleil !');
  }
  async function etoiles(scene,j,raconter){
    const ciel=document.createElement('div');ciel.className='veilleuses';scene.append(ciel);
    const toutes=[[15,13],[37,9],[79,16]].map(([x,y],i)=>new Promise(resolve=>{
      const b=document.createElement('button');b.textContent='✦';b.style.left=x+'%';b.style.top=y+'%';
      b.setAttribute('aria-label','Allumer l’étoile '+(i+1));ciel.append(b);
      b.onclick=()=>{b.disabled=true;carillon([523,659,784].slice(i,i+1));resolve()};
    }));
    await raconter('Touche les étoiles pour les allumer.');
    await j.attendre(Promise.all(toutes));scene.classList.add('bonne-nuit');
    await j.pause(650);
  }
  return {installer,dessins,entrer,poser,avancer,rouler,soleil,etoiles};
})();
