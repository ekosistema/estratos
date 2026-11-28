---
title: "Programación en servidor · Guía de laboratorio"
description: "Seis prácticas con Node 26 y Express 5 para levantar un servidor, separar rutas y vistas, controlar sesiones y permisos, romper y arreglar XSS y CSRF, subir ficheros y probar una API con curl."
section: servidor
unit: programacion
unit_n: 4
kind: laboratorio
order: 80
revision: 2026-11
estado: borrador
ejecutado: si
entorno: "Node 26.13, Express 5.3.0, EJS 7.0.2, express-session 1.19.0, multer 2.5.0 y Chrome 156, noviembre de 2026"
tags:
  - javascript
  - node
  - express
  - http
  - seguridad
  - laboratorio
---

# Programación en servidor · Guía de laboratorio

> **Cómo usar esta guía.** Cada práctica se hace en su propia carpeta de trabajo dentro de `desarrollo-web-lab/`, con los datos inventados que propone el enunciado. Las versiones son las de [Entorno de referencia](../../00_Indice/Entorno_de_referencia.md). La teoría está en el [Conceptual](Programacion_Conceptual.md) y en los técnicos de la unidad.

> **Sobre las salidas.** Las seis prácticas se ejecutaron enteras el 28 de noviembre de 2026 con Node 26.13 en Windows, Express 5.3.0, EJS (plantillas incrustadas de JavaScript) 7.0.2, express-session 1.19.0, multer 2.5.0, curl 8.22 y Chrome 156 (el navegador integrado de Claude). El código se tomó literalmente de este documento y se montó siguiendo los pasos. Las salidas son copias de esa ejecución, con `...` donde se recortan. Las cabeceras `Date` y los identificadores cambian en cada ejecución. En el navegador, los cuadros `alert` están desactivados: la ejecución de un script se comprobó por el aviso que registra la consola. Si tu resultado difiere en un detalle de texto, manda el resultado que describe cada práctica.

Todas las prácticas usan JavaScript con módulos ES (`import`). Donde aparece `curl`, en Windows usa `curl.exe` (ver la práctica 6).

## Práctica 1. Servidor mínimo con Express y rutas

**Ejecución:** con Node 26.13 y Express 5.3.0, el 28 de noviembre de 2026.

### Objetivo

Levantar un servidor HTTP (protocolo de transferencia de hipertexto) con Express 5, definir rutas con parámetros, devolver HTML (lenguaje de marcado de hipertexto) y JSON (notación de objetos de JavaScript), responder 404 cuando no hay ruta y comprobar cada respuesta con `curl -i`. Al terminar sabrás qué es una ruta, por qué el orden de las rutas importa y qué ve el cliente cuando pide algo que el servidor no atiende.

### Requisitos (software gratuito y versión)

- Node 26 LTS (soporte a largo plazo), con npm 11 incluido. Gratuito, desde [nodejs.org](https://nodejs.org).
- Express 5.3, como dependencia del proyecto (paso 4). Gratuito, licencia MIT.
- `curl`. Viene con Windows 10 y 11, macOS y la mayoría de distribuciones de Linux. Gratuito.
- VS Code, última estable. Gratuito.
- Chromium 159 para comparar la misma respuesta en el navegador. Gratuito.

### Pasos

1. Crea la carpeta `desarrollo-web-lab/practica-1` fuera del escritorio y ábrela en VS Code. Abre una terminal dentro de esa carpeta.
2. Comprueba las versiones con `node --version` y `npm --version`.
3. Inicializa el proyecto con `npm init -y` y después ejecuta `npm pkg set type=module`. Así Node trata los `.js` como módulos ES, que es lo que usa el código de estas prácticas.
4. Instala Express 5 con `npm install express@5`. npm crea `node_modules/` y `package-lock.json`. No borres `package-lock.json`.
5. Crea `servidor.js` con el contenido siguiente:

```javascript
import express from "express";

const app = express();
const PUERTO = 3000;

app.get("/", (req, res) => {
  res.type("html").send("<h1>Práctica 1</h1><p>El servidor responde.</p>");
});

app.get("/saludo/:nombre", (req, res) => {
  res.json({ saludo: `Hola, ${req.params.nombre}` });
});

app.use((req, res) => {
  res.status(404).json({ error: "No existe la ruta", ruta: req.path });
});

app.listen(PUERTO, () => {
  console.log(`Servidor en http://localhost:${PUERTO}`);
});
```

6. Arranca el servidor con `node --watch servidor.js`. La opción `--watch` reinicia el proceso al guardar. Funciona en Node 26.13; si tu Node no la acepta, usa `node servidor.js` y reinícialo a mano.
7. En una segunda terminal, dentro de cualquier carpeta, lanza estas cuatro peticiones:

```text
curl -i http://localhost:3000/
curl -i http://localhost:3000/saludo/Ana
curl -i "http://localhost:3000/saludo/Ana%20Maria"
curl -i http://localhost:3000/no-existe
```

8. Abre `http://localhost:3000/saludo/Ana` en Chromium y compara el cuerpo con el que devolvió `curl`.
9. Demuestra el orden. En `servidor.js`, mueve el bloque `app.use((req, res) => ...)` del 404 justo debajo de `const PUERTO`, antes de las rutas. Guarda, espera al reinicio y repite `curl -i http://localhost:3000/`. Después devuelve el bloque a su sitio.
10. Detén el servidor con Ctrl+C.

### Resultado esperado

En la consola aparece `Servidor en http://localhost:3000`.

La petición a la raíz devuelve el HTML del servidor. Las cabeceras exactas cambian de una versión a otra, así que se describen en resumen (Express 5.3.0 añade también `X-Powered-By: Express`, que la variante de esta práctica quita):

```text
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: ...
ETag: W/"..."
Date: ...

<h1>Práctica 1</h1><p>El servidor responde.</p>
```

La petición `/saludo/Ana` devuelve `200`, con `Content-Type: application/json; charset=utf-8` y el cuerpo `{"saludo":"Hola, Ana"}`. La petición `/no-existe` devuelve `404` con `{"error":"No existe la ruta","ruta":"/no-existe"}`.

Con el paso 9, la raíz devuelve `404`, aunque la ruta `/` exista en el fichero. Express evalúa las rutas en el orden en que las declaras, y el primer manejador que responde gana.

### Comprobación

- `/saludo/Ana` devuelve `Hola, Ana`, con el nombre que escribiste en la URL (localizador uniforme de recursos).
- `/saludo/Ana%20Maria` devuelve `Hola, Ana Maria`: el espacio viaja codificado y Express lo decodifica.
- Con el paso 9, la raíz devuelve `404`. Eso confirma que el orden importa.
- Tras devolver el bloque a su sitio, `curl -i http://localhost:3000/` vuelve a devolver `200`.

### Si falla

- **`Error: Cannot find package 'express'`.** Diagnóstico: `node servidor.js` se ejecutó fuera de `practica-1`, o la instalación del paso 4 no terminó. Comprobación: `ls node_modules/express` (en Windows, `dir node_modules\express`). Arreglo: sitúate en `practica-1` y repite `npm install express@5`.
- **`SyntaxError: Cannot use import statement outside a module`.** Diagnóstico: falta `"type": "module"` en `package.json`. Arreglo: ejecuta `npm pkg set type=module` y reinicia el servidor.
- **`EADDRINUSE: address already in use :::3000`.** Diagnóstico: otro proceso usa el puerto 3000, casi siempre una ejecución anterior que sigue viva. Arreglo: detén la otra terminal con Ctrl+C. Si no puedes, cambia `PUERTO` a `4000` y anótalo en tu informe.

### Variantes

- Añade `app.disable("x-powered-by");` justo después de crear `app`. Compara la cabecera `X-Powered-By` antes y después con `curl -i`. Express la envía por defecto y revela el software que usas.
- Escribe `app.get("*", ...)` en lugar del 404 y mira el error al arrancar. Express 5 cambió la sintaxis de los comodines: el servidor ni arranca y lanza `Missing parameter name at index 1: *; visit https://git.new/pathToRegexpError for info`. La forma vigente es `/*nombre`.
- Añade una ruta `/suma/:a/:b` que convierta los parámetros con `Number` y responda `400` si alguno no es un número. Compara `curl -i http://localhost:3000/suma/2/x` con la respuesta que esperabas.

