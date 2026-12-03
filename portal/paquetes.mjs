// Paquetes del portal: que etapas tiene cada uno, cuantos dias habiles lleva
// cada etapa y que material se le pide al cliente.
//
// Los plazos se copian al proyecto cuando se crea: tocar este archivo cambia
// los proyectos nuevos, no los que ya estan en curso.
//
// kind "trabajo"    -> el turno es mio; days = mi plazo.
// kind "aprobacion" -> el turno es del cliente; days = el plazo que tiene para
//                      contestar. Mientras no conteste, mi reloj no corre.

export const STAGES = {
  presupuesto: {
    label: "Presupuesto",
    kind: "aprobacion",
    what: "el presupuesto",
    approve: "Acepto el presupuesto",
    about: "Revisá el presupuesto que te dejé en Archivos. Cuando lo aceptes arranca el trabajo.",
  },
  maquetado: {
    label: "Maquetado",
    kind: "trabajo",
    about: "Diseño las pantallas con tu material: estructura, textos, fotos y colores.",
  },
  aprobacion_diseno: {
    label: "Aprobación del diseño",
    kind: "aprobacion",
    what: "el diseño",
    approve: "Apruebo el diseño",
    about: "Revisá el maquetado. Si algo no te convence, pedí cambios antes de aprobar: después de aprobado, los cambios de diseño son un pedido nuevo.",
  },
  backend: {
    label: "Backend",
    kind: "trabajo",
    about: "Armo la base de datos, los formularios y todo lo que funciona por detrás.",
  },
  mvp: {
    label: "Panel y MVP funcional",
    kind: "trabajo",
    about: "Conecto el diseño con el backend: tu panel para cargar contenido y el sitio andando de punta a punta.",
  },
  aprobacion_mvp: {
    label: "Aprobación del MVP",
    kind: "aprobacion",
    what: "el MVP",
    approve: "Apruebo el MVP",
    about: "Probá el sitio y el panel como si ya estuvieran en uso. Anotá lo que no funcione como esperabas.",
  },
  review: {
    label: "Review final",
    kind: "trabajo",
    about: "Reviso todo en teléfono y computadora, velocidad, buscadores y los últimos detalles.",
  },
  deploy: {
    label: "Puesta a punto y deploy",
    kind: "trabajo",
    about: "Conecto tu dominio y el sitio queda publicado.",
  },
};

// Dias que tengo para rehacer algo cuando el cliente pide cambios en una
// aprobacion. Despues el cliente vuelve a tener su plazo completo.
export const DIAS_CAMBIOS = 2;

const LISTA_BASE = [
  { key: "logo", label: "Logo", hint: "En la mejor calidad que tengas: SVG, AI o PNG grande." },
  { key: "textos", label: "Textos", hint: "Quiénes son, qué ofrecen, cómo trabajan. Un Word o PDF alcanza." },
  { key: "fotos", label: "Fotos", hint: "Originales, sin comprimir ni mandar por WhatsApp." },
  { key: "contacto", label: "Datos de contacto", hint: "WhatsApp, mail, dirección, horarios y redes." },
  { key: "dominio", label: "Dominio", hint: "El dominio que querés, o los accesos si ya tenés uno." },
];

export const PAQUETES = {
  landing: {
    label: "Landing",
    stages: [
      ["presupuesto", 3],
      ["maquetado", 4],
      ["aprobacion_diseno", 3],
      ["review", 2],
      ["deploy", 1],
    ],
    checklist: LISTA_BASE,
  },
  landing_backend: {
    label: "Landing con backend",
    stages: [
      ["presupuesto", 3],
      ["maquetado", 5],
      ["aprobacion_diseno", 3],
      ["backend", 5],
      ["mvp", 4],
      ["aprobacion_mvp", 3],
      ["review", 2],
      ["deploy", 1],
    ],
    checklist: [
      ...LISTA_BASE,
      { key: "productos", label: "Productos o servicios", hint: "Una planilla con nombre, descripción y precio. Las fotos de cada uno, aparte." },
    ],
  },
  comercio: {
    label: "Comercio grande",
    stages: [
      ["presupuesto", 3],
      ["maquetado", 7],
      ["aprobacion_diseno", 3],
      ["backend", 10],
      ["mvp", 8],
      ["aprobacion_mvp", 5],
      ["review", 3],
      ["deploy", 2],
    ],
    checklist: [
      ...LISTA_BASE,
      { key: "productos", label: "Catálogo", hint: "Planilla con productos, variantes, precios y stock." },
      { key: "pagos", label: "Medios de pago y envíos", hint: "Qué cobros y envíos usás, y quién tiene las cuentas." },
      { key: "usuarios", label: "Usuarios del panel", hint: "Quiénes van a entrar al panel y qué puede hacer cada uno." },
    ],
  },
};

// Material que no entra en la lista (o que subo yo: el presupuesto, entregas).
export const ITEM_OTRO = { key: "otro", label: "Otros archivos", hint: "" };

export const checklistOf = (pkg) => [...(PAQUETES[pkg]?.checklist || LISTA_BASE), ITEM_OTRO];

// De quien es el turno en la etapa actual.
export function turno(stage) {
  if (!stage) return null;
  const kind = STAGES[stage.key]?.kind;
  if (stage.status === "en_pausa") return "cliente";
  if (kind === "aprobacion") return stage.status === "cambios" ? "yo" : "cliente";
  return "yo";
}
