---
title: "Componentes y multimedia · Autoevaluación"
description: "Cincuenta preguntas de cuatro opciones sobre lenguaje, DOM, eventos, asincronía, CORS, almacenamiento, multimedia, componentes y depuración, con claves y puntuación."
section: cliente
unit: guion
unit_n: 2
kind: autoevaluacion
order: 60
revision: 2026-11
estado: borrador
ejecutado: si
entorno: "Node 26.13 y Chrome 156 (navegador integrado), noviembre de 2026"
tags:
  - javascript
  - autoevaluacion
---

# Componentes y multimedia · Autoevaluación

> **Cómo usar esta prueba.** Responde las cincuenta preguntas sin consultar el resumen técnico. Las respuestas y sus explicaciones están en **Claves y explicaciones**, al final. Hay una sola opción correcta en cada pregunta. Las preguntas con código o traza indican qué imprime o qué hace el fragmento; el 28 de noviembre de 2026 se ejecutaron en Node 26.13 y en Chrome 156 los fragmentos de las preguntas 2, 3, 5, 6, 8, 11, 12, 14, 16, 17, 19, 20, 21, 22, 24, 25, 26, 27, 28, 29, 31, 33 y 34, y las claves coinciden con lo observado.

---

## 1. Lenguaje

**1.** ¿Qué muestra `typeof null`?

- A) `"null"`
- B) `"undefined"`
- C) `"object"`
- D) `"function"`

**2.** ¿Qué imprime este código?

```js
console.log('5' * '2' + '1');
```

- A) `"101"`
- B) `"51"`
- C) `11`
- D) `NaN`

**3.** ¿Cuál es el resultado de `+'12px'`?

- A) `12`
- B) `"12px"`
- C) `0`
- D) `NaN`

**4.** ¿Cuál de estos valores es falsy?

- A) `"0"`
- B) `NaN`
- C) `[]`
- D) `" "`

**5.** ¿Qué imprime `console.log([] == false)`?

- A) `true`
- B) `false`
- C) Lanza `TypeError`
- D) Depende del navegador

**6.** ¿Qué ocurre al ejecutar este código como módulo?

```js
console.log(typeof a);
var a = 1;
console.log(typeof b);
let b = 2;
```

- A) Imprime `"undefined"` dos veces
- B) Imprime `"undefined"` y luego `"number"`
- C) Imprime `"undefined"` y después lanza `ReferenceError` al evaluar `typeof b`
- D) Falla al cargarse con `SyntaxError`

**7.** Una función declara `let valor` y devuelve un objeto con métodos que la usan. ¿Qué es cierto?

- A) `valor` se copia en cada llamada a los métodos
- B) `valor` sigue viva mientras exista alguna función que la referencie, y solo esas funciones la leen
- C) `valor` se destruye al retornar la función externa
- D) `valor` pasa a ser una propiedad pública del objeto devuelto

**8.** ¿Qué imprime este código?

```js
const p = [10, 9, 1];
console.log(p.sort());
```

- A) `[1, 9, 10]`
- B) `[10, 9, 1]`
- C) `[9, 10, 1]`
- D) `[1, 10, 9]`

## 2. DOM

**9.** ¿Qué devuelve `document.querySelector('#no-existe')` si no hay coincidencias?

- A) `null`
- B) `undefined`
- C) Una `NodeList` vacía
- D) Lanza una excepción

**10.** ¿Cuál es la forma más segura de mostrar en la página un texto recibido de un servidor?

- A) Escapar a mano los `<` y `>` y asignarlo a `innerHTML`
- B) Usar `insertAdjacentHTML` con ese texto
- C) Asignarlo a `textContent`
- D) Asignarlo a `outerHTML` del contenedor

**11.** En un `<ul>` hay tres elementos `<li class="x">` (a, b, c). ¿Cuánto vale el último `console.log`?

```js
for (const el of document.getElementsByClassName('x')) el.remove();
console.log(document.getElementsByClassName('x').length);
```

- A) `0`
- B) `2`
- C) `3`
- D) `1`

**12.** Con este HTML (lenguaje de marcado de hipertexto) y este script, ¿qué imprime la última línea?

```html
<input id="nombre" value="Ana">
```

```js
const campo = document.querySelector('#nombre');
campo.value = 'Lucía';   // el usuario también puede escribir aquí
console.log(campo.getAttribute('value'));
```

- A) `"Lucía"`
- B) `"Ana"`
- C) `null`
- D) `""`

