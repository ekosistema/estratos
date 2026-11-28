#!/usr/bin/env node
// Comprobador de calidad del contenido de la guía «desarrollo-web».
// Sin dependencias; Node 18 o superior.
//
//   node scripts/check-content.mjs            comprueba todo
//   node scripts/check-content.mjs --verbose  lista también los avisos
//
// Sale con código 1 si hay errores. Los avisos no rompen la comprobación, salvo con --strict,
// que convierte la deuda de revisión (longitudes, marcadores, estado, términos) en errores.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VERBOSE = process.argv.includes('--verbose');
const STRICT = process.argv.includes('--strict');

const SKIP_DIRS = new Set(['.git', 'node_modules', '_build', 'scripts', '.github', 'site']);
const SKIP_FILES = new Set([
  'ROADMAP.md',
  'REVISION.md',
  'CLAUDE.md',
  'CONTRIBUTING.md',
  'CODE_OF_CONDUCT.md',
  'SECURITY.md',
  'SUPPORT.md',
]);

const REQUIRED = ['title', 'description', 'section', 'kind', 'order'];
const KIND_EXTRA = {
  audioapuntes: ['duration', 'parte'],
  laboratorio: ['ejecutado'],
  tecnico: ['revision'],
};
const SECTIONS = new Set(['cliente', 'servidor', 'implantacion', 'indice', 'empleabilidad', 'audio']);
const KINDS = new Set([
  'portada', 'conceptual', 'tecnico', 'casos', 'autoevaluacion', 'tarjetas',
  'laboratorio', 'audioapuntes', 'bloque', 'guia', 'referencia', 'plantilla',
]);

// Términos que no deben aparecer en el contenido publicado.
const FORBIDDEN = [
  { re: /\bUF\d{4}\b/, why: 'código de unidad formativa' },
  { re: /\bMF\d{4}_\d\b/, why: 'código de módulo formativo' },
  { re: /\bMP0\d{3}\b/, why: 'código de módulo de prácticas' },
  { re: /\bIFCD?\d{4}\b/, why: 'código del certificado' },
  { re: /\btemario\b/i, why: 'usa «programa de referencia»' },
  { re: /\bexamen(es)?\b/i, why: 'lenguaje de prueba; usa «autoevaluación»' },
  { re: /centro de formaci[oó]n/i, why: 'referencia al centro' },
  { re: /Obsidian|Gitea|b[oó]veda/i, why: 'referencia al entorno de edición o al repositorio' },
  { re: /\bTODO\b|\[\.\.\.\]|pendiente de redactar/, why: 'marcador de posición' },
];

// Una pregunta de autoevaluación es de razonamiento si pide justificar, decidir o diagnosticar,
// y no recordar un dato ni predecir una salida. Criterio mecánico sobre el enunciado.
const RAZONAMIENTO = new RegExp([
  'por qué', 'cuándo', 'para qué', 'qué problema', 'qué falla', 'qué falta', 'qué síntoma', 'qué riesgo',
  'qué conviene', 'cuál conviene', 'qué decisión', 'qué opinión', 'qué conclusión', 'qué diseño',
  'qué estrategia', 'qué medida', 'qué mejora', 'qué haces', 'qué usarías', 'qué elemento usarías',
  'dónde (debe|deben|conviene|guardarías|se valida|vive|se corrige)',
  'cuál es (la forma|el argumento|una buena decisión|el motivo|la causa|la razón|el error|el coste|el riesgo|la mejor|una desnormalización|el mínimo|el primer|la corrección)',
  'qué debe(s|ría)?\\b', 'qué configuración', 'qué cambio', 'qué directiva', 'qué ventaja', 'qué principio',
  'cómo (se )?(arregla|corrige|evita|pruebas|se obtiene)', 'qué opción', 'qué defecto', 'qué herramienta',
  'qué hallazgo', 'qué atributo', 'qué combinación', 'qué cabecera impide', 'qué registro', 'qué prueba',
  'qué mecanismo', 'qué práctica', 'qué documento', 'cuál debe', 'primer paso', 'qué hace falta',
  'qué añadirías', 'qué tipo de', 'qué ocurre si', 'qué pasaría', 'qué relación de diseño', 'qué diseño es',
  'es una mala', 'elección', 'mejor opción', 'más adecuad', 'más clar', 'limita más', 'mejora más',
  'incumple', 'qué anomalía', 'qué sesgo', 'qué usas', 'qué combinador', 'qué kind',
].join('|'), 'i');

