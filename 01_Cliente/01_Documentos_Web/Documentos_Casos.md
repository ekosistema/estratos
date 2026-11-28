---
title: "Documentos web · Casos prácticos resueltos"
description: "Siete casos de marcado y estilo resueltos paso a paso, con rúbrica de diez puntos: estructura semántica, cascada, caja, rejilla adaptable, formulario accesible, publicación y XML."
section: cliente
unit: documentos
unit_n: 1
kind: casos
order: 50
revision: 2026-11
estado: borrador
ejecutado: parcial
entorno: "Chrome 156 (navegador integrado), Node 26.13, noviembre de 2026"
tags:
  - html
  - css
  - casos
  - maquetacion
  - accesibilidad
---

# Documentos web · Casos prácticos resueltos

> **Cómo usar esto.** Cada caso trae enunciado, lo que se pide, solución y una rúbrica de diez puntos.
> Resuélvelo primero sin mirar la solución y puntúate. Lo que más enseña es **justificar** cada decisión:
> una respuesta correcta sin razón no sirve en un trabajo real.

> **Sobre la ejecución.** Los casos 2, 3 y 5 se reprodujeron el 28 de noviembre de 2026 en Chrome 156 con
> páginas locales, y los cálculos del caso 3 se midieron en el navegador. Los casos 1, 4, 6 y 7 no producen una
> salida medible: se revisaron por lectura, el caso 6 no se midió con Lighthouse y el caso 7 no se pasó por un analizador XML. Por eso `ejecutado` sigue
> en `parcial`.

Los siete casos recorren la unidad: estructura semántica, cascada, modelo de caja, rejilla adaptable,
formulario accesible, publicación con metadatos y XML. Los casos 3, 5 y 7 son de depuración: hay un síntoma y hay
que llegar a la causa. El caso 6 integra el marcado, el estilo y la entrega.

---

## Caso 1. Del boceto a la estructura

**Nivel: 1**

**Enunciado.** Una academia quiere una página de curso. El boceto tiene: barra superior con el nombre y
tres enlaces (Inicio, Cursos, Contacto); una cabecera con el título del curso y una frase; un bloque
principal con la descripción en cuatro párrafos y una lista de requisitos; una barra lateral con el precio
y un botón de matrícula; y un pie con el aviso legal.

**Se pide.**

1. Escribe la estructura con elementos semánticos: el significado no puede depender de las clases, que
   solo sirven para el estilo.
2. Justifica por qué usas cada elemento y por qué no otros.
3. Di qué dos elementos cambian si la página se incrusta como artículo en un blog.

**Solución.**

```html
<body>
  <a class="salto" href="#contenido">Saltar al contenido</a>
  <header>
    <p class="marca">Academia Norte</p>
    <nav aria-label="Principal">
      <ul>
        <li><a href="/">Inicio</a></li>
        <li><a href="/cursos">Cursos</a></li>
        <li><a href="/contacto">Contacto</a></li>
      </ul>
    </nav>
  </header>

  <main id="contenido">
    <article>
      <header>
        <h1>Curso de desarrollo web</h1>
        <p>Ocho semanas para construir y publicar tu primera aplicación.</p>
      </header>

      <section aria-labelledby="descripcion">
        <h2 id="descripcion">Descripción</h2>
        <p>...</p>
      </section>

      <section aria-labelledby="requisitos">
        <h2 id="requisitos">Requisitos</h2>
        <ul>
          <li>Ordenador con navegador actualizado</li>
          <li>Ganas de escribir código todas las semanas</li>
        </ul>
      </section>
    </article>

    <aside aria-labelledby="matricula">
      <h2 id="matricula">Matrícula</h2>
      <p><strong>480 EUR</strong></p>
      <a class="boton" href="/matricula">Solicitar plaza</a>
    </aside>
  </main>

  <footer>
    <p><a href="/aviso-legal">Aviso legal</a></p>
  </footer>
</body>
```

Justificación: `header` y `footer` son cabecera y pie; `nav` con `aria-label` porque es la navegación
principal; `main` porque hay un contenido dominante y solo uno; `article` porque la ficha del curso tiene
sentido por sí sola; dos `section` con su encabezado porque agrupan contenido relacionado; `aside` porque
la matrícula es tangencial al texto; el enlace de salto porque quien navega con teclado no debería
atravesar el menú en cada página.