## Práctica 2. MVC con plantillas y formulario

**Ejecución:** con Node 26.13, Express 5.3.0 y EJS 7.0.2, el 28 de noviembre de 2026.

### Objetivo

Separar una aplicación en rutas, controlador, modelo y vista. Mostrar una lista de tareas con una plantilla EJS, recibir un formulario por POST, validarlo en el servidor, devolver `422` con los errores cuando no vale y aplicar el patrón «Post/Redirect/Get» (PRG) cuando sí vale.

### Requisitos (software gratuito y versión)

- Node 26 LTS y npm 11. Gratuito.
- Express 5.3. Gratuito, MIT.
- EJS, la última versión publicada en npm (`npm install ejs` instaló la 7.0.2, y el código de la práctica funciona con ella). Gratuito, licencia Apache 2.0.
- Chromium 159 con herramientas de desarrollo. Gratuito.
- VS Code y `curl`, como en la práctica 1. Gratuitos.

### Pasos

1. Crea `desarrollo-web-lab/practica-2`. Repite los pasos 3 y 4 de la práctica 1 (`npm init -y`, `npm pkg set type=module`, `npm install express@5`) y después instala la plantilla con `npm install ejs`.
2. Crea esta estructura de carpetas y ficheros vacíos:

```text
practica-2/
+-- servidor.js
+-- rutas/tareas.js
+-- controladores/tareas.js
+-- modelos/tareas.js
+-- vistas/lista.ejs
+-- vistas/nueva.ejs
+-- vistas/error.ejs
+-- publico/estilos/base.css
```

3. Escribe `modelos/tareas.js`. El modelo es lo único que sabe dónde están los datos. Aquí son un array en memoria, que se pierde al reiniciar; la unidad 5 lo cambiará por una base de datos.

```javascript
const tareas = [
  { id: 1, titulo: "Revisar el marcado de la práctica", hecha: true },
  { id: 2, titulo: "Probar el formulario con teclado", hecha: false },
];
let siguienteId = 3;

export function listar() {
  return [...tareas];
}

export function crear(titulo) {
  const tarea = { id: siguienteId++, titulo, hecha: false };
  tareas.push(tarea);
  return tarea;
}
```

4. Escribe `controladores/tareas.js`. El controlador lee la petición, pide datos al modelo, valida y elige la vista. No escribe HTML.

```javascript
import * as modelo from "../modelos/tareas.js";

export function mostrarLista(req, res) {
  res.render("lista", { tareas: modelo.listar() });
}

export function mostrarFormulario(req, res) {
  res.render("nueva", { errores: [], valor: "" });
}

export function crearTarea(req, res) {
  const titulo = (req.body?.titulo ?? "").trim();
  const errores = [];
  if (titulo.length < 3) errores.push("El título debe tener al menos 3 letras.");
  if (titulo.length > 80) errores.push("El título no puede pasar de 80 caracteres.");

  if (errores.length > 0) {
    return res.status(422).render("nueva", { errores, valor: titulo });
  }
  modelo.crear(titulo);
  res.redirect(303, "/tareas");
}
```

5. Escribe `rutas/tareas.js`. La ruta solo dice qué método y qué URL llevan a qué función del controlador.

```javascript
import express from "express";
import * as controlador from "../controladores/tareas.js";

const router = express.Router();

router.get("/", controlador.mostrarLista);
router.get("/nueva", controlador.mostrarFormulario);
router.post("/", controlador.crearTarea);

export default router;
```

6. Escribe `servidor.js`. Monta el motor de plantillas, los formularios, los ficheros estáticos y las rutas. Las dos últimas funciones son el 404 y el manejador de errores.

```javascript
import express from "express";
import path from "node:path";
import rutasTareas from "./rutas/tareas.js";

const app = express();
const PUERTO = 3000;

app.set("view engine", "ejs");
app.set("views", path.join(import.meta.dirname, "vistas"));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(import.meta.dirname, "publico")));

app.get("/", (req, res) => res.redirect(303, "/tareas"));
app.use("/tareas", rutasTareas);

app.use((req, res) => {
  res.status(404).render("error", { codigo: 404, mensaje: "No existe esta página." });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render("error", { codigo: 500, mensaje: "Algo ha fallado en el servidor." });
});

app.listen(PUERTO, () => {
  console.log(`Servidor en http://localhost:${PUERTO}`);
});
```

7. Escribe las vistas. `vistas/lista.ejs` muestra las tareas; el texto se escapa con `<%= %>`:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tareas · Práctica 2</title>
  <link rel="stylesheet" href="/estilos/base.css">
</head>
<body>
  <main>
    <h1>Tareas</h1>
    <p><a href="/tareas/nueva">Nueva tarea</a></p>
    <ul>
      <% tareas.forEach((t) => { %>
        <li><%= t.titulo %><% if (t.hecha) { %> (hecha)<% } %></li>
      <% }) %>
    </ul>
  </main>
</body>
</html>
```

`vistas/nueva.ejs` muestra el formulario, los errores y el valor escrito. El formulario va sin validación nativa a propósito: el mensaje lo pone el servidor.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Nueva tarea · Práctica 2</title>
  <link rel="stylesheet" href="/estilos/base.css">
</head>
<body>
  <main>
    <h1>Nueva tarea</h1>
    <% if (errores.length > 0) { %>
      <ul role="alert">
        <% errores.forEach((e) => { %><li><%= e %></li><% }) %>
      </ul>
    <% } %>
    <form action="/tareas" method="post" novalidate>
      <label for="titulo">Título</label>
      <input id="titulo" name="titulo" type="text" value="<%= valor %>" aria-describedby="ayuda">
      <p id="ayuda">Entre 3 y 80 caracteres.</p>
      <button type="submit">Guardar</button>
    </form>
    <p><a href="/tareas">Volver a la lista</a></p>
  </main>
</body>
</html>
```

`vistas/error.ejs` es igual de corto:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Error · Práctica 2</title>
</head>
<body>
  <main>
    <h1><%= codigo %></h1>
    <p><%= mensaje %></p>
    <p><a href="/tareas">Ir a las tareas</a></p>
  </main>
</body>
</html>
```

8. Escribe `publico/estilos/base.css`:

```css
body { font-family: system-ui, sans-serif; line-height: 1.5; }
[role="alert"] { color: #8a1c1c; }
```

9. Arranca con `node --watch servidor.js`. En Chromium, abre `http://localhost:3000/`, que debe redirigir a `/tareas`. Entra en «Nueva tarea» y envía el formulario con dos letras. Después envía «Comprar pan».
10. Repite la validación con `curl`:

```text
curl -i -X POST -d "titulo=ab" http://localhost:3000/tareas
curl -i -X POST -d "titulo=Comprar pan" http://localhost:3000/tareas
curl -i http://localhost:3000/tareas
```

### Resultado esperado

La primera petición del paso 10 devuelve `422`, con los errores en la respuesta:

```text
HTTP/1.1 422 Unprocessable Entity
Content-Type: text/html; charset=utf-8

...
<ul role="alert">
  <li>El título debe tener al menos 3 letras.</li>
</ul>
<input id="titulo" name="titulo" type="text" value="ab" ...>
```

El texto del estado `422` lo pone Node, y en 26.13 es `Unprocessable Entity` (el nombre actual en el registro de la IANA es `Unprocessable Content`). El código es el que importa. Una petición `POST` sin cuerpo también devuelve `422`, no un error interno, porque el controlador usa `req.body?.titulo`.

La segunda devuelve `303` y una cabecera de redirección:

```text
HTTP/1.1 303 See Other
Location: /tareas
```

La tercera muestra la lista con «Comprar pan» al final. En Chromium, tras enviar un título válido, la barra de direcciones vuelve a `/tareas`, y recargar la página no vuelve a enviar el formulario.

