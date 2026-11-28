---
title: "Usabilidad y accesibilidad · Casos prácticos resueltos"
description: "Siete casos resueltos de accesibilidad y usabilidad: contraste, formulario y teclado con depuración, ARIA frente a HTML nativo, rediseño de un flujo, plan de pruebas con usuarios y marco legal."
section: cliente
unit: usabilidad
unit_n: 3
kind: casos
order: 50
revision: 2026-11
estado: borrador
ejecutado: parcial
entorno: "Chrome 156 (navegador integrado), Node 26.13, noviembre de 2026"
tags:
  - accesibilidad
  - usabilidad
  - wcag
  - casos
---

# Usabilidad y accesibilidad · Casos prácticos resueltos

> **Cómo usar esto.** Cada caso trae enunciado, lo que se pide, solución y una rúbrica de diez puntos.
> Resuélvelo primero sin mirar la solución y puntúate. Lo que más enseña es **justificar** cada decisión:
> una accesibilidad que no sabe explicar por qué funciona no se puede mantener. Los cálculos de contraste
> y de SUS (escala de usabilidad de sistemas) de este documento se recalcularon con código el 28 de noviembre de 2026 y coinciden (los ratios
> van redondeados). Los casos 2 y 3 se ejecutaron en Chrome 156 con teclado real; los casos 4, 5, 6 y 7 son de
> decisión y de método, y no hay nada que ejecutar salvo el cálculo de SUS. Contrasta siempre un color con una
> herramienta antes de dar un caso por cerrado.

Los siete casos recorren la unidad: auditoría de contraste, depuración de un formulario, navegación con
teclado, una decisión entre ARIA (aplicaciones de Internet enriquecidas accesibles) y HTML (lenguaje de marcado de hipertexto) nativo, rediseño de un flujo con heurísticas y un plan de pruebas
con usuarios y la decisión sobre qué norma obliga a cada cliente. Los casos 2 y 3 son de depuración: hay un síntoma, hay un error en la consola y hay que
llegar a la causa. El caso 6 integra apartados del técnico y es el más largo.

---

## Caso 1. Contraste en una tienda en línea

**Nivel: 1**

**Enunciado.** Una tienda de material de oficina revisa la página de producto. Los colores actuales son
estos, en modo claro:

| Elemento | Texto | Fondo |
| --- | --- | --- |
| Precio anterior, tachado | #9aa0a6 | #ffffff |
| Texto de ayuda («Envío en 24 horas») | #767676 | #ffffff |
| Botón «Añadir a la cesta» | #ffffff | #f5a623 |
| Enlace «Ver ficha técnica» | #1b5e9c | #ffffff |

