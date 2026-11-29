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

1. Crear `docs/001-slug.mjs` copiando la forma de `docs/000-especimen.mjs` (la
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

## Versión en audio (podcast)

> **Apagado desde el 29/11/2026.** El documento 001 se publicó sin `audio`:
> la sección quedó solo texto. El código sigue acá y se reactiva poniendo el
> campo `audio` en el documento; mientras no haya audio, el `<head>` no anuncia
> el feed de podcast y `/documents/podcast.xml` devuelve 404.

Cada documento puede tener una versión leída, generada en local con
[Piper](https://github.com/rhasspy/piper) (motor de voz libre) y la voz
argentina `es_AR-daniela-high`. Sin cuentas ni costo.

Una sola vez:

```sh
uv tool install --python 3.12 piper-tts
mkdir -p ~/.local/share/piper-voices && cd ~/.local/share/piper-voices
for f in es_AR-daniela-high.onnx es_AR-daniela-high.onnx.json; do
  curl -sLO "https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_AR/daniela/high/$f"
done
```

Por documento:

1. `node editorial/audio.mjs 001 --texto` muestra el guion hablado, ya partido
   en oraciones. Si una sigla o nombre suena mal, se agrega a `SAY` en
   `narration.mjs` (primero las correcciones de frase y después las de palabra)
   y se vuelve a generar.
2. `node editorial/audio.mjs 001` sintetiza cada oración, arma el MP3 en
   `editorial/.audio/` (fuera de git) y calcula las marcas de tiempo de cada
   bloque. Imprime la línea `audio: {…, cues: […]}` completa y el comando para
   subirlo al bucket R2 `ivavala-documents`.
3. Pegar esa línea en el documento. No editar `cues` a mano: lo usa el
   reproductor para pintar la palabra que está sonando. Si el documento no
   tiene `cues`, el audio sigue funcionando pero sin sincronización.
4. El reproductor aparece solo, y el episodio entra a
   `/documents/podcast.xml` cuando el documento se publica.

Para escucharlo en `pnpm dev`, subirlo también al R2 local:
`npx wrangler r2 object put ivavala-documents/audio/<archivo>.mp3 --file <mp3> --content-type audio/mpeg --local --persist-to /tmp/ivavala-wrangler-state`.
