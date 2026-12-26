# Cambios de IVAVALA Studios

## 2026-12-26 — De portafolio a IVAVALA Studios

- El hero deja la foto de Ignacio: ahora el protagonista es el producto, en una
  escena real a sangre (`img/hero/`, armada con la foto de Tienda online).
  Ignacio pasa a ser la firma del cierre: programador, diseñador y fundador.
- Fuera el fondo animado en WebGL (`#flow-bg`), que se leía como humo, y las
  líneas finas. El fondo es la misma pared de las fotos, quieta y con relieve.
- Tonos un poco más bajos y sobrios: `--bg` pasa de #f7f5f0 a #e6e1df.
- Marca: "VA" reemplaza a "IV" en el favicon y el menú; el nombre es IVAVALA
  Studios. Imagen para compartir nueva, sin la foto.
- La home, /web y /tiendas hablan en plural.
- La home usa todo el ancho de la pantalla y el hero muestra el e-commerce entero: panel, tienda y compra.
- Productos pasa a estar primero, con las tres tarjetas del mismo tamaño.
- Título del hero centrado y botón sutil abajo a la derecha. El cierre ahora dice "Tu negocio, siempre abierto."
- El botón del cierre es "Elegir mi producto" y lleva a Productos; sale el texto de la reunión de 20 minutos.

## 2026-12-26 — Productos con nombre de producto

- Los titulares de venta y la pregunta del título no se entendían. Ahora la
  sección es **Productos** y cada tarjeta se titula con lo que es: **Tienda
  online**, **Página web**, **Sistema a medida**. El menú dice "productos".
- Cada tarjeta es nombre, una línea, acciones y una foto (`img/productos/`)
  con la pantalla montada encima. Fuera
  las listas, el vidrio y las marcas de corte en estas tarjetas.

## 2026-12-26 — Planes por necesidad

- "Landing / Landing con backend / Plataforma" pasan a **Presencia / Tienda
  propia / Operación**: cada una responde a una necesidad, sin escalera de
  features. Tienda propia es la destacada, con una ilustración.
- Las tarjetas no nombran ni muestran clientes: no queremos que el visitante se
  compare con otros.
- Un CTA por tarjeta y una sola invitación a videollamada debajo.
- Los `data-plan` (`landing`, `backend`, `comercio`) no cambian: las métricas
  `call:*` siguen siendo comparables.

## 2026-12-25 — Fuera el dashboard de marketing

- No se llegó a usar. Se quitan la ruta `/dashboard`, el service binding
  `DASHBOARD` y su línea en `robots.txt`. El Worker `ivavala-dashboard` y su D1
  se dan de baja. No habrá otro hasta definir la dinámica.
- Los bloques vivos de la landing siguen leyéndose de `landing_blocks` (hoy vacía).

## 2026-12-11 — Fuera los restos del formulario de contacto

- El formulario ya no estaba en el HTML (se fue antes); lo que quedaba era el
  código que lo sostenía: la ruta `/api/contacto` con `handleContacto`, sus
  `buildMime`/`buildAcuse` (hoy los genera el asistente con otro formato), el
  listener de `form:start`/`form:ok` en las cuatro páginas y el bloque CSS
  `.form-card`. Se borró todo: 419 líneas, ninguna visible.
- Motivo: en 30 días hubo **3 `form:start` y 0 `form:ok`**, y esos 3 venían de un
  listener que ya no tenía formulario que escuchar. El canal real es WhatsApp
  (28 salidas) y la agenda.
- El panel (`/api/stats`) cuenta ahora `advisor:lead` como "escribió"; `form:ok`
  ya no existe.
- Se mantiene el formulario de contacto del asistente (`/api/chat/lead`), que sí
  es real: nombre y un dato de contacto al cerrar la conversación.

## 2026-12-11 — Cron huérfano, favicon y la migración que faltaba

- **Cron huérfano**: el trigger `*/5 * * * *` del monitor web (retirado el 23/11)
  había quedado vivo en la cuenta. Como el handler `scheduled` ya no existe, cada
  disparo tiraba una excepción: **288 por día**, que era el "298 errores" del
  panel de Workers. Se borró el trigger y `wrangler.jsonc` lo declara vacío
  (`"triggers": { "crons": [] }`) para que no vuelva en el próximo deploy.
- `/favicon.ico` daba 404 aunque el `<link>` apunta al PNG (lo piden navegadores
  y Google). Ahora redirige 301 a `/favicon.png`.
- `robots.txt`: `Content-Signal` suma `ai-train=no` en el archivo propio, para que
  la preferencia siga escrita cuando se apague el bloque gestionado de Cloudflare.