Además, el precio con descuento aparece solo en rojo (#d32f2f), sin negrita, sin etiqueta y sin icono.

**Se pide.**

1. Calcular el contraste de cada par y decir cuál cumple el criterio 1.4.3 de WCAG (pautas de accesibilidad para el contenido web) 2.2. El mínimo es 4,5:1
   para texto normal y 3:1 para texto grande (18 puntos, o 14 puntos en negrita).
2. Proponer un color corregido para cada par que falla, manteniendo la marca lo máximo posible.
3. Decir qué criterio cubre el precio en rojo y qué arreglo lo resuelve.

**Solución.**

La luminancia relativa se calcula con L = 0,2126 · R + 0,7152 · G + 0,0722 · B, usando los canales ya
linealizados. El contraste es (L1 + 0,05) / (L2 + 0,05), con L1 la luminancia del color más claro. El
blanco tiene L = 1.

```text
Par                                Ratio     Mínimo   Resultado
Precio anterior / blanco           2,6:1     4,5:1    No cumple
Texto de ayuda / blanco            4,54:1    4,5:1    Cumple, por muy poco
Blanco / naranja #f5a623           2,0:1     4,5:1    No cumple
Enlace azul / blanco               6,7:1     4,5:1    Cumple
```

Correcciones:

- Precio anterior: #5f6368 sobre blanco, más de 6:1. Sigue siendo un gris claramente secundario, así que
  conserva la jerarquía visual.
- Botón: texto blanco sobre #b35c00, unos 4,7:1. Otra opción que mantiene el naranja de marca: texto
  #1a1a1a sobre #f5a623, unos 8,6:1. Cualquiera de las dos vale; lo importante es elegir una y probarla.
- Texto de ayuda: cumple, pero en el límite. Si mañana la tarjeta pasa a fondo gris, el texto deja de
  cumplir. Con #595959, unos 7:1, sobra margen.
- Precio rebajado: el rojo es un color, y el criterio 1.4.1 (uso del color) exige que la información
  también se transmita de otra forma. Basta con una etiqueta de texto («Oferta» o «Antes 24,90 €») y
  negrita. Así, quien no distingue el rojo sigue entendiendo el precio.

**Rúbrica (10 puntos).**

- Apartado 1: 4 puntos (calcula los cuatro ratios y decide cuál cumple, 3; distingue texto normal de texto grande y su umbral, 1).
- Apartado 2: 3 puntos (colores corregidos que cumplen el umbral, con su ratio, 2; indica que la comprobación final se hace con herramienta y con revisión manual, 1).
- Apartado 3: 3 puntos (aplica el criterio 1.4.1 al precio en rojo y propone una señal de texto).

**Comentario.** El error habitual es fiarse del ojo: el gris #9aa0a6 parece suficiente en un monitor bien
calibrado y no lo es a la luz del sol. Otra trampa es el 4,54:1 del texto de ayuda: pasa, pero cualquier
cambio de fondo lo tumba. Por eso el contraste se revisa cada vez que cambia el diseño, no solo una vez.

---

## Caso 2. Depuración: el formulario que no anuncia nada

**Nivel: 2. Depuración**

**Enunciado.** Un formulario de solicitud de información tiene validación en el navegador. Con lector de
pantalla no se anuncia ningún error, y al enviarlo vacío el servidor recibe la petición sin datos. La
consola muestra este mensaje al cargar la página:

```text
Uncaught TypeError: Cannot read properties of null (reading 'addEventListener')
```

Este es el código completo, sin recortar:

```html
<form id="solicitud" action="/solicitud" method="post" novalidate>
  <div class="campo">
    <span>Nombre</span>
    <input type="text" id="nombre" placeholder="Nombre y apellidos">
    <span class="error" id="error-nombre"></span>
  </div>
  <div class="campo">
    <span>Correo electrónico</span>
    <input type="email" id="correo" placeholder="correo@dominio.es">
    <span class="error" id="error-correo"></span>
  </div>
  <button type="submit">Enviar solicitud</button>
</form>
<script type="module" src="/js/solicitud.js"></script>
```

```js
// js/solicitud.js
const formulario = document.getElementById('solicitud');
const nombre = document.getElementById('nombre');
const correo = document.getElementById('correo');

document.getElementById('campo-nombre').addEventListener('input', comprobarNombre);
document.getElementById('campo-correo').addEventListener('input', comprobarCorreo);

function comprobarNombre() {
  const error = document.getElementById('error-nombre');
  error.textContent = nombre.value.trim().length < 2 ? 'Escribe tu nombre, al menos dos letras.' : '';
}

function comprobarCorreo() {
  const error = document.getElementById('error-correo');
  error.textContent = correo.checkValidity() ? '' : 'Escribe un correo válido.';
}

formulario.addEventListener('submit', (evento) => {
  comprobarNombre();
  comprobarCorreo();
  if (!formulario.checkValidity()) evento.preventDefault();
});
```

**Se pide.**

1. Explicar el mensaje de error y decir qué línea del script lo provoca y por qué.
2. Explicar por qué el formulario se envía vacío aunque el script tenga un controlador de envío.
3. Señalar los dos fallos de accesibilidad que no dependen del script.
4. Corregir el código y decir cómo se comprueba.

**Solución.**

Procedimiento de diagnóstico:

1. Abre la consola del navegador (F12, pestaña Consola) y lee el primer error, no el último. Un error de
   tipo `TypeError` con «null» significa que se ha intentado leer algo de un valor que es `null`.
2. `document.getElementById` devuelve `null` cuando no existe ningún elemento con ese id. Escribe en la
   consola `document.getElementById('campo-nombre')`. Devuelve `null`: el id real del campo es `nombre`,
   no `campo-nombre`. El id del campo está en el HTML, así que el problema es el id que pide el script.
3. El error ocurre en la primera línea de escucha, y la consola lo sitúa en `solicitud.js:6`. En un módulo, una excepción no capturada detiene
   la ejecución de lo que queda del script. El controlador de `submit`, que va al final, nunca se registra.
   Por eso el envío sale sin validar: `novalidate` desactiva la validación del navegador y nada la sustituye.
4. Para los fallos de accesibilidad, abre el árbol de accesibilidad (DevTools, pestaña Accessibility). Los
   campos aparecen sin nombre porque «Nombre» y «Correo electrónico» son `span`, no `label`. Y los mensajes
   de error no están asociados al campo ni anunciados.

Causa: el id de la línea 6 (la primera escucha) no coincide con el HTML, y nadie comprobó que el script funcionaba. El fallo de
accesibilidad tiene la misma raíz: se escribió el texto visible sin la relación que lo hace comprensible.

Corrección del HTML:

```html
<form id="solicitud" action="/solicitud" method="post" novalidate>
  <div class="campo">
    <label for="nombre">Nombre</label>
    <input type="text" id="nombre" name="nombre" autocomplete="name" required
           aria-describedby="ayuda-nombre error-nombre">
    <p id="ayuda-nombre" class="ayuda">Nombre y apellidos.</p>
    <p id="error-nombre" class="error" role="alert"></p>
  </div>

  <div class="campo">
    <label for="correo">Correo electrónico</label>
    <input type="email" id="correo" name="correo" autocomplete="email" required
           aria-describedby="error-correo">
    <p id="error-correo" class="error" role="alert"></p>
  </div>

  <button type="submit">Enviar solicitud</button>
</form>
<script type="module" src="/js/solicitud.js"></script>
```

Corrección del script:

```js
const formulario = document.getElementById('solicitud');
const nombre = document.getElementById('nombre');
const correo = document.getElementById('correo');
const errorNombre = document.getElementById('error-nombre');
const errorCorreo = document.getElementById('error-correo');

function marcar(campo, zonaError, texto) {
  zonaError.textContent = texto;
  campo.setAttribute('aria-invalid', texto ? 'true' : 'false');
  return texto === '';
}

function comprobarNombre() {
  const texto = nombre.value.trim().length < 2 ? 'Escribe tu nombre, al menos dos letras.' : '';
  return marcar(nombre, errorNombre, texto);
}

function comprobarCorreo() {
  const texto = correo.checkValidity() ? '' : 'Escribe un correo válido, por ejemplo nombre@dominio.es.';
  return marcar(correo, errorCorreo, texto);
}

nombre.addEventListener('input', comprobarNombre);
correo.addEventListener('input', comprobarCorreo);

formulario.addEventListener('submit', (evento) => {
  const nombreOk = comprobarNombre();
  const correoOk = comprobarCorreo();
  if (!nombreOk || !correoOk) {
    evento.preventDefault();
    (nombreOk ? correo : nombre).focus();
  }
});
```

Comprobación: la consola queda sin errores; al enviar vacío, el foco va al primer campo con error y el
lector de pantalla (NVDA, lector de pantalla gratuito, en Windows o VoiceOver en macOS) anuncia el mensaje; el árbol de accesibilidad
muestra «Nombre» y «Correo electrónico» como nombres de los campos.

**Rúbrica (10 puntos).**

- Apartado 1: 4 puntos (lee el mensaje y explica qué significa «null», 2; localiza el id incorrecto con una comprobación en la consola, no solo por intuición, 2).
- Apartado 2: 2 puntos (explica por qué el envío llega sin validar: el script se detiene y `novalidate` apaga la validación nativa).
- Apartado 3: 1 punto (señala los dos fallos de accesibilidad: etiquetas que son `span` y errores sin asociar).
- Apartado 4: 3 puntos (corrige con `label` asociado, mensajes con `role` y `aria-invalid`, foco al primer error y una comprobación con consola, teclado o lector).

**Comentario.** Un error en la consola no es ruido: en este caso era el único lugar donde aparecía la
causa. Y el arreglo no añade líneas de accesibilidad que pesen: son los mismos campos con una etiqueta real
y un mensaje asociado. El mensaje de error también es contenido, no un adorno para quien ve el color rojo.

---

## Caso 3. Depuración: el menú que solo se abre con el ratón

**Nivel: 2. Depuración**

**Enunciado.** La navegación de un portal de formación tiene un desplegable «Cursos». Con ratón parece
funcionar, pero con teclado no se llega a ninguno de sus enlaces. Al hacer clic en «Cursos», la consola
muestra:

```text
Uncaught ReferenceError: abrirMenu is not defined
```

Este es el código completo:

```html
<nav aria-label="Principal">
  <div class="menu-item" onclick="abrirMenu('cursos')">Cursos</div>
  <div class="panel" id="panel-cursos">
    <a href="/cursos/web">Desarrollo web</a>
    <a href="/cursos/datos">Bases de datos</a>
  </div>
  <a href="/contacto">Contacto</a>
</nav>
<script type="module" src="/js/menu.js"></script>
```

```css
.panel { display: none; }
.menu-item:hover + .panel,
.menu-item:focus + .panel { display: block; }
.menu-item:focus { outline: none; }
```

```js
// js/menu.js
function abrirMenu(id) {
  document.getElementById('panel-' + id).style.display = 'block';
}
```

**Se pide.**

1. Reproducir el fallo con teclado y anotar la secuencia de Tab desde el inicio de la página.
2. Explicar el error de la consola.
3. Explicar por qué con ratón parecía que el menú funcionaba.
4. Decir qué criterios de WCAG 2.2 incumple y en qué nivel.
5. Corregirlo con HTML nativo y comprobar el resultado.

**Solución.**

1. Procedimiento: pulsa Tab desde el principio de la página y anota cada parada. El foco pasa de un
   elemento de la cabecera a «Contacto» y no se detiene en «Cursos». Un `div` sin `tabindex` no es
   interactivo, así que nunca recibe foco. Aunque lo recibiera, la regla `outline: none` impediría ver dónde
   está el foco. Los enlaces de los cursos no aparecen en la secuencia.
2. El error dice que `abrirMenu` no existe. El script se ha cargado con `type="module"`, y en un módulo las
   funciones no son globales: viven en el ámbito del módulo. El atributo `onclick` se evalúa en el ámbito
   global, donde `abrirMenu` no existe. Esto explica también por qué el clic no hace nada.
3. La regla `.menu-item:hover + .panel` muestra el panel sin JavaScript. Con ratón, al pasar el cursor
   por encima se ve el desplegable, y parece que todo funciona. El clic falla en silencio: el error está en
   la consola, pero el usuario no la mira. El `hover` es un atajo que no existe en teclado ni en pantalla
   táctil.
4. Criterios incumplidos: 2.1.1 Teclado (nivel A), porque la función depende del ratón; 2.4.7 Foco visible
   (nivel AA), porque se elimina el contorno; 4.1.2 Nombre, función, valor (nivel A), porque el `div` no
   tiene rol de control y el lector lo anuncia como texto.
5. Corrección: el elemento nativo `details` con `summary` ya es un botón desplegable. Recibe foco, se activa
   con Intro o Espacio y comunica su estado a los lectores de pantalla. No hace falta JavaScript.

```html
<nav aria-label="Principal">
  <details class="menu">
    <summary>Cursos</summary>
    <ul>
      <li><a href="/cursos/web">Desarrollo web</a></li>
      <li><a href="/cursos/datos">Bases de datos</a></li>
    </ul>
  </details>
  <a href="/contacto">Contacto</a>
</nav>
```

```css
summary:focus-visible {
  outline: 3px solid #1b5e9c;
  outline-offset: 2px;
}
```

Se borran el script y las reglas de `hover` y de `outline: none`. Comprobación: Tab hasta «Cursos», el foco
se ve con su contorno, Intro abre el menú, Tab entra en los enlaces. Limitación conocida: `details` no
se cierra con Escape. Si el diseño lo exige, se añade un script pequeño que escuche Escape, pero el punto
de partida sigue siendo el elemento nativo.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (anota la secuencia de Tab y señala que «Cursos» no recibe foco).
- Apartado 2: 2 puntos (explica el error de `ReferenceError` con el ámbito de módulo).
- Apartado 3: 1 punto (explica por qué el `hover` ocultaba el fallo).
- Apartado 4: 2 puntos (nombra al menos dos criterios WCAG con su nivel).
- Apartado 5: 3 puntos (corrige con `details` y `summary` y devuelve el foco visible, 2; describe la comprobación con teclado después del arreglo, 1).

**Comentario.** El `outline: none` tiene una historia: alguien lo puso para que el diseño se viera limpio y
dejó sin indicador a todo el que navega con teclado. Antes de quitar un contorno de foco hay que tener el
sustituto listo. Y el `hover` nunca debe ser el único camino a un contenido.

---

## Caso 4. Decisión: pestañas con ARIA o acordeón con HTML nativo

**Nivel: 2. Decisión**

**Enunciado.** Un gimnasio publica una página con tres planes (Básico, Pro y Familiar). Cada plan tiene
precio, horario y tres párrafos. Diseño quiere un componente de pestañas. La mayoría de las personas
visitan desde el móvil, muchas leen un plan entero de principio a fin y algunas usan lector de pantalla.
El equipo propone dos soluciones, y ambas son defendibles:

- **Opción A.** Pestañas con el patrón WAI (Iniciativa de Accesibilidad Web)-ARIA: `tablist`, `tab` y `tabpanel`, con navegación por
  flechas, `aria-selected` y JavaScript.
- **Opción B.** Acordeón con `details` y `summary`: sin JavaScript, con cada plan como bloque
  desplegable.

**Se pide.**

1. Escribir el marcado mínimo de cada opción y describir su comportamiento con teclado.
2. Elegir una y justificarla con un criterio explícito.
3. Decir en qué condición cambiaría la decisión.
4. Indicar el coste de equivocarse con cada una.

**Solución.**

La regla de partida es la de la unidad: primero el elemento nativo; ARIA solo cuando el nativo no expresa
el comportamiento que hace falta. Eso no prohíbe las pestañas. Significa que hay que demostrar que el
nativo no sirve antes de escribir ARIA.

Opción A, marcado mínimo:

```html
<div role="tablist" aria-label="Planes">
  <button type="button" role="tab" id="tab-basico" aria-selected="true"
          aria-controls="panel-basico" tabindex="0">Básico</button>
  <button type="button" role="tab" id="tab-pro" aria-selected="false"
          aria-controls="panel-pro" tabindex="-1">Pro</button>
</div>
<div role="tabpanel" id="panel-basico" aria-labelledby="tab-basico">
  <p>...</p>
</div>
<div role="tabpanel" id="panel-pro" aria-labelledby="tab-pro" hidden>
  <p>...</p>
</div>
```

Lo que el marcado no hace y el script sí debe hacer: las flechas izquierda y derecha mueven el foco y
activan la pestaña, Inicio y Fin van a la primera y a la última, las pestañas inactivas tienen
`tabindex="-1"` (el foco entra al grupo con una sola parada), y `aria-selected` y `hidden` se sincronizan
en cada cambio. Sin ese script, `role="tab"` es una promesa que el teclado no cumple: peor que un `div`
sin rol, porque el lector de pantalla anuncia un control que no responde.

Opción B, marcado completo:

```html
<details open>
  <summary>Plan Básico</summary>
  <p>...</p>
</details>
<details>
  <summary>Plan Pro</summary>
  <p>...</p>
</details>
```

Con `details`, cada resumen es un botón con foco, se abre con Intro o Espacio y el estado (expandido o
contraído) llega al lector de pantalla sin ARIA. En el móvil se apila sin rediseño, y al imprimir se
ven los tres planes.

Decisión: opción B. El criterio es que la interacción pedida es mostrar y ocultar un bloque de texto, y
`details` ya lo hace. Las personas leen cada plan en secuencia y no necesitan compararlos en paralelo. Con
la opción B hay menos código, menos pruebas de teclado y menos puntos que mantener.

Condición que cambiaría la decisión: si el negocio necesita comparar los tres planes de un vistazo (precio
y horario en columnas), o si la marca exige pestañas por requisito y el equipo puede probar el patrón con
teclado y con un lector de pantalla antes de publicar. En ese caso, la opción A es defendible, pero con
la prueba de teclado como criterio de aceptación.

Coste de equivocarse. Con la opción A mal hecha (sin flechas, sin `aria-selected`) fallan 2.1.1 Teclado y
4.1.2 Nombre, función, valor, y el usuario de lector oye «pestaña» sin poder moverse. Con la opción B mal
elegida, si luego se quiere comparar, hay que rehacer el componente y su maquetación: el coste es de
rediseño, no de accesibilidad.

**Rúbrica (10 puntos).**

- Apartado 1: 3 puntos (marcado y teclado de A, con sus requisitos de ARIA, 2; marcado de B y qué hace el navegador sin ARIA, 1).
- Apartado 2: 3 puntos (decide con un criterio explícito que sale del enunciado).
- Apartado 3: 2 puntos (nombra una condición concreta que cambiaría la decisión).
- Apartado 4: 2 puntos (indica el coste de equivocarse en cada opción).

**Comentario.** No hay opción prohibida. Lo que se evalúa es si el criterio sale del caso y si la opción
elegida aguanta una prueba. «Pestañas porque queda bonito» no puntúa. «Acordeón porque el usuario lee cada
plan por separado y el nativo ya lo resuelve» sí. Y si eliges pestañas, el teclado es parte del diseño, no
un extra que se añade al final.

---

## Caso 5. Rediseño de una solicitud de cita con heurísticas

**Nivel: 2**

**Enunciado.** Un centro de salud municipal tiene un flujo de cita en cinco pantallas: datos personales,
motivo, fecha, confirmación y resguardo. Tres evaluadores expertos recorren el flujo con las heurísticas
de Nielsen y encuentran estos problemas:

1. No hay indicador de paso: la persona no sabe cuántas pantallas faltan.
2. El calendario deja elegir fechas pasadas y días sin consulta. El error aparece al final, tras pulsar
   «Confirmar».
3. Si se pulsa Atrás en la pantalla de confirmación, se pierden el motivo y la fecha.
4. El error del servidor dice «Error 17» y nada más.
5. El motivo es un código interno («MT-07 Revisión de seguimiento»). La persona tiene que conocer el código
   o adivinarlo.
6. El botón dice «Continuar» en una pantalla, «Siguiente» en otra y «Confirmar» en la última.

**Se pide.**

1. Asociar cada problema a una heurística de Nielsen y explicar el fallo en una frase.
2. Proponer el rediseño de las pantallas afectadas.
3. Priorizar los problemas con la escala de gravedad de 0 a 4 de Nielsen y justificar el orden.
4. Decir cómo se medirá que el cambio funciona.

**Solución.**

| Problema | Heurística | Gravedad | Arreglo |
| --- | --- | --- | --- |
| 3. Atrás pierde datos | Control y libertad del usuario | 4 | Guardar el borrador en la sesión y devolver los campos al volver. Un botón Volver visible en todas las pantallas. |
| 1. Sin indicador de paso | Visibilidad del estado del sistema | 3 | Indicador de paso en cada pantalla y título de página que cambia con el paso. |
| 2. Fechas pasadas o cerradas | Prevención de errores | 3 | Deshabilitar en el calendario los días no válidos, con leyenda. La validación se hace al elegir, no al confirmar. |
| 4. «Error 17» | Ayudar a reconocer, diagnosticar y recuperarse de los errores | 3 | Mensaje en lenguaje llano («No hemos podido reservar esa hora. Elige otra fecha.») y un código de referencia para soporte. |
| 5. Código MT-07 | Reconocer antes que recordar | 2 | Lista con el nombre del motivo; el código va en la ayuda, no como requisito. |
| 6. Tres nombres para el botón | Consistencia y estándares | 1 | «Continuar» en las pantallas intermedias y «Confirmar cita» solo en la última. |

La barra de paso queda así, en texto, en cada pantalla:

```text
Paso 2 de 5: Motivo de la cita
[ 1 Datos ] [ 2 Motivo ] [ 3 Fecha ] [ 4 Confirmar ] [ 5 Resguardo ]
```

El orden es el de la gravedad. El problema 3 es el más grave porque la persona pierde una reserva a medio
hacer y no tiene forma de recuperarla. Los problemas 1 y 2 pesan lo mismo: uno hace perder el sentido del
recorrido y otro hace perder tiempo y confianza al final. El 4 convierte el fallo en una llamada al centro.

Medida de éxito: tasa de personas que completan la cita sin ayuda, tiempo hasta la confirmación, número de
veces que se pulsa Atrás y número de errores de fecha antes y después del cambio. Con cinco personas en una
prueba de usabilidad, como se describe en el caso 6, se confirma si el rediseño corrige los problemas que
las heurísticas solo sospechaban.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (asocia correctamente al menos cuatro problemas con su heurística).
- Apartado 2: 4 puntos (rediseña el error y la conservación de datos con un arreglo concreto, 2; propone un indicador de paso y unifica el texto de los botones, 2).
- Apartado 3: 2 puntos (prioriza con la escala de gravedad y justifica el orden).
- Apartado 4: 2 puntos (define una medida de éxito con cómo se obtendrá).

**Comentario.** Las heurísticas son una lista de sospechas, no un veredicto. Sirven para encontrar problemas,
y luego una prueba con personas confirma cuáles pesan. El error habitual es proponer diez arreglos sin
priorizar: el equipo arregla el que menos cuesta y deja el que hace perder la cita.

---

## Caso 6. Plan de pruebas de usabilidad para una sede electrónica

**Nivel: 3. Integra auditoría, usabilidad y métricas**

**Enunciado.** Un ayuntamiento quiere que su sede electrónica permita pedir un certificado de
empadronamiento sin errores y sin llamadas al registro. Hay tres tareas: T1, localizar cómo pedir el
certificado desde la portada; T2, rellenar el formulario y adjuntar el DNI (documento nacional de identidad) escaneado; T3, consultar el
estado de la solicitud. La auditoría automática da cero errores de contraste y de textos alternativos, pero
nadie ha probado el sitio con teclado ni con personas. El plazo es de dos semanas, con cinco participantes
para la prueba de usabilidad y una revisión de accesibilidad aparte.

**Se pide.**

1. Definir el perfil de los participantes y el criterio de éxito de cada tarea.
2. Definir las métricas con su cálculo y su umbral.
3. Calcular el resultado SUS de un participante con sus respuestas.
4. Explicar qué no cubre la auditoría automática y qué prueba añade.
5. Nombrar los sesgos del evaluador que hay que controlar y cómo.

**Solución.**

**1. Participantes y tareas.** Los cinco participantes deben ser distintos entre sí: dos personas de más de 65
años con poca práctica digital, una persona que usa lector de pantalla, una persona que tramita a menudo
y otra que lo hace una vez al año. Con perfiles tan distintos, la regla de cinco personas se queda corta
para cubrir todos los problemas [comprobar]: lo honesto es decirlo en el informe y planificar una segunda
ronda con otro grupo. Criterio de éxito: T1 se da por completada si la persona llega al formulario en
menos de dos minutos y sin pedir ayuda. T2 se completa si la solicitud se envía sin pedir ayuda. T3 se
completa si la persona encuentra el estado sin salir de la sede.

**2. Métricas.**

```text
Métrica              Cálculo                                       Umbral de referencia
Tarea completada     tareas logradas sin ayuda / tareas intentadas  80 por ciento o más en T2
Tiempo en tarea     segundos desde el inicio hasta el éxito        comparar con la primera ronda
Errores             pulsaciones en un camino equivocado            menos de dos de media por tarea
SUS                 ver el cálculo del punto 3                     68 como referencia habitual [comprobar]
```

Los umbrales de tiempo y errores son orientativos: los fija el equipo con la primera ronda, no una norma
general.

**3. Cálculo del SUS.** El cuestionario tiene diez ítems con respuesta de 1 (totalmente en desacuerdo) a 5
(totalmente de acuerdo). En los ítems impares (1, 3, 5, 7, 9) el aporte es la respuesta menos 1. En los
pares (2, 4, 6, 8, 10) el aporte es 5 menos la respuesta. La suma de los aportes se multiplica por 2,5. Para
un participante que responde 4, 2, 5, 1, 4, 2, 4, 2, 4, 3:

```text
Item      1  2  3  4  5  6  7  8  9  10
Respuesta 4  2  5  1  4  2  4  2  4  3
Aporte    3  3  4  4  3  3  3  3  3  2

Suma de impares (1,3,5,7,9):  3 + 4 + 3 + 3 + 3 = 16
Suma de pares (2,4,6,8,10):   3 + 4 + 3 + 3 + 2 = 15
Resultado: (16 + 15) x 2,5 = 77,5
```

El resultado es 77,5 sobre 100, pero no es un porcentaje de satisfacción: es una puntuación con su propia
escala. Por encima de 68 está por encima de la media habitual. Se informan la mediana y las puntuaciones
individuales, no solo la media de cinco personas.

**4. Qué no cubre la auditoría automática.** La herramienta mira lo que puede medir sin entender el uso:
contraste, ausencia de textos alternativos, idiomas declarados. No sabe si el texto alternativo describe
algo útil, si el orden de tabulación tiene sentido, si un modal atrapa el foco o si el mensaje de error se
anuncia. Por eso la prueba añade dos pasadas manuales: recorrer T1 a T3 solo con teclado (Tab, Mayús más
Tab, Intro y Escape) y revisar el árbol de accesibilidad de cada pantalla. «Cero errores» en la herramienta
es una afirmación sobre lo que la herramienta mira, no sobre lo que una persona puede hacer.

**5. Sesgos del evaluador.** Hay tres que aparecen casi siempre. El sesgo de intervención: el evaluador ayuda
con un gesto o una frase y la prueba deja de medir el sitio. El sesgo de guía: pregunta «¿lo encuentras?»
y sugiere la respuesta. El sesgo de confirmación: se busca lo que se espera y se pasa por alto lo que
sorprende. El protocolo que lo controla: el mismo guion para todos, sin ayuda hasta el segundo intento
fallido, tareas en orden rotado para evitar el efecto de orden, y dos personas que anotan por separado y
comparan después.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (define perfiles diversos y un criterio de éxito verificable para cada tarea).
- Apartado 2: 2 puntos (define métricas con cálculo y umbral, y distingue las de referencia de las normas).
- Apartado 3: 2 puntos (calcula el SUS correctamente, con los ítems pares e impares tratados por separado).
- Apartado 4: 2 puntos (explica los límites de la auditoría automática y propone pasadas manuales con teclado y árbol de accesibilidad).
- Apartado 5: 2 puntos (nombra al menos dos sesgos del evaluador y un protocolo concreto contra cada uno).

**Comentario.** Este caso se resuelve bien cuando la prueba con personas busca lo que la herramienta no ve.
Un plan que solo repite la auditoría con más personas no añade nada. Y el SUS, como cualquier métrica, sirve
para comparar rondas del mismo sitio: no dice por sí solo si el trámite funciona.

---

## Caso 7. Qué norma te obliga

**Nivel: 2. Decisión sobre normativa**

**Enunciado.** Tres clientes te piden «una web accesible» y cada uno pregunta qué norma le obliga y qué tiene que
publicar. El cliente A es un ayuntamiento que rehace su sede electrónica. El cliente B es una tienda en línea de
electrodomésticos que vende a consumidores en España. El cliente C es el blog personal de cocina de una persona, sin
actividad comercial.

**Se pide.**

1. Indicar, para cada cliente, la norma principal y si la declaración de accesibilidad es obligatoria.
2. Decir qué nivel de WCAG 2.2 fijarías como objetivo en los tres casos y por qué.
3. Señalar qué datos no puedes afirmar sin consultar el texto vigente y dónde los comprobarías.
4. Enumerar qué recoge, como mínimo, la declaración de accesibilidad del ayuntamiento.

**Solución.**

1. Cliente A: Directiva (UE) 2016/2102 y Real Decreto 1112/2018, con declaración obligatoria que indica el nivel de
   cumplimiento y con canal de reclamación. EN 301 549 es la referencia técnica que usan los pliegos de contratación.
   Cliente B: Acta Europea de Accesibilidad (Directiva (UE) 2019/882), aplicable desde el 28 de junio de 2025 al comercio
   electrónico; la declaración y el canal de reclamación dependen de la trasposición española `[comprobar]`. Cliente C:
   no hay norma de accesibilidad general para una web privada fuera del Acta, así que no hay declaración obligatoria.
2. Nivel AA en los tres. Es el que citan las normas europeas y españolas, y para el cliente C es la referencia de buena
   práctica, que además suele aparecer como exigencia en contratos. Se fija desde el diseño, no como auditoría final.
3. No se puede afirmar sin leer el texto vigente: la trasposición española del Acta y sus excepciones, entre ellas las de
   las microempresas (decide si el cliente B queda dentro); el articulado y los anexos del Real Decreto 1112/2018, y la
   versión de EN 301 549 que esté en vigor. Se comprueban en el Boletín Oficial del Estado (BOE), en EUR-Lex y, si el
   cliente B está cerca del umbral de microempresa, con una consulta jurídica.
4. La fecha, el ámbito cubierto, el nivel de cumplimiento, las partes no accesibles con su motivo, las alternativas
   disponibles, el procedimiento de comunicación de incidencias y la vía de reclamación.

**Rúbrica (10 puntos).**

- Apartado 1: 3 puntos (norma correcta para cada uno de los tres clientes, 2; declaración obligatoria solo para el ayuntamiento, 1).
- Apartado 2: 2 puntos (elige AA y lo justifica con la norma y con la buena práctica, no con la comodidad).
- Apartado 3: 3 puntos (nombra las tres dudas, 2; dice dónde se comprueban, 1).
- Apartado 4: 2 puntos (enumera al menos seis de los siete elementos).

**Comentario.** Este caso se resuelve mal cuando se contesta con seguridad a lo que depende de un texto legal. La
respuesta profesional separa lo que se sabe de lo que se comprueba. Esto es criterio técnico, no asesoría jurídica.

---

## Autocorrección

| Caso | Si has perdido más de 3 puntos | Qué repasar | Apartado del técnico |
| --- | --- | --- | --- |
| 1 | Contraste | Luminancia, umbrales y criterio 1.4.1 | Técnico, 2.3 «Contraste y color» |
| 2 | Depuración de formularios | Etiquetas, mensajes de error y consola | Técnico, 2.5 «Formularios y errores» |
| 3 | Teclado y foco | Orden de tabulación, foco visible y ámbito de módulo | Técnico, 2.4 «Foco visible y orden de tabulación» |
| 4 | ARIA frente a HTML nativo | Regla de no usar ARIA si el nativo sirve | Técnico, 2.10 «ARIA: cuándo hace falta y cuándo empeora» y 4.1 |
| 5 | Heurísticas y rediseño | Heurísticas de Nielsen y escala de gravedad | Técnico, 2.13 «Usabilidad: norma, método y medida» |
| 6 | Pruebas con usuarios y métricas | SUS, tarea completada, límites de la auditoría y sesgos | Técnico, 2.12 «Auditoría» y 2.13 (pruebas con usuarios, métricas y sesgos) |
| 7 | Marco legal | Norma por ámbito, declaración y límites de lo que se sabe | Técnico, 1.3 «Marco legal» |

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