Si la página se incrusta en un blog, `header` y `footer` dejan de ser de página y pasan a ser del
`article`, y el `main` desaparece: el contenido incrustado no es el principal de la página anfitriona.

**Rúbrica (10 puntos).** Estructura (anidada, navegación con lista y etiqueta, enlace de salto): 5 puntos.
Justificación de cada elemento, en especial `main` y `article`: 3 puntos. Respuesta sobre la incrustación: 2
puntos.

**Comentario.** El error habitual es usar `section` para todo y quedarse sin `main`. Otro: poner el precio
dentro del `article`, con lo que el lector de pantalla lo lee al final de un texto largo.

---

## Caso 2. La regla que no se aplica

**Nivel: 1**

**Enunciado.** Este CSS (hojas de estilo en cascada) debería pintar de azul el enlace activo del menú y no lo hace.

```html
<nav id="menu" class="nav">
  <a href="/cursos" class="nav__enlace activo">Cursos</a>
</nav>
```

```css
#menu a { color: #333; }
.nav__enlace.activo { color: #1b5e9c; }
a:hover { color: #000; }
```

**Se pide.** Explicar por qué no se aplica el azul, calcular la especificidad de las tres reglas y
proponer dos arreglos, uno de ellos sin tocar el HTML (lenguaje de marcado de hipertexto).

**Solución.**

Especificidades: `#menu a` es (1,0,1); `.nav__enlace.activo` es (0,2,0); `a:hover` es (0,1,1). Gana la
primera, porque un identificador pesa más que cualquier número de clases.

```text
#menu a              -> 1 id, 0 clases, 1 elemento  = (1,0,1)  GANA
.nav__enlace.activo  -> 0 ids, 2 clases, 0 elementos = (0,2,0)
a:hover              -> 0 ids, 1 clase, 1 elemento   = (0,1,1)
```

Arreglo 1, sin tocar el HTML: cambiar el selector de la regla general a `.nav a`, que queda (0,1,1) y
pierde contra (0,2,0).

```css
.nav a { color: #333; }
.nav__enlace.activo { color: #1b5e9c; }
```

Arreglo 2, también sin tocar el HTML: dejar el identificador para JavaScript y estilizar por clase.

```css
nav a { color: #333; }
```

Lo que **no** se hace: `color: #1b5e9c !important`. Funciona hoy y crea una excepción que habrá que
repetir en el siguiente conflicto.

**Rúbrica (10 puntos).** Explicación de por qué no se aplica el azul y de qué regla gana: 3 puntos. Cálculo
correcto de las tres especificidades: 4 puntos. Dos arreglos válidos y razón de no usar `!important`: 3 puntos.

**Comentario.** El identificador en el CSS es deuda: una vez que estilizas con él, cualquier componente
reutilizable necesita otro identificador o un `!important`.

---

## Caso 3. Dos columnas que no caben

**Nivel: 2. Depuración**

**Enunciado.** Este maquetado debería dar dos columnas iguales y la segunda salta de línea. El inspector
dice que la primera caja mide 566 píxeles en un contenedor de 1000.

```html
<div class="fila">
  <div class="columna">Producto</div>
  <div class="columna">Precio</div>
</div>
```

```css
.fila { width: 1000px; }
.columna {
  width: 50%;
  padding: 2rem;
  border: 1px solid #ccc;
  display: inline-block;
  box-sizing: content-box;
}
```

**Se pide.** Diagnosticar con números, corregir y explicar qué cambia si el contenedor no tiene ancho fijo.

**Solución.**

Cada columna mide 500 de contenido más 64 de relleno (2rem = 32 px por lado) más 2 de borde: 566 px (medido
en Chrome 156). Dos columnas de 566 no caben en 1000, así que la segunda baja. Además, `inline-block` añade el
espacio en blanco entre etiquetas, unos 4 px más: con `border-box` y `width: 50%` las cajas miden 500, pero
500 + 500 + el espacio no caben en 1000 y la segunda baja igualmente (también medido).

```css
.fila { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.columna { padding: 2rem; border: 1px solid #ccc; box-sizing: border-box; }
```

