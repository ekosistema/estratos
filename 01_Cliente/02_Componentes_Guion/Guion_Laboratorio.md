---
title: "Componentes y multimedia · Guía de laboratorio"
description: "Seis prácticas para comprobar los conceptos de la unidad en el navegador y con Node: consola, DOM, formularios, fetch, CORS con servidor propio y multimedia accesible."
section: cliente
unit: guion
unit_n: 2
kind: laboratorio
order: 80
revision: 2026-11
estado: borrador
ejecutado: parcial
entorno: "Node 26.13, Chrome 156, Lighthouse 13.6, FFmpeg para el vídeo de prueba, noviembre de 2026"
tags:
  - javascript
  - laboratorio
---

# Componentes y multimedia · Guía de laboratorio

> **Cómo usar esta guía.** Cada práctica se hace en su propia carpeta de trabajo (`practica-N`), fuera del
> escritorio, con datos inventados. Las versiones son las de [Entorno de referencia](../../00_Indice/Entorno_de_referencia.md);
> si las tuyas son otras y un resultado no coincide, anótalo en tu informe. La teoría está en los dos
> técnicos de esta unidad: [Guion técnico, parte 1](Guion_Tecnico_Parte1.md) y [Guion técnico, parte 2](Guion_Tecnico_Parte2.md).

> **Sobre las salidas.** Las seis prácticas se ejecutaron el 28 de noviembre de 2026 con Node 26.13 en
> Windows, `serve` por `npx`, Chrome 156 (el navegador integrado de Claude) con teclado real y Lighthouse
> 13.6 en Chrome 158 sin interfaz. El campo `ejecutado` sigue en `parcial` porque no se probó lo que depende
> del panel de herramientas de desarrollo o de un equipo con pantalla: la limitación de red y el modo sin
> conexión de la pestaña Red, la emulación de movimiento reducido, `getEventListeners`, la pestaña
> Rendimiento y el lector de pantalla. Cada una de esas partes lleva `[comprobar]`. Las salidas del resto son
> copias de la ejecución. Si lo ves distinto, el resultado importante es el que describe la práctica, no el
> texto exacto del mensaje.

> **Software.** Todo es gratuito: Node 26 LTS (con npm 11), Chromium 159, VS Code y `serve` mediante `npx`.
> Ninguna práctica exige cuenta de pago ni registro. Las APIs públicas que se usan no necesitan clave.

## Práctica 1. Consola del navegador y primer módulo con Node y `npx serve`

### Objetivo

Usar la consola del navegador para evaluar expresiones de JavaScript, escribir un primer módulo que se
ejecute igual en Node y en la página, y servir la carpeta en local. Al terminar sabrás qué es la coerción
de tipos, por qué `===` y `==` dan resultados distintos y qué significa que un fichero sea un módulo ES.

### Requisitos (software gratuito y versión)