const errors = [];
const warnings = [];
const err = (f, line, msg) => errors.push(`${f}${line ? ':' + line : ''}  ${msg}`);
const warn = (f, line, msg) => warnings.push(`${f}${line ? ':' + line : ''}  ${msg}`);
// Deuda de revisión: aviso en modo normal, error con --strict.
const debt = (f, line, msg) => (STRICT ? err : warn)(f, line, msg);

// Líneas esperadas por tipo de pieza (plantillas de producción). Un técnico partido se mide por parte.
const LINE_RANGES = {
  portada: [60, 80], conceptual: [150, 190], tecnico: [400, 800], casos: [330, 650],
  autoevaluacion: [300, 480], tarjetas: [100, 140], laboratorio: [250, 400],
};
const ESTADOS = new Set(['borrador', 'revisado', 'publicado']);
// Términos que hay que triar: en prosa suelen tener equivalente asentado.
const TERMINOS_A_TRIAR = /\b(clicks?|links?|scroll|performance|frameworks?|feedback|meeting|deadline|stakeholders?|disclaimer)\b/i;

// ---------------------------------------------------------------- recuento

const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.md') && !SKIP_FILES.has(entry.name)) {
      // La portada del proyecto es la única que no lleva frontmatter ni se valida.
      if (full !== path.join(ROOT, 'README.md')) files.push(full);
    }
  }
})(ROOT);

const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');

// ------------------------------------------------------------ frontmatter

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return null;
  const data = {};
  let ultima = null;
  for (const raw of m[1].split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('- ') && ultima) {
      data[ultima] = data[ultima] ? `${data[ultima]}, ${line.slice(2).trim()}` : line.slice(2).trim();
      continue;
    }
    const i = line.indexOf(':');
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    let value = line.slice(i + 1).trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    data[key] = value;
    ultima = key;
  }
  return { data, body: text.slice(m[0].length), bodyStartLine: m[0].split(/\r?\n/).length - 1 };
}

const docs = [];
const titulos = new Map();