- **Migración `0009_landing_blocks.sql` aplicada a la D1 remota**: faltaba. El
  código de bloques vivos estaba en producción desde el 10/12, pero sin las
  tablas `landingBlocks()` caía en su `catch` y servía siempre el default — el
  aviso, los cupos y el orden de casos no se veían nunca y no daba error.

## 2026-12-02 — Portal de clientes, fase 1 (`/clientes`)

- Módulo nuevo `portal/` (handler, render, paquetes, fechas, CSS), conectado en
  `worker.js` y excluido de los assets en `.assetsignore`.
- Solo entran **invitados**: el mail tiene que tener un proyecto activo. Ingreso
  por link mágico (30 min, un solo uso; el de la invitación vale 7 días). El GET
  del link muestra un botón y el POST lo canjea, igual que `/baja`, para que los
  antivirus no gasten el link. Sesión de 30 días en cookie HttpOnly; en D1 solo
  el sha256. CSRF por `Origin` en todo POST.
- Admin = `PORTAL_ADMINS` (lista separada por comas) o, sin esa var, `DEST`.
- **Paquetes con plazos fijos** en `portal/paquetes.mjs` (Landing 13, Landing con
  backend 26, Comercio grande 41 días hábiles). Las etapas se copian al crear el
  proyecto: cambiar el paquete no mueve los proyectos en curso.
- Cada etapa tiene **turno**: si es mío, el plazo corre; si es del cliente
  (aprobación o pausa porque espero material), mi plazo no corre. Reanudar una
  pausa corre el vencimiento lo que duró la pausa. "Pedir cambios" me da 2 días
  hábiles y después la aprobación vuelve con su plazo completo.
- Material por checklist del paquete, en R2 privado (`ivavala-portal`, binding
  `PORTAL`): 25 MB por archivo, tipo validado por extensión, descarga siempre
  como adjunto con `CSP: sandbox`. Las imágenes no se comprimen a propósito:
  son el material fuente del sitio.
- Hilo por proyecto con la bitácora (aprobaciones, pausas, plazos movidos)
  intercalada. Mails al cliente por Resend; avisos a mí por el binding.
- Migración `0008_portal.sql`. Feriados todavía no se descuentan.

## 2026-11-29 — Fuera el enlace "Feed" del pie de Documents

- El pie tenía un "Feed" que apuntaba a `/documents/feed.xml`: para un lector de
  RSS está bien, pero para un visitante es un enlace que abre XML crudo y no
  lleva a ninguna página. Se quita del pie.
- El feed sigue existiendo (200, Atom válido) y sigue anunciado en el `<head>`
  con `rel="alternate"`, así que quien usa un lector lo descubre igual.

## 2026-11-29 — Marcas con su color oficial y un poco más grandes

- Los logos del bloque `stack` pasan del cobalto a **su color de marca** (HTML5
  naranja, CSS azul, JavaScript amarillo, jQuery azul oscuro, Node verde,
  AngularJS rojo, React celeste, Vue verde): el cobalto es la señal del sitio y
  no tiene que teñir logos ajenos. El color viaja en `editorial/icons.mjs` junto
  al trazo.
- De 15 a **19 px**, y la píldora un poco más alta para que respiren.

## 2026-11-29 — Portada propia para compartir el doc 001

- `ogImage` del documento 001: la lámina de las cuatro capas (HTML, CSS,
  JavaScript, frameworks) sobre el hormigón, recortada a 1200×630 y comprimida a
  149 KB (`img/documents/001-og.jpg`). Antes el artículo se compartía con el
  `og.png` genérico del sitio.
- El resto del sitio sigue con `/og.png?v=2`; el campo `ogImage` es por documento,
  así que cada uno puede tener su portada.

## 2026-11-29 — Doc 001: marcas de las tecnologías, primera persona y "la lógica"

- **Marcas oficiales.** Bloque nuevo `{ t: "stack", items: [...] }`: al cierre de
  cada tramo van los logos de lo que se viene hablando (HTML5; CSS3; JavaScript;
  jQuery, Node.js, AngularJS, React y Vue). Los trazos salen de simple-icons
  (CC0) en `editorial/icons.mjs` y viajan dentro del HTML: sin request ni CDN.
- **Primera persona.** El artículo decía "sacamos", "usamos", "entregamos",
  "empezamos". Es experiencia propia: pasa a "saqué", "los uso", "entrego",
  "empiezo".
- **"La lógica" en lugar de "el comportamiento"** en el subtítulo, la entrada,
  el índice y el título del tramo ("La lógica: JavaScript"). Se mantiene
  "comportarse como una aplicación" cuando describe a una página, ahí no es el
  nombre de la capa.

