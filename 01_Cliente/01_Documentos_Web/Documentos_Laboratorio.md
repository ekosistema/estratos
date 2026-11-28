---
title: "Documentos web · Guía de laboratorio"
description: "Cinco prácticas para construir y comprobar una página web con el navegador, un editor y Node: marcado validado, formulario accesible, cascada, maquetación adaptable y publicación."
section: cliente
unit: documentos
unit_n: 1
kind: laboratorio
order: 80
revision: 2026-11
estado: borrador
ejecutado: parcial
entorno: "Chrome 156, validador Nu 26.11.28, Lighthouse 13.6 y Node 26.13, noviembre de 2026"
tags:
  - html
  - css
  - laboratorio
---

# Documentos web · Guía de laboratorio

> **Cómo usar esta guía.** Cada práctica se hace en su propia carpeta de trabajo, con los datos inventados
> que propone el enunciado. Las versiones son las de [Entorno de referencia](../../00_Indice/Entorno_de_referencia.md);
> si las tuyas son otras y un resultado no coincide, anótalo. La teoría está en el [Resumen técnico](Documentos_Tecnico.md).

> **Sobre las salidas.** Las cinco prácticas se ejecutaron el 28 de noviembre de 2026 con Node 26.13 y `npx
> serve`, Chrome 156 (el navegador integrado de Claude) con teclado real, el validador Nu 26.11.28 en línea
> de órdenes (es el motor del validador web del W3C), Lighthouse 13.6 sobre Chrome 158 sin interfaz y la
> fórmula de contraste de WCAG (pautas de accesibilidad para el contenido web). El campo `ejecutado` sigue en `parcial` porque no se probó lo que depende del
> panel de herramientas de desarrollo, del validador web en el navegador, del modo de dispositivo de
> escritorio y de la limitación de red; cada una de esas partes lleva `[comprobar]`. Los anchos de la
> práctica 4 se midieron con la página dentro de un marco (`iframe`) del ancho pedido, porque el navegador
> integrado emula un móvil por debajo de 768 píxeles. Las salidas del resto son copias de la ejecución. Si lo
> ves distinto, el resultado importante es el que describe la práctica, no el texto exacto del mensaje.

## Práctica 1. Esqueleto de un documento y validación con el W3C

### Objetivo

Escribir un documento HTML (lenguaje de marcado de hipertexto) mínimo con la estructura correcta, servirlo en local y pasarlo por el
validador del W3C. Al terminar sabrás qué es un error de marcado, cómo se localiza en la línea y por qué
se corrige el primero de la lista.

### Requisitos (software gratuito y versión)

