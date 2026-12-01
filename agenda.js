/* Momento de agendar: modal que se abre desde "o agendá una videollamada"
   (planes, [data-agenda]) y desde el asistente (.g2-call). La puerta principal
   de los planes es WhatsApp directo; esto es para quien prefiere poner fecha.
   Horarios de /api/agenda (lunes a viernes, 9 a 18 de Argentina); al confirmar,
   el worker me avisa por mail y, si dejaron mail, les manda la invitacion.
   Sin JS, los links siguen yendo a WhatsApp. */
(function(){
 var EN=document.documentElement.lang==='en';
 var TZ='America/Argentina/Buenos_Aires';
 var TS_KEY='0x4AAAAAAEd2UwMVyDyHqSFZ';
 var WA='https://wa.me/5491127343775';
 var MEET='https://meet.google.com/hsy-kjhg-zsh';
 var SHOW=6; // horarios visibles por dia antes de "ver mas"
 var L=EN?{
  who:'Ignacio Vavala',role:'20-minute video call · Google Meet',
  h:'Pick a time to talk',
  gets:['You tell me about your business','I show you similar projects','You leave with a fixed price and timeline'],
  getsK:'On the call',
  day:'Day',time:'Time (Argentina, UTC-3)',more:'More times',
  name:'Your name',nameP:'First and last name',contact:'Your WhatsApp or email',contactPh:'+54 9 11 2345 6789 or you@mail.com',note:'Anything I should know? (optional)',
  go:'Confirm',goAt:'Confirm {d}, {t}',sending:'Booking…',none:'No free times right now.',load:'Loading times…',
  bad:'Add your name and a valid WhatsApp or email.',pick:'Pick a time first.',
  taken:'Someone just took that time. Pick another one.',err:'Could not book it. Try again or write to me on WhatsApp.',
  okH:'See you {d} at {t}',okP:'The invitation with the Meet link is on its way to your email.',okPw:'It is in my calendar. Save the Meet link or add it to yours.',
  cal:'Add to Google Calendar',meet:'Meet link',done:'Done',
  alt:'Prefer to write?',altA:'Message me on WhatsApp',
  yours:'your time',close:'Close',plan:'Plan',
  waMsg:'Hi Ignacio, I come from ivavala.com and I have a question about a project.',
  waPlan:'Hi Ignacio, I come from ivavala.com. I\'m interested in the {p} plan.',
  calT:'Video call with Ignacio (IVAVALA)',locale:'en-US'
 }:{
  who:'Ignacio Vavala',role:'Videollamada de 20 min · Google Meet',
  h:'Elegí cuándo charlamos',
  gets:['Me contás de tu negocio','Te muestro proyectos parecidos','Te vas con precio cerrado y plazos'],
  getsK:'En la llamada',
  day:'Día',time:'Horario (Argentina, UTC-3)',more:'Ver más horarios',
  name:'Tu nombre',nameP:'Nombre y apellido',contact:'Tu WhatsApp o mail',contactPh:'11 2345 6789 o vos@mail.com',note:'¿Algo que deba saber? (opcional)',
  go:'Confirmar',goAt:'Confirmar {d}, {t}',sending:'Agendando…',none:'No hay horarios libres por ahora.',load:'Cargando horarios…',
  bad:'Poné tu nombre y un WhatsApp o mail válido.',pick:'Elegí primero un horario.',
  taken:'Alguien acaba de tomar ese horario. Elegí otro.',err:'No pude agendarlo. Probá de nuevo o escribime por WhatsApp.',
  okH:'Nos vemos el {d} a las {t}',okP:'Te llega la invitación con el link de Meet a tu mail.',okPw:'Ya lo tengo en mi agenda. Guardate el link de Meet o sumalo a tu calendario.',
  cal:'Agregar a Google Calendar',meet:'Link de Meet',done:'Listo',
  alt:'¿Preferís escribirme?',altA:'Mandame un WhatsApp',
  yours:'tu hora',close:'Cerrar',plan:'Plan',
  waMsg:'Hola Ignacio, vengo de ivavala.com y te quería consultar por un proyecto.',
  waPlan:'Hola Ignacio, vengo de ivavala.com. Me interesa el plan {p}.',
  calT:'Videollamada con Ignacio (IVAVALA)',locale:'es-AR'
 };
 var fDay=new Intl.DateTimeFormat(L.locale,{timeZone:TZ,weekday:'short',day:'numeric',month:'short'});
 var fLong=new Intl.DateTimeFormat(L.locale,{timeZone:TZ,weekday:'long',day:'numeric',month:'long'});
 var fDayKey=new Intl.DateTimeFormat('en-CA',{timeZone:TZ});
 var fHour=new Intl.DateTimeFormat(L.locale,{timeZone:TZ,hour:'2-digit',minute:'2-digit',hour12:false});
 var fLocal=new Intl.DateTimeFormat(L.locale,{hour:'2-digit',minute:'2-digit',hour12:false});
 var localTz='';try{localTz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}
 var sameTz=!localTz||localTz===TZ||localTz==='America/Buenos_Aires';

 function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
 function fill(s,o){return s.replace(/\{(\w)\}/g,function(_,k){return o[k]||''})}
 function track(n){try{if(navigator.sendBeacon)navigator.sendBeacon('/api/e',new Blob([JSON.stringify({n:n,p:location.pathname,l:EN?'en':'es',r:document.referrer||''})],{type:'application/json'}))}catch(e){}}
 function attribution(){try{return JSON.parse(localStorage.getItem('ivv_attr')||'null')}catch(e){return null}}
 function shortDay(d){return fDay.format(d).replace(/[.,]/g,'')}
 function longDay(d){return fLong.format(d).replace(/,/g,'')}

 var link=document.createElement('link');link.rel='stylesheet';link.href='/agenda.css?v=4';document.head.appendChild(link);

 var dlg,days,times,form,st,go,chip,waA,okBox,body,planName='',days_by={},keys=[],slot=null,tsId=null,built=false;

 function build(){
  if(built)return;built=true;
  dlg=el('dialog','ag');dlg.setAttribute('aria-labelledby','ag-h');
  var inn=el('div','ag-in');

  // Quien esta del otro lado: cara, nombre y que es la llamada.
  var top=el('div','ag-top');
  var me=el('div','ag-me');
  var av=el('span','ag-av');var img=el('img');img.src='/img/yo.webp';img.alt='';img.width=48;img.height=48;img.decoding='async';av.append(img,el('i'));
  var who=el('div');who.append(el('b',null,L.who),el('span',null,L.role));
  me.append(av,who);
  var x=el('button','ag-x','×');x.type='button';x.setAttribute('aria-label',L.close);
  x.addEventListener('click',function(){dlg.close()});
  top.append(me,x);

  body=el('div','ag-body');
  var h=el('h2','ag-h',L.h);h.id='ag-h';
  chip=el('p','ag-chip');chip.hidden=true;
  var gets=el('ul','ag-gets');gets.setAttribute('aria-label',L.getsK);
  L.gets.forEach(function(g){gets.append(el('li',null,g))});

  var d1=el('div');d1.append(el('p','ag-k',L.day));days=el('div','ag-days');days.setAttribute('role','group');days.setAttribute('aria-label',L.day);d1.append(days);
  var d2=el('div');d2.append(el('p','ag-k',L.time));times=el('div','ag-times');times.setAttribute('role','group');times.setAttribute('aria-label',L.time);d2.append(times);

  form=el('form','ag-f');form.setAttribute('novalidate','');
  var n=el('input');n.type='text';n.name='nombre';n.placeholder=L.nameP;n.setAttribute('aria-label',L.name);n.autocomplete='name';n.maxLength=100;
  var c=el('input');c.type='text';c.name='contacto';c.placeholder=L.contactPh;c.setAttribute('aria-label',L.contact);c.autocomplete='tel';c.inputMode='email';c.maxLength=150;
  var cl=el('label','ag-lab');cl.append(el('span',null,L.contact),c);
  var nl=el('label','ag-lab');nl.append(el('span',null,L.name),n);
  var t=el('textarea');t.name='nota';t.placeholder=L.note;t.setAttribute('aria-label',L.note);t.maxLength=1000;t.rows=2;
  var hp=el('input','ag-hp');hp.type='text';hp.name='hp_c7';hp.tabIndex=-1;hp.autocomplete='off';hp.setAttribute('aria-hidden','true');
  go=el('button','ag-go',L.go);go.type='submit';
  st=el('p','ag-st');st.setAttribute('role','status');
  var ts=el('div');ts.id='ag-ts';
  form.append(nl,cl,t,hp,go,st,ts);

  var alt=el('p','ag-alt');alt.append(el('span',null,L.alt+' '));
  waA=el('a',null,L.altA);waA.target='_blank';waA.rel='noopener noreferrer';
  waA.addEventListener('click',function(){track('agenda:wa')});
  alt.append(waA);

  body.append(h,chip,gets,d1,d2,form,alt);
  okBox=el('div','ag-ok');okBox.hidden=true;
  inn.append(top,body,okBox);dlg.append(inn);document.body.append(dlg);
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
  form.addEventListener('submit',submit);
 }

 function load(){
  days.textContent='';times.textContent='';days.append(el('p','ag-empty',L.load));
  fetch('/api/agenda',{cache:'no-store'}).then(function(r){return r.ok?r.json():Promise.reject(r.status)}).then(function(j){
   days_by={};keys=[];
   (j.slots||[]).forEach(function(s){
    var k=fDayKey.format(new Date(s));
    if(!days_by[k]){days_by[k]=[];keys.push(k)}
    days_by[k].push(s);
   });
   drawDays();
  }).catch(function(){days.textContent='';days.append(el('p','ag-empty',L.err))});
 }

 function drawDays(){
  days.textContent='';times.textContent='';
  if(!keys.length){days.append(el('p','ag-empty',L.none));return}
  keys.forEach(function(k,i){
   var parts=fDay.formatToParts(new Date(days_by[k][0]));
   var wd='',dn='',mo='';parts.forEach(function(p){if(p.type==='weekday')wd=p.value;if(p.type==='day')dn=p.value;if(p.type==='month')mo=p.value});
   var b=el('button','ag-day');b.type='button';b.setAttribute('aria-pressed','false');
   b.append(el('span',null,wd.replace('.','')),el('b',null,dn),el('span',null,mo.replace('.','')));
   b.addEventListener('click',function(){pickDay(k,b,true)});
   days.append(b);
   // El primer dia viene elegido: ver horarios no deberia costar un clic.
   if(i===0)pickDay(k,b,false);
  });
 }
 function pickDay(k,b,user){
  [].forEach.call(days.children,function(x){x.setAttribute('aria-pressed','false')});
  b.setAttribute('aria-pressed','true');
  if(user){track('agenda:day');b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'})}
  drawTimes(k);
 }
 function drawTimes(k){
  times.textContent='';setSlot(null);
  var list=days_by[k];
  list.forEach(function(s,i){
   var d=new Date(s),b=el('button','ag-t',fHour.format(d));b.type='button';b.setAttribute('aria-pressed','false');
   if(!sameTz)b.append(el('small',null,L.yours+' '+fLocal.format(d)));
   if(i>=SHOW)b.hidden=true;
   b.addEventListener('click',function(){
    [].forEach.call(times.querySelectorAll('.ag-t'),function(x){x.setAttribute('aria-pressed','false')});
    b.setAttribute('aria-pressed','true');setSlot(s);track('agenda:slot');
   });
   times.append(b);
  });
  if(list.length>SHOW){
   var m=el('button','ag-more',L.more+' ('+(list.length-SHOW)+')');m.type='button';
   m.addEventListener('click',function(){[].forEach.call(times.querySelectorAll('.ag-t[hidden]'),function(x){x.hidden=false});m.remove();track('agenda:expand')});
   times.append(m);
  }
 }
 function setSlot(s){
  slot=s;
  if(!go)return;
  if(s){var d=new Date(s);go.textContent=fill(L.goAt,{d:shortDay(d),t:fHour.format(d)});go.classList.add('is-ready')}
  else{go.textContent=L.go;go.classList.remove('is-ready')}
 }

 function calLink(s){
  var a=new Date(s),b=new Date(a.getTime()+20*60000);
  var f=function(d){return d.toISOString().replace(/[-:]|\.\d{3}/g,'')};
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(L.calT)+'&dates='+f(a)+'/'+f(b)+'&details='+encodeURIComponent('Google Meet: '+MEET)+'&location='+encodeURIComponent(MEET);
 }

 function success(s,viaMail){
  var d=new Date(s);
  okBox.textContent='';
  var ck=document.createElementNS('http://www.w3.org/2000/svg','svg');ck.setAttribute('viewBox','0 0 52 52');ck.setAttribute('class','ag-ck');ck.setAttribute('aria-hidden','true');
  ck.innerHTML='<circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/>';
  var hh=el('h2','ag-okh',fill(L.okH,{d:longDay(d),t:fHour.format(d)}));hh.tabIndex=-1;
  var tk=el('div','ag-ticket');
  var tkL=el('div');tkL.append(el('span',null,shortDay(d)),el('b',null,fHour.format(d)),el('span',null,'AR · 20 min'));
  var tkR=el('div');
  var av=el('span','ag-av');var img=el('img');img.src='/img/yo.webp';img.alt='';img.width=40;img.height=40;av.append(img);
  var meet=el('a',null,L.meet);meet.href=MEET;meet.target='_blank';meet.rel='noopener noreferrer';
  tkR.append(av,el('b',null,L.who),meet);
  tk.append(tkL,tkR);
  var p=el('p','ag-okp',viaMail?L.okP:L.okPw);
  var acts=el('div','ag-acts');
  var cal=el('a','ag-go is-ready',L.cal);cal.href=calLink(s);cal.target='_blank';cal.rel='noopener noreferrer';
  var done=el('button','ag-ghost',L.done);done.type='button';done.addEventListener('click',function(){dlg.close()});
  acts.append(cal,done);
  okBox.append(ck,hh,tk,p,acts);
  body.hidden=true;okBox.hidden=false;
  try{hh.focus({preventScroll:true})}catch(e){}
 }

 function submit(e){
  e.preventDefault();
  var f=form.elements,nombre=f.nombre.value.trim(),c=f.contacto.value.trim();
  var okMail=/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(c),okTel=/^[+\d\s().-]+$/.test(c)&&c.replace(/\D/g,'').length>=8;
  st.className='ag-st';
  if(!slot){st.className='ag-st err';st.textContent=L.pick;times.classList.remove('nudge');void times.offsetWidth;times.classList.add('nudge');return}
  if(!nombre||(!okMail&&!okTel)){st.className='ag-st err';st.textContent=L.bad;(nombre?f.contacto:f.nombre).focus();return}
  go.disabled=true;go.textContent=L.sending;
  var booked=slot;
  var fail=function(msg){go.disabled=false;setSlot(slot);st.className='ag-st err';st.textContent=msg||L.err;track('agenda:error')};
  var post=function(token){
   fetch('/api/agenda',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    slot:booked,nombre:nombre,contacto:c,nota:f.nota.value.trim(),plan:planName,lang:EN?'en':'es',
    turnstile:token||'',hp_c7:f.hp_c7.value,attribution:attribution()
   })}).then(function(r){return r.json().then(function(j){return{s:r.status,j:j}})}).then(function(o){
    if(o.s===409){fail(L.taken);load();return}
    if(o.s>=400||!o.j.ok){fail();return}
    success(booked,okMail);track('agenda:booked');
    try{if(window.gtag){gtag('event','conversion',{send_to:'AW-18493149456/p45_CJibm5AdEJCinPJE',value:1.0,currency:'ARS'});gtag('event','booking_confirmed')}}catch(x){}
   }).catch(function(){fail()});
  };
  if(window.turnstile){
   try{
    if(tsId===null)tsId=window.turnstile.render('#ag-ts',{sitekey:TS_KEY,execution:'execute',appearance:'interaction-only',language:EN?'en':'es',callback:post,'error-callback':function(){fail()},'timeout-callback':function(){fail()}});
    else{window.turnstile.reset(tsId);window.turnstile.execute(tsId)}
    return;
   }catch(err){}
  }
  post('');
 }

 function open(plan){
  build();planName=plan||'';
  body.hidden=false;okBox.hidden=true;st.textContent='';st.className='ag-st';go.disabled=false;setSlot(null);
  chip.hidden=!planName;chip.textContent=planName?L.plan+' '+planName:'';
  waA.href=WA+'?text='+encodeURIComponent(planName?fill(L.waPlan,{p:planName}):L.waMsg);
  if(!dlg.open)dlg.showModal();
  load();track('agenda:open');
 }

 document.addEventListener('click',function(e){
  if(!e.target.closest)return;
  var a=e.target.closest('[data-agenda], .g2-call');
  if(!a)return;
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.button===1)return;
  e.preventDefault();
  var plan=a.getAttribute('data-agenda')||'';
  if(!plan){var card=a.closest('.pl'),n=card&&card.querySelector('.pl-name');plan=n?n.textContent:''}
  if(!plan){try{var t=decodeURIComponent((a.getAttribute('href')||'').split('text=')[1]||''),m=t.match(/^Plan:(.+?)(?: \(|$)/m)||t.match(/el plan (.+?)[ .(]/)||t.match(/the (.+?) plan/);plan=m?m[1]:''}catch(x){}}
  open(plan);
 },true);
})();