### Comprobación

- La lista muestra las dos tareas de partida y la nueva al final.
- Un título de dos letras devuelve `422`, y el campo conserva lo que escribiste.
- Tras crear una tarea, la respuesta es `303` hacia `/tareas`. Recargar no duplica la tarea.
- `controladores/tareas.js` no contiene ninguna etiqueta HTML. Esa es la frontera entre controlador y vista.

### Si falla

- **`Error: Failed to lookup view "lista"`.** Diagnóstico: `views` no apunta a `vistas/`, o el fichero tiene otro nombre, por ejemplo `lista.ejs.txt` cuando Windows oculta las extensiones conocidas. Arreglo: comprueba la línea de `app.set("views", ...)` y activa la visualización de extensiones de archivo en el explorador.
- **`TypeError: Cannot read properties of undefined (reading 'titulo')`.** Diagnóstico: la petición no trae cuerpo con un tipo que `express.urlencoded` reconozca, y en Express 5 `req.body` queda como `undefined`. Arreglo: el controlador ya usa `req.body?.titulo`. Si el error persiste, revisa que `express.urlencoded` esté montado antes de las rutas.
- **El texto escrito aparece con etiquetas o con `&amp;`.** Diagnóstico: la vista usa `<%-` (sin escape) en lugar de `<%=`. Arreglo: vuelve a `<%=`. Esto se rompe a propósito en la práctica 4.

### Variantes

- Añade el campo `hecha` como casilla y una ruta `POST /tareas/:id/hecha` que cambie el estado y redirija con `303`. Comprueba que el `id` inexistente devuelve `404` y no un error interno.
- Pasa el mensaje de error a un `aria-describedby` junto al campo, en lugar de la lista. Compara cómo lo anuncia el árbol de accesibilidad de Chromium.
- Sustituye EJS por otro motor de plantillas que Express 5 soporte `[comprobar compatibilidad]`. Cuenta cuántas líneas cambian y cuáles no.

## Práctica 3. Sesión, login y permisos

**Ejecución:** con Node 26.13, Express 5.3.0 y express-session 1.19.0, el 28 de noviembre de 2026.

### Objetivo

Distinguir tres cosas que se confunden con facilidad. La **identificación** es decir quién eres (un nombre de usuario). La **autenticación** es demostrarlo (la contraseña). La **autorización** es decidir qué puedes hacer (tu rol). En esta práctica guardas la contraseña como hash con `scrypt`, abres una sesión al entrar, cambias el identificador de sesión al hacerlo, proteges rutas por sesión y por rol, y cierras la sesión.

### Requisitos (software gratuito y versión)

- Node 26 LTS y npm 11. Gratuito.
- Express 5.3 y express-session (1.19.0 en esta ejecución). Gratuitos, MIT.
- EJS, como en la práctica 2. Gratuito.
- `crypto` viene con Node: no hace falta instalar nada para el hash.
- Chromium 159 con herramientas de desarrollo, para ver la cookie en Aplicación o Almacenamiento. Gratuito.
- VS Code y `curl`. Gratuitos.

### Pasos

1. Copia `practica-2` a `desarrollo-web-lab/practica-3` y ejecuta `npm install express-session` dentro de la copia.
2. Crea `seguridad/contrasenas.js`. Usa `scrypt`, una función de derivación lenta incluida en Node, con una sal aleatoria por usuario. La comparación usa `timingSafeEqual` para no revelar por el tiempo cuántos caracteres coinciden.

```javascript
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derivar = promisify(scrypt);
const LONGITUD = 64;

export async function generarHash(contrasena) {
  const sal = randomBytes(16);
  const clave = await derivar(contrasena, sal, LONGITUD);
  return `scrypt$${sal.toString("hex")}$${clave.toString("hex")}`;
}

export async function verificarHash(contrasena, guardado) {
  const [algoritmo, salHex, claveHex] = guardado.split("$");
  if (algoritmo !== "scrypt" || !claveHex) return false;
  const esperada = Buffer.from(claveHex, "hex");
  const calculada = await derivar(contrasena, Buffer.from(salHex, "hex"), LONGITUD);
  return esperada.length === calculada.length && timingSafeEqual(esperada, calculada);
}
```

3. Crea `datos/usuarios.js`. Las contraseñas de prueba son inventadas. Solo se guarda el hash, nunca la contraseña en claro. Top-level `await` funciona porque el proyecto es un módulo ES.

```javascript
import { generarHash } from "../seguridad/contrasenas.js";

const usuarios = [
  { id: 1, nombre: "ana", rol: "admin", hash: await generarHash("clave-ana-prueba") },
  { id: 2, nombre: "luis", rol: "lector", hash: await generarHash("clave-luis-prueba") },
];

export function buscarPorNombre(nombre) {
  return usuarios.find((u) => u.nombre === nombre) ?? null;
}
```

4. Crea `middleware/permisos.js`. Un middleware decide antes de la ruta. Si no hay sesión, redirige al login (`401` sería lo correcto para una API, y eso se ve en la práctica 6). Si hay sesión pero no el rol, responde `403`.

```javascript
export function requiereSesion(req, res, next) {
  if (!req.session.usuario) return res.redirect(303, "/login");
  next();
}

export function requiereRol(rol) {
  return (req, res, next) => {
    if (!req.session.usuario) return res.redirect(303, "/login");
    if (req.session.usuario.rol !== rol) {
      return res.status(403).render("error", {
        codigo: 403,
        mensaje: "No tienes permiso para ver esta página.",
      });
    }
    next();
  };
}
```

5. Crea `controladores/sesion.js`. Al entrar, `req.session.regenerate` crea un identificador de sesión nuevo antes de guardar al usuario. Si no se hace, quien conociera el identificador previo tendría una sesión autenticada (fijación de sesión). El login cuenta visitas para que la sesión exista antes de entrar, y así puedas comprobar que el identificador cambia.

```javascript
import { buscarPorNombre } from "../datos/usuarios.js";
import { verificarHash } from "../seguridad/contrasenas.js";

export function mostrarLogin(req, res) {
  req.session.visitas = (req.session.visitas ?? 0) + 1;
  res.render("login", { error: null, nombre: "" });
}

export async function iniciarSesion(req, res, next) {
  try {
    const nombre = (req.body?.nombre ?? "").trim();
    const contrasena = req.body?.contrasena ?? "";
    const usuario = buscarPorNombre(nombre);
    const valida = usuario ? await verificarHash(contrasena, usuario.hash) : false;

    if (!valida) {
      return res.status(401).render("login", {
        error: "Usuario o contraseña incorrectos.",
        nombre,
      });
    }

    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.usuario = { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol };
      res.redirect(303, "/panel");
    });
  } catch (err) {
    next(err);
  }
}

export function cerrarSesion(req, res, next) {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("sid");
    res.redirect(303, "/login");
  });
}
```

6. Crea las vistas `vistas/login.ejs`, `vistas/panel.ejs` y `vistas/admin.ejs`. El login muestra un mensaje genérico, igual para usuario inexistente y para contraseña mala. Las tres vistas siguen la estructura de la práctica 2; aquí se escribe solo lo que cambia en el cuerpo:

```html
<!-- vistas/login.ejs: dentro de <main> -->
<h1>Entrar</h1>
<% if (error) { %><p role="alert"><%= error %></p><% } %>
<form action="/login" method="post">
  <label for="nombre">Usuario</label>
  <input id="nombre" name="nombre" type="text" value="<%= nombre %>" autocomplete="username" required>
  <label for="contrasena">Contraseña</label>
  <input id="contrasena" name="contrasena" type="password" autocomplete="current-password" required>
  <button type="submit">Entrar</button>
</form>
```

```html
<!-- vistas/panel.ejs: dentro de <main> -->
<h1>Panel de <%= usuario.nombre %></h1>
<p>Rol: <%= usuario.rol %></p>
<p><a href="/tareas">Tareas</a></p>
<form action="/logout" method="post"><button type="submit">Salir</button></form>
```