Con `border-box`, el ancho declarado incluye relleno y borde. Con Grid, el espacio entre columnas lo pone
`gap` y desaparece el hueco del `inline-block`. Si el contenedor no tiene ancho fijo, `1fr 1fr` reparte el
disponible y el resultado sigue siendo correcto. Quedarse en `inline-block` con `width: 50%` no basta ni con
`border-box`, por el espacio en blanco; con `display: flex` (o con las cajas sin espacio entre etiquetas)
sí cabrían.

**Rúbrica (10 puntos).** Diagnóstico con números (ancho real, `content-box` y hueco de `inline-block`): 5
puntos. Corrección con Grid, o con `border-box` y `display: flex`: 3 puntos. Explicación del caso sin
ancho fijo: 2 puntos.

**Comentario.** Este caso es el 80 por ciento de los «no me cabe» de un proyecto real. Antes de tocar
nada, mira el modelo de caja en el inspector: los números están ahí.

---

## Caso 4. Un formulario que nadie puede rellenar

**Nivel: 2**

**Enunciado.** Un formulario de contacto usa `placeholder` en lugar de etiquetas, agrupa los campos en
`div`, marca los errores con borde rojo y no deja enviar si falta algo. Al probarlo con teclado, el foco
salta del primer campo al botón; con lector de pantalla, los campos se anuncian como «cuadro de edición»
sin nombre.

**Se pide.** Reescribir el formulario, explicar los cuatro fallos y decir qué validación falta.

**Solución.**

```html
<form action="/contacto" method="post">
  <fieldset>
    <legend>Datos de contacto</legend>

    <div class="campo">
      <label for="nombre">Nombre</label>
      <input id="nombre" name="nombre" type="text" autocomplete="name"
             required minlength="2" aria-describedby="nombre-error">
      <p id="nombre-error" class="error" role="alert" hidden>
        Escribe tu nombre, al menos dos letras.
      </p>
    </div>

    <div class="campo">
      <label for="correo">Correo electrónico</label>
      <input id="correo" name="correo" type="email" autocomplete="email"
             required aria-describedby="correo-ayuda">
      <p id="correo-ayuda" class="ayuda">Solo lo usamos para responderte.</p>
    </div>

    <button type="submit">Enviar</button>
  </fieldset>
</form>
```

Fallos y arreglos:

1. Sin `label` asociado, el campo no tiene nombre accesible: `for` e `id`.
2. `placeholder` como etiqueta desaparece al escribir y suele tener contraste bajo: etiqueta visible.
3. El foco saltaba al botón porque había `tabindex` positivos o porque los campos estaban ocultos con
   `display: none`: se corrige quitando `tabindex` y usando `hidden` solo cuando corresponda.
4. Error solo visual: se asocia con `aria-describedby` y se anuncia con `role="alert"`; el foco se mueve al
   primer campo con error.
5. Falta la validación del servidor: el `required` y el `type="email"` se saltan con una petición manual.

**Rúbrica (10 puntos).** Formulario reescrito (etiquetas asociadas y mensajes de error accesibles): 5
puntos. Explicación de los cuatro fallos, incluido el del foco: 3 puntos. Validación que falta, la del
servidor: 2 puntos.

**Comentario.** Un formulario accesible no es más largo: es el mismo con dos atributos por campo. Lo que
ocupa líneas es el mensaje de error, y ese también hace falta sin lector de pantalla.

---

## Caso 5. La insignia que aparece en la esquina

**Nivel: 2. Depuración**

**Enunciado.** En una ficha de producto, la insignia «Oferta» debe quedar arriba a la derecha de la
imagen. En su lugar aparece en la esquina superior derecha de la ventana, lejos de la ficha, que está
centrada en un ancho de 40 rem.

```html
<article class="ficha">
  <img src="producto.jpg" alt="Botella térmica de acero, un litro">
  <span class="insignia">Oferta</span>
  <h1>Botella térmica</h1>
</article>
```

```css
.ficha { margin: 2rem auto; max-width: 40rem; }
.insignia {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: #c62828;
  color: #fff;
  padding: 0.25rem 0.5rem;
}
```

**Se pide.** Explicar por qué se sale de la ficha y corregir sin mover la insignia en el HTML más de lo necesario.