- Node 26 LTS, con npm 11 incluido. Gratuito, desde [nodejs.org](https://nodejs.org).
- Chromium 159 (o Chrome estable equivalente), con sus herramientas de desarrollo. Gratuito.
- VS Code, última estable. Gratuito.
- Una terminal. En Windows, PowerShell; en macOS, Terminal; en Linux, la terminal del escritorio.
- `serve`, que se descarga con `npx serve` la primera vez `[comprobar versión instalada]`. Gratuito.

### Pasos

1. Instala Node 26 LTS. Cierra la terminal y ábrela de nuevo. Escribe `node --version` y `npm --version`.
2. Abre Chromium en cualquier página (puede ser una en blanco), pulsa F12 y ve a la pestaña Consola. Escribe
   cada expresión, una por línea, y pulsa Enter después de cada una:
   - `2 + "2"`
   - `"5" == 5`
   - `"5" === 5`
   - `typeof null`
   - `[1, 2, 3].map((n) => n * 2)`
   - `const a = 1; a = 2;`
3. En la terminal, ejecuta `node -p "2 + '2'"`. La opción `-p` imprime el resultado de la expresión. Compara
   con lo que devolvió la consola.
4. Crea la carpeta `practica-1` fuera del escritorio. Dentro, ejecuta `npm init -y`. Abre `package.json` en VS Code
   y añade la línea `"type": "module",` después de `"main"`. Con esa línea, los `.js` de la carpeta son módulos ES.
5. Crea la carpeta `js/` y dentro el fichero `util.js`:

   ```js
   export function saludar(nombre) {
     return `Hola, ${nombre}`;
   }

   export function sumarTodos(numeros) {
     return numeros.reduce((total, n) => total + n, 0);
   }
   ```

6. Crea en la raíz `prueba.js`, que importa y usa esas funciones:

   ```js
   import { saludar, sumarTodos } from "./js/util.js";

   console.log(saludar("Ana"));
   console.log(sumarTodos([1, 2, 3]));
   ```

   Ejecuta `node prueba.js`.

7. Crea `index.html` en la raíz. Carga un módulo con `type="module"` y escribe el texto desde el script usando
   `textContent`, no `innerHTML`:

   ```html
   <!DOCTYPE html>
   <html lang="es">
   <head>
     <meta charset="utf-8">
     <meta name="viewport" content="width=device-width, initial-scale=1">
     <title>Práctica 1 · Primer módulo</title>
     <script type="module" src="js/app.js"></script>
   </head>
   <body>
     <main>
       <h1>Primer módulo</h1>
     </main>
   </body>
   </html>
   ```

   Crea `js/app.js`:

   ```js
   import { saludar } from "./util.js";

   const salida = document.createElement("p");
   salida.textContent = saludar("navegador");
   document.querySelector("main").append(salida);
   ```

8. Sirve la carpeta con `npx serve .` y abre `http://localhost:3000`. En la consola, escribe
   `const m = await import("/js/util.js"); m.sumarTodos([4, 5]);`. Debe devolver `9`.
9. Introduce un error a propósito: en `js/app.js`, cambia `saludar` por `saludarr` en el `import`, recarga y lee
   el mensaje de la consola. Vuelve a dejarlo como estaba.

### Resultado esperado

En la consola del navegador, las expresiones devuelven, en este orden: `"22"`, `true`, `false`, `"object"` y un
array con tres números, `[2, 4, 6]`. La última expresión lanza un `TypeError` con el texto «Assignment to
constant variable.» (en Chrome 156, `TypeError: Assignment to constant variable.`). Es la diferencia entre `==`, que convierte tipos antes de
comparar, y `===`, que no lo hace. `typeof null` devuelve `"object"` por un error histórico del lenguaje que
se mantiene por compatibilidad.

En la terminal, `node prueba.js` imprime `Hola, Ana` y después `6`. Con `npx serve .`, `serve` indica la
dirección local con el puerto 3000: ` INFO  Accepting connections at http://localhost:3000`. La página muestra el párrafo «Hola, navegador».
En la consola, `m.sumarTodos([4, 5])` devuelve `9`.

Al introducir el error del paso 9, la consola muestra un `SyntaxError` que dice que el módulo no exporta el
nombre pedido: `Uncaught SyntaxError: The requested module './util.js' does not provide an export named 'saludarr'`. Ese mensaje indica dónde está el fallo: el nombre importado no
coincide con el exportado.

### Comprobación

- `node --version` muestra `v26.x.x` y `npm --version` muestra `11.x.x`.
- `prueba.js` y la página usan el mismo `util.js`, sin copiarlo.
- `index.html` carga `js/app.js` con `type="module"` y no hay errores en la consola al recargar.
- Sabes explicar, con tus palabras, por qué `"5" == 5` es `true`.

### Si falla

- **`node` no se reconoce como comando.** La terminal estaba abierta antes de instalar Node. Diagnóstico: el
  mensaje dice «no se reconoce» (Windows) o «command not found» (Linux y macOS). Arreglo: cierra la terminal,
  ábrela y repite `node --version`.
- **Node avisa de un tipo de módulo o de una sintaxis inesperada al ejecutar `prueba.js`.** Diagnóstico:
  `package.json` no tiene `"type": "module"`, o el fichero está en otra carpeta. Arreglo: revisa el paso 4 y
  ejecuta de nuevo desde la carpeta `practica-1`. Con Node 26.13 este fallo ya no se produce con un `.js` que usa `import`: sin `"type": "module"`, Node detecta la sintaxis de módulo ES, ejecuta el fichero y no avisa. Por eso se declara el tipo igualmente: es una decisión explícita, no una detección.
- **La página no muestra el párrafo y la consola dice 404 para `util.js`.** Diagnóstico: `serve` no está
  sirviendo la carpeta correcta, o `app.js` pide `./util.js` desde una ruta equivocada. Arreglo: arranca
  `npx serve .` dentro de `practica-1` y comprueba la pestaña Red.
- **El puerto 3000 está ocupado.** Arreglo: `npx serve . -l 4000` y anótalo, porque la guía fija 3000 como
  referencia (la opción `-l` funciona con la versión de `serve` de noviembre de 2026).

### Variantes

- Usa `node --watch prueba.js` mientras editas `util.js`: Node vuelve a ejecutar el script al guardar.
- Añade una función `dividir` que devuelva `Infinity` al dividir entre cero, y compara su comportamiento con
  el de un lenguaje que lanza excepción. Anótalo en el informe, sin convertirlo en una regla general.
- Repite los pasos 2 y 8 en Firefox `[comprobar versión]`. La consola cambia, el lenguaje no.

## Práctica 2. Lista interactiva con DOM y eventos

### Objetivo

Crear, marcar y borrar elementos de una lista desde JavaScript, con un solo listener de eventos en el
contenedor (delegación) y con botones reales que se pueden usar desde el teclado. Al terminar sabrás por qué
un `innerHTML` con texto del usuario es un riesgo y por qué `aria-pressed` describe mejor un botón de
alternancia que cambiar su texto.

### Requisitos (software gratuito y versión)

- Chromium 159 con herramientas de desarrollo. Gratuito.
- VS Code, última estable. Gratuito.
- Node 26 LTS y `npx serve`, como en la práctica 1. Gratuito.
- Opcional: NVDA (Windows) o VoiceOver (macOS), en su última versión estable. Gratuito. Si no lo tienes, usa
  el árbol de accesibilidad de la práctica.

### Pasos

1. Crea la carpeta `practica-2` con `index.html`, `js/lista.js` y `estilos/base.css`.
2. Escribe `index.html`. El script es un módulo: se ejecuta después de que el documento esté leído, así que no
   hace falta esperar a `DOMContentLoaded`.

   ```html
   <!DOCTYPE html>
   <html lang="es">
   <head>
     <meta charset="utf-8">
     <meta name="viewport" content="width=device-width, initial-scale=1">
     <title>Práctica 2 · Lista de tareas</title>
     <link rel="stylesheet" href="estilos/base.css">
     <script type="module" src="js/lista.js"></script>
   </head>
   <body>
     <main>
       <h1>Lista de tareas</h1>
       <form id="alta">
         <label for="nueva">Tarea nueva</label>
         <input id="nueva" name="nueva" type="text" required>
         <button type="submit">Añadir</button>
       </form>
       <ul id="lista"></ul>
     </main>
   </body>
   </html>
   ```

3. Crea `estilos/base.css` con una regla para las tareas hechas: `.hecha span { text-decoration: line-through; }`.
4. Crea `js/lista.js`. Cada elemento nuevo se construye con `createElement`. El texto del usuario entra con
   `textContent`, nunca con `innerHTML`.

   ```js
   const formulario = document.getElementById("alta");
   const entrada = document.getElementById("nueva");
   const lista = document.getElementById("lista");

   function crearElemento(texto) {
     const li = document.createElement("li");

     const etiqueta = document.createElement("span");
     etiqueta.textContent = texto;

     const completar = document.createElement("button");
     completar.type = "button";
     completar.dataset.accion = "completar";
     completar.setAttribute("aria-pressed", "false");
     completar.textContent = "Hecha";

     const borrar = document.createElement("button");
     borrar.type = "button";
     borrar.dataset.accion = "borrar";
     borrar.textContent = "Borrar";

     li.append(etiqueta, " ", completar, " ", borrar);
     return li;
   }

   formulario.addEventListener("submit", (evento) => {
     evento.preventDefault();
     const texto = entrada.value.trim();
     if (texto === "") return;
     lista.append(crearElemento(texto));
     entrada.value = "";
     entrada.focus();
   });

   // Delegación: un solo listener en la lista, no uno por botón.
   lista.addEventListener("click", (evento) => {
     const boton = evento.target.closest("button[data-accion]");
     if (!boton) return;
     const li = boton.closest("li");

     if (boton.dataset.accion === "borrar") {
       li.remove();
     } else if (boton.dataset.accion === "completar") {
       const estabaPulsado = boton.getAttribute("aria-pressed") === "true";
       boton.setAttribute("aria-pressed", String(!estabaPulsado));
       li.classList.toggle("hecha", !estabaPulsado);
     }
   });
   ```

5. Sirve la carpeta con `npx serve .` y abre `http://localhost:3000`.
6. Añade tres tareas con el ratón y una con solo Enter, sin tocar el botón.
7. Intenta añadir una tarea con solo espacios. No debe aparecer.
8. Marca una tarea como hecha con el botón «Hecha». Vuelve a pulsarlo para desmarcarla.
9. Borra una tarea del centro de la lista. Comprueba que las demás siguen con sus botones.
10. En la consola de Chromium, escribe `getEventListeners(document.getElementById("lista"))`
    `[comprobar: es una API propia de la consola de Chromium]`. Debe aparecer un escuchador del evento `click` en la lista, y ninguno en cada botón.

### Resultado esperado

Al añadir tareas, aparecen al final de la lista en el mismo orden en que se escribieron, y el campo se vacía y
recupera el foco. Con Enter, la tarea se añade igual que con el botón, porque el envío del formulario es el
mismo evento. Una entrada con solo espacios no añade nada.

Al pulsar «Hecha», el texto de la tarea se tacha, el botón sigue diciendo «Hecha» y su estado pasa a
pulsado. En el árbol de accesibilidad, el botón aparece como botón de alternancia con el estado activado o
no activado `[comprobar nombre del estado en Chromium 159]`. El nombre del botón no cambia, porque lo que
cambia es su estado.

Al borrar, la tarea desaparece del DOM (modelo de objetos del documento). La consola de Chromium muestra un único listener de `click` en `ul#lista`,
que atiende a todos los botones, incluidos los que se crearon después.

### Comprobación

- Ningún botón tiene `onclick` en el HTML (lenguaje de marcado de hipertexto) ni en el texto generado.
- El texto de las tareas se escribe con `textContent`. Prueba a escribir `<b>negrita</b>` como tarea: debe
  aparecer tal cual, sin formato.
- Se puede recorrer todo con Tab y activar cada botón con Enter o Espacio.
- El botón «Hecha» conserva su nombre mientras cambia su estado `aria-pressed`.

### Si falla

- **Los botones de las tareas nuevas no responden.** Diagnóstico: el listener se añadió a cada botón en
  `crearElemento` y no a la lista, o el listener de la lista apunta a otro elemento. Arreglo: deja un solo
  listener en `lista` y revisa el `id` en el HTML.
- **Al añadir una tarea, la página se recarga.** Diagnóstico: falta `evento.preventDefault()` en el listener del
  formulario. Arreglo: pon la llamada como primera línea del listener.
- **El texto con etiquetas HTML se interpreta.** Diagnóstico: se usó `innerHTML` con texto del usuario. Es un
  riesgo de inyección de código. Arreglo: cambia a `textContent` y repite la prueba con `<b>negrita</b>`.
- **El script no se ejecuta.** Diagnóstico: `lista.js` no carga, o la ruta es `js/lista.js` pero el fichero se
  llama de otra forma. Se ve en la pestaña Red y en la consola. Arreglo: corrige la ruta o el nombre.

### Variantes

- Cambia el botón «Hecha» por una casilla de verificación con `<input type="checkbox">` y compara cómo se anuncia
  frente al botón de alternancia.
- Añade un botón «Borrar todas las hechas» que use un único listener. Pregúntate si hace falta recorrer los
  elementos o basta con filtrar por la clase `hecha`.
- Sin lector de pantalla, recorre la lista solo con el árbol de accesibilidad y anota en el informe qué
  nombres y estados se ven.
- Para comparar con un marco, lee cómo lo haría uno: el estado de la lista vive en un componente que se vuelve
  a dibujar. No lo instales; basta con leer la diferencia en el informe.

## Práctica 3. Formulario validado y anunciado a lectores de pantalla

### Objetivo

Validar un formulario en JavaScript con la Constraint Validation API (interfaz de programación de aplicaciones), mostrar un mensaje por campo enlazado con
`aria-describedby`, marcar los campos con `aria-invalid` y anunciar el resumen de errores en una región en
vivo. Al terminar sabrás por qué una validación solo visual no basta y qué hace `setCustomValidity` cuando
se usa mal.

### Requisitos (software gratuito y versión)

- Chromium 159 con herramientas de desarrollo. Gratuito.
- VS Code, última estable. Gratuito.
- Node 26 LTS y `npx serve`. Gratuito.
- Opcional: NVDA o VoiceOver en su última versión estable. Gratuito. Sin lector, usa el árbol de accesibilidad.

### Pasos

1. Crea la carpeta `practica-3` con `index.html`, `js/validacion.js` y `estilos/base.css`.
2. Escribe `index.html`. Los campos llevan atributos de restricción nativos (`required`, `minlength`, `type="email"`),
   pero el formulario tiene `novalidate`: la validación la hace el script y los mensajes son los nuestros.

   ```html
   <!DOCTYPE html>
   <html lang="es">
   <head>
     <meta charset="utf-8">
     <meta name="viewport" content="width=device-width, initial-scale=1">
     <title>Práctica 3 · Registro validado</title>
     <link rel="stylesheet" href="estilos/base.css">
     <script type="module" src="js/validacion.js"></script>
   </head>
   <body>
     <main>
       <h1>Registro</h1>
       <form id="registro" novalidate>
         <div class="campo">
           <label for="nombre">Nombre (obligatorio)</label>
           <input id="nombre" name="nombre" type="text" required minlength="2"
                  aria-describedby="nombre-error">
           <p id="nombre-error" class="error"></p>
         </div>

         <div class="campo">
           <label for="correo">Correo (obligatorio)</label>
           <input id="correo" name="correo" type="email" required
                  aria-describedby="correo-error">
           <p id="correo-error" class="error"></p>
         </div>

         <div class="campo">
           <label for="clave">Contraseña (mínimo 8 caracteres)</label>
           <input id="clave" name="clave" type="password" required minlength="8"
                  aria-describedby="clave-error">
           <p id="clave-error" class="error"></p>
         </div>

         <div class="campo">
           <label for="repetir">Repite la contraseña</label>
           <input id="repetir" name="repetir" type="password" required
                  aria-describedby="repetir-error">
           <p id="repetir-error" class="error"></p>
         </div>

         <p id="resumen" aria-live="polite"></p>
         <button type="submit">Registrarse</button>
       </form>
     </main>
   </body>
   </html>
   ```

   Fíjate en que la región `#resumen` existe en la página desde el principio. Una región en vivo que se crea
   con el texto dentro no siempre se anuncia.

3. Crea `estilos/base.css` con `.error { color: #8a0f1f; min-height: 1.2em; }` y
   `[aria-invalid="true"] { border: 2px solid #8a0f1f; }`.
4. Crea `js/validacion.js`. El mensaje se calcula a partir de `validity`, y se limpia el error personalizado
   antes de comprobar de nuevo:

   ```js
   const formulario = document.getElementById("registro");
   const resumen = document.getElementById("resumen");
   const campos = formulario.querySelectorAll("input");

   const etiquetas = {
     nombre: "El nombre",
     correo: "El correo",
     clave: "La contraseña",
     repetir: "La repetición de la contraseña",
   };

   function mensajeDe(campo) {
     campo.setCustomValidity("");
     if (campo.name === "repetir" && campo.value !== formulario.elements.clave.value) {
       campo.setCustomValidity("Las contraseñas no coinciden.");
     }

     const v = campo.validity;
     if (v.valueMissing) return `${etiquetas[campo.name]} es un campo obligatorio.`;
     if (v.typeMismatch) return "Revisa el formato del correo, por ejemplo nombre@ejemplo.com.";
     if (v.tooShort) return `Escribe al menos ${campo.minLength} caracteres.`;
     if (v.customError) return campo.validationMessage;
     return "";
   }

   function revisar(campo) {
     const mensaje = mensajeDe(campo);
     document.getElementById(`${campo.id}-error`).textContent = mensaje;
     campo.setAttribute("aria-invalid", String(mensaje !== ""));
     return mensaje === "";
   }

   for (const campo of campos) {
     campo.addEventListener("blur", () => revisar(campo));
   }

   // La repetición depende de la contraseña: se revisa de nuevo cuando esta pierde el foco.
   formulario.elements.clave.addEventListener("blur", () => {
     if (formulario.elements.repetir.value !== "") revisar(formulario.elements.repetir);
   });

   formulario.addEventListener("submit", (evento) => {
     evento.preventDefault();
     const conError = [...campos].filter((campo) => !revisar(campo));

     if (conError.length > 0) {
       const primero = conError[0];
       resumen.textContent = `Hay ${conError.length} campo(s) con error. Empieza por: ${etiquetas[primero.name]}.`;
       primero.focus();
       return;
     }

     const datos = new FormData(formulario);
     resumen.textContent = `Registro válido para ${datos.get("correo")}. La práctica no envía datos.`;
   });
   ```

5. Sirve la carpeta con `npx serve .` y abre `http://localhost:3000`.
6. Pulsa «Registrarse» sin escribir nada. Lee el resumen y observa a qué campo va el foco.
7. Escribe `ana@` en el correo y sal del campo con Tab. Debe aparecer el mensaje de formato.
8. Escribe `1234567` en la contraseña y `12345678` en la repetición. Sal del campo de repetición y comprueba
   el mensaje de no coincidencia.
9. Corrige la contraseña a `12345678` y comprueba que el error de repetición se borra al revisar de nuevo.
10. Con el formulario completo y correcto, envía. Debe aparecer el mensaje de registro válido, sin recargar la página.

### Resultado esperado

Con el envío vacío, el resumen dice cuántos campos tienen error y cuál es el primero, y el foco va a ese campo.
Cada campo con error muestra su mensaje debajo, y su `aria-invalid` pasa a `true`. Un lector de pantalla debe
anunciar el resumen sin que el usuario se mueva `[comprobar en NVDA o VoiceOver]`.

El mensaje de correo sin `@` es «Revisa el formato del correo, por ejemplo nombre@ejemplo.com.». El de
contraseñas distintas es «Las contraseñas no coinciden.». En el árbol de accesibilidad, cada campo muestra su
nombre (la etiqueta) y su descripción (el texto del mensaje de error), y al tener error aparece como no válido
`[comprobar nombre de la propiedad en Chromium 159]`.

Cuando todo es correcto, `FormData` lee los cuatro campos y el resumen muestra el correo introducido. No hay
recarga de página porque se llamó a `preventDefault`.

### Comprobación

- Ningún error depende solo del color: cada uno tiene texto.
- Cada campo con error tiene `aria-invalid="true"` y un mensaje enlazado por `aria-describedby`.
- Tras corregir un valor, el mensaje de ese campo desaparece sin tocar los demás.
- El campo de repetición vuelve a validar cuando cambia la contraseña. Si no lo hace, revisa el
  listener de `blur` de la contraseña. Sin él, el error de la repetición se queda hasta que sales de ese campo.
- En el árbol de accesibilidad, el campo de contraseña tiene nombre y no muestra su valor.

### Si falla

- **Un campo con error no se marca como inválido.** Diagnóstico: `revisar` no se llama para ese campo, o el
  `id` del mensaje no coincide con `${campo.id}-error`. Arreglo: compara el `id` del `p` con el de la entrada.
- **El campo de repetición sigue dando error aunque las contraseñas coincidan.** Diagnóstico: no se llamó a
  `setCustomValidity("")` antes de comprobar, y el error anterior se conserva. Arreglo: restaura esa línea al
  principio de `mensajeDe`.
- **El resumen no se anuncia.** Diagnóstico: la región en vivo se añadió al DOM al mismo tiempo que el texto, o
  está dentro de un elemento oculto con `hidden` o `display: none`. Arreglo: deja `#resumen` siempre visible en
  el DOM, como en el paso 2.
- **El mensaje de correo aparece en inglés o con otra redacción.** Diagnóstico: se usó `validationMessage` para
  un error del navegador en vez de nuestros mensajes. Los textos de `validationMessage` dependen del navegador y
  del idioma. Arreglo: usa los mensajes del script, como en el paso 4.

### Variantes

- Cambia `blur` por `input` y compara la experiencia: el error aparece mientras escribes, lo que puede resultar
  molesto. Anota cuál prefieres y por qué.
- Sustituye la comprobación manual del submit por `formulario.reportValidity()` en el caso de los atributos
  nativos, y compara lo que cambia en la región en vivo `[comprobar comportamiento en Chromium 159]`.
- Sin lector de pantalla, recorre el formulario solo con Tab y el árbol de accesibilidad, y anota qué anuncios no
  puedes comprobar.

## Práctica 4. `fetch` contra una API pública con estados de carga y error

### Objetivo

Pedir datos a una API pública con `fetch` y `async/await`, mostrar los estados de carga, éxito y error, y
distinguir dos fallos que parecen el mismo: una respuesta con código 404 (la red funcionó, pero el recurso no
existe) y un fallo de red (no hubo respuesta). Al terminar sabrás por qué `fetch` no lanza excepción ante un 404.

### Requisitos (software gratuito y versión)

- Chromium 159 con herramientas de desarrollo, incluida la pestaña Red con limitación de red. Gratuito.
- VS Code, última estable. Gratuito.
- Node 26 LTS y `npx serve`. Gratuito.
- Conexión a Internet. La API usada es [JSONPlaceholder](https://jsonplaceholder.typicode.com), gratuita y sin
  clave (respondió con normalidad el 28 de noviembre de 2026). Sus datos son de prueba, no personales.

### Pasos

1. Crea la carpeta `practica-4` con `index.html`, `js/datos.js` y `estilos/base.css`.
2. Escribe `index.html`. La región de estado usa `role="status"` y la lista empieza vacía:

   ```html
   <!DOCTYPE html>
   <html lang="es">
   <head>
     <meta charset="utf-8">
     <meta name="viewport" content="width=device-width, initial-scale=1">
     <title>Práctica 4 · Usuarios desde una API</title>
     <link rel="stylesheet" href="estilos/base.css">
     <script type="module" src="js/datos.js"></script>
   </head>
   <body>
     <main>
       <h1>Usuarios</h1>
       <p id="estado" role="status"></p>
       <button id="cargar" type="button">Reintentar</button>
       <ul id="resultados"></ul>
     </main>
   </body>
   </html>
   ```

3. Crea `js/datos.js`. Lee la dirección de la API desde la URL (localizador uniforme de recursos) de la página (`?url=`), para que puedas probar
   fallos sin cambiar el código:

   ```js
   const URL_BASE = "https://jsonplaceholder.typicode.com/users";
   const estado = document.getElementById("estado");
   const lista = document.getElementById("resultados");
   const boton = document.getElementById("cargar");

   function describirError(error) {
     if (error.name === "TimeoutError") return "se agotó el tiempo de espera";
     if (error.name === "TypeError") return "no se pudo contactar con el servidor";
     return error.message;
   }

   async function cargarUsuarios(url) {
     lista.replaceChildren();
     estado.textContent = "Cargando usuarios…";
     boton.setAttribute("aria-disabled", "true");

     try {
       const respuesta = await fetch(url, { signal: AbortSignal.timeout(5000) });
       if (!respuesta.ok) {
         throw new Error(`el servidor respondió con HTTP ${respuesta.status}`);
       }
       const usuarios = await respuesta.json();
       for (const usuario of usuarios) {
         const li = document.createElement("li");
         li.textContent = `${usuario.name} (${usuario.email})`;
         lista.append(li);
       }
       estado.textContent = `Se han cargado ${usuarios.length} usuarios.`;
     } catch (error) {
       estado.textContent = `No se han podido cargar los datos: ${describirError(error)}. Pulsa «Reintentar».`;
     } finally {
       boton.removeAttribute("aria-disabled");
     }
   }

   const url = new URLSearchParams(location.search).get("url") ?? URL_BASE;
   boton.addEventListener("click", () => cargarUsuarios(url));
   cargarUsuarios(url);
   ```

   Observa que el botón usa `aria-disabled` y no el atributo `disabled`. Con `disabled`, el botón pierde el foco
   mientras carga y el usuario no sabe dónde está.

4. Sirve la carpeta con `npx serve .` y abre `http://localhost:3000`. Deben aparecer los usuarios.
5. Recarga con la red limitada: en la pestaña Red, elige la limitación «Slow 3G» (o la más lenta disponible)
   `[comprobar nombre en Chromium 159]`, y recarga para ver el estado de carga.
6. Abre `http://localhost:3000/?url=https://jsonplaceholder.typicode.com/users/9999`. La API no tiene el
   usuario 9999.
7. Pon la red en «Offline» en la pestaña Red y pulsa «Reintentar».
8. Vuelve a poner la red en «No throttling» y pulsa «Reintentar» para comprobar la recuperación.

### Resultado esperado

Durante la carga, el párrafo de estado dice «Cargando usuarios…» y el botón queda marcado como no disponible
(`aria-disabled="true"`) sin perder el foco. Con la red normal, la lista muestra diez usuarios, con nombre y
correo, y el estado dice cuántos se cargaron.

Con `?url=` apuntando a `/users/9999`, la red funciona, pero la API responde 404. La promesa de `fetch` se
resuelve, no se rechaza, así que la comprobación de `respuesta.ok` es la que muestra el error: el estado dice
que el servidor respondió con HTTP (protocolo de transferencia de hipertexto) 404. Es el caso que más se olvida al empezar.

Con la red en «Offline», `fetch` sí se rechaza, con un `TypeError`. En Chromium el mensaje de la excepción suele
ser «Failed to fetch» (`TypeError: Failed to fetch` en Chrome 156), y la página muestra «no se pudo contactar con el
servidor». Al volver a la red normal, «Reintentar» carga los datos.

En la ejecución no se usó la pestaña Red: el fallo de red se provocó con `?url=http://localhost:9/sin-servidor`. Ese puerto está bloqueado por el navegador (`net::ERR_UNSAFE_PORT`) y `fetch` se rechaza con el mismo `TypeError`, y el estado dice «no se pudo contactar con el servidor». El 404 de `users/9999` dio «el servidor respondió con HTTP 404», y la carga normal, «Se han cargado 10 usuarios.» con el primer nombre «Leanne Graham».

### Comprobación

- Hay tres estados visibles distintos: carga, éxito y error. Ninguno queda en blanco.
- `respuesta.ok` se comprueba antes de leer el cuerpo. Sin esa comprobación, un 404 llegaría al `for` como si
  fuera una lista.
- `AbortSignal.timeout(5000)` está puesto en la petición, y el error de tiempo agotado se distingue del de red.
- El botón recupera su estado normal al terminar, tanto si hubo éxito como si hubo error (`finally`).

### Si falla

- **La página se queda en «Cargando usuarios…».** Diagnóstico: la promesa no se resuelve porque la petición
  sigue abierta, o el `finally` no se ejecuta por un error fuera del `try`. En la pestaña Red, la petición aparece
  pendiente o con error. Arreglo: revisa la pestaña Red y recarga; si el servicio no responde, espera un poco o
  usa otra API de la lista de variantes.
- **Aparece un error de CORS (intercambio de recursos entre orígenes) en la consola en vez de los datos.** Diagnóstico: la API no permite pedirse desde tu
  origen `http://localhost:3000`. Con esta API pública no pasó en la ejecución. Si ocurre, anótalo y lee la
  práctica 5 para entender la causa, sin tratar de desactivar la seguridad del navegador.
- **El error de 404 no aparece y la lista se llena de nada.** Diagnóstico: falta la comprobación de `respuesta.ok`.
  Arreglo: restaura el bloque `if (!respuesta.ok)`.
- **El botón no vuelve a funcionar tras un error.** Diagnóstico: el `finally` no quita `aria-disabled`, o el
  botón se deshabilitó con `disabled` y no se volvió a activar. Arreglo: usa solo `aria-disabled` y quítalo en el
  `finally`.

### Variantes

- Cancela la petición en curso con un botón «Cancelar» que llame a `abort()` sobre un `AbortController`, y
  comprueba que el error que llega es de cancelación y no de red.
- Pide dos recursos a la vez con `Promise.allSettled`, por ejemplo `users` y `posts?userId=1`
  `[comprobar filtro en la API]`. Muestra los resultados que llegaron aunque el otro haya fallado.
- Cambia la limitación de red a «Fast 3G» y mide en la pestaña Red cuánto tarda la petición, anotando el valor
  en el informe.

## Práctica 5. CORS: romper y arreglar con un servidor mínimo en Node

### Objetivo

Provocar dos errores reales de CORS con un servidor propio mínimo en Node, leer el mensaje literal del navegador,
explicar qué petición de preflight hace y por qué, y arreglarlo añadiendo solo las cabeceras necesarias. Es la
práctica de romper y arreglar: primero se rompe a propósito, después se diagnostica y, por último, se corrige.

Al terminar sabrás que CORS no es un error del servidor ni del cliente, sino una decisión del servidor sobre qué
orígenes puede leer el navegador, y que el servidor sí recibe la petición aunque el navegador la bloquee.

### Requisitos (software gratuito y versión)

- Node 26 LTS, sin dependencias externas: el servidor usa solo el módulo `node:http`. Gratuito.
- Chromium 159 con herramientas de desarrollo y la pestaña Red. Gratuito.
- VS Code, última estable. Gratuito.
- `npx serve` para la página, en el puerto 3000, y el servidor propio en el puerto 4000. Ambos puertos
  están libres en el entorno de referencia, y se cambian si no lo están, anotándolo.

### Pasos

1. Crea la carpeta `practica-5` con `servidor.mjs` y, en una subcarpeta `pagina/`, `index.html`.
   El servidor y la página son dos orígenes distintos: el origen incluye el puerto, así que `localhost:3000`
   y `localhost:4000` no son el mismo origen.

2. Escribe `servidor.mjs` tal como está. Tiene un defecto deliberado: no envía ninguna cabecera CORS y no
   responde a las peticiones `OPTIONS`.

   ```js
   // servidor.mjs (versión rota, para romper y arreglar)
   import { createServer } from "node:http";

   const cursos = [
     { id: 1, titulo: "Introducción a HTML" },
     { id: 2, titulo: "Maquetación con CSS" },
   ];

   const servidor = createServer((req, res) => {
     console.log(new Date().toISOString(), req.method, req.url);

     if (req.method === "GET" && req.url === "/api/cursos") {
       res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
       res.end(JSON.stringify(cursos));
       return;
     }

     if (req.method === "POST" && req.url === "/api/inscripciones") {
       let cuerpo = "";
       req.on("data", (trozo) => { cuerpo += trozo; });
       req.on("end", () => {
         res.writeHead(201, { "Content-Type": "application/json; charset=utf-8" });
         res.end(JSON.stringify({ recibido: JSON.parse(cuerpo || "{}") }));
       });
       return;
     }

     res.writeHead(404);
     res.end();
   });

   servidor.listen(4000, () => console.log("API en http://localhost:4000"));
   ```

3. Crea `pagina/index.html`. Pide la lista de cursos con un `GET` sencillo, sin cabeceras especiales:

   ```html
   <!DOCTYPE html>
   <html lang="es">
   <head>
     <meta charset="utf-8">
     <meta name="viewport" content="width=device-width, initial-scale=1">
     <title>Práctica 5 · Cursos desde la API</title>
   </head>
   <body>
     <main>
       <h1>Cursos</h1>
       <p id="salida" role="status"></p>
       <button id="inscribir" type="button">Inscribirme en el curso 1</button>
     </main>
     <script type="module">
       const salida = document.getElementById("salida");

       try {
         const respuesta = await fetch("http://localhost:4000/api/cursos");
         const cursos = await respuesta.json();
         salida.textContent = `Cursos recibidos: ${cursos.length}`;
       } catch (error) {
         salida.textContent = `Error: ${error.message}`;
       }

       document.getElementById("inscribir").addEventListener("click", async () => {
         try {
           const respuesta = await fetch("http://localhost:4000/api/inscripciones", {
             method: "POST",
             headers: { "Content-Type": "application/json", "X-Cliente": "laboratorio" },
             body: JSON.stringify({ curso: 1 }),
           });
           salida.textContent = `Inscripción: HTTP ${respuesta.status}`;
         } catch (error) {
           salida.textContent = `Error al inscribir: ${error.message}`;
         }
       });
     </script>
   </body>
   </html>
   ```

4. En una terminal, arranca el servidor: `node servidor.mjs`. Déjalo abierto durante toda la práctica.
5. En otra terminal, dentro de `practica-5/pagina`, ejecuta `npx serve . -l 3000`. Abre `http://localhost:3000`
   en Chromium con F12 abierto en la pestaña Consola y, después, en la pestaña Red.
6. **Primera rotura.** Lee el texto de la página y la consola. La petición `GET` llega al servidor (aparece en la
   terminal del servidor), pero el navegador no deja leer la respuesta. Anota el mensaje literal de la consola.
7. **Segunda rotura.** Pulsa el botón «Inscribirme». En la pestaña Red, busca la petición `OPTIONS` que aparece
   antes del `POST` y anota su código de respuesta. Anota también el mensaje literal de la consola.
8. **Diagnóstico.** Compara los dos mensajes y las dos peticiones. Anota qué cabecera falta en el primer caso y
   qué respuesta falla en el segundo.
9. **Arreglo.** Edita `servidor.mjs`. Al principio, después de la importación, añade una función que fije la
   cabecera de origen y `Vary`, y úsala al principio del manejador:

   ```js
   const ORIGEN_PERMITIDO = "http://localhost:3000";

   function cabecerasCors(res) {
     res.setHeader("Access-Control-Allow-Origin", ORIGEN_PERMITIDO);
     res.setHeader("Vary", "Origin");
   }
   ```

   Después, dentro de `createServer`, justo después del `console.log`, añade:

   ```js
   cabecerasCors(res);

   if (req.method === "OPTIONS") {
     res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
     res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Cliente");
     res.setHeader("Access-Control-Max-Age", "600");
     res.writeHead(204);
     res.end();
     return;
   }
   ```

10. Reinicia el servidor (Ctrl+C y `node servidor.mjs`) y recarga la página en Chromium con la caché vacía.
    Pulsa el botón. Debe aparecer `Inscripción: HTTP 201`.
11. **Variante de rotura de origen.** Abre `http://127.0.0.1:3000` en lugar de `localhost`. La página se carga, pero
    el servidor solo permite `http://localhost:3000`, así que el navegador bloquea de nuevo. Anota el mensaje y
    explica por qué `127.0.0.1` y `localhost` son orígenes distintos para el navegador.

### Resultado esperado

En la primera rotura, la consola de Chrome 156 muestra este error: `Access to fetch at 'http://localhost:4000/api/cursos' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.` La terminal del servidor sí registra la petición `GET /api/cursos`: la petición llegó, solo se bloqueó la
lectura de la respuesta. El párrafo de estado muestra un mensaje de error en vez de «Cursos recibidos».

En la segunda rotura, en la pestaña Red aparece una petición `OPTIONS` a `/api/inscripciones` antes del `POST`. Esa es la petición de preflight: el navegador la envía sola porque el `POST` usa `Content-Type: application/json` y la cabecera personalizada `X-Cliente`, y ninguna de las dos es de las que CORS deja pasar sin comprobar. Su respuesta falla porque el servidor contesta 404, no 204. El mensaje de consola dice que la respuesta al preflight no pasa el control de acceso.

En Chrome 156, el motivo que da es la falta de cabecera, no el estado: `Access to fetch at 'http://localhost:4000/api/inscripciones' from origin 'http://localhost:3000' has been blocked by CORS policy: Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource.` El estado 404 solo se ve en la pestaña Red. En la terminal del servidor aparece el `OPTIONS` y no aparece el `POST`: no se envía.

La petición de preflight lleva, entre otras, las cabeceras `Origin: http://localhost:3000`,
`Access-Control-Request-Method: POST` y `Access-Control-Request-Headers: content-type, x-cliente`. Tras el arreglo,
la respuesta a esa petición es un 204 con `Access-Control-Allow-Origin: http://localhost:3000`,
`Access-Control-Allow-Methods: GET, POST, OPTIONS`, `Access-Control-Allow-Headers: Content-Type, X-Cliente` y
`Access-Control-Max-Age: 600`. Con `curl -i -X OPTIONS ...` y esos tres encabezados de petición, las cinco cabeceras llegan con esa escritura. En la pestaña Red pueden aparecer en minúsculas `[comprobar]`.

Tras el arreglo, la página muestra «Cursos recibidos: 2» y, al pulsar el botón, «Inscripción: HTTP 201».

En la variante del paso 11, el error vuelve a ser de la cabecera de origen, y el navegador lo dice con estas palabras: `... from origin 'http://127.0.0.1:3000' has been blocked by CORS policy: The 'Access-Control-Allow-Origin' header has a value 'http://localhost:3000' that is not equal to the supplied origin. Have the server send the header with a valid value.`

### Comprobación

- Sabes decir, con tus palabras, qué cabecera faltaba en la primera rotura y qué respuesta fallaba en la segunda.
- El arreglo solo añade las cabeceras necesarias: `Access-Control-Allow-Origin` en todas las respuestas,
  y `Allow-Methods`, `Allow-Headers` y `Max-Age` solo en el preflight.
- El servidor no usa `Access-Control-Allow-Origin: *` para este caso. Si lo pones, explica en el informe por qué
  sigue funcionando para este `GET` y por qué no sirve para una petición con credenciales.
- La terminal del servidor muestra las peticiones `OPTIONS`, `POST` y `GET`, y el navegador ya no muestra error.

### Si falla

- **`net::ERR_CONNECTION_REFUSED` o «Failed to fetch» sin mensaje de CORS.** Diagnóstico: el servidor no está
  arrancado, o no escucha en el puerto 4000. No es un problema de CORS. Arreglo: revisa la terminal del servidor y
  el paso 4.
- **El puerto 4000 o el 3000 está ocupado.** Diagnóstico: `listen` lanza `EADDRINUSE` en la terminal del servidor, o
  `serve` avisa del puerto. Arreglo: cambia el puerto, cambia también la dirección en `fetch` y en
  `ORIGEN_PERMITIDO`, y anótalo en el informe.
- **Tras el arreglo, el navegador sigue mostrando el error de la primera rotura.** Diagnóstico: el servidor no se
  reinició, así que sigue con el código roto, o el navegador tiene una respuesta anterior en caché. Arreglo:
  reinicia `node servidor.mjs`, recarga sin caché y vuelve a pulsar el botón.
- **El preflight sigue fallando tras el arreglo.** Diagnóstico: el manejador responde al `OPTIONS` antes de llamar a
  `cabecerasCors`, o la lista de cabeceras no incluye `X-Cliente` con esa escritura exacta. Se ve en la pestaña Red,
  en las cabeceras de respuesta del `OPTIONS`. Arreglo: vuelve a poner `cabecerasCors(res)` como primera línea del
  manejador y revisa `Access-Control-Allow-Headers`.

### Variantes

- Quita solo `Access-Control-Max-Age` y observa en la pestaña Red cuántas peticiones `OPTIONS` aparecen al pulsar el
  botón varias veces. Con `Max-Age`, el navegador puede reutilizar el resultado durante ese tiempo `[comprobar
  comportamiento en Chromium 159]`.
- Pon `credentials: "include"` en el `fetch` del `GET` sin cambiar el servidor, y lee el mensaje. Después cambia
  `Access-Control-Allow-Origin` a `*` y compara. Explica por qué no pueden convivir con credenciales.
- Haz la misma prueba con `curl -i -X OPTIONS` (curl 8.22 en esta ejecución) contra `http://localhost:4000/api/inscripciones`,
  y compara la respuesta de `curl` con la del navegador. `curl` no aplica CORS: la diferencia es lo que aprendes.

## Práctica 6. Multimedia accesible y medición de rendimiento con las herramientas del navegador

### Objetivo

Publicar en una página una imagen con texto alternativo, un vídeo con subtítulos y transcripción, y una animación
que respeta la preferencia de movimiento reducido. Después, medir la carga y los cuadros de animación con las
herramientas del navegador y con Lighthouse. Al terminar sabrás qué atributos evitan saltos de maquetación, qué
subtítulos y transcripción cubren, y qué cifra te dice algo de verdad.

### Requisitos (software gratuito y versión)

- Chromium 159 con herramientas de desarrollo, Lighthouse y la pestaña Rendimiento. Gratuito.
- VS Code, última estable. Gratuito.
- Node 26 LTS y `npx serve`. Gratuito.
- Un vídeo corto (5 a 10 segundos) en MP4 (formato de vídeo MPEG-4) con códec H.264. Puedes grabarlo con tu equipo, sin datos personales,
  o usar uno de licencia libre que indique su licencia. Chromium reproduce MP4 con H.264 `[comprobar formatos
  vigentes en Chromium 159]`.
- Un editor de texto para escribir el fichero de subtítulos. El formato es texto plano.
- Opcional: NVDA o VoiceOver, en su última versión estable. Gratuito.

### Pasos

1. Crea la carpeta `practica-6` con esta estructura: `index.html`, `estilos/base.css`, `js/medicion.js`, `img/`,
   `video/` y `subtitulos/`.
2. Crea `img/grafico.svg`, una imagen sencilla de tres barras. Un SVG (gráficos vectoriales escalables) es un documento de texto, y su texto
   alternativo se pone en el `img` de la página, no dentro del SVG:

   ```svg
   <svg xmlns="http://www.w3.org/2000/svg" width="480" height="240" viewBox="0 0 480 240">
     <rect x="60" y="120" width="80" height="100" fill="#1b5e9c"/>
     <rect x="200" y="60" width="80" height="160" fill="#1b5e9c"/>
     <rect x="340" y="20" width="80" height="200" fill="#1b5e9c"/>
   </svg>
   ```

3. Copia tu vídeo a `video/demo.mp4`. Crea `subtitulos/demo.vtt` con el contenido siguiente. Un fichero WebVTT
   empieza por la palabra `WEBVTT`, y cada bloque tiene un intervalo de tiempo y su texto:

   ```text
   WEBVTT

   00:00:00.000 --> 00:00:03.000
   Hola, este es el vídeo de práctica.

   00:00:03.000 --> 00:00:06.000
   Los datos que aparecen son de ejemplo.
   ```

   Ajusta los intervalos a la duración real de tu vídeo.

4. Escribe `index.html`. La imagen lleva `width` y `height` para reservar su espacio antes de cargar; el vídeo
   lleva su propia pista de subtítulos; la transcripción va en un bloque desplegable:

   ```html
   <!DOCTYPE html>
   <html lang="es">
   <head>
     <meta charset="utf-8">
     <meta name="viewport" content="width=device-width, initial-scale=1">
     <title>Práctica 6 · Multimedia accesible</title>
     <link rel="stylesheet" href="estilos/base.css">
     <script type="module" src="js/medicion.js"></script>
   </head>
   <body>
     <main>
       <h1>Multimedia accesible</h1>

       <figure>
         <img src="img/grafico.svg" width="480" height="240"
              alt="Gráfico de barras: tres barras crecientes, de 2 a 5 tareas completadas (datos de ejemplo).">
         <figcaption>Tareas completadas por semana (datos de ejemplo).</figcaption>
       </figure>

       <video controls preload="metadata" width="640" height="360">
         <source src="video/demo.mp4" type="video/mp4">
         <track kind="captions" src="subtitulos/demo.vtt" srclang="es" label="Español" default>
         Tu navegador no puede reproducir este vídeo. <a href="video/demo.mp4">Descárgalo</a>.
       </video>

       <details>
         <summary>Transcripción del vídeo</summary>
         <p>Hola, este es el vídeo de práctica. Los datos que aparecen son de ejemplo.</p>
       </details>

       <div class="animado">Esta caja entra con una animación suave.</div>
     </main>
   </body>
   </html>
   ```

5. Crea `estilos/base.css`. La animación se desactiva para quien pide movimiento reducido:

   ```css
   .animado { animation: entrada 600ms ease-out; padding: 1rem; border: 1px solid #c9d6e8; }
   @keyframes entrada {
     from { opacity: 0; transform: translateY(-1rem); }
     to { opacity: 1; transform: none; }
   }
   @media (prefers-reduced-motion: reduce) {
     .animado { animation: none; }
   }
   ```

6. Crea `js/medicion.js`. Mide un trabajo con marcas de rendimiento y cuenta los cuadros de animación durante un
   segundo. La prueba del trabajo es deliberadamente simple: lo que importa es el procedimiento.

   ```js
   performance.mark("inicio-trabajo");
   let suma = 0;
   for (let i = 0; i < 1_000_000; i++) {
     suma += i;
   }
   performance.mark("fin-trabajo");
   const medida = performance.measure("trabajo", "inicio-trabajo", "fin-trabajo");
   console.log(`Trabajo: ${medida.duration.toFixed(1)} ms (resultado ${suma})`);

   let cuadros = 0;
   const inicio = performance.now();
   function contarCuadro(ahora) {
     cuadros++;
     if (ahora - inicio < 1000) {
       requestAnimationFrame(contarCuadro);
     } else {
       console.log(`Cuadros en 1 s: ${cuadros}`);
     }
   }
   requestAnimationFrame(contarCuadro);
   ```

7. Sirve la carpeta con `npx serve .` y abre `http://localhost:3000` en Chromium, con F12 abierto en la pestaña
   Consola. Mantén la pestaña en primer plano mientras cuentas los cuadros.
8. Comprueba los subtítulos: pulsa el botón de subtítulos del reproductor (icono CC, de «closed captions», subtítulos) `[comprobar icono en Chromium 159]`.
   Los subtítulos aparecen en el vídeo y el texto coincide con `demo.vtt`.
9. Comprueba la animación con la preferencia de movimiento reducido. En la pestaña Rendering del panel de
   herramientas (si no aparece, búscala con Ctrl+Mayús+P y escribe «Rendering») `[comprobar ubicación]`, activa la
   emulación de `prefers-reduced-motion` a `reduce`, recarga y observa la caja.
10. Mide la carga. Abre la pestaña Rendimiento, pulsa grabar, recarga la página y detén la grabación. Busca el
    marcador de LCP (Largest Contentful Paint) en la sección de tiempos o en la pestaña Experience `[comprobar
    ubicación en Chromium 159]`. Anota el valor y el elemento al que se refiere.
11. Ejecuta Lighthouse desde la pestaña Lighthouse de las herramientas de desarrollo (o con `npx lighthouse http://localhost:3000`), en modo móvil, y anota la puntuación de Rendimiento, Accesibilidad
    y las auditorías de imágenes y vídeo que falten.
12. Introduce un fallo a propósito: cambia `width="480" height="240"` de la imagen por `width="480"` sin `height`,
    y repite la grabación de la pestaña Rendimiento. Después vuelve a ponerlo como estaba.

### Resultado esperado

La imagen aparece con su `figcaption`, y su texto alternativo describe el gráfico sin repetir la palabra «imagen».
Con el lector de pantalla o con el árbol de accesibilidad, el nombre de la imagen es ese texto. Si en la página
no hay nada que mostrar, el texto alternativo se lee igual.

El vídeo tiene controles nativos. Con el botón de subtítulos activado, el texto de `demo.vtt` aparece sobre la imagen
en el momento correcto. La transcripción está en el bloque desplegable, cerrado al cargar: al abrirlo, muestra el
mismo texto de los subtítulos. Ese bloque es la alternativa para quien no puede o no quiere reproducir el vídeo.

Con la preferencia de movimiento reducido activada, la caja aparece de golpe, sin desplazarse. Sin esa preferencia,
entra en 600 milisegundos con un leve desplazamiento vertical.

Al medir, la consola muestra el tiempo del trabajo en milisegundos, con un decimal, y el número de cuadros en un segundo. Con un monitor de 60 hercios y la pestaña en primer plano, el número de cuadros suele estar cerca de 60 `[comprobar en tu equipo]`. En la ejecución, el bucle de un millón de iteraciones tardó 0,9 ms. Los cuadros no se pudieron medir bien: el navegador integrado, sin ventana visible, dio 2 cuadros en un segundo, y eso es el efecto de la pestaña en segundo plano del que avisa «Si falla», no una cifra de referencia.

El resultado del trabajo se muestra para comprobar que el bucle se ejecutó: no es la medida, es la prueba de que se ejecutó.

En la pestaña Rendimiento, el LCP apunta a la imagen o al vídeo, según cuál aparezca primero en pantalla `[comprobar cuál es en tu carga]`. Con el fallo del paso 12, el cambio de maquetación solo aparece si la imagen tarda en llegar y no declara su tamaño: el elemento empuja el texto que tiene debajo. En la ejecución, con este SVG (que lleva su propio tamaño) servido desde `localhost`, quitar `height` no produjo ningún desplazamiento: 0 cambios de maquetación y una puntuación de CLS (desplazamiento acumulado del diseño) de 0, igual que con los dos atributos.

Para verlo hay que limitar la red con la pestaña Red o usar una imagen de ráster grande `[comprobar]`. Lighthouse 13.6 en modo móvil dio Rendimiento 100, Accesibilidad 100, LCP de 0,9 s y CLS de 0 sobre la página correcta. La auditoría `video-caption` ya no se evalúa (sale como no aplicable). En el navegador, el LCP fue el vídeo, a los 436 ms.

### Comprobación

- La imagen tiene `alt` descriptivo y `width` y `height`. El texto de la `figcaption` no repite el `alt`.
- El vídeo tiene `track kind="captions"` con `srclang` y `label`, y la transcripción está en la página, no solo en el
  reproductor.
- La animación desaparece con `prefers-reduced-motion: reduce`, comprobado en el navegador y no solo en el CSS (hojas de estilo en cascada).
- La consola muestra la duración del trabajo y el número de cuadros, y anotas los dos valores con el número de
  ejecuciones que hiciste.
- El informe de Lighthouse no marca falta de texto alternativo en esta página. Los subtítulos ya no los evalúa Lighthouse 13.6: compruébalos tú, como en el paso 8 (la consola de la ejecución confirmó dos pistas de texto activas, en el segundo 1 y en el segundo 4).

### Si falla

- **El vídeo no se reproduce, pero la pestaña Red muestra la petición con código 200.** Diagnóstico: el contenedor o
  el códec no es uno que Chromium pueda decodificar. Arreglo: vuelve a exportar en MP4 con H.264 o en WebM, y anota
  el formato en el informe.
- **Los subtítulos no aparecen.** Diagnóstico: la ruta de `demo.vtt` no es correcta (la pestaña Red muestra 404),
  falta `kind="captions"`, o el fichero no empieza por `WEBVTT`. Arreglo: corrige la ruta, el encabezado o el
  atributo, y recarga sin caché.
- **La caja sigue animada con la preferencia de movimiento reducido.** Diagnóstico: la regla `animation: none` está
  antes de la regla base y queda anulada, o la emulación no está activa. Arreglo: pon la `@media` después de la regla
  `.animado`, y comprueba la emulación en la pestaña Rendering.
- **Lighthouse indica un salto de maquetación.** Diagnóstico: la imagen no tiene `height`, así que el espacio se
  reserva al cargar. Arreglo: vuelve a poner `width` y `height` en el `img`.
- **La medición de cuadros da un número muy bajo.** Diagnóstico: la pestaña estaba en segundo plano, o la
  depuración con F12 consumía recursos. Arreglo: mantén la pestaña en primer plano, cierra otras pestañas y repite
  la medida tres veces, quedándote con el valor más repetido.

### Variantes

- Sustituye el `img` por un `picture` con dos fuentes del mismo gráfico en formatos distintos, si tienes los dos
  ficheros. Explica en el informe qué navegador usaría cada una.
- Añade `srcset` con dos tamaños del `grafico` y un atributo `sizes` `[comprobar sintaxis]`. Mide en la pestaña Red
  cuál se descarga en el modo móvil y cuál en el de escritorio.
- Marca la imagen decorativa como `alt=""`, en una segunda copia de la página, y explica en el informe qué se pierde
  y qué no. Un gráfico con datos no es decorativo.
- Repite la medición de rendimiento en Firefox `[comprobar versión]`, y anota qué métricas muestra su herramienta y
  cuáles no tiene `[comprobar herramienta vigente]`.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