```html
<!-- vistas/admin.ejs: dentro de <main> -->
<h1>Zona de administración</h1>
<p>Solo la ve un usuario con rol admin.</p>
<p><a href="/panel">Volver al panel</a></p>
```

7. Edita `servidor.js`. Añade la sesión antes de las rutas. El secreto sale de una variable de entorno: si falta, el servidor no arranca. Protege `/tareas` con `requiereSesion`.

```javascript
import session from "express-session";
import * as sesion from "./controladores/sesion.js";
import { requiereSesion, requiereRol } from "./middleware/permisos.js";

if (!process.env.SECRETO_SESION) {
  throw new Error("Falta SECRETO_SESION");
}

app.use(
  session({
    secret: process.env.SECRETO_SESION,
    name: "sid",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 1000 * 60 * 30,
    },
  }),
);

app.get("/login", sesion.mostrarLogin);
app.post("/login", sesion.iniciarSesion);
app.post("/logout", sesion.cerrarSesion);
app.get("/panel", requiereSesion, (req, res) => {
  res.render("panel", { usuario: req.session.usuario });
});
app.get("/admin", requiereRol("admin"), (req, res) => {
  res.render("admin", { usuario: req.session.usuario });
});
app.use("/tareas", requiereSesion, rutasTareas);
```

Coloca estas líneas después de `app.use(express.urlencoded(...))` y del `express.static`, y antes de `app.get("/", ...)`. Las rutas se evalúan en orden, y la sesión tiene que existir antes que ellas. Los `import` van al principio del fichero.

8. Arranca el servidor con la variable. En Linux y macOS: `SECRETO_SESION=prueba-local-1234 node --watch servidor.js`. En PowerShell: `$env:SECRETO_SESION="prueba-local-1234"; node --watch servidor.js`.
9. En Chromium, sin sesión, abre `http://localhost:3000/tareas`. Debe llevarte a `/login`. Entra como `luis` con `clave-luis-prueba` y comprueba que llegas a `/panel`. Abre `/admin` y mira el resultado. Sal con el botón. Entra como `ana` con `clave-ana-prueba` y abre `/admin`.
10. Repite el recorrido con `curl`, guardando la cookie en un fichero:

```text
curl -i http://localhost:3000/tareas
curl -i -c cookies.txt -X POST -d "nombre=luis&contrasena=clave-luis-prueba" http://localhost:3000/login
curl -i -b cookies.txt http://localhost:3000/admin
curl -i -b cookies.txt -X POST http://localhost:3000/logout
curl -i -b cookies.txt http://localhost:3000/panel
```

11. En Chromium, abre las herramientas de desarrollo, la pestaña Aplicación (o Almacenamiento) y la cookie `sid` de `localhost`. Comprueba que la marca `HttpOnly` está activa. En la consola escribe `document.cookie` y confirma que `sid` no aparece.

### Resultado esperado

La primera petición del paso 10 devuelve `303` hacia `/login`:

```text
HTTP/1.1 303 See Other
Location: /login
```

El login devuelve `303` hacia `/panel` y una cookie. El valor de `sid` cambia en cada ejecución:

```text
HTTP/1.1 303 See Other
Location: /panel
Set-Cookie: sid=s%3A...; Path=/; Expires=...; HttpOnly; SameSite=Lax
```

Con esa cookie, `/admin` devuelve `403` para `luis`, porque su rol es `lector`:

```text
HTTP/1.1 403 Forbidden
Content-Type: text/html; charset=utf-8
...
<h1>403</h1>
<p>No tienes permiso para ver esta página.</p>
```

Tras el logout, `/panel` vuelve a redirigir a `/login`. Un login con contraseña mala devuelve `401` y el mensaje «Usuario o contraseña incorrectos.», idéntico para un usuario que no existe. El valor de `sid` del login es distinto del que traía la sesión anónima: es el efecto de `regenerate`. Y la respuesta con el usuario inexistente llega mucho antes que la del usuario real: en esta ejecución, unos 2 ms frente a unos 35 ms, porque el hash solo se calcula en el segundo caso.

### Comprobación

- `/tareas` sin sesión redirige a `/login`.
- Un login con contraseña incorrecta devuelve `401`, y el mensaje es el mismo si el usuario no existe.
- La cookie `sid` cambia en el login. Para verlo: `curl -i -c c.txt http://localhost:3000/login` guarda una sesión anónima con `visitas`, luego haz el POST del login con `-b c.txt -c c.txt` y compara los valores de `sid` antes y después.
- `luis` recibe `403` en `/admin`. `ana` recibe `200`.
- Tras el logout, `/panel` redirige a `/login`.
- En `datos/usuarios.js` no aparece ninguna contraseña en claro, solo cadenas que empiezan por `scrypt$`.

### Si falla

- **`Error: Falta SECRETO_SESION`.** Diagnóstico: el servidor se arrancó sin la variable. Arreglo: arráncalo con la sintaxis de tu sistema (paso 8). El secreto nunca va escrito en el código; la unidad 7 lo explica con detalle.
- **El login funciona, pero `/panel` vuelve a `/login`.** Diagnóstico: la cookie no llega en la siguiente petición. En la pestaña Red del navegador, la petición a `/panel` no lleva la cabecera `Cookie`. La causa habitual es `secure: true` sobre `http`. Arreglo: deja `secure: false` en local. Se pasa a `true` solo con HTTPS (HTTP sobre TLS).
- **`TypeError: Cannot read properties of undefined (reading 'usuario')`.** Diagnóstico: `req.session` no existe porque el middleware de sesión se monta después de las rutas que lo usan. Arreglo: monta `app.use(session(...))` antes de `app.get("/login", ...)`.
- **El login con el usuario correcto siempre falla.** Diagnóstico: la contraseña escrita no coincide, o se usa un hash de otra ejecución. Los hashes se generan al arrancar. Arreglo: reinicia el servidor y escribe `clave-ana-prueba` o `clave-luis-prueba` exactamente, sin espacios.

### Variantes

- Corrige la diferencia de tiempo. Cuando el usuario no existe, `verificarHash` no se ejecuta y la respuesta llega antes. Mide las dos situaciones con `curl -w "%{time_total}\n"` y explica qué filtra el tiempo. Arregla comparando siempre contra un hash de referencia.
- Pon `maxAge` a un minuto, entra y espera. Comprueba que `/panel` redirige a `/login` sin cerrar sesión a mano.
- Añade un rol `editor` que pueda crear tareas pero no entrar en `/admin`. Escribe la regla con `requiereRol` y comprueba las tres combinaciones de rol.

## Práctica 4. XSS y CSRF: romper y arreglar

**Ejecución:** con Node 26.13, Express 5.3.0 y Chrome 156, el 28 de noviembre de 2026. Esta práctica es de romper y arreglar: la versión rota es intencionada y solo debe usarse en tu equipo.

### Objetivo

Provocar dos ataques en tu propia aplicación: un XSS (cross-site scripting) almacenado en la lista de tareas y una petición CSRF (falsificación de petición entre sitios) desde otra página local. Ver el daño en el navegador, corregir cada fallo con su medida (escape en la plantilla, cabecera CSP y token CSRF) y comprobar que el mismo ataque ya no funciona.

### Requisitos (software gratuito y versión)

- Node 26 LTS, npm 11 y `npx serve`. Gratuitos.
- Express 5.3, express-session, EJS: los de la práctica 3.
- Chromium 159 con herramientas de desarrollo. Gratuito. Es importante usar el mismo navegador para las dos páginas, porque la prueba depende de sus cookies.
- VS Code y `curl`. Gratuitos.

### Pasos

1. Copia `practica-3` a `desarrollo-web-lab/practica-4`. Inicia sesión como `luis` en la aplicación, como en la práctica 3.
2. **Romper, XSS (secuencias de comandos entre sitios) reflejado.** En `servidor.js`, añade una ruta de búsqueda que devuelve el texto de la URL sin escapar. Marca el bloque con un comentario `VULNERABLE` para no olvidarlo:

```javascript
// VULNERABLE: el texto de la URL se mete tal cual en el HTML.
app.get("/buscar", (req, res) => {
  const q = req.query.q ?? "";
  res.type("html").send(`<p>Resultados para: ${q}</p><p><a href="/panel">Volver</a></p>`);
});
```

Abre `http://localhost:3000/buscar?q=<b>negrita</b>`. La palabra aparece en negrita: el navegador ha interpretado la etiqueta. Un atacante puede poner aquí código ejecutable.

3. **Romper, XSS almacenado.** En `vistas/lista.ejs`, cambia `<%= t.titulo %>` por `<%- t.titulo %>`. El guion de `<%-` es lo que desactiva el escape. Como las tareas se guardan en memoria y se muestran a cualquiera que abra la lista, el ataque se queda guardado.
4. Entra en `/tareas/nueva` y crea una tarea con este título:

```text
<img src="x" onerror="alert('XSS de prueba')">
```

Abre `/tareas`. Debe aparecer la alerta del navegador. Vuelve a abrir la lista: aparece otra vez, porque el código está guardado en el servidor.

5. **Romper, CSRF (falsificación de petición en sitios cruzados).** Crea `desarrollo-web-lab/practica-4/atacante/index.html`. Es una página de otro origen que envía un formulario a la aplicación sin que el usuario lo sepa:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Página de prueba del atacante</title>
</head>
<body>
  <p>Esta página no tiene nada que ver con la aplicación.</p>
  <form id="f" action="http://localhost:3000/tareas" method="post">
    <input type="hidden" name="titulo" value="Tarea puesta por otra web">
  </form>
  <script>document.getElementById("f").submit();</script>
</body>
</html>
```

6. Sirve la carpeta `atacante` en el puerto 4000 con `npx serve -l 4000 atacante` (`-l` funciona con la versión de `serve` de noviembre de 2026; si la tuya no lo acepta, mira su ayuda). Con la sesión de `luis` abierta en Chromium, abre `http://localhost:4000/`. La página envía el formulario sola.
7. Vuelve a `http://localhost:3000/tareas`. Debe aparecer «Tarea puesta por otra web», creada con la sesión de la víctima.
8. **Arreglar XSS.** Restaura `<%= t.titulo %>` en `lista.ejs`. Borra la ruta `/buscar` o cámbiala por la versión escapada del paso 9. Después añade una cabecera de política de contenido (CSP) que impida ejecutar scripts en línea aunque alguna inyección se colara:

```javascript
app.use((req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'",
  );
  next();
});
```

Colócala antes de las rutas. Las vistas de estas prácticas no llevan scripts en línea, así que la política no rompe nada.

9. Escapa también la búsqueda. Añade esta función al principio de `servidor.js` y úsala en `/buscar`:

```javascript
const escapar = (texto) =>
  String(texto).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
```

10. **Arreglar CSRF.** Crea `seguridad/csrf.js`. El token es un valor aleatorio guardado en la sesión. Cada formulario lo lleva en un campo oculto, y el servidor rechaza cualquier escritura que no lo traiga. El atacante no puede leer la página de la aplicación, así que no conoce el token.

```javascript
import { randomBytes, timingSafeEqual } from "node:crypto";

export function generarToken(req) {
  if (!req.session.csrf) {
    req.session.csrf = randomBytes(32).toString("hex");
  }
  return req.session.csrf;
}

export function protegerCsrf(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();

  const esperado = req.session.csrf ?? "";
  const recibido = String(req.body?._csrf ?? "");
  const a = Buffer.from(recibido);
  const b = Buffer.from(esperado);

  if (!esperado || a.length !== b.length || !timingSafeEqual(a, b)) {
    return res.status(403).render("error", {
      codigo: 403,
      mensaje: "Petición rechazada: el token CSRF no es válido.",
    });
  }
  next();
}
```

11. En `servidor.js`, después de `app.use(session(...))` y antes de las rutas, añade:

```javascript
import { generarToken, protegerCsrf } from "./seguridad/csrf.js";

app.use((req, res, next) => {
  res.locals.csrf = generarToken(req);
  next();
});
app.use(protegerCsrf);
```

12. En cada formulario que hace POST (`nueva.ejs`, `login.ejs` y el de logout de `panel.ejs`), añade dentro del `<form>`:

```html
<input type="hidden" name="_csrf" value="<%= csrf %>">
```

13. Repite el ataque del paso 5 con la sesión abierta. La página del atacante ya no crea nada. Comprueba que `/tareas` no muestra la tarea nueva.
14. Repite con `curl`, que es lo que se hace en la práctica 6 para las APIs:

```text
curl -i -b cookies.txt -X POST -d "titulo=Sin token" http://localhost:3000/tareas
curl -s -b cookies.txt http://localhost:3000/tareas/nueva | grep _csrf
```

Sustituye el valor del segundo resultado por el token real en una tercera petición con `-d "titulo=Con token&_csrf=VALOR"`.

### Resultado esperado

**Versión rota.** En el paso 4, al cargar `/tareas`, aparece el cuadro de alerta «XSS de prueba». En el paso 7, aparece la tarea «Tarea puesta por otra web» sin que el usuario haya escrito nada.

**Versión corregida.** Con `<%=` y la CSP, el mismo título aparece como texto literal: `<img src="x" onerror="alert('XSS de prueba')">`, sin alerta. Con el escape quitado y solo la CSP puesta (primera variante), la consola de Chrome 156 muestra este aviso y el `onerror` no se ejecuta: `Executing inline event handler violates the following Content Security Policy directive 'script-src 'self''. Either the 'unsafe-inline' keyword, a hash ('sha256-...'), or a nonce ('nonce-...') is required to enable inline execution. [...] The action has been blocked.` Con el escape puesto, el título ya no es una etiqueta y no hay nada que bloquear, así que no aparece ningún aviso.

Con `/buscar?q=<b>negrita</b>`, la página muestra la etiqueta como texto, no en negrita.

Con el paso 14:

```text
HTTP/1.1 403 Forbidden
Content-Type: text/html; charset=utf-8
...
<p>Petición rechazada: el token CSRF no es válido.</p>
```

Con el token correcto, la respuesta es `303` hacia `/tareas`.

La cabecera de la CSP aparece en cualquier respuesta: `curl -i http://localhost:3000/login` la muestra junto a las demás.

### Comprobación

- Con la versión rota, el payload se ejecuta en `/tareas`. Con la corregida, no.
- La cookie `sid` tiene `HttpOnly`, así que `document.cookie` no la muestra. El ataque CSRF no necesita leerla: le basta con que el navegador la envíe.
- Una petición POST sin `_csrf` devuelve `403`. Con el token correcto, `303`.
- La página del atacante no crea tareas tras la corrección.
- `/buscar` con etiquetas escapadas muestra el texto literal.

### Si falla

- **La alerta sigue apareciendo tras cambiar a `<%=`.** Diagnóstico: el navegador conserva una copia antigua, o el servidor no se reinició. Arreglo: recarga sin caché (Ctrl+Mayús+R en Windows y Linux, Cmd+Mayús+R en macOS `[comprobar atajo]`) y comprueba que la vista se guardó.
- **El ataque CSRF no crea la tarea, con la versión rota.** Diagnóstico: la cookie no se envía desde `localhost:4000`. Los puertos no cuentan para SameSite, así que `localhost:3000` y `localhost:4000` son el mismo sitio y la cookie `Lax` sí viaja. Si no viaja, mira la pestaña Red de la página del atacante: la petición POST debe llevar la cabecera `Cookie`. Arreglo: sirve el atacante desde `localhost`, no desde `127.0.0.1`, que es otro host. En esta ejecución, con Chrome 156, el ataque desde `localhost:4000` creó la tarea con la cookie `Lax`.
- **Todos los formularios devuelven `403` tras el paso 10.** Diagnóstico: el campo `_csrf` no llega, o la comprobación se monta antes de `express.urlencoded`. En la pestaña Red, el cuerpo de la petición no contiene `_csrf`. Arreglo: el orden debe ser sesión, luego el token en `res.locals`, luego `protegerCsrf`, y luego las rutas. Y cada formulario debe llevar el campo oculto.