## 2026-11-29 — Fuera los enlaces a info.cern.ch

- `info.cern.ch` solo responde por HTTP y con el certificado inválido: el
  navegador lo marca como no seguro. Se quita el hipervínculo de "La primera
  página" en el texto del 001 y las dos referencias a ese dominio quedan como
  fuente impresa (título y editorial, sin URL). La frase sigue igual.
- Los marcadores de cita y la numeración de referencias no cambian.

## 2026-11-29 — Documents: la temática en lugar del número

- Se borra la sección "Qué se publica" (Investigación y opinión / Proyectos
  reales / Diseño especulativo): el archivo arranca directo, sin tres bloques de
  presentación antes de la primera fila. También se va su CSS y el JS que partía
  esas frases en letras y palabras.
- **El número de archivo (001) deja de mostrarse.** En la fila, en el destacado y
  en la línea de datos del documento va el **tema**: campo nuevo `theme` de 2–4
  palabras ("Historia de la web" en el 001, "Plantilla" en el espécimen). "001"
  no le decía nada a nadie; la temática sí. Si un documento no define `theme`, se
  usa la categoría.
- La palabra "especulativo" sale de la bajada, de la meta description y de la
  etiqueta de la categoría (`speculative-design` pasa a "Diseño" / "Design").
- El archivo y el encabezado quedan más juntos: sin los tres bloques de por
  medio, el aire de abajo ya no hace falta.

## 2026-11-29 — Carga en celular: Google diferido y documentos prefetcheados

Medido en el documento 001 con perfil de celular (390px, 4G con 150 ms de
latencia, CPU 4×): la página ya pintaba en ~0,7 s y sin long tasks, pero el
`load` se estiraba a 3,8 s con 1,1 s de main thread **después** del primer
pintado. Eso era Google, no la página.

- **El tag de Google se carga tarde.** `dataLayer` y el stub de `gtag` se
  definen al instante (así ningún evento se pierde: quedan en cola), y el
  `<script src>` externo entra recién al terminar la carga + 1,2 s, al primer
  gesto (pointer, tecla, rueda, touch) o a los 4 s, lo que pase primero. El tag
  de Ads tardaba 1,4 s en bajar y GA 1,2 s. Aplica a las seis páginas y a
  Documents (`editorial/render.mjs`).
- **Speculation Rules en el archivo.** Prefetch de `/documents/*` con
  `eagerness: moderate`: abrir un documento deja de ser un viaje completo con
  150–400 ms de latencia. Si el navegador no soporta la API, los `<a>` siguen
  siendo `<a>`.
- **Índice del documento más aireado:** `.dc-toc li` pasa de `.18rem` a `.38rem`
  de padding (y `.62rem` en pantallas anchas), con la lista un poco más separada
  del título. `documents.css?v=32`.
- Comprobado: a 1,2 s hay 3 eventos en cola y **cero** scripts de Google; a los
  5,4 s ya están los dos. Sin errores en consola en las seis páginas.

## 2026-11-29 — Fuera el breadcrumb del documento

- La página del documento repetía la marca tres veces en la primera pantalla:
  barra ("IVAVALA / Documents"), miga ("IVAVALA DOCUMENTS / 001") y meta
  ("DOCUMENTO 001 · INDUSTRIA · …"). Se borra la miga: la barra ya dice dónde
  estás y el número aparece en la línea de datos. El `padding-top` que aportaba
  pasa al encabezado. `documents.css?v=31`.
- El `BreadcrumbList` del JSON-LD queda: describe la jerarquía real
  (`/` → `/documents/` → documento) y no se muestra en la página.

## 2026-11-29 — Se borra el reproductor de audio de Documents

No queda desactivado: se borra. −678 líneas.

- **Página:** fuera el bloque `listen`, el `<script>` del reproductor (los ~90
  renglones de sincronización), los atributos `data-say` de párrafos, títulos,
  listas, citas y notas, y el modificador `dc-dhead--solo` (el encabezado ya no
  tiene reproductor que compensar).
- **CSS:** fuera `.dc-listen*`, `.dc-play`, `.dc-seek`, `.dc-speed`, `.dc-clock`
  y `.dc-say-w` (~3,5 KB). `documents.css?v=30`.
- **Worker:** fuera la ruta `/documents/podcast.xml`, `renderPodcast` y el
  servicio de MP3 desde R2 con soporte de `Range`. El binding `DOCS_BUCKET`
  sale de `wrangler.jsonc`: nada lo usa. El archivo sigue en el bucket.