**Solución.**

`position: absolute` busca el ancestro posicionado más cercano. Ninguno de los padres lo está, así que se
coloca respecto al bloque contenedor inicial, que tiene el tamaño de la ventana: de ahí la esquina de la
página (en Chrome 156, a 16 píxeles del borde superior y del derecho). No se queda fija: con el documento
desplazado 300 píxeles la insignia subió con el contenido, porque quien se queda quieta es `position: fixed`.

```css
.ficha {
  position: relative;      /* ahora es el contenedor de referencia */
  margin: 2rem auto;
  max-width: 40rem;
}
```

Si la insignia debe superponerse a la imagen, la imagen necesita su propio contenedor posicionado, para
que no se coloque respecto a toda la ficha:

```html
<div class="media">
  <img src="producto.jpg" alt="Botella térmica de acero, un litro">
  <span class="insignia">Oferta</span>
</div>
```

```css
.media { position: relative; }
```

Y el texto de la insignia no debe ser la única señal de la oferta: el precio anterior y el nuevo tienen
que estar en el texto, porque un lector de pantalla no asocia la posición con el significado.

**Rúbrica (10 puntos).** Explicación del ancestro posicionado y del bloque contenedor inicial: 5 puntos.
Corrección (`position: relative`, contenedor propio para la imagen y observación sobre el significado y el
lector de pantalla): 5 puntos.

**Comentario.** La pista es que la insignia se mide desde la esquina de la ventana y no desde la ficha: un
elemento `absolute` sin ancestro posicionado se ancla a la página, no a su sitio.

---

## Caso 6. Publicar sin romper nada

**Nivel: 3. Integra marcado, estilo y entrega**

**Enunciado.** Un estudio de arquitectura tiene un sitio de cinco páginas estáticas. Se entrega en un
servidor que sirve los ficheros tal cual. Piden: que se vea bien en móvil, que se pueda encontrar en
buscadores, que cargue rápido en una conexión lenta y que cumpla accesibilidad AA en lo básico. El sitio
actual pesa 6,2 MB, la imagen de portada sola son 3,4 MB, hay tres hojas de estilo enlazadas en `head` y
todas las páginas comparten el mismo `title`.

**Se pide.**

1. Enumerar los cambios por orden de impacto.
2. Escribir el `head` de la página de inicio.
3. Decidir entre una hoja de estilos única o tres por capa, con criterio.
4. Decir cómo se comprueba que el resultado cumple lo pedido.

**Solución.**

Por orden de impacto: imagen de portada (de 3,4 MB a menos de 200 KB con AVIF o WebP y dimensiones
declaradas), `title` y `description` únicos por página, `meta viewport`, un solo CSS sin bloqueos
innecesarios, contraste de texto y `alt` en las imágenes de obra.

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Estudio Norte · Arquitectura residencial en A Coruña</title>
  <meta name="description" content="Estudio de arquitectura especializado en vivienda unifamiliar y rehabilitación en Galicia. Proyectos, equipo y contacto.">
  <link rel="canonical" href="https://estudionorte.example/">
  <link rel="stylesheet" href="/estilos/sitio.css">
  <link rel="preload" as="image" href="/recursos/portada-1600.avif"
        imagesrcset="/recursos/portada-800.avif 800w, /recursos/portada-1600.avif 1600w"
        imagesizes="100vw">
</head>
```

Decisión sobre el CSS: con cinco páginas y un solo autor, una hoja única de menos de 800 líneas es más
simple y ahorra peticiones. Tres capas se justifican cuando hay varias personas o el proyecto crece; el
criterio es el coste de mantenerlo, no la elegancia.

Comprobación: validador del W3C sin errores, Lighthouse en móvil con rendimiento por encima de 90 y
accesibilidad por encima de 95, navegación completa con teclado y una pasada con el inspector de contraste.
Se mide con la caché desactivada y con red limitada, no en fibra.

**Rúbrica (10 puntos).** Orden de impacto razonado: 3 puntos. `head` completo y correcto: 3 puntos.
Decisión de CSS con criterio y coste: 2 puntos. Plan de comprobación con herramientas y condiciones: 2
puntos.

**Comentario.** El error caro es empezar por el CSS y dejar la imagen de 3,4 MB para el final: son 3,4 de los
6,2 MB (más de la mitad del peso) y buena parte de la espera.

---

## Caso 7. El XML que rechaza el receptor

**Nivel: 2. Depuración: bien formado frente a válido**

**Enunciado.** Un proveedor envía facturas en XML al sistema de un taller. El sistema receptor devuelve «documento
rechazado» sin más detalle. Esta es la factura del proveedor:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<factura numero=2026-0143>
  <cliente nif="B12345678">Talleres Norte & Hijos, S. L.</cliente>
  <linea cantidad="2" precio="45.00">Filtro de aceite
  <linea cantidad="1" precio="12.50">Junta</linea>
  <total moneda="EUR">102.50</total>
</factura>
<aviso>Pago a 30 días</aviso>
```

