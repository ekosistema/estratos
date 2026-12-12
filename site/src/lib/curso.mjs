// Recorrido del curso para el progreso: unidades con sus piezas, en el orden del menú.
import { nav } from './nav.mjs';

const BLOQUES = ['cliente', 'servidor', 'implantacion'];

export const courseUnits = nav
  .filter((g) => BLOQUES.includes(g.clave))
  .flatMap((g) =>
    g.unidades.map((u) => ({
      id: u.url,
      bloque: g.clave,
      n: u.n,
      titulo: u.titulo,
      url: u.url,
      piezas: u.items.map((i) => ({ url: i.url, etiqueta: i.etiqueta, kind: i.kind })),
    })),
  );

export const courseOrder = courseUnits.flatMap((u) =>
  u.piezas.map((p) => ({ url: p.url, etiqueta: `${u.titulo}: ${p.etiqueta}` })),
);

export function unitOf(url) {
  return courseUnits.find((u) => u.piezas.some((p) => p.url === url)) ?? null;
}
