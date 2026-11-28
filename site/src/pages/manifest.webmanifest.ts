import { SITE } from '../../site.config.mjs';

export function GET() {
  const m = {
    name: SITE.title,
    short_name: SITE.name,
    description: SITE.description,
    lang: 'es',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#0a0c0b',
    theme_color: '#0a0c0b',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  };
  return new Response(JSON.stringify(m), { headers: { 'Content-Type': 'application/manifest+json' } });
}
