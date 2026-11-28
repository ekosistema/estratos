---
title: "Usabilidad y accesibilidad · Resumen técnico"
description: "Resumen técnico de usabilidad y accesibilidad: norma vigente (WCAG 2.2, RD 1112/2018), pautas con ejemplos rotos y corregidos, ARIA, auditoría con teclado y pruebas con usuarios y SUS."
section: cliente
unit: usabilidad
unit_n: 3
kind: tecnico
order: 30
revision: 2026-11
estado: borrador
parte: 1
ejecutado: parcial
entorno: "Chrome 156 (navegador integrado), axe-core 4.10.2, pa11y 10.0.0 con Chrome del sistema y Python para servir la página, noviembre de 2026"
tags:
  - accesibilidad
  - usabilidad
  - wcag
  - resumen-tecnico
---

# Usabilidad y accesibilidad · Resumen técnico

Bloque: Cliente · unidad 3 de 7 · 30 horas de referencia. Este técnico va en una sola parte, porque la unidad es de 30 horas.

**Estado de ejecución: parcial.** El 28 de noviembre de 2026 se ejecutó la página de práctica de los procedimientos 1 a 5 y 7 en Chrome 156 (el navegador integrado, con teclado real), con axe-core 4.10.2 cargado en la página y pa11y 10.0.0 con el Chrome del sistema. Se sirvió con `python -m http.server` en lugar de `http-server`, y no se ejecutó el CLI (interfaz de línea de órdenes) `@axe-core/cli`. Las salidas de esos procedimientos son las reales. No se ejecutó el procedimiento 6 (NVDA, lector de pantalla gratuito para Windows), ni hay pruebas con usuarios: las cifras del procedimiento 8 son ficticias, pero el cálculo de SUS (escala de usabilidad de sistemas) y los ratios de contraste de la sección 2.3 se recalcularon con código y coinciden. Lo que depende de una versión concreta lleva `[comprobar]`.

## Mapa del documento

