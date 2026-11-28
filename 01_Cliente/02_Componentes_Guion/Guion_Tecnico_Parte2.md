---
title: "Componentes y multimedia · Resumen técnico, parte 2"
description: "Promesas y async/await, fetch con estados de carga, CORS con cabeceras reales y el error literal del navegador, almacenamiento por niveles, multimedia accesible y componentes web."
section: cliente
unit: guion
unit_n: 2
kind: tecnico
order: 40
parte: 2
revision: 2026-11
estado: borrador
ejecutado: parcial
entorno: "Node 26.13 y Chrome 156 (navegador integrado), noviembre de 2026"
tags:
  - fetch
  - cors
  - asincronia
  - multimedia
---

# Componentes y multimedia · Resumen técnico, parte 2

> **Cómo usar este documento.** Se consulta por bloques: primero el modelo, después la sintaxis que necesites y al final la **Decisión**, la regla que conviene llevarse si solo se recuerda una cosa.

> **Estado de ejecución.** Parcial. El 28 de noviembre de 2026 se ejecutaron la asincronía y `fetch` en Node 26.13, y CORS (intercambio de recursos entre orígenes), almacenamiento, IndexedDB, plantillas y componentes web en el navegador integrado (Chrome 156), con el servidor mínimo de la sección 3.4 y una página en otro origen. Los mensajes de CORS y de error que aparecen son los reales. No se ejecutaron: el vídeo y el audio con subtítulos, el SVG (gráficos vectoriales escalables), la animación con `requestAnimationFrame`, las herramientas de depuración del navegador y el cálculo de Core Web Vitals. Los detalles de versión llevan `[comprobar]`.

> **Alcance.** Asincronía, `fetch`, CORS, almacenamiento, multimedia, componentes, depuración y documentación. El lenguaje, el DOM (modelo de objetos del documento), los eventos y los formularios están en la parte 1 y aquí se usan sin repetirlos.

---

## Mapa del documento

