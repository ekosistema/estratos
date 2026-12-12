// Mazos Anki generados en la compilación desde los mismos .md de tarjetas.
// Formato de texto con tabuladores que Anki importa tal cual (tipo de nota «Básico»).
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd(), '..');
const BLOQUES = [
  ['01_Cliente', 'Cliente'],
  ['02_Servidor', 'Servidor'],
  ['03_Implantacion', 'Implantación'],
];
const CURSO = 'Estratos';

const sinTildes = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const etiqueta = (s) => sinTildes(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function frontmatter(texto) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(texto);
  const fm = {};
  for (const l of (m?.[1] ?? '').split(/\r?\n/)) {
    const k = /^([a-z_]+):\s*(.*)$/.exec(l);
    if (k) fm[k[1]] = k[2].replace(/^"(.*)"$/, '$1');
  }
  return fm;
}

// Markdown mínimo → HTML: código, negrita y enlaces; el resto se escapa.
function html(md) {
  return esc(md.replace(/\\\|/g, '|'))
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
}

const celdas = (linea) =>
  linea.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());

// Nombre de fichero descriptivo: estratos-anki-unidad-1-documentos-web
export function ankiSlug(dirUnidad, n) {
  return `estratos-anki-unidad-${n}-${etiqueta(dirUnidad.replace(/^\d+_/, '')).replace(/_/g, '-')}`;
}
export const ANKI_TODAS = 'estratos-anki-todas-las-unidades';

function leer() {
  const unidades = [];
  for (const [dirBloque, bloque] of BLOQUES) {
    const base = path.join(ROOT, dirBloque);
    if (!fs.existsSync(base)) continue;
    for (const dirU of fs.readdirSync(base, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort()) {
      const fich = fs.readdirSync(path.join(base, dirU)).find((f) => /_Tarjetas\.md$/.test(f));
      if (!fich) continue;
      const texto = fs.readFileSync(path.join(base, dirU, fich), 'utf8');
      const fm = frontmatter(texto);
      const readme = path.join(base, dirU, 'README.md');
      const titulo = (fs.existsSync(readme) ? frontmatter(fs.readFileSync(readme, 'utf8')).title : '') || dirU.replace(/^\d+_/, '').replace(/_/g, ' ');
      const unidad = { slug: ankiSlug(dirU, fm.unit_n), bloque, titulo, n: fm.unit_n, tarjetas: [] };
      let apartado = '';
      for (const l of texto.split(/\r?\n/)) {
        const h = /^##\s+(.*)$/.exec(l);
        if (h) { apartado = h[1].trim(); continue; }
        if (!l.startsWith('|')) continue;
        const c = celdas(l);
        if (c.length < 2 || /^-+$/.test(c[0].replace(/[:\s]/g, '')) || /^pregunta$/i.test(c[0])) continue;
        unidad.tarjetas.push({ apartado, pregunta: c[0], respuesta: c[1] });
      }
      unidades.push(unidad);
    }
  }
  return unidades;
}

const CABECERA = ['#separator:tab', '#html:true', '#tags column:3', '#deck column:4', '#columns:Frente\tReverso\tEtiquetas\tMazo'];

function fichero(unidades) {
  const filas = unidades.flatMap((u) => {
    const mazo = `${CURSO}::${u.bloque}::Unidad ${u.n} ${u.titulo}`;
    return u.tarjetas.map((t) =>
      [
        html(t.pregunta),
        html(t.respuesta),
        [etiqueta(CURSO), `bloque_${etiqueta(u.bloque)}`, `unidad_${etiqueta(u.titulo)}`, `apartado_${etiqueta(t.apartado)}`].join(' '),
        mazo,
      ].join('\t'),
    );
  });
  return [...CABECERA, ...filas].join('\n') + '\n';
}

/** Mazos disponibles: uno por unidad y «todas». */
export function mazos() {
  const unidades = leer();
  return [
    ...unidades.map((u) => ({ slug: u.slug, titulo: u.titulo, n: u.n, total: u.tarjetas.length, texto: fichero([u]) })),
    { slug: ANKI_TODAS, titulo: 'Todas las unidades', n: null, total: unidades.reduce((s, u) => s + u.tarjetas.length, 0), texto: fichero(unidades) },
  ];
}