**13.** ¿Cuál es la forma preferida de marcar un elemento como activo?

- A) `el.style.background = 'yellow'`
- B) `el.setAttribute('style', 'font-weight: bold')`
- C) `el.classList.add('activo')`
- D) `el.id = 'activo'`

## 3. Eventos

**14.** ¿En qué orden se ejecutan los listeners al hacer clic en el botón?

```js
caja.addEventListener('click', () => console.log('caja, captura'), true);
boton.addEventListener('click', () => console.log('botón'));
caja.addEventListener('click', () => console.log('caja, burbujeo'));
```

- A) `caja, captura` → `botón` → `caja, burbujeo`
- B) `botón` → `caja, captura` → `caja, burbujeo`
- C) `caja, burbujeo` → `botón` → `caja, captura`
- D) `botón` → `caja, burbujeo`

**15.** Un listener de clic está en un `<ul>`, y el usuario pulsa un `<span>` dentro de un `<button>`. ¿Qué valor tiene `event.currentTarget` dentro del listener?

- A) El `<span>`
- B) El `<button>`
- C) El `document`
- D) El `<ul>`

**16.** Un listener delegado en `#tareas` hace `if (event.target.dataset.accion === 'borrar')`. El botón tiene `data-accion="borrar"` e incluye un icono `<span>` dentro. ¿Qué pasa al pulsar sobre el icono?

- A) La tarea se borra dos veces, porque el clic burbujea
- B) El `span` no tiene `data-accion`, la condición falla y la tarea no se borra
- C) Se lanza un `TypeError`, porque `dataset` no existe en un `span`
- D) El listener no se ejecuta, porque el evento no burbujea desde el `span`

**17.** Quieres detectar cuándo cualquier campo de un formulario recibe el foco, con un único listener en el `form`. ¿Qué evento usas?

- A) `focus`
- B) `blur`
- C) `focusin`
- D) `mouseenter`

**18.** ¿Qué hace `controlador.abort()` si dos listeners se registraron con `{ signal }` de ese controlador?

- A) Retira los dos listeners
- B) Retira solo los que se registraron con `once`
- C) Cancela las peticiones `fetch` en curso, pero no los listeners
- D) Convierte los dos listeners en pasivos

**19.** Un listener de `touchmove` se registra con `{ passive: true }` y llama a `event.preventDefault()`. ¿Qué ocurre?

- A) Se cancela el desplazamiento igualmente
- B) La llamada se ignora y el navegador avisa en la consola
- C) Lanza un `TypeError` y se detiene la página
- D) Se detiene la propagación hacia el `document`

## 4. Asincronía

**20.** ¿En qué orden aparecen las cuatro líneas?

```js
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
```

- A) A, B, C, D
- B) A, C, D, B
- C) A, B, D, C
- D) A, D, C, B

**21.** En un `Promise.all` con tres peticiones, la segunda se rechaza. ¿Qué ocurre con las otras dos?

- A) Siguen ejecutándose, pero su resultado ya no se recoge
- B) Se cancelan automáticamente
- C) Se reintentan hasta cumplirse
- D) Se incluyen en el resultado con valor `null`

**22.** ¿Qué imprime `console.log(f())`?

```js
async function f() { return 5; }
```

- A) `5`
- B) `undefined`
- C) Una promesa cumplida con valor 5 (en la consola, `Promise {<fulfilled>: 5}`)
- D) Lanza `TypeError`, porque falta `await`

**23.** Un panel tiene cuatro widgets, cada uno con su propia petición. Quieres que el fallo de uno no oculte los demás y mostrar el error en cada panel. ¿Qué combinador usas?

- A) `Promise.all`
- B) `Promise.allSettled`
- C) `Promise.race`
- D) `Promise.any`

**24.** Una petición con `signal: AbortSignal.timeout(5000)` supera el límite. ¿Qué `error.name` recibe el `catch`?

- A) `AbortError`
- B) `TypeError`
- C) `RangeError`
- D) `TimeoutError`

**25.** ¿Qué ocurre con `await f()`?

```js
function fetchFalla() { return Promise.reject(new TypeError('sin red')); }
async function f() {
  try { return fetchFalla(); }
  catch (e) { return 'capturado'; }
}
```

- A) Devuelve `'capturado'`
- B) Devuelve `undefined`
- C) Se rechaza con el `TypeError` original, porque el `return` sin `await` no pasa por el `catch`
- D) Devuelve la cadena `'sin red'`

