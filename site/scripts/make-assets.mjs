// Genera las imágenes derivadas de la marca (icono, apple-touch-icon, imagen social) en public/.
// Se ejecuta a mano cuando cambia la marca: node scripts/make-assets.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const PUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const mark = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="11" y="4" width="20" height="6" rx="3" fill="#34f0b4"/><rect x="6.5" y="13" width="20" height="6" rx="3" fill="#f5f8f7"/><rect x="2" y="22" width="20" height="6" rx="3" fill="#c4cfcb"/></g>`;

const icono = (n, pad) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 ${n} ${n}"><rect width="${n}" height="${n}" fill="#0a0c0b"/>${mark(pad, pad, (n - 2 * pad) / 32)}</svg>`);

for (const [file, n, pad] of [['icon-192.png', 192, 36], ['icon-512.png', 512, 100], ['apple-touch-icon.png', 180, 32]]) {
  await sharp(icono(n, pad)).png().toFile(path.join(PUB, file));
}

const wordmark = fs.readFileSync(path.join(PUB, 'brand', 'celerolab-wordmark-dark.svg'), 'utf8');
const wm = wordmark.match(/<g clip-path[\s\S]*<\/g>(?=<\/svg>)/)?.[0] ?? '';
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#0a0c0b"/>
<circle cx="120" cy="-40" r="320" fill="#34f0b4" opacity="0.10"/>
<circle cx="1120" cy="700" r="340" fill="#7dd3fc" opacity="0.10"/>
<rect x="0.5" y="0.5" width="1199" height="629" fill="none" stroke="#ffffff" stroke-opacity="0.08"/>
${mark(80, 78, 2.5)}
<text x="176" y="136" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="44" font-weight="700" fill="#f5f8f7" letter-spacing="-1">Estratos</text>
<text x="80" y="330" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="84" font-weight="700" fill="#f5f8f7" letter-spacing="-3">Desarrollo web,</text>
<text x="80" y="428" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="84" font-weight="700" fill="#34f0b4" letter-spacing="-3">del documento</text>
<text x="80" y="526" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="84" font-weight="700" fill="#f5f8f7" letter-spacing="-3">al despliegue.</text>
<g transform="translate(900 546) scale(0.6)"><svg viewBox="0 0 386 77.333" width="386" height="77.333">${wm}</svg></g>
<text x="900" y="530" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="18" fill="#c4cfcb">Un proyecto de CeleroLab</text>
</svg>`;
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(path.join(PUB, 'og.png'));
console.log('assets generados en public/');
