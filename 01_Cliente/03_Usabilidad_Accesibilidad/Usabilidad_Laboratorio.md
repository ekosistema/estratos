---
title: "Usabilidad y accesibilidad · Guía de laboratorio"
description: "Cuatro prácticas para auditar, corregir y medir la accesibilidad y la usabilidad de una página: teclado, árbol de accesibilidad, contraste, formularios y una prueba con usuarios."
section: cliente
unit: usabilidad
unit_n: 3
kind: laboratorio
order: 80
revision: 2026-11
estado: borrador
ejecutado: parcial
entorno: "Node 26.13, Chrome 156, axe-core 4.10.2 y validador Nu 26.11.28, noviembre de 2026"
tags:
  - accesibilidad
  - usabilidad
  - html
  - css
  - laboratorio
---

# Usabilidad y accesibilidad · Guía de laboratorio

> **Cómo usar esta guía.** Cada práctica se hace en su propia carpeta de trabajo, con datos inventados. Las versiones son las de [Entorno de referencia](../../00_Indice/Entorno_de_referencia.md). Si las tuyas son otras y un resultado no coincide, anótalo en tu informe. La teoría está en el [Resumen técnico](Usabilidad_Tecnico.md).

> **Sobre las salidas.** Esta guía está marcada como `ejecutado: parcial`. Las prácticas 1 a 3 se ejecutaron el 28 de noviembre de 2026 con Node 26.13, `npx serve`, Chrome 156 (el navegador integrado de Claude), teclado real, el motor axe-core 4.10.2 cargado desde la consola y el validador Nu 26.11.28. La práctica 4 necesita personas y no se puede ejecutar así: solo se comprobó el cálculo. No se usó la extensión axe DevTools (comparte motor con axe-core), ni lector de pantalla, ni Firefox. Lo que depende de la interfaz del navegador, como el nombre de un panel o un atajo, lleva `[comprobar]`. Lo importante es el resultado que describe cada práctica, no el texto exacto de un mensaje.

## Práctica 1. Auditoría con teclado y árbol de accesibilidad

**Ejecutada con:** Node 26.13 (`npx serve`), Chrome 156, axe-core 4.10.2 y validador Nu 26.11.28, el 28 de noviembre de 2026. El árbol se leyó con el navegador integrado, no con el panel de Chrome.

### Objetivo

Auditar una página con defectos conocidos usando solo el teclado y el árbol de accesibilidad del navegador, es decir, la representación que el navegador entrega a las tecnologías de apoyo (lectores de pantalla, sobre todo). Después contrasta lo que encuentras con una herramienta automática. Al terminar sabrás qué detecta una herramienta y qué solo se descubre a mano, y por qué esa diferencia importa.

### Requisitos (software gratuito y versión)

