/* Fichas de casos. Tocar un caso (en Experiencia por rubro, en Proyectos o
   en /web y /tiendas) abre su ficha acá mismo, en vez de mandar a la persona a
   otra pestaña de la que no vuelve. La ficha cuenta qué se hizo y lleva a
   WhatsApp; el sitio real queda como link chico al pie, como prueba.
   Los textos salen de la sección Proyectos y de /proyectos: no se inventan.
   Español e inglés: el idioma sale del <html lang>. */
(()=>{
 const EN=document.documentElement.lang.startsWith('en');
 const L=EN?{need:'Need',built:'Built',today:'Today',go:'I want something like this',live:'See the live site',close:'Close',prev:'Previous case',next:'Next case',shot:'Screenshot of ',
   wa:n=>'Hi Ignacio, I come from ivavala.com. I saw the '+n+' case and I want something like it.'}
  :{need:'Necesidad',built:'Construí',today:'Hoy',go:'Quiero algo así',live:'Ver el sitio en vivo',close:'Cerrar',prev:'Caso anterior',next:'Caso siguiente',shot:'Captura de ',
   wa:n=>'Hola Ignacio, vengo de ivavala.com. Vi el caso '+n+' y quiero algo así.'};

 // t: tipo [es,en] · s: stack [es,en] · x: textos [es,en]
 const P=['Plataforma','Platform'],E=['E-commerce','E-commerce'],LD=['Landing','Landing'];
 const C={
  'escuelasonica.com.ar':{n:'Escuela Sónica',i:'escuela-sonica',t:P,s:['Sitio institucional','Institutional site'],x:[
   {need:'Presentar cursos y carreras de una escuela de música electrónica con 25 años de trayectoria.',built:'Sitio de la escuela con cursos, carreras, tienda y acceso al campus.',today:'La escuela presenta su oferta y recibe inscripciones desde su sitio.'},
   {need:'Present the courses and programs of an electronic music school with 25 years of history.',built:'School website with courses, programs, a shop and access to the campus.',today:'The school presents its offer and takes enrollments from its own site.'}]},
  'labitconf.com':{n:'LABITCONF 26',i:'labitconf',t:P,s:['Next.js + Realtime','Next.js + Realtime'],x:[
   {need:'Presentar un evento y mantener al público informado durante la conferencia.',built:'Landing del evento con speakers y contenido que se actualiza en vivo.',today:'El contenido del evento se actualiza en vivo.'},
   {need:'Present an event and keep the audience informed during the conference.',built:'Event landing with speakers and content that updates live.',today:'The event content updates live.'}]},
  'mansoclub.com.ar':{n:'Manso Club',i:'manso-club',t:P,s:['Next.js + Supabase','Next.js + Supabase'],x:[
   {need:'Operar un club con eventos: barra, entradas y caja.',built:'Apps de evento para barra, entradas y finanzas.',today:'El equipo ve ventas y finanzas en vivo.'},
   {need:'Run a club with events: bar, tickets and cash register.',built:'Event apps for the bar, tickets and finances.',today:'The team sees sales and finances live.'}]},
  'pampaestudio.com':{n:'Pampa Estudio',i:'pampa-estudio',t:P,s:['Next.js + Supabase','Next.js + Supabase'],x:[
   {need:'Gestionar reservas de clases y packs de un estudio de pilates y yoga.',built:'Sistema de reservas y packs de clases.',today:'Quienes toman clases reservan y compran packs online.'},
   {need:'Manage class bookings and class packs for a pilates and yoga studio.',built:'Booking system with class packs.',today:'Students book classes and buy packs online.'}]},
  'malasanaboutique.com':{n:'Malasaña Boutique',i:'malasana',t:E,s:['Cloudflare Workers','Cloudflare Workers'],x:[
   {need:'Vender online sin perder la atención por WhatsApp.',built:'Tienda online con cierre de compra por WhatsApp.',today:'El catálogo se ve online y la venta se cierra por WhatsApp.'},
   {need:'Sell online without losing the personal touch of WhatsApp.',built:'Online store where the purchase closes on WhatsApp.',today:'The catalog is online and sales close on WhatsApp.'}]},
  'reunata.com.ar':{n:'Reunata',i:'reunata',t:E,s:['Next.js + Supabase','Next.js + Supabase'],x:[
   {need:'Vender al por mayor con precios distintos para cada cliente.',built:'E-commerce mayorista con precios por usuario.',today:'Cada cliente mayorista ve sus propios precios.'},
   {need:'Sell wholesale with different prices for each customer.',built:'Wholesale e-commerce with per-user pricing.',today:'Each wholesale customer sees their own prices.'}]},
  'productoracalafate.com':{n:'Torres del Paine Summit',i:'torres-del-paine',t:LD,s:['Next.js','Next.js'],x:[
   {need:'Registrar y cobrar a los participantes de una expedición.',built:'Registro y onboarding con códigos de invitación y pagos.',today:'Cada participante se inscribe y paga online con su código.'},
   {need:'Register and charge the participants of an expedition.',built:'Registration and onboarding with invitation codes and payments.',today:'Each participant signs up and pays online with their code.'}]},
  'arqgonzalezoliva.com':{n:'GonzalezOliva',i:'gonzalezoliva',t:LD,s:['Astro + Cloudflare','Astro + Cloudflare'],x:[
   {d:'Portfolio de estudio de arquitectura con galería y carga rápida.'},{d:'Portfolio for an architecture studio, with a gallery and fast loading.'}]},
  'elementosdeseguridadlp.com':{n:'Elementos de Seguridad',i:'elementos-seguridad',t:LD,s:['Astro + Cloudflare','Astro + Cloudflare'],x:[
   {d:'Landing de seguridad e higiene laboral con cierre por WhatsApp.'},{d:'Landing for an occupational health and safety business, closing on WhatsApp.'}]},
  'seguridadnuevosaires.com':{n:'Seguridad Nuevos Aires',i:'seguridad-nuevos-aires',t:LD,s:['HTML + Cloudflare','HTML + Cloudflare'],x:[
   {d:'Landing de cámaras y alarmas pensada para búsquedas locales.'},{d:'Landing for cameras and alarms, built for local searches.'}]},
  'escribaniatocagni.com':{n:'Escribanía Tocagni',i:'escribania-tocagni',t:LD,s:['Astro + Cloudflare','Astro + Cloudflare'],x:[
   {d:'Landing institucional de estudio notarial.'},{d:'Institutional landing for a notary office.'}]},
  'celulandiaweb.com.ar':{n:'Celulandia',i:'celulandia',t:E,s:['Astro + Cloudflare D1','Astro + Cloudflare D1'],x:[
   {d:'Tienda mayorista de accesorios para celulares con más de 4.000 productos.'},{d:'Wholesale store for phone accessories with more than 4,000 products.'}]},
  'majoyoga.com':{n:'Majo Yoga',i:'majoyoga',t:LD,s:['Astro + Cloudflare','Astro + Cloudflare'],x:[
   {d:'Sitio de una profesora de yoga con clases online y membresía.'},{d:'Website for a yoga teacher with online classes and a membership.'}]},
  'cossacossa.com':{n:'cossa',i:'cossa',t:P,s:['React + Cloudflare D1/R2','React + Cloudflare D1/R2'],x:[
   {d:'Sitio y panel de un estudio de diseño gráfico.'},{d:'Website and admin panel for a graphic design studio.'}]},
 };
 const k=EN?1:0;
 const host=h=>{try{return new URL(h,location.href).hostname.replace(/^www\./,'')}catch(e){return ''}};
 const ev=n=>{try{window.ivEv&&window.ivEv(n)}catch(e){}};
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

 let dlg,list=[],at=0,lastFocus=null;
 const build=()=>{
  dlg=document.createElement('dialog');
  dlg.className='cs';
  dlg.setAttribute('aria-labelledby','cs-title');
  dlg.innerHTML='<button class="cs-x" type="button" aria-label="'+L.close+'">&#215;</button><div class="cs-in"></div>';
  document.body.appendChild(dlg);
  dlg.querySelector('.cs-x').addEventListener('click',()=>dlg.close());
  // Clic en el fondo (fuera de la caja) cierra.
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{document.documentElement.classList.remove('cs-lock');lastFocus&&lastFocus.focus&&lastFocus.focus()});
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)});
 };
 const render=()=>{
  const {url,c}=list[at],x=c.x[k];
  const wa='/wa?text='+encodeURIComponent(L.wa(c.n));
  const steps=x.need?'<dl class="cs-steps"><div><dt>'+L.need+'</dt><dd>'+esc(x.need)+'</dd></div><div><dt>'+L.built+'</dt><dd>'+esc(x.built)+'</dd></div><div><dt>'+L.today+'</dt><dd>'+esc(x.today)+'</dd></div></dl>':'<p class="cs-d">'+esc(x.d)+'</p>';
  const nav=list.length>1?'<div class="cs-nav"><button type="button" data-d="-1" aria-label="'+L.prev+'">&#8592;</button><span>'+(at+1)+' / '+list.length+'</span><button type="button" data-d="1" aria-label="'+L.next+'">&#8594;</button></div>':'';
  dlg.querySelector('.cs-in').innerHTML=
   '<div class="cs-shot"><div class="cs-win"><i><s></s><s></s><s></s><b>'+esc(host(url))+'</b></i><img src="/img/trabajos/'+c.i+'.webp" alt="'+L.shot+esc(c.n)+'" width="640" height="400"></div>'+nav+'</div>'+
   '<div class="cs-body"><p class="cs-tags"><span>'+esc(c.t[k])+'</span><span>'+esc(c.s[k])+'</span></p><h3 id="cs-title">'+esc(c.n)+'</h3>'+steps+
   '<div class="cs-act"><a class="cs-go" href="'+wa+'" target="_blank" rel="noopener noreferrer">'+L.go+' &#8594;</a><a class="cs-live" href="'+esc(url)+'" target="_blank" rel="noopener">'+L.live+' &#8599;</a></div></div>';
  dlg.querySelectorAll('.cs-nav button').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.d)));
  dlg.querySelector('.cs-live').addEventListener('click',()=>ev('case:visit'));
 };
 const go=d=>{if(list.length<2)return;at=(at+d+list.length)%list.length;render()};

 // Los casos vecinos (misma tarjeta o misma grilla) se recorren con las flechas.
 const group=a=>{
  const box=a.closest('.vx-cases,.work-grid,.prd-cases')||a.parentElement;
  const seen=new Set(),out=[];
  box.querySelectorAll('a[href]').forEach(x=>{const h=host(x.href);if(C[h]&&!seen.has(h)){seen.add(h);out.push({url:x.href,c:C[h]})}});
  return out;
 };

 document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a[href]');
  if(!a||a.closest('dialog.cs'))return;
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.button===1)return; // abrir en pestaña nueva a propósito: se respeta
  const h=host(a.href);
  if(!C[h]||typeof HTMLDialogElement!=='function')return;
  e.preventDefault();
  if(!dlg)build();
  list=group(a);at=Math.max(0,list.findIndex(x=>host(x.url)===h));
  lastFocus=a;render();
  document.documentElement.classList.add('cs-lock');
  dlg.showModal();
  ev('case:open');
 });
})();