### Variantes

- Quita solo el escape, con la CSP puesta, y comprueba que el `onerror` no se ejecuta. Después quita solo la CSP, con el escape puesto, y comprueba que el resultado es el mismo. La defensa se pone en capas porque ninguna capa es perfecta sola.
- Cambia `sameSite` a `strict` y repite el ataque desde `localhost:4000`. Comprueba que tampoco separa puertos. Anota qué sí separa: otro sitio registrable, no otro puerto.
- Lee la cabecera `Origin` de la petición del atacante en la pestaña Red. Piensa en cómo usaría el servidor esa cabecera como defensa adicional. No sustituye al token `[comprobar]`.

## Práctica 5. Subida de ficheros segura

**Ejecución:** con Node 26.13, Express 5.3.0 y multer 2.5.0, el 28 de noviembre de 2026. Esta práctica también es de romper y arreglar: la versión rota es intencionada y solo debe usarse en tu equipo.

### Objetivo

Aceptar una imagen de perfil y tratarla como un dato no fiable. Primero romper: guardar lo que llega con su nombre original dentro de la carpeta pública, y ver cómo un HTML subido se ejecuta en tu origen. Después arreglar: limitar tamaño, comprobar el contenido real del fichero (no su extensión ni el tipo que declara el navegador), guardarlo fuera de la carpeta pública con nombre generado y servirlo con cabeceras que impidan interpretarlo como otra cosa.

### Requisitos (software gratuito y versión)

- Node 26 LTS, npm 11 y Express 5.3. Gratuitos.
- multer, rama 2 (2.5.0 en esta ejecución). Gratuito, MIT.
- Chromium 159 y `curl`. Gratuitos.
- Dos ficheros de prueba que creas tú: una imagen PNG (gráficos de red portátiles) real de menos de 2 MB (cualquier imagen propia, o una creada con un editor gratuito como GIMP `[comprobar]`) y un fichero de texto llamado `prueba.html` con este contenido: `<!DOCTYPE html><script>alert("Ejecutado desde la subida")</script>`.
- Un tercer fichero, `falso.png`, que es texto plano renombrado con extensión `.png`.

### Pasos

1. Copia `practica-4` a `desarrollo-web-lab/practica-5`. Dentro de la copia, ejecuta `npm install multer` y crea la carpeta `publico/subidas/`.
2. **Romper.** Crea `rutas/perfil.js` con la versión insegura. Guarda el fichero en `publico/subidas` con su nombre original, sin mirar qué contiene:

```javascript
// VULNERABLE: nombre y destino elegidos por el cliente, sin comprobar el contenido.
import express from "express";
import multer from "multer";
import path from "node:path";
import { requiereSesion } from "../middleware/permisos.js";

const subida = multer({
  storage: multer.diskStorage({
    destination: path.join(import.meta.dirname, "..", "publico", "subidas"),
    filename: (req, file, cb) => cb(null, file.originalname),
  }),
});

const router = express.Router();
router.get("/", requiereSesion, (req, res) => res.render("perfil"));
router.post("/", requiereSesion, subida.single("foto"), (req, res) => {
  res.type("text").send(`Guardado en /subidas/${req.file.originalname}`);
});
export default router;
```

Monta la ruta en `servidor.js` con `app.use("/perfil", rutasPerfil);`, importándola antes, y colócala justo antes de `app.use(protegerCsrf);`, no después. El `protegerCsrf` de la práctica 4 mira `req.body._csrf`, y en un formulario `multipart` ese campo aún no está leído hasta que pasa multer: montada después, la ruta devuelve `403` siempre, también con un token correcto. Añade además un formulario simple en `vistas/perfil.ejs` con `enctype="multipart/form-data"`, un campo `<input type="file" name="foto">` y el campo oculto `_csrf` de la práctica 4. La ruta rota no valida el token.

3. Inicia sesión como `luis` en Chromium. Abre `/perfil` y sube `prueba.html`. El servidor responde «Guardado en /subidas/prueba.html».
4. Abre `http://localhost:3000/subidas/prueba.html`. Debe aparecer la alerta «Ejecutado desde la subida». El navegador ha tratado el fichero como una página de tu propio origen.
5. **Arreglar.** Sustituye `rutas/perfil.js` por esta versión. Los cambios importantes son: la memoria en lugar del disco, el límite de tamaño, la comprobación de la firma del fichero, el nombre generado y el orden en que se valida el token CSRF.

```javascript
import express from "express";
import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { requiereSesion } from "../middleware/permisos.js";
import { protegerCsrf } from "../seguridad/csrf.js";
import { detectarImagen } from "../seguridad/imagenes.js";

const ALMACEN = path.join(import.meta.dirname, "..", "almacen_privado");
const subida = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
});

const router = express.Router();

router.get("/", requiereSesion, (req, res) => {
  res.render("perfil", { usuario: req.session.usuario, tieneFoto: Boolean(req.session.foto) });
});

router.post(
  "/",
  requiereSesion,
  subida.single("foto"),
  protegerCsrf,
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).render("error", { codigo: 400, mensaje: "No has elegido ningún fichero." });
      }
      const firma = detectarImagen(req.file.buffer);
      if (!firma) {
        return res.status(415).render("error", {
          codigo: 415,
          mensaje: "Solo se aceptan imágenes PNG o JPEG.",
        });
      }
      const nombre = `${randomUUID()}${firma.extension}`;
      await writeFile(path.join(ALMACEN, nombre), req.file.buffer, { flag: "wx" });
      req.session.foto = nombre;
      res.redirect(303, "/perfil");
    } catch (err) {
      next(err);
    }
  },
);

router.get("/foto", requiereSesion, (req, res) => {
  if (!req.session.foto) {
    return res.status(404).render("error", { codigo: 404, mensaje: "Todavía no tienes foto." });
  }
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Security-Policy", "default-src 'none'");
  res.sendFile(path.join(ALMACEN, req.session.foto));
});

export default router;
```

6. Crea `seguridad/imagenes.js`. La firma es la secuencia de bytes que abre cada formato. El tipo que declara el navegador (`Content-Type` de la parte del formulario) lo escribe el cliente y no se fía:

```javascript
const FIRMAS = [
  { extension: ".png", bytes: [0x89, 0x50, 0x4e, 0x47] },
  { extension: ".jpg", bytes: [0xff, 0xd8, 0xff] },
];

export function detectarImagen(buffer) {
  return FIRMAS.find((f) => f.bytes.every((b, i) => buffer[i] === b)) ?? null;
}
```

7. Crea la carpeta `almacen_privado/` en la raíz del proyecto, al lado de `publico/`. Borra `publico/subidas/` y su contenido. Nada de lo subido debe quedar donde el servidor sirve ficheros estáticos.
8. En `servidor.js`, añade en el manejador de errores el caso del límite de tamaño. Multer lanza un error con `code` igual a `LIMIT_FILE_SIZE`:

```javascript
app.use((err, req, res, next) => {
  const codigo = err.code === "LIMIT_FILE_SIZE" ? 413 : 500;
  if (codigo === 500) console.error(err);
  res.status(codigo).render("error", {
    codigo,
    mensaje: codigo === 413 ? "La imagen pasa de 2 MB." : "Algo ha fallado en el servidor.",
  });
});
```

9. Prueba las cinco situaciones. Con el navegador, como `luis`: sube `prueba.html` (debe responder 415), una PNG real (debe redirigir a `/perfil`), `falso.png` (debe responder 415) y una imagen de más de 2 MB (debe responder 413). Después, con `curl` y la cookie de sesión, intenta una subida sin token:

```text
curl -i -b cookies.txt -F "foto=@prueba.html" http://localhost:3000/perfil
curl -i -b cookies.txt -F "foto=@foto.png" -F "_csrf=VALOR" http://localhost:3000/perfil
curl -i -b cookies.txt http://localhost:3000/perfil/foto
```

10. Abre `http://localhost:3000/subidas/prueba.html`. Ahora no existe: la carpeta pública no tiene nada subido. Comprueba en `almacen_privado/` que los nombres son UUID (identificador único universal) con extensión `.png`, nunca el original.