## 5. Red y CORS

**26.** ¿Qué hace `fetch` cuando el servidor responde 404?

- A) Se cumple con un `Response` cuyo `ok` vale `false`
- B) Rechaza con `TypeError: Failed to fetch`
- C) Rechaza con un `HttpError` nativo del navegador
- D) Se cumple con `undefined`

**27.** ¿Qué ocurre en este código si el servidor responde `204 No Content`?

```js
const r = await fetch('/api/tareas/7', { method: 'DELETE' });
const datos = await r.json();
```

- A) `datos` vale `{}`
- B) `datos` vale `null`
- C) `datos` vale `undefined` sin error
- D) Lanza `SyntaxError`, porque no hay cuerpo que parsear

**28.** ¿Cuál de estas peticiones entre orígenes provoca un preflight `OPTIONS`?

- A) Un `GET` con la cabecera `Accept`
- B) Un `PUT` con la cabecera `Authorization`
- C) Un `POST` con `Content-Type: text/plain`
- D) Un `GET` sin cabeceras propias

**29.** La consola muestra: «has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present». ¿Qué falta?

- A) La respuesta del servidor no incluye la cabecera `Access-Control-Allow-Origin`
- B) El navegador no envía la cabecera `Origin`
- C) La red está caída y el servidor no responde
- D) La página usa `https` y el recurso usa `http`

**30.** ¿Qué configuración del servidor es correcta si el cliente usa `credentials: 'include'`?

- A) `Access-Control-Allow-Origin: *`
- B) `Access-Control-Allow-Origin: *` con `Access-Control-Allow-Credentials: true`
- C) El origen exacto en `Access-Control-Allow-Origin` y `Access-Control-Allow-Credentials: true`
- D) Desactivar CORS en el navegador desde una cabecera de la página

**31.** La consola muestra: «Request header field authorization is not allowed by Access-Control-Allow-Headers in preflight response». ¿Dónde se corrige?

- A) En el código del cliente, quitando la cabecera `Authorization`
- B) En la respuesta `OPTIONS` del servidor, añadiendo `authorization` a `Access-Control-Allow-Headers`
- C) En una etiqueta `<meta>` del HTML de la página
- D) Cambiando el método de la petición a `GET`

## 6. Almacenamiento

**32.** ¿Dónde debe vivir el identificador de sesión de un usuario?

- A) En `localStorage`, para que persista entre pestañas
- B) En `sessionStorage`, para que caduque al cerrar la pestaña
- C) En IndexedDB, por su capacidad
- D) En una cookie `HttpOnly; Secure; SameSite` creada por el servidor

**33.** ¿Qué imprime la última línea?

```js
localStorage.setItem('ultimo', 42);
console.log(typeof localStorage.getItem('ultimo'));
```

- A) `"string"`
- B) `"number"`
- C) `"object"`
- D) `"undefined"`

**34.** ¿Por qué falla la escritura con `TransactionInactiveError`?

```js
const tx = db.transaction('borradores', 'readwrite');
const almacen = tx.objectStore('borradores');
const datos = await fetch('/api/borrador').then((r) => r.json());
almacen.put(datos);
```

- A) La `keyPath` del almacén no coincide con el dato
- B) La versión de la base de datos es incorrecta
- C) La transacción se cierra mientras esperas el `fetch`, y `put` llega cuando ya no está activa
- D) No se puede usar `await` dentro de una transacción de lectura y escritura

**35.** Tu aplicación guarda borradores en IndexedDB y el navegador los ha borrado por falta de espacio. ¿Qué conviene pedir con `navigator.storage.persist()`, y qué no garantiza?

- A) Ampliar el cupo de `localStorage` a 10 MB, y lo garantiza siempre
- B) Pedir que no se borre el almacenamiento con poco espacio, sin garantía: el navegador puede denegarlo
- C) Copiar IndexedDB a un servidor remoto, sin garantía de que llegue
- D) Cifrar los datos del origen, sin garantía de que el cifrado sea fuerte

**36.** ¿Dónde guardarías un token de corta vida de la API (interfaz de programación de aplicaciones)?

- A) En `localStorage`, porque sobrevive a la recarga
- B) En una cookie sin `HttpOnly`, para que el script la envíe
- C) En IndexedDB, porque admite datos grandes
- D) En memoria de la aplicación, porque desaparece al recargar

