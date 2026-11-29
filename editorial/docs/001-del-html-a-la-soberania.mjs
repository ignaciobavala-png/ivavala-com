// Documento 001 — historia breve de HTML, CSS, JavaScript y los frameworks,
// y por que construir sobre estandares abiertos da soberania y duracion.
// Cada dato historico tiene su fuente en `references`.
export default {
  number: 1,
  slug: "del-html-a-la-soberania",
  status: "published",
  lang: "es",
  category: "industry",
  date: "2026-11-29",
  title: "Del HTML a la soberanía",
  subtitle:
    "Treinta y cinco años de web en cuatro capas: el documento, el estilo, el comportamiento y las herramientas que se montaron encima. Y por qué lo que sobrevive es lo que no depende de nadie.",
  abstract:
    "Cómo pasó la web de una página de texto en el CERN a los frameworks de hoy, y por qué construir sobre estándares abiertos le da a un sitio soberanía y una vida más larga.",
  audio: { src: "/documents/audio/001-del-html-a-la-soberania.mp3", seconds: 391, bytes: 3124736, cues: [{"id":"title","start":2.815,"end":4.591,"parts":[{"start":2.815,"end":4.591}]},{"id":"subtitle","start":5.011,"end":13.995,"parts":[{"start":5.011,"end":11.211},{"start":11.371,"end":13.995}]},{"id":"intro","start":14.415,"end":32.356,"parts":[{"start":14.415,"end":19.187},{"start":19.347,"end":21.866},{"start":22.026,"end":28.829},{"start":28.989,"end":32.356}]},{"id":"b0","start":32.776,"end":34.495,"parts":[{"start":32.776,"end":34.495}]},{"id":"b1","start":34.915,"end":58.603,"parts":[{"start":34.915,"end":42.09},{"start":42.25,"end":50.168},{"start":50.328,"end":52.684},{"start":52.844,"end":58.603}]},{"id":"b2","start":59.023,"end":75.481,"parts":[{"start":59.023,"end":65.652},{"start":65.812,"end":68.738},{"start":68.898,"end":75.481}]},{"id":"b4","start":75.901,"end":92.28,"parts":[{"start":75.901,"end":84.132},{"start":84.292,"end":92.28}]},{"id":"b5","start":92.7,"end":94.093,"parts":[{"start":92.7,"end":94.093}]},{"id":"b6","start":94.513,"end":120.535,"parts":[{"start":94.513,"end":98.751},{"start":98.911,"end":107.154},{"start":107.314,"end":115.185},{"start":115.345,"end":120.535}]},{"id":"b7","start":120.955,"end":142.092,"parts":[{"start":120.955,"end":128.536},{"start":128.696,"end":137.95},{"start":138.11,"end":142.092}]},{"id":"b9","start":142.512,"end":144.288,"parts":[{"start":142.512,"end":144.288}]},{"id":"b10","start":144.708,"end":160.978,"parts":[{"start":144.708,"end":150.292},{"start":150.452,"end":154.841},{"start":155.001,"end":158.681},{"start":158.841,"end":160.978}]},{"id":"b11","start":161.398,"end":183.208,"parts":[{"start":161.398,"end":170.07},{"start":170.23,"end":174.723},{"start":174.883,"end":183.208}]},{"id":"b12","start":183.628,"end":199.712,"parts":[{"start":183.628,"end":189.502},{"start":189.662,"end":192.402},{"start":192.562,"end":196.986},{"start":197.146,"end":199.712}]},{"id":"b13","start":200.132,"end":202.43,"parts":[{"start":200.132,"end":202.43}]},{"id":"b14","start":202.85,"end":222.097,"parts":[{"start":202.85,"end":209.909},{"start":210.069,"end":222.097}]},{"id":"b15","start":222.517,"end":241.738,"parts":[{"start":222.517,"end":227.811},{"start":227.971,"end":238.13},{"start":238.29,"end":241.738}]},{"id":"b16","start":242.158,"end":260.831,"parts":[{"start":242.158,"end":244.399},{"start":244.559,"end":249.54},{"start":249.7,"end":256.933},{"start":257.093,"end":260.831}]},{"id":"b17","start":261.251,"end":270.093,"parts":[{"start":261.251,"end":263.759},{"start":263.919,"end":267.32},{"start":267.48,"end":270.093}]},{"id":"b18","start":270.513,"end":271.662,"parts":[{"start":270.513,"end":271.662}]},{"id":"b19","start":272.082,"end":294.781,"parts":[{"start":272.082,"end":275.321},{"start":275.481,"end":278.953},{"start":279.113,"end":282.48},{"start":282.64,"end":289.141},{"start":289.301,"end":294.781}]},{"id":"b20","start":295.201,"end":313.249,"parts":[{"start":295.201,"end":298.173},{"start":298.333,"end":308.422},{"start":308.582,"end":313.249}]},{"id":"b21","start":313.669,"end":315.144,"parts":[{"start":313.669,"end":315.144}]},{"id":"b22","start":315.564,"end":323.654,"parts":[{"start":315.564,"end":320.835},{"start":320.995,"end":323.654}]},{"id":"b23-0","start":324.074,"end":329.098,"parts":[{"start":324.074,"end":325.455},{"start":325.615,"end":329.098}]},{"id":"b23-1","start":329.518,"end":335.646,"parts":[{"start":329.518,"end":330.853},{"start":331.013,"end":335.646}]},{"id":"b23-2","start":336.066,"end":342.994,"parts":[{"start":336.066,"end":338.179},{"start":338.339,"end":342.994}]},{"id":"b23-3","start":343.414,"end":349.623,"parts":[{"start":343.414,"end":345.26},{"start":345.42,"end":349.623}]},{"id":"b24","start":350.043,"end":364.829,"parts":[{"start":350.043,"end":352.365},{"start":352.525,"end":355.869},{"start":356.029,"end":364.829}]},{"id":"b25","start":365.249,"end":385.434,"parts":[{"start":365.249,"end":374.653},{"start":374.813,"end":379.074},{"start":379.234,"end":385.434}]}] },
  intro:
    "Toda página web, por más compleja que parezca, es en el fondo un documento de texto con etiquetas. Esa idea tiene treinta y cinco años y sigue intacta. Encima de ella se apilaron capas: primero el estilo, después el comportamiento, después las herramientas para fabricar todo lo anterior más rápido. Entender ese orden ayuda a decidir sobre qué conviene construir hoy.",
  body: [
    { t: "h2", text: "El documento: HTML" },
    {
      t: "p",
      html: "En 1989 Tim Berners-Lee, que trabajaba en el CERN, propuso un sistema para compartir documentos entre computadoras conectadas. En 1991 ese sistema ya estaba en línea: un servidor, un navegador y un lenguaje para marcar texto, el <em>HyperText Markup Language</em>.<sup><a href=\"#ref-1\">1</a></sup> <a href=\"http://info.cern.ch/hypertext/WWW/TheProject.html\" target=\"_blank\" rel=\"noopener\">La primera página</a> explicaba el propio proyecto. El CERN la volvió a publicar en 2013 en su dirección original, y todavía se abre en cualquier navegador actual.<sup><a href=\"#ref-2\">2</a></sup>",
    },
    {
      t: "p",
      html: "HTML no describía cómo se veía un texto sino qué era: un título, un párrafo, una lista, un enlace a otro documento. Esa decisión es la más importante de toda esta historia. Un documento que dice qué es cada parte puede mostrarse en una pantalla, leerse en voz alta, indexarse o imprimirse, sin cambiar una línea.",
    },
    {
      t: "code",
      lang: "html",
      caption: "Lo esencial de HTML no cambió: etiquetas que dicen qué es cada parte del texto.",
      code: `<h1>Un título</h1>
<p>Un párrafo con un <a href="otra-pagina.html">enlace</a>.</p>
<ul>
  <li>Un ítem</li>
  <li>Otro ítem</li>
</ul>`,
    },
    {
      t: "p",
      html: "En 1995 el lenguaje se formalizó como HTML 2.0 en un documento público de la IETF, el <a href=\"https://www.rfc-editor.org/rfc/rfc1866\" target=\"_blank\" rel=\"noopener\">RFC 1866</a>.<sup><a href=\"#ref-3\">3</a></sup> Desde entonces nadie es dueño de HTML: es una especificación abierta que hoy mantiene el WHATWG como un <a href=\"https://html.spec.whatwg.org/\" target=\"_blank\" rel=\"noopener\">estándar vivo</a>, que se actualiza sin romper lo anterior.<sup><a href=\"#ref-4\">4</a></sup>",
    },

    { t: "h2", text: "El estilo: CSS" },
    {
      t: "p",
      html: "Mientras la web crecía, la gente quería páginas que además se vieran de cierta forma. Los navegadores empezaron a sumar etiquetas de presentación, como colores y tipografías metidas dentro del propio HTML, y el documento se fue ensuciando. En 1994 Håkon Wium Lie <a href=\"https://www.w3.org/People/howcome/p/cascade.html\" target=\"_blank\" rel=\"noopener\">propuso separar las dos cosas</a>: el HTML diría qué es cada parte y una hoja de estilos aparte diría cómo se ve.<sup><a href=\"#ref-5\">5</a></sup> En diciembre de 1996 <a href=\"https://www.w3.org/TR/REC-CSS1-961217\" target=\"_blank\" rel=\"noopener\">CSS nivel 1</a> se publicó como recomendación del W3C.<sup><a href=\"#ref-6\">6</a></sup>",
    },
    {
      t: "p",
      html: "Durante años los navegadores implementaron CSS a medias y cada uno a su manera, y diseñar para la web era convivir con esa diferencia. La disciplina tardó en llegar, pero llegó: Flexbox ordenó la alineación y, en marzo de 2017, <a href=\"https://www.w3.org/TR/css-grid-1/\" target=\"_blank\" rel=\"noopener\">CSS Grid</a> estuvo disponible en los principales navegadores casi al mismo tiempo.<sup><a href=\"#ref-7\">7</a></sup> Lo que antes necesitaba trucos o librerías pasó a ser una propiedad del lenguaje.",
    },
    { t: "pull", text: "Separar qué es una cosa de cómo se ve es la decisión de diseño más duradera de la web." },

    { t: "h2", text: "El comportamiento: JavaScript" },
    {
      t: "p",
      html: "En 1995 Netscape quería que las páginas pudieran reaccionar sin volver a pedirle todo al servidor. Brendan Eich escribió el primer prototipo de un lenguaje para el navegador en unos diez días. Se llamó Mocha, después LiveScript y, por razones de marketing, JavaScript. Llegó con Netscape Navigator 2.0.",
    },
    {
      t: "p",
      html: "Lo que salvó a JavaScript de quedar como un experimento de una empresa fue que en 1997 se estandarizó como ECMAScript, en la especificación <a href=\"https://ecma-international.org/publications-and-standards/standards/ecma-262/\" target=\"_blank\" rel=\"noopener\">ECMA-262</a>.<sup><a href=\"#ref-8\">8</a></sup> Con un estándar común, cualquier navegador podía implementarlo y ninguno podía apropiárselo. La versión de 2015, conocida como ES6, trajo módulos, clases y una sintaxis moderna, y cambió la forma de escribir JavaScript sin romper el código viejo.",
    },
    {
      t: "p",
      html: "A mediados de los 2000 se popularizó una técnica que permitía actualizar partes de la página pidiendo datos en segundo plano. Jesse James Garrett le puso nombre en 2005: Ajax.<sup><a href=\"#ref-9\">9</a></sup> Gmail y Google Maps mostraron que una página podía comportarse como una aplicación. A partir de ahí la web dejó de ser solo documentos.",
    },

    { t: "h2", text: "Las herramientas: librerías y frameworks" },
    {
      t: "p",
      html: "Cuando las páginas empezaron a parecerse a aplicaciones, escribir todo a mano se volvió lento, y las diferencias entre navegadores lo hacían peor. Aparecieron las librerías para tapar esas diferencias. jQuery, publicada en 2006, se volvió casi universal: una forma corta y uniforme de buscar elementos, reaccionar a eventos y pedir datos, que funcionaba igual en todos lados.",
    },
    {
      t: "p",
      html: "En 2009 Node.js llevó JavaScript al servidor, y con él llegó un ecosistema de paquetes enorme. Después vinieron los frameworks, que ya no ayudaban a escribir la página sino que proponían una forma entera de construirla: AngularJS en 2010, <a href=\"https://legacy.reactjs.org/blog/2013/06/05/why-react.html\" target=\"_blank\" rel=\"noopener\">React</a> en 2013, Vue en 2014.<sup><a href=\"#ref-10\">10</a></sup> Con ellos se hicieron productos que antes eran impensables en un navegador.",
    },
    {
      t: "p",
      html: "Pero cada capa nueva trae una dependencia nueva. AngularJS fue durante años una de las opciones más usadas para construir aplicaciones web. A fines de 2021 <a href=\"https://docs.angularjs.org/misc/version-support-status\" target=\"_blank\" rel=\"noopener\">dejó de recibir soporte</a>, y los proyectos que dependían de él quedaron ante dos caminos: reescribirse o quedarse quietos.<sup><a href=\"#ref-11\">11</a></sup> El HTML de 1991, en cambio, sigue funcionando.",
    },
    {
      t: "note",
      label: "Nota",
      html: "No es un argumento contra los frameworks. Usamos varios, y para ciertos productos son la herramienta correcta. Es un argumento sobre qué capa elegir como cimiento.",
    },

    { t: "h2", text: "Lo que dura y lo que no" },
    {
      t: "p",
      html: "La historia de la web también es una lista de cosas que desaparecieron. GeoCities, que alojaba millones de páginas personales, cerró en 2009. Google Reader, donde mucha gente leía la web, <a href=\"https://googleblog.blogspot.com/2013/03/a-second-spring-of-cleaning.html\" target=\"_blank\" rel=\"noopener\">cerró en 2013</a>.<sup><a href=\"#ref-12\">12</a></sup> Flash, que durante años fue la forma de hacer animación e interactividad en el navegador, <a href=\"https://www.adobe.com/products/flashplayer/end-of-life.html\" target=\"_blank\" rel=\"noopener\">dejó de tener soporte</a> a fines de 2020.<sup><a href=\"#ref-13\">13</a></sup> En los tres casos, lo que se había construido encima dependía de que un tercero siguiera queriendo sostenerlo.",
    },
    {
      t: "p",
      html: "Lo que sobrevivió tiene algo en común: no le pertenece a nadie. HTML, CSS y JavaScript son especificaciones abiertas, implementadas por varios navegadores que compiten entre sí, y con un compromiso explícito de no romper lo que ya existe. Una página escrita con esos estándares hace veinte años, en general, todavía se ve.",
    },

    { t: "h2", text: "Soberanía sobre tu sitio" },
    {
      t: "p",
      html: "De todo esto sacamos una regla para nuestro trabajo: el cimiento de un sitio tiene que ser lo que no depende de nadie. En la práctica eso significa algunas cosas concretas.",
    },
    {
      t: "ul",
      items: [
        "<strong>El dominio es tuyo.</strong> Está registrado a tu nombre, no al de la agencia ni al de la plataforma.",
        "<strong>El código es tuyo.</strong> Está en un repositorio al que tenés acceso, escrito en estándares que cualquier desarrollador puede leer.",
        "<strong>El contenido está en formatos abiertos.</strong> Texto, imágenes y datos que se pueden exportar y llevar a otro lado sin pedirle permiso a nadie.",
        "<strong>Las dependencias se pueden reemplazar.</strong> Si un proveedor de hosting sube los precios o cierra, el sitio se muda; no se reescribe.",
      ],
    },
    {
      t: "p",
      html: "Soberanía no quiere decir cero terceros. Este mismo archivo se sirve desde la infraestructura de un proveedor. Quiere decir que esa dependencia es reemplazable: lo que entregamos es HTML, CSS y JavaScript estándar, y se puede alojar en cualquier otro lado el día que haga falta.",
    },
    {
      t: "p",
      html: "Por eso, cuando un proyecto lo permite, empezamos por la base: HTML que dice qué es cada cosa, CSS que la presenta y JavaScript solo donde hace falta comportamiento. Las herramientas más grandes entran cuando el producto las necesita, no por costumbre. Un sitio construido así tarda más en envejecer, porque está hecho de lo único que en treinta y cinco años no dejó de funcionar.",
    },
  ],
  references: [
    { title: "info.cern.ch — the website of the world's first-ever web server", url: "http://info.cern.ch/", publisher: "CERN" },
    { title: "The World Wide Web project (primera página web, restaurada)", url: "http://info.cern.ch/hypertext/WWW/TheProject.html", publisher: "CERN" },
    { title: "RFC 1866: Hypertext Markup Language — 2.0", url: "https://www.rfc-editor.org/rfc/rfc1866", publisher: "IETF", date: "1995" },
    { title: "HTML Living Standard", url: "https://html.spec.whatwg.org/", publisher: "WHATWG" },
    { title: "Cascading HTML style sheets — a proposal", url: "https://www.w3.org/People/howcome/p/cascade.html", publisher: "Håkon Wium Lie", date: "1994" },
    { title: "Cascading Style Sheets, level 1", url: "https://www.w3.org/TR/REC-CSS1-961217", publisher: "W3C", date: "1996" },
    { title: "CSS Grid Layout Module", url: "https://www.w3.org/TR/css-grid-1/", publisher: "W3C" },
    { title: "ECMA-262: ECMAScript Language Specification", url: "https://ecma-international.org/publications-and-standards/standards/ecma-262/", publisher: "Ecma International" },
    { title: "Ajax: A New Approach to Web Applications", publisher: "Jesse James Garrett, Adaptive Path", date: "2005" },
    { title: "Why did we build React?", url: "https://legacy.reactjs.org/blog/2013/06/05/why-react.html", publisher: "React", date: "2013" },
    { title: "AngularJS: Version Support Status", url: "https://docs.angularjs.org/misc/version-support-status", publisher: "Google" },
    { title: "A second spring of cleaning", url: "https://googleblog.blogspot.com/2013/03/a-second-spring-of-cleaning.html", publisher: "Google", date: "2013" },
    { title: "Adobe Flash Player End of Life", url: "https://www.adobe.com/products/flashplayer/end-of-life.html", publisher: "Adobe" },
  ],
  relatedProjects: [{ name: "Proyectos en producción", url: "/proyectos/", note: "Sitios construidos con este criterio" }],
};
