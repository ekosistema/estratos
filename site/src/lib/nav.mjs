// Árbol de navegación construido desde el frontmatter y la ruta de cada documento.
const mods = import.meta.glob('../content/**/*.md', { eager: true });

const GRUPOS = [
  ['00_Indice', 'Índice'],
  ['01_Cliente', 'Cliente'],
  ['02_Servidor', 'Servidor'],
  ['03_Implantacion', 'Implantación'],
  ['04_Empleabilidad', 'Empleabilidad'],
  ['05_Audioapuntes', 'Audioapuntes'],
];

export function rutaDe(file) {
  const slug = file.replace('../content/', '').replace(/\.md$/, '').replace(/(^|\/)README$/, '');
  return '/' + (slug ? slug + '/' : '');
}

const KIND = {
  portada: 'Portada', conceptual: 'Conceptual', tecnico: 'Resumen técnico', casos: 'Casos',
  autoevaluacion: 'Autoevaluación', tarjetas: 'Tarjetas', laboratorio: 'Laboratorio',
};

function etiqueta(fm, file) {
  const base = fm.kind === 'portada' ? 'Portada de la unidad' : KIND[fm.kind];
  if (!base) return fm.title;
  const parte = /Parte(\d)/.exec(file);
  return parte ? `${base}, parte ${parte[1]}` : base;
}

const orden = (a, b) =>
  (Number(a.fm.order) || 0) - (Number(b.fm.order) || 0) || a.file.localeCompare(b.file);

const docs = Object.entries(mods).map(([file, m]) => ({
  file,
  url: rutaDe(file),
  fm: m.frontmatter || {},
  parts: file.replace('../content/', '').split('/'),
}));

export const nav = GRUPOS.map(([dir, titulo]) => {
  const propios = docs.filter((d) => d.parts[0] === dir);
  // Los audioapuntes siguen el temario: por unidad y, dentro de cada una, por parte.
  const ordenAudio = (a, b) =>
    (Number(a.fm.unit_n) || 0) - (Number(b.fm.unit_n) || 0) || (Number(a.fm.parte) || 0) - (Number(b.fm.parte) || 0) || orden(a, b);
  const raiz = propios.filter((d) => d.parts.length === 2).sort(dir === '05_Audioapuntes' ? ordenAudio : orden);
  const unidades = [...new Set(propios.filter((d) => d.parts.length === 3).map((d) => d.parts[1]))]
    .sort()
    .map((u) => {
      const ds = propios.filter((d) => d.parts[1] === u && d.parts.length === 3).sort(orden);
      const portada = ds.find((d) => d.fm.kind === 'portada');
      return {
        titulo: portada ? portada.fm.title : u.replace(/^\d+_/, '').replace(/_/g, ' '),
        n: portada?.fm.unit_n,
        url: portada?.url ?? null,
        descripcion: portada?.fm.description ?? '',
        items: ds.map((d) => ({ url: d.url, kind: d.fm.kind, etiqueta: etiqueta(d.fm, d.file) })),
      };
    });
  const bloque = raiz.find((d) => d.parts[1] === 'README.md');
  return {
    dir,
    clave: dir.replace(/^\d+_/, '').toLowerCase(),
    titulo,
    url: bloque ? bloque.url : null,
    items: raiz
      .filter((d) => d.parts[1] !== 'README.md')
      .map((d) => ({
        url: d.url,
        etiqueta: dir === '05_Audioapuntes' ? d.fm.title.replace(' · Audioapuntes', '') : d.fm.title,
      })),
    unidades,
  };
});

// Anterior y siguiente en el orden del menú.
export const plano = [
  { url: '/', etiqueta: 'Inicio' },
  ...nav.flatMap((g) => [
    ...(g.url ? [{ url: g.url, etiqueta: g.titulo }] : []),
    ...g.items,
    ...g.unidades.flatMap((u) =>
      u.items.map((i) => ({ url: i.url, etiqueta: `${u.titulo}: ${i.etiqueta}` })),
    ),
  ]),
];
