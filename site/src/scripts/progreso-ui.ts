// Interfaz del progreso: tarjeta de cada pieza, marcas en el menú, sección de la portada.
import { available, read, setDone, visit, reset, onChange } from './progress';

const $ = <T extends Element>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

if (available()) {
  const card = $<HTMLElement>('[data-progreso-card]');
  const landing = $<HTMLElement>('[data-progreso-landing]');
  const orden: { url: string; etiqueta: string }[] = JSON.parse($('#orden-curso')?.textContent ?? '[]');

  if (card) {
    card.hidden = false;
    visit(card.dataset.ruta!);
  }

  const pintar = () => {
    const d = read();
    const hecha = (r: string) => r in d.done;

    // Marca ✓ en el menú lateral
    $$<HTMLAnchorElement>('.lateral a[href]').forEach((a) => {
      const h = a.getAttribute('href')!;
      a.classList.toggle('hecha', hecha(h));
    });

    // Tarjeta de la pieza
    if (card) {
      const rutas = card.dataset.rutas!.split(',');
      const b = $<HTMLButtonElement>('[data-hecha]', card)!;
      const yo = hecha(card.dataset.ruta!);
      b.setAttribute('aria-pressed', String(yo));
      b.textContent = yo ? '✓ Marcada como hecha' : 'Marcar como hecha';
      const n = rutas.filter(hecha).length;
      $('[data-contador]', card)!.textContent = `Unidad: ${n} de ${rutas.length} piezas`;
    }

    // Portada
    $$<HTMLElement>('[data-rutas]').forEach((t) => {
      if (t === card) return;
      const rutas = t.dataset.rutas!.split(',');
      const n = rutas.filter(hecha).length;
      const chip = $<HTMLElement>('[data-chip]', t);
      if (!chip) return;
      chip.hidden = n === 0;
      chip.textContent = `${n}/${rutas.length}`;
      chip.title = `${n} de ${rutas.length} piezas hechas`;
    });

    if (landing) {
      const total = orden.length;
      const hechas = orden.filter((o) => hecha(o.url)).length;
      const unidades = $$<HTMLElement>('[data-rutas]', document).filter((t) => t !== card && t.dataset.unidad !== undefined);
      const completas = unidades.filter((t) => t.dataset.rutas!.split(',').every(hecha)).length;
      landing.hidden = hechas === 0 && !d.last;
      const barra = $<HTMLElement>('[role="progressbar"]', landing)!;
      barra.setAttribute('aria-valuenow', String(hechas));
      barra.setAttribute('aria-valuemax', String(total));
      ($('span', barra) as HTMLElement).style.width = `${total ? (hechas / total) * 100 : 0}%`;
      $('[data-resumen]', landing)!.textContent = `${hechas} de ${total} piezas hechas · ${completas} de ${unidades.length} unidades completas`;

      const idx = d.last ? orden.findIndex((o) => o.url === d.last!.route) : -1;
      let siguiente: { url: string; etiqueta: string } | null = null;
      for (let k = 1; k <= total && !siguiente; k++) {
        const c = orden[(idx + k + total) % total];
        if (!hecha(c.url)) siguiente = c;
      }
      const a = $<HTMLAnchorElement>('[data-continuar]', landing)!;
      a.hidden = !siguiente;
      if (siguiente) {
        a.href = siguiente.url;
        a.textContent = 'Continuar';
        $('[data-continuar-pieza]', landing)!.textContent = siguiente.etiqueta;
      } else $('[data-continuar-pieza]', landing)!.textContent = 'Has completado todas las piezas.';
    }
  };

  if (card) {
    const rutas = card.dataset.rutas!.split(',');
    $('[data-hecha]', card)!.addEventListener('click', () => setDone([card.dataset.ruta!], !(card.dataset.ruta! in read().done)));
    $('[data-unidad-hecha]', card)?.addEventListener('click', () => setDone(rutas, true));
    $('[data-unidad-reiniciar]', card)?.addEventListener('click', () => {
      if (confirm('¿Reiniciar el progreso de esta unidad?')) setDone(rutas, false);
    });
  }
  $('[data-borrar]', landing ?? document)?.addEventListener('click', () => {
    if (confirm('Se borrará todo el progreso guardado en este navegador. ¿Continuar?')) reset();
  });

  onChange(pintar);
  pintar();
}