- **Herramientas:** se borran `editorial/audio.mjs` (sintetizaba con Piper y
  calculaba las marcas) y `editorial/narration.mjs` (diccionario fonético de
  Piper). `editorial/script-tts.mjs` queda autónomo: imprime el guion literal
  para cualquier TTS y `--check` lo compara contra el documento.
- `model.mjs` ya no documenta ni valida el campo `audio`.
- El documento 001 pasa de 22,4 KB a **21,2 KB** de HTML y no descarga ni pide
  nada de audio. Todo lo borrado está en el historial de git.

## 2026-11-29 — Documents sin audio: solo texto

- El documento 001 se publica **sin `audio`**: se va el reproductor ("Escuchar ·
  7 min"), las marcas de tiempo embebidas (~4 KB de `cues` en el HTML de cada
  visita) y los 3,1 MB de MP3 que colgaban de ahí. La página pasa de ~26 KB a
  ~22 KB de HTML y ya no ofrece audio.
- El `<head>` de Documents solo anuncia el feed de podcast si algún documento
  tiene audio, y `/documents/podcast.xml` devuelve 404 mientras no haya ninguno:
  mejor 404 que un feed vacío.
- El encabezado sin reproductor no deja el hueco de abajo (`dc-dhead--solo`): el
  índice o la entrada arrancan enseguida.
- En pantallas de hasta 430px los datos del documento se separan con aire en vez
  de puntos que quedaban colgando al principio de la línea.
- El código del reproductor, `editorial/audio.mjs` y los estilos `.dc-listen`
  quedan intactos: se reactiva poniendo el campo `audio` en el documento. El MP3
  sigue en R2. `documents.css?v=29`.

## 2026-11-29 — Documents responsive: el índice ya no se monta sobre el texto

- **El bug grande:** el índice lateral (sticky) arrancaba a 1100px, donde la
  columna de al lado mide ~155px y el texto del índice no entra: se dibujaba
  encima del cuerpo del documento. Ahora entra recién a 1340px, cuando el carril
  tiene ancho real; entre 1100 y 1340 el índice queda en el flujo, arriba del
  texto, como en el celular.
- **Fecha y número de documento:** `time` y `.dc-no` con `white-space:nowrap`
  (la fecha se cortaba entre el mes y el año: "29 NOV" / "2026"). `.dc-meta`
  pasa a flex con wrap para que cada dato baje como unidad.
- **Reproductor a 320–400px:** la hora se partía en dos renglones ("0:00 /" y
  "6:31"). El reloj va en un bloque que no rompe, se achica el padding de la
  píldora y el enlace al podcast se oculta a 400px o menos (sigue en el pie y en
  el feed, y el MP3 queda). `documents.css?v=28`.
- Verificado con capturas en 320, 360, 390, 480, 600, 768, 1024, 1100, 1340 y
  1440: sin desborde horizontal (`scrollWidth === clientWidth`) en ninguna.

## 2026-11-29 — Fuera las preguntas frecuentes de las homes

- Se quita la sección "Preguntas frecuentes" de `/` y `/en/`: el asistente que ya
  está en la página responde lo mismo (precios, plazos, mantenimiento, dominio) en
  el flujo de contacto, y siete acordeones al final alargaban la home sin agregar.
- Con ella se va el JSON-LD `FAQPage` de las dos homes: Google exige que el contenido
  estructurado sea visible en la página. El resto del grafo (`WebSite`, `Organization`,
  `Person`, `ProfessionalService`) queda igual.
- Se borra el CSS `.faq*` que quedaba sin uso y se corrigen los comentarios que la
  mencionaban.
- Los datos que estaban solo en esas respuestas siguen publicados en `/llms.txt`
  (precios, plazos, mantenimiento y propiedad del código), así que los agentes que
  leen el sitio no pierden nada.

## 2026-11-29 — Documents liviano, y el OG con la marca nueva

- **Scroll.** La sección arrastraba el scroll: `body.dc::after` era una capa fija a toda la
  ventana con `mix-blend-mode:multiply` para el grano fino. El blend obliga a recomponer el
  documento entero en cada frame, y el costo crece con el área de la ventana. A/B sobre
  producción con CPU x4: en 1440×900, 14 frames por encima de 33 ms por pasada de scroll
  con el estado anterior, 3 ahora; en 390×844, 4 y 1. Se retira la capa y el grano queda en
  la propia textura del fondo ("poros"), que viaja con el contenido y no cuesta nada.
  `documents.css?v=27`.
- **Carga.** El reproductor partía el texto en spans al cargar: 1.162 spans y 71–82 ms de
  layout con CPU x4 en el celular, aunque nadie fuera a escuchar el audio. Ahora el documento
  llega con 250 nodos en el DOM (antes 1.409) y el texto se prepara recién con el primer
  play o al mover el seek, vía `ensure()`.
