// Respuestas ocultas por defecto, sin tocar el Markdown:
//  - Casos prácticos: el bloque «Solución.» y su rúbrica pasan a un <details> cerrado.
//  - Autoevaluación: la sección «Claves y explicaciones» se reparte bajo cada pregunta.
//  - Tarjetas: la columna «Respuesta» de cada tabla «Pregunta | Respuesta» se oculta.
// Se usa <details> nativo: funciona sin JavaScript y es accesible.

const el = (tagName, className = [], children = [], extra = {}) => ({
  type: 'element',
  tagName,
  properties: { ...(className.length ? { className } : {}), ...extra },
  children,
});
const text = (value) => ({ type: 'text', value });
const esEl = (n, tag) => n?.type === 'element' && (!tag || n.tagName === tag);
const esBlanco = (n) => n?.type === 'text' && !n.value.trim();
const esTitulo = (n) => esEl(n) && /^h[1-6]$/.test(n.tagName);

const textoDe = (n) =>
  n.type === 'text' ? n.value : (n.children ?? []).map(textoDe).join('');
const normal = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

const answer = (className, summary, children) =>
  el('details', ['solution', ...className], [
    el('summary', [], [text(summary)]),
    el('div', ['solution-body'], children),
  ]);

// Etiqueta de un párrafo que empieza por negrita: «**Solución.** ...» → «solucion.».
function etiqueta(n) {
  if (!esEl(n, 'p')) return null;
  const primero = n.children.find((c) => !esBlanco(c));
  return esEl(primero, 'strong') ? normal(textoDe(primero)) : null;
}

function buscarStrong(n) {
  if (esEl(n, 'strong')) return n;
  for (const c of n.children ?? []) {
    const r = buscarStrong(c);
    if (r) return r;
  }
  return null;
}

const CIERRAN = ['comentario', 'enunciado', 'se pide', 'nivel'];

function casos(root) {
  const salida = [];
  let sol = null;
  let cuerpo = null;
  for (const n of root.children) {
    const et = etiqueta(n);
    if (et?.startsWith('solucion')) {
      cuerpo = [n];
      sol = answer(['lb', 'lb-solucion'], 'Ver la solución y la rúbrica', cuerpo);
      salida.push(sol);
      continue;
    }
    if (sol) {
      const cierra = esTitulo(n) || esEl(n, 'hr') || (et && CIERRAN.some((c) => et.startsWith(c)));
      if (cierra) sol = null;
      else {
        if (!esBlanco(n)) cuerpo.push(n);
        continue;
      }
    }
    salida.push(n);
  }
  root.children = salida;
}

// Las claves vienen en varios formatos según el fichero:
//  1. lista numerada «1. **c)** texto»
//  2. párrafos «**1. C.** texto»
//  3. párrafos «**1.** c. texto»
function leerClaves(seccion, ruta) {
  const claves = new Map();
  const ol = seccion.find((n) => esEl(n, 'ol'));
  if (ol) {
    const inicio = Number(ol.properties?.start ?? 1);
    ol.children.filter((c) => esEl(c, 'li')).forEach((li, i) => {
      const fuerte = buscarStrong(li);
      const m = fuerte && /^([a-d])\)/i.exec(textoDe(fuerte).trim());
      if (!m) throw new Error(`${ruta}: la clave ${inicio + i} no empieza por «a)» en negrita`);
      claves.set(inicio + i, { letra: m[1].toLowerCase(), children: li.children });
    });
    return claves;
  }
  for (const p of seccion.filter((n) => esEl(n, 'p'))) {
    const kids = p.children.filter((c, i) => !(i === 0 && esBlanco(c)));
    const s = kids[0];
    if (!esEl(s, 'strong')) continue;
    const t = textoDe(s).trim();
    let m = /^(\d+)\.\s*([a-d])\.?$/i.exec(t);
    let resto = kids.slice(1);
    if (!m) {
      const m2 = /^(\d+)\.$/.exec(t);
      const sig = resto[0];
      const l = m2 && sig?.type === 'text' && /^\s*([a-d])\.\s*/i.exec(sig.value);
      if (!l) continue;
      m = [null, m2[1], l[1]];
      resto = [{ ...sig, value: sig.value.slice(l[0].length) }, ...resto.slice(1)];
    }
    const letra = m[2].toLowerCase();
    const n = Number(m[1]);
    claves.set(n, { letra, children: [el('strong', [], [text(`${letra})`)]), text(' '), ...resto.map((c, i) => (i === 0 && c.type === 'text' ? { ...c, value: c.value.replace(/^\s+/, '') } : c))] });
  }
  if (!claves.size) throw new Error(`${ruta}: no se reconoce el formato de las claves`);
  return claves;
}

