# DESIGN.md

Fuente única de decisiones de diseño del sitio **Estratos**. Si algo no está aquí, se decide aquí
primero y después se implementa. Los valores viven en `src/styles/site.css` (bloque `:root`) y en
`site.config.mjs`; este documento explica cuáles son y por qué.

## 1. Identidad

- **Nombre:** Estratos. Una aplicación web se apila en capas: cliente, servidor, implantación.
- **Lema:** Desarrollo web, del documento al despliegue.
- **Voz:** español de España, tuteo, frases cortas y concretas. Sin guiones largos ni medios
  (`—`, `–`), sin «simplemente» ni «obviamente», sin adjetivos vacíos. Sin emoji en la interfaz.
- **Alcance honesto:** material propio y no oficial; se dice en la landing y en el pie.
- **Autoría:** CeleroLab, del proyecto en su conjunto (idea, diseño y desarrollo), con su logo oficial visible en la landing y el pie. No va en la cabecera.

## 2. Logo

- Marca propia: tres barras redondeadas desplazadas (jade, claro, gris verdoso), 32×32.
  Ficheros: `public/favicon.svg`, `public/brand/estratos-mark.svg`, componente `Logo.astro`.
- Nombre en Inter 700, tracking -0.02em. Sin efectos, sin recolorear, sin estirar.
- Iconos PNG e imagen social se regeneran con `npm run assets`. Si cambia la marca, se cambia en
  `Logo.astro`, `favicon.svg`, `estratos-mark.svg` y `scripts/make-assets.mjs`.
- Logo de CeleroLab: `public/brand/celerolab-wordmark-dark.svg`, copiado tal cual del sistema de
  diseño. Se muestra como creador del proyecto, no como proveedor de diseño: bloque «Un proyecto de CeleroLab» en la landing, «Un proyecto de» en el pie e imagen social. Siempre enlazado a `celerolab.com`. No se modifica.

## 3. Color (solo oscuro)

| Token | Valor | Uso |
| --- | --- | --- |
| `--bg` | `#0a0c0b` | Fondo de página |
| `--surface` / `--surface-hover` | `#131715` / `#1c2220` | Tarjetas, paneles, buscador |
| `--fg` | `#f5f8f7` | Titulares y texto principal |
| `--prose` | `#dbe4e0` | Cuerpo de los documentos |
| `--fg-secondary` | `#c4cfcb` | Texto de apoyo, navegación |
| `--muted` | `#9aa8a3` | Solo decorativo, nunca texto con contenido |
| `--accent` | `#34f0b4` | Jade mint, vivo: botón principal, enlaces, sección activa, foco |
| `--accent-hover` | `#7bf7cd` | Hover del acento |
| `--on-accent` | `#02140d` | Texto sobre relleno jade (nunca blanco) |
| `--border` | `rgba(236,255,248,.16)` | Hairline de todo panel |

Bloques de contenido (siempre acompañados de una palabra, nunca solo color):

| Bloque | Token | Valor |
| --- | --- | --- |
| Cliente | `--c-cliente` | `#7dd3fc` |
| Servidor | `--c-servidor` | `#c4b5fd` |
| Implantación | `--c-implantacion` | `#fcd34d` |
| Índice, empleabilidad, audio | acento | jade |

Reglas: el jade se gasta con criterio (un botón primario por vista, estado activo, enlaces, foco).
Contraste medido (sobre fondo / tarjeta): texto principal 18.4 / 16.9, cuerpo 15.1 / 13.9, secundario 12.3 / 11.3, apagado 7.9 / 7.3, jade 13.3 / 12.3, bloques de 10.6 a 13.6. Todo cumple AAA (7:1); el mínimo del sitio es 7:1 también para el texto apagado. Sin degradados salvo los dos orbes borrosos del hero. Ningún
color literal en componentes: todo sale de `:root`.

## 4. Tipografía

- Una familia: **Inter Variable**, alojada en el propio sitio (`@fontsource-variable/inter`), sin
  peticiones a Google Fonts. Mono: pila del sistema, solo para etiquetas y código.
- Titulares 600 a 700 con tracking negativo y `text-wrap: balance`.
- Escalas fluidas con `clamp()`: hero 2.5 a 4.5rem; h2 de sección 1.75 a 3rem; h1 de documento 2 a 2.75rem.
- Cuerpo de documento 17px y 1.72 de interlineado; medida máxima 46rem (unos 70 caracteres).
- Etiquetas (`.etiqueta`): mono, mayúsculas, 13px, precedidas de una línea de 24px en jade.

## 5. Forma, profundidad y movimiento

