// Identidad y datos del sitio. La URL se define al publicar (variable SITE_URL) para poder
// usar un subdominio propio en GitHub Pages sin tocar el código.
export const SITE = {
  name: 'Estratos',
  slogan: 'Desarrollo web, del documento al despliegue',
  title: 'Estratos · Guía abierta de desarrollo web en español',
  description:
    'Guía abierta en español para aprender desarrollo de aplicaciones web: cliente, servidor y despliegue, con resúmenes, casos resueltos, autoevaluación, laboratorios y audioapuntes.',
  url: (process.env.SITE_URL || 'https://estratos.celerolab.com').replace(/\/+$/, ''),
  lang: 'es',
  locale: 'es_ES',
  author: { name: 'CeleroLab', url: 'https://celerolab.com' },
  license: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/deed.es' },
  credit: { name: 'CeleroLab', url: 'https://celerolab.com' },
};

// Enlaces de los PDF hacia el estudio y hacia el propio sitio, con UTM. Una sola función para
// que cualquier cambio de campaña se haga aquí.
export function celeroUrl(contenido, base = SITE.author.url) {
  const u = new URL(base);
  u.searchParams.set('utm_source', 'estratos');
  u.searchParams.set('utm_medium', 'pdf');
  u.searchParams.set('utm_content', contenido);
  return u.href;
}