### Resultado esperado

**Versión rota.** Paso 4: aparece la alerta «Ejecutado desde la subida». La respuesta de la subida es texto plano con la ruta guardada.

**Versión corregida.** El paso 9 produce estas respuestas de estado:

```text
HTTP/1.1 415 Unsupported Media Type     (prueba.html y falso.png)
HTTP/1.1 303 See Other                  (PNG real; Location: /perfil)
HTTP/1.1 413 Payload Too Large          (imagen de más de 2 MB)
HTTP/1.1 403 Forbidden                  (sin _csrf)
```

El texto del estado lo pone Node: en 26.13 es `Payload Too Large` para el 413 (el nombre actual en la IANA es `Content Too Large`). El código es el que importa. Con una imagen de más de 1 MB, `curl -i` muestra antes una línea `HTTP/1.1 100 Continue`: es curl pidiendo permiso para enviar el cuerpo, y el estado real es el que viene después.

La foto, con la sesión:

```text
HTTP/1.1 200 OK
Content-Type: image/png
X-Content-Type-Options: nosniff
Content-Security-Policy: default-src 'none'
...
```

En `almacen_privado/` aparece un fichero con un nombre como `3f2a9c1e-....png`, y ninguna subida rechazada deja rastro.

### Comprobación

- Ninguna subida rechazada aparece en `almacen_privado/`. La comprobación del token va después de multer, pero antes de escribir.
- Abrir `/subidas/prueba.html` no ejecuta nada. En la versión corregida, la ruta devuelve `404`.
- Los nombres de fichero en el servidor son UUID, nunca el nombre original.
- Una imagen de más de 2 MB devuelve `413` y no se guarda.
- Sin sesión, `/perfil/foto` redirige a `/login`.

### Si falla

- **Toda subida devuelve `403` aunque lleve el token.** Diagnóstico: el `protegerCsrf` global de la práctica 4 se ejecuta antes que multer, y en un cuerpo `multipart` no encuentra `_csrf`. Arreglo: monta `app.use("/perfil", rutasPerfil);` antes de `app.use(protegerCsrf);`, para que la comprobación del token la haga la propia ruta, después de multer.
- **`GET /perfil` devuelve `404`.** Diagnóstico: la versión rota solo declaraba `POST`. Arreglo: añade `router.get("/", requiereSesion, (req, res) => res.render("perfil"));`, como en el código del paso 2.
- **`Error: ENOENT: no such file or directory, open '...almacen_privado/...'`.** Diagnóstico: la carpeta no existe. Arreglo: créala en la raíz del proyecto (paso 7).
- **La subida devuelve `403` aunque el token sea correcto.** Diagnóstico: `req.body` aún no está leído cuando se comprueba el token. El campo `_csrf` viaja en un formulario `multipart`, y solo `multer` lo parsea. Arreglo: el orden dentro de la ruta debe ser sesión, luego `subida.single("foto")`, luego `protegerCsrf`, y luego el manejador. Si pones `protegerCsrf` antes de multer, siempre fallará.
- **Una imagen de más de 2 MB devuelve `500` en lugar de `413`.** Diagnóstico: el manejador de errores no reconoce `err.code === "LIMIT_FILE_SIZE"`, o está montado antes de la ruta, que es el orden incorrecto. En la consola aparece el error completo. Arreglo: mueve el manejador de errores al final de `servidor.js`, después de todas las rutas.

### Variantes

- Asocia la foto al usuario guardándola en un mapa por `id` en lugar de `req.session.foto`. Comprueba que una segunda sesión no puede ver la foto de la primera. Esa es la autorización: la identidad decide qué fichero se devuelve.
- Revisa en la versión rota qué pasaría con un nombre como `../../servidor.js`. No lo pruebes en el laboratorio: explícalo en el informe. Por eso el nombre del servidor se genera y nunca se toma del cliente. En la ejecución, multer 2.5.0 recortó ese nombre a `servidor.js` y la ruta no salió de la carpeta de subidas: la protección es de la librería, no de este código, y el cliente sigue eligiendo el nombre.
- Añade una biblioteca de procesado de imágenes que elimine los metadatos EXIF de la foto antes de guardarla `[comprobar]`. Está fuera del alcance de esta práctica; es para leer.

## Práctica 6. API con validación y errores consistentes, probada con curl

**Ejecución:** con Node 26.13, Express 5.3.0 y curl 8.22, el 28 de noviembre de 2026. En la última parte se rompe la validación a propósito.

### Objetivo

Construir una API JSON de tareas bajo `/api/tareas`. Validar cada entrada a mano, devolver los códigos de estado que corresponden, usar un único formato de error y paginar la lista. Al terminar sabrás decidir entre `400` y `422`, por qué `201` lleva `Location` y qué pasa cuando falta la validación.

### Requisitos (software gratuito y versión)

- Node 26 LTS y npm 11. Gratuito.
- Express 5.3. Gratuito, MIT. No hace falta ninguna biblioteca de validación: la validación se escribe a mano para que la veas.
- `curl`. En Windows, usa `curl.exe` (en PowerShell 5.1, `curl` es un alias de otro comando).
- VS Code. Gratuito.

### Pasos

1. Crea `desarrollo-web-lab/practica-6`, con `npm init -y`, `npm pkg set type=module` y `npm install express@5`.
2. Escribe `servidor.js`. Lee el cuerpo como JSON con un límite de 10 kB, guarda las tareas en memoria y define las rutas y los manejadores de error al final:

```javascript
import express from "express";

const app = express();
const PUERTO = 3000;
const PRIORIDADES = ["baja", "media", "alta"];

app.use(express.json({ limit: "10kb" }));

const tareas = [
  { id: 1, titulo: "Leer la unidad 4", prioridad: "alta", hecha: false },
  { id: 2, titulo: "Repasar HTTP", prioridad: "media", hecha: true },
];
let siguienteId = 3;

function error(res, estado, codigo, mensaje, campos = []) {
  return res.status(estado).json({ error: { codigo, mensaje, campos } });
}

function validarTarea(cuerpo) {
  const campos = [];
  if (typeof cuerpo.titulo !== "string" || cuerpo.titulo.trim().length < 3) {
    campos.push({ campo: "titulo", motivo: "Debe ser un texto de al menos 3 caracteres." });
  } else if (cuerpo.titulo.length > 120) {
    campos.push({ campo: "titulo", motivo: "No puede pasar de 120 caracteres." });
  }
  if (!PRIORIDADES.includes(cuerpo.prioridad)) {
    campos.push({ campo: "prioridad", motivo: `Debe ser una de: ${PRIORIDADES.join(", ")}.` });
  }
  return campos;
}

app.get("/api/tareas", (req, res) => {
  const pagina = Number(req.query.pagina ?? 1);
  const limite = Number(req.query.limite ?? 10);
  if (!Number.isInteger(pagina) || pagina < 1 || !Number.isInteger(limite) || limite < 1 || limite > 50) {
    return error(res, 400, "PAGINACION_NO_VALIDA", "pagina debe ser 1 o más, y limite, entre 1 y 50.");
  }
  const inicio = (pagina - 1) * limite;
  res.json({
    datos: tareas.slice(inicio, inicio + limite),
    pagina,
    limite,
    total: tareas.length,
  });
});

app.get("/api/tareas/:id", (req, res) => {
  const tarea = tareas.find((t) => t.id === Number(req.params.id));
  if (!tarea) return error(res, 404, "NO_ENCONTRADA", "No existe una tarea con ese id.");
  res.json(tarea);
});

app.post("/api/tareas", (req, res) => {
  if (req.body === undefined) {
    return error(res, 415, "TIPO_NO_SOPORTADO", "Envía el cuerpo como application/json.");
  }
  const campos = validarTarea(req.body);
  if (campos.length > 0) {
    return error(res, 422, "VALIDACION", "Hay datos que no son válidos.", campos);
  }
  const tarea = {
    id: siguienteId++,
    titulo: req.body.titulo.trim(),
    prioridad: req.body.prioridad,
    hecha: false,
  };
  tareas.push(tarea);
  res.status(201).location(`/api/tareas/${tarea.id}`).json(tarea);
});

app.delete("/api/tareas/:id", (req, res) => {
  const indice = tareas.findIndex((t) => t.id === Number(req.params.id));
  if (indice === -1) return error(res, 404, "NO_ENCONTRADA", "No existe una tarea con ese id.");
  tareas.splice(indice, 1);
  res.status(204).end();
});

app.use((req, res) => {
  error(res, 404, "RUTA_NO_EXISTE", "No existe esa ruta.");
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return error(res, 400, "JSON_NO_VALIDO", "El cuerpo no es JSON válido.");
  }
  if (err.type === "entity.too.large") {
    return error(res, 413, "DEMASIADO_GRANDE", "El cuerpo supera 10 kB.");
  }
  console.error(err);
  return error(res, 500, "ERROR_INTERNO", "Error inesperado en el servidor.");
});

app.listen(PUERTO, () => {
  console.log(`API en http://localhost:${PUERTO}`);
});
```

3. Arranca con `node --watch servidor.js`.
4. Lanza las peticiones de la tabla siguiente, una por una, y anota el código de estado y el cuerpo de cada una. En Windows, usa `curl.exe` y las comillas dobles escapadas (ver «Si falla»).

| Petición | Qué quieres comprobar |
| --- | --- |
| `curl -i http://localhost:3000/api/tareas` | Lista por defecto |
| `curl -i "http://localhost:3000/api/tareas?pagina=2&limite=1"` | Paginación |
| `curl -i "http://localhost:3000/api/tareas?limite=500"` | Límite fuera de rango |
| `curl -i http://localhost:3000/api/tareas/99` | Recurso inexistente |
| `curl -i -X POST -H "Content-Type: application/json" -d '{"titulo":"Probar curl","prioridad":"alta"}' http://localhost:3000/api/tareas` | Creación correcta |
| `curl -i -X POST -H "Content-Type: application/json" -d '{"titulo":"ab","prioridad":"urgente"}' http://localhost:3000/api/tareas` | Validación con dos campos mal |
| `curl -i -X POST -H "Content-Type: application/json" -d '{"titulo":' http://localhost:3000/api/tareas` | JSON roto |
| `curl -i -X POST -d "titulo=hola" http://localhost:3000/api/tareas` | Tipo de contenido no soportado |
| `curl -i -X DELETE http://localhost:3000/api/tareas/1` | Borrado sin cuerpo |

