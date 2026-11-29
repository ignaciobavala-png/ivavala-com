// Registro de documentos. Para sumar uno: crear editorial/docs/NNN-slug.mjs,
// importarlo aca y agregarlo a la lista. El orden de la lista no importa:
// el archivo se ordena por numero.
import { validate } from "./model.mjs";
import especimen from "./docs/000-especimen.mjs";
import doc001 from "./docs/001-del-html-a-la-soberania.mjs";

export const DOCUMENTS = validate([especimen, doc001]).sort((a, b) => b.number - a.number);
