// Progreso guardado solo en el navegador (localStorage). Nada sale del equipo ni hay cuentas.
const KEY = 'estratos-progress';
const EVENTO = 'estratos:progress';

export type Marcador = { ok: number; total: number; at: string };
export type Datos = {
  done: Record<string, string>;
  last: { route: string; at: string } | null;
  scores: Record<string, Marcador>;
};

const vacio = (): Datos => ({ done: {}, last: null, scores: {} });

/** Comprueba que se puede escribir (modo privado o almacenamiento bloqueado devuelven false). */
export function available(): boolean {
  try {
    const k = KEY + '-prueba';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

/** Lectura defensiva: un JSON roto o con otra forma devuelve un estado vacío. */
export function read(): Datos {
  try {
    const bruto = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!bruto || typeof bruto !== 'object') return vacio();
    const d = vacio();
    if (bruto.done && typeof bruto.done === 'object') d.done = bruto.done;
    if (bruto.scores && typeof bruto.scores === 'object') d.scores = bruto.scores;
    if (bruto.last && typeof bruto.last.route === 'string') d.last = bruto.last;
    return d;
  } catch {
    return vacio();
  }
}

function write(d: Datos) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* sin almacenamiento: la página sigue funcionando sin progreso */
  }
  dispatchEvent(new CustomEvent(EVENTO));
}

const ahora = () => new Date().toISOString();

export function setDone(rutas: string[], hecho: boolean) {
  const d = read();
  for (const r of rutas) {
    if (hecho) d.done[r] = ahora();
    else delete d.done[r];
  }
  write(d);
}

export function visit(ruta: string) {
  const d = read();
  d.last = { route: ruta, at: ahora() };
  write(d);
}

export function saveScore(ruta: string, ok: number, total: number) {
  const d = read();
  d.scores[ruta] = { ok, total, at: ahora() };
  write(d);
}

export function reset() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nada que borrar */
  }
  dispatchEvent(new CustomEvent(EVENTO));
}

/** Avisa en esta pestaña (evento propio) y en las demás (storage). */
export function onChange(fn: () => void) {
  addEventListener(EVENTO, fn);
  addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === null) fn();
  });
}