- Node 26 LTS (soporte a largo plazo), con npm 11 incluido. Gratuito, desde [nodejs.org](https://nodejs.org).
- Chromium 159 (o Chrome estable equivalente). Gratuito.
- VS Code, última estable. Gratuito.
- Validador de marcado del W3C, en su versión web. Gratuito, sin registro.
- Una terminal. Si nunca la has usado: en Windows, PowerShell desde el menú Inicio; en macOS, la aplicación
  Terminal; en Linux, el atajo depende del escritorio, busca «Terminal» en el menú de aplicaciones.

### Pasos

1. Instala Node 26 LTS desde nodejs.org con el instalador LTS y las opciones por defecto. En Windows, deja
   marcada la casilla que añade Node al PATH. Cierra la terminal y ábrela de nuevo.
2. Comprueba la instalación escribiendo, cada orden seguida de Enter: `node --version` y `npm --version`.
3. Crea una carpeta de trabajo fuera del escritorio, por ejemplo `desarrollo-web-lab/practica-1`, y ábrela
   en VS Code con Archivo, Abrir carpeta.
4. Crea `index.html` con el esqueleto siguiente. Es el mínimo: declara idioma, codificación, ventana
   gráfica y título, y marca las regiones de la página.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Práctica 1 · Mi primera página</title>
  <meta name="description" content="Página de práctica para validar un esqueleto HTML con el validador del W3C.">
  <link rel="stylesheet" href="estilos/base.css">
</head>
<body>
  <a class="salto" href="#contenido">Saltar al contenido</a>
  <header>
    <nav aria-label="Principal">
      <ul>
        <li><a href="#" aria-current="page">Inicio</a></li>
        <li><a href="#">Acerca de</a></li>
      </ul>
    </nav>
  </header>
  <main id="contenido">
    <h1>Mi primera página</h1>
    <p>Esta página se ha escrito a mano y se ha validado.</p>
  </main>
  <footer>
    <p>Datos de ejemplo. Uso de práctica.</p>
  </footer>
</body>
</html>
```

5. Crea la carpeta `estilos/` y dentro `base.css` con una sola regla: `body { font-family: system-ui, sans-serif; }`.
6. En la terminal, situada en la carpeta `practica-1`, escribe `npx serve .` y pulsa Enter. La primera vez,
   npm puede preguntar si quieres instalar `serve`: responde `y`.
7. Abre `http://localhost:3000` en Chromium. Pulsa F12 y ve a la pestaña Elementos para comparar el árbol
   con el código.
8. Valida el documento. Abre el validador del W3C en el navegador, elige la pestaña de introducción directa
   del código (en la interfaz actual aparece como «Validate by Direct Input» `[comprobar nombre de la pestaña]`),
   pega el contenido de `index.html` y pulsa Check.
9. Introduce un error a propósito: cambia el `</h1>` por `</h2>` y vuelve a validar. Lee el mensaje, la línea
   y la columna que indica.
10. Quita el error, guarda, vuelve a validar y confirma que no queda ningún mensaje.

### Resultado esperado

En la terminal, tras `node --version` y `npm --version`, verás dos líneas con el formato `v26.x.x` y
`11.x.x`. Tras `npx serve .`, `serve` escribe una línea con la dirección local y el puerto 3000: ` INFO  Accepting connections at http://localhost:3000`.

El árbol del DOM (modelo de objetos del documento), en el panel Elementos, queda así de forma resumida:

```text
html lang="es"
+-- head
|   +-- meta charset
|   +-- meta viewport
|   +-- title
|   +-- meta description
|   +-- link stylesheet
+-- body
    +-- a.salto  (texto del enlace de salto)
    +-- header
    |   +-- nav aria-label="Principal"
    |       +-- ul > li > a (2 enlaces)
    +-- main#contenido
    |   +-- h1 (texto del titulo)
    |   +-- p
    +-- footer
        +-- p
```

El validador, cuando el documento está limpio, no muestra ningún error ni aviso. En su versión web, el mensaje de éxito es `Document checking completed. No errors or warnings to show.` `[comprobar redacción en la interfaz web]`; en línea de órdenes, el mismo motor no escribe nada y termina con código 0. Con el error del paso 9 muestra un único mensaje con línea y columna: `Error: End tag “h2” seen, but there were open elements.`, de la línea 21, columnas 26 a 30.

El árbol del DOM de la ejecución coincide con el de arriba, hay un solo `h1`, el primer Tab enfoca el enlace de salto y `serve` sirve la página con código 200.

### Comprobación

- `index.html` declara `lang="es"` y `charset` dentro de los primeros 1024 bytes.
- Hay un único `h1` y no hay saltos de encabezado.
- El enlace «Saltar al contenido» lleva a `#contenido`: pulsa Tab al cargar la página y lo primero que
  se enfoca es ese enlace.
- El validador no muestra ningún error al final.

### Si falla

- **`node` no se reconoce como un comando.** El PATH no se ha actualizado porque la terminal estaba abierta
  antes de instalar Node. Diagnóstico: el mensaje dice «no se reconoce» (Windows) o «command not found»
  (Linux y macOS). Arreglo: cierra la terminal, ábrela y repite `node --version`. Si sigue fallando,
  reinstala Node marcando la opción de añadir al PATH.
- **El validador no puede leer `http://localhost:3000`.** Es lo esperado: el servicio del W3C no llega a tu
  equipo. Diagnóstico: el validador devuelve un error de acceso, no un error del documento. Arreglo: usa la
  pestaña de introducción directa del código (paso 8) o sube el fichero `index.html` desde tu equipo.
- **El puerto 3000 está ocupado.** Diagnóstico: `serve` no arranca o avisa de que el puerto está en uso.
  Arreglo: `npx serve . -l 4000` y anótalo en tu informe, porque la guía fija 3000 como referencia
  (la opción `-l` indica el puerto y funciona con la versión de `serve` de noviembre de 2026).

### Variantes

- Repite el validado con Firefox 161 y compara los mensajes del validador: el validador es el mismo, el
  navegador no cambia el resultado del marcado.
- Si no puedes usar la terminal, abre `index.html` con `file://`. Funciona para ver el marcado, pero las
  rutas absolutas no se resuelven y el paso 7 no te servirá tal cual. Se dice en el informe.

## Práctica 2. Formulario accesible navegado solo con teclado

### Objetivo

Construir un formulario con etiquetas, agrupaciones y mensajes de error que se puedan usar sin ratón, y
comprobar con el árbol de accesibilidad del navegador que cada campo tiene nombre, rol y descripción.

### Requisitos (software gratuito y versión)

- Chromium 159 con sus herramientas de desarrollo. Gratuito.
- VS Code, última estable. Gratuito.
- Node 26 LTS y `npx serve` para servir la carpeta, como en la práctica 1. Gratuito.
- Opcional: un lector de pantalla. NVDA (lector de pantalla gratuito para Windows) en Windows o VoiceOver en macOS, ambos gratuitos y en su última
  versión estable. Si no lo tienes, la práctica se hace igual con el árbol de accesibilidad, y la guía lo
  considera equivalente.

### Pasos

1. Crea la carpeta `practica-2` con `index.html` y la carpeta `estilos/`.
2. Escribe `index.html` con el formulario siguiente. El atributo `novalidate` está puesto a propósito: la
   validación nativa se desactiva para usar un mensaje propio, y el resumen técnico advierte de lo que pasa
   si no se pone otro. Aquí el mensaje sale del script.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Práctica 2 · Alta de cliente</title>
  <link rel="stylesheet" href="estilos/base.css">
</head>
<body>
  <a class="salto" href="#contenido">Saltar al contenido</a>
  <main id="contenido">
    <h1>Alta de cliente</h1>
    <form action="/alta" method="post" novalidate>
      <fieldset>
        <legend>Datos del cliente</legend>

        <div class="campo">
          <label for="nombre">Nombre fiscal (obligatorio)</label>
          <input id="nombre" name="nombre" type="text" autocomplete="organization"
                 required minlength="2" aria-describedby="nombre-ayuda">
          <p id="nombre-ayuda" class="ayuda">Como figura en el alta de la empresa.</p>
        </div>

        <div class="campo">
          <label for="correo">Correo de contacto (obligatorio)</label>
          <input id="correo" name="correo" type="email" autocomplete="email" required
                 aria-describedby="correo-ayuda">
          <p id="correo-ayuda" class="ayuda">Usa un correo de prueba, no uno real.</p>
        </div>

        <fieldset>
          <legend>Tipo de cliente</legend>
          <label><input type="radio" name="tipo" value="empresa" required> Empresa</label>
          <label><input type="radio" name="tipo" value="autonomo"> Autónomo</label>
        </fieldset>
      </fieldset>

      <p id="estado" role="status"></p>
      <button type="submit">Dar de alta</button>
    </form>
  </main>
  <script>
    const formulario = document.querySelector("form");
    const estado = document.getElementById("estado");
    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      if (formulario.checkValidity()) {
        estado.textContent = "Formulario válido. La práctica no envía datos.";
      } else {
        estado.textContent = "Hay campos obligatorios sin rellenar o con error.";
        // input:invalid y no :invalid, porque un fieldset con campos inválidos también es :invalid
        // y no se puede enfocar: el foco se quedaría en el botón.
        formulario.querySelector("input:invalid").focus();
      }
    });
  </script>
