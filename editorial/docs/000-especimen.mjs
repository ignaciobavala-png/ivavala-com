// Documento 000 — especimen del formato. Es un borrador: solo se ve en local
// (wrangler dev con ENV=dev), nunca en produccion ni en el sitemap. Sirve para
// revisar la plantilla con todos los bloques. Su texto habla del formato en si;
// no es investigacion ni un caso real.
export default {
  number: 0,
  slug: "especimen",
  status: "draft",
  lang: "es",
  category: "experiments",
  theme: "Plantilla",
  date: "2026-11-29",
  title: "Especimen: cómo se arma un documento",
  subtitle: "Una página de prueba que recorre todos los bloques del formato, para revisar la plantilla antes del primer documento real.",
  abstract: "Página de prueba del formato de IVAVALA DOCUMENTS: tipografía, imágenes, citas, código, notas y referencias.",
  intro:
    "Esta página no es un documento: es el molde. Cada bloque de abajo es uno de los que puede usar un texto real, en el orden y con el espaciado que va a tener. Si algo se ve mal acá, se ve mal en todos.",
  body: [
    { t: "h2", text: "Texto corrido" },
    {
      t: "p",
      html: "El cuerpo va en la sans del sistema, la misma de la home, a un ancho de línea pensado para leer de corrido. Los <a href=\"/documents/\">links</a> van en el azul de la marca, igual que los números de documento, las notas y las referencias. Se puede usar <em>énfasis</em>, <strong>negrita</strong> y <code>código en línea</code> sin salir del párrafo.",
    },
    {
      t: "p",
      html: "Un segundo párrafo para ver el ritmo vertical entre bloques del mismo tipo. El texto tiene que poder leerse diez minutos seguidos sin que la textura del fondo moleste, y por eso el grano queda por debajo de lo que se percibe a la distancia de lectura.<sup><a href=\"#ref-1\">1</a></sup>",
    },
    { t: "note", label: "Nota", html: "Las notas van en línea, con un filete azul a la izquierda. Sirven para aclaraciones que no cortan el argumento." },
    { t: "h3", text: "Un subtítulo de tercer nivel" },
    {
      t: "ul",
      items: [
        "Listas sin viñeta gráfica: un guion en el azul de la marca.",
        "Cada ítem admite <a href=\"/proyectos/\">links</a> y marcado inline.",
        "El espaciado entre ítems es más corto que entre párrafos.",
      ],
    },
    {
      t: "ol",
      items: ["Las listas numeradas llevan el número en mono.", "Útiles para pasos o para ordenar argumentos.", "Tercer ítem, para ver la alineación."],
    },
    { t: "h2", text: "Imagen y pie" },
    {
      t: "figure",
      src: "/img/trabajos/cossa.webp",
      alt: "Captura de ejemplo para el especimen",
      width: 640,
      height: 400,
      caption: "Pie de imagen: va en mono chico, numerado. La imagen de este especimen es solo de prueba.",
    },
    {
      t: "figure",
      wide: true,
      src: "/img/trabajos/labitconf.webp",
      alt: "Segunda captura de ejemplo, a ancho completo",
      width: 640,
      height: 400,
      caption: "Con <code>wide: true</code> la figura sale del ancho de lectura.",
      credit: "Imagen de prueba",
    },
    { t: "h2", text: "Citas" },
    {
      t: "quote",
      html: "Una cita de otra persona va con su fuente debajo. Este texto es de relleno y no se atribuye a nadie.",
      cite: "Fuente de ejemplo",
    },
    { t: "pull", text: "Una frase destacada sale del propio texto, nunca de otro." },
    { t: "h2", text: "Código" },
    {
      t: "code",
      lang: "js",
      caption: "Un documento nuevo es un módulo como este.",
      code: `export default {
  number: 1,
  slug: "titulo-del-documento",
  status: "draft",
  category: "research",
  date: "2026-12-01",
  title: "Título del documento",
  abstract: "Una o dos oraciones para el archivo.",
  body: [{ t: "p", html: "…" }],
};`,
    },
    { t: "hr" },
    {
      t: "p",
      html: "Después del separador, el cierre. Abajo van las referencias numeradas, los proyectos relacionados y la firma.",
    },
  ],
  references: [
    { title: "Referencia de ejemplo con link", url: "https://ivavala.com/", publisher: "IVAVALA", date: "2026" },
    { title: "Referencia de ejemplo sin link (un libro, una charla)", publisher: "Editorial de ejemplo" },
  ],
  relatedProjects: [{ name: "Proyectos en producción", url: "/proyectos/", note: "Archivo de trabajos de IVAVALA" }],
};
