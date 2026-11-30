# IVAVALA DOCUMENTS

Archivo editorial en `/documents/`. Lo renderiza el Worker desde estos módulos;
no hay build, base de datos ni panel. Esta carpeta está en `.assetsignore`: no se
sirve como archivo estático.

| Archivo | Qué hace |
|---|---|
| `model.mjs` | Forma de un documento, categorías, tipos de bloque y validación |
| `index.mjs` | Registro: acá se importa cada documento |
| `render.mjs` | Plantillas: archivo, documento, bloques, 404 y feed Atom |
| `handler.mjs` | Rutas, redirecciones y entradas del sitemap |
| `docs/` | Un `.mjs` por documento |
| `../documents.css` | Estilos (al tocarlo, subir el `?v=` en `render.mjs`) |

## Publicar un documento

1. Crear `docs/NNN-slug.mjs` copiando la forma de `docs/001-del-html-a-la-soberania.mjs` (la
   lista completa de campos está comentada en `model.mjs`). Arrancar con
   `status: "draft"`.
2. Importarlo en `index.mjs` y sumarlo a la lista.
3. `pnpm dev` y abrir `http://localhost:8787/documents/`. Los borradores se ven
   solo en local; `?vista=publica` muestra el archivo como en producción.
4. Pasar a `status: "published"` y `pnpm deploy`. Entra solo al archivo, al
   sitemap, al feed y al JSON-LD. Con el primer publicado, `/documents/` deja de
   ser `noindex` y entra al sitemap.

Si algo está mal armado (categoría inexistente, figura sin `alt` o sin medidas,
número repetido) el Worker no arranca: falla en local, no en producción.

## Formato visual (desde el 30/11/2026)

Documents no es un archivo académico: cada documento se recorre como una muestra
y termina llevando a contratar. Las piezas:

- **Tapa en el archivo**: `poster: { hook, art }`. `hook` es la pregunta que
  engancha (va grande en la tapa y arriba del título); `art` es una ilustración
  en CSS (`"layers"` por ahora, ver `POSTERS` en `model.mjs`). Sin `poster`, la
  tapa muestra el número.
- **Capítulos**: un `h2` con `year` muestra el año grande arriba; con `era`
  (`html`, `css`, `js`, `tools`) el título toma el aspecto de esa capa.
- **`layers`**: demo en vivo de una página con solo HTML, + CSS y + JavaScript.
- **`lifespan`**: barras con los años de vida de cada tecnología; sin `end`, sigue viva.
- **`cta`**: cierre en azul con botón a WhatsApp (mide `whatsapp_click:documents`
  y la conversión de Ads) y uno secundario (`cta:documents`).
- Las llamadas a referencia abren la fuente en el lugar, sin saltar al pie.

Lo que se mueve está atado a la lectura (barra de progreso, barras que crecen al
entrar, el demo). Nada ambiental: ver la decisión de no usar gotas ni humedad.

## Imágenes y video

- Imágenes en `/img/documents/<NNN>/`, en WebP y con `width`/`height` reales.
  Para varias resoluciones: `srcset` y `sizes` en el bloque.
- Imagen para compartir: `ogImage` de 1200×630. Si falta, se usa `cover` y si no
  hay, `/og.png`.
- **Video: nunca en el repo.** Subirlo a R2 (o usar YouTube/Vimeo con el bloque
  `embed`) y referenciar por URL. El bloque `video` usa `preload="none"` y un
  `poster`, así no descarga nada hasta que se le da play.

## Estudios especulativos

Para trabajos sobre marcas que no son clientes: `category: "speculative-design"`
e `independent: { subject: "Marca" }`. Eso agrega el aviso de "estudio conceptual
independiente, no encargado ni avalado por la marca" en el documento y la marca
"Independiente" en el archivo.

## Casos de clientes

`project: { name, url }` pone el link al proyecto real en el encabezado;
`relatedProjects` los lista al final.

## Versión leída (audio)

La sección es **solo texto**. El reproductor con texto sincronizado existió
hasta el 29/11/2026: se sacó del sitio y con él se fueron `audio.mjs`, el
diccionario fonético de Piper (`narration.mjs`), los `data-say` del HTML, los
estilos `.dc-listen*` y el feed `/documents/podcast.xml`. Todo eso está en el
historial de git si alguna vez se quiere volver.

Lo que queda es el guion: `node editorial/script-tts.mjs 001` imprime el texto
listo para pegar en cualquier TTS (ElevenLabs, edge-tts, etc.), literal y con un
bloque por párrafo. `--check` compara el guion que se va a pegar contra el
documento y dice en qué palabra se desvió; `--siglas` expande las siglas a mano
para un motor que no las lea.
