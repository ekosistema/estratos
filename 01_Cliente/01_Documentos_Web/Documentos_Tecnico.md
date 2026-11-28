---
title: "Documentos web · Resumen técnico"
description: "El detalle del marcado y del estilo: estructura del documento, etiquetas, formularios, XML, cascada, modelo de caja, Flexbox, Grid, diseño adaptable y publicación."
section: cliente
unit: documentos
unit_n: 1
kind: tecnico
order: 30
revision: 2026-11
estado: borrador
ejecutado: parcial
entorno: "Chrome 156 (navegador integrado), Node 26.13, xmllint, noviembre de 2026"
tags:
  - html
  - css
  - xml
  - formularios
  - maquetacion
---

# Documentos web · Resumen técnico

> **Cómo usar este documento.** No se lee de una tirada. Se consulta por bloques: primero el modelo
> mental, después el bloque de sintaxis que necesites, y al final los procedimientos, que es donde se
> aprende a hacer las cosas en orden.

> **Sobre la ejecución.** El esqueleto, el CSS (hojas de estilo en cascada) de las secciones 6 a 9, el formulario, el XML (lenguaje de marcado extensible) y el cálculo de
> contraste se ejecutaron el 28 de noviembre de 2026 en Chrome 156 con páginas servidas desde `127.0.0.1` y
> con Node 26.13 y `xmllint`. La secuencia de Git de la sección 10.6 se ejecutó con Git 2.56 en un repositorio temporal (init, add, commit, diff, log, restore con `--source`). No se probó: Firefox, el validador web con `curl` (sección 10.2), `npx serve`,
> el rendimiento con red limitada ni ningún lector de pantalla. Por eso `ejecutado` sigue en `parcial`.

## Mapa del documento