- **Seguimiento de la voz.** Deja de mandar sobre el scroll: `scrollIntoView` solo corre si
  la persona no tocó rueda, dedo ni teclado en los últimos 6 s, y solo cuando el bloque
  activo no está en pantalla. Los listeners de intención son `passive`.
- **OG nuevo.** `og.png` pasa a la paleta actual: navy `#0a1622`, teal `#3ddbd9`, coral
  `#ff9d8a`, Space Grotesk y la foto actual. Se versiona a `/og.png?v=2` en las seis páginas
  y en `editorial/render.mjs` para que las redes no sigan sirviendo la imagen vieja cacheada.

## 2026-11-29 — IVAVALA DOCUMENTS

Sección editorial nueva en `/documents/`: archivo de investigaciones, ensayos, casos y
diseño especulativo. Todavía sin documentos publicados.

- El Worker renderiza el archivo y cada documento (`/documents/NNN-slug`) desde módulos en
  `editorial/` (fuera de los assets). Sin build, base de datos ni dependencias nuevas.
- Modelo de documento con categorías, bloques (texto, títulos, figuras, video, embeds, citas,
  listas, código, notas), referencias, proyectos y documentos relacionados, aviso automático
  para estudios independientes y validación al arrancar.
- Estilo propio en `documents.css?v=1`: hormigón cálido con grano, cobalto de la marca como
  señal, Space Grotesk y Geist Mono del sitio, serif del sistema para el cuerpo.
- SEO: canonical, Open Graph, JSON-LD (`CollectionPage`, `Article`/`BlogPosting`,
  `BreadcrumbList`), feed Atom en `/documents/feed.xml`, `llms.txt`. Sitemap dinámico.
  Mientras no haya documentos publicados, el archivo es `noindex` y no está en el sitemap.
- Borradores solo en local (`ENV=dev`); en producción, 404. Especimen `000` como borrador
  para revisar la plantilla.
- Link "documents" en el dock de `/proyectos/` (desde 420px de ancho) y ahora también en
  los docks de las homes ES/EN y en el menú mobile.
- Reproductor con texto sincronizado: `audio.mjs` sintetiza el guion oración por oración,
  guarda `cues` (inicio/fin de cada bloque y de cada oración) y el documento pinta la palabra
  que está sonando. Si faltan `cues`, el audio sigue funcionando sin resaltado.
- Diccionario fonético movido a `editorial/narration.mjs`: siglas, nombres propios y frases
  que Piper leía mal. El documento 001 se regeneró (6:31) con esas correcciones.

## 2026-11-23 (noche) — Fuera las herramientas gratis

- Se probó bajar la Landing a $600.000 (USD 360) y se revirtió el mismo día: los precios quedan
  como estaban ($700.000 / USD 420). Lo único que sobrevive de ese cambio es `assistant.js`
  con `?v=13` en las dos homes.
- Se borran `/link-whatsapp/`, `/monitor-web/`, `herramientas.css`, `vendor/qrcode.min.js`, la
  sección oculta "Herramientas gratis" de la home y el evento `tool:click`; `llms.txt` ya no
  las lista.
- `worker.js`: fuera el bloque del monitor (498 líneas), las rutas `/api/monitor*` y el
  `scheduled`; `wrangler.jsonc` sin el cron de cada 5 minutos. `baseOf` y `readJson` se
  conservan (las usa el resto del worker). La tabla `monitors` de D1 queda sin uso y no se toca.
- Las migraciones remotas están al día (incluida la `0007_bookings`).

## 2026-11-23 — Preparación para Google Ads: privacidad, landings por intención, SEO y llms.txt

- Política de privacidad en `/privacidad/` y `/en/privacy/` (datos que se recogen, destinatarios:
  Cloudflare, Resend/Gmail, Groq y Google Ads; cookies; plazo de 24 meses; derechos según Ley
  25.326). Enlazada desde la sección de contacto de las dos homes y desde el footer de las landings.
- Se probaron tres landings por intención (`/paginas-web/`, `/tienda-online/`,
  `/sistemas-a-medida/`) y se descartaron: la web es una mono-landing y todos los anuncios van a
  `ivavala.com`. Las páginas se borraron y no quedan en sitemap ni en `llms.txt`.
- `landing.css` (tema claro de la home, Unbounded, acento azul) queda solo para las páginas de
  privacidad.
- `agenda.js` (v=4): el plan del modal también se toma del texto del link cuando el botón no está
  dentro de una card `.pl`.