## 7. Multimedia y componentes

**37.** Una imagen es puramente decorativa, como un separador. ¿Qué `alt` le corresponde?

- A) Un `alt` con el nombre del fichero
- B) Ningún atributo `alt`
- C) `alt=""`
- D) `alt="imagen decorativa"`

**38.** Un vídeo tiene diálogos y música relevante. Sus subtítulos deben indicar también efectos sonoros e identificar a quien habla. ¿Qué `kind` de `track` usas?

- A) `captions`
- B) `subtitles`
- C) `descriptions`
- D) `metadata`

**39.** En un `<picture>` con varias `source` y un `img` final, ¿qué elige el navegador?

- A) La última `source` del listado
- B) Siempre el `img`; las `source` solo sirven para precargar
- C) Descarga todas las fuentes y muestra la de mayor resolución
- D) La primera `source` que el navegador soporta

**40.** Con el sistema en «reducir movimiento», ¿qué pasa con la transición de esta tarjeta?

```css
.tarjeta { transition: transform 200ms ease-out; }
@media (prefers-reduced-motion: reduce) {
  .tarjeta { transition: none; }
}
```

- A) La transición dura 2 s para suavizar el cambio
- B) El cambio de `transform` es instantáneo, sin transición
- C) La animación se invierte al pasar el ratón
- D) La tarjeta deja de responder al ratón

**41.** Un componente web añade un listener a `document` al conectarse al DOM (modelo de objetos del documento). ¿Dónde debe retirarlo?

- A) En el `constructor`, porque se ejecuta una sola vez
- B) En `attributeChangedCallback`, al cambiar un atributo
- C) En `disconnectedCallback`, al salir del documento
- D) En un `setTimeout` de cero milisegundos tras montarlo

**42.** ¿Para qué sirve `<slot>` dentro del Shadow DOM de un componente?

- A) Marca el hueco donde se renderiza el contenido hijo que escribe quien usa el componente
- B) Crea un documento nuevo, aislado del principal
- C) Declara un atributo observable del componente
- D) Carga una `template` desde una URL (localizador uniforme de recursos)

## 8. Rendimiento y depuración

**43.** Un manejador de eventos tarda 120 ms y las herramientas lo marcan como tarea larga. ¿Por qué lo marcan, es decir, a partir de qué duración se considera larga una tarea según la API Long Tasks?

- A) 16 ms
- B) 100 ms
- C) 1 s
- D) 50 ms

**44.** Quien usa la página dice que tarda en reaccionar cuando pulsa un botón. ¿Qué conviene medir primero, y por qué?

- A) LCP (pintura del mayor contenido)
- B) INP (interacción hasta la siguiente pintura)
- C) CLS (desplazamiento acumulado del diseño)
- D) TTFB (tiempo hasta el primer byte)

**45.** ¿Qué problema de rendimiento tiene este bucle?

```js
for (const tarjeta of tarjetas) {
  tarjeta.style.width = tarjeta.parentElement.offsetWidth + 'px';
}
```

- A) `for...of` es más lento que `forEach`
- B) Asignar `style` hace que el ancho se pierda al recargar la página
- C) Cada iteración lee `offsetWidth` después de haber escrito `style`, lo que fuerza recálculos de maqueta
- D) Falta `await` dentro del bucle

**46.** Quieres imprimir una foto fija de un objeto que tu código va a mutar después. ¿Qué haces?

- A) `console.log(structuredClone(objeto))` antes de mutarlo
- B) `console.log(objeto)` y confías en que la consola guarda el estado de ese momento
- C) `console.table(objeto)`
- D) `console.time(objeto)`

**47.** Quieres ver el valor de una variable en un punto del código sin detener la ejecución. ¿Qué herramienta usas?

- A) `debugger;`
- B) Un punto de registro (logpoint)
- C) Un punto de ruptura condicional
- D) `console.assert`

**48.** ¿Qué imprime este código?

```js
const tareas = [];
console.assert(tareas.length > 0, 'lista vacía');
```

- A) Nada, porque `console.assert` solo imprime si la condición es verdadera
- B) `true`
- C) Una lista vacía de tareas
- D) Un mensaje de aserción fallida con el texto «lista vacía»

**49.** Un listener de `input` recorre 10 000 filas en cada pulsación de tecla. ¿Qué síntoma y qué métrica aparecen?

```js
campo.addEventListener('input', () => {
  for (const fila of filas) actualizarFila(fila);   // 10 000 filas
});
```

