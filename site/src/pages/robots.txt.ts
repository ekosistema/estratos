import { SITE } from '../../site.config.mjs';

// Contenido abierto (CC BY-SA 4.0): se permite el rastreo, incluidos los agentes de búsqueda con IA.
const agentes = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'];

export function GET() {
  const txt = [
    'User-agent: *',
    'Allow: /',
    '',
    ...agentes.flatMap((a) => [`User-agent: ${a}`, 'Allow: /', '']),
    `Sitemap: ${SITE.url}/sitemap.xml`,
    '',
  ].join('\n');
  return new Response(txt, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
