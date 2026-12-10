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

/* Planes: "Ver todo lo que incluye" despliega el detalle (en escritorio
   ancho dentro de la tarjeta cuadrada, en el celular la tarjeta crece). */
document.querySelectorAll('.pl-more').forEach(b=>{
 const open=b.textContent,close=document.documentElement.lang.startsWith('en')?'See less':'Ver menos';
 b.addEventListener('click',()=>{const c=b.closest('.pl'),on=c.classList.toggle('is-open');b.setAttribute('aria-expanded',on);b.textContent=on?close:open;if(!on)c.scrollTop=0});
});

/* Marcas de corte vivas: con el puntero encima de la foto o de una tarjeta,
   los cuatro cuadraditos se despegan de sus esquinas y forman un recuadro
   chico alrededor del cursor, siguiéndolo con resorte (cada uno con su
   propia rigidez, así llegan escalonados). Al salir vuelven a su esquina con
   un rebote. Solo mouse y sin reduce-motion. */
(()=>{
 if(!matchMedia('(hover: hover) and (pointer: fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const hosts=[...document.querySelectorAll('.hero-pic,.pl')];
 if(!hosts.length)return;
 const GAP=16,MARGIN=24;
 const STIFF={tl:.16,tr:.13,bl:.11,br:.09},D=.72;
 const marks=[];
 hosts.forEach(h=>{
  const box=document.createElement('span');box.className='cm-box';box.setAttribute('aria-hidden','true');
  ['tl','tr','bl','br'].forEach(c=>{const i=document.createElement('i');i.className='cm';i.dataset.c=c;box.append(i);marks.push({el:i,c,host:h,box,x:0,y:0,vx:0,vy:0})});
  h.append(box);h.classList.add('cm-live');
 });
 let mx=-1e4,my=-1e4,raf=0;
 const inside=(r)=>mx>r.left-MARGIN&&mx<r.right+MARGIN&&my>r.top-MARGIN&&my<r.bottom+MARGIN;
 const step=()=>{
  let moving=false;const cache=new Map();
  for(const m of marks){
   let c=cache.get(m.box);
   if(!c){const r=m.box.getBoundingClientRect();c={r,on:inside(m.host.getBoundingClientRect())};cache.set(m.box,c)}
   const s=m.el.offsetWidth,r=c.r;
   const restX=m.c[1]==='l'?r.left:r.right-s,restY=m.c[0]==='t'?r.top:r.bottom-s;
   let tx=0,ty=0;
   if(c.on){
    const gx=mx+(m.c[1]==='l'?-GAP-s:GAP),gy=my+(m.c[0]==='t'?-GAP-s:GAP);
    tx=gx-restX;ty=gy-restY;
   }
   const k=STIFF[m.c];
   m.vx=(m.vx+(tx-m.x)*k)*D;m.vy=(m.vy+(ty-m.y)*k)*D;m.x+=m.vx;m.y+=m.vy;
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

/* Cierre: el resplandor se corre al lado contrario del cursor, con inercia. */
(()=>{
 const s=document.querySelector('.sec.ctx');
 if(!s||!matchMedia('(hover: hover) and (pointer: fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let tx=0,ty=0,x=0,y=0,raf=0;
 const step=()=>{x+=(tx-x)*.06;y+=(ty-y)*.06;s.style.setProperty('--gx',x.toFixed(1)+'px');s.style.setProperty('--gy',y.toFixed(1)+'px');raf=Math.abs(tx-x)+Math.abs(ty-y)>.5?requestAnimationFrame(step):0};
 const go=()=>{if(!raf)raf=requestAnimationFrame(step)};
 s.addEventListener('pointermove',e=>{const r=s.getBoundingClientRect();tx=-(e.clientX-(r.left+r.width/2))*.4;ty=-(e.clientY-(r.top+r.height/2))*.4;go()});
 s.addEventListener('pointerleave',()=>{tx=ty=0;go()});
})();