- A) CLS alto, por desplazamiento de filas
- B) LCP alto, por la carga de la imagen principal
- C) INP alto, por una tarea larga en cada `input`
- D) TTFB alto, por la respuesta del servidor

**50.** Un evento no responde. Según el procedimiento de la unidad, ¿cuál es el primer paso?

- A) Comprobar en el inspector que el listener está registrado
- B) Reescribir el código con jQuery
- C) Aumentar el tiempo de espera de la red
- D) Borrar la caché del navegador

---

## Claves y explicaciones

**1. C.** `typeof null` devuelve `"object"`, un error histórico del lenguaje: `null` no es un objeto. La A confunde el resultado con un texto que nombra el valor; la B confunde `null` con `undefined`.

**2. A.** La multiplicación convierte ambas cadenas en 10 y luego `+ '1'` concatena: `"101"`. La B ignora la multiplicación y concatena `'5'` con `'1'`; la C convierte el `'1'` a número antes de sumar.

**3. D.** `+'12px'` no puede convertir el texto completo a número, así que devuelve `NaN`. La A confunde con `parseInt`, que sí extrae el 12; la C supone que lo no numérico vale 0, como ocurre con la cadena vacía.

**4. B.** `NaN` es uno de los ocho valores falsy. La A confunde la cadena `"0"` con el número 0 (cualquier cadena no vacía es truthy); la C confunde un objeto vacío con un falsy.

**5. A.** En la comparación laxa, `[]` pasa a `''` y luego a 0, y `false` pasa a 0: son iguales. La B confunde que `[]` sea truthy en un `if` con la comparación `==`; la C inventa un error de tipos que no existe.

**6. C.** `var a` se eleva con valor `undefined`, pero `let b` está en zona muerta y `typeof b` también lanza `ReferenceError`. La B supone que `let` se eleva con `undefined` como `var`; la D confunde un error de ejecución con un error de sintaxis en la carga.

**7. B.** La función interna conserva el ámbito donde se creó, y solo las funciones que lo referencian pueden leer la variable. La A confunde un closure con una copia del valor; la D confunde ocultación con una propiedad pública.

**8. D.** Sin comparador, `sort` ordena cadenas: `"1" < "10" < "9"`, así que el resultado es `[1, 10, 9]`. La A aplica un orden numérico que no se pidió; la C ordena mal incluso como texto; la B supone que `sort` no cambia el orden.

**9. A.** `querySelector` devuelve `null` si no encuentra nada, y acceder después a una propiedad de `null` lanza `TypeError`. La C confunde con `querySelectorAll`, que sí devuelve una lista vacía; la D supone que la búsqueda sin resultado es un error.

**10. C.** `textContent` no interpreta marcado, así que no hay inyección. La A es frágil, porque escapar a mano se olvida, y `innerHTML` sigue interpretando; la B y la D también interpretan HTML.

**11. D.** La colección es viva: al borrar `a`, `b` pasa al índice 0 y el bucle avanza al índice 1, que ahora es `c`; se borra `c` y queda `b`. La A ignora que la colección cambia; la B supone que solo se borra un elemento; la C supone que la colección no cambia.

**12. B.** El atributo guarda el valor inicial del HTML, mientras que la propiedad `value` refleja lo que ve el usuario. La A confunde atributo con propiedad; la C supone que el atributo ha desaparecido.

**13. C.** `classList` mantiene el estado en clases que el CSS (hojas de estilo en cascada) gestiona. La A pone un estilo en línea que gana a cualquier hoja y crea batallas de especificidad; la D usa un `id`, que identifica un solo elemento y no sirve como estado reutilizable.

**14. A.** Se ejecuta primero la fase de captura de `#caja`, después el objetivo (el botón) y por último el burbujeo. La B invierte la captura y el objetivo; la C pone el burbujeo antes que el objetivo; la D ignora el listener de captura.

**15. D.** `currentTarget` es el nodo donde está registrado el listener, el `<ul>`. La A confunde `currentTarget` con `target`, que sí es el `span`; la B toma el botón, que es el elemento de la acción pero no tiene el listener; la C confunde con el nodo raíz.

**16. B.** El `span` no tiene `data-accion`, así que la condición falla. La A supone un burbujeo duplicado; la C supone que `dataset` no existe en un `span`, cuando existe en todos los elementos HTML; la D supone que el clic no burbujea, cuando sí lo hace.