5. **Romper.** En `servidor.js`, comenta la línea `const campos = validarTarea(req.body);` y las tres que siguen hasta el `if`. Deja la creación tal cual, con `req.body.titulo.trim()`. Repite: `curl -i -X POST -H "Content-Type: application/json" -d '{"titulo":42,"prioridad":"alta"}' http://localhost:3000/api/tareas`.
6. Mira la respuesta y la consola. Después quita el comentario y deja la validación como estaba. Vuelve a probar el paso 5.
7. **Opcional, para ver la diferencia de entornos.** Arranca con `NODE_ENV=production` (Linux y macOS) o `$env:NODE_ENV="production"` (PowerShell) y repite la petición del paso 5 con la versión rota. Compara si la traza aparece o no en la respuesta: con el manejador de errores del final no aparece en ningún entorno, y ese es el resultado que debes ver. Para ver la diferencia de verdad, comenta ese manejador (el último `app.use`, el de cuatro parámetros), repite la petición sin `NODE_ENV` y luego con `NODE_ENV=production`, y compara las dos páginas HTML.

### Resultado esperado

Lista por defecto:

```text
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"datos":[{"id":1,...},{"id":2,...}],"pagina":1,"limite":10,"total":2}
```

Creación correcta:

```text
HTTP/1.1 201 Created
Location: /api/tareas/3
Content-Type: application/json; charset=utf-8

{"id":3,"titulo":"Probar curl","prioridad":"alta","hecha":false}
```

Validación con dos campos mal:

```text
HTTP/1.1 422 Unprocessable Entity
Content-Type: application/json; charset=utf-8

{"error":{"codigo":"VALIDACION","mensaje":"Hay datos que no son válidos.","campos":[{"campo":"titulo","motivo":"Debe ser un texto de al menos 3 caracteres."},{"campo":"prioridad","motivo":"Debe ser una de: baja, media, alta."}]}}
```

JSON roto, `400`, con `codigo` igual a `JSON_NO_VALIDO`. Tipo de contenido no soportado, `415`, con `codigo` igual a `TIPO_NO_SOPORTADO`. Recurso inexistente, `404`, con `codigo` igual a `NO_ENCONTRADA`. Borrado, `204` sin cuerpo. El texto de los estados lo pone Node: en 26.13, `Unprocessable Entity` para el 422 y `Payload Too Large` para el 413. Un cuerpo `null` también devuelve `400 JSON_NO_VALIDO`, porque `express.json` solo acepta objetos y listas; con `[]` pasa el análisis y la validación responde `422`.

Con la versión rota del paso 5, la creación devuelve `500` con el cuerpo `{"error":{"codigo":"ERROR_INTERNO","mensaje":"Error inesperado en el servidor.","campos":[]}}`. Es JSON, no HTML, porque el manejador de errores del final de `servidor.js` recoge el fallo. La traza no sale al cliente, ni en desarrollo ni en producción: queda en la consola de Node (`TypeError: req.body.titulo.trim is not a function`). Esa es la protección que da un manejador propio.

El contraste entre entornos solo aparece si quitas ese manejador, y es la variante de esta práctica: sin él, la misma petición devuelve una página HTML. En desarrollo, esa página incluye el `TypeError` con la traza y las rutas de tus ficheros; con `NODE_ENV=production`, solo dice `Internal Server Error`. Por eso el paso 7 no muestra ninguna diferencia con el manejador puesto: es lo que debe pasar.

### Comprobación

- Todos los errores tienen la misma forma: `error.codigo`, `error.mensaje` y `error.campos`. Ninguno devuelve HTML.
- La creación devuelve `201` y la cabecera `Location` con la URL del recurso.
- `limite=500` devuelve `400`. El límite máximo de 50 se aplica de verdad.
- Un JSON roto devuelve `400`, no `500`.
- Un cuerpo con tipo de contenido distinto devuelve `415`.
- Con la versión rota, la creación con `titulo` numérico devuelve `500`, y con la corregida devuelve `422`.

### Si falla

- **PowerShell 5.1 devuelve una tabla de datos o pide otro comando.** Diagnóstico: `curl` es un alias de `Invoke-WebRequest` en Windows PowerShell 5.1. Arreglo: usa `curl.exe`. Si las comillas se rompen, guarda el JSON en un fichero `cuerpo.json` y usa `-d @cuerpo.json`. Así no dependes del escapado.
- **Todas las peticiones POST devuelven `415`.** Diagnóstico: falta la cabecera `-H "Content-Type: application/json"`. En la respuesta, el campo `codigo` es `TIPO_NO_SOPORTADO`. Arreglo: añade la cabecera.
- **`JSON_NO_VALIDO` en una petición que parece correcta.** Diagnóstico: las comillas son tipográficas, copiadas de un procesador de texto, o se usaron comillas simples dentro de `cmd`. Arreglo: escribe el JSON en `cuerpo.json` con un editor de código y pásalo con `-d @cuerpo.json`.

### Variantes

- Añade `PATCH /api/tareas/:id` que acepte solo el campo `hecha` como booleano. Responde `422` si llega otro tipo y `404` si el `id` no existe. Compara con `PUT` en cuanto a idempotencia.
- Envía el mismo `POST` de creación dos veces seguidas. Comprueba que se crean dos tareas con ids distintos. Explica por qué `POST` no es idempotente y qué cambiaría si la API usara un identificador que el cliente pone.
- Envía un cuerpo de más de 10 kB (puedes generarlo con un bucle del shell) y comprueba que recibes `413` con `codigo` igual a `DEMASIADO_GRANDE`.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
