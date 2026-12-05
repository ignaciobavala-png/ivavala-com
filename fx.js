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

/* Navbar en modo oscuro mientras pasa por encima de #proceso o del cierre. */
(()=>{
 const darks=[...document.querySelectorAll('#proceso,#contacto.ctx')];
 if(!darks.length||!('IntersectionObserver' in window))return;
 const on=new Set();
 const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?on.add(e.target):on.delete(e.target));document.documentElement.classList.toggle('nav-on-dark',on.size>0)},{rootMargin:'-20px 0px -94% 0px'});
 darks.forEach(d=>io.observe(d));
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

/* Planes (escritorio ancho): "Ver todo lo que incluye" abre el detalle
   dentro de la tarjeta cuadrada. */
document.querySelectorAll('.pl-more').forEach(b=>{
 const open=b.textContent,close=document.documentElement.lang.startsWith('en')?'See less':'Ver menos';
 b.addEventListener('click',()=>{const c=b.closest('.pl'),on=c.classList.toggle('is-open');b.setAttribute('aria-expanded',on);b.textContent=on?close:open;if(!on)c.scrollTop=0});
});

/* Marcas de corte vivas: cada cuadradito tiene un resorte; si el puntero pasa
   a menos de R px se estira hacia él (más cuanto más cerca, con tope) y al
   alejarse vuelve a su lugar con un rebote. Solo mouse y sin reduce-motion. */
(()=>{
 if(!matchMedia('(hover: hover) and (pointer: fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const hosts=[...document.querySelectorAll('.hero-pic,.pl')];
 if(!hosts.length)return;
 const R=170,MAX=26,K=.14,D=.74;
 const marks=[];
 hosts.forEach(h=>{
  const box=document.createElement('span');box.className='cm-box';box.setAttribute('aria-hidden','true');
  ['tl','tr','bl','br'].forEach(c=>{const i=document.createElement('i');i.className='cm';i.dataset.c=c;box.append(i);marks.push({el:i,c,box,x:0,y:0,vx:0,vy:0})});
  h.append(box);h.classList.add('cm-live');
 });
 let mx=-1e4,my=-1e4,raf=0;
 const step=()=>{
  let moving=false;const rects=new Map();
  for(const m of marks){
   let r=rects.get(m.box);if(!r){r=m.box.getBoundingClientRect();rects.set(m.box,r)}
   const s=m.el.offsetWidth;
   const rx=(m.c[1]==='l'?r.left:r.right-s)+s/2,ry=(m.c[0]==='t'?r.top:r.bottom-s)+s/2;
   const dx=mx-rx,dy=my-ry,d=Math.hypot(dx,dy);
   let tx=0,ty=0;
   if(d<R&&d>0){const f=Math.pow(1-d/R,1.6),pull=Math.min(MAX,d*.5)*f;tx=dx/d*pull;ty=dy/d*pull}
   m.vx=(m.vx+(tx-m.x)*K)*D;m.vy=(m.vy+(ty-m.y)*K)*D;m.x+=m.vx;m.y+=m.vy;
   if(Math.abs(m.vx)+Math.abs(m.vy)+Math.abs(tx-m.x)+Math.abs(ty-m.y)>.05)moving=true;
   m.el.style.transform=`translate(${m.x.toFixed(2)}px,${m.y.toFixed(2)}px)`;
  }
  raf=moving?requestAnimationFrame(step):0;
 };
 const kick=()=>{if(!raf)raf=requestAnimationFrame(step)};
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;kick()},{passive:true});
 document.documentElement.addEventListener('mouseleave',()=>{mx=my=-1e4;kick()});
 addEventListener('scroll',kick,{passive:true});
})();