- `robots.txt`: se agrega `Disallow: /api/`. `sitemap.xml`: suma la privacidad, `lastmod` en las
  homes (es y en) y se sacan `/link-whatsapp/` y `/monitor-web/` (herramientas aparte, no parte de
  la mono-página; siguen accesibles por link).
  `llms.txt`: precios, mantenimiento, seña, cómo agendar y WhatsApp.
- GA4: propiedad nueva de ivavala (`G-7QGFPLEEK1`) cargada junto a la etiqueta de Ads en todas las páginas; eventos `whatsapp_click`, `generate_lead` (chat) y `booking_confirmed`. Privacidad menciona Analytics.

## 2026-11-23 — Agenda: .ics en el aviso, invitación con Meet y fuera "Tecnología"

- "También hago" (es y en): las cuatro cards quedan solo con ícono, número y título; se saca la
  descripción de cada una (`.cap-d`) y se baja la altura mínima de las cards (de 250–300 px a
  170–200 px en escritorio, 170 px en tablet) para que no queden vacías. `motion.css` a v=63.

- El mail de aviso de cada turno ahora trae un `.ics` (adjunto y como `text/calendar`): Gmail lo
  muestra como tarjeta de evento con "Agregar al calendario". Incluye el link de Meet, el contacto
  y la nota, y una alarma 15 min antes.
- Si el visitante dejó mail, recibe por Resend una invitación con texto fijo (sin repetir nada de lo
  que escribió), el día y la hora, y un `.ics` de invitación. Si Resend falla, la reserva no se cae.
  Sin mail (solo WhatsApp) no hay invitación.
- Link de Meet fijo en `MEET_URL` (`worker.js`); sin Google Calendar API, la sala es la misma para
  todos los turnos.
- Home (es y en): se saca la sección "Tecnología" (stack) junto con su CSS: la mayoría de los
  clientes no conoce esas herramientas y no ayudan a decidir.

## 2026-11-23 — Agenda de videollamadas propia (sin Google Calendar)

- Los botones "Agendar videollamada" (planes y asistente) abren un modal con días y horarios
  libres en vez de mandar a WhatsApp. Sin JS siguen siendo el link a WhatsApp de siempre.
- Disponibilidad fija: lunes a viernes, 9 a 18 hs de Argentina (UTC-3), turnos de 30 min, hasta
  21 días adelante y con 3 hs de aviso mínimo. Si el visitante está en otro huso, ve su hora
  local debajo de cada horario.
- Al confirmar, el worker guarda el turno en D1 (`bookings`, `slot` UNIQUE: dos personas no pueden
  tomar el mismo horario) y manda el aviso a mi casilla por el binding `send_email`, con
  Reply-To al mail del visitante si dejó uno. Si el mail falla, se libera el horario y la persona
  ve el error con salida a WhatsApp.
- `GET/POST /api/agenda` con Turnstile, honeypot y rate limit (3 cada 5 min por IP).
- Conversión de Ads al agendar. Migración `0007_bookings.sql`: **falta aplicarla en remoto**
  (`wrangler d1 migrations apply portafolio-db --remote`) antes de deployar.
- Pendiente a propósito: Google Calendar (para bloquear horarios con eventos reales) y mail de
  confirmación al visitante.

## 2026-11-23 — Precios publicados, asistente que guía a la videollamada y rubros

Contexto: con la pauta de octubre, 104 personas llegaron a Contacto y 0 escribieron. El
diagnóstico fue que faltaba una oferta concreta (rubro, producto y precio a la vista), no
tráfico ni nombre. ivavala.com queda como portafolio personal; la marca de empresa se piensa
aparte.

### Precios

- Sección Precios con tres planes y aviso de que son para profesionales independientes y pymes
  (empresas grandes se cotizan aparte):
  - Landing **$700.000** (USD 420) · profesionales independientes.
  - Landing con backend **$1.500.000** (USD 900) · mayoristas, minoristas y negocios con stock.
  - Comercio grande **desde $2.500.000** (desde USD 1.500) · alcance y precio final en la videollamada.
  - Mantenimiento mensual **$50.000/mes** (USD 30) después de los 3 meses incluidos: sitio online,
    seguridad y hasta 1 hora de cambios por mes, sin contrato.
- Por qué estos montos: con los de `finanzas.md` la landing rinde 50–106 USD/h y el backend
  rendía ~24–32 USD/h a $800.000. El mercado argentino 2026 ubica una landing en $300–700k
  (senior hasta $1,2M), lo a medida con backend en $1,5–5M y el mantenimiento básico en
  $25–130k/mes. La landing ya estaba arriba del promedio; los otros dos planes estaban abajo del
  piso. Los dólares salen del blue del 23/11 (~$1.675), redondeados.
