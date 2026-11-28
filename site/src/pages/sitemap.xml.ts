import { rutaDe } from '../lib/nav.mjs';
import { SITE } from '../../site.config.mjs';

export function GET() {
  const mods = import.meta.glob('../content/**/*.md', { eager: true }) as Record<string, any>;
  const urls = Object.entries(mods)
    .map(([file, m]) => ({ url: rutaDe(file), rev: m.frontmatter?.revision }))
    .sort((a, b) => a.url.localeCompare(b.url));
  urls.push({ url: '/preguntas-frecuentes/', rev: undefined }, { url: '/privacidad/', rev: undefined });
  const cuerpo = urls
    .map(({ url, rev }) => {
      const mod = rev && /^\d{4}-\d{2}$/.test(String(rev)) ? `<lastmod>${rev}</lastmod>` : '';
      const prio = url === '/' ? '<priority>1.0</priority>' : '';
      return `  <url><loc>${SITE.url}${url}</loc>${mod}${prio}</url>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${cuerpo}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