for (const file of files) {
  const r = rel(file);
  const text = fs.readFileSync(file, 'utf8');
  const fm = parseFrontmatter(text);
  if (!fm) {
    err(r, 1, 'sin frontmatter');
    continue;
  }
  const { data, body, bodyStartLine } = fm;
  docs.push({ file, r, data, body });

  for (const key of REQUIRED) {
    if (!data[key]) err(r, 1, `frontmatter sin "${key}"`);
  }
  for (const key of KIND_EXTRA[data.kind] || []) {
    if (!data[key]) err(r, 1, `frontmatter sin "${key}" (obligatorio en kind=${data.kind})`);
  }
  if (data.kind && !KINDS.has(data.kind)) err(r, 1, `kind desconocido: ${data.kind}`);
  if (data.section && !SECTIONS.has(data.section)) err(r, 1, `section desconocida: ${data.section}`);
  if (data.order && !/^\d+$/.test(data.order)) err(r, 1, `order no numérico: ${data.order}`);
  if (data.description) {
    const len = data.description.length;
    if (len < 140 || len > 200) warn(r, 1, `description de ${len} caracteres (se piden de 140 a 200)`);
    if (!/[.!?]$/.test(data.description)) warn(r, 1, 'description sin punto final: ¿está cortada?');
  }
  if (data.tags && /desarrollo-web/.test(data.tags)) err(r, 1, 'tag genérico "desarrollo-web"');

  if (data.estado && !ESTADOS.has(data.estado)) err(r, 1, `estado desconocido: ${data.estado}`);
  if (data.estado === 'borrador') debt(r, 1, 'estado borrador: pendiente de revisión');
  if (data.kind === 'laboratorio' && data.ejecutado && data.ejecutado !== 'si') {
    debt(r, 1, `laboratorio con ejecutado: ${data.ejecutado}`);
  }
  if (data.title) {
    if (titulos.has(data.title)) err(r, 1, `título repetido (también en ${titulos.get(data.title)})`);
    else titulos.set(data.title, r);
  }
  {
    const total = text.split(/\r?\n/).length;
    const rango = LINE_RANGES[data.kind];
    if (rango && (total < rango[0] || total > rango[1])) {
      debt(r, 0, `${total} líneas fuera del rango ${rango[0]} a ${rango[1]} de ${data.kind}`);
    }
    const marcas = [...text.matchAll(/\[(comprobar|no verificado|orientativo)[^\]]*\]/g)].length;
    if (marcas) debt(r, 0, `${marcas} marcador(es) [comprobar], [no verificado] u [orientativo]`);
  }

  // Coherencia carpeta, unit y prefijo.
  const parts = r.split('/');
  if (parts.length === 3 && data.unit) {
    const unitFolder = parts[1];
    const norm = (s) => s.replace(/^\d+_/, '').replace(/_/g, '').toLowerCase();
    if (!norm(unitFolder).includes(norm(data.unit))) {
      err(r, 1, `unit "${data.unit}" no coincide con la carpeta "${unitFolder}"`);
    }
    const prefix = parts[2].split('_')[0];
    const expectedPrefix = data.unit.charAt(0).toUpperCase() + data.unit.slice(1);
    if (parts[2] !== 'README.md' && prefix !== expectedPrefix) {
      err(r, 1, `el prefijo "${prefix}" no coincide con unit "${data.unit}"`);
    }
  }

  const isAudio = data.kind === 'audioapuntes';
  const lines = text.split(/\r?\n/);
  let inFence = false;

  lines.forEach((line, i) => {
    const n = i + 1;
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      return;
    }
    if (n <= bodyStartLine) return;

    if (!inFence) {
      // El código en línea no cuenta para los marcadores de posición: `[...]` es JSON válido.
      const sinCodigo = line.replace(/`[^`]*`/g, '');
      for (const t of FORBIDDEN) {
        const objetivo = t.why === 'marcador de posición' ? sinCodigo : line;
        if (t.re.test(objetivo)) err(r, n, `${t.why}: ${line.trim().slice(0, 70)}`);
      }
      if (/[—–]/.test(line)) err(r, n, 'guion largo o medio');
      if (!isAudio) {
        const m = sinCodigo.replace(/\]\([^)]*\)/g, ']').match(TERMINOS_A_TRIAR);
        if (m) debt(r, n, `término a triar «${m[0]}»: ${line.trim().slice(0, 60)}`);
      }
    }

    if (isAudio && line.trim()) {
      if (/[0-9]/.test(line)) err(r, n, 'audioapunte con dígitos');
      if (/[%&/#|*_\[\]<>]/.test(line)) err(r, n, 'audioapunte con símbolos o Markdown');
    }

    if (!inFence) {
      for (const m of line.matchAll(/\]\(([^)\s]+)\)/g)) {
        const href = m[1];
        if (/^[a-z]+:/i.test(href) || href.startsWith('#')) continue;
        const [target] = href.split('#');
        const dest = path.resolve(path.dirname(file), target);
        if (!fs.existsSync(dest)) err(r, n, `enlace roto: ${href}`);
        else if (fs.statSync(dest).isDirectory()) err(r, n, `enlace a carpeta: ${href}`);
      }
    }
  });

  // Tablas: el número de celdas de cada fila debe coincidir con la cabecera.
  {
    let esperado = null;
    let enBloque = false;
    lines.forEach((line, i) => {
      if (/^\s*(```|~~~)/.test(line)) { enBloque = !enBloque; esperado = null; return; }
      if (enBloque) return;
      const esFila = /^\s*\|/.test(line);
      const celdas = esFila ? line.trim().replace(/\\\|/g, '¦').replace(/^\||\|$/g, '').split('|').length : 0;
      if (esFila && esperado === null) {
        esperado = celdas;
      } else if (esFila && esperado !== null) {
        if (celdas !== esperado) err(r, i + 1, `tabla con ${celdas} celdas donde la cabecera tiene ${esperado}`);
      } else if (!esFila && esperado !== null) {
        esperado = null;
      }
    });
  }

  // Línea de navegación al final (salvo audioapuntes).
  if (!isAudio) {
    const tail = body.trimEnd().split(/\r?\n/).slice(-1)[0] || '';
    if (!/\[.*\]\(.*README\.md\)/.test(tail)) err(r, 0, 'falta la línea de navegación final');
  }

  // Reparto de las respuestas correctas entre a, b, c y d.
  if (data.kind === 'autoevaluacion') {
    const claves = body.split(/^##\s+Claves/m)[1] || '';
    const cuenta = { a: 0, b: 0, c: 0, d: 0 };
    for (const m of claves.matchAll(/\*\*(?:\d+\.\s*)?([abcd])[.)]\*\*/g)) cuenta[m[1]]++;
    const total = Object.values(cuenta).reduce((x, y) => x + y, 0);
    if (total) {
      for (const [letra, n] of Object.entries(cuenta)) {
        const pct = (n / total) * 100;
        if (pct > 40 || pct < 10) {
          debt(r, 0, `respuesta ${letra} en el ${Math.round(pct)} % de las claves ${JSON.stringify(cuenta)}`);
        }
      }
    }
  }

  // Proporción de preguntas de razonamiento (por qué, cuándo, decidir o diagnosticar), al menos el 40 %.
  if (data.kind === 'autoevaluacion') {
    const enunciado = body.split(/^##\s+Claves/m)[0];
    const preguntas = [...enunciado.matchAll(/^\*\*\d+\.\*\*\s*([\s\S]*?)(?=\n- [aA]\))/gm)].map((m) => m[1]);
    const razona = preguntas.filter((p) => RAZONAMIENTO.test(p)).length;
    if (preguntas.length && (razona / preguntas.length) * 100 < 40) {
      err(r, 0, `solo ${razona} de ${preguntas.length} preguntas piden justificar, decidir o diagnosticar (mínimo 40 %)`);
    }
  }
  if (data.kind === 'tarjetas') {
    const filas = [...body.matchAll(/^\|\s*(¿[^|]+)\|/gm)].map((m) => m[1]);
    const porque = filas.filter((p) => /por qué|cuándo|para qué/i.test(p)).length;
    if (filas.length && (porque / filas.length) * 100 < 40) {
      err(r, 0, `solo ${porque} de ${filas.length} tarjetas son de «por qué» o «cuándo» (mínimo 40 %)`);
    }
  }

  // Rúbricas que suman diez. El párrafo puede ir partido en varias líneas.
  if (data.kind === 'casos') {
    const bloques = body.split(/\*\*Rúbrica \(10 puntos\)\.\*\*/).slice(1);
    for (const bloque of bloques) {
      // La rúbrica llega hasta el comentario, la siguiente sección o el separador (puede ser una lista).
      const parrafo = bloque.split(/\n\*\*Comentario|\n---|\n## /)[0].replace(/`/g, '');
      const nums = [...parrafo.matchAll(/(\d+(?:,\d+)?)\s*puntos?/g)]
        .map((x) => Number(x[1].replace(',', '.')));
      if (nums.length) {
        const total = nums.reduce((a, b) => a + b, 0);
        if (Math.abs(total - 10) > 0.01) err(r, 0, `rúbrica que suma ${total} puntos: ${parrafo.slice(0, 70)}`);
      }
    }
    // Los apartados de la rúbrica deben corresponder uno a uno con los puntos de «Se pide».
    for (const caso of body.split(/^## Caso /m).slice(1)) {
      const pide = (caso.match(/\*\*Se pide\.\*\*([\s\S]*?)\*\*Solución/) || [])[1] ?? '';
      const rubrica = (caso.match(/\*\*Rúbrica \(10 puntos\)\.\*\*([\s\S]*?)(\n\*\*Comentario|\n---|$)/) || [])[1] ?? '';
      const nPide = (pide.match(/^\s*\d+\.\s/gm) || []).length;
      const nApartados = (rubrica.match(/Apartado \d+/g) || []).length;
      if (nPide > 0 && nApartados > 0 && nPide !== nApartados) {
        debt(r, 0, `«Se pide» tiene ${nPide} puntos y la rúbrica ${nApartados} apartados: ${caso.split('\n')[0].slice(0, 50)}`);
      }
    }
  }

  // Recuentos declarados en la portada frente al contenido real.
  if (data.kind === 'portada' && data.unit) {
    const dir = path.dirname(file);
    const read = (suffix) => {
      const p = fs.readdirSync(dir).find((f) => f.endsWith(suffix));
      return p ? fs.readFileSync(path.join(dir, p), 'utf8') : null;
    };
    const casos = read('_Casos.md');
    if (casos) {
      const declared = body.match(/(\d+)\s+casos/i);
      const real = [...casos.matchAll(/^##\s+Caso\s+\d+/gm)].length;
      if (declared && Number(declared[1]) !== real) {
        err(r, 0, `la portada dice ${declared[1]} casos y hay ${real}`);
      }
    }
    const test = read('_Autoevaluacion.md');
    if (test) {
      const declared = body.match(/(\d+)\s+preguntas/i);
      // Las claves repiten la numeración: solo cuentan las preguntas, antes del bloque de claves.
      const enunciado = test.split(/^##\s+Claves/m)[0];
      const real = [...enunciado.matchAll(/^\*\*\d+\.\*\*/gm)].length;
      if (declared && Number(declared[1]) !== real) {
        err(r, 0, `la portada dice ${declared[1]} preguntas y hay ${real}`);
      }
    }
    const tarjetas = read('_Tarjetas.md');
    if (tarjetas) {
      const declared = body.match(/(\d+)\s+tarjetas/i);
      const real = [...tarjetas.matchAll(/^\|\s*[^|]+\|\s*[^|]+\|\s*$/gm)].length;
      const rows = real - [...tarjetas.matchAll(/^\|\s*(Pregunta|-+)\s*\|/gm)].length;
      if (declared && Math.abs(Number(declared[1]) - rows) > 2) {
        warn(r, 0, `la portada dice ${declared[1]} tarjetas y hay unas ${rows}`);
      }
    }
    const lab = read('_Laboratorio.md');
    if (lab) {
      const declared = body.match(/(\d+)\s+prácticas/i);
      const real = [...lab.matchAll(/^##\s+Práctica\s+\d+/gm)].length;
      if (declared && Number(declared[1]) !== real) {
        err(r, 0, `la portada dice ${declared[1]} prácticas y hay ${real}`);
      }
    }

    // Matriz pedagógica: cada objetivo de la portada tiene práctica, caso y preguntas que existen.
    const objetivos = ((body.split(/^##\s+Qué te llevas de aquí/m)[1] || '').split(/^## /m)[0].match(/^- /gm) || []).length;
    const seccion = (body.split(/^##\s+Cómo se comprueba cada objetivo/m)[1] || '').split(/^## /m)[0];
    const filas = seccion.split('\n').filter((l) => /^\|/.test(l)).slice(2)
      .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
    if (!filas.length) {
      err(r, 0, 'falta la tabla «Cómo se comprueba cada objetivo»');
    } else {
      if (filas.length !== objetivos) err(r, 0, `la matriz tiene ${filas.length} filas y hay ${objetivos} objetivos`);
      const nCasos = casos ? [...casos.matchAll(/^##\s+Caso\s+\d+/gm)].length : 0;
      const nPracticas = lab ? [...lab.matchAll(/^##\s+Práctica\s+\d+/gm)].length : 0;
      const nPreguntas = test ? [...test.split(/^##\s+Claves/m)[0].matchAll(/^\*\*\d+\.\*\*/gm)].length : 0;
      const numeros = (celda) => [...celda.matchAll(/(\d+)\s+a\s+(\d+)|\d+/g)].flatMap((m) => {
        if (m[2]) return Array.from({ length: Number(m[2]) - Number(m[1]) + 1 }, (_, i) => Number(m[1]) + i);
        return [Number(m[0])];
      });
      for (const [obj, prac, caso, preg] of filas) {
        const fila = obj.slice(0, 40);
        if (!obj || !prac || !caso || !preg) { err(r, 0, `matriz con huecos en «${fila}»`); continue; }
        const entrega = /^Entrega/i.test(prac);
        const nums = numeros(prac.replace(/ del proyecto/, ''));
        if (!nums.length || nums.some((n) => n < 1 || n > (entrega ? 7 : nPracticas))) {
          err(r, 0, `matriz: práctica que no existe en «${fila}»: ${prac}`);
        }
        if (!numeros(caso).length || numeros(caso).some((n) => n < 1 || n > nCasos)) {
          err(r, 0, `matriz: caso que no existe en «${fila}»: ${caso}`);
        }
        if (!numeros(preg).length || numeros(preg).some((n) => n < 1 || n > nPreguntas)) {
          err(r, 0, `matriz: pregunta que no existe en «${fila}»: ${preg}`);
        }
      }
    }
  }
}

// ------------------------------------------- publicación: anclas y encabezados (R7)

// Ancla al estilo GitHub: minúsculas, sin signos, espacios a guiones, tildes y eñes se conservan.
const slug = (t) =>
  t.toLowerCase().replace(/`/g, '').replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');

function encabezados(body) {
  const res = [];
  let fence = false;
  body.split(/\r?\n/).forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) { fence = !fence; return; }
    if (fence) return;
    const m = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (m) res.push({ nivel: m[1].length, texto: m[2], line: i + 1 });
  });
  return res;
}

const anclasDe = new Map();
for (const d of docs) {
  const vistos = new Map();
  const set = new Set();
  const hs = encabezados(d.body);
  let previo = 0;
  let h1 = 0;
  for (const h of hs) {
    let s = slug(h.texto.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1'));
    const n = vistos.get(s) || 0;
    vistos.set(s, n + 1);
    if (n > 0) {
      if (d.data.kind !== 'laboratorio') warn(d.r, h.line, `ancla duplicada «${s}»: el generador la numerará y el enlace será inestable`);
      s = `${s}-${n}`;
    }
    set.add(s);
    if (h.nivel === 1) h1++;
    if (previo && h.nivel > previo + 1) err(d.r, h.line, `salto de encabezado de h${previo} a h${h.nivel}`);
    previo = h.nivel;
  }
  if (d.data.kind !== 'audioapuntes' && h1 !== 1) err(d.r, 0, `se esperaba un h1 y hay ${h1}`);
  anclasDe.set(d.file, set);
  if (!d.data.tags || !d.data.tags.length) warn(d.r, 1, 'sin tags para el índice y la búsqueda');
}

for (const d of docs) {
  let fence = false;
  d.body.split(/\r?\n/).forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) { fence = !fence; return; }
    if (fence) return;
    for (const m of line.replace(/`[^`]*`/g, '').matchAll(/\]\(([^)\s]*#[^)\s]+)\)/g)) {
      const [target, frag] = m[1].split('#');
      if (/^[a-z]+:/i.test(target)) continue;
      const dest = target ? path.resolve(path.dirname(d.file), target) : d.file;
      const anclas = anclasDe.get(dest);
      if (!anclas) continue;
      let f = frag;
      try { f = decodeURIComponent(frag); } catch { /* se deja tal cual */ }
      if (!anclas.has(f.toLowerCase())) err(d.r, i + 1, `ancla inexistente: ${m[1]}`);
    }
  });
}

// ------------------------------------------------------------- cobertura

// Toda unidad con carpeta debe tener sus siete piezas y estar referenciada.
const UNITS = [
  ['01_Cliente/01_Documentos_Web', 'Documentos'],
  ['01_Cliente/02_Componentes_Guion', 'Guion'],
  ['01_Cliente/03_Usabilidad_Accesibilidad', 'Usabilidad'],
  ['02_Servidor/04_Programacion_Servidor', 'Programacion'],
  ['02_Servidor/05_Acceso_Datos', 'Datos'],
  ['02_Servidor/06_Aplicaciones_Distribuidas', 'Distribuidas'],
  ['03_Implantacion/07_Despliegue_Operacion', 'Despliegue'],
];

for (const [dir, prefix] of UNITS) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) {
    err(dir, 0, 'falta la carpeta de la unidad');
    continue;
  }
  const expected = [
    'README.md',
    `${prefix}_Conceptual.md`,
    `${prefix}_Casos.md`,
    `${prefix}_Autoevaluacion.md`,
    `${prefix}_Tarjetas.md`,
    `${prefix}_Laboratorio.md`,
  ];
  for (const name of expected) {
    if (!fs.existsSync(path.join(abs, name))) err(`${dir}/${name}`, 0, 'falta el fichero');
  }
  const tecnicos = fs.readdirSync(abs).filter((f) => f.startsWith(`${prefix}_Tecnico`));
  if (!tecnicos.length) err(`${dir}/${prefix}_Tecnico.md`, 0, 'falta el resumen técnico');
  const audio = path.join(ROOT, '05_Audioapuntes');
  if (fs.existsSync(audio)) {
    const prefixAudio = prefix;
    const n = fs.readdirSync(audio).filter((f) => new RegExp(`_${prefixAudio}_Audioapuntes`).test(f)).length;
    if (n < 2) warn(`${dir}`, 0, `solo ${n} audioapuntes para la unidad`);
  }
}

// --------------------------------------------------------------- informe

if (VERBOSE && warnings.length) {
  console.warn(warnings.join('\n'));
  console.warn(`\n${warnings.length} aviso(s)`);
}

if (errors.length) {
  console.error(errors.slice(0, STRICT ? 5000 : 200).join('\n'));
  console.error(`\n${errors.length} problema(s) en ${files.length} documentos`);
  process.exit(1);
}

console.log(`OK: ${files.length} documentos sin problemas`);