1. [Del texto a los píxeles](#1-del-texto-a-los-píxeles)
2. [Estructura del documento HTML](#2-estructura-del-documento-html)
3. [Contenido: texto, listas, enlaces, imágenes y tablas](#3-contenido-texto-listas-enlaces-imágenes-y-tablas)
4. [Formularios](#4-formularios)
5. [XML, SVG y documentos bien formados](#5-xml-svg-y-documentos-bien-formados)
6. [CSS: sintaxis, cascada y especificidad](#6-css-sintaxis-cascada-y-especificidad)
7. [Modelo de caja y tipografía](#7-modelo-de-caja-y-tipografía)
8. [Layout: flujo normal, Flexbox y Grid](#8-layout-flujo-normal-flexbox-y-grid)
9. [Diseño adaptable y consultas de contenedor](#9-diseño-adaptable-y-consultas-de-contenedor)
10. [Procedimientos](#10-procedimientos)
11. [Decisiones técnicas](#11-decisiones-técnicas)
12. [Errores frecuentes y diagnóstico](#12-errores-frecuentes-y-diagnóstico)
13. [Perspectiva profesional](#13-perspectiva-profesional)
14. [Para profundizar](#14-para-profundizar)

---

## 1. Del texto a los píxeles

### 1.1. El camino completo de una página

```text
usuario escribe una direccion
        |
        v
[1] DNS: el nombre se convierte en direccion IP
        |
        v
[2] CONEXION: TCP y TLS (si es https)
        |
        v
[3] PETICION: GET /ruta HTTP/2 + cabeceras
        |
        v
[4] RESPUESTA: 200 OK, Content-Type: text/html, cuerpo
        |
        v
[5] ANALISIS: el HTML se convierte en arbol (DOM)
        |
        v
[6] RECURSOS: CSS, imagenes, fuentes, scripts
        |
        v
[7] ESTILO: cada nodo recibe sus valores calculados
        |
        v
[8] MAQUETA: se calcula posicion y tamano
        |
        v
[9] PINTADO y composicion en pantalla
```

Los pasos 1 a 4 son de la unidad 7 y se explican allí con detalle. Aquí importan del 5 al 9, que es donde
se decide si un documento está bien construido.

### 1.2. Dos árboles, no uno

| Árbol | De dónde sale | Para qué sirve |
| --- | --- | --- |
| DOM (modelo de objetos del documento) | El HTML analizado | Estructura, accesibilidad, JavaScript |
| CSSOM (modelo de objetos de CSS) | Las hojas de estilo aplicables | Valores de estilo de cada nodo |

El navegador cruza los dos: para cada nodo del DOM calcula qué reglas le afectan y con qué valores. Ese
cruce produce el árbol de render, que ya no contiene lo que no se pinta (`display: none`, `head`). Después
calcula la maqueta y pinta.

**Consecuencia práctica.** Un error de anidamiento no aparece donde lo escribes: aparece donde el árbol
resultante coloca el elemento. Por eso se depura mirando el árbol, no el código fuente de la página.

### 1.3. Codificación y tipos MIME

- El documento declara `<meta charset="utf-8">` en los primeros 1024 bytes. Sin eso, una tilde puede
  romper el análisis y arrastrar el resto del documento.
- El servidor debe enviar `Content-Type: text/html; charset=utf-8`. Si el servidor dice una codificación y
  el documento otra, gana la del servidor y aparecen caracteres raros.
- Cada recurso tiene su tipo: `text/css`, `application/javascript`, `image/svg+xml`, `application/json`.
  Un tipo equivocado rompe cosas silenciosamente: un CSS servido como `text/plain` no se aplica en
  algunos navegadores por seguridad.

---

## 2. Estructura del documento HTML

### 2.1. Esqueleto mínimo

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Facturación · Panel de administración</title>
  <meta name="description" content="Panel interno para emitir y consultar facturas.">
  <link rel="stylesheet" href="/estilos/base.css">
  <link rel="icon" href="/favicon.ico" sizes="any">
</head>
<body>
  <a class="salto" href="#contenido">Saltar al contenido</a>
  <header>
    <nav aria-label="Principal">
      <ul>
        <li><a href="/" aria-current="page">Inicio</a></li>
        <li><a href="/facturas">Facturas</a></li>
      </ul>
    </nav>
  </header>
  <main id="contenido">
    <h1>Facturas del trimestre</h1>
    <p>Selecciona un periodo para consultar los importes.</p>
  </main>
  <footer>
    <p>Panel interno. Uso restringido.</p>
  </footer>
</body>
</html>
```

Salida: el árbol del DOM de este documento tiene `html` como raíz, dos hijos (`head` y `body`), y dentro
de `body` cuatro elementos de primer nivel: el enlace de salto, `header`, `main` y `footer` (comprobado con
`document.body.children` en Chrome 156). El `doctype` no es un elemento del árbol y el `head` no se pinta.

### 2.2. Metadatos que importan

| Elemento | Para qué | Error típico |
| --- | --- | --- |
| `title` | Título de pestaña, historial, marcadores, resultado de búsqueda | Repetirlo en todas las páginas |
| `meta name="description"` | Resumen en el resultado de búsqueda | Dejarlo vacío o duplicarlo |
| `meta name="viewport"` | Que el móvil no simule 980 píxeles | Omitirlo y ver la web diminuta |
| `link rel="canonical"` | Evitar contenido duplicado entre URLs | Ponerlo a una URL (localizador uniforme de recursos) distinta de la buena |
| `html lang` | Idioma para lectores de pantalla, guiones y traducción | Ponerlo solo en algunas páginas |
| `link rel="preload"` | Adelantar recursos críticos | Precargar lo que no se usa |

**Decisión.** Usa `title` y `description` únicos por página, escritos a mano, y `lang` en el elemento raíz
siempre: cuestan dos minutos y evitan problemas de indexación, de pronunciación y de traducción
automática que se detectan tarde y se arreglan mal.

### 2.3. Secciones y jerarquía

| Elemento | Papel | Regla |
| --- | --- | --- |
| `header` | Cabecera de la página o de una sección | Puede repetirse |
| `nav` | Bloque de navegación | Etiquétalo si hay más de uno: `aria-label` |
| `main` | Contenido principal | Uno por página |
| `article` | Pieza autónoma (noticia, ficha, comentario) | Tendría sentido fuera de contexto |
| `section` | Agrupación con título | Necesita encabezado propio |
| `aside` | Contenido tangencial | No lo uses como cajón de sastre |
| `footer` | Pie de página o de sección | Puede repetirse |

La jerarquía de encabezados (`h1` a `h6`) es la tabla de contenidos del lector de pantalla. Un salto de
`h1` a `h3` no es ilegal, pero rompe la navegación por encabezados y el estilo suele delatarlo: significa
que falta un nivel.

**Decisión.** Usa un `h1` por página y no elijas el nivel por el tamaño de letra: elige por jerarquía y
ajusta el tamaño con CSS. Si necesitas un título grande que no sea encabezado, es texto normal con estilo.

### 2.4. Atributos globales útiles

| Atributo | Para qué | Cuidado |
| --- | --- | --- |
| `class` | Agrupar para estilizar | No describe significado |
| `id` | Referencia única | No lo uses para estilizar |
| `lang` | Cambiar de idioma dentro del documento | Necesario en citas en otro idioma |
| `dir` | Dirección del texto | Para idiomas de derecha a izquierda |
| `hidden` | Ocultar del render y de accesibilidad | No es lo mismo que `aria-hidden` |
| `tabindex` | Orden de foco | `0` y `-1` casi siempre; positivos, nunca |
| `data-*` | Datos para JavaScript | No sustituye a la semántica |

**Decisión.** Para ocultar algo que no debe verse ni anunciarse, usa `hidden`. Para ocultarlo solo a la
vista pero mantenerlo para lectores de pantalla, usa la clase de texto visualmente oculto. Mezclar las dos
es la causa de campos de formulario que existen para el lector y no para el usuario, o al revés.

---

## 3. Contenido: texto, listas, enlaces, imágenes y tablas

### 3.1. Texto

| Elemento | Uso | No usar para |
| --- | --- | --- |
| `p` | Párrafo | Separar bloques con `br` |
| `strong` | Importancia | Negrita decorativa |
| `em` | Énfasis | Cursiva decorativa |
| `mark` | Resaltado relevante | Subrayado |
| `code` | Fragmento de código | Texto normal monoespaciado |
| `pre` | Texto preformateado | Maquetar |
| `blockquote` | Cita en bloque | Sangría decorativa |
| `abbr` | Abreviatura con `title` | Siglas que ya se explican |
| `time` | Fecha legible por máquina (`datetime`) | Cualquier número |

**Decisión.** Usa `strong` y `em` solo cuando el significado cambie: un lector de pantalla puede anunciar
el énfasis. Si lo que quieres es negrita o cursiva visual, hazlo en CSS con una clase.

### 3.2. Listas

```html
<ul>
  <li>Elemento suelto</li>
  <li>Elemento con sublista
    <ul>
      <li>Subelemento</li>
    </ul>
  </li>
</ul>

<ol start="4" reversed>
  <li>Cuarto</li>
  <li>Tercero</li>
</ol>

<dl>
  <dt>HTTP</dt>
  <dd>Protocolo de transferencia de hipertexto.</dd>
</dl>
```

Salida: el lector de pantalla anuncia «lista de 2 elementos» y, en la anidada, «lista de 1 elemento dentro
del segundo». Un grupo de `div` con viñetas dibujadas no anuncia nada.

**Decisión.** Si el contenido es una enumeración, es una lista, aunque visualmente se muestre en línea o
sin viñetas: el estilo se cambia con CSS (`list-style`, `display: flex`), la semántica no.

### 3.3. Enlaces

| Tipo | Ejemplo | Nota |
| --- | --- | --- |
| Absoluto | `https://ejemplo.com/inicio` | Para otros dominios |
| Relativo a la raíz | `/facturas/2026` | Estable ante cambios de carpeta |
| Relativo al documento | `../datos.csv` | Cuidado al mover ficheros |
| Ancla interna | `#seccion-3` | El destino debe existir |
| Correo | `mailto:hola@ejemplo.com` | Añade `?subject=` con moderación |
| Descarga | `<a href="informe.pdf" download>` | El nombre del enlace debe decir qué se descarga |

El texto del enlace debe tener sentido fuera de contexto: «Descargar el informe de 2026 (PDF, 1,2 MB)»
funciona; «clic aquí» no, porque un lector de pantalla puede listar todos los enlaces seguidos.

**Decisión.** Para acciones dentro de la aplicación usa un enlace si navega a otra URL y un `button` si
ejecuta algo. Un `a` con `href="#"` y un manejador de clic rompe el clic con tecla modificadora, el menú
contextual y el lector de pantalla.

### 3.4. Imágenes

```html
<img src="grafico-ventas-800.avif"
     srcset="grafico-ventas-400.avif 400w, grafico-ventas-800.avif 800w"
     sizes="(min-width: 60rem) 40rem, 100vw"
     width="800" height="400"
     alt="Ventas por trimestre: suben del primer al tercero y bajan en el cuarto."
     loading="lazy" decoding="async">

<img src="separador.svg" alt="">
```

`width` y `height` evitan el salto de maqueta al cargar (el navegador reserva el hueco). `alt` describe la
información; si la imagen es decorativa, va vacío pero presente. `loading="lazy"` se usa en lo que está
fuera de la primera pantalla, no en la imagen principal.

| Formato | Cuándo | Nota |
| --- | --- | --- |
| AVIF (formato de imagen basado en AV1) | Fotografía, máxima compresión | Mejor soporte creciente; ofrece alternativa |
| WebP | Fotografía, compatibilidad amplia | Buen equilibrio |
| SVG | Iconos, logotipos, gráficos | Escala sin pérdida; puede llevar texto accesible |
| PNG (gráficos de red portátiles) | Transparencia con detalle | Pesado para fotografía |
| JPEG (grupo conjunto de expertos en fotografía) | Fotografía heredada | Sustituible por AVIF o WebP |

**Decisión.** Sirve AVIF o WebP con `<picture>` y deja un JPEG o PNG como respaldo solo si el público lo
justifica; declara siempre dimensiones y texto alternativo. Una imagen sin `alt` no es un detalle estético:
es contenido perdido para quien no la ve.

### 3.5. Tablas

```html
<table>
  <caption>Facturación por trimestre (miles de euros)</caption>
  <thead>
    <tr><th scope="col">Trimestre</th><th scope="col">Importe</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Primero</th><td>120</td></tr>
    <tr><th scope="row">Segundo</th><td>145</td></tr>
  </tbody>
</table>
```

`caption` da título, `scope` asocia encabezados con celdas y el lector de pantalla puede anunciar «Importe,
segundo trimestre: 145». Sin `scope`, la relación se adivina y a menudo se adivina mal.

**Decisión.** Usa tabla solo para datos con dos dimensiones. Para maquetar, Grid; para listas de datos en
móvil, una lista de tarjetas con los mismos datos y una tabla solo en pantallas anchas, no una tabla
«responsive» con `display: block` en las celdas, que destruye la semántica.

---

## 4. Formularios

### 4.1. Estructura correcta

```html
<form action="/facturas" method="post" novalidate>
  <fieldset>
    <legend>Datos de la factura</legend>

    <div class="campo">
      <label for="cliente">Cliente</label>
      <input id="cliente" name="cliente" type="text" autocomplete="organization"
             required minlength="2" aria-describedby="cliente-ayuda">
      <p id="cliente-ayuda" class="ayuda">Nombre fiscal completo, como figura en el alta.</p>
    </div>

    <div class="campo">
      <label for="importe">Importe (EUR)</label>
      <input id="importe" name="importe" type="number" inputmode="decimal"
             step="0.01" min="0" required>
    </div>

    <div class="campo">
      <label for="pais">País</label>
      <select id="pais" name="pais">
        <option value="ES">España</option>
        <option value="PT">Portugal</option>
      </select>
    </div>

    <button type="submit">Emitir factura</button>
  </fieldset>
</form>
```

Cada control tiene `label` asociado por `for` e `id`: eso es lo que permite hacer clic en el texto y lo
que anuncia el lector. Un `placeholder` no sustituye a la etiqueta: desaparece al escribir y suele tener
poco contraste.

### 4.2. Tipos de control y validación nativa

| `type` | Comportamiento | Validación nativa |
| --- | --- | --- |
| `text` | Texto libre | `required`, `minlength`, `maxlength`, `pattern` |
| `email` | Teclado con arroba en móvil | Formato básico, no existencia |
| `number` | Acepta números y flechas | `min`, `max`, `step` |
| `date` | Selector de fecha | `min`, `max` |
| `password` | Oculta lo escrito | `minlength` |
| `checkbox` / `radio` | Selección | `required` en grupo |
| `file` | Subida | `accept`, `multiple` |
| `hidden` | Dato no visible | No valida nada |

La validación nativa se activa con `required` o `pattern` y se puede desactivar con `novalidate` en el
formulario para gestionarla con JavaScript. **Nunca sustituye a la del servidor**: cualquiera puede enviar
la petición a mano.

**Decisión.** Deja la validación nativa activa como primera barrera (es gratis y accesible), añade
JavaScript solo para mensajes propios y vuelve a validar en el servidor. Si desactivas la nativa sin poner
otra, el usuario ve un formulario que «no hace nada».

### 4.3. Accesibilidad del formulario

- Agrupa opciones relacionadas con `fieldset` y `legend`; es lo que anuncia el grupo de radios.
- Los errores se asocian al campo con `aria-describedby` y se anuncian con una región viva
  (`role="status"` o `aria-live="polite"`), no solo con un borde rojo.
- El orden del DOM es el orden de tabulación: no lo cambies con `tabindex` positivo.
- Marca los campos obligatorios en el texto de la etiqueta, no solo con un asterisco de color.

---

## 5. XML, SVG y documentos bien formados

### 5.1. Bien formado frente a válido

- **Bien formado**: cumple la gramática XML. Una sola raíz, etiquetas cerradas y anidadas, atributos entre
  comillas, entidades escapadas.
- **Válido**: además cumple un esquema (DTD (definición de tipo de documento) o XML Schema) que declara qué elementos y atributos existen y
  en qué orden.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<factura xmlns="https://ejemplo.com/esquema/factura" numero="2026-0142">
  <cliente nif="B12345678">Talleres Norte, S. L.</cliente>
  <linea cantidad="2" precio="45.00">Filtro de aceite</linea>
  <total moneda="EUR">90.00</total>
</factura>
```

El atributo `xmlns` declara el espacio de nombres: dos esquemas distintos pueden llamar `total` a cosas
distintas sin chocar. Cuando un documento mezcla dos espacios de nombres, el prefijo (`f:total`) indica a cuál pertenece cada
elemento; con un `xmlns` por defecto, como aquí, no hace falta. `xmllint --noout` confirma que el ejemplo está
bien formado.

**Decisión.** Usa XML cuando el contrato lo exija (administración, banca, industria) y JSON (notación de objetos de JavaScript) para todo lo
demás. Si eliges XML, define el esquema y valida contra él en la integración: sin esquema, el documento
«bien formado» puede estar semánticamente mal y descubrirlo en producción.

### 5.2. SVG

SVG es XML que describe formas. Se puede incrustar en HTML de tres maneras:

| Forma | Ventaja | Inconveniente |
| --- | --- | --- |
| `<img src="icono.svg">` | Cacheable, aislado | No se puede estilizar desde fuera |
| SVG en línea | Se estiliza con CSS, accesible | Aumenta el HTML y no se cachea aparte |
| `background-image` | Decorativo y simple | No accesible ni interactivo |

En un SVG informativo, añade `role="img"` y `<title>` dentro del propio SVG; si es decorativo, `aria-hidden="true"`.

---

## 6. CSS: sintaxis, cascada y especificidad

### 6.1. Anatomía de una regla

```css
/* selector de clase + descendiente */
.card > .card__title {
  font-size: clamp(1.1rem, 1rem + 0.4vw, 1.35rem);
  line-height: 1.3;
  color: var(--color-texto);
}
```

Un bloque de declaraciones aplica a los elementos que casan con el selector. Las propiedades se escriben
en `kebab-case`; las personalizadas, con `--`.

### 6.2. Selectores y especificidad

| Selector | Ejemplo | Especificidad |
| --- | --- | --- |
| Tipo | `p` | (0,0,1) |
| Clase | `.aviso` | (0,1,0) |
| Atributo | `[aria-current="page"]` | (0,1,0) |
| Pseudoclase | `:hover`, `:focus-visible` | (0,1,0) |
| Identificador | `#main` | (1,0,0) |
| Universal | `*` | (0,0,0) |
| Combinación | `main .card h2` | (0,1,2) |
| En línea | `style="..."` | gana a todo salvo `!important` |

Las pseudoclases funcionales no cuentan todas como una clase. `:not()`, `:is()` y `:has()` toman la
especificidad de su argumento más específico: `:is(h1, h2)` vale (0,0,1) y `:is(p, #x)` vale (1,0,0) aunque
el elemento case por `p`. `:where()` siempre vale cero. Comprobado en Chrome 156: `:is(p, #nope).a` gana a
`p.a`, y `:where(#nope).a2` pierde frente a `p.a2` escrita después.

**Decisión.** Trabaja con clases y evita identificadores para estilizar. Si una regla no se aplica, mira el
inspector y arregla la causa; añadir `!important` traslada el problema a la siguiente regla y convierte el
CSS en una cadena de excepciones que nadie se atreve a tocar.

### 6.3. Cascada y herencia

Orden de decisión, de mayor a menor peso:

1. Importancia y origen: `!important` del usuario, `!important` del autor, autor, usuario, navegador.
2. Especificidad.
3. Orden de aparición: la última gana.

La herencia solo afecta a propiedades heredables (color, tipografía, `visibility`) y pasa de padre a hijo.
`inherit`, `initial`, `unset` y `revert` permiten controlarla de forma explícita.

```css
:root {
  --color-primario: #1b5e9c;
  --espacio: 1rem;
}

.boton {
  padding: calc(var(--espacio) * 0.5) var(--espacio);
  background: var(--color-primario);
  color: #fff;
}
```

**Decisión.** Usa propiedades personalizadas para lo que se repite (color, espaciado, radios, sombras) y
para el tema claro y oscuro. Un color escrito a mano en veinte sitios es un cambio imposible de hacer bien.

### 6.4. Estructura recomendada de las hojas

| Capa | Contenido | Ejemplo de orden |
| --- | --- | --- |
| Base | Reinicio, tipografía, variables | `base.css` |
| Componentes | Piezas reutilizables | `botones.css`, `tarjetas.css` |
| Layout | Rejillas y contenedores de página | `layout.css` |
| Utilidades | Clases de un solo propósito | `utilidades.css` |

Cuanto más abajo en esa lista, más específico y menos reutilizable. Invertir el orden produce CSS que se
pisa a sí mismo.

---

## 7. Modelo de caja y tipografía

### 7.1. Las cuatro capas

```text
+---------------------------------------+
|  margen                               |
|  +---------------------------------+  |
|  |  borde                          |  |
|  |  +---------------------------+  |  |
|  |  |  relleno                  |  |  |
|  |  |  +---------------------+  |  |  |
|  |  |  |  contenido          |  |  |  |
|  |  |  +---------------------+  |  |  |
|  |  +---------------------------+  |  |
|  +---------------------------------+  |
+---------------------------------------+
```

| Valor de `box-sizing` | `width` incluye |
| --- | --- |
| `content-box` (por defecto) | Solo el contenido |
| `border-box` | Contenido, relleno y borde |

```css
*, *::before, *::after { box-sizing: border-box; }
```

**Decisión.** Pon `border-box` global. Es la única forma de que dos columnas al 50 por ciento con relleno
quepan sin cuentas mentales.

### 7.2. Márgenes que se colapsan

Dos márgenes verticales adyacentes se funden en uno: gana el mayor. No ocurre:

- dentro de Flexbox o Grid;
- si hay relleno, borde o un contexto de formato nuevo (`overflow`, `display: flow-root`);
- entre elementos flotantes o posicionados.

El síntoma es un hueco mayor o menor del esperado entre secciones. El diagnóstico es medir en el inspector,
no añadir `padding` a ciegas.

### 7.3. Tipografía legible

```css
body {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  line-height: 1.6;
  font-size: 1rem;
  text-wrap: pretty;
}

h1, h2, h3 { line-height: 1.2; text-wrap: balance; }

p { max-width: 68ch; }
```

- Entre 45 y 75 caracteres por línea es lo cómodo; `ch` mide el ancho de un cero.
- `line-height` entre 1.4 y 1.7 en texto corrido; menos en titulares.
- No uses `px` para el tamaño base si quieres respetar el zoom del usuario: `rem` parte del tamaño del
  navegador.
- `clamp()` da escala fluida sin saltos.

**Decisión.** Dos tipografías como máximo, una para texto y otra para titulares, y un tamaño base en `rem`.
Cada familia adicional son cientos de kilobytes y una decisión de licencia.

### 7.4. Color y contraste

| Requisito WCAG (pautas de accesibilidad para el contenido web) 2.2, nivel AA | Mínimo |
| --- | --- |
| Texto normal | 4,5:1 |
| Texto grande (24 px, o 18,66 px en negrita) | 3:1 |
| Componentes de interfaz y bordes con significado | 3:1 |
| Indicador de foco | Visible y con contraste suficiente |

El contraste se calcula con la luminancia relativa de los dos colores. Una herramienta lo hace en un
segundo; el ojo no. El modo oscuro no es invertir colores: es definir un tema con sus propios valores.

---

## 8. Layout: flujo normal, Flexbox y Grid

### 8.1. Flujo normal

Los elementos de bloque ocupan el ancho disponible y se apilan; los de línea fluyen con el texto. Es el
comportamiento que hace legible un documento sin CSS. Todo lo demás se construye encima, no en su contra.

### 8.2. Flexbox: una dimensión

```css
.barra {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.barra .acciones { margin-left: auto; }  /* empuja a la derecha */
```

| Propiedad | Dónde | Qué hace |
| --- | --- | --- |
| `flex-direction` | contenedor | Eje principal: `row` o `column` |
| `justify-content` | contenedor | Reparte en el eje principal |
| `align-items` | contenedor | Alinea en el eje cruzado |
| `flex-wrap` | contenedor | Permite salto de línea |
| `gap` | contenedor | Separación entre hijos, sin márgenes |
| `flex` | hijo | Atajo de crecer, encoger y base |
| `order` | hijo | Reordena (cuidado: afecta al orden de foco) |

### 8.3. Grid: dos dimensiones

```css
.galeria {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  gap: 1.5rem;
}

.pagina {
  display: grid;
  grid-template-columns: 16rem 1fr;
  grid-template-areas: "lateral principal";
  gap: 2rem;
}

@media (max-width: 48rem) {
  .pagina {
    grid-template-columns: 1fr;
    grid-template-areas: "principal" "lateral";
  }
}
```

`auto-fit` con `minmax` resuelve la galería sin una sola `@media`: caben tantas columnas como quepan.
`grid-template-areas` hace el diseño legible y lo reordena en móvil sin tocar el HTML.

**Decisión.** Elige Grid cuando el problema tenga filas y columnas a la vez (página, galería, tabla de
datos); Flexbox cuando sea una fila o una columna que reparte espacio (barra, grupo de botones, tarjeta
vertical). Forzar Flexbox para una rejilla obliga a calcular anchos y se rompe al cambiar el contenido.

### 8.4. Posicionamiento

| `position` | Referencia | Uso típico |
| --- | --- | --- |
| `static` | Flujo normal | Por defecto |
| `relative` | Su propia posición | Ajuste fino y contexto para hijos |
| `absolute` | Ancestro posicionado | Insignias, menús, capas |
| `fixed` | Ventana | Cabecera fija (con cuidado en móvil) |
| `sticky` | Contenedor con desplazamiento | Cabeceras de tabla, índices laterales |

Un `absolute` sin ancestro posicionado se coloca respecto al bloque inicial: el síntoma es un elemento que
aparece en la esquina de la página. Y `z-index` solo funciona entre elementos del mismo contexto de
apilamiento: crear uno nuevo con `transform` o `filter` cambia el resultado.

---

## 9. Diseño adaptable y consultas de contenedor

### 9.1. Puntos de ruptura por contenido

```css
/* móvil primero: la base es el caso estrecho */
.rejilla { display: grid; grid-template-columns: 1fr; gap: 1rem; }

@media (min-width: 40rem) {           /* 640 px */
  .rejilla { grid-template-columns: repeat(2, 1fr); }
}

@media (min-width: 64rem) {           /* 1024 px */
  .rejilla { grid-template-columns: repeat(3, 1fr); }
}
```

Los valores salen de dónde el contenido se rompe, no de un catálogo de dispositivos. Se escribe móvil
primero porque el caso estrecho es el más restrictivo y obliga a priorizar.

### 9.2. Consultas de contenedor

```css
.tarjeta { container-type: inline-size; }

@container (min-width: 30rem) {
  .tarjeta__cuerpo { display: grid; grid-template-columns: 8rem 1fr; }
}
```

El componente responde al hueco donde vive, no a la ventana. La consulta estiliza a los descendientes del
contenedor, nunca al propio contenedor: con la regla sobre `.tarjeta` el `display` se quedaba en `block` con
600 píxeles de ancho (comprobado en Chrome 156), por eso aquí hay un elemento interior. Es la diferencia entre un componente
reutilizable y uno que solo funciona en la columna para la que se diseñó.

### 9.3. Imágenes y medios adaptables

```css
img, video { max-width: 100%; height: auto; }
```

`srcset` y `sizes` eligen la resolución adecuada; `picture` permite cambiar de formato o de recorte. Sin
esto, un móvil descarga la imagen de escritorio completa.

### 9.4. Impresión

```css
@media print {
  nav, .acciones, .salto { display: none; }
  body { color: #000; background: #fff; font-size: 11pt; }
  a[href^="http"]::after { content: " (" attr(href) ")"; }
}
```

Un documento pensado para imprimir oculta navegación, quita fondos y muestra las URL de los enlaces. Es
la misma hoja con otra presentación: esa es la ventaja de separar estructura y estilo.

---

## 10. Procedimientos

### 10.1. Crear la estructura de un sitio

1. Crea la carpeta del proyecto y, dentro, `index.html`, `estilos/` y `recursos/`.
2. Escribe el esqueleto con `doctype`, `lang`, `charset`, `viewport` y `title`.
3. Marca la cabecera, la navegación, el contenido principal y el pie con sus elementos semánticos.
4. Añade el enlace de salto al contenido como primer elemento del `body`.
5. Comprueba la jerarquía de encabezados: un `h1`, sin saltos.
6. Enlaza la hoja de estilos con ruta relativa.
7. Abre el documento con el servidor local (no con `file://`) para que las rutas absolutas funcionen.

```bash
npx serve .          # sirve el directorio actual en http://localhost:3000
```

### 10.2. Validar y auditar

```bash
# Validación del marcado (servicio del W3C)
curl -s -H "Content-Type: text/html; charset=utf-8" \
     --data-binary @index.html \
     "https://validator.w3.org/nu/?out=json" | head -40
```

Esperado: `{"messages":[]}` cuando no hay errores. Cada mensaje trae línea y columna; se corrige de arriba
abajo porque un error de anidamiento genera una cascada de avisos.

### 10.3. Medir el contraste de un color

```text
Fórmula: (L1 + 0,05) / (L2 + 0,05), con L la luminancia relativa
L = 0,2126 R + 0,7152 G + 0,0722 B, con cada canal linealizado
```

En la práctica se usa el inspector del navegador o una extensión: muestra el ratio y el nivel que cumple.
Si el texto es `#777` sobre `#fff`, el ratio es 4,48:1 y **no** cumple AA para texto normal por muy poco.
Es el error más frecuente de las plantillas descargadas.

### 10.4. Comprobar el rendimiento inicial

1. Abre las herramientas de desarrollo, pestaña de red, y recarga con caché desactivada.
2. Anota el número de peticiones, el peso total y el tiempo hasta el primer render.
3. Repite con la red limitada a «Fast 3G»: es donde se ve el problema real.
4. Revisa qué recursos bloquean el render (CSS y scripts en `head` sin `defer`).
5. Comprime imágenes, sirve el CSS crítico y difiere el resto.

### 10.5. Publicar un sitio estático

```text
sitio/
+-- index.html
+-- 404.html
+-- estilos/base.css
+-- recursos/
+-- robots.txt
+-- sitemap.xml
```

`robots.txt` en la raíz, `sitemap.xml` con las URL públicas y una página `404` propia. Si se publica en un
servicio de alojamiento estático, se arrastra la carpeta y se configura el dominio; si se publica en un
servidor propio, se copia a la raíz del servidor web y se comprueban permisos y tipo MIME (tipos de medios de Internet).

### 10.6. Terminal y Git básicos

Todo lo anterior se hace con un editor y una terminal. La terminal es una ventana donde escribes una orden
y el sistema responde con texto. Siempre trabaja dentro de una carpeta, la carpeta actual, y la mayoría de
los fallos de un principiante son órdenes lanzadas desde la carpeta equivocada.

| Quieres | Orden | Nota |
| --- | --- | --- |
| Saber dónde estás | `pwd` | En PowerShell también vale `Get-Location` |
| Ver qué hay | `ls` | Con `ls -a` salen los ficheros ocultos, como `.git` |
| Entrar en una carpeta | `cd estilos` | `cd ..` sube un nivel |
| Crear una carpeta | `mkdir estilos` | |
| Crear un fichero vacío | `touch index.html` | En PowerShell: `New-Item index.html` |

Git guarda el historial de una carpeta como una serie de instantáneas llamadas confirmaciones (*commits*).
Sirve para tres cosas: volver a un estado anterior, ver qué cambió y cuándo, y trabajar sin miedo a romper
lo que ya funcionaba. Un cambio pasa por tres sitios: el directorio de trabajo (tus ficheros), el área de
preparación (lo que irá en la próxima confirmación) y el historial.

```text
 directorio de trabajo        area de preparacion          historial
 (editas aqui)                (git add)                    (git commit)
 +------------------+  add   +------------------+  commit +-----------+
 | index.html       | -----> | index.html       | ------> | f8428a3   |
 | estilos/base.css |        |                  |         | 9f181bf   |
 +------------------+        +------------------+         +-----------+
```

Primera vez en una máquina, una sola vez:

```bash
git config --global user.name "Tu nombre"
git config --global user.email "tu-correo@example.com"
```

Ciclo de trabajo, el mismo en todas las unidades:

```bash
git init -b main                 # convierte la carpeta en repositorio (una vez)
git status --short               # qué cambió: ?? sin seguir, M modificado
git add index.html estilos       # prepara estos cambios
git commit -m "Crea la estructura del sitio"
git diff                         # qué cambió desde la última confirmación
git log --oneline                # historial, una línea por confirmación
git restore index.html           # descarta los cambios sin confirmar de un fichero
```

Tres reglas para empezar:

- Un mensaje de confirmación dice qué cambia y por qué, en una línea y en imperativo.
- `.gitignore` lista lo que no debe entrar en el historial: `node_modules/`, ficheros de entorno con claves
  y carpetas generadas. Una clave confirmada una vez queda en el historial aunque la borres después.
- `git restore` y `git reset --hard` descartan trabajo sin confirmar y no se pueden deshacer. Antes de
  usarlos, mira `git status`.

Aquí no se tratan las ramas, las fusiones, las etiquetas ni los ganchos: son de la unidad 7, en
[Git: ramas, fusiones, etiquetas y ganchos](../../03_Implantacion/07_Despliegue_Operacion/Despliegue_Tecnico_Parte2.md).

---

## 11. Decisiones técnicas

### 11.1. ¿Un solo CSS o varios ficheros por capa?

- **Opciones.** Un `estilos.css` único, o varios enlazados por capa (base, componentes, layout).
- **Criterio.** Tamaño del proyecto y número de personas. Hasta unas 800 líneas, un fichero es más simple.
  A partir de ahí, separar por capa reduce conflictos y facilita encontrar las reglas.
- **Coste de equivocarse.** Un fichero de 4000 líneas con `!important` en cascada se convierte en código
  que nadie modifica; separar tarde obliga a una refactorización con riesgo de regresión visual.

### 11.2. ¿Grid o Flexbox para la rejilla principal?

- **Opciones.** Grid con áreas nombradas, o Flexbox con `flex-wrap`.
- **Criterio.** Si hay dos dimensiones y el diseño cambia de orden entre pantallas, Grid. Si es una fila
  que reparte espacio, Flexbox.
- **Coste de equivocarse.** Con Flexbox, los saltos de línea dejan columnas desiguales y hay que fijar
  anchos; con Grid mal usado, el contenido desborda porque las pistas no se adaptan al contenido.

### 11.3. ¿Validación nativa o JavaScript?

- **Opciones.** Solo nativa, nativa más mensajes propios, o validación completamente propia.
- **Criterio.** Nativa siempre; mensajes propios cuando el diseño lo exige; validación propia solo si hay
  reglas que el navegador no puede expresar (comparar dos campos, por ejemplo).
- **Coste de equivocarse.** Una validación propia mal hecha pierde el anuncio al lector de pantalla y el
  foco en el campo erróneo, y suele olvidar la validación del servidor.

### 11.4. ¿Cuándo pasar a un marco de cliente?

- **Opciones.** HTML y JavaScript del navegador, componentes web, o un marco con enrutado en cliente.
- **Criterio.** Si la mayor parte de la navegación es entre pantallas con estado compartido y muchas
  actualizaciones parciales, un marco ahorra trabajo. Si el sitio es sobre todo contenido con zonas
  interactivas, el marco añade peso y complejidad sin resolver nada.
- **Coste de equivocarse.** Adoptar un marco para un sitio informativo duplica el JavaScript y complica el
  renderizado inicial; rechazarlo en una aplicación con decenas de vistas dispersa el estado por todas
  partes.

---

## 12. Errores frecuentes y diagnóstico

| Síntoma | Causa probable | Comprobación | Arreglo |
| --- | --- | --- | --- |
| Tildes y eñes salen raras | Codificación distinta entre servidor y documento | Cabecera `Content-Type` frente a `meta charset` | Unificar en UTF-8 (codificación Unicode de 8 bits) |
| El CSS no se aplica | Ruta mal, tipo MIME incorrecto o caché | Pestaña de red: código 404 o tipo `text/plain` | Corregir ruta y tipo, recargar sin caché |
| Una regla no gana | Especificidad u orden | Inspector: qué regla aparece tachada | Subir especificidad con una clase, no con `!important` |
| Dos columnas al 50 por ciento desbordan | `box-sizing: content-box` con relleno | Inspector: ancho calculado | `border-box` global |
| Hueco vertical mayor del esperado | Márgenes colapsados | Medir en el inspector | `gap`, relleno o `flow-root` |
| Un `absolute` aparece en la esquina | Ningún ancestro posicionado | Inspector: contenedor de referencia | `position: relative` en el padre |
| La página se ve diminuta en móvil | Falta `meta viewport` | Ver el HTML de la cabecera | Añadir la etiqueta |
| Salto de maqueta al cargar imágenes | Falta `width` y `height` | Inspector de red y de maqueta | Declarar dimensiones |
| Formulario que «no hace nada» | `novalidate` sin validación propia | Consola y atributos | Quitar `novalidate` o implementar mensajes |
| Lector de pantalla lee «botón» dos veces | Icono con texto dentro del botón | Árbol de accesibilidad | `aria-hidden` en el icono |
| Contraste insuficiente en el pie | Texto gris sobre gris | Inspector de contraste | Oscurecer o aclarar el color |

---

## 13. Perspectiva profesional

**Coste.** El marcado semántico cuesta lo mismo que el marcado con `div`: la diferencia es saber qué
etiqueta usar. La deuda aparece después, cuando hay que añadir accesibilidad, buscadores o una aplicación
encima.

**Riesgo.** Una web inaccesible en el sector público es un incumplimiento normativo, no un defecto de
calidad. En el sector privado, desde 2025 muchas actividades de consumo están cubiertas por la normativa
europea de accesibilidad. Y el contenido duplicado o mal titulado afecta a la visibilidad, que es dinero.

**Mantenimiento.** El CSS sin criterio es la parte que más rápido envejece: cada cambio exige tocar cinco
sitios. Las propiedades personalizadas y una separación por capas son la diferencia entre un cambio de
color en un minuto y una tarde de pruebas.

**Cumplimiento.** Al publicar hay que decidir qué cookies se ponen (y pedir consentimiento para las no
necesarias), qué datos personales se recogen, qué licencia tienen las imágenes y las tipografías, y dónde
está el aviso legal. Nada de eso es CSS, pero todo se rompe en la misma entrega.

---

## 14. Para profundizar

- WHATWG (grupo que mantiene el estándar vivo de HTML), HTML Living Standard (actualización continua) `[comprobar enlace]`.
- W3C, CSS Snapshot y especificaciones por módulo `[comprobar enlace]`.
- MDN Web Docs (documentación web de Mozilla), referencia de HTML, CSS y API (interfaz de programación de aplicaciones) del DOM `[comprobar enlace]`.
- W3C, WCAG 2.2 (2023).
- WebAIM, contraste y accesibilidad de formularios `[comprobar enlace]`.
- W3C, validador de marcado y de CSS `[comprobar enlace]`.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