**17. C.** `focusin` burbujea y llega al contenedor. La A no sirve, porque `focus` no burbujea y el listener en el `form` no lo recibe; la B es el evento de salida del campo; la D es un evento de ratón, no de foco.

**18. A.** `abort()` retira todos los listeners registrados con esa señal. La B confunde con la opción `once`, que no tiene relación; la C supone que la señal solo afecta a `fetch`, cuando también retira listeners; la D confunde con la opción `passive`.

**19. B.** El navegador ignora `preventDefault` en un listener pasivo y avisa en la consola. La A describe lo que pasaría sin `passive`, y por eso la opción existe; la C inventa un error que no ocurre; la D supone que `passive` detiene la propagación.

**20. D.** Primero se ejecuta lo síncrono (A y D), después la microtarea de la promesa (C) y al final el temporizador (B). La A supone que el orden es el de escritura; la B coloca la microtarea en el momento de registrarla; la C adelanta el temporizador por tener cero milisegundos.

**21. A.** `Promise.all` no cancela las demás promesas: siguen su curso, pero su resultado se descarta. La B confunde con `AbortSignal`, que cancela solo si se le pasa; la C inventa un reintento; la D describe el comportamiento de `allSettled`.

**22. C.** Una función `async` siempre devuelve una promesa, así que sin `await` el valor es una promesa cumplida. La A olvida la envoltura de `async`; la B supone que la función no devuelve nada; la D inventa un error de tipos.

**23. B.** `allSettled` espera a todas y devuelve el estado de cada una, así que cada panel puede mostrar su propio error. La A rechaza en cuanto falla una y oculta las demás; la C devuelve la primera que termina, sea éxito o error; la D devuelve la primera que se cumple.

**24. D.** El límite de `AbortSignal.timeout` rechaza con `TimeoutError`. La A confunde con la cancelación manual de `controlador.abort()`; la B confunde con un fallo de red; la C inventa un error de rango que no aparece aquí.

**25. C.** Un `return` de una promesa dentro de `try`, sin `await`, no pasa por el `catch`, así que el error llega al llamador. La A supone que el `catch` se ejecuta; la B supone que el rechazo se convierte en `undefined`; la D confunde el mensaje del error con un valor devuelto.

**26. A.** `fetch` solo rechaza cuando no obtiene respuesta; el 404 es un `Response` con `ok` en `false`. La B confunde con un fallo de red; la C inventa un `HttpError` nativo, cuando es una clase propia de la unidad; la D supone que no hay respuesta.

**27. D.** Sin cuerpo, `json()` lanza `SyntaxError`. La A supone que un cuerpo vacío es un objeto; la B supone que el resultado es `null` sin error; la C supone que la lectura vacía devuelve `undefined` sin error, cuando `json()` sí lanza.

**28. B.** `PUT` no es un método simple y `Authorization` no es una cabecera segura, así que el navegador lanza un preflight. La A, la C y la D son peticiones simples: no provocan preflight.

**29. A.** El mensaje señala la cabecera que falta en la respuesta del servidor. La B confunde: `Origin` la envía el navegador; la C produce «Failed to fetch» sin mención a CORS; la D es un bloqueo de contenido mixto, con otro mensaje.

**30. C.** Con credenciales, el origen debe ser exacto y el servidor debe declarar `Allow-Credentials`. La A y la B usan `*`, que no se admite con credenciales, aunque la B añada `Allow-Credentials`; la D supone que la página puede desactivar CORS, cuando lo decide el servidor.

**31. B.** El preflight `OPTIONS` del servidor debe permitir la cabecera pedida. La A rompe la autenticación en lugar de arreglar CORS; la C supone que las cabeceras CORS se declaran en el HTML; la D no evita el preflight, porque `GET` con `Authorization` también lo provoca.

**32. D.** Una cookie `HttpOnly` no la lee JavaScript, y `Secure` y `SameSite` limitan dónde viaja. La A, la B y la C guardan datos legibles por cualquier script del origen.

**33. A.** `getItem` devuelve siempre una cadena, así que el `42` se guarda como `"42"`. La B confunde el tipo original con el que se devuelve; la C supone un objeto; la D supone que la clave no existe.

**34. C.** Al esperar el `fetch`, la transacción no tiene peticiones pendientes, se cierra y `put` falla. La A y la B describen otros errores de IndexedDB; la D supone que `await` está prohibido, cuando lo que importa es que la transacción siga activa.