- Node 26 LTS (soporte a largo plazo), con npm 11 incluido, para `npx serve`. Gratuito, desde [nodejs.org](https://nodejs.org).
- Chromium, última versión estable, con sus herramientas de desarrollo y Lighthouse integrado. Gratuito.
- axe DevTools, extensión de navegador en su versión gratuita. Gratuita `[comprobar si pide crear cuenta]`.
- VS Code, última estable. Gratuito.
- Opcional: NVDA (Windows) o VoiceOver (macOS), última estable. Gratuitos. La práctica no depende de ellos.

### Pasos

1. Crea la carpeta `practica-1` fuera del escritorio, con `index.html` y `estilos/base.css`. Deja `base.css` solo con un comentario: `/* Sin reglas a propósito: la auditoría se hace sobre el marcado. */`.
2. Escribe `index.html` tal cual. Tiene defectos a propósito, así que no los corrijas todavía. Las imágenes no existen: el navegador mostrará un icono roto, y eso también forma parte de la auditoría.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Auditoría 1 · Librería de ejemplo</title>
  <link rel="stylesheet" href="estilos/base.css">
</head>
<body>
  <div class="cabecera">
    <div class="logo" onclick="location.href='#'">Librería Ejemplo</div>
    <div class="menu">
      <a href="#">Novedades</a>
      <a href="#">Ofertas</a>
    </div>
  </div>
  <div class="contenido">
    <h2>Novedades</h2>
    <div class="libro">
      <img src="portada-1.jpg">
      <div class="titulo">Cuadernos de cocina</div>
      <div class="precio">12,90 €</div>
      <div class="boton" onclick="comprar(1)">Comprar</div>
    </div>
    <div class="libro">
      <img src="portada-2.jpg" alt="Portada de la novela Río de tinta">
      <div class="titulo">Río de tinta</div>
      <div class="precio">18,50 €</div>
      <a href="#" class="boton" tabindex="3">Comprar</a>
    </div>
    <h4>Suscríbete al boletín</h4>
    <input type="email" placeholder="Tu correo">
    <button>Enviar</button>
  </div>
  <script>
    function comprar(id) { alert("Libro " + id + " añadido"); }
  </script>
</body>
</html>
```

3. Sirve la carpeta con `npx serve .` y abre `http://localhost:3000` en Chromium.
4. Haz la auditoría con teclado. Antes de pulsar Tab, haz clic en una zona vacía del fondo (no en un control), para que el foco empiece en la página y no en la barra de direcciones. Pulsa Tab y anota cada parada en una lista numerada, con el nombre que el navegador anuncia en ella.
5. Compara la lista de paradas con el orden visual de la página: de arriba abajo y de izquierda a derecha.
6. Abre el árbol de accesibilidad. Pulsa F12, ve a la pestaña Elementos y busca el panel de accesibilidad (la pestaña Accessibility o Accesibilidad puede estar en el menú de pestañas ocultas `[comprobar nombre en Chromium]`). Selecciona en el panel Elementos, uno a uno, el logotipo, el primer botón «Comprar», el campo de correo y la primera imagen. Anota el rol y el nombre accesible de cada uno.
7. Ejecuta axe DevTools sobre la página, desde su pestaña dentro de las herramientas de desarrollo, con el análisis completo de la página `[comprobar texto del botón]`. Anota las incidencias por regla.
8. Escribe un informe corto con una tabla de cuatro columnas: Defecto, Criterio WCAG (pautas de accesibilidad para el contenido web) 2.2 (W3C, 2023), Cómo se detectó y Arreglo propuesto. Incluye al menos seis defectos y marca cuáles encontró axe y cuáles solo viste a mano. Los nombres de los criterios siguen la traducción habitual; compara la redacción con la versión oficial en español `[comprobar]`.

### Resultado esperado

Con el teclado, la primera parada no es «Novedades». Es el enlace «Comprar» del segundo libro, porque tiene `tabindex="3"`: un valor positivo se recorre antes que los elementos sin `tabindex`. Después siguen «Novedades», «Ofertas», el campo de correo y «Enviar». El botón «Comprar» del primer libro, hecho con un `div`, no es una parada, y el logotipo tampoco. Ese es el primer defecto.

La lista de paradas debe ser esta:

```text
1. Comprar (segundo libro, tabindex 3)
2. Novedades
3. Ofertas
4. Campo de correo (texto de marcador «Tu correo»)
5. Enviar
```

En el árbol, los `div` del logotipo y del botón del primer libro aparecen como elementos genéricos, sin rol de botón ni de enlace. El campo de correo tiene el nombre «Tu correo», que viene del marcador (`placeholder`) y no de una etiqueta. El marcador desaparece al escribir, así que el campo queda sin nombre visible. La imagen sin `alt` no recibe nombre accesible: según la herramienta, aparece sin nombre o no aparece.

axe-core 4.10.2 marca seis reglas: `image-alt` (crítica: la imagen sin `alt`), `tabindex` (grave: el valor positivo), `page-has-heading-one`, `heading-order` (el salto de `h2` a `h4`), `landmark-one-main` y `region` (seis elementos fuera de una región). Hay dos defectos que **no** marca. El primero es el campo de correo con solo un `placeholder`: axe lo da por nombrado, aunque ese nombre desaparece al escribir. El segundo es el `div` con clic. Saber si un elemento responde al teclado depende de su comportamiento, y una comprobación estática no lo ve. Esos dos los encuentras tú. El validador del W3C, por su parte, marca la imagen sin `alt` y el salto de encabezado.

### Comprobación

- Tu lista de paradas tiene cinco entradas, y la primera es el «Comprar» del segundo libro.
- El informe tiene al menos seis defectos, y cada uno tiene su criterio.
- Al menos dos defectos aparecen solo en tu revisión manual, y los marcas como tales.
- Has seleccionado en el árbol un elemento de cada tipo (un `div`, un `input` y una `img`) y has anotado su rol y su nombre.

### Si falla

- **La primera tecla Tab no mueve el foco a la página.** Diagnóstico: el foco está en la barra de direcciones o en las herramientas de desarrollo. Arreglo: haz clic en una zona vacía del fondo de la página y pulsa Tab de nuevo.
- **axe dice que no puede analizar la página.** Diagnóstico: la extensión analiza la pestaña activa, y si la página se cargó antes de abrir las herramientas, puede no tener datos. Arreglo: recarga con F5 y lanza el análisis de nuevo desde la pestaña de axe.
- **El panel de accesibilidad aparece vacío.** Diagnóstico: no hay ningún elemento seleccionado en la pestaña Elementos, y el panel muestra solo el nodo activo. Arreglo: selecciona el elemento en el panel Elementos (no haciendo clic en la página) y vuelve al panel de accesibilidad.

### Variantes

- Repite la lista de paradas con NVDA o VoiceOver. Anota qué anuncia el lector en el campo de correo y en la imagen sin `alt`, y compara con el nombre que muestra el árbol.
- Cambia `tabindex="3"` por `tabindex="0"`, recarga y compara el primer enlace que recibe el foco.
- Audita la página de inicio de un servicio público que uses a diario. Solo lectura: no envíes formularios ni inicies sesión.

## Práctica 2. Contraste y foco: romper y arreglar

**Ejecutada con:** Node 26.13 (`npx serve`), Chrome 156, teclado real y la fórmula de contraste de WCAG calculada sobre los colores de la hoja, el 28 de noviembre de 2026. El selector de color de las herramientas de desarrollo y WebAIM no se usaron.

### Objetivo

Reproducir dos barreras que aparecen juntas con mucha frecuencia: un texto con poco contraste y un foco de teclado que casi no se ve. Medir cada una con datos, corregirla y volver a medir. El diagnóstico sale del inspector y de la medición, no de cómo te parece el color. El contraste se mide como relación de luminancia entre el texto y su fondo. El mínimo de WCAG 2.2 (W3C, 2023) para texto normal en el nivel AA es 4,5:1, y para el contorno del foco (criterio 1.4.11), 3:1.

### Requisitos (software gratuito y versión)

- Chromium, última estable, con herramientas de desarrollo y su selector de color, que muestra el ratio de contraste. Gratuito.
- Node 26 LTS y `npx serve`. Gratuito.
- VS Code, última estable. Gratuito.
- WebAIM Contrast Checker, herramienta web gratuita, para una segunda medición independiente (webaim.org/resources/contrastchecker, comprobada en noviembre de 2026).

### Pasos

1. Crea la carpeta `practica-2` con `index.html` y `estilos/rota.css`.
2. Escribe `index.html`:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Práctica 2 · Contraste y foco</title>
  <link rel="stylesheet" href="estilos/rota.css">
</head>
<body>
  <header>
    <h1>Gestión de citas</h1>
    <nav aria-label="Principal">
      <a href="#inicio">Inicio</a>
      <a href="#citas">Citas</a>
      <a href="#ayuda">Ayuda</a>
    </nav>
  </header>
  <main>
    <h2>Próximas citas</h2>
    <p class="aviso">Recuerda confirmar tu cita 24 horas antes.</p>
    <p class="secundario">Los horarios se muestran en hora peninsular.</p>
    <button type="button">Imprimir agenda</button>
  </main>
</body>
</html>
```

3. Escribe `estilos/rota.css` tal cual. Es la versión defectuosa, para diagnosticar. No la corrijas todavía:

```css
/* estilos/rota.css: versión defectuosa, para diagnosticar */
body { font-family: system-ui, sans-serif; line-height: 1.6; margin: 2rem; color: #222; }
nav a { color: #1b5e9c; padding: 0.25rem; }
.aviso { color: #9fb8d6; }
.secundario { color: #bbbbbb; }
a:focus, button:focus { outline: none; }
a:focus-visible, button:focus-visible { outline: 1px solid #eeeeee; }
```

4. Sirve la carpeta con `npx serve .` y abre `http://localhost:3000`.
5. Reproduce los síntomas. Lee el párrafo del aviso y el secundario como lo leería alguien con una pantalla con poco brillo. Después pulsa Tab desde el principio y observa el contorno de cada parada, en especial el del enlace «Inicio».
6. Mide el texto con Chromium. Selecciona `p.aviso` en el panel Elementos, abre la pestaña Estilos, pulsa el cuadro de color junto a la propiedad `color` y lee el ratio y el nivel que cumple `[comprobar en Chromium]`. Repite con `p.secundario`.
7. Mide lo mismo con WebAIM Contrast Checker. Introduce `#9fb8d6` como primer color y `#ffffff` como fondo, y anota el ratio. Después haz lo mismo con `#bbbbbb`. Las dos mediciones deben coincidir al redondear.
8. Diagnostica el foco. Pulsa Tab hasta el enlace «Inicio». En la pestaña Estilos, mira la regla `a:focus, button:focus` (con `outline: none`) y la regla `a:focus-visible`. Anota cuál gana y por qué. Pista: las dos tienen la misma especificidad, (0,1,1), así que gana la que va después en el fichero.
9. Mide el contorno del foco. Compara `#eeeeee` con el fondo `#ffffff` en el selector de color o en WebAIM, y anota el ratio.
10. Corrige en este orden: (a) cambia el color de `.aviso` a `#1b5e9c` y el de `.secundario` a `#595959`; (b) borra la regla `a:focus, button:focus { outline: none; }`; (c) deja un único contorno en `:focus-visible`, de 3 píxeles, con color `#1b5e9c`. Guarda el fichero.
11. Recarga sin caché (Ctrl+Mayús+R en Windows y Linux, Cmd+Mayús+R en macOS `[comprobar atajo]`). Repite las mediciones de los pasos 6, 7 y 9, y repite el recorrido con Tab.

### Resultado esperado

Antes de corregir, con los valores que dio la fórmula de WCAG en esta ejecución (tu medición debe coincidir con una diferencia de centésimas):

- `p.aviso` (`#9fb8d6` sobre blanco): 2,04:1. No cumple AA para texto normal.
- `p.secundario` (`#bbbbbb` sobre blanco): 1,92:1. No cumple AA.
- Contorno de foco (`#eeeeee` sobre blanco): 1,16:1. Es casi invisible y no cumple el 1.4.11, que pide 3:1 contra el fondo.
- Al pulsar Tab, el enlace «Inicio» recibe el foco, pero no se distingue un contorno claro. El estilo calculado del enlace con foco es `solid 1px rgb(238, 238, 238)`: gana la regla `:focus-visible`, que va la última, y no `outline: none`. El defecto es el color del contorno, no que falte.

Después de corregir:

- `p.aviso` con `#1b5e9c`: 6,71:1. Cumple AA.
- `p.secundario` con `#595959`: 7,00:1. Cumple AA.
- Contorno de 3 píxeles con `#1b5e9c`: 6,71:1 sobre blanco, por encima de 3:1.
- Al pulsar Tab, cada enlace y botón muestra un contorno azul continuo, de 3 píxeles (`solid 3px rgb(27, 94, 156)`).

### Comprobación

- Las dos medidas de texto superan 4,5:1 y la del contorno supera 3:1, con el inspector y con WebAIM.
- En `estilos/rota.css` no queda ningún `outline: none` (búscalo con Ctrl+F en VS Code).
- Tu informe explica por qué ganaba la regla `a:focus, button:focus` antes del cambio, con la pestaña Estilos como prueba.

Una hoja corregida que cumple lo anterior, para contrastar con la tuya:

```css
body { font-family: system-ui, sans-serif; line-height: 1.6; margin: 2rem; color: #222; }
nav a { color: #1b5e9c; padding: 0.25rem; }
.aviso { color: #1b5e9c; }
.secundario { color: #595959; }
a:focus-visible, button:focus-visible { outline: 3px solid #1b5e9c; outline-offset: 2px; }
```

### Si falla

- **El selector de color no muestra ratio.** Diagnóstico: el ratio aparece solo junto a valores de color concretos, no con fondos de imagen ni con colores heredados. Arreglo: haz clic en el cuadro de color de la propiedad `color` del propio elemento, o usa WebAIM para la medición.
- **Tras cambiar un color, el texto sigue igual.** Diagnóstico: otra regla con más especificidad gana, el fichero no se guardó o el navegador usa la copia en caché. En la pestaña Estilos, la regla que editaste aparece tachada. Arreglo: guarda, recarga sin caché y revisa qué regla gana.
- **El contorno sigue sin verse después de quitar `outline: none`.** Diagnóstico: una regla posterior vuelve a poner `outline: none` u `outline: 0` sobre el mismo elemento. Se ve en la pestaña Estilos, en el orden de las reglas. Arreglo: borra la regla que sobra y deja un único contorno en `:focus-visible`.

### Variantes

- Pon el enlace de la cabecera sobre un fondo azul oscuro, con contorno azul. El contorno desaparece por falta de contraste con el fondo. Arréglalo con un color claro o separando el contorno con `outline-offset`, y mide el resultado.
- Pasa la página por axe DevTools y compara sus avisos de contraste con tus mediciones. Anota qué encuentra axe y qué no.
- Repite el recorrido con Tab en Firefox, última estable, y compara el aspecto del contorno por defecto con el tuyo.

## Práctica 3. Formulario accesible de principio a fin

**Ejecutada con:** Node 26.13 (`npx serve`), Chrome 156 con teclado real, axe-core 4.10.2 y validador Nu 26.11.28, el 28 de noviembre de 2026. No se probó con lector de pantalla.

### Objetivo

Construir un formulario de solicitud de cita que informe de sus errores sin depender del color, que mueva el foco al resumen de errores cuando hay alguno y en el que cada campo tenga nombre, ayuda y error asociados. Lo pruebas con el teclado y con el árbol de accesibilidad, y al final rompes una asociación para ver qué se pierde.

### Requisitos (software gratuito y versión)

- Node 26 LTS y `npx serve`. Gratuito.
- Chromium, última estable, con herramientas de desarrollo y el panel de accesibilidad. Gratuito.
- VS Code, última estable. Gratuito.
- Validador de marcado del W3C, en su versión web, con introducción directa del código. Gratuito.
- Opcional: NVDA o VoiceOver, última estable. Gratuitos.

### Pasos

1. Crea la carpeta `practica-3` con `index.html` y `estilos/formulario.css`.
2. Escribe `index.html`. Fíjate en tres decisiones. `novalidate` desactiva los mensajes nativos del navegador, pero los campos conservan `required`, que sigue diciéndole a la tecnología de apoyo que el campo es obligatorio. Cada campo tiene un `p` de error enlazado con `aria-describedby`. Y el resumen de errores tiene `tabindex="-1"`: se puede enfocar desde el script sin entrar en el orden de Tab.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Práctica 3 · Solicitud de cita</title>
  <link rel="stylesheet" href="estilos/formulario.css">
</head>
<body>
  <a class="salto" href="#contenido">Saltar al contenido</a>
  <main id="contenido">
    <h1>Solicitud de cita</h1>
    <div id="resumen" class="resumen" tabindex="-1" hidden>
      <h2>Revisa estos campos</h2>
      <ul id="lista-errores"></ul>
    </div>
    <form id="formulario" novalidate>
      <div class="campo">
        <label for="nombre">Nombre y apellidos</label>
        <p id="nombre-ayuda" class="ayuda">Tal como aparece en tu DNI.</p>
        <input id="nombre" name="nombre" type="text" autocomplete="name"
               required minlength="5" aria-describedby="nombre-ayuda nombre-error">
        <p id="nombre-error" class="error" hidden></p>
      </div>
      <div class="campo">
        <label for="correo">Correo electrónico</label>
        <p id="correo-ayuda" class="ayuda">Te enviaremos la confirmación a esta dirección.</p>
        <input id="correo" name="correo" type="email" autocomplete="email"
               required aria-describedby="correo-ayuda correo-error">
        <p id="correo-error" class="error" hidden></p>
      </div>
      <fieldset class="campo">
        <legend>Motivo de la cita</legend>
        <label><input id="motivo-revision" type="radio" name="motivo" value="revision"
               required aria-describedby="motivo-error"> Revisión</label>
        <label><input id="motivo-consulta" type="radio" name="motivo" value="consulta"> Consulta</label>
        <p id="motivo-error" class="error" hidden></p>
      </fieldset>
      <div class="campo">
        <label for="fecha">Fecha preferida</label>
        <input id="fecha" name="fecha" type="date" required aria-describedby="fecha-error">
        <p id="fecha-error" class="error" hidden></p>
      </div>
      <button type="submit">Enviar solicitud</button>
      <p id="estado" role="status"></p>
    </form>
  </main>
  <script>
    const formulario = document.getElementById("formulario");
    const resumen = document.getElementById("resumen");
    const lista = document.getElementById("lista-errores");
    const estado = document.getElementById("estado");
    const mensajes = {
      nombre: "Escribe tu nombre y apellidos, con al menos 5 caracteres.",
      correo: "Escribe un correo válido, por ejemplo nombre@ejemplo.com.",
      motivo: "Elige un motivo de la cita.",
      fecha: "Elige una fecha para la cita."
    };
    const destinos = { nombre: "nombre", correo: "correo", motivo: "motivo-revision", fecha: "fecha" };

    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      lista.innerHTML = "";
      const validos = {
        nombre: formulario.nombre.checkValidity(),
        correo: formulario.correo.checkValidity(),
        motivo: formulario.motivo.value !== "",
        fecha: formulario.fecha.checkValidity()
      };
      let errores = 0;
      for (const campo of Object.keys(validos)) {
        const error = document.getElementById(campo + "-error");
        const control = document.getElementById(destinos[campo]);
        if (validos[campo]) {
          error.hidden = true;
          error.textContent = "";
          control.removeAttribute("aria-invalid");
        } else {
          errores++;
          error.hidden = false;
          error.textContent = mensajes[campo];
          control.setAttribute("aria-invalid", "true");
          const enlace = document.createElement("a");
          enlace.href = "#" + destinos[campo];
          enlace.textContent = mensajes[campo];
          const item = document.createElement("li");
          item.appendChild(enlace);
          lista.appendChild(item);
        }
      }
      if (errores > 0) {
        resumen.hidden = false;
        resumen.focus();
        estado.textContent = "Hay " + errores + " campos por revisar. Revisa la lista.";
      } else {
        resumen.hidden = true;
        estado.textContent = "Solicitud completa. La práctica no envía datos.";
      }
    });
  </script>
</body>
</html>
```

3. Escribe `estilos/formulario.css`:

```css
.salto { position: absolute; left: -9999px; }
.salto:focus { left: 1rem; top: 1rem; background: #fff; padding: 0.5rem; }
:focus-visible { outline: 3px solid #1b5e9c; outline-offset: 2px; }
.campo { margin-bottom: 1.25rem; }
.campo label, legend { display: block; font-weight: bold; }
.ayuda { color: #595959; margin: 0.25rem 0; }
.error { color: #8a0016; font-weight: bold; margin: 0.25rem 0; }
[aria-invalid="true"] { outline: 2px solid #8a0016; }
.resumen { border: 2px solid #8a0016; padding: 1rem; margin-bottom: 1.5rem; }
```

4. Sirve la carpeta con `npx serve .` y abre `http://localhost:3000`.
5. Pulsa Tab hasta el botón «Enviar solicitud» y pulsa Enter sin rellenar nada. Observa dónde queda el foco: debe ir al bloque «Revisa estos campos». Pulsa Tab y anota dónde llegas: es el primer enlace del resumen, no un campo. Pulsa Enter sobre ese enlace y comprueba que el foco pasa al campo «Nombre y apellidos».
6. Escribe «Ana» en el nombre (tres letras), «ana@» en el correo, deja el motivo sin elegir y la fecha vacía. Envía. Comprueba que cada campo con error muestra su mensaje, y que el resumen lista cuatro enlaces y el texto de estado dice «Hay 4 campos por revisar».
7. Corrige el nombre a «Ana Pérez» y envía otra vez. Comprueba que su error desaparece del resumen y que el texto de estado baja a tres campos.
8. Prueba el árbol de accesibilidad. Selecciona cada campo en el panel Elementos y mira en el panel de accesibilidad su nombre, su descripción (la ayuda y el error juntos) y, si aparece, el estado de no válido `[comprobar cómo lo muestra Chromium]`.
9. Rompe una asociación a propósito. En la etiqueta del correo cambia `for="correo"` por `for="mail"`, recarga y mira el árbol: el campo pierde su nombre. Después, en el `aria-describedby` del correo, quita `correo-ayuda` y mira qué desaparece de la descripción. Deja el código como estaba, sin los dos cambios.
10. Valida el marcado con el validador del W3C, con la introducción directa del código. Si aparece un aviso de un `aria-describedby` que apunta a un `id` inexistente, corrígelo.

### Resultado esperado

Con la página cargada y sin errores, el orden de Tab es este:

```text
1. Saltar al contenido
2. Nombre y apellidos
3. Correo electrónico
4. Revisión (grupo Motivo: una parada; las flechas pasan a Consulta)
5. Fecha preferida
6. Enviar solicitud
```

El campo de fecha de Chrome tiene tres partes (día, mes y año), y cada una es una parada de Tab: llegar al botón desde «Fecha preferida» cuesta varias pulsaciones, no una. Con el atributo `type="date"` y el teclado, las flechas cambian el valor de cada parte.

Tras el envío vacío, aparece el bloque «Revisa estos campos» con cuatro enlaces, uno por campo. El foco queda en ese bloque, y el texto de estado dice «Hay 4 campos por revisar. Revisa la lista.». Cada campo con error muestra su mensaje debajo de la etiqueta, escrito en palabras, no solo en rojo. Un lector de pantalla debe anunciar el bloque y el estado sin que el usuario busque el mensaje `[comprobar en NVDA o VoiceOver]`.

El árbol de accesibilidad, resumido, debe mostrar cada campo con nombre y descripción:

```text
textbox "Nombre y apellidos", obligatorio
  descripción: ayuda y mensaje de error
textbox "Correo electrónico", obligatorio
  descripción: ayuda y mensaje de error
group "Motivo de la cita", obligatorio
  radio "Revisión"
  radio "Consulta"
textbox "Fecha preferida", obligatorio
button "Enviar solicitud"
```

La redacción exacta del árbol cambia según la versión del navegador `[comprobar]`. Lo que debe verse es que cada campo tiene nombre y que la descripción incluye la ayuda y, en error, el mensaje.

Con `for="mail"`, el campo de correo sale del árbol como control con nombre y axe marca la regla `label` (crítica) y `label-title-only`. Con el formulario intacto, axe-core 4.10.2 da cero violaciones y 34 reglas superadas, y el validador Nu no muestra errores ni avisos.

### Comprobación

- Cada control tiene una etiqueta con `for` e `id` que coinciden.
- Tras enviar con errores, el foco está en el bloque del resumen, y cada enlace lleva a su campo.
- Cada campo con error tiene `aria-invalid="true"`, y su mensaje está referenciado en `aria-describedby`.
- Al corregir el nombre, su error desaparece del resumen.
- Tu informe anota qué se perdió en cada una de las dos roturas del paso 9.
- El validador no muestra errores en el marcado.

### Si falla

- **El foco no se mueve al resumen.** Diagnóstico: el script falla al ejecutarse (la pestaña Consola muestra un error al enviar), o el resumen no tiene `tabindex="-1"`. Se ve en la consola y en los atributos del elemento en el panel Elementos. Arreglo: corrige el error de la consola o añade `tabindex="-1"` al resumen.
- **La página se recarga al enviar.** Diagnóstico: el `preventDefault` no llega a ejecutarse, casi siempre porque el script falla antes, por un `id` mal escrito. La consola muestra algo como `Cannot read properties of null`, con el número de línea. Arreglo: revisa que cada `id` usado en el script (por ejemplo `motivo-revision`) exista en el HTML (lenguaje de marcado de hipertexto).
- **El enlace del resumen no lleva al campo.** Diagnóstico: el `href` apunta a un `id` que no existe, por ejemplo `#motivo` en lugar de `#motivo-revision`. Se ve en el panel Elementos al buscar el `id`. Arreglo: iguala el valor de `href` con el `id` real.

### Variantes

- Añade un `select` obligatorio para la provincia y compara cómo se anuncia frente al grupo de radios.
- Sustituye el movimiento del foco por un `aria-live="assertive"` en el resumen, sin mover el foco. Compara qué anuncia el lector y qué ocurre al pulsar Tab. Es una decisión con ventajas y costes, no una mejora automática; anótala en tu informe.
- Sin lector de pantalla, usa solo el árbol de accesibilidad y el orden de Tab, y anota en el informe qué barreras no puedes comprobar así.

## Práctica 4. Prueba de usabilidad con tres personas y cálculo de SUS

**Ejecutada con:** no se puede ejecutar sin personas participantes. El cálculo del SUS (escala de usabilidad de sistemas) se comprobó con un script el 28 de noviembre de 2026: da 80, 42,5 y 40, y una media de 54,2, como las tablas de abajo. Los datos de los apartados 5 y 6 son de ejemplo y no proceden de una prueba real.

### Objetivo

Planificar, ejecutar y analizar una prueba de usabilidad pequeña sobre el formulario de la práctica 3: tres tareas, tres personas, tiempos, errores y el cuestionario SUS (System Usability Scale, escala de usabilidad del sistema), calculado a mano. Al terminar sabrás por qué una prueba con tres personas es indicativa y no concluyente, y qué debe quedar escrito para que otra persona pueda repetirla.

### Requisitos (software gratuito y versión)

- El formulario de la práctica 3 servido en local con Node 26 LTS y `npx serve`. Gratuito.
- Un equipo con Chromium, última estable, para la persona participante. Gratuito.
- Hoja de cálculo gratuita: LibreOffice Calc, última estable, o Hojas de cálculo de Google. Gratuitas.
- Cronómetro: el del móvil o uno de la hoja de cálculo. Gratuito.
- Papel para el consentimiento y el guion del observador.

### Pasos

1. Prepara el escenario. Sirve la práctica 3 en el equipo de prueba, comprueba que el formulario responde y recarga la página para que los campos queden vacíos.
2. Escribe tres tareas de una frase cada una, sin decir dónde está cada cosa ni cómo se hace:
   - T1: «Pide una cita de revisión para la fecha que prefieras».
   - T2: «Intenta enviar la solicitud sin rellenar nada y corrige lo que el formulario te pida».
   - T3: «Cambia el motivo a consulta, rellena los datos y envía la solicitud».
3. Escribe el guion del observador: bienvenida, consentimiento, instrucción de pensar en voz alta, las tres tareas, el cuestionario y la despedida. Léelo literal durante la prueba. Cualquier explicación extra cambia el resultado, y eso es un sesgo del observador.
4. Lee el consentimiento en voz alta y pide un sí o un no. Un texto posible, con tu redacción:

```text
Vas a probar un formulario durante unos quince minutos. Puedes dejarlo cuando quieras.
No se graba tu voz ni tu imagen. Tus respuestas se guardan con un código (P1, P2 o P3),
sin tu nombre. Si estás de acuerdo, podemos empezar.
```

5. Recluta tres personas que no hayan construido el formulario y que tengan perfiles distintos: por ejemplo, una que usa el ordenador a diario, una que lo usa poco y una que navega solo con el teclado. En tu informe anota el perfil con un código y, si hace falta, un rango de edad, nunca el nombre.
6. Ejecuta la prueba. En cada tarea anota: si se completó (sí, no o con ayuda), el tiempo desde que la persona empieza hasta que termina o se rinde, el número de errores (cada envío fallido y cada campo equivocado) y las frases literales. Si la persona lleva más de dos minutos parada, anota «ayuda» y pasa a la siguiente tarea.
7. Al acabar, entrega el cuestionario SUS: diez afirmaciones que se responden de 1 (totalmente en desacuerdo) a 5 (totalmente de acuerdo). Léelas en el orden de la tabla. Es una traducción propia al español `[comprobar frente a una versión validada en español]`.

| Nº | Afirmación |
| --- | --- |
| 1 | Creo que usaría este sistema con frecuencia. |
| 2 | Encuentro el sistema innecesariamente complejo. |
| 3 | Creo que el sistema es fácil de usar. |
| 4 | Creo que necesitaría la ayuda de una persona técnica para usar este sistema. |
| 5 | Encuentro que las distintas funciones del sistema están bien integradas. |
| 6 | Creo que hay demasiada incoherencia en el sistema. |
| 7 | Imagino que la mayoría de personas aprendería a usar este sistema muy deprisa. |
| 8 | Encuentro el sistema muy incómodo de usar. |
| 9 | Me siento muy seguro usando el sistema. |
| 10 | Tengo que aprender muchas cosas antes de poder empezar a usar este sistema. |

8. Calcula el SUS de cada persona. En las preguntas impares (1, 3, 5, 7 y 9) la aportación es la respuesta menos 1. En las pares (2, 4, 6, 8 y 10) es 5 menos la respuesta. Suma las diez aportaciones y multiplica por 2,5. El resultado va de 0 a 100. Después calcula la media de las tres personas.
9. Organiza los datos en una hoja: una fila por persona con las diez respuestas en las columnas B a K, y otras columnas para el SUS. Si quieres la fórmula en una celda, para una fila con las respuestas en B a K:

```text
=(B2-1+D2-1+F2-1+H2-1+J2-1+(5-C2)+(5-E2)+(5-G2)+(5-I2)+(5-K2))*5/2
```

10. Escribe el informe: la prueba, las tres tareas, la tabla de resultados, el SUS de cada persona y su media, tres problemas con su posible arreglo, y una frase sobre las limitaciones.

### Resultado esperado

Con los datos de ejemplo de la tabla siguiente, el cálculo da estos valores. Son inventados: sirven para practicar el método, no para sacar conclusiones sobre el formulario.

| Ítem | P1 | P2 | P3 |
| --- | --- | --- | --- |
| 1 | 4 | 3 | 2 |
| 2 | 2 | 4 | 3 |
| 3 | 5 | 2 | 2 |
| 4 | 1 | 4 | 3 |
| 5 | 4 | 3 | 2 |
| 6 | 2 | 3 | 4 |
| 7 | 4 | 4 | 2 |
| 8 | 2 | 3 | 3 |
| 9 | 4 | 3 | 3 |
| 10 | 2 | 4 | 2 |

Aportaciones y resultado por persona:

| Persona | Impares (respuesta menos 1) | Pares (5 menos respuesta) | Total | SUS |
| --- | --- | --- | --- | --- |
| P1 | 3+4+3+3+3 = 16 | 3+4+3+3+3 = 16 | 32 | 80 |
| P2 | 2+1+2+3+2 = 10 | 1+1+2+2+1 = 7 | 17 | 42,5 |
| P3 | 1+1+1+1+2 = 6 | 2+2+1+2+3 = 10 | 16 | 40 |

La media de las tres personas es (80 + 42,5 + 40) / 3 = 54,2. La referencia que suele citarse para la media del SUS ronda los 68 puntos `[orientativo, comprobar fuente]`. Con tres personas, la media no es fiable en sentido estadístico: sirve para ver un patrón.

Tareas de ejemplo:

| Tarea | P1 | P2 | P3 |
| --- | --- | --- | --- |
| T1, pedir cita | completada, 45 s, 0 errores | completada, 70 s, 1 error | completada, 120 s, 1 error |
| T2, enviar vacío y corregir | completada, 60 s, 1 error | completada con ayuda, 150 s, 3 errores | completada, 95 s, 2 errores |
| T3, cambiar motivo y enviar | completada, 30 s, 0 errores | completada, 50 s, 0 errores | completada, 40 s, 0 errores |

El patrón de este ejemplo es que las tres tareas se completan, pero T2 concentra los errores y el tiempo, y coincide con el SUS más bajo. La lectura es que el mensaje de error de la práctica 3 necesita trabajo, no que el formulario falle.

### Comprobación

- Con la fórmula del paso 9 y los datos de ejemplo obtienes 80, 42,5 y 40. Si no, revisa que las preguntas pares se han invertido.
- Cada persona tiene un código y ningún dato personal aparece en el informe.
- El guion se leyó literal, y el informe anota cualquier intervención del observador.
- El informe incluye, para cada tarea, si se completó, el tiempo y los errores, además del SUS de cada persona.
- El informe dice con claridad que con tres personas el resultado es indicativo.

### Si falla

- **El SUS sale por encima de 100 o con una aportación negativa.** Diagnóstico: una respuesta está fuera de la escala de 1 a 5. Una aportación negativa solo es posible con una respuesta de 0 en una pregunta impar. Arreglo: revisa la hoja contra el papel.
- **El SUS sale bajo y con aspecto plausible.** Diagnóstico: las preguntas pares se han sumado sin invertir. Este error no da valores absurdos, así que solo se detecta comprobándolo con los datos de ejemplo. Arreglo: aplica 5 menos la respuesta en las pares y repite la comprobación.
- **El observador ayuda sin querer.** Diagnóstico: la persona pregunta «¿y ahora?» y el observador asiente, señala un campo o repite la tarea con otras palabras. Se nota en el informe porque aparece una frase de ayuda sin anotar. Arreglo: responde solo con la frase del guion, «Eso lo tienes que decidir tú», y anota cada intervención, incluso las pequeñas.

### Variantes

- Repite la prueba con cinco personas. La cifra de cinco usuarios para encontrar la mayoría de los problemas se atribuye a Jakob Nielsen `[comprobar cifra y fuente]`, y su alcance depende del producto y de las tareas.
- Haz la prueba con una persona que use lector de pantalla, en su propio equipo. Anota cómo cambian los tiempos, los errores y las frases literales.
- Añade una pregunta de dificultad por tarea, de 1 a 5, y compara esa valoración con el tiempo y con los errores. Es una medida de satisfacción distinta del SUS.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