</body>
</html>
```

3. Crea `estilos/base.css` con el foco visible y el enlace de salto oculto hasta que recibe foco:

```css
.salto { position: absolute; left: -9999px; }
.salto:focus { left: 1rem; top: 1rem; background: #fff; padding: 0.5rem; }
:focus-visible { outline: 3px solid #1b5e9c; outline-offset: 2px; }
.ayuda { font-size: 0.9rem; color: #555; }
```

4. Sirve la carpeta con `npx serve .` y abre `http://localhost:3000` en Chromium.
5. Sin tocar el ratón, pulsa Tab desde el principio de la página y anota el orden de las paradas. Pulsa
   Enter en el enlace de salto y comprueba a dónde llega el foco.
6. Pulsa Tab hasta el grupo de radios. Comprueba cuántas paradas hace el grupo y qué tecla cambia de opción.
7. Sin rellenar nada, pulsa Enter sobre el botón. Lee el texto que aparece en el mensaje y observa dónde
   queda el foco.
8. Abre las herramientas de desarrollo (F12), la pestaña Elementos y, en el panel lateral, la pestaña de
   accesibilidad. Activa el árbol de accesibilidad completo `[comprobar nombre de la opción en Chromium 159]`.
   Selecciona el campo Nombre fiscal en el árbol y lee su nombre, su rol y su descripción.
9. Haz un fallo a propósito: cambia `for="correo"` por `for="mail"` en la etiqueta del correo, recarga y
   mira el árbol. Vuelve a poner `for="correo"`.
10. Valida el marcado con el validador del W3C, con la introducción directa del código.

### Resultado esperado

El orden de las paradas con Tab es el orden del DOM, sin saltos. Con el formato de lista siguiente, cada
línea es una parada:

```text
1. Saltar al contenido
2. Nombre fiscal (obligatorio)
3. Correo de contacto (obligatorio)
4. Grupo Tipo de cliente: una sola parada, las flechas cambian la opcion
5. Dar de alta
```

Tras el envío vacío, la línea `Hay campos obligatorios sin rellenar o con error.` aparece en el párrafo de
estado, y el foco se mueve al primer campo inválido, que es el nombre. Un lector de pantalla debe anunciar
ese mensaje sin que el usuario se mueva `[comprobar en NVDA o VoiceOver]`.

El árbol de accesibilidad, de forma resumida, muestra grupos con nombre y campos con nombre, rol y estado:

```text
group "Datos del cliente"
  textbox "Nombre fiscal (obligatorio)"
    description: texto de la ayuda, con su id
  textbox "Correo de contacto (obligatorio)"
  group "Tipo de cliente"
    radio "Empresa"
    radio (la segunda opcion)
button "Dar de alta"
```

La redacción exacta de las propiedades (rol, estado `required`, descripción) cambia según la versión
del navegador `[comprobar]`. Lo que debe verse es que cada campo tiene nombre.

El validador no muestra errores. Si queda algún aviso sobre la etiqueta `legend` o sobre un `fieldset`
vacío, corrígelo antes de seguir.

### Comprobación

- Cada control tiene una etiqueta asociada por `for` e `id` que coinciden.
- El foco es visible en todos los controles al pulsar Tab.
- El grupo de radios está dentro de un `fieldset` con `legend`.
- El campo con error recibe el foco y el mensaje de estado se actualiza.
- En el árbol de accesibilidad, el paso 9 (cambiar `for`) hace que el campo pierda su nombre, y volver a
  ponerlo lo restaura.

### Si falla

- **Un campo aparece en el árbol sin nombre.** Diagnóstico: el `for` no coincide con el `id` de ningún
  control, por una errata o por un `id` repetido. Arreglo: iguala ambos valores y busca el `id` en el panel
  de búsqueda de Elementos (Ctrl+F dentro del panel).
- **No se ve dónde está el foco al pulsar Tab.** Diagnóstico: una regla con `outline: none` o un
  `outline: 0` anula el foco del navegador. Se ve en la pestaña Estilos, con la regla tachada o
  sobrescrita. Arreglo: quita esa regla y deja `:focus-visible` con un contorno de al menos 3 píxeles.
- **El orden de Tab no sigue el de la pantalla.** Diagnóstico: un `tabindex` positivo (por ejemplo `2`) en
  un campo, que pasa delante de los demás. Arreglo: quita el `tabindex` positivo; el orden lo da el DOM.

### Variantes

- Añade una segunda fila de campos con un `select` y compara cómo se anuncia frente a un grupo de radios.
- Sin lector de pantalla, usa solo el árbol de accesibilidad y el orden de Tab, y anota en el informe qué
  barreras no se pueden comprobar así.
- Cambia el texto de error por uno que indique qué corregir («El nombre debe tener al menos 2 letras»)
  y comprueba que el mensaje sigue en el párrafo de estado.

## Práctica 3. Romper y arreglar una hoja de estilos con conflictos

### Objetivo

Reproducir los síntomas de una hoja de estilos defectuosa, diagnosticar cada causa con el inspector del
navegador y corregirla. La hoja contiene tres tipos de defecto: `!important` que tapa las reglas siguientes,
identificadores usados para estilizar y márgenes que se funden entre sí. Antes de corregir, anota lo que
ves: el diagnóstico tiene que salir de la pantalla, no de la intuición.

### Requisitos (software gratuito y versión)

- Chromium 159 con herramientas de desarrollo. Gratuito.
- VS Code, última estable. Gratuito.
- Node 26 LTS y `npx serve`. Gratuito.
- Opcional: el validador de CSS (hojas de estilo en cascada) del W3C, en su versión web `[comprobar dirección vigente]`. Gratuito.

### Pasos

1. Crea la carpeta `practica-3` con `index.html` y `estilos/rota.css`.
2. Escribe `index.html`. El encargo es un catálogo con dos tarjetas. La tarjeta tiene el título, un párrafo
   y uno o dos botones. El `main` tiene `id` y clase, porque la corrección usará la clase.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Práctica 3 · Hoja rota</title>
  <link rel="stylesheet" href="estilos/rota.css">
</head>
<body>
  <header id="cabecera">
    <h1>Catálogo de cursos</h1>
  </header>
  <main id="principal">
    <section class="tarjeta">
      <h2 class="titulo titulo--destacado">Introducción a HTML</h2>
      <p>Estructura, etiquetas y semántica.</p>
      <a class="boton" href="#">Ver curso</a>
      <a class="boton boton--secundario" href="#">Guardar</a>
    </section>
    <section class="tarjeta">
      <h2 class="titulo">Maquetación con CSS</h2>
      <p>Cajas, Flexbox y Grid.</p>
      <a class="boton" href="#">Ver curso</a>
    </section>
  </main>
</body>
</html>
```

3. Crea `estilos/rota.css` con el contenido siguiente. No lo corrijas todavía.

```css
/* estilos/rota.css: versión defectuosa, para diagnosticar */

#cabecera {
  background: #1b5e9c;
  color: #fff;
  padding: 1rem;
}

.boton {
  background: #1b5e9c !important;
  color: #fff;
  padding: 0.5rem 1rem;
  text-decoration: none;
}

.boton--secundario {
  background: #e0e0e0;
  color: #000;
}

#principal .titulo {
  color: #333;
  font-size: 1.3rem;
}

.titulo--destacado {
  color: #b00020;
}

.tarjeta {
  margin-top: 2rem;
  margin-bottom: 2rem;
  background: #f4f7fb;
}
```

4. Sirve la carpeta con `npx serve .` y abre `http://localhost:3000`.
5. Reproduce el síntoma. Hay cuatro, y cada uno debe quedar anotado en una lista con lo que ves:
   - El botón «Guardar» debería ser gris. Aparece con fondo azul y texto negro.
   - El título «Introducción a HTML» debería ser rojo. Aparece gris.
   - El título está pegado al borde superior de la tarjeta gris, sin relleno.
   - El encargo pide 4 rem (64 píxeles, con la fuente base del navegador en 16 píxeles) entre tarjetas.
     Hay 2 rem (32 píxeles).
6. Diagnostica el botón. Selecciona «Guardar» en el inspector, ve a la pestaña Estilos y mira la regla
   `.boton` que gana en `background`. Busca si `.boton--secundario` aparece con esa propiedad tachada y
   por qué.
7. Diagnostica el título. Selecciona el `h2` de la primera tarjeta y mira qué regla fija el `color` y cuál
   queda tachada. Compara la especificidad de `#principal .titulo` con la de `.titulo--destacado`.
8. Diagnostica el espacio. Selecciona la segunda tarjeta y mira el modelo de caja en el panel de cálculo
   `[comprobar nombre del panel en Chromium 159]`. Anota el margen superior y el inferior, y el hueco real
   entre las dos tarjetas. Luego selecciona el `h2` de la primera tarjeta y compara su margen superior con el
   hueco del fondo gris.
9. Corrige en este orden: primero quita `!important` de `.boton`; después sustituye `#principal .titulo`
   por `.titulo`; después convierte el espacio en un `gap` de 4 rem sobre un contenedor en columna, quita
   los márgenes de `.tarjeta` y pon `display: flow-root` en `.tarjeta` con relleno. Para el contenedor, añade
   la clase `contenido` al `main` en el HTML y usa `.contenido` en CSS.
10. Recarga sin caché (Ctrl+Mayús+R en Windows y Linux, Cmd+Mayús+R en macOS `[comprobar atajo en tu idioma]`)
    y repite la lista de síntomas. Los cuatro deben haber desaparecido.

### Resultado esperado

Tras el paso 5, la lista de síntomas tiene cuatro líneas, una por defecto. No hay mensajes en la consola
de la pestaña Consola: CSS no muestra errores por tener reglas que no se aplican, solo por propiedades
mal escritas. Si aparece algún aviso, anótalo.

Los valores que dieron los cuatro síntomas en la ejecución, medidos con los estilos calculados:

- «Guardar»: fondo `rgb(27, 94, 156)` (el azul, por el `!important`) y texto `rgb(0, 0, 0)`. El contraste de ese texto negro sobre el azul es de 3,13:1, por debajo de 4,5:1.
- Título destacado: `rgb(51, 51, 51)`, el gris de `#principal .titulo`, y no el rojo `rgb(176, 0, 32)`.
- El borde superior del `h2` coincide con el de la tarjeta (diferencia de 0 píxeles): su margen se sale de la tarjeta.
- Hueco entre tarjetas: 32 píxeles.

Con la hoja corregida de «Comprobación» y la clase `contenido` en el `main`: «Guardar» con fondo `rgb(224, 224, 224)` y contraste de 15,91:1, título en `rgb(176, 0, 32)`, el `h2` a 41 píxeles del borde de la tarjeta, 64 píxeles entre tarjetas y ningún `!important` en la hoja. El validador Nu no da mensajes sobre el HTML.

En el diagnóstico del paso 6, la pestaña Estilos muestra la propiedad `background` de `.boton` con el
indicador `!important` y la de `.boton--secundario` tachada. En el paso 7, la regla `#principal .titulo` gana
y `.titulo--destacado` aparece tachada.

En el paso 8, el hueco entre tarjetas medido con el inspector son 32 píxeles, no 64. El árbol del DOM es
el mismo antes y después de corregir:

```text
body
+-- header#cabecera
|   +-- h1
+-- main#principal
    +-- section.tarjeta
    |   +-- h2.titulo.titulo--destacado
    |   +-- p
    |   +-- a.boton
    |   +-- a.boton.boton--secundario
    +-- section.tarjeta
        +-- h2.titulo
        +-- p
        +-- a.boton
```

Si validas el CSS, el validador de CSS muestra un mensaje de éxito o una lista de avisos con línea, según
la versión `[comprobar redacción exacta]`. La hoja corregida no debe tener errores de sintaxis.

### Comprobación

Tu hoja corregida debe tener, en lo esencial, estas reglas. No es la única solución válida, pero cumple
los cuatro síntomas sin `!important` ni identificadores para estilizar:

```css
#cabecera { background: #1b5e9c; color: #fff; padding: 1rem; }
.boton { background: #1b5e9c; color: #fff; padding: 0.5rem 1rem; text-decoration: none; }
.boton--secundario { background: #e0e0e0; color: #000; }
.titulo { color: #333; font-size: 1.3rem; }
.titulo--destacado { color: #b00020; }
.contenido { display: flex; flex-direction: column; gap: 4rem; }
.tarjeta { display: flow-root; padding: 1.5rem; margin: 0; background: #f4f7fb; }
```

Además, el botón «Guardar» sigue teniendo texto negro sobre fondo gris: pasa el contraste (el inspector
muestra el ratio y el nivel), pero recuerda que el texto negro sobre el azul del botón principal no lo
hacía. Si cambias un color, mide de nuevo.

### Si falla

- **Al quitar `!important`, el botón sigue azul.** Diagnóstico: el cambio no está guardado, o el navegador
  usa una copia en caché de `rota.css`. Se ve en la pestaña Estilos: si la regla no cambia, es caché o
  fichero no guardado. Arreglo: guarda el fichero y recarga sin caché.
- **Cambiar `#principal .titulo` por `.titulo` no cambia el color del título destacado.** Diagnóstico: la
  regla `.titulo` aparece después de `.titulo--destacado`, con la misma especificidad (0,1,0), y gana
  porque va la última. Se ve en la pestaña Estilos, en el orden de las reglas. Arreglo: mueve
  `.titulo--destacado` después de `.titulo`.
- **Añadir `display: flow-root` no cambia el hueco entre tarjetas.** Diagnóstico: `flow-root` evita que los
  márgenes de los hijos se salgan de la tarjeta, pero no afecta a los márgenes entre hermanos. El hueco
  entre tarjetas sigue siendo el colapso de sus márgenes. Arreglo: usa `gap` en un contenedor de columna,
  como en la comprobación.

### Variantes

- Escribe el botón secundario como `.boton.boton--secundario` (especificidad 0,2,0), sin tocar el orden del
  fichero. Compara la razón por la que funciona frente a la solución por orden.
- Repite la práctica en Firefox 161 y compara el panel de reglas: el orden de las reglas tachadas es
  distinto `[comprobar]`, pero la causa es la misma.
- Envuelve la hoja en una capa con `@layer` y comprueba cómo cambia la prioridad de `!important` dentro de
  capas. Es un ejercicio de lectura, no requisito de la práctica.

## Práctica 4. Maquetar con Grid y Flexbox y adaptar a móvil

### Objetivo

Construir una página con cabecera en Flexbox y cuerpo en Grid con áreas nombradas, y adaptarla a un ancho de
móvil con puntos de ruptura elegidos por el contenido, no por un catálogo de dispositivos. Al terminar sabrás
por qué un punto de ruptura está donde está.

### Requisitos (software gratuito y versión)

- Chromium 159 con herramientas de desarrollo y su modo de dispositivo. Gratuito.
- VS Code, última estable. Gratuito.
- Node 26 LTS y `npx serve`. Gratuito.
- Opcional: Firefox 161 para comparar la maquetación. Gratuito.

### Pasos

1. Crea la carpeta `practica-4` con `index.html` y `estilos/pagina.css`.
2. Escribe `index.html`. Nota que el `main` va antes que el `aside` en el DOM: el orden de lectura lo decide
   el documento, y el orden visual lo decide el CSS. Así el `h1` queda antes que el `h2` del filtro.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Práctica 4 · Biblioteca de recursos</title>
  <link rel="stylesheet" href="estilos/pagina.css">
</head>
<body>
  <header class="cabecera">
    <p class="marca">Biblioteca</p>
    <nav aria-label="Principal">
      <ul class="menu">
        <li><a href="#">Inicio</a></li>
        <li><a href="#">Recursos</a></li>
        <li><a href="#">Contacto</a></li>
      </ul>
    </nav>
  </header>
  <div class="pagina">
    <main class="principal">
      <h1>Recursos recomendados</h1>
      <div class="galeria">
        <article class="recurso"><h2>Guía de HTML</h2><p>Estructura y semántica.</p></article>
        <article class="recurso"><h2>Hoja de CSS</h2><p>Cascada y especificidad.</p></article>
        <article class="recurso"><h2>Práctica de Grid</h2><p>Rejillas con áreas.</p></article>
        <article class="recurso"><h2>Auditoría</h2><p>Contraste y rendimiento.</p></article>
      </div>
    </main>
    <aside class="lateral">
      <h2>Filtros</h2>
      <p>Nivel, lenguaje y tipo de recurso.</p>
    </aside>
  </div>
</body>
</html>
```

3. Crea `estilos/pagina.css` con la parte de escritorio. Esta hoja solo tiene el diseño ancho; los puntos de
   ruptura para móvil los añades tú en el paso 6.

```css
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; line-height: 1.6; }
.cabecera { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1rem; }
.menu { display: flex; gap: 1rem; list-style: none; margin: 0; padding: 0; }
.pagina { display: grid; grid-template-columns: 16rem 1fr; grid-template-areas: "lateral principal"; gap: 2rem; padding: 1rem; }
.principal { grid-area: principal; }
.lateral { grid-area: lateral; }
.galeria { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 1.5rem; }
.recurso { border: 1px solid #c9d6e8; padding: 1rem; }
```

4. Sirve la carpeta con `npx serve .` y abre `http://localhost:3000` en Chromium. Con la ventana ancha, la
   columna lateral debe quedar a la izquierda y la galería debe mostrar varias columnas.
5. Abre el modo de dispositivo (Ctrl+Mayús+M en Windows y Linux, Cmd+Mayús+M en macOS `[comprobar atajo]`),
   elige un ancho personalizado de 360 píxeles y observa qué se rompe con el diseño de escritorio.
6. Busca los puntos de ruptura por contenido. Arrastra el ancho despacio, de 360 a unos 1280 píxeles, y
   anota dos anchos: aquel por debajo del cual la página desborda en horizontal (el lateral mide 16 rem fijos,
   así que no se parte: lo que se estrecha es la columna principal) y aquel en el que la galería pasa a dos
   columnas. Con la hoja de escritorio, en la ejecución, la página desborda hasta 560 píxeles y deja de
   hacerlo a partir de unos 576 (36 rem); la galería pasa a dos columnas hacia los 856 píxeles (unos 53,5 rem) y
   a tres hacia los 1280. Esos anchos son tus puntos de ruptura. No uses 640 ni 1024 por costumbre si el
   contenido no lo pide. Como la galería usa `auto-fit`, el paso a dos columnas lo hace sola, sin `@media`: la
   única regla de ruptura que hace falta escribir es la de 36 rem.
7. Reescribe el diseño en móvil primero: la base de `.pagina` es una columna con `"principal" "lateral"`,
   y la regla de escritorio va dentro de una `@media (min-width: ...)` con el valor que mediste en el paso 6,
   escrito en `rem`. Pon la regla de escritorio después de la base.
8. Corrige el desbordamiento de la galería. El mínimo de la columna debe encogerse si el hueco es más
   estrecho que el mínimo: usa `minmax(min(16rem, 100%), 1fr)`.
9. Haz que la cabecera pueda saltar de línea con `flex-wrap: wrap` y comprueba el menú a 360 píxeles.
10. Valida el marcado con el validador del W3C, con la introducción directa del código.

### Resultado esperado

A 360 píxeles, antes del paso 7, la página tiene barra de desplazamiento horizontal. En el inspector, la galería o una de sus tarjetas aparece más ancha que la ventana (en la ejecución, el contenido pedía 560 píxeles a una ventana de 360). Si pruebas con un emulador de móvil en lugar de una ventana estrecha, Chrome no muestra la barra: reduce el zoom hasta que cabe el contenido, y la página parece más pequeña de lo que debería.

Después del paso 7 y el paso 8, la página tiene una sola columna, sin barra horizontal, con el contenido principal arriba y el lateral debajo. En la ejecución, con la hoja corregida (columna única por debajo de 36 rem, `flex-wrap: wrap` en la cabecera y `minmax(min(16rem, 100%), 1fr)` en la galería), no hubo desbordamiento en ninguno de los anchos de 320 a 1280 píxeles probados de 16 en 16.

A partir del punto de ruptura medido, la página pasa a dos columnas (lateral y principal) y la galería
muestra tantas columnas como quepan. Las pistas de la galería se ven en el modo de cuadrícula del inspector
(el distintivo `grid` junto al elemento en el panel Elementos `[comprobar etiqueta en Chromium 159]`).

El árbol del DOM, de forma resumida, es el mismo en todos los anchos. Solo cambia el CSS:

```text
body
+-- header.cabecera
|   +-- p.marca
|   +-- nav aria-label="Principal"
|       +-- ul.menu (3 li)
+-- div.pagina
    +-- main.principal
    |   +-- h1
    |   +-- div.galeria (4 article.recurso)
    +-- aside.lateral
        +-- h2
        +-- p
```

El validador muestra un mensaje de éxito cuando el marcado está limpio: `Document checking completed. No errors or warnings to show.` `[comprobar redacción exacta]`. La consola no debe mostrar errores de CSS.

### Comprobación

- Entre 320 y 1280 píxeles no hay barra de desplazamiento horizontal. Prueba los anchos intermedios, no solo
  los extremos.
- El orden visual (lateral a la izquierda en escritorio, abajo en móvil) lo da solo el CSS, no el HTML.
- Los puntos de ruptura están en `rem` y salen de tus mediciones, con una nota en el informe de cómo los
  obtuviste.
- Al hacer Tab, el orden de foco sigue el orden del DOM: primero el `h1` y la galería, después el filtro.

### Si falla

- **En móvil, la columna lateral sigue al lado del contenido.** Diagnóstico: la `@media` no se aplica (en la
  pestaña Estilos aparece con la condición en gris) o está antes de la regla base y queda anulada. Arreglo:
  pon la regla de escritorio después de la base y revisa que la condición tenga `min-width`.
- **Aparece barra horizontal a 360 píxeles.** Diagnóstico: `minmax(16rem, 1fr)` pide 256 píxeles por columna
  y el contenedor tiene menos. En el inspector, la galería tiene más ancho que la ventana. Arreglo:
  `minmax(min(16rem, 100%), 1fr)`.
- **Un elemento aparece en un sitio que no corresponde.** Diagnóstico: un nombre de área en `grid-template-areas`
  no coincide con el `grid-area` del elemento (por ejemplo, `principal` escrito como `principa`), y el
  elemento se coloca solo, en una pista nueva. Arreglo: iguala los nombres y comprueba con el modo de
  cuadrícula del inspector.

### Variantes

- Cambia la galería por una consulta de contenedor, como en la sección 9.2 del resumen técnico: el
  `.principal` recibe `container-type: inline-size` y las tarjetas cambian según el hueco disponible, no la
  ventana.
- Compara `auto-fit` con `auto-fill` en la galería, con menos de cuatro tarjetas. La diferencia está en las
  pistas vacías, y se ve con el modo de cuadrícula.
- Añade una hoja de impresión que oculte la cabecera y el lateral, y comprueba el resultado con la vista
  previa de impresión del navegador `[comprobar ruta en Chromium 159]`.

## Práctica 5. Auditar rendimiento y contraste, y publicar el sitio

### Objetivo

Auditar la página de la práctica 4 con las herramientas del navegador (contraste, red y Lighthouse), corregir
lo que la auditoría señala, añadir metadatos, `robots.txt` y `sitemap.xml`, y publicar el sitio con datos de
ejemplo. La publicación en un servicio estático es opcional; la copia local no lo es.

### Requisitos (software gratuito y versión)

- Chromium 159, con Lighthouse integrado en sus herramientas de desarrollo. Gratuito.
- VS Code, última estable. Gratuito.
- Node 26 LTS y `npx serve`. Gratuito.
- Validador del W3C para el marcado. Gratuito.
- Opcional, solo para publicar en línea: una cuenta gratuita en un servicio de páginas estáticas (por ejemplo,
  GitHub Pages) `[comprobar pasos y límites vigentes]`. Ningún paso exige dominio propio ni pago.

### Pasos

1. Parte de la carpeta `practica-4`. Copia la carpeta a `practica-5` para no perder la versión anterior.
2. Sustituye el `head` por uno con metadatos. La URL (localizador uniforme de recursos) de `canonical` es un ejemplo: cámbiala por la que
   tendrá el sitio publicado, o por `http://localhost:3000/` si solo lo vas a servir en local.

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Biblioteca de recursos</title>
  <meta name="description" content="Recursos de estudio para HTML, CSS y accesibilidad, con datos de ejemplo.">
  <link rel="canonical" href="https://ejemplo.com/">
  <meta property="og:title" content="Biblioteca de recursos">
  <link rel="stylesheet" href="estilos/pagina.css">
</head>
```

3. Añade un pie con un texto de contraste bajo, a propósito, para auditarlo. En `pagina.css` añade:

```css
.pie { color: #777; background: #fff; padding: 1rem; }
```

   En `index.html`, añade `<footer class="pie"><p>Datos de ejemplo. Uso de práctica.</p></footer>` después
   del `div.pagina`.

4. Mide el contraste con el inspector. Selecciona el texto del pie y abre el selector de color de la pestaña
   Estilos (el cuadro de color junto a la propiedad `color`). Lee el ratio y el nivel que cumple
   `[comprobar en Chromium 159]`. Para `#777` sobre `#fff` el ratio es de 4,48:1, por debajo de 4,5:1, así que
   no cumple AA para texto normal.
5. Corrige el color del pie a `#595959`, que sobre `#fff` da un ratio de 7,00:1,
   y vuelve a medir.
6. Crea `404.html`, `robots.txt` y `sitemap.xml` en la raíz del sitio, al lado de `index.html`:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Página no encontrada · Biblioteca de recursos</title>
</head>
<body>
  <main>
    <h1>Página no encontrada</h1>
    <p>La dirección no existe. Vuelve a la <a href="/">portada</a>.</p>
  </main>
</body>
</html>
```

```text
User-agent: *
Allow: /

Sitemap: https://ejemplo.com/sitemap.xml
```

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://ejemplo.com/</loc></url>
</urlset>
```

   Sustituye `ejemplo.com` por la misma URL que usaste en `canonical`.

7. Sirve la carpeta con `npx serve .` y abre `http://localhost:3000/robots.txt`. El navegador debe mostrar el
   texto del fichero tal cual.
8. Ejecuta Lighthouse. Abre las herramientas de desarrollo en la página de `localhost`, busca la pestaña
   Lighthouse (si la ventana es estrecha, puede estar en el menú de pestañas ocultas) `[comprobar ubicación]`,
   marca las cuatro categorías (Rendimiento, Accesibilidad, Prácticas recomendadas y SEO), elige modo móvil y
   genera el informe. Guarda el informe antes de corregir.
9. Mide la red. En la pestaña Red, activa la limitación de red a «Fast 3G» `[comprobar nombre en Chromium 159]`,
   recarga y anota el número de peticiones y el peso transferido que muestra la barra de resumen inferior.
10. Corrige lo que señale Lighthouse en Accesibilidad y SEO, repite la auditoría y compara los dos informes.
11. Valida `index.html` y `404.html` con el validador del W3C.
12. Publicación. Opción A (en línea): sube la carpeta a un servicio de páginas estáticas con tu cuenta gratuita
    y comprueba `robots.txt` en la dirección que te dé el servicio. Opción B (local, obligatoria): copia la
    carpeta a `practica-5-publicada` y sírvela con `npx serve .` en el puerto 3000.

### Resultado esperado

El contraste del pie, antes del paso 5, aparece en el selector de color con el ratio de 4,48:1 y sin
cumplimiento AA para texto normal. Después del paso 5, el ratio supera 4,5:1 y el selector lo indica.

Lighthouse muestra, para cada categoría, una puntuación de 0 a 100, y debajo las auditorías que fallan en «Oportunidades» y «Diagnósticos». El valor exacto depende de tu equipo y de la red. En la ejecución (Lighthouse 13.6 en modo móvil sobre Chrome 158, la página servida desde `localhost`), antes de corregir dio Rendimiento 100, Accesibilidad 94, Prácticas recomendadas 96 y SEO 100, y falló `color-contrast`. Después de pasar el pie a `#595959`, Accesibilidad subió a 100 y `color-contrast` dejó de fallar. Prácticas recomendadas se quedó en 96 por `errors-in-console`: `serve` responde 404 a `/favicon.ico`, y esa petición fallida es el error.

Se arregla con `<link rel="icon" href="data:,">` en el `head`: con esa línea, las cuatro categorías dieron 100. No aparece ningún aviso de falta de descripción, porque la descripción ya está en el `head` desde el paso 2: ese aviso solo saldría si la quitaras. La página hizo tres peticiones: la portada, la hoja de estilos y el icono (este último con 404).

La barra de resumen de la pestaña Red muestra un número de peticiones y un peso transferido pequeños, porque
el sitio es estático y solo tiene dos hojas y ningún script. Anota ambos valores antes y después del paso 10
`[comprobar formato de la barra]`.

`http://localhost:3000/robots.txt` muestra el texto del fichero, sin HTML alrededor, con las tres líneas
del paso 6 y su línea en blanco.

El validador no muestra errores en `index.html` ni en `404.html`:
`Document checking completed. No errors or warnings to show.` `[comprobar redacción exacta]`.

El árbol del DOM del `head`, resumido, incluye los metadatos del paso 2:

```text
head
+-- meta charset
+-- meta viewport
+-- title
+-- meta description
+-- link canonical
+-- meta property="og:title"
+-- link stylesheet
```

### Comprobación

- El ratio del pie cumple AA para texto normal, medido con el inspector y no solo con la intuición.
- Lighthouse no marca falta de `meta description` ni de contraste en el informe final.
- `robots.txt` y `sitemap.xml` están en la raíz del sitio, no dentro de `estilos/`, y la URL del sitemap
  coincide con la URL canónica.
- El informe antes y después está guardado, y el informe de la práctica dice qué auditoría se corrigió y cómo.
- La copia local responde en `http://localhost:3000/` y en `/robots.txt`.

### Si falla

- **Lighthouse dice que falta la descripción, aunque la etiqueta está.** Diagnóstico: la etiqueta `meta`
  está dentro de `body` y no de `head`, o usa `property` en vez de `name`. Se ve en el panel Elementos al
  seleccionar la etiqueta. Arreglo: muévela al `head` y usa `name="description"`.
- **`robots.txt` devuelve 404 en `localhost`.** Diagnóstico: el fichero está en `estilos/` o se llama
  `robot.txt`. Se ve en la pestaña Red, con la dirección pedida y el código de respuesta. Arreglo: ponlo en la
  raíz de la carpeta que sirve `serve`, con ese nombre exacto.
- **El contraste sigue fallando después de cambiar el color.** Diagnóstico: otra regla con más especificidad
  gana sobre `.pie`, por ejemplo `#principal .pie` o un `color` en línea. En la pestaña Estilos aparece tachada
  la regla que has editado. Arreglo: cambia la regla que gana, no la que tienes abierta, o baja la
  especificidad quitando el identificador.

### Variantes

- Repite la auditoría con Firefox 161, que no incluye Lighthouse, usando su inspector de accesibilidad para
  el contraste `[comprobar herramienta vigente]`. Anota qué categorías cubre cada herramienta.
- Si ya usas Git, publica desde una rama propia en lugar de subir la carpeta a mano. Esta variante exige
  cuenta y configuración que la guía no cubre `[comprobar]`.
- Compara el informe en modo escritorio con el modo móvil y anota qué auditorías cambian con el ancho.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