**35. B.** `persist` pide protección frente al borrado automático por falta de espacio, y el navegador puede denegarla, así que el código debe seguir funcionando sin ella. La A confunde la petición con el cupo, que no cambia; la C inventa una copia a servidor; la D inventa un cifrado.

**36. D.** La memoria desaparece al recargar, lo que limita la duración de un token de corta vida. La A y la C guardan el token de forma persistente y legible por scripts; la B no tiene `HttpOnly`, así que JavaScript lo lee.

**37. C.** `alt=""` indica al lector de pantalla que omita la imagen. La A hace leer un nombre de fichero sin sentido; la B deja que el lector use la ruta o el nombre; la D anuncia una información que la imagen no tiene.

**38. A.** `captions` incluye efectos sonoros e identificación de quien habla. La B supone que el usuario oye el audio; la C es audiodescripción, no subtítulos; la D no muestra texto.

**39. D.** El navegador toma la primera `source` que entiende, en orden. La A confunde con la última; la B supone que el `img` siempre se usa; la C supone una descarga múltiple que el navegador no hace.

**40. B.** `transition: none` elimina la animación, y el cambio de `transform` ocurre al instante. La A inventa una ralentización; la C inventa una inversión; la D confunde la transición con la interactividad, que sigue activa.

**41. C.** `disconnectedCallback` es el momento de abortar el controlador. La A supone que el `constructor` se repite al reconectar y que sirve para liberar, cuando no se ejecuta al salir; la B usa un callback de atributos, que no es de ciclo de vida; la D es un parche que no garantiza el momento.

**42. A.** `slot` es el punto de inserción del contenido hijo que escribe el usuario del componente. La B confunde el Shadow DOM con un documento; la C confunde con `observedAttributes`; la D confunde `slot` con `template`.

**43. D.** Lo marcan porque el umbral de tarea larga es 50 ms: una tarea más larga bloquea el hilo principal y retrasa la respuesta a la persona. La A es el presupuesto de un fotograma a 60 Hz, no el umbral; la B es un umbral de percepción de respuesta, no el de tarea larga; la C es demasiado para una tarea considerada larga.

**44. B.** Conviene medir INP, porque mide la latencia de las interacciones, que es justo lo que se queja. La A mide cuándo aparece el contenido principal; la C mide desplazamientos inesperados; la D es una métrica de servidor y no es un Core Web Vital.

**45. C.** Leer `offsetWidth` tras escribir `style` en cada iteración obliga al navegador a recalcular la maqueta varias veces. La A carece de importancia aquí; la B supone una pérdida de estilos que no ocurre; la D supone promesas en el bucle, que no hay.

**46. A.** `structuredClone` copia el estado en el momento de la llamada. La B confía en la consola, que muestra objetos vivos; la C muestra una tabla igualmente viva; la D mide tiempo y no imprime el valor.

**47. B.** Un punto de registro imprime sin detener la ejecución. La A detiene la ejecución; la C también la detiene, solo cuando se cumple la condición; la D imprime solo si la condición es falsa.

**48. D.** La condición es falsa porque la lista está vacía, así que se imprime un mensaje de aserción fallida. La A invierte la lógica de `console.assert`; la B y la C no corresponden a lo que imprime el código.

**49. C.** Cada `input` ejecuta 10 000 actualizaciones en el hilo principal y retrasa la respuesta: INP alto. La A mide desplazamientos visuales, que no se causan aquí; la B depende de la carga inicial; la D es un tiempo del servidor, que no interviene en la interacción local.

**50. A.** El primer paso es confirmar en el inspector que el listener se registró. La B reescribe sin diagnosticar, y la unidad no usa jQuery; la C no tiene relación, porque el clic es local; la D no afecta a los listeners.

---

## Cómo puntuarte

Cuenta una respuesta correcta como un acierto. No hay puntuación negativa.

| Tramo | Aciertos | Porcentaje | Qué indica y qué repasar |
| --- | --- | --- | --- |
| Alto | 45 o más | 90 % o más | Dominas el material. Pasa a los casos y al laboratorio. |
| Medio | 38 a 44 | 76 % a 88 % | Base sólida con huecos. Repasa los bloques con más fallos en el resumen técnico, parte 1 o parte 2, según corresponda. |
| Bajo | Menos de 38 | Menos del 76 % | Vuelve a los técnicos por bloques y repite la prueba antes de seguir con los casos. |

[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
