// Rutas de IVAVALA DOCUMENTS dentro del Worker.
//   /documents           -> 301 /documents/
//   /documents/          archivo (?tipo=<categoria> filtra)
//   /documents/feed.xml  feed Atom
//   /documents/podcast.xml  feed de podcast (documentos con audio)
//   /documents/audio/NNN-slug.mp3  audio desde R2 (DOCS_BUCKET)
//   /documents/NNN-slug  documento; NNN con otro slug o con / final -> 301 a la canonica
// Los borradores existen solo con ENV=dev; en produccion son 404.
import { CATEGORIES, docPath, pad } from "./model.mjs";
import { DOCUMENTS } from "./index.mjs";
import { ORIGIN, renderDocument, renderFeed, renderIndex, renderNotFound, renderPodcast } from "./render.mjs";

// En local no se cachea nada: cada refresco tiene que mostrar lo ultimo.
let DEV = false;
const html = (body, status = 200, extra = {}) =>
  new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": status === 200 && !DEV ? "public, max-age=300" : "no-store", ...extra },
  });
// Location relativa al pedido: en local no tiene que saltar a produccion.
const redirect = (url, path) => new Response(null, { status: 301, headers: { location: new URL(path, url).toString() } });

export function isDocumentsPath(pathname) {
  return pathname === "/documents" || pathname.startsWith("/documents/");
}

// Entradas del sitemap para el archivo y cada documento publicado.
export function documentsSitemap() {
  const pub = DOCUMENTS.filter((d) => d.status === "published");
  if (!pub.length) return "";
  const last = pub.map((d) => d.updated || d.date).sort().pop();
  const entry = (loc, lastmod, extra = "") =>
    `  <url>\n    <loc>${ORIGIN}${loc}</loc>\n${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ""}${extra}  </url>\n`;
  return (
    entry("/documents/", last, "    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n") +
    pub.map((d) => entry(docPath(d), d.updated || d.date, "    <priority>0.6</priority>\n")).join("")
  );
}

// Audio de los documentos, desde R2. Con soporte de Range: sin eso no se puede
// adelantar en el reproductor y Safari en iPhone directamente no lo reproduce.
async function serveAudio(request, env, name) {
  if (!/^[0-9]{3}-[a-z0-9-]+\.mp3$/.test(name) || !env.DOCS_BUCKET) return new Response("Not found", { status: 404 });
  const ranged = request.headers.has("range");
  const obj = await env.DOCS_BUCKET.get("audio/" + name, ranged ? { range: request.headers } : {});
  if (!obj) return new Response("Not found", { status: 404 });
  const h = new Headers({ "content-type": "audio/mpeg", "accept-ranges": "bytes", "cache-control": "public, max-age=86400", etag: obj.httpEtag });
  let status = 200;
  if (ranged && obj.range) {
    const r = obj.range;
    const suffix = r.suffix !== undefined;
    const start = suffix ? obj.size - r.suffix : r.offset || 0;
    const end = suffix ? obj.size - 1 : r.length !== undefined ? start + r.length - 1 : obj.size - 1;
    h.set("content-range", `bytes ${start}-${end}/${obj.size}`);
    h.set("content-length", String(end - start + 1));
    status = 206;
  } else {
    h.set("content-length", String(obj.size));
  }
  return new Response(request.method === "HEAD" ? null : obj.body, { status, headers: h });
}

export async function handleDocuments(request, env, url) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", { status: 405, headers: { allow: "GET, HEAD" } });
  }
  const dev = env.ENV === "dev";
  DEV = dev;
  // En local, ?vista=publica muestra el archivo como en produccion (sin borradores).
  const showDrafts = dev && url.searchParams.get("vista") !== "publica";
  const docs = DOCUMENTS.filter((d) => d.status === "published" || showDrafts);
  const p = url.pathname;

  if (p === "/documents") return redirect(url, "/documents/" + url.search);
  if (p === "/documents/") {
    const tipo = url.searchParams.get("tipo");
    const filter = tipo && CATEGORIES[tipo] ? tipo : null;
    if (tipo && !filter) return redirect(url, "/documents/");
    return html(renderIndex(docs, { filter, dev: showDrafts }));
  }
  if (p === "/documents/feed.xml") {
    return new Response(renderFeed(docs.filter((d) => d.status === "published")), {
      headers: { "content-type": "application/atom+xml; charset=utf-8", "cache-control": "public, max-age=3600" },
    });
  }

  if (p.startsWith("/documents/audio/")) return serveAudio(request, env, p.slice("/documents/audio/".length));
  if (p === "/documents/podcast.xml") {
    // Sin documentos con audio no hay podcast: 404 antes que un feed vacio.
    if (!docs.some((d) => d.status === "published" && d.audio)) return new Response("Not found", { status: 404 });
    return new Response(renderPodcast(docs.filter((d) => d.status === "published" && d.audio)), {
      headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=3600" },
    });
  }

  const m = p.match(/^\/documents\/(\d{3})(?:-([a-z0-9-]*))?\/?$/);
  const doc = m && docs.find((d) => pad(d.number) === m[1]);
  if (!doc) return html(renderNotFound(), 404, { "x-robots-tag": "noindex" });
  if (p !== docPath(doc)) return redirect(url, docPath(doc));
  const res = html(renderDocument(doc, docs, { dev: showDrafts }));
  if (doc.status !== "published") res.headers.set("x-robots-tag", "noindex, nofollow");
  return res;
}
