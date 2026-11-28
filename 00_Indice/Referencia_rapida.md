---
title: "Referencia rápida"
description: "Tablas de consulta para programar la web: etiquetas y atributos HTML, selectores y propiedades CSS, métodos y cabeceras HTTP, comandos, SQL y atajos de teclado."
section: indice
kind: referencia
order: 40
revision: 2026-11
tags:
  - referencia
  - html
  - css
  - http
  - sql
---

# Referencia rápida

Hoja de consulta para tener a mano mientras programas. Cada bloque dice para qué sirve y, cuando hace falta, qué versión o norma lo define. Las filas marcadas `[comprobar]` no se han contrastado con la especificación original: confírmalas antes de depender de ellas.

**Contenido**

- [1. Documento HTML](#1-documento-html)
- [2. Etiquetas HTML por categoría](#2-etiquetas-html-por-categoría)
- [3. Atributos globales y atributos importantes](#3-atributos-globales-y-atributos-importantes)
- [4. Selectores CSS, especificidad y pseudoclases](#4-selectores-css-especificidad-y-pseudoclases)
- [5. Propiedades CSS por familia](#5-propiedades-css-por-familia)
- [6. Unidades y funciones CSS](#6-unidades-y-funciones-css)
- [7. Métodos y estados HTTP](#7-métodos-y-estados-http)
- [8. Cabeceras HTTP habituales](#8-cabeceras-http-habituales)
- [9. Tipos MIME frecuentes](#9-tipos-mime-frecuentes)
- [10. Eventos del navegador más usados](#10-eventos-del-navegador-más-usados)
- [11. API del DOM y almacenamiento](#11-api-del-dom-y-almacenamiento)
- [12. Comandos de terminal, npm, git, curl y psql](#12-comandos-de-terminal-npm-git-curl-y-psql)
- [13. SQL: sentencias y cláusulas](#13-sql-sentencias-y-cláusulas)
- [14. Atajos de teclado y lector de pantalla](#14-atajos-de-teclado-y-lector-de-pantalla)

## 1. Documento HTML

Esqueleto mínimo de una página. Sirve de punto de partida: cada línea comentada explica por qué está ahí.

```html
<!doctype html>
<!-- Activa el modo estándar del navegador (HTML Living Standard) -->
<html lang="es">
  <!-- lang indica el idioma: lectores de pantalla, traductores y corrector lo usan -->
  <head>
    <meta charset="utf-8">
    <!-- Codificación UTF-8; debe aparecer en los primeros 1024 bytes del documento -->
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <!-- Sin esta línea, los móviles muestran la página reducida como si fuera de escritorio -->
    <title>Título único de la página</title>
    <!-- Es lo que lee el lector de pantalla al entrar y lo que aparece en la pestaña -->
    <meta name="description" content="Resumen de la página en una o dos frases.">
    <link rel="stylesheet" href="estilo.css">
    <script src="app.js" defer></script>
    <!-- defer: se descarga en paralelo y se ejecuta cuando el HTML está leído -->
  </head>
  <body>
    <header>
      <!-- Cabecera de la página: logotipo y navegación principal -->
    </header>
    <main>
      <h1>Título principal de la página</h1>
      <!-- Solo debe haber un main y un h1 visible por página -->
    </main>
    <footer>
      <!-- Pie: datos de contacto, aviso legal, enlaces secundarios -->
    </footer>
  </body>
</html>
```

## 2. Etiquetas HTML por categoría

Etiquetas agrupadas por su función. Si una etiqueta no aparece aquí, mira primero si es obsoleta (último apartado). Las etiquetas siguen el HTML Living Standard, la referencia vigente del WHATWG.

### Metadatos

| Etiqueta | Para qué sirve |
| --- | --- |
| `<head>` | Contenedor de información que no se pinta: título, metadatos, estilos y scripts |
| `<title>` | Título del documento; aparece en la pestaña y en la lista de resultados |
| `<meta>` | Metadatos: codificación (`charset`), `viewport`, `description`, `robots` |
| `<link>` | Relación con otros recursos: hoja de estilos (`rel="stylesheet"`), icono, canónica |
| `<base>` | URL base para todas las rutas relativas del documento; usar con cuidado |
| `<style>` | Estilos CSS incrustados en el propio documento |
| `<script>` | Código JavaScript, en línea o externo (`src`) |
| `<noscript>` | Contenido que se muestra solo si el navegador tiene JavaScript desactivado |

### Secciones

| Etiqueta | Para qué sirve |
| --- | --- |
| `<html>` | Raíz del documento; lleva el atributo `lang` |
| `<body>` | Todo el contenido visible |
| `<header>` | Cabecera de una página o de una sección |
| `<nav>` | Bloque de enlaces de navegación principal |
| `<main>` | Contenido principal; uno por página |
| `<article>` | Contenido autocontenido que tiene sentido por sí solo (noticia, entrada, comentario) |
| `<section>` | Agrupación temática con su propio encabezado |
| `<aside>` | Contenido relacionado pero secundario (barra lateral, notas) |
| `<footer>` | Pie de una página o de una sección |
| `<address>` | Datos de contacto de la persona o entidad responsable de la página o del artículo |
| `<h1>` a `<h6>` | Encabezados de nivel 1 a 6; no se eligen por tamaño, sino por jerarquía |

### Agrupación

| Etiqueta | Para qué sirve |
| --- | --- |
| `<div>` | Contenedor genérico sin significado semántico; usarlo solo cuando no hay etiqueta mejor |
| `<span>` | Contenedor genérico en línea, para aplicar estilo o `lang` a un fragmento |
| `<figure>` | Contenido autónomo (imagen, código, gráfico) referenciado desde el texto |
| `<figcaption>` | Leyenda de un `<figure>` |
| `<blockquote>` | Cita larga; el origen va en `cite` o en un enlace fuera de la cita |
| `<hr>` | Cambio temático entre dos partes de un texto |

### Texto

| Etiqueta | Para qué sirve |
| --- | --- |
| `<p>` | Párrafo |
| `<a>` | Enlace con `href`; sin `href` no es un enlace ni recibe foco |
| `<em>` | Énfasis; lo lee el lector de pantalla con entonación |
| `<strong>` | Importancia; se muestra en negrita y se lee con énfasis |
| `<small>` | Texto secundario, como avisos legales o notas |
| `<mark>` | Texto resaltado por relevancia en un contexto (resultado de búsqueda) |
| `<abbr>` | Abreviatura; `title` con la forma completa |
| `<time>` | Fecha u hora legible por máquina (`datetime="2026-11-28"`) |
| `<code>` | Fragmento de código en línea |
| `<pre>` | Texto con espacios y saltos de línea conservados; combinar con `<code>` |
| `<kbd>` | Tecla o combinación de teclas que pulsa el usuario |
| `<q>` | Cita corta en línea |
| `<cite>` | Título de una obra citada |
| `<br>` | Salto de línea dentro de un párrafo; no para separar bloques |
| `<sub>`, `<sup>` | Subíndice y superíndice (fórmulas, notas) |
| `<bdi>`, `<bdo>` | Aislar o forzar la dirección de un texto en otro idioma |
| `<wbr>` | Punto donde el navegador puede cortar una palabra larga |

### Listas

| Etiqueta | Para qué sirve |
| --- | --- |
| `<ul>` | Lista sin orden |
| `<ol>` | Lista numerada; atributos `start`, `reversed` y `type` |
| `<li>` | Elemento de una lista `ul`, `ol` o `menu` |
| `<dl>` | Lista de definiciones (término y descripción) |
| `<dt>` | Término dentro de un `<dl>` |
| `<dd>` | Descripción del término anterior |

### Tablas

Usa tablas para datos con filas y columnas, nunca para maquetar la página.

| Etiqueta | Para qué sirve |
| --- | --- |
| `<table>` | Contenedor de la tabla de datos |
| `<caption>` | Título de la tabla, leído por el lector de pantalla |
| `<thead>`, `<tbody>`, `<tfoot>` | Cabecera, cuerpo y pie de la tabla |
| `<tr>` | Fila |
| `<th>` | Celda de encabezado; `scope="col"` o `scope="row"` |
| `<td>` | Celda de datos; `colspan` y `rowspan` para combinar |
| `<colgroup>`, `<col>` | Dar estilo o anchura a columnas enteras |

### Formularios

| Etiqueta | Para qué sirve |
| --- | --- |
| `<form>` | Formulario; `action`, `method` y `novalidate` |
| `<label>` | Nombre accesible de un control; se asocia con `for` o anidando el control |
| `<input>` | Campo de entrada; su comportamiento depende de `type` |
| `<textarea>` | Texto de varias líneas |
| `<select>` | Lista desplegable; sus `<option>` van dentro |
| `<option>`, `<optgroup>` | Opción de un `<select>` o de un `<datalist>`; `optgroup` las agrupa |
| `<button>` | Botón; `type="submit"` por defecto dentro de un formulario |
| `<fieldset>`, `<legend>` | Agrupa controles relacionados (por ejemplo, un grupo de radios) y le da nombre |
| `<datalist>` | Sugerencias para un `<input>` con `list` |
| `<output>` | Resultado de un cálculo o de una acción |
| `<progress>`, `<meter>` | Progreso de una tarea (`progress`) y medida dentro de un rango (`meter`) |

### Multimedia

| Etiqueta | Para qué sirve |
| --- | --- |
| `<img>` | Imagen; `alt` es obligatorio salvo en imágenes decorativas (`alt=""`) |
| `<picture>`, `<source>` | Elegir imagen según formato (`type`) o anchura (`media`) |
| `<video>`, `<audio>` | Vídeo y sonido nativos; `controls` muestra los controles |
| `<track>` | Subtítulos o descripciones de `<video>` o `<audio>` |
| `<iframe>` | Contenido de otro documento incrustado; `title` obligatorio |
| `<canvas>` | Superficie de dibujo controlada por JavaScript |
| `<svg>` | Gráficos vectoriales dentro del HTML |
| `<object>`, `<embed>` | Recursos externos; hoy se prefieren `img`, `video` o `iframe` |

### Interactivas

| Etiqueta | Para qué sirve |
| --- | --- |
| `<details>` | Contenido que se muestra o se oculta al pulsar; sin JavaScript |
| `<summary>` | Título visible del `<details>`; es lo que se pulsa |
| `<dialog>` | Ventana de diálogo; `showModal()` la abre como modal con foco atrapado |
| `<template>` | Fragmento de HTML que no se muestra y se clona con JavaScript |
| `<slot>` | Hueco dentro de un componente web (Shadow DOM) |

### Obsoletas que no se usan

Estas etiquetas salieron del estándar en HTML5 (recomendación W3C de 2014) o se marcaron como obsoletas en HTML 4.01 (1999). Si aparecen en código antiguo, sustitúyelas.

| Etiqueta | Para qué sirve hoy (o qué usar en su lugar) |
| --- | --- |
| `<font>` | Nada: el tipo y el color van en CSS |
| `<center>` | Nada: `text-align: center` o `margin: auto` en CSS |
| `<marquee>` | Nada: una animación CSS, con cuidado con `prefers-reduced-motion` |
| `<frame>`, `<frameset>`, `<noframes>` | Nada: maquetación con CSS Grid o Flexbox |
| `<big>`, `<tt>` | Nada: CSS para tamaño y tipografía monoespaciada |
| `<acronym>` | `<abbr>` |
| `<dir>` | `<ul>` |
| `<applet>`, `<basefont>` | Nada: JavaScript, `<canvas>` o `<video>` según el caso |
| `<strike>` | `<s>` para texto eliminado, o `<del>` para una edición |

## 3. Atributos globales y atributos importantes

Atributos que sirven a cualquier etiqueta y atributos concretos que cambian el comportamiento de una etiqueta. Los `aria-*` solo se usan cuando no hay una etiqueta nativa adecuada.

### Atributos globales

| Atributo | Para qué sirve |
| --- | --- |
| `id` | Identificador único en el documento; destino de `#ancla` y de `for` o `aria-labelledby` |
| `class` | Lista de clases para CSS y JavaScript |
| `title` | Texto de ayuda al pasar el puntero; no es fiable para el teclado ni para móviles |
| `hidden` | Oculta el elemento de la pantalla y del árbol de accesibilidad |
| `lang` | Idioma del contenido, como `es`, `ca`, `en-GB` |
| `dir` | Sentido de lectura: `ltr`, `rtl` o `auto` |
| `tabindex` | `0` lo incluye en el orden de tabulación; `-1` solo permite el foco desde JavaScript; evita valores positivos |
| `data-*` | Datos propios para JavaScript o CSS, como `data-id="42"`, que se lee como `dataset.id` |
| `style` | Estilo en línea; tiene la máxima prioridad y dificulta el mantenimiento |
| `inert` | Hace el elemento y sus descendientes no interactivos (foco, clics y lectura) |
| `translate` | `no` evita que los traductores automáticos cambien el contenido |

### Atributos importantes por etiqueta

| Atributo | Etiquetas | Para qué sirve | Valor o ejemplo |
| --- | --- | --- | --- |
| `alt` | `img`, `area`, `input type="image"` | Texto alternativo que sustituye a la imagen | `alt="Ventas por trimestre"`; `alt=""` si es decorativa |
| `src` | `img`, `script`, `iframe`, `video`, `audio`, `source` | Recurso que se carga | `src="foto.jpg"` |
| `href` | `a`, `link`, `area` | Destino del enlace o del recurso | `href="/contacto"` |
| `for` | `label`, `output` | Asocia el texto al control con ese `id` | `<label for="correo">` con `id="correo"` |
| `name` | `input`, `select`, `textarea`, `button`, `form`, `meta`, `iframe` | Nombre del dato al enviar el formulario | `name="correo"`; en `meta`, `name="description"` |
| `type` | `input`, `button`, `script`, `link`, `source` | Tipo de control o de recurso | `text`, `email`, `number`, `date`, `checkbox`, `radio`, `file`, `search`, `tel`, `url`, `password` |
| `required` | `input`, `select`, `textarea` | Campo obligatorio; el navegador lo valida antes de enviar | Sin valor: `<input required>` |
| `pattern` | `input` de tipo texto, `email`, `tel`, `url`, `password` | Expresión regular que el valor debe cumplir completa | `pattern="[0-9]{5}"`; no hacen falta `^` ni `$` |
| `autocomplete` | `input`, `select`, `textarea`, `form` | Indica al navegador qué dato es, para autocompletar | `email`, `name`, `current-password`, `new-password`, `one-time-code`, `off` |
| `loading` | `img`, `iframe` | Carga diferida: no descarga hasta acercarse a la pantalla | `lazy` o `eager`; no usar `lazy` en la imagen principal |
| `srcset` | `img`, `source` | Varias versiones de una imagen para distintas densidades o anchuras | `srcset="foto-480.jpg 480w, foto-960.jpg 960w"` |
| `sizes` | `img`, `source` | Anchura que ocupará la imagen en pantalla, para elegir la versión | `sizes="(min-width: 40em) 50vw, 100vw"` |
| `controls` | `video`, `audio` | Muestra los controles nativos | Sin valor; sin él no hay forma de pausar ni de regular el volumen |
| `target` | `a`, `form` | Dónde se abre el destino | `_self` (por defecto), `_blank` (pestaña nueva) |
| `rel` | `a`, `link`, `form` | Relación con el destino | `noopener`, `noreferrer`, `nofollow`, `external`, `license`, `stylesheet` (en `link`) |
| `lang` | Global | Idioma del contenido | `lang="es"`; `lang="en-GB"` para un fragmento en inglés |
| `dir` | Global | Sentido de lectura | `ltr`, `rtl`, `auto` |
| `tabindex` | Global | Orden de foco con el teclado | `0`, `-1`; no usar valores positivos |
| `aria-*` | Global | Nombre, estado y relación para tecnologías de apoyo | Ver tabla siguiente |

Los `rel="noopener"` y `rel="noreferrer"` evitan que la página abierta acceda a la original. Los navegadores actuales ya aplican `noopener` por defecto a `target="_blank"`, pero conviene escribirlo por compatibilidad `[comprobar]`.

### Atributos ARIA frecuentes

La primera regla de ARIA (especificación ARIA 1.2, W3C, 2023): si existe una etiqueta HTML nativa que hace lo mismo, usa esa. Un `aria-*` mal puesto es peor que ninguno.

| Atributo | Para qué sirve |
| --- | --- |
| `aria-label` | Nombre accesible cuando no hay texto visible que sirva de nombre |
| `aria-labelledby` | Toma el nombre del texto de otro elemento, indicado por su `id` |
| `aria-describedby` | Añade una descripción secundaria, leída después del nombre |
| `aria-expanded` | `true` o `false`: indica si un menú o acordeón está abierto |
| `aria-pressed` | `true`, `false` o `mixed`: botón de alternancia |
| `aria-current` | `page`: indica la página actual dentro de una navegación |
| `aria-invalid` | `true`: el campo tiene un error de validación |
| `aria-controls` | `id` del elemento que el control abre o modifica |
| `aria-live` | `polite` o `assertive`: anuncia los cambios de una región sin mover el foco |
| `aria-hidden` | `true`: oculta de la tecnología de apoyo; nunca en un elemento que recibe foco |

## 4. Selectores CSS, especificidad y pseudoclases

Cómo se elige el elemento al que se aplica una regla y qué regla gana cuando dos coinciden. La especificidad sigue Selectors Level 4 (W3C, 2022).

### Selectores y especificidad

La especificidad se escribe como tres números (ids, clases y pseudoclases o atributos, elementos y pseudoelementos). Gana el valor mayor, comparado de izquierda a derecha. Con empate, gana la regla que aparece después en el CSS. El estilo en línea (`style`) tiene una cuarta columna delante y siempre gana.

| Selector | Ejemplo | Especificidad | Qué selecciona |
| --- | --- | --- | --- |
| Universal | `*` | (0,0,0) | Todos los elementos |
| Tipo | `article` | (0,0,1) | Elementos de esa etiqueta |
| Clase | `.tarjeta` | (0,1,0) | Elementos con esa clase |
| Id | `#cabecera` | (1,0,0) | El elemento con ese `id` |
| Atributo | `input[type="email"]` | (0,1,1) | Elementos con ese atributo y valor |
| Descendiente | `nav a` | (0,0,2) | Un `a` dentro de un `nav`, a cualquier profundidad |
| Hijo directo | `ul > li` | (0,0,2) | Un `li` que es hijo directo de un `ul` |
| Hermano adyacente | `h2 + p` | (0,0,2) | El `p` inmediatamente después de un `h2` |
| Hermanos generales | `h2 ~ p` | (0,0,2) | Todos los `p` que siguen a un `h2` en el mismo padre |
| Pseudoclase | `a:hover` | (0,1,1) | Un enlace con el puntero encima |
| Pseudoelemento | `p::first-line` | (0,0,2) | La primera línea de un párrafo |
| `:is()` | `:is(h1, h2) + p` | (0,0,2) | Toma la especificidad de su argumento más específico |
| `:where()` | `:where(.tarjeta) p` | (0,0,1) | Siempre vale cero en su parte; útil para bajar la prioridad |
| `:not()` | `p:not(.oculto)` | (0,1,1) | Excluye elementos; toma la especificidad de su argumento |
| `:has()` | `.tarjeta:has(> img)` | (0,1,1) | Elemento que contiene un hijo concreto; toma la especificidad de su argumento |

Ejemplo de empate resuelto por orden: `.boton { color: blue; }` y, más abajo, `.boton { color: red; }` → gana `red`. Pero `#menu .boton` (1,1,0) gana siempre a `.boton` (0,1,0), esté donde esté.

### Pseudoclases útiles

| Pseudoclase | Cuándo coincide |
| --- | --- |
| `:hover` | El puntero está encima; no existe de forma fiable en pantallas táctiles |
| `:focus` | El elemento tiene el foco, por teclado o por ratón |
| `:focus-visible` | El foco debe verse, normalmente por teclado; úsala en lugar de quitar el contorno |
| `:focus-within` | El elemento o cualquier descendiente tiene el foco |
| `:active` | Se está pulsando el elemento |
| `:disabled`, `:enabled` | Control deshabilitado o habilitado |
| `:checked` | Casilla o radio marcado |
| `:required`, `:optional` | Campo con o sin `required` |
| `:valid`, `:invalid` | Campo que cumple o no sus restricciones de validación |
| `:placeholder-shown` | Campo vacío que muestra su texto de ayuda |
| `:first-child`, `:last-child` | Primer o último hijo de su padre |
| `:nth-child(2n + 1)` | Hijos según una fórmula: impares, pares, o `3` para el tercero |
| `:empty` | Elemento sin contenido |
| `:target` | El elemento cuyo `id` coincide con el fragmento de la URL (`#seccion`) |
| `:root` | El elemento `html` |
| `:is()`, `:where()`, `:not()`, `:has()` | Agrupan o excluyen selectores (ver tabla de especificidad) |

### Pseudoelementos útiles

| Pseudoelemento | Qué selecciona |
| --- | --- |
| `::before`, `::after` | Contenido generado antes o después del elemento; necesitan `content` (aunque sea `""`) |
| `::placeholder` | Texto de ayuda de un campo |
| `::marker` | Viñeta o número de un elemento de lista |
| `::selection` | Texto seleccionado por el usuario |
| `::first-line`, `::first-letter` | Primera línea o primera letra de un bloque de texto |
| `::backdrop` | Fondo que aparece detrás de un `dialog` abierto con `showModal()` |
| `::file-selector-button` | Botón del `input type="file"` |

## 5. Propiedades CSS por familia

Propiedades agrupadas por lo que controlan, con los valores que más se usan. No es la lista completa de CSS: si una propiedad no aparece, consulta MDN antes de suponer su comportamiento. El contraste de color debe cumplir WCAG 2.2 (2023): 4.5:1 para texto normal y 3:1 para texto grande, criterio 1.4.3, nivel AA.

### Caja

| Propiedad | Valores frecuentes | Para qué sirve |
| --- | --- | --- |
| `display` | `block`, `inline`, `inline-block`, `flex`, `grid`, `none`, `contents` | Tipo de caja y cómo se coloca respecto a las demás; `none` la quita del diseño |
| `box-sizing` | `border-box`, `content-box` | Si `width` incluye el relleno y el borde; `border-box` es lo habitual |
| `width`, `height` | `auto`, `100%`, `20rem`, `min()`, `max()` | Tamaño de la caja |
| `max-width`, `min-width` | `65ch`, `100%`, `none` | Límites de tamaño; `max-width: 65ch` limita la longitud de línea |
| `margin` | `0 auto`, `1rem`, `0 0 2rem` | Espacio exterior; `auto` en horizontal centra un bloque con ancho |
| `padding` | `1rem`, `0.5rem 1rem` | Espacio interior entre el contenido y el borde |
| `border` | `1px solid currentColor` | Borde; `currentColor` toma el color del texto |
| `border-radius` | `0.5rem`, `50%` | Esquinas redondeadas; `50%` en un cuadrado hace un círculo |
| `box-shadow` | `0 2px 4px #0003` | Sombra de la caja |
| `outline` | `2px solid`, `none` | Contorno de foco; no quitarlo sin dar otra señal visible de foco |
| `overflow` | `visible`, `hidden`, `auto`, `scroll`, `clip` | Qué pasa con el contenido que no cabe |
| `aspect-ratio` | `16 / 9`, `1`, `auto` | Proporción de la caja sin fijar la altura |
| `object-fit` | `cover`, `contain`, `fill` | Cómo encaja una `img` o un `video` en su caja |

### Tipografía

| Propiedad | Valores frecuentes | Para qué sirve |
| --- | --- | --- |
| `font-family` | `system-ui, sans-serif`, `Georgia, serif`, `ui-monospace, monospace` | Lista de fuentes; la última debe ser genérica |
| `font-size` | `1rem`, `clamp(1rem, 0.9rem + 1vw, 1.5rem)` | Tamaño del texto |
| `font-weight` | `400`, `700`, `bold`, `100` a `900` | Grosor del trazo |
| `font-style` | `normal`, `italic` | Cursiva real o simulada |
| `line-height` | `1.5`, `1.6` (sin unidad) | Interlineado; sin unidad se multiplica por el tamaño |
| `letter-spacing` | `0.02em`, `normal` | Espacio entre letras |
| `text-align` | `start`, `end`, `center`, `justify` | Alineación; `start` y `end` respetan el sentido de lectura |
| `text-transform` | `uppercase`, `capitalize`, `none` | Cambia solo la visualización, no el texto del DOM |
| `text-decoration` | `underline`, `none` | Subrayado; no quitar el subrayado de un enlace sin otra señal |
| `text-wrap` | `balance`, `pretty`, `wrap`, `nowrap` | Reparto de líneas en titulares y párrafos |
| `white-space` | `normal`, `nowrap`, `pre` | Cómo se tratan los espacios y los saltos de línea |

### Color

| Propiedad | Valores frecuentes | Para qué sirve |
| --- | --- | --- |
| `color` | `#1a4d8f`, `rgb()`, `hsl()`, `oklch()`, `currentColor` | Color del texto |
| `opacity` | `0` a `1` | Opacidad del elemento y de todos sus hijos; hay que usarla con cuidado |
| `color-scheme` | `light`, `dark`, `light dark` | Permite que controles nativos (campos, barras) sigan el modo oscuro |
| `accent-color` | Un color | Color de casillas, radios y barras nativas |

### Fondo

| Propiedad | Valores frecuentes | Para qué sirve |
| --- | --- | --- |
| `background-color` | Un color, `transparent` | Color de fondo |
| `background-image` | `url()`, `linear-gradient()`, `none` | Imagen o degradado de fondo |
| `background-size` | `cover`, `contain`, `auto`, `100%` | Tamaño de la imagen de fondo |
| `background-position` | `center`, `top left`, `50% 50%` | Posición de la imagen de fondo |
| `background-repeat` | `no-repeat`, `repeat`, `repeat-x` | Repetición de la imagen de fondo |
| `background` | `url(a.jpg) center / cover no-repeat` | Forma abreviada de las anteriores |

### Flex

Flex organiza elementos en una dimensión. El contenedor define el eje principal con `flex-direction`.

| Propiedad | Valores frecuentes | Para qué sirve |
| --- | --- | --- |
| `display` | `flex`, `inline-flex` | Activa flex en el contenedor |
| `flex-direction` | `row`, `column`, `row-reverse` | Eje principal |
| `flex-wrap` | `nowrap`, `wrap` | Si los hijos saltan de línea cuando no caben |
| `justify-content` | `flex-start`, `center`, `space-between`, `space-around` | Reparto en el eje principal |
| `align-items` | `stretch`, `center`, `flex-start`, `baseline` | Alineación en el eje cruzado |
| `align-self` | `auto`, `center`, `stretch` | Alineación de un hijo concreto |
| `gap` | `1rem`, `1rem 2rem` | Separación entre hijos; funciona en flex y en grid |
| `flex` | `1`, `1 1 auto`, `0 0 12rem` | Abreviatura de `flex-grow`, `flex-shrink` y `flex-basis` |
| `order` | Entero (`0`, `-1`, `2`) | Cambia el orden visual; no cambia el orden de tabulación, y WCAG 1.3.2 pide que el orden tenga sentido |

### Grid

Grid organiza elementos en filas y columnas. Úsalo para la maquetación de la página entera o de bloques grandes.

| Propiedad | Valores frecuentes | Para qué sirve |
| --- | --- | --- |
| `grid-template-columns` | `repeat(3, 1fr)`, `200px 1fr`, `repeat(auto-fill, minmax(12rem, 1fr))` | Define las columnas |
| `grid-template-rows` | `auto`, `auto 1fr auto` | Define las filas |
| `grid-template-areas` | `"cab cab" "menu main"` | Dibuja la maquetación con nombres de área |
| `grid-area` | `cab`, `1 / 2 / 3 / 4` | Coloca un elemento en un área con nombre o en sus líneas |
| `grid-column`, `grid-row` | `1 / 3`, `span 2` | Ocupa varias columnas o filas |
| `grid-auto-flow` | `row`, `column`, `dense` | Cómo se colocan los elementos sin posición fija |
| `place-items` | `center`, `start end` | Atajo de `align-items` y `justify-items` |

### Posición

| Propiedad | Valores frecuentes | Para qué sirve |
| --- | --- | --- |
| `position` | `static`, `relative`, `absolute`, `fixed`, `sticky` | Tipo de posicionamiento; `static` es el valor por defecto |
| `top`, `right`, `bottom`, `left` | `0`, `1rem`, `50%` | Desplazamiento desde el borde del bloque contenedor |
| `inset` | `0`, `0 1rem` | Atajo de las cuatro anteriores |
| `z-index` | `1`, `10`, `-1` | Orden de apilado; solo afecta a elementos posicionados (o hijos de flex y grid) |

`position: sticky` necesita un valor de `top`, `bottom`, `left` o `right` para fijar el elemento mientras se desplaza la página.

### Transformación

Las transformaciones no alteran la maquetación de los demás elementos.

| Propiedad | Valores frecuentes | Para qué sirve |
| --- | --- | --- |
| `transform` | `translate(-50%, -50%)`, `rotate(45deg)`, `scale(1.1)`, `skew(10deg)` | Mueve, gira, escala o inclina el elemento |
| `transform-origin` | `center`, `top left` | Punto alrededor del que se transforma |

### Transición

| Propiedad | Valores frecuentes | Para qué sirve |
| --- | --- | --- |
| `transition` | `background-color 200ms ease-out` | Forma abreviada: propiedad, duración, función y retardo |
| `transition-property` | `opacity`, `transform`, `background-color`, `all` | Qué propiedad anima; evitar `all` |
| `transition-duration` | `200ms`, `0.3s` | Cuánto dura |
| `transition-timing-function` | `ease`, `ease-out`, `linear`, `cubic-bezier()` | Curva de aceleración |
| `transition-delay` | `0s`, `100ms` | Espera antes de empezar |

Anima sobre todo `transform` y `opacity`: no obligan al navegador a recalcular la maquetación, y el movimiento es más fluido.

### Animación

| Propiedad | Valores frecuentes | Para qué sirve |
| --- | --- | --- |
| `@keyframes` | `@keyframes aparecer { from {...} to {...} }` | Define los fotogramas de la animación |
| `animation-name` | Nombre de un `@keyframes` | Qué animación aplicar |
| `animation-duration` | `1s`, `300ms` | Duración de un ciclo |
| `animation-iteration-count` | `1`, `infinite` | Cuántas veces se repite |
| `animation-direction` | `normal`, `reverse`, `alternate` | Sentido de cada ciclo |
| `animation-fill-mode` | `none`, `forwards`, `both` | Qué estilo conserva antes y después de la animación |
| `animation-play-state` | `running`, `paused` | Pausa o reanuda la animación |

Con `@media (prefers-reduced-motion: reduce)` se desactivan las animaciones para quien lo pide en su sistema. WCAG 2.2 lo trata en el criterio 2.3.3, de nivel AAA.

### Responsive

| Recurso | Ejemplo | Para qué sirve |
| --- | --- | --- |
| `@media (min-width: 40em)` | `@media (min-width: 40em) { ... }` | Estilos según la anchura del viewport; se escribe de menor a mayor (mobile first) |
| `@media (prefers-color-scheme: dark)` | Bloque con colores oscuros | Modo oscuro según la preferencia del sistema |
| `@container (min-width: 30em)` | Requiere `container-type: inline-size` en el padre | Estilos según la anchura del contenedor, no del viewport |
| `img { max-width: 100%; height: auto; }` | Regla global | Evita que una imagen se salga de su columna |
| `srcset` y `sizes` | Ver tabla de atributos | Imagen de la anchura adecuada |
| `<meta name="viewport">` | Ver documento HTML | Activa el diseño adaptable en móviles |

## 6. Unidades y funciones CSS

Unidades de longitud y tiempo, y funciones que aceptan valores. La diferencia que más errores causa es entre `px` y `rem`: `px` no escala con la preferencia de tamaño de texto del usuario.

### Unidades

| Unidad | Relativa a | Uso frecuente |
| --- | --- | --- |
| `px` | Píxel CSS (no físico) | Bordes finos y valores que no deben escalar; evitar para el texto |
| `em` | El `font-size` del propio elemento (en `font-size`, el del padre) | Espaciado que acompaña al texto |
| `rem` | El `font-size` del elemento `html` | Tamaños de texto y espaciados globales |
| `%` | Depende de la propiedad (normalmente el contenedor) | Anchuras fluidas |
| `vw`, `vh` | 1 % de la anchura o altura del viewport | Elementos a pantalla completa; en móviles puede desbordar |
| `dvh`, `svh`, `lvh` | Viewport dinámico, estático pequeño o grande | Altura en móviles, donde la barra del navegador cambia de tamaño |
| `ch` | Anchura del carácter `0` de la fuente | `max-width: 65ch` para líneas de texto legibles |
| `ex` | Altura de la letra `x` | Poco frecuente; preferir `em` |
| `fr` | Fracción del espacio libre | Solo en `grid-template-columns` y `grid-template-rows` |
| `s`, `ms` | Tiempo | `transition-duration: 200ms` |
| `deg` | Ángulo | `rotate(45deg)` |

### Funciones

| Función | Ejemplo | Para qué sirve |
| --- | --- | --- |
| `calc()` | `calc(100% - 2rem)` | Operaciones; los espacios alrededor de `+` y `-` son obligatorios |
| `min()`, `max()` | `width: min(90%, 40rem)` | Elige el menor o el mayor de los valores |
| `clamp()` | `font-size: clamp(1rem, 0.9rem + 1vw, 1.5rem)` | Valor preferido con mínimo y máximo; tipografía fluida |
| `var()` | `color: var(--texto, #222)` | Usa una variable CSS con valor de respaldo |
| `rgb()`, `hsl()` | `hsl(210 60% 40%)` | Colores por componentes |
| `oklch()` | `oklch(60% 0.15 250)` | Color en un espacio perceptual; útil para contrastes predecibles |
| `color-mix()` | `color-mix(in srgb, #000 20%, #fff)` | Mezcla dos colores en un porcentaje |
| `url()` | `url("fondo.jpg")` | Referencia a un recurso |
| `env()` | `env(safe-area-inset-bottom)` | Valores del sistema, como la zona segura de un móvil con muesca |
| `repeat()`, `minmax()` | `repeat(auto-fill, minmax(12rem, 1fr))` | Columnas repetidas con anchura mínima y máxima en grid |
| `linear-gradient()` | `linear-gradient(to right, #fff, #ddd)` | Degradado como imagen de fondo |

## 7. Métodos y estados HTTP

Métodos que indican la acción y códigos que devuelve el servidor. La semántica viene de RFC 9110 (IETF, 2022). Un método es seguro si no cambia el estado del servidor, e idempotente si repetirlo deja el mismo resultado.

### Métodos

| Método | Cuándo se usa | Seguro | Idempotente | Lleva cuerpo |
| --- | --- | --- | --- | --- |
| `GET` | Leer un recurso | Sí | Sí | No |
| `HEAD` | Lo mismo que `GET`, solo cabeceras; comprobar si existe o si cambió | Sí | Sí | No |
| `POST` | Crear un recurso o enviar un formulario; acciones no repetibles | No | No | Sí |
| `PUT` | Reemplazar un recurso entero por el que llega | No | Sí | Sí |
| `PATCH` | Modificar solo algunos campos de un recurso | No | No garantizado | Sí |
| `DELETE` | Borrar un recurso | No | Sí | Opcional |
| `OPTIONS` | Preguntar qué se permite; el navegador lo envía antes de una petición CORS (preflight) | Sí | Sí | No |

`TRACE` y `CONNECT` existen en la norma, pero no se usan en aplicaciones: los servidores suelen desactivar `TRACE`.

### Códigos de estado

| Código | Nombre | Cuándo aparece | Qué hace el cliente |
| --- | --- | --- | --- |
| `200` | OK | La petición se resolvió y hay cuerpo | Procesa la respuesta |
| `201` | Created | Se creó un recurso | Lee la cabecera `Location` para saber dónde está |
| `204` | No Content | Éxito sin cuerpo, típico de `DELETE` | No espera datos |
| `301` | Moved Permanently | El recurso cambió de dirección para siempre | Guarda la nueva dirección |
| `302` | Found | Redirección temporal | Sigue la nueva dirección sin guardarla |
| `303` | See Other | Tras un `POST`, ir a otra página con `GET` (patrón Post/Redirect/Get) | Pide la nueva URL con `GET` |
| `304` | Not Modified | El recurso no cambió desde la copia que el cliente tiene | Usa su copia en caché |
| `307`, `308` | Temporary y Permanent Redirect | Igual que `302` y `301`, pero conservan el método | Repite el mismo método en la nueva URL |
| `400` | Bad Request | La petición está mal formada | Corrige los datos y reenvía |
| `401` | Unauthorized | Falta autenticación o es inválida | Pide credenciales; lleva `WWW-Authenticate` |
| `403` | Forbidden | Autenticado, pero sin permiso | No reintentar con las mismas credenciales |
| `404` | Not Found | No existe el recurso | Muestra un error o busca otra URL |
| `405` | Method Not Allowed | El recurso existe, pero no admite ese método | Revisa el método; la cabecera `Allow` dice cuáles sí |
| `409` | Conflict | Choca con el estado actual, por ejemplo un nombre duplicado | Muestra el conflicto y deja decidir |
| `410` | Gone | El recurso fue retirado de forma deliberada | No reintentar |
| `413` | Content Too Large | El cuerpo supera el límite del servidor | Envía menos datos o un archivo más pequeño |
| `415` | Unsupported Media Type | El `Content-Type` no es aceptado | Revisa la cabecera y el formato |
| `422` | Unprocessable Content | Sintaxis correcta, pero datos no válidos | Muestra los errores de validación |
| `429` | Too Many Requests | Se superó el límite de peticiones | Espera el tiempo de `Retry-After` |
| `500` | Internal Server Error | Fallo no previsto en el servidor | Reintentar más tarde; avisar si persiste |
| `502`, `504` | Bad Gateway, Gateway Timeout | El proxy recibió una respuesta inválida o no recibió ninguna a tiempo | Reintentar con espera; revisar el servicio de detrás |
| `503` | Service Unavailable | Servicio caído o en mantenimiento | Reintentar tras el tiempo de `Retry-After` |

## 8. Cabeceras HTTP habituales

Cabeceras que viajan con cada petición o respuesta. Están definidas en RFC 9110 (2022) y RFC 9111 (2022) para caché. Las cabeceras de seguridad no son una norma formal de IETF en todos los casos: los nombres y valores de las de seguridad vienen de sus propias especificaciones, como W3C para CSP y Permissions-Policy.

### De petición

| Cabecera | Para qué sirve | Ejemplo |
| --- | --- | --- |
| `Host` | Dominio al que se dirige la petición; obligatoria en HTTP/1.1 | `Host: example.com` |
| `Accept` | Tipos de contenido que el cliente entiende | `Accept: application/json` |
| `Accept-Language` | Idioma preferido de la respuesta | `Accept-Language: es-ES, es;q=0.9` |
| `Authorization` | Credenciales | `Authorization: Bearer <token>` |
| `Content-Type` | Formato del cuerpo que se envía | `Content-Type: application/json` |
| `Cookie` | Cookies que el navegador devuelve al servidor | `Cookie: sesion=abc` |
| `If-None-Match` | Pide el recurso solo si su `ETag` cambió | `If-None-Match: "v3"` |
| `If-Modified-Since` | Pide el recurso solo si cambió tras esa fecha | `If-Modified-Since: <fecha HTTP>` |
| `Origin` | Origen de la página que hace la petición (CORS) | `Origin: https://ejemplo.com` |
| `Referer` | Página desde la que se llegó (con su política de privacidad) | `Referer: https://ejemplo.com/` |
| `Range` | Pide solo una parte del recurso, como en la reanudación de descargas | `Range: bytes=0-1023` |
| `User-Agent` | Identificación del cliente | Navegador o herramienta |

### De respuesta

| Cabecera | Para qué sirve | Ejemplo |
| --- | --- | --- |
| `Content-Type` | Formato del cuerpo; incluye el `charset` | `Content-Type: text/html; charset=utf-8` |
| `Content-Length` | Tamaño del cuerpo en bytes | `Content-Length: 512` |
| `Content-Encoding` | Compresión aplicada | `Content-Encoding: gzip` o `br` |
| `Cache-Control` | Cómo guardar la respuesta en caché | `Cache-Control: max-age=3600` o `no-store` |
| `ETag` | Huella del recurso, para validar la caché | `ETag: "v3"` |
| `Last-Modified` | Última modificación del recurso | Fecha HTTP |
| `Location` | Destino de una redirección o del recurso creado | `Location: /productos/7` |
| `Set-Cookie` | Crea o cambia una cookie | `Set-Cookie: sesion=abc; Secure; HttpOnly; SameSite=Lax` |
| `Retry-After` | Cuándo volver a intentarlo (`429`, `503`) | `Retry-After: 120` |
| `Vary` | Qué cabeceras de la petición cambian la respuesta | `Vary: Accept-Encoding` |
| `WWW-Authenticate` | Qué tipo de autenticación se pide (`401`) | `WWW-Authenticate: Bearer` |
| `Access-Control-Allow-Origin` | Qué orígenes pueden leer la respuesta (CORS) | `Access-Control-Allow-Origin: https://ejemplo.com` |

Atributos de `Set-Cookie`: `Secure` la envía solo por HTTPS, `HttpOnly` impide que JavaScript la lea, `SameSite` limita el envío desde otros sitios, y `Max-Age`, `Path` y `Domain` controlan su duración y alcance.

### De seguridad

| Cabecera | Valor habitual | Para qué sirve |
| --- | --- | --- |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Obliga al navegador a usar HTTPS en ese dominio (RFC 6797, 2012) |
| `Content-Security-Policy` | `default-src 'self'` | Lista de orígenes de los que se permite cargar scripts, estilos e imágenes (W3C CSP Level 3) |
| `X-Content-Type-Options` | `nosniff` | Impide que el navegador adivine el tipo de un recurso |
| `X-Frame-Options` | `DENY` o `SAMEORIGIN` | Impide incrustar la página en un `iframe` ajeno; hoy se prefiere `frame-ancestors` en CSP |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Cuánta información de la URL de origen viaja a otros sitios |
| `Permissions-Policy` | `camera=(), microphone=()` | Qué funciones del navegador (cámara, geolocalización) puede usar la página |
| `Cross-Origin-Opener-Policy` | `same-origin` | Separa la ventana de orígenes ajenos (aislamiento) |
| `Cross-Origin-Resource-Policy` | `same-origin` | Impide que otros sitios carguen tus recursos |

## 9. Tipos MIME frecuentes

Los tipos MIME (IANA) indican al navegador cómo tratar un recurso. Un tipo mal declarado puede hacer que una hoja de estilos no se aplique o que un script se bloquee con `nosniff`.

| Tipo MIME | Extensión habitual | Uso |
| --- | --- | --- |
| `text/html` | `.html` | Documento HTML |
| `text/css` | `.css` | Hoja de estilos |
| `text/javascript` | `.js`, `.mjs` | Script (el tipo `application/javascript` ya no se recomienda) |
| `text/plain` | `.txt` | Texto sin formato |
| `text/csv` | `.csv` | Datos separados por comas |
| `text/markdown` | `.md` | Markdown |
| `application/json` | `.json` | Datos para APIs |
| `application/problem+json` | `.json` | Errores de API según RFC 9457 (2023) |
| `application/xml`, `text/xml` | `.xml` | Documentos XML |
| `application/x-www-form-urlencoded` | (no tiene) | Datos de un formulario enviado con `POST` por defecto |
| `multipart/form-data` | (no tiene) | Formulario con archivos adjuntos |
| `application/pdf` | `.pdf` | Documento PDF |
| `application/zip` | `.zip` | Archivo comprimido |
| `application/octet-stream` | (genérico) | Binario sin tipo conocido; el navegador suele descargarlo |
| `image/png` | `.png` | Imagen sin pérdida con transparencia |
| `image/jpeg` | `.jpg`, `.jpeg` | Fotografía con pérdida |
| `image/webp` | `.webp` | Imagen web comprimida |
| `image/avif` | `.avif` | Imagen web muy comprimida; comprobar soporte del destinatario `[comprobar]` |
| `image/svg+xml` | `.svg` | Gráfico vectorial |
| `font/woff2` | `.woff2` | Fuente web comprimida |
| `audio/mpeg` | `.mp3` | Audio |
| `video/mp4` | `.mp4` | Vídeo |

## 10. Eventos del navegador más usados

Eventos que dispara el navegador y a los que se engancha JavaScript con `addEventListener`. Definidos por el DOM Living Standard y los estándares de UI Events y Pointer Events.

| Evento | Cuándo se dispara | Uso típico |
| --- | --- | --- |
| `click` | Al pulsar y soltar, con ratón, táctil o teclado (Enter o Space en un botón) | Acciones de botones y enlaces |
| `dblclick` | Dos clics seguidos | Edición en línea (con alternativa por teclado) |
| `submit` | Al enviar un formulario | Validar y enviar por JavaScript; llamar a `preventDefault()` |
| `reset` | Al restablecer un formulario | Limpiar estados propios |
| `input` | Cada vez que cambia el valor de un campo | Contadores, búsqueda en vivo |
| `change` | Al confirmar un cambio de valor (al salir del campo en un texto) | Acciones tras elegir una opción |
| `invalid` | Un control no cumple sus restricciones al validar | Mostrar el error en un lugar propio |
| `focus`, `blur` | Un elemento gana o pierde el foco; no burbujean | Mostrar ayudas al enfocar |
| `focusin`, `focusout` | Igual que `focus` y `blur`, pero burbujean | Delegación de eventos en un contenedor |
| `keydown`, `keyup` | Al pulsar y al soltar una tecla | Atajos y navegación con teclado |
| `keypress` | Obsoleto | Usar `keydown` o `beforeinput` |
| `pointerdown`, `pointerup`, `pointermove` | Con cualquier puntero: ratón, lápiz o dedo | Arrastrar y gestos |
| `mouseenter`, `mouseleave` | El puntero entra o sale del elemento; no burbujean | Mostrar un submenú (con alternativa por teclado) |
| `scroll` | El contenido se desplaza | Indicadores de progreso, carga diferida |
| `resize` | Cambia el tamaño de la ventana | Recalcular el diseño con JavaScript |
| `DOMContentLoaded` | El HTML está leído y el DOM construido, sin esperar imágenes | Iniciar scripts que tocan el DOM |
| `load` | La página y sus recursos (imágenes, hojas) han terminado de cargar | Medir la carga completa |
| `visibilitychange` | La pestaña pasa a segundo plano o vuelve | Pausar animaciones o vídeos |
| `online`, `offline` | Cambia la conexión de red | Mostrar el estado sin conexión |
| `hashchange`, `popstate` | Cambia el fragmento de la URL o se navega con el historial | Enrutado en una aplicación de página única |
| `error` | Falla la carga de un recurso o un error no capturado | Registrar fallos |
| `message` | Llega un mensaje de otra ventana o de un `Worker` | Comunicación entre contextos |
| `storage` | Otra pestaña cambia `localStorage` | Sincronizar estado entre pestañas |

## 11. API del DOM y almacenamiento

Métodos y propiedades para leer y cambiar la página desde JavaScript, y para guardar datos en el navegador. Ojo con `innerHTML`: si inserta texto que escribió un usuario, abre la puerta a XSS. Usa `textContent` para texto.

### Selección y cambios en el DOM

| Método o propiedad | Qué hace | Nota |
| --- | --- | --- |
| `document.querySelector(sel)` | Primer elemento que coincide con un selector CSS | Devuelve `null` si no hay ninguno |
| `document.querySelectorAll(sel)` | Lista estática de todos los elementos que coinciden | Se puede recorrer con `forEach` |
| `document.getElementById(id)` | Elemento con ese `id` | Más rápido que `querySelector` para ids |
| `element.closest(sel)` | El ancestro más cercano (o él mismo) que coincide | Útil en delegación de eventos |
| `element.matches(sel)` | Indica si el elemento coincide con el selector | Devuelve `true` o `false` |
| `document.createElement(tag)` | Crea un elemento nuevo sin insertarlo | Luego se añade con `append` |
| `element.append(...nodos)` | Añade al final; acepta texto y elementos | Más seguro que `innerHTML` |
| `element.prepend()`, `before()`, `after()` | Añade al principio, antes o después | Mismas reglas que `append` |
| `element.remove()` | Quita el elemento del DOM | |
| `element.replaceChildren()` | Sustituye todos los hijos | Sin argumentos vacía el elemento |
| `element.textContent` | Lee o escribe el texto, sin interpretar HTML | Opción segura para datos del usuario |
| `element.innerHTML` | Lee o escribe el HTML interno | Peligroso con datos no confiables (XSS) |
| `element.setAttribute(nombre, valor)` | Crea o cambia un atributo | |
| `element.getAttribute(nombre)` | Lee un atributo; `null` si no existe | |
| `element.removeAttribute(nombre)` | Quita un atributo | |
| `element.dataset` | Lee y escribe los `data-*`; `data-id` aparece como `dataset.id` | Los nombres pasan a camelCase |
| `element.classList` | Métodos `add`, `remove`, `toggle(clase, forzar)`, `contains`, `replace` | Preferible a tocar `className` |
| `element.style` | Estilo en línea; propiedades en camelCase (`style.backgroundColor`) | Para cambios puntuales; mejor usar clases |
| `element.hidden` | Propiedad equivalente al atributo `hidden` | |
| `element.inert` | Propiedad equivalente al atributo `inert` | |

### Eventos y red

| Método o propiedad | Qué hace | Nota |
| --- | --- | --- |
| `element.addEventListener(tipo, fn, opciones)` | Registra un manejador de evento | `opciones` admite `once`, `passive` y `signal` |
| `element.removeEventListener(tipo, fn)` | Quita un manejador | Necesita la misma función de referencia |
| `event.preventDefault()` | Cancela la acción por defecto (enviar, navegar) | No funciona en eventos marcados como pasivos |
| `event.stopPropagation()` | Impide que el evento suba a los ancestros | Usarlo pocas veces; complica la depuración |
| `event.target`, `event.currentTarget` | Elemento donde se originó el evento, y el que tiene el manejador | Diferencia clave en delegación |
| `event.key` | Tecla pulsada, como `Enter` o `Escape` | Para atajos de teclado |
| `fetch(url, opciones)` | Petición HTTP; devuelve una promesa con la `Response` | No lanza error en `404` ni en `500`: revisar `response.ok` |
| `response.ok`, `response.status` | `true` si el estado es de 200 a 299; el código numérico | |
| `response.json()` | Lee el cuerpo como JSON; devuelve una promesa | Falla si el cuerpo no es JSON válido |
| `new FormData(form)` | Datos de un formulario listos para `fetch` | |
| `form.reportValidity()` | Muestra los errores de validación nativos | |
| `input.checkValidity()`, `input.validationMessage` | Comprueba la validez; mensaje de error del navegador | |
| `document.cookie` | Lee y escribe cookies sin atributos `HttpOnly` | Las cookies sensibles deben ir con `HttpOnly` desde el servidor |
| `history.pushState(estado, '', url)` | Cambia la URL sin recargar la página | Base de la navegación en aplicaciones de página única |
| `requestAnimationFrame(fn)` | Ejecuta `fn` justo antes del siguiente repintado | Para animaciones con JavaScript |
| `structuredClone(valor)` | Copia profunda de datos sin funciones | Sustituye al truco de JSON en la mayoría de casos |

### Almacenamiento en el navegador

| Método o propiedad | Qué hace | Nota |
| --- | --- | --- |
| `localStorage` | Almacén por origen que sobrevive al cierre del navegador | Solo guarda cadenas; usar `JSON.stringify` y `JSON.parse` |
| `sessionStorage` | Almacén de la pestaña; se borra al cerrarla | Igual que `localStorage` en la API |
| `getItem(clave)` | Lee un valor; `null` si no existe | |
| `setItem(clave, valor)` | Guarda un valor | Si se llena la cuota lanza `QuotaExceededError` |
| `removeItem(clave)` | Borra una clave | |
| `clear()` | Borra todo el almacén del origen | |
| `key(indice)`, `length` | Clave por posición y número de claves | Poco usados |

No guardes tokens de sesión ni contraseñas en `localStorage`: cualquier script de la página puede leerlos, así que un XSS los expone.

## 12. Comandos de terminal, npm, git, curl y psql

Comandos de uso diario. Los ejemplos son para bash en Linux y macOS. En Windows, PowerShell tiene equivalentes con otros nombres. La versión de referencia de npm es la 11, la de Git es la 2.56 y la de psql es la 19, según el [entorno de referencia](Entorno_de_referencia.md).

### Terminal básica

| Comando | Qué hace | Ejemplo |
| --- | --- | --- |
| `pwd` | Muestra la carpeta actual | `pwd` |
| `ls -la` | Lista todo, incluidos los ocultos, con detalles | `ls -la proyecto/` |
| `cd` | Cambia de carpeta; `cd ..` sube una | `cd proyecto` |
| `mkdir -p` | Crea una carpeta y las intermedias | `mkdir -p web/css` |
| `touch` | Crea un fichero vacío o actualiza su fecha | `touch index.html` |
| `cp -r` | Copia un fichero o una carpeta entera | `cp -r web copia/` |
| `mv` | Mueve o renombra | `mv viejo.html nuevo.html` |
| `rm` | Borra un fichero; sin papelera, no hay vuelta atrás | `rm borrador.txt` |
| `rm -r` | Borra una carpeta y su contenido; muy peligroso | `rm -r build/` |
| `cat` | Muestra un fichero entero | `cat index.html` |
| `less` | Muestra un fichero por páginas; `q` sale | `less registro.log` |
| `grep -rn` | Busca texto en carpetas, con número de línea | `grep -rn "viewport" web/` |
| `find` | Busca ficheros por nombre | `find . -name "*.html"` |
| `chmod +x` | Permite ejecutar un fichero | `chmod +x script.sh` |
| `ps aux` | Lista los procesos en marcha | `ps aux \| grep node` |
| `Ctrl+C` | Interrumpe el comando en marcha | Un servidor que no termina |

### npm

| Comando | Qué hace | Ejemplo |
| --- | --- | --- |
| `npm init -y` | Crea un `package.json` con valores por defecto | `npm init -y` |
| `npm install` | Instala las dependencias del `package.json` | `npm install` |
| `npm install paquete` | Añade una dependencia de ejecución | `npm install express` |
| `npm install -D paquete` | Añade una dependencia de desarrollo | `npm install -D eslint` |
| `npm ci` | Instala exactamente lo que dice `package-lock.json`; ideal en integración continua | `npm ci` |
| `npm run script` | Ejecuta un script del apartado `scripts` | `npm run build` |
| `npm test`, `npm start` | Atajos de los scripts `test` y `start` | `npm test` |
| `npx paquete` | Ejecuta una herramienta sin instalarla de forma global | `npx prettier --check .` |
| `npm ls --depth=0` | Lista las dependencias directas instaladas | `npm ls --depth=0` |
| `npm outdated` | Muestra las dependencias con versión nueva | `npm outdated` |
| `npm audit` | Revisa vulnerabilidades conocidas de las dependencias | `npm audit` |
| `npm uninstall paquete` | Quita una dependencia | `npm uninstall lodash` |

### Git

| Comando | Qué hace | Ejemplo |
| --- | --- | --- |
| `git init` | Crea un repositorio en la carpeta actual | `git init` |
| `git clone url` | Copia un repositorio remoto | `git clone https://example.com/repo.git` |
| `git status` | Muestra cambios y el estado de la rama | `git status` |
| `git add` | Prepara cambios para el siguiente commit | `git add index.html` |
| `git commit -m` | Guarda los cambios preparados con un mensaje | `git commit -m "Añade el encabezado"` |
| `git log --oneline --graph` | Historial compacto con ramas | `git log --oneline --graph` |
| `git diff` | Cambios sin preparar; `--staged` muestra los preparados | `git diff --staged` |
| `git switch -c rama` | Crea una rama y cambia a ella | `git switch -c feature/menu` |
| `git switch rama` | Cambia de rama | `git switch main` |
| `git merge rama` | Integra otra rama en la actual | `git merge feature/menu` |
| `git restore fichero` | Descarta cambios sin preparar; no se recupera | `git restore index.html` |
| `git restore --staged fichero` | Saca un fichero del área de preparación sin perder cambios | `git restore --staged index.html` |
| `git stash` | Guarda cambios sin commit para volver a ellos después | `git stash` y luego `git stash pop` |
| `git pull`, `git push -u origin rama` | Trae cambios del remoto; sube la rama y la enlaza | `git push -u origin feature/menu` |
| `git revert commit` | Crea un commit que deshace otro; seguro en ramas compartidas | `git revert a1b2c3d` |
| `git reset --soft HEAD~1` | Deshace el último commit y conserva los cambios | Solo en commits locales |
| `git rebase` | Reescribe la historia; no usarlo en ramas que otros tienen | Evitar en `main` |
| `git tag -a v1.0.0 -m` | Marca una versión | `git tag -a v1.0.0 -m "Primera versión"` |

### curl

| Comando | Qué hace | Ejemplo |
| --- | --- | --- |
| `curl URL` | Descarga el cuerpo de la respuesta | `curl https://example.com` |
| `curl -i URL` | Muestra cabeceras y cuerpo | `curl -i https://example.com` |
| `curl -I URL` | Solo cabeceras (método `HEAD`) | `curl -I https://example.com` |
| `curl -L URL` | Sigue las redirecciones | `curl -L http://example.com` |
| `curl -v URL` | Detalle de la conexión, TLS y cabeceras | Para diagnosticar errores |
| `curl -s -o archivo URL` | Silencioso y guarda en un fichero | `curl -s -o index.html https://example.com` |
| `curl -X POST` | Elige el método | `curl -X DELETE https://example.com/api/1` |
| `curl -H "Cabecera: valor"` | Añade una cabecera | `curl -H "Accept: application/json" URL` |
| `curl -d "datos" URL` | Envía un cuerpo; cambia a `POST` si no se indica otro método | `curl -d "nombre=Ana" URL` |
| `curl --json` | Envía JSON con la cabecera `Content-Type` y el método `POST`; requiere curl 7.82 o posterior (2022) | `curl --json '{"nombre":"Ana"}' URL` |
| `curl -w "%{http_code}\n"` | Imprime el código de estado al final | `curl -s -o /dev/null -w "%{http_code}\n" URL` |
| `curl --max-time segundos` | Límite de tiempo para no quedarse esperando | `curl --max-time 10 URL` |

### psql

Consultas rápidas dentro de `psql`, el cliente de PostgreSQL. Empiezan con barra invertida y no llevan punto y coma.

| Comando | Qué hace | Ejemplo |
| --- | --- | --- |
| `psql -U usuario -d base -h localhost` | Conecta a una base de datos | `psql -U app -d tienda -h localhost` |
| `\l` | Lista las bases de datos | `\l` |
| `\c base` | Cambia a otra base de datos | `\c tienda` |
| `\dt` | Lista las tablas del esquema actual | `\dt` |
| `\dv`, `\di` | Lista vistas e índices | `\di` |
| `\d tabla` | Describe columnas, tipos, claves e índices | `\d clientes` |
| `\dn` | Lista los esquemas | `\dn` |
| `\du` | Lista los roles | `\du` |
| `\df` | Lista las funciones | `\df` |
| `\x` | Alterna la salida en vertical, útil con muchas columnas | `\x` |
| `\timing` | Muestra el tiempo de cada consulta | `\timing` |
| `\i fichero.sql` | Ejecuta un fichero de sentencias | `\i esquema.sql` |
| `\e` | Abre el editor para escribir una consulta larga | `\e` |
| `\h SENTENCIA` | Ayuda de sintaxis de una sentencia SQL | `\h SELECT` |
| `\copy` | Importa o exporta CSV desde el cliente | `\copy clientes TO 'clientes.csv' CSV HEADER` |
| `\conninfo` | Muestra a qué base y con qué usuario estás conectado | `\conninfo` |
| `\q` | Sale de psql | `\q` |

## 13. SQL: sentencias y cláusulas

Sentencias agrupadas por lo que hacen y orden en que se escriben las cláusulas de una consulta. Los ejemplos siguen la sintaxis de PostgreSQL; las diferencias con otros motores se señalan.

### Sentencias por tipo

| Tipo | Sentencia | Qué hace | Ejemplo |
| --- | --- | --- | --- |
| Definición (DDL) | `CREATE TABLE` | Crea una tabla con sus columnas y restricciones | `CREATE TABLE clientes (id integer PRIMARY KEY, nombre text NOT NULL);` |
| Definición (DDL) | `ALTER TABLE` | Cambia la tabla: añade columnas, restricciones o cambia tipos | `ALTER TABLE clientes ADD COLUMN correo text;` |
| Definición (DDL) | `DROP TABLE` | Borra la tabla y sus datos | `DROP TABLE clientes;` |
| Definición (DDL) | `CREATE INDEX` | Crea un índice para acelerar búsquedas | `CREATE INDEX ON clientes (correo);` |
| Definición (DDL) | `TRUNCATE` | Vacía una tabla de golpe, sin pasar fila a fila | `TRUNCATE clientes;` |
| Manipulación (DML) | `INSERT` | Añade filas | `INSERT INTO clientes (nombre) VALUES ('Ana');` |
| Manipulación (DML) | `UPDATE` | Cambia filas que cumplen una condición | `UPDATE clientes SET correo = 'a@x.es' WHERE id = 1;` |
| Manipulación (DML) | `DELETE` | Borra filas que cumplen una condición | `DELETE FROM clientes WHERE id = 1;` |
| Manipulación (DML) | `MERGE` | Inserta, cambia o borra según coincidan filas (PostgreSQL 15 y posteriores) | `MERGE INTO destino USING origen ON ...` |
| Consulta (DQL) | `SELECT` | Lee filas y columnas | `SELECT nombre FROM clientes;` |
| Control (DCL) | `GRANT`, `REVOKE` | Concede o quita permisos a un rol | `GRANT SELECT ON clientes TO lector;` |
| Transacción (TCL) | `BEGIN`, `COMMIT`, `ROLLBACK` | Agrupa cambios: se confirman todos o ninguno | `BEGIN; ... COMMIT;` |
| Transacción (TCL) | `SAVEPOINT` | Punto intermedio al que volver dentro de una transacción | `SAVEPOINT antes_del_cambio;` |

Un `DELETE` o un `UPDATE` sin `WHERE` afectan a todas las filas de la tabla. Compruébalo con un `SELECT` que use la misma condición antes de ejecutarlo.

### Cláusulas de una consulta SELECT, en orden

Así se escriben. El motor las evalúa en otro orden: por eso un alias definido en `SELECT` no se puede usar en `WHERE`, porque `WHERE` se evalúa antes.

| Orden | Cláusula | Para qué sirve | Ejemplo |
| --- | --- | --- | --- |
| 1 | `SELECT` | Columnas o expresiones que devuelve | `SELECT nombre, COUNT(*) AS pedidos` |
| 2 | `FROM` | Tabla o tablas de origen | `FROM clientes c` |
| 3 | `JOIN ... ON` | Une tablas por una condición | `JOIN pedidos p ON p.cliente_id = c.id` |
| 4 | `WHERE` | Filtra filas antes de agrupar | `WHERE c.activo = true` |
| 5 | `GROUP BY` | Agrupa filas por una o más columnas | `GROUP BY nombre` |
| 6 | `HAVING` | Filtra grupos después de agrupar | `HAVING COUNT(*) > 2` |
| 7 | `ORDER BY` | Ordena el resultado; `DESC` para descendente | `ORDER BY pedidos DESC` |
| 8 | `LIMIT`, `OFFSET` | Número de filas a devolver y desde cuál empezar; `LIMIT` es de PostgreSQL y SQLite, el estándar usa `FETCH FIRST` | `LIMIT 10 OFFSET 20` |

Cada `JOIN` más común: `INNER JOIN` devuelve solo las filas con coincidencia en ambas tablas; `LEFT JOIN` conserva todas las de la izquierda y rellena con `NULL` donde no hay coincidencia.

## 14. Atajos de teclado y lector de pantalla

Atajos para moverse por una página o una aplicación sin ratón, y para navegar con un lector de pantalla. Los atajos de lector son los que vienen por defecto; cambian con la configuración y con la versión `[comprobar]`.

### Teclado en el navegador y en la página

| Tecla | Qué hace |
| --- | --- |
| `Tab` | Pasa el foco al siguiente elemento enfocable |
| `Shift+Tab` | Pasa el foco al anterior |
| `Enter` | Activa enlaces y botones |
| `Space` | Activa botones, marca casillas y desplaza la página |
| `Esc` | Cierra un menú, un diálogo o un desplegable |
| Flechas | Mueven dentro de un grupo de radios, un menú o un `select` |
| `Ctrl+L` (`Cmd+L` en macOS) | Pone el foco en la barra de direcciones |
| `F6` | Cambia el foco entre zonas del navegador (barra de direcciones y página) `[comprobar]` |
| `Ctrl+F` (`Cmd+F` en macOS) | Busca texto en la página |
| `Ctrl+más` y `Ctrl+menos` | Aumenta o reduce el zoom; comprueba que la página sigue usable |
| `Ctrl+0` | Restablece el zoom |

Una página que se maneja bien con teclado tiene un orden de `Tab` lógico, un foco siempre visible y ningún elemento que solo responda al ratón.

### Lector de pantalla

| Lector | Acción | Tecla por defecto |
| --- | --- | --- |
| NVDA (Windows) | Siguiente o anterior encabezado | `H` o `Shift+H` |
| NVDA | Encabezado de un nivel concreto | `1` a `6` |
| NVDA | Siguiente región o punto de referencia (`landmark`) | `D` |
| NVDA | Siguiente enlace, campo de formulario, botón, tabla o lista | `K`, `F`, `B`, `T`, `L` |
| NVDA | Lista de elementos de la página | `Insert+F7` |
| NVDA | Cambia entre modo examinar y modo de foco | `Insert+Espacio` |
| JAWS (Windows) | Siguiente encabezado | `H` |
| JAWS | Lista de encabezados | `Insert+F6` `[comprobar]` |
| VoiceOver (macOS) | Navegación por encabezados con el rótor | `VO` es `Control+Opción`; `VO+U` abre el rótor `[comprobar]` |
| VoiceOver | Siguiente encabezado | `VO+Comando+H` `[comprobar]` |

Un lector de pantalla recorre la página por encabezados, regiones, enlaces y campos. Si la estructura del HTML no tiene encabezados ni regiones bien marcados, el usuario tiene que recorrer todo el contenido en orden.

[Volver a la portada del proyecto](../README.md) · [Índice general](README.md)
