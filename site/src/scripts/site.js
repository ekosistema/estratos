// Comportamiento del cliente: buscador, menú móvil, índice de página, copiar código y anclas.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Atajo de teclado según plataforma ---------- */
const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
$$('.buscar-atajo').forEach((k) => (k.textContent = mac ? '⌘ K' : 'Ctrl K'));

/* ---------- Buscador (Pagefind) ---------- */
const dlg = $('#buscador');
if (dlg) {
  const q = $('#buscador-q');
  const lista = $('[data-lista]', dlg);
  const vacio = $('[data-vacio]', dlg);
  const estado = $('[data-estado]', dlg);
  let pf = null, filtro = '', activo = -1, token = 0, disparador = null;

  const cargar = async () => {
    if (pf) return pf;
    try {
      const url = '/pagefind/pagefind.js';
      pf = await import(/* @vite-ignore */ url);
      await pf.options({ baseUrl: '/' });
      pf.init();
    } catch {
      pf = false;
    }
    return pf;
  };

  const escapar = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const marcar = (i) => {
    const items = $$('a', lista);
    items.forEach((a, n) => a.setAttribute('aria-selected', String(n === i)));
    activo = i;
    if (items[i]) {
      items[i].scrollIntoView({ block: 'nearest' });
      q.setAttribute('aria-activedescendant', items[i].id);
    } else q.removeAttribute('aria-activedescendant');
  };

  const pintar = async (texto) => {
    const mio = ++token;
    if (!texto.trim()) {
      lista.hidden = true; vacio.hidden = false; estado.textContent = ''; marcar(-1);
      return;
    }
    const motor = await cargar();
    if (!motor) {
      lista.hidden = true; vacio.hidden = true;
      estado.textContent = 'El buscador se genera al compilar el sitio (npm run build). No está disponible en el modo de desarrollo.';
      return;
    }
    estado.textContent = 'Buscando…';
    const opts = filtro ? { filters: { bloque: filtro } } : {};
    const r = await motor.debouncedSearch(texto, opts, 120);
    if (r === null || mio !== token) return;
    const datos = await Promise.all(r.results.slice(0, 12).map((x) => x.data()));
    if (mio !== token) return;
    vacio.hidden = true;
    if (!datos.length) {
      lista.hidden = true;
      estado.textContent = `Sin resultados para «${texto}». Prueba con otra palabra o quita el filtro.`;
      marcar(-1);
      return;
    }
    estado.textContent = `${r.results.length} ${r.results.length === 1 ? 'resultado' : 'resultados'}`;
    lista.innerHTML = datos
      .map((d, n) => {
        const u = d.meta.unidad ? `<span class="res-ruta">${escapar(d.meta.unidad)}</span>` : '';
        return `<li><a id="res-${n}" role="option" aria-selected="false" href="${d.url}"><span class="res-titulo">${escapar(d.meta.title || 'Sin título')}</span>${u}<span class="res-extracto">${d.excerpt}</span></a></li>`;
      })
      .join('');
    lista.hidden = false;
    marcar(0);
  };

  const abrir = (desde) => {
    disparador = desde || document.activeElement;
    if (!dlg.open) dlg.showModal();
    q.focus(); q.select();
    cargar();
  };
  const cerrar = () => dlg.open && dlg.close();

  $$('[data-buscar]').forEach((b) => b.addEventListener('click', () => abrir(b)));
  dlg.addEventListener('close', () => disparador?.focus?.());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) cerrar(); });
  q.addEventListener('input', () => pintar(q.value));
  $$('.filtro', dlg).forEach((b) =>
    b.addEventListener('click', () => {
      $$('.filtro', dlg).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      filtro = b.dataset.filtro || '';
      pintar(q.value);
      q.focus();
    }),
  );
  q.addEventListener('keydown', (e) => {
    const items = $$('a', lista.hidden ? vacio : lista);
    if (!items.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); marcar(Math.min(items.length - 1, activo + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(Math.max(0, activo - 1)); }
    else if (e.key === 'Enter' && items[activo]) { e.preventDefault(); items[activo].click(); }
  });
  document.addEventListener('keydown', (e) => {
    const escribiendo = /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); dlg.open ? cerrar() : abrir(); }
    else if (e.key === '/' && !escribiendo && !dlg.open) { e.preventDefault(); abrir(); }
  });
}

/* ---------- Menú lateral en móvil ---------- */
const boton = $('.menu-boton');
const menu = $('#menu');
if (boton && menu) {
  boton.hidden = false;
  const velo = document.createElement('div');
  velo.className = 'velo';
  document.body.append(velo);
  const alternar = (abierto) => {
    menu.classList.toggle('abierto', abierto);
    velo.classList.toggle('visible', abierto);
    boton.setAttribute('aria-expanded', String(abierto));
    document.body.classList.toggle('sin-scroll', abierto);
    if (abierto) $('a, summary', menu)?.focus();
  };
  boton.addEventListener('click', () => alternar(!menu.classList.contains('abierto')));
  velo.addEventListener('click', () => alternar(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { alternar(false); boton.focus(); } });
  menu.addEventListener('click', (e) => { if (e.target.closest('a') && matchMedia('(max-width: 900px)').matches) alternar(false); });
  $('[aria-current="page"]', menu)?.scrollIntoView({ block: 'center' });
}

/* ---------- Plegar o desplegar todo el temario ---------- */
const acciones = $('.lateral-acciones');
if (acciones) {
  acciones.hidden = false;
  acciones.addEventListener('click', (e) => {
    const modo = e.target.closest('[data-plegar]')?.dataset.plegar;
    if (!modo) return;
    $$('.lateral details').forEach((d) => (d.open = modo === 'abrir'));
  });
}

/* ---------- Anclas en encabezados y botón de copiar ---------- */
$$('.prosa h2[id], .prosa h3[id]').forEach((h) => {
  const a = document.createElement('a');
  a.className = 'ancla';
  a.href = '#' + h.id;
  a.setAttribute('aria-label', `Enlace a la sección «${h.textContent}»`);
  a.textContent = '#';
  h.append(a);
});
$$('.prosa pre').forEach((pre) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'copiar';
  b.textContent = 'Copiar';
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pre.querySelector('code')?.innerText ?? pre.innerText);
      b.textContent = 'Copiado';
    } catch {
      b.textContent = 'No se pudo';
    }
    setTimeout(() => (b.textContent = 'Copiar'), 1600);
  });
  pre.append(b);
});

/* ---------- Índice de la página: sección activa y progreso de lectura ---------- */
const barra = $('.progreso');
const enlaces = $$('.indice a');
const secciones = enlaces.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
const art = $('.prosa');
let esperando = false;
const actualizar = () => {
  esperando = false;
  if (barra && art) {
    const r = art.getBoundingClientRect();
    const total = r.height - innerHeight * 0.6;
    barra.style.transform = `scaleX(${Math.max(0, Math.min(1, total > 0 ? -r.top / total : 0))})`;
  }
  if (!secciones.length) return;
  let i = -1;
  secciones.forEach((s, n) => { if (s.getBoundingClientRect().top < 140) i = n; });
  enlaces.forEach((a, n) => {
    if (n === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
  });
};
addEventListener('scroll', () => { if (!esperando) { esperando = true; requestAnimationFrame(actualizar); } }, { passive: true });
actualizar();