El esquema del receptor declara una raíz `factura` con un `cliente`, una o más `linea` y un `total`, en ese orden, y no
declara ningún elemento `aviso`.

**Se pide.**

1. Localizar los errores que impiden que el documento esté bien formado.
2. Escribir el documento corregido.
3. Una persona propone meter `<aviso>` dentro de `<factura>` para tener una sola raíz. Decir qué comprobación detecta que
   aun así hay un problema y cuál es.
4. Decidir si una integración nueva entre dos sistemas propios debería usar XML o JSON (notación de objetos de JavaScript).

**Solución.**

Hay cuatro errores de buena formación, es decir, que ya rompen el analizador sintáctico (el parser) antes de mirar el esquema:

- El atributo `numero` no lleva comillas: debe ser `numero="2026-0143"`.
- El `&` de «Norte & Hijos» está sin escapar: debe escribirse `&amp;`.
- La primera `linea` no se cierra, así que la segunda queda anidada dentro y `</factura>` no coincide con la etiqueta abierta.
- Hay dos elementos raíz, `factura` y `aviso`: un documento XML solo admite uno.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<factura numero="2026-0143">
  <cliente nif="B12345678">Talleres Norte &amp; Hijos, S. L.</cliente>
  <linea cantidad="2" precio="45.00">Filtro de aceite</linea>
  <linea cantidad="1" precio="12.50">Junta</linea>
  <total moneda="EUR">102.50</total>
</factura>
```

El aviso se retira del documento. Si se mete dentro de `factura`, el documento queda bien formado, pero no es válido: el
esquema no declara `aviso` y la validación contra el esquema (no el analizador) lo rechaza. La salida es pedir al receptor
que añada el elemento al esquema, o enviar el aviso por otro canal.

Para una integración nueva entre sistemas propios, JSON: es más corto, lo maneja el navegador sin librerías y no hay
contrato que lo impida. XML se elige cuando lo exige la parte contraria (administración, banca, industria) o cuando se
necesita validar contra un esquema formal; en ese caso, la validación contra el esquema forma parte de la integración,
porque un documento bien formado puede estar mal en lo que significa.

**Rúbrica (10 puntos).** Cuatro errores de buena formación localizados y explicados: 4 puntos (uno por error). Documento
corregido y bien formado: 2 puntos. Diferencia entre bien formado y válido aplicada al aviso: 2 puntos. Decisión entre
XML y JSON con criterio: 2 puntos.

**Comentario.** El analizador se detiene en el primer error, así que un mensaje de rechazo suele esconder los demás. Se
corrigen de uno en uno y se vuelve a comprobar, y solo cuando el documento está bien formado tiene sentido preguntarse si
es válido.

---

## Autocorrección

| Caso | Si has fallado | Qué repasar |
| --- | --- | --- |
| 1 | Estructura o justificación | Técnico, bloque 2.3 (secciones y jerarquía) |
| 2 | Especificidad | Técnico, bloque 6.2 y 6.3 |
| 3 | Cálculo de anchos | Técnico, bloque 7.1 (modelo de caja) y 8.3 (Grid) |
| 4 | Accesibilidad del formulario | Técnico, bloque 4.3 |
| 5 | Posicionamiento | Técnico, bloque 8.4 |
| 6 | Prioridades de entrega | Técnico, bloques 2.2 y 13 |
| 7 | Bien formado frente a válido | Técnico, bloque 5.1 |

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
