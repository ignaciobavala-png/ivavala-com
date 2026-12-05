/* Efectos tomados de atlasmotion.com, en versión liviana (sin librerías).
   Estilos en /fx.css. */

/* Títulos de sección letra a letra: parte el texto en palabras y letras. El
   reveal lo dispara la clase .in que ya pone el observer de .rv. El texto
   queda accesible entero vía aria-label. */
(()=>{
 document.querySelectorAll('.sec-head h2').forEach(h=>{
  if(h.children.length)return;
  const txt=h.textContent;let i=0;
  h.setAttribute('aria-label',txt);
  const box=document.createElement('span');box.setAttribute('aria-hidden','true');
  txt.split(/(\s+)/).forEach(part=>{
   if(!part)return;
   if(/^\s+$/.test(part)){box.append(' ');return}
   const w=document.createElement('span');w.className='fx-w';
   for(const ch of part){const c=document.createElement('span');c.className='fx-c';c.style.setProperty('--i',i++);c.textContent=ch;w.append(c)}
   box.append(w);
  });
  h.textContent='';h.append(box);h.classList.add('fx-split');
 });
})();

/* Proceso: el avance del scroll dentro de .pc-track elige el paso activo,
   escribe la palabra letra a letra y arma la pila (--e de 1 a 0 en el último
   paso). En el celular la pila queda fija y avanza con una línea al 57%. */
(()=>{
 const track=document.querySelector('.pc-track');
 if(!track)return;
 const pin=track.querySelector('.pc-pin');
 const steps=[...track.querySelectorAll('.pc-steps li')];
 const words=[...track.querySelectorAll('.pc-word>span')];
 const count=track.querySelector('.pc-count b');
 const plates=[...track.querySelectorAll('.pc-plate')];
 const n=steps.length;let cur=-1,shown=-1,raf=0;
 track.style.setProperty('--n',n);
 // cada palabra, partida en letras
 // cada palabra, partida en letras; el degradé crema→lavanda→azul se reparte
 // letra por letra (un background-clip:text por letra repetiría el degradé)
 const STOPS=[[241,236,227],[201,195,242],[139,152,255]];
 const tone=t=>{const x=t*(STOPS.length-1),i=Math.min(STOPS.length-2,Math.floor(x)),f=x-i;return 'rgb('+STOPS[i].map((c,j)=>Math.round(c+(STOPS[i+1][j]-c)*f)).join(',')+')'};
 const letters=words.map(w=>{const t=[...w.textContent];w.textContent='';return t.map((ch,j)=>{const l=document.createElement('span');l.className='pc-l';l.textContent=ch;l.style.color=tone(t.length>1?j/(t.length-1):0);w.append(l);return l})});
 const set=k=>{
  if(k===cur)return;cur=k;shown=-1;
  track.dataset.step=k;
  steps.forEach((el,j)=>el.classList.toggle('on',j===k));
  plates.forEach((el,j)=>{el.classList.toggle('done',j<=k);el.classList.toggle('cur',j===k)});
  words.forEach((el,j)=>el.classList.toggle('on',j===k));
  letters.forEach((ls,j)=>{if(j!==k)ls.forEach(l=>l.classList.remove('v'))});
  if(count)count.textContent=String(k+1).padStart(2,'0');
 };
 const update=()=>{
  raf=0;
  const r=track.getBoundingClientRect(),sticky=getComputedStyle(pin).position==='sticky';
  const cl=x=>Math.min(1,Math.max(0,x));
  let p,k,lp;
  if(sticky){
   const top=parseFloat(getComputedStyle(pin).top)||0,range=r.height-pin.offsetHeight;
   p=cl(range>0?(top-r.top)/range:0);
   k=Math.min(n-1,Math.floor(p*n));lp=Math.min(1,p*n-k);
  }else{
   // celular: las placas quedan pegadas arriba y los pasos pasan por debajo;
   // manda el paso que cruzó la franja del centro (igual que Servicios)
   const line=innerHeight*.57;k=0;
   steps.forEach((el,j)=>{if(el.getBoundingClientRect().top<line)k=j});
   const lr=steps[k].getBoundingClientRect();
   lp=cl((line-lr.top)/Math.max(lr.height,innerHeight*.3));p=(k+lp)/n;
  }
  set(k);
  // armado: en el último paso las capas se juntan
  const e=k<n-1?1:Math.max(0,1-lp*1.6);
  track.style.setProperty('--p',p);track.style.setProperty('--e',e.toFixed(3));
  // letras: aparecen en la primera mitad del paso
  const ls=letters[k],v=Math.ceil(ls.length*Math.min(1,.15+lp*2));
  if(v!==shown){shown=v;ls.forEach((l,j)=>l.classList.toggle('v',j<v))}
 };
 const queue=()=>{if(!raf)raf=requestAnimationFrame(update)};
 addEventListener('scroll',queue,{passive:true});
 addEventListener('resize',queue);
 update();
})();

/* Navbar en modo oscuro mientras pasa por encima de #proceso. */
(()=>{
 const dark=document.getElementById('proceso');
 if(!dark||!('IntersectionObserver' in window))return;
 new IntersectionObserver(es=>{document.documentElement.classList.toggle('nav-on-dark',es[0].isIntersecting)},{rootMargin:'-20px 0px -94% 0px'}).observe(dark);
})();

/* Planes (celular): la tira arranca en la recomendada y los botones de arriba
   llevan a cada plan y marcan cuál está a la vista. */
(()=>{
 const grid=document.querySelector('.pl-grid'),tabs=[...document.querySelectorAll('.pl-tabs button')];
 if(!grid)return;
 const cards=[...grid.querySelectorAll('.pl')];
 const narrow=matchMedia('(max-width:900px)');
 const go=(c,smooth)=>grid.scrollTo({left:c.offsetLeft-(grid.clientWidth-c.offsetWidth)/2,behavior:smooth?'smooth':'auto'});
 const mark=c=>tabs.forEach(t=>t.setAttribute('aria-current',t.dataset.to===c.dataset.plan));
 tabs.forEach(t=>t.addEventListener('click',()=>{const c=cards.find(c=>c.dataset.plan===t.dataset.to);if(c){go(c,!matchMedia('(prefers-reduced-motion:reduce)').matches);mark(c)}}));
 let raf=0;
 grid.addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const mid=grid.scrollLeft+grid.clientWidth/2;
  mark(cards.reduce((a,c)=>Math.abs(c.offsetLeft+c.offsetWidth/2-mid)<Math.abs(a.offsetLeft+a.offsetWidth/2-mid)?c:a))})},{passive:true});
 const start=()=>{if(narrow.matches){const hot=grid.querySelector('.pl.is-hot')||cards[0];go(hot,false);mark(hot)}};
 start();narrow.addEventListener?.('change',start);
})();