- [1. Fundamentos y modelo mental](#1-fundamentos-y-modelo-mental): la barrera, POUR (perceptible, operable, comprensible y robusto), el árbol de accesibilidad y el marco legal.
- [2. Sintaxis, tablas y API (interfaz de programación de aplicaciones)](#2-sintaxis-tablas-y-api): pautas por contenido, ARIA (aplicaciones de Internet enriquecidas accesibles), tecnologías de apoyo, auditoría y usabilidad. Cada grupo termina con su decisión.
- [3. Procedimientos paso a paso](#3-procedimientos-paso-a-paso): ocho procedimientos sobre una página de práctica que se rompe y se arregla.
- [4. Decisiones técnicas](#4-decisiones-técnicas): cuatro decisiones con problema, opciones, criterio y coste de equivocarse.
- [5. Errores frecuentes y diagnóstico](#5-errores-frecuentes-y-diagnóstico): síntoma, causa, comprobación y arreglo.
- [6. Perspectiva profesional](#6-perspectiva-profesional): coste, riesgo, mantenimiento y cumplimiento.
- [7. Para profundizar](#7-para-profundizar): documentación oficial con año.

---

## 1. Fundamentos y modelo mental

### 1.1. La barrera está en el diseño

La discapacidad no es la barrera. La barrera aparece cuando una persona con una necesidad concreta usa una página con una tecnología concreta y el diseño no lo tuvo en cuenta. Una persona ciega, otra con temblor en las manos y otra que navega solo con voz pueden encontrarse con el mismo fallo, pero cada una lo sufre de una forma distinta. Por eso el criterio no es «¿funciona para mí?», sino «¿funciona con la tecnología que usa esta persona?».

Lo que hace que una página funcione para todos se resume en cuatro preguntas, que son los cuatro principios de WCAG (pautas de accesibilidad para el contenido web) 2.2:

- **Perceptible**: ¿la información llega por algún canal que la persona puede percibir? Un texto sobre una foto sin alternativa falla aquí.
- **Operable**: ¿puede actuar sobre los controles sin un ratón? Un menú que solo se abre con `onclick` sobre un `div` falla aquí.
- **Comprensible**: ¿entiende qué pasa, qué control es cuál y qué error ha cometido? Un formulario que marca un error en rojo sin decir cuál falla aquí.
- **Robusto**: ¿lo interpreta correctamente la tecnología de apoyo que hay ahora y la que habrá? Un control sin nombre ni rol falla aquí, aunque se vea perfecto.

Un ejemplo con los cuatro fallos a la vez:

```html
<!-- Parece un botón, pero para el navegador es un bloque de texto -->
<div class="boton" onclick="enviar()">Enviar</div>
```

Visualmente funciona. Para un usuario de teclado no existe, porque el `div` no recibe el foco con Tab (falla operable). Para un lector de pantalla no es un botón, así que no anuncia ningún control (falla robusto). Y como el usuario no sabe que es algo pulsable, la acción no se entiende (falla comprensible). Un `<button>` nativo cubre los cuatro puntos sin escribir una línea de ARIA.

### 1.2. El marcado es la primera tecnología de apoyo

Antes de que llegue un lector de pantalla, el navegador convierte el DOM (modelo de objetos del documento) en un **árbol de accesibilidad**. En cada nodo guarda cuatro cosas: el nombre, el rol, el estado y el valor. El lector de pantalla no lee el DOM tal cual: lee ese árbol. Por eso lo que importa es lo que el navegador deduce de tu marcado.

```text
 HTML escrito                  Arbol de accesibilidad (lo que lee la tecnologia)
 <button>Enviar</button>   --> rol: boton   | nombre: Enviar | estado: activo
 <div onclick>Enviar</div> --> rol: ninguno | nombre: vacio   | sin foco
 <a href="/">Inicio</a>    --> rol: enlace  | nombre: Inicio  | foco: si
```

Consecuencia práctica: si el elemento nativo ya construye ese árbol, no lo rompas con ARIA. Si lo construye mal, arréglalo con el elemento correcto antes de tocar atributos.

### 1.3. Marco legal

La norma técnica de referencia es **WCAG 2.2** (Web Content Accessibility Guidelines, W3C, Recomendación de octubre de 2023). Tiene cuatro principios, que son los de POUR, y tres niveles de conformidad:

- **Nivel A**: el mínimo. Sin él hay barreras graves y casi siempre bloqueantes.
- **Nivel AA**: el objetivo habitual de cumplimiento. Es el que citan las normas europeas y españolas.
- **Nivel AAA**: el más exigente. No se exige en bloque, pero algunos criterios se usan puntualmente (por ejemplo, la animación iniciada por interacción, 2.3.3).

WCAG 2.2 sustituyó a WCAG 2.1 e incorporó criterios sobre foco, objetivos táctiles, arrastre y autenticación. Retiró el criterio 4.1.1 (análisis sintáctico) porque los navegadores ya no lo necesitan (el texto de WCAG 2.2 lo marca como obsoleto y retirado). Cada criterio tiene un número, como 1.4.3 (contraste mínimo, nivel AA). Ese número es el que aparece en los informes de auditoría, así que conviene aprenderlo.

**EN 301 549** es la norma europea de requisitos de accesibilidad para productos y servicios de TIC (tecnologías de la información y la comunicación). Es la que usan los pliegos de contratación pública y remite a WCAG para el contenido web. La versión armonizada que se cita con más frecuencia es la 3.2.1 (2021), y hay una revisión hacia la 4 en curso [comprobar]. En España aparece también como UNE (Una Norma Española)-EN 301549.

**Real Decreto 1112/2018** (de 7 de septiembre) transpone la Directiva de la Unión Europea (UE) 2016/2102 para el sector público: sitios web y aplicaciones móviles de administraciones y organismos. Obliga a cumplir la norma, publicar una declaración de accesibilidad y ofrecer un mecanismo para reclamar o comunicar incidencias [comprobar el articulado y los anexos].

**Acta Europea de Accesibilidad** (Directiva (UE) 2019/882) amplía las obligaciones a productos y servicios de consumo: comercio electrónico, banca, transporte y libros electrónicos, entre otros. Es aplicable desde el 28 de junio de 2025. Su trasposición española y sus excepciones, incluidas las microempresas, se deben verificar en el texto vigente [comprobar].

Qué cambia según quién es el titular del sitio:

| Ámbito | Norma principal | Declaración de accesibilidad | Reclamación o incidencias |
| --- | --- | --- | --- |
| Sector público (administraciones y organismos) | Directiva 2016/2102 y RD (real decreto) 1112/2018 | Obligatoria, con nivel de cumplimiento | Obligatorio: canal de reclamación |
| Servicios de consumo afectados por el Acta | Directiva 2019/882 y su trasposición [comprobar] | Según el servicio y la trasposición [comprobar] | Canal de reclamación [comprobar] |
| Web privada fuera del Acta | Sin norma de accesibilidad general | No obligatoria | No obligatorio |

La web privada fuera del Acta no tiene obligación general de declaración, pero WCAG AA es la referencia de buena práctica y a menudo aparece como exigencia en contratos.

Una declaración de accesibilidad recoge, como mínimo: la fecha, el ámbito cubierto, el nivel de cumplimiento, las partes no accesibles con su motivo, las alternativas disponibles, el procedimiento de comunicación de incidencias y la vía de reclamación. La estructura exacta del modelo público está en el anexo del RD 1112/2018 [comprobar].

Regla de trabajo: en un proyecto profesional, el objetivo es WCAG 2.2 nivel AA. Si el cliente es una administración, además hay declaración, revisión periódica y canal de reclamación.

**Decisión.** Usa AA como objetivo de diseño desde el principio y no como auditoría final. Si el cliente es público, la declaración y el canal de reclamación entran en el alcance del proyecto; si no lo haces, el primer incumplimiento lo descubre un usuario en vez de tu propia revisión.

### 1.4. Usabilidad y accesibilidad: dos medidas distintas

La accesibilidad mira si una persona con una necesidad concreta puede completar la tarea. La usabilidad mira si cualquier persona la completa con eficacia, eficiencia y satisfacción. Se solapan mucho, pero no son lo mismo: una página puede cumplir WCAG AA y ser confusa, y otra puede ser clara y tener controles sin nombre. Por eso la sección 2.13 trata la usabilidad por separado, con su propia norma (ISO 9241-11, de la Organización Internacional de Normalización) y sus propios métodos.

---

## 2. Sintaxis, tablas y API

Cada grupo sigue el mismo orden: el fallo visible, el código que lo produce, la corrección y cómo se comprueba. Al final, una línea de **Decisión**.

### 2.1. Texto alternativo

**Fallo visible.** Con un lector de pantalla, la imagen se anuncia como «imagen, grafico-ventas-2026.png» o no se anuncia nada. Un enlace que solo contiene una imagen aparece como «enlace» sin nombre.

**Código roto.**

```html
<img src="grafico-ventas-2026.png">
<img src="logo.svg" alt="logo.svg">
<a href="/contacto"><img src="sobre.png"></a>
```

La primera imagen no tiene `alt` y falla 1.1.1 (contenido no textual, nivel A). La segunda tiene `alt`, pero el nombre de un fichero no describe nada. La tercera es un enlace sin nombre accesible.

**Corrección.**

```html
<!-- Informativa: el alt dice lo que la imagen transmite -->
<img src="grafico-ventas-2026.png"
     alt="Ventas por trimestre en 2026: el segundo trimestre sube un 12 por ciento">

<!-- Decorativa: alt vacío para que el lector la omita -->
<img src="adorno-separador.svg" alt="">

<!-- Enlace con imagen: el alt describe el destino, no la imagen -->
<a href="/contacto"><img src="sobre.png" alt="Contactar"></a>

<!-- Figura con pie: el pie complementa al alt, no lo sustituye -->
<figure>
  <img src="mapa-aulas.png" alt="Plano de la planta baja del centro">
  <figcaption>Las aulas 1 a 4 están junto a la entrada principal.</figcaption>
</figure>
```

**Cómo se comprueba.** Con el lector de pantalla en modo de lectura, cada imagen debe anunciar algo que aporte información o silencio si es decorativa. Una auditoría automática detecta la ausencia del atributo, pero no detecta un `alt` que describe mal la imagen. Eso lo ves tú.

**Decisión.** Usa `alt` descriptivo si la imagen transmite información, `alt=""` si es decorativa y nunca dejes el atributo fuera. Qué se rompe al elegir mal: sin `alt`, el lector lee el nombre del fichero; con `alt=""` en una imagen informativa, la información desaparece; con un `alt` que repite el texto de al lado, el usuario lo oye dos veces.

### 2.2. Encabezados, idioma, título y regiones

**Fallo visible.** Un usuario de lector de pantalla pide la lista de encabezados de la página y no aparece ninguno, o aparecen tres veces «Servicios». Otro usuario oye el contenido en inglés porque la página no declara idioma.

**Código roto.**

```html
<div class="titulo-grande">Servicios</div>
<div class="titulo-grande">Precios</div>
<div class="menu"><a href="/">Inicio</a> <a href="/precios">Precios</a></div>
```

Los títulos son `div` con estilo: visualmente son encabezados, pero para el árbol de accesibilidad son texto normal. El menú no está marcado como navegación.

**Corrección.**

```html
<!DOCTYPE html>
<html lang="es">                  <!-- 3.1.1: idioma de la página, nivel A -->
<head>
  <meta charset="utf-8">
  <title>Precios · Tienda</title> <!-- 2.4.2: cada página tiene un título distinto -->
</head>
<body>
  <a href="#contenido" class="salto">Ir al contenido</a> <!-- 2.4.1: saltar el menú -->
  <header>
    <nav aria-label="Principal">  <!-- aria-label distingue esta nav de otras -->
      <a href="/">Inicio</a>
      <a href="/precios" aria-current="page">Precios</a>
    </nav>
  </header>
  <main id="contenido">
    <h1>Precios</h1>
    <h2>Plan básico</h2>
    <h2>Plan profesional</h2>
  </main>
  <footer>Tienda S. L.</footer>
</body>
</html>
```

Los encabezados se escogen por jerarquía de contenido, no por tamaño de letra. El tamaño se cambia con CSS (hojas de estilo en cascada). Los elementos `header`, `nav`, `main` y `footer` ya son puntos de referencia (landmarks) que el lector salta con una tecla. No hace falta añadir `role="navigation"` a un `nav`.

**Cómo se comprueba.** Con NVDA, la lista de encabezados (NVDA+F7 y pestaña «Encabezados») debe mostrar una estructura lógica. Con la lista de puntos de referencia (tecla D en NVDA para saltar de uno a otro), deben aparecer header, nav, main y footer.

**Decisión.** Usa etiquetas de estructura nativas antes que `div` con clase y `role`, y decide la jerarquía de encabezados antes de elegir estilos. Qué se rompe al elegir mal: un salto de `h2` a `h4` confunde la estructura; un `div` con estilo de título no aparece en la lista; una página sin `lang` se lee con la voz de otro idioma.

### 2.3. Contraste y color

**Fallo visible.** Texto gris claro sobre blanco que se lee bien en la pantalla del diseñador y mal en un portátil al sol o con baja visión.

**Código roto.**

```css
/* Gris #999999 sobre blanco: ratio 2,85:1 (mínimo para texto normal: 4,5:1) */
.nota {
  color: #999999;
  background: #ffffff;
}
```

El cálculo se puede hacer con cualquier calculadora de contraste. El gris del ejemplo no llega a 4,5:1 y falla 1.4.3 (contraste mínimo, nivel AA).

**Corrección.**

```css
:root {
  --texto: #595959;   /* 7,00:1 sobre blanco: pasa AA y AAA para texto normal */
  --fondo: #ffffff;
  --acento: #1a4fd6;  /* 6,7:1 sobre blanco, válido para texto y para bordes */
}

.nota {
  color: var(--texto);
  background: var(--fondo);
}
```

Valores de referencia de WCAG 2.2: texto normal, 4,5:1; texto grande (24 píxeles o más, o 18,66 píxeles en negrita), 3:1; componentes de interfaz e iconos que transmiten estado, 3:1 frente a su fondo (criterio 1.4.11). Los ratios de `--acento` (6,70:1 sobre blanco, recalculado con la fórmula de WCAG) cambian si el fondo no es blanco puro: comprueba cada par con la herramienta de tu entorno.

El color no puede ser el único canal de información (1.4.1, nivel A). Un error marcado solo en rojo falla aquí. Y el texto de marcador de posición (placeholder) también debe cumplir contraste, aunque no sustituye a una etiqueta.

**Cómo se comprueba.** En Chrome o Firefox, el selector de color de DevTools muestra el ratio de contraste del elemento seleccionado. Para la página completa, las herramientas automáticas detectan la mayoría de los casos, pero no siempre calculan bien el texto sobre imágenes o degradados.

**Decisión.** Define la paleta por pares de texto y fondo, y mide cada par antes de diseñar la pantalla completa. Qué se rompe al elegir mal: un gris de mockup pasa a producción y falla en todos los textos secundarios; un error solo en color deja sin aviso a una persona que no distingue el rojo del verde.

### 2.4. Foco visible y orden de tabulación

**Fallo visible.** Pulsas Tab y no sabes dónde estás: el enlace activo no tiene marca. Tab salta de la cabecera al pie sin pasar por el formulario.

**Código roto.**

```css
/* MAL: quita el foco de todos los elementos y no pone nada en su lugar */
a:focus, button:focus, input:focus { outline: none; }
```

```html
<!-- MAL: tabindex positivo fuerza un orden propio y casi siempre rompe el orden del documento -->
<input tabindex="2" name="nombre">
<input tabindex="1" name="apellidos">
```

El primer fallo es 2.4.7 (foco visible, nivel AA). El segundo es 2.4.3 (orden del foco, nivel A): el usuario de teclado recorre los campos en un orden que no coincide con lo que ve.

**Corrección.**

```css
/* BIEN: el foco se ve al usar teclado, no al hacer clic */
:focus-visible {
  outline: 3px solid var(--acento);
  outline-offset: 2px;
}

/* El foco no queda tapado por la cabecera fija (2.4.11, nivel AA en WCAG 2.2) */
html {
  scroll-padding-top: 6rem;
}

/* Objetivos táctiles de al menos 24 por 24 píxeles CSS (2.5.8, nivel AA) */
button, .boton {
  min-width: 24px;
  min-height: 24px;
}
```

```html
<!-- BIEN: el orden lo marca el documento; tabindex="0" solo para elementos que no son focusables de origen -->
<input name="nombre">
<input name="apellidos">

<!-- tabindex="-1" permite enfocar por script (por ejemplo, un resumen de errores) sin entrar en el orden de Tab -->
<div id="resumen-errores" tabindex="-1"></div>
```

Un detalle: `:focus-visible` muestra el foco cuando el navegador detecta teclado, y no lo muestra al hacer clic en un botón. Algunos navegadores lo muestran también en campos de texto. No lo sustituyas por `:focus` si no tienes una razón concreta.

**Cómo se comprueba.** Recorre la página con Tab y Shift+Tab. Cada parada debe verse y el orden debe seguir la lectura. Tiene que existir una forma de salir de cualquier componente con el teclado (no puede haber trampas de foco, criterio 2.1.2, nivel A).

**Decisión.** Usa `:focus-visible` con un contorno de contraste suficiente y no quites el contorno sin poner otro. Nunca uses `tabindex` mayor que cero. Qué se rompe al elegir mal: el `outline: none` sin sustituto deja al usuario de teclado sin posición; el `tabindex` positivo crea un orden imposible de anticipar y cambia cada vez que alguien añade un campo.

### 2.5. Formularios y errores

**Fallo visible.** El lector anuncia «editar texto, vacío» sin decir qué hay que escribir. Al enviar, aparece un texto rojo bajo el campo, pero el lector no dice nada, y el foco se queda donde estaba.

**Código roto.**

```html
<input type="email" placeholder="Correo electrónico">
<span style="color:red">Formato no válido</span>
```

El `placeholder` no es una etiqueta: desaparece al escribir, tiene poco contraste y muchos lectores no lo anuncian como nombre (falla 3.3.2, instrucciones o etiquetas, nivel A). El error está solo en rojo y no está asociado al campo (fallan 1.4.1 y 3.3.1).

**Corrección.**

```html
<form action="/contacto" method="post">
  <fieldset>
    <legend>Datos de contacto</legend>

    <div class="campo">
      <!-- La etiqueta visible va unida al control con for e id -->
      <label for="email">Correo electrónico</label>

      <!-- autocomplete ayuda a rellenar y cumple 1.3.5 (finalidad del campo) -->
      <input id="email" name="email" type="email" autocomplete="email" required
             aria-describedby="email-ayuda email-error"
             aria-invalid="true">

      <p id="email-ayuda">Ejemplo: nombre@dominio.es</p>
      <!-- El error va en texto, no solo en color, y dice qué corregir (3.3.3) -->
      <p id="email-error">Falta la arroba. Escribe, por ejemplo, nombre@dominio.es</p>
    </div>
  </fieldset>

  <button type="submit">Enviar datos</button>
</form>
```

```js
// Tras validar, escribe el resumen y mueve el foco a él para que el lector lo anuncie.
// Requiere tabindex="-1" en el contenedor #resumen-errores (ver 2.4).
const resumen = document.querySelector('#resumen-errores');

function mostrarResumen(numeroErrores) {
  resumen.textContent = `Hay ${numeroErrores} error en el formulario. Revísalo antes de enviar.`;
  resumen.focus();
}
```

`fieldset` y `legend` agrupan controles relacionados, como las opciones de un mismo radio. El lector anuncia el grupo antes que cada opción. Con `novalidate` desactivas la validación del navegador: solo hazlo si vas a mostrar los mensajes tú, y con la asociación de la corrección anterior. Si no, deja la validación nativa, que ya anuncia los errores.

**Cómo se comprueba.** Envía el formulario vacío con el teclado. El foco debe llegar al resumen o al primer campo con error, el lector debe anunciar el error y el campo debe anunciarse con su etiqueta y su descripción.

**Decisión.** Etiqueta visible siempre con `label`, y el `placeholder` solo como ejemplo. Los errores van en texto, con `aria-invalid` y `aria-describedby`, y el foco se mueve al resumen cuando hay varios. Qué se rompe al elegir mal: un placeholder como etiqueta deja al usuario sin dato al escribir; un error solo en color pasa desapercibido; un mensaje genérico «Error» no dice qué corregir y provoca abandonos en formularios de pago.

### 2.6. Tablas

**Fallo visible.** El lector anuncia celdas sueltas («Plan», «Precio», «Básico», «9») sin decir a qué columna pertenece cada una. En móvil, una tabla de maquetación se rompe.

**Código roto.**

```html
<table>
  <tr><td>Plan</td><td>Precio</td></tr>
  <tr><td>Básico</td><td>9</td></tr>
</table>
```

No hay cabeceras, así que el lector no sabe qué significa cada celda. Tampoco hay título de la tabla.

**Corrección.**

```html
<table>
  <caption>Precios mensuales por plan</caption>
  <thead>
    <tr>
      <th scope="col">Plan</th>
      <th scope="col">Precio al mes</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Básico</th>
      <td>9 euros</td>
    </tr>
  </tbody>
</table>
```

`scope="col"` y `scope="row"` dicen a qué cabecera pertenece cada celda. `caption` da el título. Para tablas con cabeceras de dos niveles, el atributo `headers` relaciona cada celda con todas sus cabeceras, pero hoy casi nunca compensa: prefiere tablas simples [comprobar en el caso concreto].

Una tabla es para datos con relaciones. Para maquetar, usa Grid o Flexbox. Si una tabla de maquetación no puede evitarse en un sistema heredado, `role="presentation"` la quita del árbol de accesibilidad, pero entonces sus celdas tampoco son datos.

**Cómo se comprueba.** Con NVDA, navega a una celda con Ctrl+Alt+flechas: el lector debe anunciar la cabecera de columna y de fila. La auditoría automática detecta tablas sin cabeceras con bastante fiabilidad.

**Decisión.** Tabla solo para datos, con `caption`, `th` y `scope`; maquetación con CSS. Qué se rompe al elegir mal: una tabla de maquetación leída como datos mezcla el contenido y desordena la lectura; una tabla de datos sin cabeceras obliga al usuario a adivinar.

### 2.7. Multimedia: subtítulos, transcripción y audiodescripción

**Fallo visible.** Un vídeo se reproduce solo con sonido y una persona sorda no sabe qué dice. Un audio no tiene texto, y una persona sorda no puede seguirlo.

**Código roto.**

```html
<video src="tutorial.mp4" autoplay loop></video>
```

Sin subtítulos, falla 1.2.2 (subtítulos en contenido grabado, nivel A). Con `autoplay` y sonido, falla 1.4.2 (control del audio, nivel A) y es difícil de parar para el lector de pantalla.

**Corrección.**

```html
<video controls preload="metadata" width="640">
  <source src="tutorial.mp4" type="video/mp4">
  <track kind="captions" src="tutorial.es.vtt" srclang="es"
         label="Subtítulos en español" default>
  <p>
    Este vídeo muestra cómo crear una cuenta.
    <a href="tutorial-transcripcion.html">Lee la transcripción</a>.
  </p>
</video>
```

El fichero `tutorial.es.vtt` tiene este formato:

```text
WEBVTT

00:00:00.000 --> 00:00:03.200
Abre la página de registro y pulsa «Crear cuenta».

00:00:03.200 --> 00:00:07.500
Introduce el correo y una contraseña de al menos doce caracteres.
```

Un audio sin vídeo necesita una transcripción de texto (1.2.1, nivel A). Si la imagen transmite información que no está en la voz, por ejemplo una demostración visual sin narración, necesitas audiodescripción (1.2.5, nivel AA). Los subtítulos de directos son otro criterio (1.2.4, nivel AA) y no se resuelven con un fichero grabado.

Los subtítulos generados por reconocimiento automático sirven como borrador. Antes de publicar, revísalos: los nombres propios y los términos técnicos son lo que más falla.

**Cómo se comprueba.** Reproduce el vídeo sin sonido y comprueba que la información se entiende con los subtítulos. Activa los subtítulos en el reproductor y lee el texto contra el audio.

**Decisión.** Subtítulos para todo vídeo con voz, transcripción para todo audio, audiodescripción cuando la imagen aporta lo que la voz no dice, y nunca autoplay con sonido. Qué se rompe al elegir mal: el autoplay interrumpe al lector de pantalla y molesta a todos; los subtítulos automáticos sin revisión cambian el significado de lo que se dice.

### 2.8. Movimiento y `prefers-reduced-motion`

**Fallo visible.** Una persona con trastorno vestibular se marea al cambiar de sección porque las tarjetas se deslizan durante cuatro segundos. Un carrusel que avanza solo, sin botón de pausa, no se puede leer a tiempo.

**Código roto.**

```css
/* El deslizamiento dura 0,8 segundos y el carrusel nunca se detiene */
.tarjeta { transition: transform 0.8s; }
.carrusel { animation: deslizar 4s infinite; }
```

Un movimiento que dura más de cinco segundos, se repite o se inicia solo y no puede pararse incumple 2.2.2 (pausar, detener, ocultar, nivel A). Los parpadeos de más de tres destellos por segundo incumplen 2.3.1 (nivel A).

**Corrección.**

```css
/* Respeta la preferencia del sistema: si el usuario pide menos movimiento, quita las animaciones no esenciales */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

```html
<!-- El carrusel automático siempre tiene un control para pararlo -->
<div class="carrusel" aria-roledescription="carrusel">
  <button type="button" id="pausa-carrusel">Pausar el carrusel</button>
  <!-- ...diapositivas... -->
</div>
```

El truco de `0.01ms` es el más usado, pero deja el estado final visible sin animación, que es lo que se busca. No borres el movimiento que transmite estado si no lo sustituyes por texto: un indicador de carga animado necesita un texto «Cargando» en el árbol de accesibilidad.

**Cómo se comprueba.** En Windows, activa «Mostrar animaciones» desactivado, o en macOS «Reducir movimiento», y recarga la página. En DevTools puedes emular `prefers-reduced-motion` desde la pestaña de renderizado.

**Decisión.** Usa `prefers-reduced-motion` para reducir las animaciones no esenciales, y da control de pausa a todo lo que se mueve solo más de cinco segundos. Qué se rompe al elegir mal: quitar el único indicador de que algo carga deja al usuario sin información; no poner pausa a un carrusel incumple el criterio aunque el sistema esté en modo de reducción.

### 2.9. Enlaces

**Fallo visible.** En la lista de enlaces del lector aparecen cinco líneas «Leer más». Un enlace de imagen no tiene nombre. Un enlace que abre pestaña nueva no avisa.

**Código roto.**

```html
<a href="/ayudas/2026">Leer más</a>
<a href="/ayudas/2026/beca"><img src="beca.jpg" alt=""></a>
<a href="/docs" target="_blank">Documentación</a>
```

El primero falla 2.4.4 (propósito del enlace en su contexto, nivel A) porque su texto no dice a dónde lleva. El segundo tiene un enlace sin nombre accesible. El tercero abre una ventana sin avisar, lo que desorienta a quien usa lector de pantalla.

**Corrección.**

```html
<!-- El texto visible se completa con un texto solo para lector de pantalla -->
<a href="/ayudas/2026">Leer más <span class="solo-lector">sobre las ayudas de 2026</span></a>

<!-- El alt de una imagen dentro de un enlace describe el destino -->
<a href="/ayudas/2026/beca"><img src="beca.jpg" alt="Solicitar la beca de 2026"></a>

<!-- El aviso de pestaña nueva se dice en el propio enlace -->
<a href="/docs" target="_blank" rel="noopener">
  Documentación <span class="solo-lector">(se abre en una pestaña nueva)</span>
</a>
```

```css
/* Oculta visualmente el texto, pero lo deja en el árbol de accesibilidad */
.solo-lector {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
```

Un `aria-label` puede dar nombre a un enlace, pero no debe contradecir el texto visible. Si el texto visible dice «Descargar PDF» y el `aria-label` dice «Ficha técnica», quien usa control por voz dice «descargar PDF» y no encuentra el enlace (2.5.3, etiqueta en el nombre, nivel A).

**Cómo se comprueba.** Con NVDA, abre la lista de enlaces (NVDA+F7). Cada entrada debe entenderse sola. Los enlaces con el mismo texto deben llevar al mismo sitio.

**Decisión.** Escribe el texto del enlace para que se entienda fuera de su contexto, y usa texto oculto solo para completarlo. Qué se rompe al elegir mal: «Leer más» repetido deja la lista de enlaces inútil; un `aria-label` distinto del texto visible deja fuera al usuario de voz; un `target="_blank"` sin aviso desorienta.

### 2.10. ARIA: cuándo hace falta y cuándo empeora

ARIA (Accessible Rich Internet Applications, especificación de la W3C; la versión de referencia usada aquí es ARIA 1.2 [comprobar la versión vigente]) añade roles, propiedades y estados al árbol de accesibilidad. No cambia el comportamiento del elemento: un `role="button"` no añade foco ni teclado. Por eso ARIA mal puesto empeora la experiencia: el lector anuncia un control que no responde.

**Primera regla de ARIA.** Si puedes usar un elemento HTML (lenguaje de marcado de hipertexto) nativo con la semántica y el comportamiento que necesitas, úsalo, y no añadas ARIA. Lo dice la propia especificación.

**Fallo visible.** Un menú parece un botón. Al pulsarlo con el teclado no pasa nada, y el lector lo anuncia como texto o como nada.

**Código roto.**

```html
<!-- MAL: un div que parece botón. No recibe foco, no responde a Enter ni a Espacio -->
<div class="boton" onclick="abrirMenu()">Menú</div>

<!-- MAL: role="button" sin teclado. El lector anuncia botón; el teclado no lo activa -->
<span role="button" onclick="abrirMenu()">Menú</span>
```

**Corrección.**

```html
<!-- BIEN: el botón nativo ya trae rol, foco y activación con Enter y Espacio -->
<button type="button" aria-expanded="false" aria-controls="menu">Menú</button>
<ul id="menu" hidden>
  <li><a href="/perfil">Perfil</a></li>
  <li><a href="/salir">Salir</a></li>
</ul>
```

```js
// Abre y cierra el menú, actualiza aria-expanded y avisa del cambio sin mover el foco
const boton = document.querySelector('[aria-controls="menu"]');
const menu = document.getElementById('menu');
const estado = document.getElementById('estado');

boton.addEventListener('click', () => {
  const estabaAbierto = boton.getAttribute('aria-expanded') === 'true';
  boton.setAttribute('aria-expanded', String(!estabaAbierto));
  menu.hidden = estabaAbierto;          // hidden saca el panel del árbol de accesibilidad
  estado.textContent = estabaAbierto ? 'Menú cerrado' : 'Menú abierto';
});
```

```html
<!-- Región viva: debe existir antes de que cambie su contenido para que el lector la anuncie -->
<div id="estado" role="status" aria-live="polite"></div>
```

En este ejemplo, `aria-expanded` cambia el estado que el lector anuncia («expandido» o «no expandido»), `aria-controls` relaciona el botón con su panel, y `role="status"` anuncia el cambio sin robar el foco. Un `role="alert"` interrumpe la lectura, así que se reserva para errores urgentes.

Roles frecuentes y su trampa:

| Rol | Cuándo | Trampa |
| --- | --- | --- |
| `button` | Acción sobre la página | Sin script no hace nada; con `div`, nada de lo anterior |
| `navigation` | Bloque de enlaces de navegación | Usa `nav`; añadir el rol repetido no suma |
| `dialog` | Ventana modal | Usa el elemento `dialog` nativo con `showModal()` |
| `status` / `alert` | Mensajes que cambian | Solo si el contenido existía antes del cambio |
| `tablist`, `tree` | Widgets complejos | Exigen flechas, roles hijos y gestión de foco; evítalos salvo que sea imprescindible |

Un ejemplo de ARIA que no hace falta: `<a href="/" role="link">Inicio</a>` no aporta nada, porque `a` con `href` ya es enlace. Y `aria-hidden="true"` sobre un texto visible hace desaparecer ese texto para el lector, aunque se vea en pantalla.

**Cómo se comprueba.** Con el árbol de accesibilidad de DevTools (sección 3, procedimiento 5), cada control debe tener nombre, rol y estado correctos. Con NVDA, el botón del menú debe anunciarse como «Menú, botón, no expandido» y, al abrir, como «expandido».

**Decisión.** Usa el elemento nativo siempre que sirva; ARIA solo para estados y regiones que HTML no expresa, y en widgets complejos con su patrón completo. Qué se rompe al elegir mal: `role="button"` sin teclado crea un control inalcanzable; `aria-hidden` sobre contenido visible lo borra para el lector; un `aria-label` que oculta el texto visible hace imposible relacionarlo con lo que se ve.

### 2.11. Tecnologías de apoyo

Las personas usan la web con combinaciones de tecnologías. Lo que hay que comprobar depende de cuál usan.

| Tecnología | Quién la usa | Qué lee o hace | Qué comprobar |
| --- | --- | --- | --- |
| Lector de pantalla (NVDA, JAWS, VoiceOver, TalkBack, Orca) | Personas ciegas y con baja visión grave | El árbol de accesibilidad: nombre, rol, estado | Nombres, orden de lectura, anuncios de cambios |
| Teclado o conmutador | Personas con movilidad reducida, usuarios de lector | Tab, Shift+Tab, Enter, Espacio, flechas | Foco visible, orden, ausencia de trampas |
| Ampliación (zoom, lupa) | Baja visión | Reflujo del contenido | 320 píxeles CSS sin desplazamiento horizontal (1.4.10) y 400 por ciento de zoom |
| Contraste alto (modo forzado de colores) | Baja visión, fotosensibilidad | Sustituye colores por los del sistema | Bordes y foco visibles con `forced-colors` |
| Control por voz | Movilidad reducida | Nombra los controles por su texto visible | Nombre visible igual al accesible (2.5.3) |
| Subtítulos | Personas sordas o con dificultad auditiva | Texto sincronizado con el audio | Pista de subtítulos (`track`) y revisión |

Un caso típico: en modo de 400 por ciento de zoom, un menú horizontal con seis enlaces desaparece detrás de un icono y no se puede abrir. No es un fallo de diseño visual: es un fallo de reflujo (1.4.10) y de foco (2.4.11) a la vez. Por eso la prueba de zoom se hace con teclado y con el navegador ampliado, no solo mirando la pantalla.

**Decisión.** Prueba con la combinación de tecnología que usa el público de tu proyecto, al menos teclado y un lector de pantalla en los flujos críticos. Qué se rompe al elegir mal: probar solo con ratón y mirada deja sin probar la tecnología que más falla.

### 2.12. Auditoría: herramientas automáticas y sus límites

Las herramientas automáticas leen el DOM y aplican reglas. Detectan con bastante fiabilidad lo que es mecánico: falta de `alt`, de etiqueta, de `lang`, de título, contraste en texto con fondo sólido y cabeceras de tabla. Lo que no ven es lo que depende del sentido o del orden.

- **axe** (Deque, motor `axe-core`): reglas precisas y bien documentadas. Se integra en pruebas automáticas.
- **pa11y** (CLI y API para Node): ejecuta HTML_CodeSniffer o axe y da un informe por URL (localizador uniforme de recursos). Útil en integración continua.
- **Lighthouse** (Google, dentro de Chrome y como CLI): incluye una categoría de accesibilidad basada en axe. Sirve para una puntuación rápida, no para un informe completo.
- **WAVE** (WebAIM): extensión que marca los errores sobre la propia página.

Lo que no ven: si el texto alternativo describe bien la imagen, si el orden de lectura tiene sentido, si el foco entra en un modal y sale de él, si un mensaje de error se anuncia, si un vídeo tiene subtítulos correctos, si el texto de un enlace tiene sentido en su contexto. Se suele citar que las herramientas automáticas cubren una parte de los criterios, entre un tercio y la mitad [orientativo]. La revisión manual cubre el resto.

Muestreo: no audites al azar. Elige páginas por tipo (inicio, formulario, tabla, flujo de compra, buscador, página de error) y componentes repetidos. La metodología de la W3C para evaluar sitios, WCAG-EM, describe cómo elegir la muestra y documentar el resultado [comprobar versión].

**Decisión.** Usa herramientas automáticas en integración continua para las regresiones de marcado, y la revisión manual con teclado y lector en los flujos críticos. Qué se rompe al elegir mal: solo automático da una falsa sensación de cumplimiento; solo manual no detecta el `alt` que falta en la página nueva de mañana.

### 2.13. Usabilidad: norma, método y medida

**ISO 9241-11** (edición de 2018 [comprobar]) define la usabilidad como el grado en que un sistema permite a usuarios concretos alcanzar objetivos concretos con **eficacia**, **eficiencia** y **satisfacción** en un contexto de uso determinado. Son tres medidas distintas: si se completa la tarea, a qué coste de tiempo y esfuerzo, y cómo se siente quien la hace.

**Diseño centrado en el usuario** (ISO 9241-210, [comprobar]) es el proceso que sigue esa definición: entender el contexto de uso, especificar los requisitos de las personas, diseñar soluciones, evaluarlas y repetir. La evaluación no va al final: va en cada iteración.

**Heurísticas de Nielsen.** Son diez principios de evaluación experta, con un ejemplo de fallo y su corrección para cada uno:

| Heurística | Fallo de ejemplo | Corrección |
| --- | --- | --- |
| Visibilidad del estado del sistema | Al subir un fichero no hay indicador; el usuario pulsa tres veces | Barra de progreso y texto «Subiendo 40 por ciento» |
| Correspondencia con el mundo real | «Error 4xx» donde el usuario espera «No hay stock» | Lenguaje del usuario, no del servidor |
| Control y libertad del usuario | Un asistente de siete pasos sin forma de volver atrás | Botón «Atrás» que conserva los datos |
| Consistencia y estándares | El icono de guardar es una casa en una pantalla y un disco en otra | Mismo icono y mismo nombre en todo el producto |
| Prevención de errores | Botón «Borrar todo» junto a «Guardar», sin confirmación | Separación visual y confirmación para lo irreversible |
| Reconocer antes que recordar | Un código de referencia que hay que anotar en un papel | Mostrar la opción elegida y el historial reciente |
| Flexibilidad y eficiencia | Solo se puede filtrar con el formulario completo | Atajos para usuarios expertos y valores por defecto |
| Diseño estético y minimalista | Ocho bloques de publicidad alrededor del formulario | Solo la información que la tarea necesita |
| Ayudar a reconocer, diagnosticar y recuperarse de errores | «Campo inválido» | «La fecha es anterior a hoy. Escribe una fecha de este año» |
| Ayuda y documentación | Ayuda en un PDF de 80 páginas | Pista breve en el campo y enlace a la ayuda concreta |

**Arquitectura de información.** Es la organización de contenidos y su navegación: qué va en cada sección, con qué nombres y por qué caminos se llega. Una prueba sencilla es el **test de tarjetas** (card sorting): se pide a personas reales que agrupen y nombren contenidos, y la agrupación sale del consenso, no del gusto del equipo. Una señal de problema es que el mismo contenido aparezca con tres nombres.

**Patrones de interacción.** Son soluciones probadas a problemas repetidos: formularios de varios pasos, filtros, paginación, autocompletado, confirmación de acciones. Usar un patrón conocido reduce el aprendizaje, porque el usuario ya sabe cómo funciona. Inventar uno nuevo para algo que tiene patrón cuesta más de lo que parece.

**Prototipos de baja fidelidad.** Un boceto en papel o una maqueta sin estilos sirve para probar la estructura y la tarea. Se cambia en minutos y la persona evaluada no se distrae con el color. Se pasa a alta fidelidad cuando la estructura ya aguanta una prueba.

**Pruebas con usuarios.** Un planteamiento habitual es probar con unas cinco personas por perfil de usuario: Nielsen y Landauer (1993) mostraron que con cinco usuarios se encuentra una proporción grande de los problemas de usabilidad [orientativo]. Cada persona hace unas tareas definidas, en voz alta si es posible, y el moderador no ayuda salvo que la persona se bloquee del todo.

**Métricas.**

- **Tarea completada**: sí o no, con criterio escrito antes de la prueba. Es la métrica de eficacia.
- **Tiempo en la tarea**: segundos desde el inicio hasta la finalización. Es la de eficiencia. Compara tiempos entre personas solo si la tarea es la misma.
- **Errores**: número de acciones que no llevan al objetivo, con su tipo. Explica por qué una tarea cuesta.
- **SUS** (System Usability Scale, John Brooke, 1986): cuestionario de diez afirmaciones con escala de 1 (totalmente en desacuerdo) a 5 (totalmente de acuerdo). Es la medida de satisfacción. La puntuación va de 0 a 100 y la media de referencia suele citarse en torno a 68 [orientativo].

Cálculo de SUS: las afirmaciones impares (1, 3, 5, 7, 9) son positivas; a cada respuesta se le resta 1. Las pares (2, 4, 6, 8, 10) son negativas; a 5 se le resta cada respuesta. Se suman las diez cifras resultantes y el total se multiplica por 2,5. El procedimiento 8 lo hace paso a paso.

**Sesgos del evaluador.** Los más frecuentes:

- **Sesgo de confirmación**: el equipo busca lo que ya cree y no ve lo que contradice su idea.
- **Experto ciego**: quien diseñó la interfaz ya sabe cómo funciona, así que no ve la confusión.
- **Muestra interna**: probar con compañeros del equipo da resultados que no sirven para el público real.
- **Pregunta guiada**: «¿Te parece fácil?» induce la respuesta. Mejor: «Cuéntame qué harías ahora».
- **Presencia del moderador**: la persona se esfuerza por agradar y oculta sus dudas.

**Decisión.** Mide eficacia, eficiencia y satisfacción con métricas escritas antes de la prueba, prueba con personas del público real y evalúa en cada iteración. Qué se rompe al elegir mal: una evaluación experta sin usuarios reales encuentra problemas que el usuario no tiene y pasa por alto los que sí tiene; una prueba con compañeros da una satisfacción que no existe fuera del equipo.

---

## 3. Procedimientos paso a paso

Todos los procedimientos usan una misma página de práctica, con fallos deliberados. El objetivo es ver el fallo, la herramienta que lo detecta, lo que no detecta y la corrección verificada. Las salidas de los procedimientos 1 a 5 y 7 son las reales de la ejecución descrita en la cabecera.

### Procedimiento 1. Preparar la página de práctica con fallos

1. Crea una carpeta de trabajo, fuera de cualquier repositorio del proyecto:

   ```text
   mkdir -p ~/practica-accesibilidad
   cd ~/practica-accesibilidad
   ```

2. Crea `index.html` con el contenido siguiente. Tiene fallos de cada tipo a propósito:

   ```html
   <!DOCTYPE html>
   <html>                                   <!-- falta lang: el lector no sabe el idioma -->
   <head>
     <meta charset="utf-8">
     <title>Práctica</title>
     <style>
       .gris { color: #999999; }            /* contraste 2,85:1: falla 1.4.3 */
       button:focus, input:focus { outline: none; } /* quita el foco: falla 2.4.7 */
     </style>
   </head>
   <body>
     <div class="titulo">Solicitud de alta</div>   <!-- título sin encabezado real -->

     <img src="foto-equipo.jpg">                     <!-- sin alt: falla 1.1.1 -->

     <p class="gris">Campos obligatorios marcados con asterisco.</p>

     <form>
       <input type="text" placeholder="Nombre">     <!-- placeholder usado como etiqueta -->
       <input type="email" placeholder="Correo">
       <div class="boton" onclick="enviar()">Enviar</div>  <!-- div que parece botón -->
     </form>

     <a href="/mas">Leer más</a>
     <a href="/mas-info">Leer más</a>

     <script>
       function enviar() { alert('Enviado'); }
     </script>
   </body>
   </html>
   ```

3. Sirve la carpeta en local. El paquete `http-server` no necesita instalación global:

   ```text
   npx --yes http-server . -p 8080 -c-1
   ```

   Salida orientativa:

   ```text
   Starting up http-server, serving .
   Available on:
     http://127.0.0.1:8080
   ```

4. Comprueba que la página responde:

   ```text
   curl -i http://localhost:8080/index.html
   ```

   Salida orientativa (primeras líneas):

   ```text
   HTTP/1.1 200 OK
   Content-Type: text/html; charset=utf-8
   ```

   Si la respuesta es `404`, estás en otra carpeta: el servidor sirve el directorio desde el que lo lanzaste.

**Comprobación.** La página se ve en el navegador con el gris, el botón y los dos enlaces «Leer más». Si no se ve, revisa la carpeta.

### Procedimiento 2. Auditoría automática con pa11y

1. Ejecuta pa11y con su configuración por defecto, que aplica WCAG 2 nivel AA:

   ```text
   npx --yes pa11y http://localhost:8080/index.html
   ```

2. Lee el informe. Cada aviso trae el criterio (como `WCAG2AA.Principle1...1_1_1`), un mensaje y el selector del elemento. Salida real con pa11y 10.0.0 (seis errores; se muestra el final del código y el principio del mensaje):

   ```text
   error | 3_1_1.H57.2 | The html element should have a lang or xml:lang attribute ...
   error | Guideline1_1.1_1_1.H37 | Img element missing an alt attribute. ...
   error | 3_2_2.H32.2 | This form does not contain a submit button, ...
   error | H91.InputText.Name | This textinput element does not have a name available to an accessibility API. ...
   error | Guideline1_3.1_3_1.F68 | This form field should be labelled in some way. ...
   error | H91.InputEmail.Name | This emailinput element does not have a name available to an accessibility API. ...
   ```

3. Anota lo que la herramienta no ha marcado, que es lo que enseña este paso. pa11y **no** marca el contraste del texto gris (`#999999`, 2,85:1), ni que el `div` haga de botón, ni los dos «Leer más», ni la falta de encabezado. Sí marca los dos campos sin etiqueta, aunque tengan `placeholder`, y la ausencia de un botón de envío (lo ve porque no hay `button` ni `input type="submit"`). No es que esos fallos no existan: es el límite de la herramienta. Compara la salida con la lista de fallos de `index.html` que escribiste en el procedimiento 1.

**Comprobación.** pa11y encuentra seis errores y se salta, entre otros, el contraste y el `div` que hace de botón. Anótalos como límites.

### Procedimiento 3. Auditoría automática con axe

1. Ejecuta el CLI de axe sobre la misma URL:

   ```text
   npx --yes @axe-core/cli http://localhost:8080/index.html
   ```

2. Salida real con axe-core 4.10.2 (ejecutado en la página con `axe.run()`; el CLI imprime el mismo contenido con su propio formato). Seis reglas incumplidas y una regla «incompleta» que axe deja para revisión manual:

   ```text
   [critical] image-alt: la imagen no tiene texto alternativo (1 nodo)
   [serious]  color-contrast: el texto gris no llega a 4,5:1 (1 nodo)
   [serious]  html-has-lang: falta el atributo lang (1 nodo)
   [moderate] landmark-one-main: no hay región main (1 nodo)
   [moderate] page-has-heading-one: no hay h1 (1 nodo)
   [moderate] region: contenido fuera de regiones (6 nodos)
   incompletas: bypass (no se puede saber si hay un enlace para saltar el bloque)
   ```

3. Compara con pa11y: las herramientas **no** coinciden. axe marca el contraste, la falta de `main` y de `h1`; pa11y no. pa11y marca la falta de etiquetas en los campos; axe no, porque da por válido el nombre que sale del `placeholder` (el árbol de accesibilidad de Chrome le pone el nombre «Nombre»). Ninguna de las dos marca los dos «Leer más» (tienen texto, aunque repetido) ni el `div` que hace de botón. Por eso conviene usar dos y completar con el recorrido manual.

**Comprobación.** Anota en una tabla las reglas comunes y las exclusivas de cada herramienta. Esa tabla sirve de base para el informe de auditoría.

### Procedimiento 4. Recorrido manual con teclado

1. Recarga la página, haz clic en la barra de direcciones y pulsa Tab sin usar el ratón. Anota en cada parada qué elemento tiene el foco y si se ve.

2. Repite con Shift+Tab para volver atrás. El orden debe ser el inverso exacto.

3. Pulsa Enter sobre «Enviar». Como el `div` no entra en el orden de Tab, no puedes llegar a él con el teclado: anótalo como fallo de operabilidad.

4. Anota el resultado en una tabla:

   | Parada | Elemento | Foco visible | Resultado |
   | --- | --- | --- | --- |
   | 1 | Campo «Nombre» | No (el contorno se ha quitado) | Falla 2.4.7 |
   | 2 | Campo «Correo» | No | Falla 2.4.7 |
   | 3 | Primer enlace «Leer más» | Sí: es un enlace y conserva el contorno del navegador | Pasa 2.4.7, pero el texto es ambiguo (2.4.4) |
   | 4 | Segundo enlace «Leer más» | Sí | Igual que el anterior |
   | ninguna | «Enviar» (div) | No entra en el orden de Tab | Falla 2.1.1 |

   Orden real con Tab pulsado cinco veces en Chrome 156: Nombre, Correo, Leer más, Leer más y, a la quinta pulsación, vuelta al campo Nombre. El `div` nunca recibe el foco. El contorno solo se quitó de `button` e `input`, no de los enlaces, así que en este ejemplo los enlaces sí muestran el foco.

**Comprobación.** El resultado debe incluir las paradas sin foco visible y el botón que no entra en el orden de Tab. Ni pa11y ni axe detectaron ninguna de las dos cosas, y por eso el recorrido manual es obligatorio.

### Procedimiento 5. Árbol de accesibilidad en DevTools

1. Abre DevTools (F12 o Ctrl+Mayús+I en Windows y Linux, Cmd+Opción+I en macOS). Ve a la pestaña **Elements**.

2. Selecciona el elemento `<img>`. En el panel lateral busca la pestaña **Accessibility** (en algunas versiones está en el panel de estilos). Ahí aparece el nombre calculado: como no tiene `alt`, el nombre está vacío o es el nombre del fichero, según el navegador. En la lectura del árbol del navegador integrado (Chrome 156) la imagen sin `alt` y con el fichero inexistente ni aparece en el árbol.

3. Selecciona el `div` que hace de botón. El rol debe aparecer como ninguno o como genérico, y el nombre suele ser vacío o el texto plano, porque no es un control. Compara con el botón del menú de la sección 2.10: un `button` nativo muestra su rol «button» y su nombre «Enviar».

4. En Firefox, usa el **Accessibility Inspector** (pestaña del mismo nombre) y su árbol. Es el mismo árbol que lee NVDA en ese navegador.

Salida orientativa del árbol (el formato cambia según el navegador; la lectura real del árbol de la página rota dio `generic "Enviar"` para el `div`, `textbox "Nombre"` y `textbox "Correo"` para los campos, con el nombre tomado del `placeholder`, y `link "Leer más"` dos veces) para el botón nativo:

```text
Role: button
Name: Enviar
Focusable: true
Focused: false
```

Y para el `div`:

```text
Role: generic
Name: Enviar
Focusable: false
```

**Comprobación.** Cada control debe tener un rol que coincida con lo que hace. El `div` sin rol y sin foco es la prueba visible de que el lector no lo anuncia como botón.

### Procedimiento 6. Lector de pantalla NVDA con Firefox

1. Instala NVDA (software libre para Windows) desde su web oficial y arráncalo. Con la tecla Insert como modificador (NVDA+) puedes consultar sus comandos desde su menú.

2. Abre `http://localhost:8080/index.html` en Firefox y espera a que termine de cargar.

3. Usa estas teclas, una por una:

   | Tecla | Qué hace | Lo que debe anunciar NVDA |
   | --- | --- | --- |
   | H | Salta al siguiente encabezado | Como no hay `h1`, no hay salto: confirma que falta la estructura |
   | NVDA+F7 | Abre la lista de elementos | Enlaces «Leer más, enlace» dos veces, sin contexto |
   | F | Salta al siguiente campo de formulario | «Campo de edición, vacío» sin nombre |
   | Tab | Recorre los controles | El `div` no aparece |
   | D | Salta al siguiente punto de referencia | Ninguno: falta `main` y `nav` |

4. Anota lo que oyes. La prueba no es si el lector «funciona», sino si la página dice al usuario qué hay en cada punto.

Salida orientativa de NVDA al entrar en el campo «Nombre» (sin etiqueta): «Campo de edición, Nombre, vacío». Como el campo tiene `placeholder`, algunas combinaciones de navegador y lector anuncian «Nombre»; otras, nada. Eso es justamente el problema de usar el `placeholder` como etiqueta.

**Comprobación.** Al menos cuatro de las cinco teclas deben revelar un fallo. Si no revelan ninguno, la página no es la del procedimiento 1 o el lector no está activo.

Este procedimiento **no se ejecutó**: no hay lector de pantalla en el equipo de prueba. Lo que sí se comprobó es el árbol de accesibilidad de Chrome (procedimiento 5), que es lo que el lector lee: allí el campo sí tiene nombre, el del `placeholder`. Todo lo demás de este procedimiento es esperado `[comprobar con NVDA]`.

### Procedimiento 7. Corregir, verificar y volver a auditar

1. Corrige `index.html` con las soluciones de la sección 2: `lang="es"`, `alt` en la imagen, `label` en cada campo, `:focus-visible` en vez de `outline: none`, un `button` en vez del `div` y `alt` o texto único en cada enlace «Leer más». Cambia el gris a `#595959`.

2. Vuelve a ejecutar pa11y y axe:

   ```text
   npx --yes pa11y http://localhost:8080/index.html
   ```

   Salida real. Con `<button type="button" onclick="enviar()">` pa11y devuelve un error: `This form does not contain a submit button` (H32.2). Con `<button type="submit">`, pa11y devuelve cero errores y axe, cero violaciones. Es un fallo que el procedimiento tiene que prever: un `button` que no envía no cuenta como botón de envío para pa11y, y la página corregida debe usar `type="submit"`.

3. Repite el recorrido con teclado del procedimiento 4. Ahora cada parada debe verse, y el botón «Enviar» debe entrar en el orden de Tab. Si el botón recibe foco pero Enter no envía, revisa que sea `type="submit"` dentro del formulario.

4. Repite la lectura con NVDA del procedimiento 6. El resultado debe cambiar: el campo anuncia su nombre y el enlace su texto.

**Comprobación.** La auditoría automática debe quedar limpia y el recorrido manual debe pasar. Si la automática queda limpia y el teclado no, no has terminado: la automática no lo ve.

Nota: la página corregida usada en la ejecución añadió también `<main>`, un `h1`, un título propio y dos enlaces con texto distinto; con eso axe queda sin violaciones. El recorrido con teclado y NVDA de los pasos 3 y 4 no se repitió.

### Procedimiento 8. Prueba de usabilidad con tres personas y cálculo de SUS

Este procedimiento usa tres personas para que el cálculo quepa en la página. En un estudio real, usa cinco o más personas por perfil de usuario.

1. **Define la tarea y su criterio de éxito antes de empezar.** Ejemplo: «Crea una cuenta con un correo y una contraseña, y confirma que la cuenta existe». Criterio: la cuenta aparece en la pantalla de inicio de sesión con el correo escrito.

2. **Escribe el guion de la sesión.** Presentación, un minuto de consentimiento, la tarea leída en voz alta, la pregunta «cuéntame lo que estás mirando», y no ayudar salvo bloqueo total.

3. **Mide mientras se hace.** Anota por persona: tarea completada (sí o no), tiempo en segundos con un cronómetro y número de errores (pulsaciones que no llevan al objetivo).

4. **Pasa el cuestionario SUS al terminar.** Las diez afirmaciones son las estándar, en escala de 1 a 5.

5. **Calcula la puntuación.** Impares: respuesta menos 1. Pares: 5 menos respuesta. Suma y multiplica por 2,5.

Resultados de la práctica (ficticios, para repetir el cálculo):

| Persona | Tarea | Tiempo | Errores | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | Sí | 95 s | 1 | 4 | 2 | 5 | 1 | 4 | 2 | 5 | 2 | 4 | 1 |
| B | Sí | 140 s | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| C | No | 210 s | 5 | 3 | 2 | 4 | 1 | 4 | 2 | 3 | 3 | 4 | 1 |

Cálculo, persona A (respuestas 4, 2, 5, 1, 4, 2, 5, 2, 4, 1):

```text
Impares (1, 3, 5, 7, 9):   4-1=3   5-1=4   4-1=3   5-1=4   4-1=3   -> suma 17
Pares   (2, 4, 6, 8, 10):  5-2=3   5-1=4   5-2=3   5-2=3   5-1=4   -> suma 17
Total: 17 + 17 = 34
SUS = 34 x 2,5 = 85
```

Cálculo, persona B (todas las respuestas en 3): impares, 3-1=2 cada una, suma 10; pares, 5-3=2 cada una, suma 10. Total 20, SUS = 20 x 2,5 = 50.

Cálculo, persona C (respuestas 3, 2, 4, 1, 4, 2, 3, 3, 4, 1): impares 3-1=2, 4-1=3, 4-1=3, 3-1=2, 4-1=3, suma 13; pares 5-2=3, 5-1=4, 5-2=3, 5-3=2, 5-1=4, suma 16. Total 13+16=29, SUS = 29 x 2,5 = 72,5.

Media de las tres: (85 + 50 + 72,5) / 3 = 69,2.

Lectura del resultado: la media ronda la referencia de 68 [orientativo], pero el reparto importa más que la media. La persona C no completó la tarea y dio 72,5: la satisfacción no garantiza eficacia. Por eso la tarea completada y los errores se miran junto al SUS, no en lugar de él.

**Comprobación.** Repite el cálculo con una calculadora. Si no te sale el mismo total, revisa qué elementos restaste: la resta de los impares es a la respuesta, la de los pares es desde 5.

Nota sobre el procedimiento: las cifras de la tabla son inventadas para practicar el cálculo. No corresponden a ninguna prueba real y no se ejecutó ninguna sesión. El cálculo se repitió con código: 85, 50, 72,5 y media 69,17.

---

## 4. Decisiones técnicas

### 4.1. ARIA frente a elemento nativo en un menú desplegable

**Problema.** Hay que construir un desplegable que muestra y oculta una lista de opciones de cuenta.

**Opciones.**

- (a) Un `div` con `role="button"`, `tabindex="0"` y JavaScript que gestione Enter, Espacio, Escape y las flechas.
- (b) Un `button` con `aria-expanded` y `aria-controls`, y JavaScript para mostrar y ocultar el panel.
- (c) Un elemento `details` con `summary`, que el navegador resuelve sin JavaScript.

**Criterio.** La opción (c) gana si el diseño permite el aspecto que necesitas, porque el navegador gestiona el foco, el teclado y el estado. La (b) es la alternativa cuando necesitas controlar el comportamiento. La (a) solo se justifica si ya existe un patrón de widget completo que cubra todo lo demás, y en ese caso conviene copiarlo de una guía de patrones antes que escribirlo a mano.

**Coste de equivocarse.** La (a) obliga a reproducir a mano el comportamiento de un botón y de un menú: foco, activación, cierre con Escape y devolución del foco. Cada detalle que falta es un fallo de operabilidad y de robustez, y suele aparecer en auditoría o en una queja de un usuario de teclado. La (c) limita el diseño; si el equipo no lo acepta, pasa a la (b), que sí permite estilo completo con el mismo elemento de control.

### 4.2. Foco: contorno nativo, contorno propio o ninguno

**Problema.** El diseño pide quitar el contorno de foco por estética.

**Opciones.**

- (a) Dejar el contorno nativo del navegador.
- (b) Quitar el contorno y poner uno propio con `:focus-visible`.
- (c) Quitar el contorno sin sustituto.

**Criterio.** La (b) es la correcta si el contorno propio cumple contraste (1.4.11, 3:1 frente al fondo) y se ve sobre todos los fondos de la página. La (a) es la de menor riesgo y se puede usar siempre. La (c) no es una opción: falla 2.4.7 de forma directa.

**Coste de equivocarse.** Con (c), un usuario de teclado no sabe dónde está y abandona. Con (b) mal hecha, el contorno desaparece sobre el fondo de la tarjeta y el fallo se parece a (c) pero se descubre tarde. Un contorno de 2 píxeles en gris claro sobre fondo blanco es el caso típico. La prueba se hace con teclado en todas las pantallas, no solo en la principal.

### 4.3. Validación nativa o personalizada

**Problema.** Un formulario de pago tiene cinco campos con reglas propias: el número de tarjeta, la fecha de caducidad y el código de seguridad.

**Opciones.**

- (a) Validación nativa del navegador, con los atributos `required`, `pattern` y `type`.
- (b) Validación propia con mensajes en texto, asociados al campo, y resumen de errores con foco.
- (c) Validación solo en el servidor, con la página recargada.

**Criterio.** La (a) es la base y siempre conviene tenerla, porque el navegador ya anuncia errores a los lectores. La (b) se usa cuando los mensajes deben ser específicos y en el idioma de la aplicación, con `aria-describedby` y el resumen. La (c) sola falla: obliga a recargar, pierde los datos y no ofrece pistas en el campo (3.3.1 y 3.3.3).

**Coste de equivocarse.** Un formulario de pago que solo marca errores en rojo y sin mensaje específico se abandona. Un formulario que recarga y borra los datos repite el trabajo del usuario. La medida es el abandono en el paso de pago, y ese dato lo mira el equipo de producto, no solo el de accesibilidad.

### 4.4. Automatización en integración continua o revisión manual

**Problema.** El proyecto quiere evitar que una regresión de accesibilidad llegue a producción, y el presupuesto no da para auditorías manuales en cada entrega.

**Opciones.**

- (a) Solo herramientas automáticas (pa11y o axe) en integración continua, sobre las páginas clave.
- (b) Herramientas automáticas en integración continua y revisión manual con teclado y lector en los flujos críticos cada cierto número de entregas.
- (c) Solo revisión manual, sin herramientas.

**Criterio.** La (b) es la recomendada. La automática atrapa las regresiones de marcado a coste casi nulo y sin ruido. La manual cubre lo que la automática no ve y se reparte entre entregas. La (a) da una falsa sensación de cumplimiento. La (c) no escala y depende de la memoria del revisor.

**Coste de equivocarse.** Con (a), el equipo cree que cumple y la primera queja la recibe un usuario de lector de pantalla. Con (c), las regresiones se detectan tarde y cuestan más en reparación. La medida del coste es el número de incidencias abiertas por usuarios que llegan a producción, y ese número debería bajar con la combinación (b).

---

## 5. Errores frecuentes y diagnóstico

### 5.1. «El botón no se anuncia» con un `div` y `onclick`

- **Síntoma.** El lector lee «Enviar» como texto y no como botón. Con Tab, el control no recibe foco.
- **Causa.** El `div` no tiene rol, no es focusable y no responde a Enter ni a Espacio.
- **Comprobación.** En DevTools, el panel de accesibilidad muestra rol «generic» o ninguno y «Focusable: false».
- **Arreglo.** Sustituye el `div` por un `button type="button"`. Si no puedes cambiar el marcado, añade `role="button"`, `tabindex="0"` y los manejadores de teclado, y reconoce que lo estás reconstruyendo a mano.

### 5.2. El foco desaparece al abrir un modal

- **Síntoma.** Al abrir un diálogo, el foco se queda en la página de fondo. Con Tab, el usuario recorre elementos que no se ven, o no puede salir del modal.
- **Causa.** El modal no mueve el foco dentro de sí mismo, o no lo devuelve al cerrarse. Puede tener además `outline: none` sobre sus botones.
- **Comprobación.** Abre el modal con teclado y pulsa Tab. Si el foco sale hacia la página de fondo, es el fallo.
- **Arreglo.** Usa el elemento `dialog` con `showModal()`, que aísla el foco del resto de la página, y comprueba al cerrar que el foco vuelve al botón que lo abrió (comprobado en Chrome 156; verifícalo en el navegador objetivo). Escape debe cerrarlo.

### 5.3. El error no se anuncia

- **Síntoma.** Al enviar el formulario, aparece el texto rojo bajo el campo, pero el lector no dice nada y el foco no se mueve.
- **Causa.** El mensaje está en el DOM, pero no está asociado al campo con `aria-describedby`, ni el campo lleva `aria-invalid`, ni hay un resumen con foco o región viva.
- **Comprobación.** En el árbol de accesibilidad, el campo no muestra «inválido» y su descripción está vacía.
- **Arreglo.** Añade `aria-invalid="true"` y `aria-describedby` apuntando al texto del error. Si hay varios errores, escribe un resumen en un contenedor con `tabindex="-1"` y mueve el foco allí.

### 5.4. «La auditoría dice cero errores, pero no se puede usar»

- **Síntoma.** pa11y o axe no marcan nada, y un usuario de teclado no puede completar el formulario.
- **Causa.** Las herramientas no evalúan el orden de foco en componentes dinámicos, la trampa de foco ni si el texto de un enlace tiene sentido. Tampoco evalúan si un widget personalizado responde a las teclas.
- **Comprobación.** Haz el recorrido manual del procedimiento 4 en la página que falla.
- **Arreglo.** Documenta el fallo como límite de la herramienta, añade una prueba de teclado al plan de revisión y, si el componente es repetido, cámbialo por el elemento nativo (sección 4.1).

### 5.5. El texto gris pasa la vista del diseñador y falla la medición

- **Síntoma.** Los textos secundarios son apenas legibles en una pantalla con brillo bajo o con luz de sol.
- **Causa.** El gris se eligió a ojo sobre un fondo que no es blanco puro, o sobre un degradado que cambia el ratio en cada zona.
- **Comprobación.** Mide el ratio con el selector de color de DevTools en la zona más clara y en la más oscura del degradado.
- **Arreglo.** Fija la paleta por pares de texto y fondo, como en la sección 2.3, y usa la variable del color en vez de valores repetidos.

### 5.6. Un `alt` que describe mal la imagen

- **Síntoma.** El lector anuncia «gráfico» o «imagen de equipo» donde el usuario necesita saber qué dice el gráfico.
- **Causa.** El alt es genérico o se escribió sin mirar qué transmite la imagen. Las herramientas automáticas no lo detectan.
- **Comprobación.** Pide a alguien que no haya visto la imagen que la describa a partir del alt solo. Si no sabe qué dice, el alt no sirve.
- **Arreglo.** Describe la información que la imagen transmite en la frase que la contiene. Si es decorativa, `alt=""`.

### 5.7. Los controles de un carrusel se leen en el orden equivocado

- **Síntoma.** Al navegar con Tab, el foco salta entre diapositivas ocultas o pasa de la última al pie.
- **Causa.** Las diapositivas no ocultas están fuera de pantalla con CSS, pero siguen en el orden de Tab, o `tabindex` positivo reordena los controles.
- **Comprobación.** Pulsa Tab dentro del carrusel y anota en cada parada si el elemento se ve.
- **Arreglo.** Oculta las diapositivas no activas con `hidden` o `inert`, y deja `tabindex` sin valores positivos.

---

## 6. Perspectiva profesional

**Coste.** Accesibilidad tiene coste de diseño y de desarrollo, y tiene más coste cuando llega tarde. Corregir un patrón de componente en la biblioteca cuesta una vez; corregirlo en cada pantalla cuesta cada vez. El coste de una auditoría externa varía mucho según el tamaño del sitio y el nivel exigido: pide presupuesto por muestra, no por página [orientativo].

**Riesgo.** En el sector público, la falta de declaración o de canal de reclamación es un incumplimiento formal, y la queja de un usuario puede llevar a la inspección. En el sector de consumo, el Acta añade obligaciones desde 2025. Para una empresa privada el riesgo es sobre todo reputacional y contractual, porque muchos pliegos exigen WCAG AA.

**Mantenimiento.** Una regresión de accesibilidad entra con cada cambio de marcado. La integración continua con pa11y o axe en las páginas clave detecta lo mecánico. La revisión manual se reparte entre entregas. Un sistema de componentes con los elementos nativos y los estados ya resueltos reduce el número de sitios donde puede romperse.

**Seguridad.** Un atributo ARIA mal puesto no es un problema de seguridad, pero un mensaje de error que revela información interna sí lo es, y un canal de reclamación que no se responde deja un registro que se puede auditar. Los dos temas se cruzan con la validación de formularios de la unidad 4.

**Cumplimiento.** La declaración de accesibilidad es un documento vivo: fecha, nivel, partes no accesibles y alternativas. Se revisa cuando cambia el sitio, no solo cuando lo pide la norma. Guarda el informe de auditoría y las pruebas de teclado con fecha, para poder demostrar el estado en cada momento.

---

## 7. Para profundizar

1. [WCAG 2.2, Recomendación del W3C (2023)](https://www.w3.org/TR/WCAG22/): texto normativo de los criterios, con sus notas.
2. [Guía rápida de WCAG 2.2 (W3C, 2023)](https://www.w3.org/WAI/WCAG22/quickref/): los criterios filtrables por nivel y tipo, para consultar durante una auditoría.
3. [WAI (Iniciativa de Accesibilidad Web)-ARIA Authoring Practices Guide (W3C)](https://www.w3.org/WAI/ARIA/apg/): patrones de widgets con su comportamiento de teclado.
4. [Real Decreto 1112/2018 en el Boletín Oficial del Estado (BOE)](https://www.boe.es/buscar/act.php?id=BOE-A-2018-12699): texto del sector público y su anexo de declaración. El identificador y el título se comprobaron el 28 de noviembre de 2026.
5. [ISO 9241-11:2018, usabilidad, definición y componentes](https://www.iso.org/standard/63500.html) [comprobar el identificador]: la norma que define la medida de eficacia, eficiencia y satisfacción.

Para la práctica con lector de pantalla, la documentación oficial de NVDA (NV Access, versión actual) es la referencia de comandos [comprobar la versión].

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
