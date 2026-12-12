// Prueba de generación: recorre dist/ y comprueba enlaces internos, anclas y metadatos.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const pages = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name === 'index.html') pages.push(p);
  }
})(DIST);

const ids = new Map();
const html = new Map();
for (const p of pages) {
  const t = fs.readFileSync(p, 'utf8');
  html.set(p, t);
  ids.set(p, new Set([...t.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
}
const problems = [];
for (const [p, t] of html) {
  const here = '/' + path.relative(DIST, path.dirname(p)).split(path.sep).join('/') + '/';
  const rel = path.relative(DIST, p);
  if (!/<meta name="description"/.test(t)) problems.push(`${rel}: sin meta description`);
  if ((t.match(/<h1[\s>]/g) || []).length !== 1) problems.push(`${rel}: no tiene exactamente un h1`);
  if (!/<link rel="canonical" href="https?:\/\/[^"]+"/.test(t)) problems.push(`${rel}: sin canonical absoluta`);
  if (!/<meta property="og:title"/.test(t) || !/<meta property="og:image"/.test(t)) problems.push(`${rel}: sin Open Graph`);
  for (const m of t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { problems.push(`${rel}: JSON-LD no válido`); }
  }
  if (!/<script type="application\/ld\+json">/.test(t)) problems.push(`${rel}: sin JSON-LD`);
  const titulo = /<title>([^<]*)<\/title>/.exec(t)?.[1] ?? '';
  if (!titulo || titulo.length > 90) problems.push(`${rel}: título vacío o demasiado largo (${titulo.length})`);
  const desc = /<meta name="description" content="([^"]*)"/.exec(t)?.[1] ?? '';
  if (desc.length < 50 || desc.length > 320) problems.push(`${rel}: descripción de ${desc.length} caracteres`);
  // Respuestas ocultas: una clave por pregunta, con su letra, y ninguna sección «Claves» visible.
  const preguntas = (t.match(/<p[^>]*class="quiz-q"/g) || []).length;
  if (preguntas) {
    const claves = (t.match(/<details[^>]*class="[^"]*quiz-answer[^"]*"[^>]*>/g) || []);
    if (claves.length !== preguntas) problems.push(`${rel}: ${preguntas} preguntas y ${claves.length} claves`);
    if (claves.some((c) => !/data-correct="[a-d]"/.test(c))) problems.push(`${rel}: clave sin data-correct`);
    if (/<h2[^>]*>Claves y explicaciones/.test(t)) problems.push(`${rel}: sección de claves visible`);
  }
  if (/<details[^>]*lb-solucion[^>]*\sopen/.test(t)) problems.push(`${rel}: solución abierta por defecto`);
  if (/href="[^"]*localhost/.test(t)) problems.push(`${rel}: enlace a localhost`);
  for (const m of t.matchAll(/<img [^>]*>/g)) if (!/\salt="/.test(m[0])) problems.push(`${rel}: imagen sin alt`);
  for (const m of t.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    const href = m[1];
    if (/^[a-z][a-z0-9+.-]*:/i.test(href)) continue;
    const [target, frag] = href.split('#');
    const route = target === '' ? here : target.startsWith('/') ? target : path.posix.normalize(here + target);
    if (/\.(txt|tsv)$/.test(target) && fs.existsSync(path.join(DIST, target))) continue;
    const file = path.join(DIST, route, 'index.html');
    if (!fs.existsSync(file)) {
      if (!/\.(md|png|jpg|svg|pdf|txt|json)$/.test(target) && !/^\/?(LICENSE|LICENSE-CODE)/.test(target)) problems.push(`${rel}: enlace roto ${href}`);
      else problems.push(`${rel}: enlace a fichero no publicado ${href}`);
      continue;
    }
    if (frag && !ids.get(file)?.has(decodeURIComponent(frag))) problems.push(`${rel}: ancla inexistente ${href}`);
  }
}
console.log(`${pages.length} páginas, ${problems.length} problema(s)`);
if (problems.length) {
  console.error(problems.slice(0, 80).join('\n'));
  process.exit(1);
}