function autoevaluacion(root, ruta) {
  const kids = root.children;
  const h = kids.findIndex((n) => esEl(n, 'h2') && normal(textoDe(n)).startsWith('claves y explicaciones'));
  if (h < 0) return;
  let fin = kids.findIndex((n, i) => i > h && (esEl(n, 'h2') || esEl(n, 'hr')));
  if (fin < 0) fin = kids.length;
  const claves = leerClaves(kids.slice(h + 1, fin), ruta);
  root.children = [...kids.slice(0, h), ...kids.slice(fin)];

  const nodos = root.children;
  const preguntas = [];
  nodos.forEach((n, i) => {
    if (!esEl(n, 'p')) return;
    const s = n.children.find((c) => !esBlanco(c));
    const m = esEl(s, 'strong') && /^(\d+)\.$/.exec(textoDe(s).trim());
    if (m) preguntas.push({ i, n: Number(m[1]), p: n });
  });
  if (preguntas.length !== claves.size) {
    throw new Error(`${ruta}: ${preguntas.length} preguntas y ${claves.size} claves`);
  }
  const insertar = [];
  preguntas.forEach(({ i, n, p }, k) => {
    const limite = preguntas[k + 1]?.i ?? nodos.length;
    let ul = -1;
    for (let j = i + 1; j < limite; j++) {
      if (esTitulo(nodos[j])) break;
      if (esEl(nodos[j], 'ul')) { ul = j; break; }
    }
    if (ul < 0) throw new Error(`${ruta}: la pregunta ${n} no tiene opciones`);
    const clave = claves.get(n)?.children;
    if (!clave) throw new Error(`${ruta}: falta la clave de la pregunta ${n}`);
    p.properties = { ...p.properties, className: ['quiz-q'], id: `p${n}` };
    nodos[ul].properties = { ...nodos[ul].properties, className: ['quiz-opts'] };
    const det = answer(['quiz-answer'], 'Ver la respuesta y su explicación', clave);
    det.properties.dataCorrect = claves.get(n).letra;
    insertar.push([ul, det]);
  });
  insertar.reverse().forEach(([ul, det]) => nodos.splice(ul + 1, 0, det));
}

function tarjetas(root) {
  for (const t of root.children) {
    if (!esEl(t, 'table')) continue;
    const th = [];
    (function rec(n) {
      if (esEl(n, 'th')) th.push(normal(textoDe(n)));
      (n.children ?? []).forEach(rec);
    })(t);
    if (th[0] !== 'pregunta' || th[1] !== 'respuesta') continue;
    t.properties = { ...t.properties, className: ['flashcards'] };
    (function rec(n) {
      if (esEl(n, 'tr')) {
        const celdas = n.children.filter((c) => esEl(c, 'td'));
        if (celdas[1]) celdas[1].children = [answer(['card-answer'], 'Ver respuesta', celdas[1].children)];
      }
      (n.children ?? []).forEach(rec);
    })(t);
  }
}

export default function rehypeRespuestas() {
  return (tree, file) => {
    const ruta = file?.path ?? 'documento';
    casos(tree);
    autoevaluacion(tree, ruta);
    tarjetas(tree);
  };
}