- Radios: 8px (botones, enlaces), 16px (tarjetas, paneles, código), pastilla completa en etiquetas.
- Bordes en lugar de sombras. La única sombra es el brillo jade al pasar el cursor.
- Hover: tarjetas suben 2px, botón primario 1px. Curva `cubic-bezier(0.16,1,0.3,1)`, 0.2 a 0.3 s.
- `prefers-reduced-motion` desactiva transiciones. Nada oculto hasta que aparece al hacer scroll.
- Foco visible en todo: anillo de 2px en jade con 2px de separación.
- Objetivos táctiles de al menos 44px.

## 6. Componentes (`src/components`)

| Componente | Función |
| --- | --- |
| `Header` | Barra fija con desenfoque: logo, 4 enlaces (Ruta, Índice, Referencia, Glosario), buscador. Menú hamburguesa solo en documentos y móvil |
| `Search` | `<dialog>` con campo, filtros por bloque, resultados con extracto y pie de atajos |
| `Footer` | Marca, tres columnas de enlaces, créditos de CeleroLab, licencias |
| `Logo` | Marca inline y nombre |

Páginas: `index.astro` (landing), `[...slug].astro` (todo el contenido Markdown), `404.astro`.
Layout común: `src/layouts/Base.astro` (cabecera SEO, JSON-LD, cabecera, pie, buscador).

## 7. Estructura de página

- **Landing:** hero con las tres capas navegables, cifras, unidades por bloque, siete piezas de
  estudio, puntos de entrada y consulta, procedencia y llamada final. Las cifras salen de los datos
  (unidades, audioapuntes); las demás (7 piezas, 39 semanas) vienen de `00_Indice` y `README.md`.
- **Documento:** menú lateral por bloque y unidad (acordeón), migas, pastillas de bloque y tipo,
  tiempo de lectura, texto, anterior y siguiente, índice de página a la derecha con sección activa.
- **Breakpoints:** 1180px (se oculta el índice de página), 1000px (landing a una columna),
  900px (menú lateral pasa a cajón), 560px (botones a ancho completo).
- Sin desbordes horizontales: tablas y código con su propio scroll.

## 8. Buscador

- Pagefind sobre `dist/`; solo funciona en el sitio compilado, no en `npm run dev`.
- Se abre con `Ctrl/⌘ K` o `/`. Flechas para moverse, Intro para abrir, Esc para cerrar.
- Cada documento declara su bloque (filtro) y su unidad (metadato) con `data-pagefind-filter` y
  `data-pagefind-meta`. Solo se indexa lo que está dentro de `data-pagefind-body`.

## 9. SEO y GEO

- Cada página: `<title>` de menos de 90 caracteres, descripción de 50 a 320, canonical absoluta,
  Open Graph y Twitter Card, un único `h1`.
- JSON-LD: landing con `WebSite`, `Organization` y `Course`; documentos con `Article` +
  `LearningResource` y `BreadcrumbList`.
- `sitemap.xml`, `robots.txt` (rastreadores de IA permitidos), `llms.txt`, `manifest.webmanifest`.
- Para GEO, cada documento abre con una respuesta directa en `description` y mantiene fechas de
  revisión y marcas de verificación visibles.
- `scripts/check-site.mjs` falla la compilación si algo de esto falta.

## 10. Publicación

- GitHub Pages con subdominio propio. La URL sale de la variable `SITE_URL` (por defecto
  `https://estratos.celerolab.com`, fijado) y `scripts/sync.mjs` genera el `CNAME`.
- Flujo: `.github/workflows/pages.yml` comprueba el contenido, compila y despliega.
- Comandos en `site/`: `npm run dev`, `npm run build` (sync, Astro, Pagefind, comprobación),
  `npm run assets`, `npm run preview`.
- El Markdown de la raíz es la fuente de verdad; `src/content/` se regenera y no se versiona.

## 11. No hacer

- No usar colores de CeleroLab como paleta del sitio (solo su logo, en el pie).
- No añadir librerías de UI ni de iconos: los iconos son trazos SVG de 1.5px inline.
- No usar HTML ni imágenes dentro del Markdown de contenido.
- No cargar fuentes ni scripts de terceros.
- No inventar cifras, fechas ni normas en la landing: se toman del contenido o no se ponen.
- No tocar el contenido de `00_Indice` a `05_Audioapuntes` desde el sitio: se cambia en la raíz.

## 12. Pendiente

- Verificar a mano que «Estratos» no está registrado como marca en las clases 9, 41 y 42 (TMview, OEPM, EUIPO y USPTO). Una búsqueda web no encontró registros, pero no consulta esos registros.
- Activar GitHub Pages con origen «GitHub Actions» y crear el registro CNAME de estratos en el DNS de celerolab.com.