1. [Asincronía](#1-asincronía) (bucle de eventos, promesas, async/await, errores, combinadores, tiempo de espera)
2. [fetch](#2-fetch) (petición, respuesta, estados, cabeceras, JSON, errores que no lanzan)
3. [CORS y mismo origen](#3-cors-y-mismo-origen) (síntoma, preflight, cabeceras reales, servidor)
4. [Almacenamiento](#4-almacenamiento) (cookies, `localStorage`, `sessionStorage`, IndexedDB, cuotas)
5. [Multimedia accesible](#5-multimedia-accesible) (formatos, imagen, vídeo, audio, SVG, canvas, animación)
6. [Componentes reutilizables](#6-componentes-reutilizables) (plantillas, componentes web, cuándo usar un marco)
7. [Depuración](#7-depuración) (consola, puntos de ruptura, red, rendimiento, accesibilidad)
8. [Documentación del código](#8-documentación-del-código)
9. [Errores frecuentes y diagnóstico](#9-errores-frecuentes-y-diagnóstico)
10. [Perspectiva profesional](#10-perspectiva-profesional)
11. [Para profundizar](#11-para-profundizar)

---

## 1. Asincronía

### 1.1. El bucle de eventos

El hilo principal ejecuta el JavaScript de la página y, a la vez, pinta y atiende clics. Cada tarea corre hasta terminar. Por eso la asincronía es la única forma de esperar a la red sin congelar la página.

El bucle consulta dos colas: las **macrotareas** (temporizadores, eventos de usuario) y las **microtareas** (reanudación de promesas, `queueMicrotask`). Tras cada tarea se vacía por completo la cola de microtareas.

```js
console.log('1 síncrono');
setTimeout(() => console.log('4 macrotarea'), 0);
Promise.resolve().then(() => console.log('3 microtarea'));
queueMicrotask(() => console.log('3b microtarea'));
console.log('2 síncrono');
// Salida esperada: 1, 2, 3 microtarea, 3b microtarea, 4 macrotarea
```

`setTimeout(fn, 0)` significa «cuando el hilo esté libre», no «ahora».

**Decisión.** Trata el hilo principal como recurso compartido. Un cálculo de más de unos milisegundos se trocea con `await` entre trozos o se mueve a un Web Worker.

### 1.2. Promesas

Una promesa es un valor que llegará más tarde. Está **pendiente**, **cumplida** (`fulfilled`) o **rechazada** (`rejected`), y cambia una sola vez.

```js
function esperar(ms, valor) {
  return new Promise((resolver) => setTimeout(() => resolver(valor), ms));
}

esperar(500, 'listo')
  .then((v) => v.toUpperCase())        // cada then devuelve una promesa nueva
  .then((v) => console.log(v))         // "LISTO" a los 500 ms
  .catch((error) => console.log('falló:', error))
  .finally(() => console.log('fin'));  // no recibe valor: sirve para limpiar
```

- Lo que devuelves en `then` pasa a la promesa siguiente. Si devuelves otra promesa, se espera.
- `new Promise` sirve para envolver APIs de callbacks. Si la API (interfaz de programación de aplicaciones) ya devuelve promesa, no la envuelvas.
- Un `then` sin `catch` al final deja los errores sin tratar.

**Decisión.** Promesas para resultados que llegan una vez. Si el resultado puede no llegar nunca, dale una salida de cancelación (1.5).

### 1.3. async y await

`async` hace que la función devuelva siempre una promesa. `await` pausa la función, no el hilo; si la promesa se rechaza, lanza el error en ese punto.

```js
async function cargarResumen(id) {
  const datos = await obtener(`/api/proyectos/${id}`);         // pausa aquí
  const tareas = await obtener(`/api/proyectos/${id}/tareas`);
  return { ...datos, pendientes: tareas.filter((t) => !t.hecha).length };
}
```

`obtener` es un ayudante que devuelve el JSON de una URL (2.3). Estas dos esperas son secuenciales; si no dependen una de otra, van en paralelo (1.4).

```js
async function total() { return 5; }
console.log(total());          // Chromium: Promise {<fulfilled>: 5}; Node: Promise { 5 }. Falta await
console.log(await total());    // 5
```

Un error dentro de una función `async` llega como rechazo y se captura con `try/catch`:

```js
async function guardar(datos) {
  try {
    await enviar(datos);
  } catch (error) {
    if (error.name === 'TypeError') mostrarSinConexion();   // red o CORS (3.3)
    else throw error;                                       // lo imprevisto sube
  }
}
```

Dentro de `try`, `return promesa` no pasa por el `catch`: escribe `return await promesa`. Un rechazo sin capturar aparece como `Uncaught (in promise)`; en Node termina el proceso por defecto.

**Decisión.** Captura solo lo que sabes tratar, distinguiéndolo por `error.name`. Un `catch` vacío es la forma más cara de esconder un fallo.

### 1.4. Combinar promesas

| Método | Se cumple cuando | Se rechaza cuando | Resultado |
| --- | --- | --- | --- |
| `Promise.all` | Todas se cumplen | La primera se rechaza | Array de valores, en orden |
| `Promise.allSettled` | Todas han terminado | Nunca | `{status, value}` o `{status, reason}` por cada una |
| `Promise.race` | La primera termina | La primera termina con error | Su valor o su error |
| `Promise.any` | La primera se cumple | Todas se rechazan | `AggregateError` |

```js
const [usuario, pedidos] = await Promise.all([
  obtener('/api/usuario'),
  obtener('/api/pedidos'),
]);   // si una falla, el conjunto falla con ese error

const resultados = await Promise.allSettled([
  Promise.resolve('ok'),
  Promise.reject(new Error('caído')),
]);
// [{status: 'fulfilled', value: 'ok'}, {status: 'rejected', reason: Error: caído}]
```

`Promise.all` rechaza en cuanto falla una, pero **las demás siguen ejecutándose**. Para cancelarlas, pásales una señal de `AbortController`.

**Decisión.** Operaciones que forman un todo: `Promise.all`. Paneles que pueden fallar por separado: `allSettled`, con el error en cada panel.

### 1.5. Tiempo de espera y cancelación

`AbortSignal.timeout(ms)` devuelve una señal que se aborta sola; `AbortController` la aborta a tu voluntad. Ambas se pasan a `fetch`.

```js
async function obtenerConLimite(url) {
  try {
    const respuesta = await fetch(url, { signal: AbortSignal.timeout(5000) });
    return await respuesta.json();     // dentro del try: también captura el fallo de lectura
  } catch (error) {
    if (error.name === 'TimeoutError') return { error: 'tardó más de 5 s' };
    if (error.name === 'AbortError') return null;   // cancelado a propósito
    throw error;
  }
}
```

| `error.name` | Origen habitual |
| --- | --- |
| `TimeoutError` | `AbortSignal.timeout` venció |
| `AbortError` | `controlador.abort()` |
| `TypeError` | Red caída o bloqueo CORS en `fetch` |
| `SyntaxError` | `json()` ante un cuerpo que no es JSON |
| `HttpError` (propio) | Tu ayudante ante un estado de error (2.3) |

**Decisión.** Todo `fetch` ligado a una acción del usuario lleva límite y permite cancelar. Distingue errores por `error.name`, nunca por `error.message`, que cambia entre navegadores.

---

## 2. fetch

### 2.1. Petición y respuesta

`fetch(url, opciones)` se cumple con un `Response` en cuanto llegan las cabeceras. El cuerpo se lee después, de forma asíncrona.

```js
const respuesta = await fetch('https://jsonplaceholder.typicode.com/todos/1');
console.log(respuesta.ok, respuesta.status, respuesta.statusText); // true 200 "OK"
console.log(respuesta.headers.get('content-type'));                // application/json; charset=utf-8 [comprobar]
const tarea = await respuesta.json();
console.log(tarea.title, tarea.completed);
```

| Propiedad | Contenido |
| --- | --- |
| `ok` | `true` si `status` está entre 200 y 299 |
| `status`, `statusText` | Código y texto de la respuesta |
| `headers` | Cabeceras legibles (2.4) |
| `url`, `redirected` | URL final y si hubo redirecciones |
| `bodyUsed` | Si el cuerpo ya se leyó |

`json()`, `text()`, `blob()` y `arrayBuffer()` consumen el cuerpo: una segunda lectura lanza `TypeError`.

| Opción | Uso |
| --- | --- |
| `method` | `GET` por defecto; `POST`, `PUT`, `PATCH`, `DELETE` |
| `headers` | Objeto plano o `Headers` |
| `body` | Cadena, `FormData`, `Blob`. Un objeto sin serializar llega como `"[object Object]"` |
| `signal` | Límite o cancelación (1.5) |
| `credentials` | `same-origin` por defecto; `include` envía cookies entre orígenes (3.4) |
| `mode` | `cors` entre orígenes; `no-cors` da una respuesta opaca, ilegible |

```js
await fetch('/api/tareas', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify({ titulo: 'Revisar CORS' }),
});
```

**Decisión.** Decide método, cabeceras, cuerpo y límite antes de llamar. Serializa con `JSON.stringify` y declara `Content-Type` al enviar JSON.

### 2.2. Estados de carga

Hay cuatro situaciones que la interfaz debe mostrar: **sin iniciar**, **cargando**, **listo** (con datos o vacío) y **error**. Si solo se contempla «listo», la pantalla queda en blanco en los demás casos.

```js
const estado = { fase: 'inactivo', datos: null, error: null };

async function cargarTareas(region, signal) {
  estado.fase = 'cargando';
  region.textContent = 'Cargando tareas…';
  region.setAttribute('aria-busy', 'true');
  try {
    estado.datos = await pedirJSON('/api/tareas', { signal });   // ayudante de 2.3
    estado.fase = 'listo';
  } catch (error) {
    if (error.name === 'AbortError') return;   // el usuario salió: no es un error
    estado.error = error;
    estado.fase = 'error';
  } finally {
    region.setAttribute('aria-busy', 'false');
  }
}
```

La región de estado debe existir desde el principio con `role="status"` (parte 1, 5.4); si se crea al mostrar el texto, el lector no lo anuncia.

Condición de carrera: el usuario escribe rápido y una respuesta antigua llega después que la nueva. Se evita cancelando la anterior:

```js
let controladorActual = null;
function buscar(texto) {
  controladorActual?.abort();
  controladorActual = new AbortController();
  return pedirJSON(`/api/buscar?q=${encodeURIComponent(texto)}`, {
    signal: controladorActual.signal,
  });
}
```

**Decisión.** Cuatro estados explícitos, mensajes en una región viva y una sola petición vigente por acción.

### 2.3. Errores que fetch no lanza

`fetch` **solo rechaza cuando no obtiene respuesta**. Un 404, un 500 o un 401 se cumplen con un `Response` cuyo `ok` vale `false`.

| Situación | ¿Lanza? | Qué ves |
| --- | --- | --- |
| 200 con JSON | No | `ok` es `true` |
| 404, 500, 401, 403 | No | `ok` es `false`; `status` dice cuál |
| Sin red, DNS (sistema de nombres de dominio) o servidor caído | Sí: `TypeError` | Chromium: `TypeError: Failed to fetch`. Node: `TypeError: fetch failed` |
| Bloqueo de CORS | Sí: `TypeError` | El mismo mensaje; el detalle está en la consola (3.3) |
| `signal` abortada | Sí: `AbortError` o `TimeoutError` | Se distingue por `name` |
| `json()` ante un cuerpo que no es JSON | Sí: `SyntaxError` | Error de lectura, no de red |

```js
class HttpError extends Error {
  constructor(respuesta) {
    super(`HTTP ${respuesta.status} ${respuesta.statusText} en ${respuesta.url}`);
    this.name = 'HttpError';
    this.status = respuesta.status;
  }
}

export async function pedirJSON(url, opciones = {}) {
  const respuesta = await fetch(url, {
    ...opciones,
    // Si headers es un objeto Headers, esta fusión no lo recoge: usa set() en ese caso.
    headers: { Accept: 'application/json', ...opciones.headers },
  });
  if (!respuesta.ok) throw new HttpError(respuesta);
  return respuesta.json();
}
```

La interfaz decide por `status`: 401 lleva a iniciar sesión, 404 muestra «no encontrado».

**Decisión.** Un único punto convierte `!ok` en error con tipo propio. Sin esa comprobación, un 404 llega como lista vacía y nadie avisa.

### 2.4. Cabeceras

`Headers` no distingue mayúsculas. Dos reglas sorprenden:

- **Cabeceras de respuesta entre orígenes.** Solo son legibles por defecto `Cache-Control`, `Content-Language`, `Content-Length`, `Content-Type`, `Expires`, `Last-Modified` y `Pragma`. Las demás requieren `Access-Control-Expose-Headers`.
- **`Set-Cookie` no es legible desde JavaScript en el navegador**, ni siquiera en el mismo origen. Node, que no es un navegador, sí la devuelve en `headers.get('set-cookie')`.

| Cabecera de petición | Efecto |
| --- | --- |
| `Accept` | Segura: no provoca preflight |
| `Content-Type: application/json` | No es segura: entre orígenes, preflight (3.2) |
| `Authorization` | No es segura: entre orígenes, preflight |
| `Cookie` | Prohibida en `fetch`: la gestiona el navegador con `credentials` |

**Decisión.** Declara `Accept` y `Content-Type`. Cada cabecera propia entre orígenes tiene coste de preflight: cuéntalas.

### 2.5. JSON y cuerpos

```js
console.log(JSON.parse('{"id": 9007199254740993}').id);   // 9007199254740992: pierde precisión
console.log(JSON.stringify({ f: () => 1, u: undefined, n: null })); // {"n":null}

const borrado = await fetch('/api/tareas/7', { method: 'DELETE' });  // 204, sin cuerpo
// await borrado.json();   // SyntaxError: no hay nada que parsear
```

Un 204 o un cuerpo vacío no deben pasar por `json()`. Si el cuerpo puede estar vacío, lee `text()` y parsea tú. Otro caso: el servidor devuelve una página HTML (lenguaje de marcado de hipertexto) de login con estado 200, y `json()` falla con `SyntaxError`. Revisa `content-type` antes de parsear.

**Decisión.** Los identificadores grandes viajan como cadenas. Lee `text()` cuando el cuerpo puede estar vacío.

---

## 3. CORS y mismo origen

### 3.1. La política del mismo origen

Un script solo puede **leer** respuestas de su propio origen. Pedir a otro origen no está prohibido: el navegador envía la petición y oculta la respuesta si el servidor no declara permiso. La política protege al **usuario** de que un sitio lea datos de otro, no al servidor de recibir peticiones. CORS es la excepción controlada: el servidor declara qué orígenes pueden leer.

| Página | Recurso | ¿Interviene CORS? |
| --- | --- | --- |
| `https://ventas.ejemplo.es` | `https://ventas.ejemplo.es/api/tareas` | No: mismo origen |
| `https://ventas.ejemplo.es` | `https://api.ejemplo.es/tareas` | Sí: distinto host |
| `http://127.0.0.1:8080` | `http://127.0.0.1:3000/tareas` | Sí: distinto puerto |
| `https://ventas.ejemplo.es` | Imagen de `cdn.ejemplo.es` en `<img>` | No para mostrarla; sí para leer sus píxeles en `canvas` |

**Decisión.** Antes de depurar, comprueba si la petición es de otro origen. Si lo es, el arreglo está en la respuesta del servidor.

### 3.2. Petición simple y preflight

Una petición es **simple** si usa `GET`, `HEAD` o `POST` con cabeceras seguras (`Accept`, `Accept-Language`, `Content-Language`) y, como mucho, un `Content-Type` de `text/plain`, `multipart/form-data` o `application/x-www-form-urlencoded`. Cualquier otra (un `PUT`, un `DELETE`, una cabecera `Authorization` o un `Content-Type: application/json`) provoca antes un **preflight** `OPTIONS`:

```http
OPTIONS /api/facturas/7 HTTP/1.1
Host: api.ejemplo.es
Origin: https://ventas.ejemplo.es
Access-Control-Request-Method: PUT
Access-Control-Request-Headers: authorization, content-type
```

```http
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://ventas.ejemplo.es
Access-Control-Allow-Methods: GET, PUT, DELETE
Access-Control-Allow-Headers: authorization, content-type
Access-Control-Max-Age: 600
Vary: Origin
```

Después viaja la petición real, cuya respuesta también debe llevar `Access-Control-Allow-Origin`:

```http
PUT /api/facturas/7 HTTP/1.1
Origin: https://ventas.ejemplo.es
Authorization: Bearer <token>
Content-Type: application/json
```

Tres condiciones del preflight: la respuesta a `OPTIONS` debe ser 2xx (un 401 de la autenticación, si llega antes que CORS, lo rompe); cada cabecera pedida debe estar en `Access-Control-Allow-Headers`; y el método, en `Access-Control-Allow-Methods` si no es simple. `Access-Control-Max-Age` indica cuánto recuerda el navegador el preflight; el máximo efectivo lo fija cada navegador `[comprobar]`.

**Decisión.** Toda petición con `Authorization` o JSON entre orígenes tendrá preflight. Cuéntalo en la latencia y responde `OPTIONS` antes que cualquier comprobación de sesión.

### 3.3. Cabeceras reales y el error literal del navegador

Caso: la página `https://ventas.ejemplo.es` pide `GET https://api.ejemplo.es/tareas`. La API responde bien, pero sin cabeceras CORS:

```http
HTTP/1.1 200 OK
Content-Type: application/json
```

En la consola de Chrome 156 aparece este mensaje (comprobado con el servidor de la sección 3.4 y una página en `http://localhost:8080`):

```text
Access to fetch at 'https://api.ejemplo.es/tareas' from origin 'https://ventas.ejemplo.es' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

En el código, la promesa se rechaza con `TypeError: Failed to fetch`, que no dice nada de CORS. Si el fallo está en el preflight, el mensaje cambia:

```text
Access to fetch at 'https://api.ejemplo.es/api/facturas/7' from origin 'https://ventas.ejemplo.es' has been blocked by CORS policy: Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

Si `Authorization` no está en `Access-Control-Allow-Headers` (comprobado con una cabecera propia, `x-mio`, que da el mismo texto con su nombre):

```text
Request header field authorization is not allowed by Access-Control-Allow-Headers in preflight response.
```

Si el método no está en `Access-Control-Allow-Methods` (comprobado con `DELETE`):

```text
Method DELETE is not allowed by Access-Control-Allow-Methods in preflight response.
```

Si la respuesta usa `*` con credenciales (comprobado):

```text
The value of the 'Access-Control-Allow-Origin' header in the response must not be the wildcard '*' when the request's credentials mode is 'include'.
```

`curl` no aplica CORS. Si `curl` recibe `Access-Control-Allow-Origin` y el navegador no, la diferencia está en el preflight, en una redirección o en una caché. Si `curl` tampoco la recibe, el fallo es del servidor.

**Decisión.** Lee el mensaje de consola antes que nada: nombra la cabecera que falta. No confundas el `TypeError` genérico con un fallo de red.

### 3.4. Qué se configura en el servidor

1. **Origen exacto** en `Access-Control-Allow-Origin`. Con credenciales, `*` no vale.
2. **Lista blanca.** Si devuelves el origen recibido, compruébalo antes. Reflejar cualquier origen abre la API a cualquier sitio.
3. **`Vary: Origin`** cuando la cabecera cambia por origen, para que una caché no sirva a otro origen la respuesta equivocada.
4. **OPTIONS primero**: el preflight se responde antes que la autenticación.
5. **Credenciales**: `Access-Control-Allow-Credentials: true`, origen exacto y `credentials: 'include'` en el cliente.

Servidor mínimo para el laboratorio (ejecutado: con él se obtuvieron los mensajes anteriores):

```js
// servidor-minimo.mjs · Node 26 · ejecutado: si
import { createServer } from 'node:http';

const ORIGENES = new Set(['http://127.0.0.1:8080']);   // lista blanca exacta

createServer((req, res) => {
  const origen = req.headers.origin;
  if (origen && ORIGENES.has(origen)) res.setHeader('Access-Control-Allow-Origin', origen);
  res.setHeader('Vary', 'Origin');

  if (req.method === 'OPTIONS') {                       // antes que la autenticación
    res.writeHead(204, {
      'Access-Control-Allow-Methods': 'GET, PUT',
      'Access-Control-Allow-Headers': 'authorization, content-type',
      'Access-Control-Max-Age': '600',
    });
    return res.end();
  }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ metodo: req.method, ruta: req.url }));
}).listen(3000);
```

Para el laboratorio: sirve la página en `http://127.0.0.1:8080` y pide a `http://127.0.0.1:3000`. Observa el error, quita el origen de `ORIGENES`, repite y compara. Añade `Authorization` y observa el preflight en la pestaña Red.

Alternativa sin CORS: un proxy que sirve la página y la API bajo el mismo host. El servidor de desarrollo del empaquetador suele ofrecer ese proxy `[comprobar]`.

**Decisión.** Mismo origen con proxy cuando puedas; si la API es de otro dominio, CORS con lista blanca exacta. Nunca `*` ni desactivar la seguridad del navegador: CORS no autentica, y la API sigue validando la sesión.

---

## 4. Almacenamiento

### 4.1. Dónde se guarda y quién lo lee

| Almacén | Capacidad orientativa | Acceso | Duración | ¿Lo recibe el servidor? |
| --- | --- | --- | --- | --- |
| Cookie | Del orden de 4 KB `[comprobar]` | `document.cookie`, salvo `HttpOnly` | Sesión, `Expires` o `Max-Age` | Sí, en cada petición que cumple dominio y ruta |
| `localStorage` | Varía con el navegador: el clásico es 5 MB, y Chrome 156 aceptó muchas veces más | Síncrono, solo cadenas | Hasta borrarlo | No |
| `sessionStorage` | Parecida | Síncrono, solo cadenas | Hasta cerrar la pestaña | No |
| IndexedDB | Grande; depende del disco | Asíncrono, objetos clonados | Hasta borrarlo | No |
| Memoria | Lo que admita el hilo | Directo | Hasta recargar | No |

**Decisión.** Antes de guardar, decide quién debe leer el dato: el servidor, una cookie; el cliente y poco volumen, `localStorage`; volumen o estructura, IndexedDB; efímero, memoria.

### 4.2. Cookies

```js
document.cookie = 'tema=oscuro; Path=/; Max-Age=31536000; SameSite=Lax';
console.log(document.cookie);   // una sola cadena "nombre=valor; …" que hay que partir a mano
```

Las cookies de sesión las crea el servidor:

```http
Set-Cookie: sesion=7f3a9c; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600
```

| Atributo | Efecto | Cuándo |
| --- | --- | --- |
| `HttpOnly` | JavaScript no la lee | Siempre en sesiones |
| `Secure` | Solo viaja por HTTPS (HTTP sobre TLS, seguridad de la capa de transporte) | Siempre en producción |
| `SameSite=Lax` | No viaja en peticiones iniciadas desde otro sitio, salvo navegación de nivel superior con `GET` | Valor sensato. Sin atributo, Chromium la trata como `Lax` `[comprobar]` |
| `SameSite=Strict` | No viaja desde otro sitio | Aplicaciones internas |
| `SameSite=None` | Viaja entre sitios; exige `Secure` | Integraciones de terceros |
| `Path`, `Domain` | Ruta; extensión a subdominios | Restringe; evita `Domain` si no hace falta |
| Prefijo `__Host-` | Exige `Secure`, `Path=/` y sin `Domain` | Sesiones críticas |

`SameSite` se define por **sitio** (esquema y dominio registrable), no por origen.

**Decisión.** La sesión va en una cookie `HttpOnly; Secure; SameSite` creada por el servidor, nunca en `localStorage`.

### 4.3. localStorage y sessionStorage

```js
localStorage.setItem('densidad', 'compacta');
console.log(localStorage.getItem('densidad'));       // "compacta"
localStorage.setItem('ultimo', 42);
console.log(typeof localStorage.getItem('ultimo'));  // "string": todo es texto
sessionStorage.setItem('paso', '2');                 // solo esta pestaña

localStorage.setItem('prefs', JSON.stringify({ columnas: ['titulo', 'fecha'] }));
const leidas = JSON.parse(localStorage.getItem('prefs') ?? '{}');
```

El cupo es limitado y `setItem` lanza `QuotaExceededError` al superarlo. La cifra varía: en Chrome 156 (navegador integrado) cupieron más de 50 millones de caracteres, muy por encima de los 5 MB que suele citarse, y una sola cadena de 200 millones ya lanzó el error. Por eso el ejemplo llena hasta que falla en lugar de suponer un cupo:

```js
function guardarSeguro(clave, valor) {
  try {
    localStorage.setItem(clave, valor);
    return true;
  } catch (error) {
    if (error.name === 'QuotaExceededError') return false;   // lleno: decide tú
    throw error;
  }
}
let trozos = 0;
while (guardarSeguro(`relleno-${trozos}`, 'x'.repeat(1e6))) trozos++;
console.log(`lleno tras ${trozos} millones de caracteres`);   // el cupo cambia según el navegador
```

Otras pestañas del mismo origen reciben un evento `storage`; la que escribe, no. Dos advertencias: `localStorage` es síncrono, así que una escritura grande bloquea el hilo; y cualquier script del origen lo lee, de modo que un XSS (parte 1, 3.4) accede a todo lo que hay ahí.

**Decisión.** Preferencias pequeñas, serializadas y con cupo controlado. Nunca datos personales ni tokens de larga duración en `localStorage`.

### 4.4. IndexedDB

Base de datos transaccional con almacenes de objetos e índices. Su API es de eventos; envuelta en promesas es manejable.

```js
function abrirBase() {
  return new Promise((resolver, rechazar) => {
    const peticion = indexedDB.open('app', 1);            // nombre y versión del esquema
    peticion.onupgradeneeded = () => {                    // solo aquí se crean almacenes
      peticion.result.createObjectStore('borradores', { keyPath: 'id' });
    };
    peticion.onsuccess = () => resolver(peticion.result);
    peticion.onerror = () => rechazar(peticion.error);
  });
}

const db = await abrirBase();   // en un módulo, con await de nivel superior
const escritura = db.transaction('borradores', 'readwrite');
escritura.objectStore('borradores').put({ id: 'a1', texto: 'Hola' });
await new Promise((resolver, rechazar) => {
  escritura.oncomplete = () => resolver();                // escritura confirmada
  escritura.onerror = () => rechazar(escritura.error);
});
```

Una transacción se cierra cuando no quedan peticiones pendientes y el control vuelve al bucle de eventos. Si esperas un `fetch` dentro, la siguiente operación falla: `TransactionInactiveError` si ya tenías el almacén (`The transaction has finished`) e `InvalidStateError` si pides `objectStore` después de la espera (comprobado en Chrome 156). Obtén los datos de red **antes** de abrir la transacción.

```js
const { usage, quota } = await navigator.storage.estimate();   // cifras aproximadas
const persistente = await navigator.storage.persist();          // pide que no se borren con poco espacio
```

**Decisión.** IndexedDB para datos de aplicación grandes o estructurados. Una transacción por unidad de trabajo, sin `await` ajeno dentro. Pide `persist()` solo si perder los datos duele.

### 4.5. Qué guardar y dónde

| Dato | Dónde | Motivo |
| --- | --- | --- |
| Identificador de sesión | Cookie `HttpOnly; Secure; SameSite` | JavaScript no la lee |
| Token de corta vida | Memoria | Desaparece al recargar |
| Tema, densidad | `localStorage` | Pequeño y no sensible |
| Paso de un asistente | `sessionStorage` | Solo la pestaña |
| Borrador largo | IndexedDB | Tamaño y transacciones |
| Contraseña | En ningún sitio del cliente | No se almacena en el navegador |

El navegador puede borrar almacenamiento con poco espacio, salvo lo marcado como persistente. Ningún dato crítico vive solo en el cliente.

**Decisión.** El dato dicta el lugar: sensible, servidor; pequeño, `localStorage`; grande, IndexedDB; efímero, memoria. Lo crítico, también en el servidor.

---

## 5. Multimedia accesible

### 5.1. Formatos y tipos MIME

| Tipo | Formatos habituales | MIME (tipos de medios de Internet) | Nota |
| --- | --- | --- | --- |
| Imagen | AVIF (formato de imagen basado en AV1), WebP, PNG (gráficos de red portátiles), JPEG (grupo conjunto de expertos en fotografía), SVG | `image/avif`, `image/webp`, `image/png`, `image/jpeg`, `image/svg+xml` | AVIF y WebP con respaldo |
| Vídeo | MP4 (H.264, con AAC, codificación de audio avanzada), WebM (VP9, Opus) | `video/mp4`, `video/webm` | MP4 con H.264 es el respaldo más amplio |
| Audio | MP3, AAC, Ogg, WebM | `audio/mpeg`, `audio/mp4`, `audio/ogg`, `audio/webm` | Declara varias fuentes |
| Subtítulos | WebVTT | `text/vtt` | Fichero `.vtt` |

```js
const video = document.createElement('video');
console.log(video.canPlayType('video/webm; codecs="vp9, opus"'));  // "probably", "maybe" o ""
```

El patrón práctico no es comprobar, sino declarar varias fuentes en orden de preferencia: el navegador usa la primera que entiende.

**Decisión.** Al menos dos formatos de vídeo y audio, y un respaldo para cada imagen moderna.

### 5.2. Imagen: alt, picture, srcset y dimensiones

```html
<picture>
  <source type="image/avif"
          srcset="/img/mapa-640.avif 640w, /img/mapa-1280.avif 1280w"
          sizes="(min-width: 800px) 50vw, 100vw">
  <img src="/img/mapa-1280.jpg"
       alt="Mapa de la red de sucursales en la región norte"
       width="1280" height="800" loading="lazy" decoding="async">
</picture>
```

- `picture` elige la primera `source` que el navegador soporta. El `img` interior es obligatorio: es el respaldo y lleva el `alt`.
- `srcset` con `w` y `sizes` indica el ancho que ocupa la imagen, para descargar la variante justa.
- `width` y `height` reservan espacio. Sin ellos, el contenido salta al cargar (CLS, desplazamiento acumulado del diseño).
- `loading="lazy"` solo fuera de la pantalla inicial; en la imagen principal retrasa la carga.
- `alt` describe la función. Una imagen decorativa lleva `alt=""`; sin atributo, el lector puede leer el nombre del fichero.

**Decisión.** `alt` según la función, formatos modernos con respaldo, dimensiones explícitas y carga diferida solo fuera de pantalla.

### 5.3. Vídeo y audio con subtítulos y transcripción

```html
<video controls preload="metadata" poster="/img/portada-clase.jpg" width="640" height="360">
  <source src="/media/clase.webm" type="video/webm">
  <source src="/media/clase.mp4" type="video/mp4">
  <track kind="captions" src="/media/clase.es.vtt" srclang="es" label="Español" default>
  <p>Tu navegador no reproduce este vídeo.
     <a href="/media/clase.mp4">Descárgalo</a> o lee la
     <a href="/media/clase.transcripcion.html">transcripción</a>.</p>
</video>

<audio controls preload="none">
  <source src="/media/podcast-02.mp3" type="audio/mpeg">
  <source src="/media/podcast-02.ogg" type="audio/ogg">
</audio>
<p><a href="/media/podcast-02.transcripcion.html">Transcripción del episodio 2</a></p>
```

WebVTT, con cabecera obligatoria:

```text
WEBVTT

00:00:01.000 --> 00:00:03.500
Hoy vemos cómo se valida un formulario.

00:00:03.500 --> 00:00:06.000
<v Ana>Empecemos por el atributo required.</v>
```

- `kind="captions"` incluye efectos sonoros e identificación de quien habla; `kind="subtitles"` supone que el usuario oye el audio.
- El contenido interior de `video` es el respaldo accesible si no hay reproducción.
- Criterios: subtítulos en vídeo con audio (pautas WCAG de accesibilidad para el contenido web, 1.2.2, nivel A); audiodescripción o alternativa para información solo visual (1.2.3, nivel A; 1.2.5, AA); transcripción en audio sin imagen (1.2.1, nivel A).
- Nada de sonido sin pedirlo. Un vídeo que se mueve más de cinco segundos debe poder pausarse (2.2.2, nivel A).
- Los controles nativos cumplen el control de audio (1.4.2, nivel A) y funcionan con teclado.

**Decisión.** Subtítulos en vídeo, transcripción en audio, controles nativos cuando puedas y ningún sonido sin consentimiento.

### 5.4. SVG

```html
<svg role="img" aria-labelledby="g-titulo g-desc" viewBox="0 0 120 60" width="120" height="60">
  <title id="g-titulo">Tendencia de altas</title>
  <desc id="g-desc">Sube cada mes desde enero hasta llegar a 48 en octubre.</desc>
  <polyline points="0,50 30,40 60,30 90,20 120,5" fill="none" stroke="currentColor" stroke-width="3"/>
</svg>

<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="16" height="16">
  <path d="M4 12h16"/>
</svg>
```

Un SVG en línea forma parte del documento: sus scripts y manejadores de eventos se ejecutan. Como `img`, no ejecuta scripts, pero tampoco se estiliza desde la página.

**Decisión.** Informativo: `role="img"` con título y descripción vinculados. Decorativo: `aria-hidden="true"`. SVG de usuarios: como imagen o saneado, nunca en línea sin limpiar.

### 5.5. Canvas

`canvas` es un mapa de píxeles sin elementos en el DOM: lo dibujado no existe para el lector de pantalla.

```js
const lienzo = document.querySelector('#grafico');
const ctx = lienzo.getContext('2d');
const escala = window.devicePixelRatio || 1;
lienzo.width = lienzo.clientWidth * escala;      // resolución real
lienzo.height = lienzo.clientHeight * escala;
ctx.scale(escala, escala);
ctx.fillRect(10, 10, 120, 60);
ctx.fillText('Altas: 48', 10, 100);
```

- Asignar `width` o `height` borra el contenido y reinicia el contexto: vuelve a dibujar tras redimensionar.
- Una imagen de otro origen sin CORS contamina el lienzo: `getImageData` lanza `SecurityError`.
- Un canvas informativo lleva `role="img"` y `aria-label`, y sus datos deben estar también en texto o en una tabla cercana.

**Decisión.** Canvas para lo que no cabe en el DOM: juegos, miles de puntos, animación intensa. Un gráfico de datos normal, en SVG o tabla.

### 5.6. Animación y prefers-reduced-motion

La mayoría de animaciones van en CSS (hojas de estilo en cascada), con `transform` y `opacity`, que el navegador compone sin recalcular la maqueta.

```css
.tarjeta { transition: transform 200ms ease-out, opacity 200ms ease-out; }
.tarjeta:hover { transform: translateY(-4px); }

@media (prefers-reduced-motion: reduce) {
  .tarjeta { transition: none; }
  .tarjeta:hover { transform: none; }
}
```

`requestAnimationFrame` se usa cuando la animación necesita cálculo por fotograma:

```js
let inicio = null;
let idFotograma = null;

function paso(marca) {
  inicio ??= marca;
  const t = Math.min((marca - inicio) / 1000, 1);        // de 0 a 1 en un segundo
  caja.style.transform = `translateX(${t * 300}px)`;
  if (t < 1) idFotograma = requestAnimationFrame(paso);
}

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  caja.style.transform = 'translateX(300px)';            // estado final, sin recorrido
} else {
  idFotograma = requestAnimationFrame(paso);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancelAnimationFrame(idFotograma); // no acumular trabajo oculto
});
```

- Reducir movimiento no quita información: el cambio de estado sigue comunicándose por texto, color o forma.
- Una animación disparada por interacción y no esencial puede desactivarse (criterio AAA 2.3.3).
- Un contenido en movimiento de más de cinco segundos necesita control de pausa (2.2.2).

**Decisión.** Anima `transform` y `opacity`. Respeta `prefers-reduced-motion` en CSS y en JavaScript. Usa `requestAnimationFrame` solo para cálculo por fotograma y cancélalo al ocultarse la página.

---

## 6. Componentes reutilizables

### 6.1. Plantillas

Un `template` guarda marcado que no se renderiza ni ejecuta hasta clonarlo. `slot` marca el hueco donde el usuario de un componente pone su contenido.

```html
<template id="fila-tarea">
  <li><span class="titulo"></span> <button type="button" data-accion="borrar">Borrar</button></li>
</template>
```

```js
const fila = document.querySelector('#fila-tarea').content.cloneNode(true);
fila.querySelector('.titulo').textContent = 'Revisar CORS';   // textContent, no innerHTML
lista.append(fila);
```

**Decisión.** `template` para marcado repetido, con `cloneNode(true)` y datos por `textContent`. Nunca concatenación de cadenas.

### 6.2. Componentes web

Un componente web es un elemento propio con nombre con guion. El Shadow DOM aísla su marcado y estilos: el CSS de la página no entra y el del componente no sale.

```js
class TarjetaAviso extends HTMLElement {
  static observedAttributes = ['nivel'];

  constructor() {
    super();                                   // sin leer atributos ni añadir hijos aquí
    this.attachShadow({ mode: 'open' }).innerHTML = `
      <style>
        :host { display: block; border-left: 4px solid; padding: 0.5rem 1rem; }
        :host([nivel="error"]) { border-color: #b91c1c; }
      </style>
      <p role="status"><slot></slot></p>`;
  }

  attributeChangedCallback(nombre, anterior, nuevo) {
    // Reacciona a cambios de los atributos listados en observedAttributes.
  }
}

customElements.define('tarjeta-aviso', TarjetaAviso);
```

```html
<tarjeta-aviso nivel="error">No se pudo guardar el cambio.</tarjeta-aviso>
```

| Callback | Cuándo | Uso |
| --- | --- | --- |
| `constructor` | Al crear la instancia | Estado interno y `attachShadow` |
| `connectedCallback` | Al entrar en el documento; puede repetirse | Montar listeners con `AbortController` (parte 1, 4.6) |
| `disconnectedCallback` | Al salir | Abortar el controlador |
| `attributeChangedCallback` | Cambia un atributo observado | Reflejar el cambio |

```js
connectedCallback() {
  this.controlador = new AbortController();
  document.addEventListener('keydown', this.alTeclear, { signal: this.controlador.signal });
}
disconnectedCallback() {
  this.controlador.abort();   // retira todos los listeners del componente
}
```

`this.alTeclear` debe ser una función flecha definida como campo de clase, para que la referencia sea siempre la misma.

**Decisión.** Componentes web para piezas que deben funcionar en cualquier página. Todo lo registrado fuera del componente se libera en `disconnectedCallback`.

### 6.3. Reutilizar sin acoplar

Un componente tiene **entradas** por atributos o propiedades, **salidas** por eventos y **ninguna dependencia** del estado global:

```js
this.dispatchEvent(new CustomEvent('tarea-completada', {
  bubbles: true,
  composed: true,        // necesario para salir del Shadow DOM
  detail: { id: this.dataset.id },
}));
```

**Decisión.** Quien usa el componente decide qué hacer con lo que emite; el componente no lee ni modifica el estado de la aplicación.

### 6.4. Cuándo usar un marco

Un marco aporta reactividad, enrutado, renderizado en servidor y un modo común de organizar el código. A cambio pide compilación, dependencias que mantener y un modelo que aprender.

| Pregunta | Sin marco | Con marco |
| --- | --- | --- |
| ¿Pocas vistas y poca interacción? | Suficiente | Sobra |
| ¿Varias vistas comparten estado que cambia a menudo? | Se vuelve difícil de seguir | Ayuda, si el equipo lo domina |
| ¿Hace falta renderizado en servidor y enrutado? | Lo montas tú | Lo trae el marco |
| ¿El equipo ya lo usa? | Dos enfoques que mantener | Continuidad |

**Decisión.** Empieza sin marco mientras la interfaz quepa en DOM, eventos y componentes. Elige un marco por necesidad y equipo, no por moda. Un marco usado sin DOM y eventos produce errores que no se pueden diagnosticar.

---

## 7. Depuración

### 7.1. Consola

```js
console.table(tareas, ['id', 'titulo']);            // tabla con las columnas elegidas
console.group('Carga de tareas');
console.log('petición enviada');
console.groupEnd();
console.time('render'); pintar(tareas); console.timeEnd('render');
console.assert(tareas.length > 0, 'lista vacía');   // imprime solo si la condición es falsa
console.trace('quién llamó aquí');
```

Trampa frecuente: Chromium muestra los objetos **vivos**. Al expandir un objeto ves su estado actual, no el del momento del `log`. Para una foto fija, usa `structuredClone(objeto)` antes de imprimir.

**Decisión.** Registra datos concretos, no mensajes vagos, y clona antes de imprimir una foto del estado.

### 7.2. Puntos de ruptura

- `debugger;` detiene la ejecución si las herramientas están abiertas.
- Clic en el número de línea, en Fuentes: punto de ruptura sin tocar el código. Con clic derecho, puede ser condicional (`tarea.id === 42`).
- **Punto de registro**: imprime sin detener la ejecución.
- En Elementos, clic derecho sobre un nodo: detener al modificarse su subárbol, al cambiar un atributo o al eliminarse.
- «Pausar en excepciones no capturadas» detiene donde se lanza el error, antes de que un `catch` lo esconda.

Chromium etiqueta como «async» las llamadas que vienen de una promesa, lo que permite seguir un `await` hasta su origen.

**Decisión.** Un punto de ruptura condicional o de registro es más rápido que un `console.log` que luego se olvida.

### 7.3. Red

En la pestaña Red, en este orden: filtro **Fetch/XHR (objeto XMLHttpRequest)**; **Preservar registro**; **Desactivar caché**; **estado** y, si no es 2xx, el cuerpo; **cabeceras de respuesta** (`Access-Control-*`, `Content-Type`); **cabeceras de petición** (`Origin`, `Authorization`, `Cookie`); **iniciador**, que indica qué código disparó la petición; y **limitación de red** para probar los estados de carga (2.2). Una petición bloqueada por CORS puede aparecer sin respuesta visible `[comprobar]`: entonces mira la consola.

**Decisión.** Primero cabeceras, después cuerpo. Estado y cabeceras dicen de quién es el fallo: cliente, servidor o navegador.

### 7.4. Rendimiento

La pestaña Rendimiento graba la ejecución. Las **tareas largas** (más de 50 ms) bloquean la interacción y aparecen marcadas en el hilo principal. Desde código:

```js
const observador = new PerformanceObserver((lista) => {
  for (const entrada of lista.getEntries()) {
    console.log('tarea larga de', Math.round(entrada.duration), 'ms');
  }
});
observador.observe({ entryTypes: ['longtask'] });   // opciones de observación [comprobar]
```

Los Core Web Vitals son LCP (aparición del contenido principal), INP (respuesta a interacciones) y CLS (desplazamiento inesperado). Causas típicas: LCP, una imagen sin dimensiones o sin prioridad; INP, una tarea larga; CLS, contenido que entra sin reservar espacio.

**Decisión.** Mide antes de optimizar. Busca tareas largas durante la interacción: un listener que hace trabajo pesado en cada `input` es el caso más común.

### 7.5. Accesibilidad

- El **árbol de accesibilidad** de Elementos muestra nombre, rol y estados que recibe el lector.
- La **auditoría de Lighthouse** y las extensiones de análisis detectan problemas automáticos: contraste, `alt` ausente, etiquetas sin asociar.
- La **prueba con teclado** recorre toda la interfaz; cada elemento interactivo debe recibir foco visible.
- La **prueba con lector de pantalla** revela orden de lectura y anuncios que las herramientas no ven.

**Decisión.** Automatizado y manual. Una puntuación alta no demuestra accesibilidad; la prueba de teclado y la de lector son las que más fallos encuentran.

---

## 8. Documentación del código

```js
// @ts-check

/**
 * @typedef {Object} Tarea
 * @property {string} id - Cadena, no número: no debe perder precisión (2.5).
 * @property {string} titulo
 * @property {boolean} hecha
 */

/**
 * Carga las tareas de un proyecto para la vista de panel.
 * El llamador usa allSettled entre paneles; esta función solo informa del fallo.
 *
 * @param {string} proyectoId - Identificador del proyecto, no su nombre.
 * @param {{ signal?: AbortSignal }} [opciones] - Señal para cancelar al salir de la vista.
 * @returns {Promise<Tarea[]>} Tareas activas del proyecto.
 * @throws {HttpError} Si el servidor responde con un estado de error (2.3).
 */
export async function cargarTareas(proyectoId, opciones = {}) {
  return pedirJSON(`/api/proyectos/${encodeURIComponent(proyectoId)}/tareas`, {
    signal: opciones.signal,
  });
}
```

- **El nombre dice qué; el comentario dice por qué.** Un comentario que repite el código sobra; uno que explica una restricción o una decisión no evidente vale.
- **Documenta la interfaz pública:** parámetros, retorno, excepciones y efectos.
- **Enlaza la decisión** cuando un comportamiento parece un error y no lo es.
- **Mantén el comentario junto al código**: uno en otro fichero se desfasa antes que el código.

**Decisión.** JSDoc en funciones públicas y módulos, comentarios para el porqué, y `// @ts-check` para validar tipos sin herramienta extra.

---

## 9. Errores frecuentes y diagnóstico

| Síntoma | Causa probable | Comprobación | Arreglo |
| --- | --- | --- | --- |
| `TypeError: Failed to fetch` | Red caída, CORS o TLS | Consola: ¿hay texto de CORS? | Sección 3; si no es CORS, el servidor no responde |
| Lista vacía sin error | No se comprueba `ok` | `console.log(respuesta.status)` | `HttpError` (2.3) |
| `Unexpected end of JSON input` | Cuerpo vacío (204) | Estado de la respuesta | `text()` antes de parsear (2.5) |
| `Unexpected token '<'` al parsear | El servidor devolvió HTML | `content-type` | Ruta correcta; respuesta JSON |
| `Promise {<pending>}` | Falta `await` | Tipo del valor | `await` |
| `Uncaught (in promise)` | Rechazo sin `catch` | Pila asíncrona | `catch` o manejo central |
| La carga tarda el doble | Peticiones secuenciales independientes | Red: una detrás de otra | `Promise.all` (1.4) |
| Un dato antiguo pisa al nuevo | Dos peticiones en carrera | Orden de respuestas | Cancelar la anterior (2.2) |
| `QuotaExceededError` | Cupo lleno | `navigator.storage.estimate()` | Reducir o usar IndexedDB (4.3, 4.4) |
| Cookie que no llega al servidor | Sin `Secure` en HTTP, `SameSite` que bloquea, dominio o ruta, o sin `credentials` | Red: cabecera `Cookie` | Ajustar atributos (4.2, 3.4) |
| `localStorage` vacío en otra página | Otro puerto u otro esquema | `location.origin` en ambas | Mismo origen |
| `TransactionInactiveError` o `InvalidStateError` | `await` ajeno dentro de la transacción | Código entre `transaction` y `put` | Datos antes de abrirla (4.4) |
| El vídeo no reproduce | Formato o códec no soportado | `canPlayType` | Más fuentes (5.1) |
| Subtítulos que no aparecen | `.vtt` sin cabecera `WEBVTT` o MIME incorrecto | Red: `Content-Type` del `.vtt` | Corregir fichero o servidor |
| Canvas borroso | Sin escalado por `devicePixelRatio` | `width` frente al tamaño visual | Escalar (5.5) |
| Componente que no se define | Nombre sin guion: `define` lanza `SyntaxError ... is not a valid custom element name` | `customElements.get('tarjeta-aviso')` | Nombre con guion |
| Listeners que se acumulan | Sin limpieza en `disconnectedCallback` | Montar y desmontar varias veces | `AbortController` (6.2) |
| Preflight con 401 | Autenticación antes de `OPTIONS` | Red: la petición `OPTIONS` | Responder `OPTIONS` primero (3.4) |

**Procedimiento para una petición que falla.** (1) ¿Aparece en Red? Si no, el código no la envió. (2) Estado y cabeceras. (3) Cuerpo. (4) Consola: si hay texto de CORS, sección 3. (5) Repite la petición fuera del navegador: si funciona fuera y falla dentro, es CORS, cookies o caché; si falla también fuera, es el servidor.

**Decisión.** Diagnostica por capas: ¿llegó la petición?, ¿qué respondió el servidor?, ¿qué dejó leer el navegador?

---

## 10. Perspectiva profesional

**Coste.** La red y la asincronía consumen más depuración que cualquier otra cosa. Una petición que pisa a otra, un «cargando» eterno o un 404 tratado como dato no fallan en consola: fallan en la experiencia del usuario. Un ayudante de `fetch` único reduce ese coste más que cualquier herramienta.

**Riesgo.** Cuatro riesgos son de seguridad: un `Access-Control-Allow-Origin` que refleja cualquier origen; un token en `localStorage` que un XSS puede leer; un SVG de usuario en línea; una cookie de sesión sin `HttpOnly` ni `Secure`. Uno más es de disponibilidad: un `fetch` sin tiempo de espera deja la interfaz esperando en una red mala.

**Mantenimiento.** Lo que más cuesta cambiar es lo repetido: cabeceras de autenticación en cada llamada, mensajes de error duplicados. Un ayudante por tipo de petición y un único punto que convierte `!ok` en error permiten cambiar la política sin tocar la aplicación.

**Accesibilidad.** Un estado de carga que no se anuncia, un vídeo sin subtítulos o una imagen sin `alt` excluyen a usuarios concretos y no se arreglan con CSS. Los criterios 1.2.1, 1.2.2 y 2.2.2 son de nivel A: el mínimo. En el sector público es un incumplimiento; en el privado, cada vez más una exigencia normativa europea.

**Qué se puede defender.** Por qué la cookie de sesión no va en `localStorage`, qué cabecera falta en un preflight, por qué `allSettled` en un panel con varios widgets, o por qué una transacción de IndexedDB no admite un `fetch` dentro.

**Límite.** No cubre renderizado en servidor, Service Workers, WebSockets ni los flujos completos de autenticación. Los marcos aparecen solo para decidir cuándo elegirlos.

---

## 11. Para profundizar

- MDN (documentación web de Mozilla) Web Docs, promesas, `async`/`await` y bucle de eventos `[comprobar enlace]`.
- MDN Web Docs, referencia de `fetch` y guía de CORS `[comprobar enlace]`.
- WHATWG (grupo que mantiene el estándar vivo de HTML), Fetch Standard: modos, cabeceras seguras y CORS `[comprobar enlace]`.
- IETF (grupo de ingeniería de Internet), especificación de cookies y de `SameSite` `[comprobar enlace]`.
- WHATWG, HTML Living Standard: `localStorage`, evento `storage`, custom elements `[comprobar enlace]`.
- W3C, especificación de IndexedDB `[comprobar enlace]`.
- W3C, WCAG 2.2: criterios 1.2.1, 1.2.2, 1.2.3, 1.2.5, 1.4.2, 2.2.2 y 2.3.3 `[comprobar enlace]`.
- W3C, WAI (Iniciativa de Accesibilidad Web)-ARIA (aplicaciones de Internet enriquecidas accesibles) Authoring Practices Guide: regiones vivas y estados de carga `[comprobar enlace]`.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