- Cada plan lleva a **agendar una videollamada** por WhatsApp con el plan escrito. La seña del 30%
  se cobra después de la llamada con un link de Mercado Pago que manda Ignacio (se probó y se
  descartó el cobro de seña desde el sitio: obligaba a devolver si el proyecto no convenía).

### Asistente ("tu asistente")

- `assistant.js` reescrito: tres pasos con tarjetas (a qué se dedica, qué tiene hoy, para cuándo),
  recomendación de plan con precio animado, foto de Ignacio y botón de agendar. Línea de pasos con
  nombre, respuestas tocables para volver atrás y la esfera de partículas grande como presencia.
- Se presenta como asistente del visitante, no "de Ignacio". La IA queda para preguntas libres y
  recibe lo que el visitante ya eligió.
- Pasa a ser la sección de contacto: "Tu proyecto" y su formulario se retiran (también en `/en/`);
  la conversión de Ads del formulario se mueve al "Que me escriba" del asistente.
- `chatbot.mjs`: puede dar los precios publicados, deriva a la videollamada, conoce los casos
  nuevos y en `/en/` responde en inglés y en dólares (antes a veces contestaba en castellano).
- Probado con un DOM simulado (jsdom) y clics reales en los dos idiomas y los tres planes.

### Home

- Hero sin precio ("La web de tu negocio, hecha a tu medida") con la foto de Ignacio a 120px al
  lado de "Soy Ignacio…". Textos en primera persona.
- Sección **Rubros** en bento: profesionales, tiendas y mayoristas, clubes y eventos, escuelas y
  estudios. Cada uno con su tono, escenario con capturas reales de sus casos (se abren en abanico
  al pasar el mouse), casos con miniatura y plan sugerido con precio.
- Webs sumadas a rubros y a `/proyectos/` (13 en producción): Celulandia, Majo Yoga y cossa.
- Versión en inglés al día: hero, rubros, precios en dólares y asistente como contacto.

### Medición

- Eventos nuevos en `/api/e`: `sec:precios`, `call:<plan>` y `advisor:*` (inicio, plan
  recomendado, agendar por plan, pregunta libre, contacto).

### Pendiente

- Link de agenda (Google Calendar) para que el botón no pase por WhatsApp.
- Captura de cossa: su home minimalista se ve casi vacía en la tarjeta.
- `private/` se reconstruyó desde el worker publicado (las campañas no estaban en esta PC).

## 2026-10-21 (noche) — Asistente de ventas con IA y cierre de Servicios

- Sección de preguntas reemplazada por un asistente: esfera de partículas que escucha, piensa y responde palabra por palabra, integrada al fondo (sin caja). Preguntas sugeridas flotando alrededor. Se retira el acordeón de FAQ.
- Backend `/api/chat` y `/api/chat/lead` en el Worker (`chatbot.mjs`), contra Groq (`GROQ_API_KEY`, modelo por defecto `openai/gpt-oss-120b`, configurable con `GROQ_MODEL`). Solo vende IVAVALA: prompt cerrado, filtro de inyección previo al modelo, validación de la salida, chequeo de origen, topes por IP y globales, historial saneado.
- Deriva a Ignacio por WhatsApp o deja contacto: aviso a la casilla por el binding y resumen al visitante por Resend, con Turnstile y límites por IP y por destinatario.
- "Y también construimos", mantenimiento y cierre de Servicios con más presencia. Contacto con el mismo ancho que el asistente.
- Pendiente: el JSON-LD FAQPage del `<head>` sigue declarando preguntas que ya no están visibles.

## 2026-10-21 — Reenfoque a estudio B2B, paleta clara y respaldo visible

- Hero de oferta ("Desarrollo web a medida para empresas y profesionales") en dos columnas: texto y capturas de sitios reales que rotan de lugar. Un solo botón, "Ver tecnología".
- Paleta clara con acento cobalto (`#2547f5`) como override al final de `motion.css`; el `<head>` no se toca. Favicon y apple-touch-icon con monograma "IV".
- Fondo vivo en WebGL (gradiente de seda con ruido deformado, reacciona al mouse y al scroll; media resolución, ~30 fps). Sin WebGL queda el fondo CSS. El anillo anterior queda desactivado en `motion.js`.
- Sección "Confían en nosotros" con los sitios reales en producción (solo nombres y links, sin cifras ni testimonios). Escuela Sónica se suma como caso.
- Servicios con pregunta-problema, casos Necesidad/Construimos/Hoy, proceso en cuatro tarjetas con mini-escenas, tecnología en lenguaje de beneficio y FAQ con "¿Cuánto cuesta?". Herramientas oculta.
- Sin cambios en Google Tag, conversiones de Ads, eventos `whatsapp_click:*` ni URLs `wa.me`.

