// Copia el Markdown público de la guía a site/src/content, que es lo que Astro compila.
// El Markdown de la raíz sigue siendo la fuente de verdad; src/content no se versiona.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE as CONFIG } from '../site.config.mjs';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(SITE, '..');
const OUT = path.join(SITE, 'src', 'content');
const DIRS = ['00_Indice', '01_Cliente', '02_Servidor', '03_Implantacion', '04_Empleabilidad', '05_Audioapuntes'];
const FILES = ['README.md', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'SUPPORT.md', 'SECURITY.md'];
const PLAIN = ['LICENSE', 'LICENSE-CODE'];

fs.rmSync(OUT, { recursive: true, force: true });
let n = 0;
function copy(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  n++;
}
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.md')) copy(p, path.join(OUT, path.relative(ROOT, p)));
  }
}
fs.mkdirSync(path.join(SITE, 'public'), { recursive: true });
for (const f of PLAIN) fs.copyFileSync(path.join(ROOT, f), path.join(SITE, 'public', f + '.txt'));
// Dominio propio en GitHub Pages: se publica el CNAME del host de site.config.mjs (por defecto
// estratos.celerolab.com, o el de SITE_URL si se define). Un host *.github.io no lleva CNAME.
const host = new URL(CONFIG.url).hostname;
if (!host.endsWith('.github.io')) fs.writeFileSync(path.join(SITE, 'public', 'CNAME'), host + '\n');
for (const f of FILES) copy(path.join(ROOT, f), path.join(OUT, f));
for (const d of DIRS) if (fs.existsSync(path.join(ROOT, d))) walk(path.join(ROOT, d));
console.log(`sync: ${n} documentos copiados`);