### Pendiente de validar

Textos de casos (incluido Escuela Sónica) y pasos del proceso, redactados a partir de la home anterior.

## 2026-09-20 — Rediseño de la home ES/EN

- Hero centrado de una pantalla, retrato ampliado y propuesta de una frase. Acciones compactas con más separación.
- Paleta azul oscuro fija con texto celeste verdoso; retirados selector de tema, disponibilidad y métricas del hero.
- Fondo WebGL de una sola pasada: anillo en el hero, apertura progresiva y aceleración con el scroll. La energía queda atenuada en los bordes fuera del hero para preservar la lectura; sin seguimiento del cursor.
- Proyectos cuadrados con recorrido horizontal controlado por scroll vertical, sin contador ni flechas. Navegación por teclado y alternativa con movimiento reducido.
- FAQ sin subtítulo redundante y sin comillas especiales en mantenimiento incluido.
- Integración de producción: formulario y Turnstile originales, analítica y metadatos indexables restaurados. Worker y bindings existentes conservados.

### Verificación

Sintaxis de scripts y preparación de Wrangler verificadas antes de publicar. Inspección visual local de hero y proyectos. No se envían mensajes de prueba desde el formulario.

## 2026-09-21 — Recuperación de WebGL y alternativa estática

- Reconstrucción de shaders, programa, buffer y uniforms tras webglcontextrestored; suspensión del render al perder el contexto.
- Anillo CSS en el hero por defecto, incluso sin JavaScript/WebGL; solo se oculta después del primer render. Movimiento reducido conserva el anillo estático.
- Diagnósticos de compilación y enlace en consola, liberación de recursos tras fallos y captura de errores al crear el contexto.
- Preferencia por highp cuando está disponible y fases periódicas acotadas para evitar degradación por acumulación del tiempo.
- Versionado de CSS/JS actualizado en español e inglés.

## 2026-09-24 — Herramientas gratis: link de WhatsApp y monitor web

Dos páginas nuevas, solo en español, con el estilo de la home (marino fijo, dock flotante, anillo estático, filas con hairline). Estilos compartidos en `herramientas.css`.

### /link-whatsapp/

- Arma el link `wa.me` con mensaje precargado. Normaliza números de Argentina (saca el 0 y el 15, agrega el 9) y muestra cómo queda antes de copiarlo.
- Cartel imprimible con QR (PNG 1200×1700), QR suelto en PNG y SVG, y snippet de botón flotante para pegar en cualquier web. La vista previa y la descarga salen del mismo canvas.
- QR con qrcode-generator 1.4.4 (MIT), vendorizado en `vendor/qrcode.min.js`, sin CDN.
- Todo corre en el navegador; los datos del formulario quedan solo en localStorage.

### /monitor-web/

- Chequeo instantáneo de una URL: si responde, días que le quedan al certificado SSL y al dominio.
- Suscripción gratis por mail con doble opt-in. Avisa si la web se cae (después de dos fallas seguidas) y cuando vuelve, y también antes de que venza el SSL (7, 3 y 1 días) o el dominio (30, 7 y 1). Hasta 5 webs por mail.
- Acceso por token en el link del mail: confirmar, ver estado y dar de baja. Baja en un clic con `List-Unsubscribe-Post`.
- Worker: rutas `/api/monitor*` con Turnstile, honeypot y rate limit; cron cada 5 minutos (`scheduled`). SSL desde Certificate Transparency (Cert Spotter; `CERTSPOTTER_KEY` opcional), dominio desde RDAP. Mails a terceros con Resend; aviso a Ignacio con `SEND_EMAIL`.
- Migración `0005_monitors.sql` (tabla `monitors`), aplicada en remoto.
- Sitemap, `llms.txt` y eventos de analítica actualizados.

### Home

- Sección "Gratis" entre Servicios y Stack, con las dos herramientas en el mismo formato de filas que los servicios, y link en el menú. Clicks medidos como `tool:click` y llegada a la sección como `sec:herramientas`. Solo en la home en español.

### Verificación

Flujo del monitor probado en local con `wrangler dev --test-scheduled`: chequeo, suscripción, confirmación, alerta de caída, recuperación y baja; URLs inválidas rechazadas. Capturas headless del link de WhatsApp en 1440 y 390 sin scroll horizontal. Pendiente: revisión visual del panel de resultados del monitor.
