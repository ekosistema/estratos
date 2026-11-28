---
title: "Programación en servidor · Resumen técnico, parte 2"
description: "Seguridad del servidor con cada ataque demostrado antes de su medida: contraseñas, sesiones, CSRF, XSS, SQL, subidas, rutas, CORS, correo y una primera API REST con errores consistentes."
section: servidor
unit: programacion
unit_n: 4
kind: tecnico
order: 40
revision: 2026-11
estado: borrador
parte: 2
ejecutado: parcial
entorno: "Node 26.13, Express 5.3.0, curl 8.22, noviembre de 2026"
tags:
  - seguridad
  - node
  - express
  - sql
  - sesiones
  - api
  - ficheros
---

# Programación en servidor · Resumen técnico, parte 2

> **Estado de la prueba.** El código está en módulos ES, como el resto de la unidad (`npm pkg set type=module`).
> El 28 de noviembre de 2026 se comprobó que los treinta y un bloques de JavaScript son módulos válidos y se
> ejecutaron con Node 26.13 y Express 5.3.0 el hash con `scrypt`, el escape, las cabeceras, el límite de
> tasa, CORS (intercambio de recursos entre orígenes), el recorrido de rutas y el límite de tamaño del cuerpo; sus salidas son reales. La sesión, el
> CSRF (falsificación de petición en sitios cruzados), la subida de ficheros y la API (interfaz de programación de aplicaciones) se ejecutaron en los [laboratorios](Programacion_Laboratorio.md) con
> código equivalente. Siguen sin ejecutarse aquí los pasos que usan PostgreSQL con la tabla `usuarios`
> (2.5, 2.6, 3.6), el envío de correo (2.12) y el caso de los enlaces simbólicos (2.13): sus salidas son
> esperadas y así están marcadas.
>
> **Cómo usar este documento.** Es la segunda mitad del resumen técnico. La primera parte
> ([Programacion_Tecnico_Parte1.md](Programacion_Tecnico_Parte1.md)) cubre HTTP (protocolo de transferencia de hipertexto), enrutado, plantillas,
> cookies básicas, sesiones básicas y middleware; aquí se usan esos conceptos sin repetirlos. Cada medida
> aparece después del ataque que evita.

## Mapa del documento

1. [Fundamentos y modelo mental](#1-fundamentos-y-modelo-mental)
2. [Sintaxis, tablas y API](#2-sintaxis-tablas-y-api): hash, sesiones, CSRF, XSS (secuencias de comandos entre sitios), SQL (lenguaje de consulta estructurado), validación,
   subidas, cabeceras, límite de tasa, configuración, CORS, correo, rutas y API REST (transferencia de estado representacional)
3. [Procedimientos paso a paso](#3-procedimientos-paso-a-paso)
4. [Decisiones técnicas](#4-decisiones-técnicas)
5. [Errores frecuentes y diagnóstico](#5-errores-frecuentes-y-diagnóstico)
6. [Perspectiva profesional](#6-perspectiva-profesional)
7. [Para profundizar](#7-para-profundizar)
8. [Anexo: equivalencias con PHP, Python y Java](#8-anexo-equivalencias-con-php-python-y-java)

---

## 1. Fundamentos y modelo mental

### 1.1 Identificación, autenticación y autorización

Son tres preguntas distintas, y el código de principiantes suele mezclarlas en una sola comprobación.

- **Identificación.** El cliente dice quién es. Un campo `email` identifica, pero no prueba nada.
- **Autenticación.** El servidor comprueba una prueba (contraseña, código, certificado). Responde a
  «¿eres tú?».
- **Autorización.** Con la identidad probada, el servidor decide si puedes hacer esta acción concreta.
  Responde a «¿puedes hacer esto?».

```js
const email = req.body.email;                                  // identificación: no es prueba
const usuario = await autenticar(email, req.body.contrasena);  // autenticación
if (!usuario) return res.status(401).send('Credenciales no válidas');
if (usuario.rol !== 'admin') return res.status(403).send('Sin permiso'); // autorización
```

**Síntoma de confundirlas.** Un panel de administración que solo comprueba que hay sesión. Un usuario
normal cambia la URL (localizador uniforme de recursos) a `/admin/usuarios` y lo ve todo. El login funciona: falta la autorización. El
código de estado separa ambos casos: 401 significa «no te has probado»; 403, «sé quién eres y no puedes».

### 1.2 Cómo se demuestra cada medida

Cada medida de la sección 2 sigue tres pasos: **roto** (petición o código que produce el fallo, con su
salida), **arreglado** (el cambio mínimo) y **probado** (la misma petición, que ahora falla como debe).
Si una medida no se puede demostrar rota, no se enseña como medida.

### 1.3 Entorno y esqueleto común

Los ejemplos usan Node 26 LTS (soporte a largo plazo), Express 5.3, PostgreSQL 19 con el driver `pg` y `curl`. Express 5 incluye
`express.urlencoded` y `express.json`; `express-session`, `multer` y `nodemailer` son paquetes aparte
`[comprobar versión]`. Un cambio de Express 5 afecta a este documento: `req.body` vale `undefined` si nadie
ha leído el cuerpo, no `{}`.

```js
// app.js: esqueleto común. Cada apartado añade o cambia una parte.
import express from 'express';
const app = express();

app.use(express.urlencoded({ extended: false })); // formularios
app.use(express.json({ limit: '10kb' }));          // JSON de la API, con límite explícito

// ...rutas de cada apartado...

app.listen(3000, () => console.log('Escuchando en http://localhost:3000'));
```

---

## 2. Sintaxis, tablas y API

### 2.1 Hash de contraseñas

**El ataque.** Guardar la contraseña en claro. Si la tabla se filtra, el atacante tiene las contraseñas,
y como se repiten entre sitios, también las de otros servicios.

```sql
-- Vulnerable: la contraseña se guarda en claro
INSERT INTO usuarios (email, contrasena) VALUES ('ana@ejemplo.es', 'hunter2');
```

**El intento habitual.** SHA (algoritmo de resumen seguro)-256 sin sal tampoco sirve. Misma entrada, misma salida:

```js
import crypto from 'node:crypto';
const sha256 = (texto) => crypto.createHash('sha256').update(texto).digest('hex');
console.log(sha256('hunter2') === sha256('hunter2')); // dos usuarios iguales, mismo hash
```

Salida esperada: `true`. Un atacante precalcula los hashes de contraseñas comunes una vez y
los compara con todo el volcado; y SHA-256 es rápido a propósito, lo que juega a favor de quien ataca.

**La medida.** Una **sal** aleatoria por usuario (dos contraseñas iguales dan hashes distintos), un
**algoritmo lento y con memoria** y una **comparación en tiempo constante**.

```js
// hash.js: contraseñas con scrypt, incluido en Node
import crypto from 'node:crypto';
import { promisify } from 'node:util';
const scrypt = promisify(crypto.scrypt);

// Devuelve scrypt$sal$hash, una cadena lista para una columna de texto
async function generarHash(contrasena) {
  const sal = crypto.randomBytes(16);
  const derivada = await scrypt(contrasena, sal, 64);
  return `scrypt$${sal.toString('hex')}$${derivada.toString('hex')}`;
}

async function verificarContrasena(contrasena, guardado) {
  const [, salHex, hashHex] = guardado.split('$');
  const esperado = Buffer.from(hashHex, 'hex');
  const calculado = await scrypt(contrasena, Buffer.from(salHex, 'hex'), esperado.length);
  return crypto.timingSafeEqual(calculado, esperado); // no se detiene en el primer byte distinto
}

export { generarHash, verificarContrasena };
```

La sal viaja dentro del valor guardado, así no hace falta columna aparte. Los parámetros de coste de
`scrypt` se pueden subir, pero hay que subir también el límite de memoria (sección 5.3).

**Decisión.** Usa un algoritmo pensado para contraseñas (scrypt, argon2id o bcrypt) con sal por usuario;
SHA-256 sirve para integridad de ficheros, no para contraseñas. Con SHA-256, una filtración entrega todas
las cuentas que repiten clave.

### 2.2 Sesiones: fijación y cookie de sesión

**El ataque: fijación.** El atacante obtiene un identificador anónimo (`sid=ABC`), consigue que la víctima
lo use (enlace o cookie colocada desde un subdominio) y espera a que inicie sesión. Si el servidor no cambia
el identificador al autenticar, `ABC` queda autenticado y el atacante lo usa.

```js
// Vulnerable: el id de sesión es el mismo antes y después del login
app.post('/login', async (req, res) => {
  const usuario = await autenticar(req.body.email, req.body.contrasena);
  if (!usuario) return res.status(401).send('Credenciales no válidas');
  req.session.usuarioId = usuario.id; // ¡sin regenerate!
  res.redirect(303, '/panel');
});
```

**La medida.** Regenerar el identificador al autenticar y configurar la cookie.

```js
import session from 'express-session'; // [comprobar versión]

app.use(session({
  secret: process.env.SESION_SECRETO,            // del entorno (2.10), nunca del código
  name: 'sid',
  resave: false,
  saveUninitialized: false,                      // no crear sesión a visitantes anónimos
  cookie: {
    httpOnly: true,                              // el JavaScript de la página no la lee
    secure: process.env.NODE_ENV === 'production', // solo por HTTPS en producción
    sameSite: 'lax',                             // no viaja en POST desde otros sitios
    maxAge: 30 * 60 * 1000,                      // 30 minutos
  },
}));

app.post('/login', async (req, res, next) => {
  const usuario = await autenticar(req.body.email, req.body.contrasena);
  if (!usuario) return res.status(401).send('Credenciales no válidas');
  req.session.regenerate((err) => {              // id nuevo: el anterior deja de valer
    if (err) return next(err);
    req.session.usuarioId = usuario.id;
    res.redirect(303, '/panel');
  });
});

app.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {                 // borra la sesión del almacén
    if (err) return next(err);
    res.clearCookie('sid');
    res.redirect(303, '/');
  });
});
```

`SameSite` es una defensa parcial contra CSRF (2.3), no completa. El almacén por defecto, la memoria del
proceso, se pierde al reiniciar y no se comparte entre procesos: su propia documentación lo desaconseja
para producción.

**Decisión.** Regenera el identificador en cada cambio de privilegio (login, cambio de clave, ascenso a
administrador) y guarda en sesión solo el identificador del usuario; si no regeneras, el atacante conserva
el identificador que la víctima usa después de entrar.

### 2.3 CSRF: token de sincronización

**El ataque.** La víctima tiene sesión abierta en `localhost:3000`. Visita `127.0.0.1:8080`, cuya página
contiene un formulario oculto que apunta al banco. El navegador envía la cookie y el servidor cree que
la petición es de la víctima.

```html
<!-- evil.html, servido desde http://127.0.0.1:8080 -->
<form id="f" method="post" action="http://localhost:3000/transferir">
  <input type="hidden" name="destino" value="ES-ATACANTE">
  <input type="hidden" name="importe" value="500">
</form>
<script>document.getElementById('f').submit();</script>
```

```js
// Vulnerable: la transferencia confía solo en la cookie
app.post('/transferir', (req, res) => {
  if (!req.session.usuarioId) return res.status(401).send('Inicia sesión');
  transferir(req.session.usuarioId, req.body.destino, req.body.importe);
  res.redirect(303, '/cuenta');
});
```

Nota de laboratorio: `SameSite` no distingue puertos, así que `localhost` y `localhost:8080` son el mismo
sitio. Por eso la página atacante va en `127.0.0.1`. Con `sameSite: 'lax'`, el navegador no envía la cookie
en este POST y el ataque falla; para verlo romper hay que desactivar `sameSite` durante la prueba.

**La medida.** Un token secreto en la sesión que debe volver en cada escritura. El atacante no puede
leerlo, porque la política de mismo origen le impide leer la página legítima.

```js
import { randomBytes, timingSafeEqual } from 'node:crypto';

function tokenCsrf(req, res, next) {           // un token por sesión, disponible en plantillas
  if (!req.session.csrf) req.session.csrf = randomBytes(32).toString('hex');
  res.locals.csrf = req.session.csrf;
  next();
}

function comprobarCsrf(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  // Sin token en sesión, nada que comparar: se rechaza. Si no, '' coincidiría con ''.
  if (!req.session.csrf) return res.status(403).send('Token CSRF no válido');
  const recibido = Buffer.from(String(req.body?._csrf ?? ''));
  const esperado = Buffer.from(req.session.csrf);
  if (recibido.length !== esperado.length || !timingSafeEqual(recibido, esperado)) {
    return res.status(403).send('Token CSRF no válido');
  }
  next();
}

app.use(tokenCsrf);
app.post('/transferir', comprobarCsrf, (req, res) => { /* ...como antes... */ });
```

El formulario legítimo lleva el campo oculto: `<input type="hidden" name="_csrf" value="${csrf}">`.

**Decisión.** Token sincronizado en cada escritura (POST, PUT, PATCH, DELETE), además de `SameSite`.
`SameSite` reduce el riesgo, pero cualquier navegador o subdominio que lo ignore deja la escritura
abierta. Las APIs que autentican con cabecera `Authorization` no usan cookies y no necesitan esto.

### 2.4 XSS: reflejado, almacenado y de DOM

**El ataque.** Texto del usuario que el navegador interpreta como HTML (lenguaje de marcado de hipertexto) o código, en tres variantes.

Reflejado: el parámetro de la URL vuelve en la página.

```js
// Vulnerable
app.get('/buscar', (req, res) => {
  res.send(`<h1>Resultados para: ${req.query.q}</h1>`);
});
```

Salida esperada de `curl -s -G --data-urlencode "q=<script>alert(1)</script>" "http://localhost:3000/buscar"`
(no ejecutada): `<h1>Resultados para: <script>alert(1)</script></h1>`. El navegador ejecuta el `script`
cuando la víctima abre el enlace preparado.

Almacenado: el texto se guarda y se muestra a todos los visitantes. Es el más grave, porque no depende de
un clic especial.

```js
// Vulnerable: cada comentario se muestra tal cual
app.get('/comentarios', async (req, res) => {
  const { rows } = await pool.query('SELECT texto FROM comentarios ORDER BY id');
  res.send(`<ul>${rows.map((c) => `<li>${c.texto}</li>`).join('')}</ul>`);
});
```

De DOM (modelo de objetos del documento): el servidor no hace nada mal; el JavaScript de la página escribe el dato como HTML.

```html
<!-- Vulnerable: innerHTML interpreta el fragmento de la URL -->
<p id="saludo"></p>
<script>
  const nombre = decodeURIComponent(location.hash.slice(1));
  document.getElementById('saludo').innerHTML = `Hola, ${nombre}`;
</script>
```

Ataque: `/saludo#%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E`. Un `<script>` insertado con `innerHTML` no se
ejecuta, pero un `<img>` con `onerror` sí.

**La medida.** Escapar al mostrar, no al guardar. La sustitución de `&` va primero, para no escapar las
entidades que se acaban de crear.

```js
function escapar(texto) {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

app.get('/buscar', (req, res) => {
  res.send(`<h1>Resultados para: ${escapar(req.query.q ?? '')}</h1>`);
});
```

La misma petición devuelve `&lt;script&gt;alert(1)&lt;/script&gt;` y el navegador lo muestra como texto.
En el DOM, la corrección es `textContent`. Una plantilla con escape automático (parte 1) hace esto sin
depender de recordarlo en cada sitio.

**Decisión.** Escapa en la salida según el contexto (HTML, atributo, script, URL) y usa `textContent` en el
cliente. Si necesitas HTML del usuario, usa un sanitizador de lista blanca, nunca una expresión regular:
cada etiqueta permitida es una superficie nueva.

### 2.5 Inyección SQL y consultas parametrizadas

**El ataque.** La consulta se construye pegando el texto del usuario en la sentencia.

```js
import { Pool } from 'pg';
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Vulnerable: el email se pega dentro del SQL
app.post('/buscar-usuario', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT id, nombre FROM usuarios WHERE email = '${req.body.email}' AND activo = true`
  );
  res.json(rows);
});
```

El cuerpo `email=' OR '1'='1' --` construye:

```sql
SELECT id, nombre FROM usuarios WHERE email = '' OR '1'='1' --' AND activo = true
```

`OR '1'='1'` siempre es cierto, y `--` deja fuera el filtro `activo`: se devuelven también los inactivos.
Con una sentencia de escritura, el mismo truco borra tablas.

**La medida.** La sentencia se escribe con marcadores y los valores viajan aparte.

```js
app.post('/buscar-usuario', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT id, nombre FROM usuarios WHERE email = $1 AND activo = true',
    [req.body.email]          // se envía como dato, nunca como SQL
  );
  res.json(rows);
});
```

El mismo ataque ya no devuelve filas. Un parámetro sirve para valores, no para nombres de columnas. Un
`ORDER BY` que viene de la URL necesita lista blanca:

```js
const ORDEN_PERMITIDO = { nombre: 'nombre', fecha: 'creado_en' };
const columna = ORDEN_PERMITIDO[req.query.orden] ?? 'id';
const { rows } = await pool.query(`SELECT id, nombre FROM usuarios ORDER BY ${columna}`);
```

**Decisión.** Consultas parametrizadas para valores y listas blancas para identificadores. Un ORM (mapeo objeto-relacional) ayuda,
pero cualquier `query` o `raw` con texto del usuario interpolado reabre la inyección.

### 2.6 Validación, saneamiento y asignación masiva

**El ataque.** La ruta copia el cuerpo entero a la base de datos. El cliente puede enviar campos que el
formulario nunca muestra.

```js
// Vulnerable: el rol viene del cuerpo
app.post('/usuarios', async (req, res) => {
  const { nombre, email, rol } = req.body;
  await pool.query('INSERT INTO usuarios (nombre, email, rol) VALUES ($1, $2, $3)', [nombre, email, rol]);
  res.status(201).end();
});
```

```bash
curl -i -X POST -H "Content-Type: application/json" \
  -d '{"nombre":"Ana","email":"ana@ejemplo.es","rol":"admin"}' http://localhost:3000/usuarios
```

Salida esperada (no ejecutada): `HTTP/1.1 201 Created`, con la fila creada como `admin`.

**La medida.** Una lista de lo que se acepta, y solo esos campos se copian. Los campos de privilegio los
fija el servidor.

```js
function validarAlta(cuerpo) {
  const { nombre, email } = cuerpo ?? {};
  const errores = [];
  if (typeof nombre !== 'string' || nombre.trim().length < 2 || nombre.length > 80) {
    errores.push({ campo: 'nombre', motivo: 'entre 2 y 80 caracteres' });
  }
  // Comprueba la forma, no la existencia; la existencia se prueba con un enlace (2.12)
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errores.push({ campo: 'email', motivo: 'formato no válido' });
  }
  return { errores, datos: { nombre: nombre?.trim(), email: email?.trim().toLowerCase() } };
}

app.post('/usuarios', async (req, res) => {
  const { errores, datos } = validarAlta(req.body);
  if (errores.length) return res.status(422).json({ error: { codigo: 'VALIDACION', campos: errores } });
  await pool.query("INSERT INTO usuarios (nombre, email, rol) VALUES ($1, $2, 'usuario')",
    [datos.nombre, datos.email]);
  res.status(201).end();
});
```

Con la medida, el mismo `curl` devuelve `422` con los campos que fallan, y `rol` queda en `usuario`
aunque el cliente envíe `admin`. Saneamiento transforma (quitar espacios, minúsculas); validación rechaza;
escapar prepara el dato para un contexto de salida (2.4). Confundirlos deja pasar casos.

**Decisión.** Valida por lista de lo que aceptas y copia solo esos campos. Con lista negra («no aceptes
`<script>`») cada variante nueva pasa; y copiar el cuerpo entero vuelve escribible desde fuera cualquier
campo nuevo de la tabla.

### 2.7 Subida de ficheros

**El ataque.** Tres fallos juntos: el nombre lo elige el cliente y se guarda tal cual (puede llevar
`../` si la librería no lo recorta; multer 2.5.0 lo reduce por defecto a su parte final, pero el cliente sigue
pudiendo pisar un fichero que ya exista con ese nombre); el tipo se decide por `Content-Type` o por la extensión, ambos enviados por el cliente; y no hay
límite de tamaño.

```js
// Vulnerable: nombre original, carpeta servida por el sitio
import multer from 'multer';
const almacen = multer.diskStorage({
  destination: 'publico/subidas',
  filename: (req, file, cb) => cb(null, file.originalname),
});
app.post('/perfil/avatar', multer({ storage: almacen }).single('avatar'), (req, res) => {
  res.status(201).json({ archivo: req.file.filename });
});
```

```bash
printf '<script>alert(1)</script>' > prueba.html
curl -i -F "avatar=@prueba.html;type=image/png" http://localhost:3000/perfil/avatar
```

Salida esperada (no ejecutada): `HTTP/1.1 201 Created`. Después, `/subidas/prueba.html` se sirve como HTML:
un XSS almacenado disfrazado de imagen.

**La medida.** Cuatro reglas a la vez: tamaño limitado antes de procesar; tipo por firma (los primeros
bytes), no por nombre ni cabecera; nombre generado por el servidor; y carpeta fuera de lo público.

```js
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const CARPETA_SUBIDAS = path.resolve(import.meta.dirname, 'privado', 'subidas'); // fuera de /publico
const FORMATOS = [
  { extension: '.png', firma: [0x89, 0x50, 0x4e, 0x47] },
  { extension: '.jpg', firma: [0xff, 0xd8, 0xff] },
];

function detectarFormato(buffer) {
  return FORMATOS.find((f) => f.firma.every((byte, i) => buffer[i] === byte)) ?? null;
}

const subida = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },   // 2 MiB y un solo fichero
});

app.post('/perfil/avatar', subida.single('avatar'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: { codigo: 'FALTA_FICHERO' } });
  const formato = detectarFormato(req.file.buffer);
  if (!formato) return res.status(415).json({ error: { codigo: 'TIPO_NO_PERMITIDO' } });
  const nombre = `${randomUUID()}${formato.extension}`; // el nombre del cliente se descarta
  await fs.writeFile(path.join(CARPETA_SUBIDAS, nombre), req.file.buffer, { flag: 'wx' });
  res.status(201).json({ archivo: nombre });
});

app.use((err, req, res, next) => {                  // errores de multer, como el tamaño
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: { codigo: 'DEMASIADO_GRANDE' } });
  next(err);
});
```

`flag: 'wx'` falla si el fichero ya existe, en lugar de sobrescribirlo. La carpeta debe existir antes de
arrancar. Con la medida, `prueba.html` devuelve `415`. La firma no garantiza que el fichero sea inocuo:
por eso el servidor fija el `Content-Type` al servir y añade `nosniff` (2.8).

**Decisión.** Guarda con nombre generado, fuera del directorio público, con tipo por firma y tamaño
limitado. Si guardas con el nombre original en una carpeta pública, cada subida se convierte en una página
que se ejecuta en tu dominio.

### 2.8 Cabeceras de seguridad

**El ataque.** *Clickjacking*: otra página carga tu formulario de «cambiar contraseña» en un `iframe`
invisible y engaña para que se haga clic en el botón. Y el *sniffing*: el navegador adivina el tipo de un
fichero y ejecuta como HTML algo que era texto.

```html
<!-- trampa.html, servida desde http://127.0.0.1:8080 -->
<iframe src="http://localhost:3000/cambiar-clave" style="opacity:0.5;width:600px;height:400px"></iframe>
```

Sin cabeceras, el formulario se ve dentro del marco.

**La medida.** Un middleware que añade las cabeceras y quita la que delata Express.

```js
app.disable('x-powered-by');

app.use((req, res, next) => {
  // Solo el propio sitio puede enmarcar la página (sustituye a X-Frame-Options)
  res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'; object-src 'none'");
  res.setHeader('X-Content-Type-Options', 'nosniff');  // no adivinar el tipo
  res.setHeader('X-Frame-Options', 'DENY');             // para navegadores antiguos
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
```

```bash
curl -sI http://localhost:3000/
```

Salida de la ejecución, líneas relevantes:

```text
Content-Security-Policy: default-src 'self'; frame-ancestors 'none'; object-src 'none'
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
```

`default-src 'self'` bloquea también los scripts en línea, que es lo que se quiere frente a 2.4; obliga a
mover el JavaScript a ficheros. `helmet` `[comprobar versión]` pone estas cabeceras con valores por defecto
(`app.use(helmet())`), pero conviene leer qué pone. HSTS (seguridad estricta de transporte HTTP), que solo tiene sentido con HTTPS (HTTP sobre TLS), está en la
unidad 7.

**Decisión.** Fija una política de contenidos desde el primer día y añade `nosniff` y `frame-ancestors`.
Si una aplicación depende de scripts en línea, se reparan moviéndolos, no relajando la política.

### 2.9 Límite de tasa

**El ataque.** Fuerza bruta contra el login: miles de contraseñas contra una cuenta, o una contraseña
contra miles de cuentas. Sin límite, la única barrera es la velocidad del servidor. Además, el hash lento
de 2.1 hace que cada login cueste CPU (unidad central de procesamiento): sin límite, el login es un vector de denegación de servicio.

**La medida.** Un límite por IP (protocolo de Internet) y ruta dentro de una ventana. En memoria basta para un solo proceso.

```js
const intentos = new Map(); // clave -> { cuenta, inicio }

function limitarTasa({ maximo = 5, ventanaMs = 15 * 60 * 1000 } = {}) {
  return (req, res, next) => {
    const clave = `${req.ip}:${req.path}`;
    const ahora = Date.now();
    const registro = intentos.get(clave);
    if (!registro || ahora - registro.inicio > ventanaMs) {
      intentos.set(clave, { cuenta: 1, inicio: ahora });
      return next();
    }
    registro.cuenta += 1;
    if (registro.cuenta > maximo) {
      const espera = Math.ceil((registro.inicio + ventanaMs - ahora) / 1000);
      res.setHeader('Retry-After', String(espera));
      return res.status(429).json({ error: { codigo: 'DEMASIADAS_PETICIONES' } });
    }
    next();
  };
}

app.post('/login', limitarTasa({ maximo: 5 }), async (req, res, next) => { /* ...como en 2.2... */ });
```

El mapa crece sin borrar entradas; para producción se usa un almacén compartido con caducidad (Redis o un
paquete como `express-rate-limit` `[comprobar]`).

**Decisión.** Limita por IP y ruta contra la automatización, y por cuenta contra el ataque distribuido. Solo
por IP lo salta una botnet; solo por cuenta permite bloquear a un usuario legítimo a propósito.

### 2.10 Secretos y configuración por entorno

**El ataque.** Tres fallos habituales: el secreto escrito en el código, un `.env` subido al repositorio y
una traza de error visible para el visitante.

```js
// Vulnerable: el secreto que firma las cookies acaba en el repositorio
app.use(session({ secret: 'cambia-esto-en-produccion', resave: false, saveUninitialized: false }));
```

Quien tenga el secreto fabrica sesiones de otros usuarios. Borrar la línea después no basta: el secreto
ya está en el historial de Git y hay que cambiarlo.

**La medida.** La configuración se lee del entorno al arrancar, y el arranque falla si falta algo.

```js
// config.js
function requerido(nombre) {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre}`);
  return valor;
}

export default {
  entorno: process.env.NODE_ENV ?? 'development',
  sesionSecreto: requerido('SESION_SECRETO'),
  bdUrl: requerido('DATABASE_URL'),
};
```

```bash
node --env-file=.env app.js   # carga .env sin paquetes (Node 20.6 y posteriores)
```

Y el manejador de errores, al final de las rutas, separa lo que ve el visitante de lo que ve el equipo:

```js
app.use((err, req, res, next) => {    // cuatro argumentos: Express lo trata como manejador de errores
  console.error(err);                 // el detalle va al registro
  if (res.headersSent) return next(err);
  res.status(err.status ?? 500).json({ error: { codigo: 'ERROR_INTERNO', mensaje: 'Algo ha fallado' } });
});
```

Sin este manejador, Express muestra la traza cuando `NODE_ENV` no es `production`: deseable en desarrollo,
grave si el despliegue olvida la variable.

**Decisión.** Los secretos viven en el entorno o en un gestor de secretos, nunca en el código ni en un
fichero versionado; lo que cambia entre entornos se lee del entorno. Si lo haces mal, el primer clon del
repositorio entrega las llaves del sitio.

### 2.11 CORS en servidor

**El ataque.** El navegador impide que una página de otro origen lea tus respuestas. CORS es la excepción
que configuras; si reflejas cualquier origen, la excepción abre la puerta a todos.

```js
// Vulnerable: acepta cualquier origen y permite credenciales
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin ?? '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  next();
});
```

```bash
curl -i -H "Origin: https://evil.example" http://localhost:3000/api/v1/productos
```

Salida esperada, líneas relevantes (no ejecutada): `Access-Control-Allow-Origin: https://evil.example`
y `Access-Control-Allow-Credentials: true`. Un sitio atacante lee las respuestas con la sesión de la
víctima.

**La medida.** Una lista de orígenes exactos. Cualquier otro origen no recibe cabeceras CORS.

```js
const ORIGENES_PERMITIDOS = new Set(['https://app.ejemplo.es']);

app.use((req, res, next) => {
  const origen = req.headers.origin;
  res.vary('Origin');                                   // la respuesta depende del origen
  if (origen && ORIGENES_PERMITIDOS.has(origen)) {
    res.setHeader('Access-Control-Allow-Origin', origen);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  if (req.method === 'OPTIONS') {                       // petición previa (preflight)
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.sendStatus(204);
  }
  next();
});
```

Con la medida, el `curl` de `evil.example` no recibe la cabecera de origen. La parte del navegador (qué
hace `fetch` con `credentials`) es de la unidad 2.

**Decisión.** Lista de orígenes exactos; con cookies, nunca reflejar el origen recibido sin comprobarlo.
Un `*` basta para una API pública sin sesiones.

### 2.12 Correo y tareas en segundo plano

**El problema.** Enviar un correo es lento y puede fallar. Esperar al servidor SMTP (protocolo simple de transferencia de correo) en el registro hace que
la petición dure lo que tarde el correo. Si el proceso se reinicia durante el envío, el correo se pierde.
Reintentar sin control produce duplicados.

```js
import nodemailer from 'nodemailer';
const transporte = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: 587,                    // STARTTLS: empieza sin cifrar y se cifra después
  secure: false,                // con 587 es false; el 465 cifra desde el inicio
  auth: { user: process.env.SMTP_USUARIO, pass: process.env.SMTP_CLAVE },
});

// Vulnerable: el asunto viene del usuario (cabecera) y el registro espera al SMTP
app.post('/registro', async (req, res) => {
  await crearUsuario(req.body);
  await transporte.sendMail({ from: 'no-responder@ejemplo.es', to: req.body.email,
    subject: req.body.asunto ?? 'Bienvenida', text: 'Confirma tu cuenta en el enlace.' });
  res.status(201).end();
});
```

Un valor con saltos de línea en `subject` puede añadir cabeceras propias (inyección de cabeceras). Y la
respuesta depende del servidor de correo.

**La medida.** Bandeja de salida: el registro guarda el correo en la base de datos, en la misma
transacción que el usuario, y un proceso aparte lo envía.

```sql
CREATE TABLE correos_pendientes (
  id         bigserial PRIMARY KEY,
  destino    text        NOT NULL,
  asunto     text        NOT NULL,   -- lo fija el servidor, nunca el cliente
  cuerpo     text        NOT NULL,
  intentos   integer     NOT NULL DEFAULT 0,
  enviado_en timestamptz            -- NULL mientras esté pendiente
);
```

```js
async function enviarPendientes() {
  // SKIP LOCKED: dos procesos no reclaman las mismas filas
  const { rows } = await pool.query(`
    UPDATE correos_pendientes SET intentos = intentos + 1
    WHERE id IN (SELECT id FROM correos_pendientes
                 WHERE enviado_en IS NULL AND intentos < 5
                 ORDER BY id LIMIT 10 FOR UPDATE SKIP LOCKED)
    RETURNING id, destino, asunto, cuerpo`);
  for (const correo of rows) {
    try {
      await transporte.sendMail({ from: 'no-responder@ejemplo.es', to: correo.destino,
        subject: correo.asunto, text: correo.cuerpo });
      await pool.query('UPDATE correos_pendientes SET enviado_en = now() WHERE id = $1', [correo.id]);
    } catch (err) {
      console.error('Correo', correo.id, err.message); // sigue pendiente para el siguiente ciclo
    }
  }
}
setInterval(enviarPendientes, 10000);
```

Con la medida, si se para el servidor de correo, las filas siguen con `enviado_en` a `NULL` y los
intentos suben hasta 5. Al volver, se envían. La entrega es **al menos una vez**: si el proceso muere entre
enviar y marcar, el correo sale dos veces. Para una bienvenida es aceptable; para un cobro hace falta una
clave de idempotencia.

**Decisión.** Envía en línea solo si el resultado del envío forma parte de la misma pantalla; para lo demás,
guarda el trabajo en la base de datos y procésalo aparte. Un temporizador en memoria pierde el trabajo al
reiniciar.

### 2.13 Ficheros y directorios: recorrido de rutas

**El ataque.** La ruta entrega un fichero según un nombre del cliente. Con `../` sale de la carpeta prevista.

```js
import path from 'node:path';

// Vulnerable: path.join normaliza, pero no impide salir de la carpeta
app.get('/archivos', (req, res) => {
  res.sendFile(path.join(import.meta.dirname, 'publico', req.query.nombre ?? ''));
});
```

```bash
curl -s -G --data-urlencode "nombre=../app.js" http://localhost:3000/archivos
```

Salida esperada (no ejecutada): el código fuente de `app.js`. Con más niveles de `../` se llega a
ficheros del sistema que el proceso pueda leer.

**La medida.** Resolver la ruta completa y comprobar que cae dentro de la base.

```js
const BASE = path.resolve(import.meta.dirname, 'publico');

app.get('/archivos', (req, res) => {
  const ruta = path.resolve(BASE, String(req.query.nombre ?? ''));  // resuelve ../ y rutas absolutas
  // BASE más separador: 'publico-secreto' no debe pasar por 'publico'
  if (!ruta.startsWith(BASE + path.sep)) {
    return res.status(400).json({ error: { codigo: 'RUTA_NO_VALIDA' } });
  }
  res.sendFile(ruta, (err) => {
    if (err && !res.headersSent) res.status(404).json({ error: { codigo: 'NO_ENCONTRADO' } });
  });
});
```

Con la medida, `../app.js` devuelve `400` y `manual.txt` sigue funcionando. Esta comprobación no sigue
enlaces simbólicos: un enlace dentro de `publico` a `/etc` pasaría. Para cerrarlo hay que resolver con
`fs.realpath()` antes de comparar `[comprobar en el laboratorio]`.

**Decisión.** Entrega por identificador (una clave de base de datos, un nombre que generaste), no por
ruta. Si necesitas rutas, resuélvelas y compara con la base.

### 2.14 Primera API REST: validación, errores y paginación

Los verbos y los códigos de estado están en la parte 1. Aquí importan tres decisiones que las APIs
improvisadas no tienen: un formato de error único, una validación que devuelve todos los errores de una
vez y una paginación con límite.

```js
const error = (codigo, mensaje, campos = []) => ({ error: { codigo, mensaje, campos } });

const productos = [{ id: 1, nombre: 'Teclado', precio: 25 }, { id: 2, nombre: 'Ratón', precio: 12 }];
let siguienteId = 3;

function validarProducto(cuerpo) {
  const { nombre, precio } = cuerpo ?? {};
  const campos = [];
  if (typeof nombre !== 'string' || nombre.trim().length < 2) campos.push({ campo: 'nombre', motivo: 'mínimo 2 caracteres' });
  if (typeof precio !== 'number' || !Number.isFinite(precio) || precio <= 0) campos.push({ campo: 'precio', motivo: 'número mayor que 0' });
  return { campos, datos: { nombre: nombre?.trim(), precio } };
}

// ?pagina=2&limite=10. Por defecto, la primera página de 10.
app.get('/api/v1/productos', (req, res) => {
  const pagina = Number(req.query.pagina ?? 1);
  const limite = Number(req.query.limite ?? 10);
  if (!Number.isInteger(pagina) || pagina < 1 || !Number.isInteger(limite) || limite < 1 || limite > 100) {
    return res.status(400).json(error('PAGINACION_NO_VALIDA', 'pagina y limite son enteros; limite de 1 a 100'));
  }
  const inicio = (pagina - 1) * limite;
  res.json({ datos: productos.slice(inicio, inicio + limite), pagina, limite, total: productos.length });
});

app.post('/api/v1/productos', (req, res) => {
  const { campos, datos } = validarProducto(req.body);
  if (campos.length) return res.status(422).json(error('VALIDACION', 'Revisa los campos', campos));
  const nuevo = { id: siguienteId++, ...datos };
  productos.push(nuevo);
  res.status(201).location(`/api/v1/productos/${nuevo.id}`).json({ datos: nuevo });
});

app.delete('/api/v1/productos/:id', (req, res) => {
  const pos = productos.findIndex((p) => p.id === Number(req.params.id));
  if (pos === -1) return res.status(404).json(error('NO_ENCONTRADO', 'No existe ese producto'));
  productos.splice(pos, 1);
  res.status(204).end();
});

// Errores del parser de JSON, traducidos al mismo formato
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json(error('JSON_NO_VALIDO', 'El cuerpo no es JSON válido'));
  if (err.type === 'entity.too.large') return res.status(413).json(error('CUERPO_GRANDE', 'El cuerpo supera el límite'));
  console.error(err);
  res.status(500).json(error('ERROR_INTERNO', 'Algo ha fallado'));
});

app.use((req, res) => res.status(404).json(error('RUTA_NO_EXISTE', 'Esa ruta no existe')));
```

| Código | Cuándo | Cuerpo |
| --- | --- | --- |
| 200 | Lectura correcta | `datos` |
| 201 | Creación correcta | `datos` y cabecera `Location` |
| 204 | Borrado correcto | vacío |
| 400 | No se puede leer: JSON (notación de objetos de JavaScript) roto, parámetros mal formados | `error` |
| 404 | El recurso no existe | `error` |
| 413 | Cuerpo demasiado grande | `error` |
| 422 | Se lee bien, pero no cumple las reglas | `error` con `campos` |
| 500 | Fallo del servidor; el detalle va al registro | `error` genérico |

**Decisión.** Un solo formato de error para toda la API, con código estable, mensaje y lista de campos.
Cambiar un mensaje no rompe a nadie; cambiar un código, sí. Si cada ruta improvisa, el cliente necesita una
rama por ruta, y cualquier fallo no previsto llega como página HTML.

---

## 3. Procedimientos paso a paso

Todos asumen el esqueleto de 1.3, PostgreSQL y las variables de `.env`. Las salidas son esperadas.

### 3.1 Preparar el proyecto

1. Crea el proyecto e instala las dependencias:

   ```bash
   mkdir seguridad-servidor && cd seguridad-servidor
   npm init -y
   npm pkg set type=module
   npm install express@5 pg express-session multer nodemailer
   ```

   Salida esperada (no ejecutada): una línea `added` con el número de paquetes, que varía.

2. Comprueba la versión de Express. Si sale `4.`, `req.body` no se comporta como en 1.3:

   ```bash
   node -p "require('express/package.json').version"
   ```

3. Crea la base y la tabla del laboratorio:

   ```bash
   createdb tienda
   psql -d tienda -c "CREATE TABLE usuarios (id serial PRIMARY KEY, nombre text NOT NULL, email text UNIQUE NOT NULL, contrasena text, rol text NOT NULL DEFAULT 'usuario', activo boolean NOT NULL DEFAULT true);"
   ```

   Salida esperada: `CREATE TABLE`.

4. Crea `.env`, que no se versiona, y compruébalo:

   ```bash
   printf 'SESION_SECRETO=cambia-esto-por-un-valor-largo\nDATABASE_URL=postgres://localhost/tienda\n' > .env
   echo ".env" >> .gitignore
   git check-ignore -v .env
   ```

   Salida esperada: una línea con `.gitignore` y `.env`. Si no sale nada, `git add .` subiría el secreto.

### 3.2 Hash: el fallo y la prueba

1. Ejecuta el `sha256` de 2.1 y observa la salida: `true`.
2. Guarda `hash.js` de 2.1 y prueba dos hashes de la misma contraseña:

   ```js
   // prueba-hash.js
   import { generarHash, verificarContrasena } from './hash.js';
   (async () => {
     const a = await generarHash('hunter2');
     const b = await generarHash('hunter2');
     console.log('mismo hash:', a === b);
     console.log('verifica:', await verificarContrasena('hunter2', a));
     console.log('rechaza:', await verificarContrasena('otra', a));
   })();
   ```

   ```bash
   node prueba-hash.js
   ```

   Salida esperada: `mismo hash: false`, `verifica: true`, `rechaza: false`.

### 3.3 Fijación de sesión

1. Arranca con la ruta de login vulnerable de 2.2 y guarda la cookie de una visita anónima. La ruta
   `/` debe escribir algo en la sesión para que exista; si no, no hay cookie que comparar:

   ```bash
   node --env-file=.env app.js
   curl -s -c cookies.txt http://localhost:3000/ > /dev/null
   awk '/sid/ {print $7}' cookies.txt > antes.txt
   ```

2. Inicia sesión con esa misma cookie y compara:

   ```bash
   curl -s -b cookies.txt -c cookies.txt -X POST -d "email=ana@ejemplo.es&contrasena=correcta" \
     http://localhost:3000/login -o /dev/null
   awk '/sid/ {print $7}' cookies.txt > despues.txt
   diff antes.txt despues.txt && echo "MISMO ID: fijación posible"
   ```

   Salida esperada con la versión vulnerable: `MISMO ID: fijación posible`.

3. Cambia a la versión con `regenerate`, reinicia y repite los pasos 1 y 2. Salida esperada: `diff`
   muestra dos valores distintos y no aparece el mensaje.

### 3.4 CSRF: romper y arreglar

1. Con la ruta vulnerable, sin cookie, el POST no hace nada:

   ```bash
   curl -i -X POST -d "destino=ES-ATACANTE&importe=500" http://localhost:3000/transferir
   ```

   Salida esperada: `HTTP/1.1 401 Unauthorized` y `Inicia sesión`. Sin cookie no hay ataque posible.

2. Repite el POST con la cookie válida (`-b cookies.txt`). Con la versión vulnerable: `HTTP/1.1 303 See Other`.
   La transferencia se ejecutó sin token. Ese es el fallo.
3. Con `comprobarCsrf` activo, el mismo POST con cookie devuelve `HTTP/1.1 403 Forbidden` y
   `Token CSRF no válido`.
4. Envía el token de la sesión en `_csrf` (en desarrollo, una ruta de prueba puede devolverlo; nunca en
   producción). Salida esperada: `303 See Other`.
5. Abre `trampa.html` o `evil.html` desde `127.0.0.1:8080` con el navegador. Con `sameSite: 'lax'`, la
   acción no se ejecuta; sin `sameSite` y sin token, sí. Anota la diferencia.

### 3.5 XSS reflejado

1. Con la versión vulnerable:

   ```bash
   curl -s -G --data-urlencode "q=<script>alert(1)</script>" "http://localhost:3000/buscar"
   ```

   Salida esperada: `<h1>Resultados para: <script>alert(1)</script></h1>`.
2. Cambia a `escapar` y repite. Salida esperada: `<h1>Resultados para: &lt;script&gt;alert(1)&lt;/script&gt;</h1>`.

### 3.6 Inyección SQL

1. Inserta un usuario activo y otro inactivo:

   ```bash
   psql -d tienda -c "INSERT INTO usuarios (nombre, email, activo) VALUES ('Ana', 'ana@ejemplo.es', true), ('Luis', 'luis@ejemplo.es', false);"
   ```

   Salida esperada: `INSERT 0 2`.
2. Con la versión vulnerable:

   ```bash
   curl -s -X POST --data-urlencode "email=' OR '1'='1' --" http://localhost:3000/buscar-usuario
   ```

   Salida esperada: `[{"id":1,"nombre":"Ana"},{"id":2,"nombre":"Luis"}]`. Aparece Luis, que está inactivo.
3. Con la versión parametrizada, el mismo ataque devuelve `[]`, y con `ana@ejemplo.es` devuelve Ana.

### 3.7 Subida de ficheros

1. Con la versión vulnerable, envía HTML disfrazado de PNG (`curl -i -F "avatar=@prueba.html;type=image/png" ...`).
   Salida esperada: `HTTP/1.1 201 Created`. El fichero queda accesible en `publico/subidas`.
2. Con la versión con firma, el mismo envío devuelve `HTTP/1.1 415 Unsupported Media Type`.
3. Crea una firma PNG mínima y envíala. Salida esperada: `HTTP/1.1 201 Created` con nombre UUID (identificador único universal) y `.png`.

   ```bash
   printf '\x89PNG\r\n\x1a\n' > real.png
   curl -i -F "avatar=@real.png;type=image/png" http://localhost:3000/perfil/avatar
   ```

   La prueba valida la regla, no es una imagen visible.
4. Prueba el límite con 3 MiB: `head -c 3145728 /dev/zero > grande.png` y el mismo `curl`. Salida esperada:
   `HTTP/1.1 413 Payload Too Large`.

### 3.8 Cabeceras

1. Antes de la medida, `curl -sI http://localhost:3000/` muestra `X-Powered-By: Express` y ninguna cabecera
   de seguridad. Pide una ruta que exista en tu aplicación: en una ruta inexistente, el `404` por defecto
   de Express pone su propio `Content-Security-Policy: default-src 'none'` y sustituye al tuyo, así que no
   verías tu política. Es una razón más para escribir tu propio manejador de `404`.
2. Con el middleware de 2.8: sin `X-Powered-By`, y con `Content-Security-Policy` y `X-Content-Type-Options`.
3. Abre `trampa.html` desde `127.0.0.1:8080`. El marco queda vacío y la consola muestra un error de
   `frame-ancestors`.

### 3.9 Límite de tasa

1. Con `limitarTasa({ maximo: 5 })`, lanza siete intentos erróneos:

   ```bash
   for i in $(seq 1 7); do
     curl -s -o /dev/null -w "%{http_code}\n" -X POST -d "email=ana@ejemplo.es&contrasena=mal" http://localhost:3000/login
   done
   ```

   Salida esperada: cinco líneas `401` y dos `429`.
2. `curl -s -i -X POST -d "email=x&contrasena=x" http://localhost:3000/login | grep -i retry-after` muestra
   `Retry-After:` con un número de segundos menor que 900 (en la ejecución, `881`). Usa `-i` y no `-I`:
   `-I` envía una petición `HEAD` y, combinada con `-X POST`, curl no imprime nada.

### 3.10 Recorrido de rutas

1. Con la versión vulnerable: `curl -s -G --data-urlencode "nombre=../app.js" http://localhost:3000/archivos | head -n 3`.
   Salida esperada: las primeras líneas de `app.js`.
2. Con la versión con `startsWith`, la misma petición devuelve `{"error":{"codigo":"RUTA_NO_VALIDA"}}`.
3. Crea `publico/manual.txt` y pídelo por nombre: salida esperada, `manual de prueba` (el contenido del fichero).

### 3.11 API con curl

1. Lista la primera página:

   ```bash
   curl -s "http://localhost:3000/api/v1/productos?pagina=1&limite=10"
   ```

   Salida esperada (no ejecutada):

   ```text
   {"datos":[{"id":1,"nombre":"Teclado","precio":25},{"id":2,"nombre":"Ratón","precio":12}],"pagina":1,"limite":10,"total":2}
   ```

2. Crea un producto válido. Salida esperada: `HTTP/1.1 201 Created` y `Location: /api/v1/productos/3`.
3. Envía `{"nombre":"X","precio":-5}`. Salida esperada: `HTTP/1.1 422` con `campos` que incluye `nombre` y
   `precio`: los dos errores llegan en una sola respuesta.
4. Envía JSON roto (`-d '{"nombre":'`). Salida esperada: `HTTP/1.1 400 Bad Request` con `JSON_NO_VALIDO`.
5. Borra el producto 3 dos veces. Primera: `HTTP/1.1 204 No Content`. Segunda: `HTTP/1.1 404 Not Found`. El
   estado del recurso es el mismo (no existe); el código no tiene por qué repetirse.
6. Pide `?limite=500`. Salida esperada: `HTTP/1.1 400 Bad Request` con `PAGINACION_NO_VALIDA`.

---

## 4. Decisiones técnicas

### 4.1 Algoritmo de hash para contraseñas

**Problema.** Guardar contraseñas de forma que una filtración no las entregue, sin que el login agote el
servidor.

**Opciones.** *scrypt* (módulo `crypto`, sin dependencias, con parámetros de memoria). *argon2id* (paquete
externo; la guía de contraseñas de OWASP lo recomienda `[comprobar]`, con parámetros explícitos).
*bcrypt* (paquete externo, años de uso, pero trunca la contraseña a 72 bytes).

**Criterio.** Con un equipo que ya maneja un paquete, argon2id. Sin dependencias, scrypt con parámetros
medidos en el servidor de producción. bcrypt solo si ya está en el proyecto y se acepta el límite.

**Coste de equivocarse.** Con SHA-256, una filtración son contraseñas en claro en poco tiempo. Con
parámetros demasiado altos, el login tumba el servidor bajo carga.

### 4.2 Sesión en servidor frente a token firmado

**Problema.** Recordar que el usuario ha entrado, sin pedir la clave en cada petición.

**Opciones.** *Sesión en servidor* (`express-session` con almacén): la cookie lleva un identificador y el
servidor revoca borrando una fila. *Token firmado* (JWT, token web de JSON, u otro): el token lleva los datos y la caducidad,
y el servidor no guarda nada.

**Criterio.** Una aplicación web con su propia página, sesión en servidor: cerrar sesión y revocar son
inmediatos. Un token firmado se justifica cuando varios servicios verifican identidad sin consultar a un
mismo almacén; entonces un token emitido vale hasta que caduca, salvo lista de revocación, que vuelve a ser
estado.

**Coste de equivocarse.** Un token sin revocación da acceso a un usuario despedido hasta que caduque. Una
sesión mal configurada da la fijación de 2.2.

### 4.3 Correo: en línea, tabla de pendientes o cola dedicada

**Problema.** El envío depende de un servicio lento y falible, y no debe bloquear ni perderse.

**Opciones.** *En línea*: simple, pero la respuesta depende del SMTP. *Tabla de pendientes* (2.12): sin
infraestructura nueva, con entrega al menos una vez. *Cola dedicada* (Redis con una biblioteca de colas
`[comprobar]`): reintentos y paneles, con un servicio más que mantener.

**Criterio.** Si el envío es parte de lo que el usuario ve en la misma pantalla, se trata como operación
propia. Para correos informativos, la tabla de pendientes basta. La cola dedicada se justifica con volumen
alto o muchos tipos de trabajo.

**Coste de equivocarse.** Enviar en línea sin límite de tiempo cuelga el registro. Una cola sin
idempotencia manda el mismo correo varias veces.

### 4.4 Paginación: desplazamiento frente a cursor

**Problema.** Una lista grande no se puede devolver entera, y el cliente necesita avanzar.

**Opciones.** *Desplazamiento* (`?pagina=3`, con `OFFSET`): permite saltar a una página, pero si se insertan
elementos mientras se pagina aparecen duplicados o huecos. *Cursor* (`?despues=ID`, con `WHERE id > $1`):
estable y rápido con índice, sin saltos arbitrarios.

**Criterio.** Listas pequeñas o con números de página en pantalla: desplazamiento. Feeds, listas que crecen
y APIs que consume otro programa: cursor.

**Coste de equivocarse.** Desplazamiento en un feed repite elementos. Cursor donde la interfaz pide ir a la
página 40 obliga a rediseñar la navegación.

---

## 5. Errores frecuentes y diagnóstico

### 5.1 `TypeError: Cannot read properties of undefined (reading 'email')`

**Síntoma.** La ruta de registro falla al enviar el formulario y responde 500 o no responde.

**Causa.** Express 5 deja `req.body` en `undefined` sin parser de cuerpo.

**Comprobación.** Imprime `typeof req.body` al inicio de la ruta. Si sale `undefined`, falta el parser.

**Arreglo.** Registra `express.urlencoded` y `express.json` antes de las rutas (1.3).

### 5.2 Todas las escrituras devuelven 403 tras el login

**Síntoma.** `Token CSRF no válido` aunque el formulario se cargó con token.

**Causa.** La cookie no llega (no se guardó, o tiene `secure: true` con HTTP), o el token se generó antes
del `regenerate` de 2.2 y no se volvió a generar.

**Comprobación.** `curl -v` en el login: busca `Set-Cookie`, y en la petición siguiente, `Cookie`. Si la
cookie lleva `Secure` y la URL es `http://localhost`, `curl` no la envía.

**Arreglo.** Tras `regenerate`, vuelve a generar `req.session.csrf`. `secure` solo en producción.

### 5.3 `Invalid scrypt params` al subir el coste

**Síntoma.** Tras subir `N` en `scrypt`, el registro falla con un `RangeError` de parámetros. En Node 26.13,
con `N` igual a 2 elevado a 20, el mensaje es `Invalid scrypt params: error:030000AC:digital envelope routines::memory limit exceeded`
y el código, `ERR_CRYPTO_INVALID_SCRYPT_PARAMS`.

**Causa.** scrypt necesita aproximadamente `128 × N × r` bytes de memoria, y el `maxmem` por defecto es menor.

**Comprobación.** Calcula esa memoria y compárala con el `maxmem` de las opciones.

**Arreglo.** Pasa `maxmem` explícito y mide el tiempo de un hash en el servidor real (4.1).

### 5.4 `413 Payload Too Large` en un formulario normal

**Síntoma.** Un cuerpo grande devuelve 413 con `CUERPO_GRANDE`.

**Causa.** El límite `10kb` de 1.3 es deliberado. El parser lanza un error de tipo `entity.too.large`.

**Comprobación.** Mide el cuerpo con `wc -c` y compáralo con el límite de la ruta.

**Arreglo.** Sube el límite solo en la ruta que lo necesita, y registra ese parser **antes** del global:
`app.use('/importar', express.json({ limit: '1mb' }));` y después `app.use(express.json({ limit: '10kb' }));`.
Si lo pones como middleware de la propia ruta (`app.post('/importar', express.json({ limit: '1mb' }), ...)`)
no sirve: el parser global ya ha rechazado el cuerpo con 413 antes de llegar a ella. En la ejecución, con el
parser mayor delante, un cuerpo de 20 kB pasó en esa ruta y siguió dando 413 en las demás.

### 5.5 El límite de tasa bloquea a todos a la vez

**Síntoma.** Tras unos intentos fallidos de cualquiera, todos reciben 429. `req.ip` es siempre la misma
dirección.

**Causa.** Detrás de un proxy, `req.ip` es la IP del proxy.

**Comprobación.** Imprime `req.ip` y `req.headers['x-forwarded-for']`.

**Arreglo.** `app.set('trust proxy', 1)`, con el número de saltos de proxy de confianza. No pongas `true`:
cualquier cliente puede enviar su propio `X-Forwarded-For`.

### 5.6 `ERR_HTTP_HEADERS_SENT`

**Síntoma.** El registro escribe `Cannot set headers after they are sent to the client`, y a veces la
respuesta llega cortada.

**Causa.** Se respondió dos veces: por ejemplo, `res.status(422).json(...)` sin `return` y después otra
respuesta.

**Comprobación.** Busca `res.` sin `return` en las ramas de error.

**Arreglo.** Usa `return res.status(...)...` en cada rama, y en los manejadores de error comprueba
`res.headersSent` antes de responder.

---

## 6. Perspectiva profesional

**Coste.** El hash lento consume CPU en cada login, así que el volumen de inicios de sesión se planifica.
El límite de tasa en memoria no escala a varios procesos. La tabla de pendientes es barata, pero exige un
proceso que vigile la cola.

**Riesgo.** Un secreto filtrado no se arregla borrándolo del repositorio: hay que rotarlo en el sistema que
lo usa (clave de sesiones, clave SMTP, contraseña de la base de datos). Primero rotar, después limpiar.

**Mantenimiento.** `npm audit` forma parte del proceso normal de las dependencias de este documento. Un
paquete sin mantenimiento y con avisos abiertos durante meses se sustituye.

**Seguridad.** Cada punto de una lista de comprobación debería corresponder a un ataque reproducido en el
laboratorio. Una lista de medidas que nadie ha probado es una lista de deseos.

**Cumplimiento.** El RGPD (Reglamento General de Protección de Datos) exige medidas adecuadas al riesgo para los datos personales (su artículo 32
`[comprobar]`), lo que incluye el hash de contraseñas y no escribirlas en registros. Las cookies de sesión
necesarias no requieren consentimiento; las demás sí, y su tratamiento está en la unidad 7.

**Mensaje de error.** Login con usuario inexistente y con contraseña errónea deben responder igual, en texto
y en tiempo. Si no, el atacante sabe qué correos existen. Se comprueba con dos peticiones y `-w "%{time_total}"`.

---

## 7. Para profundizar

1. OWASP, *OWASP Top 10* (edición 2025) `[comprobar]`: <https://owasp.org/Top10/>.
2. OWASP, *Password Storage Cheat Sheet* (2026) `[comprobar]`:
   <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>.
3. Node.js, documentación del módulo `crypto` (2026) `[comprobar]`: <https://nodejs.org/docs/latest/api/crypto.html>.
4. Express, guía de migración a Express 5 (2026) `[comprobar]`: <https://expressjs.com/en/guide/migrating-5.html>.
5. MDN (documentación web de Mozilla) Web Docs, *CORS* (2026) `[comprobar]`: <https://developer.mozilla.org/es/docs/Web/HTTP/Guides/CORS>.
6. IETF (grupo de ingeniería de Internet), RFC (petición de comentarios) 9110, *HTTP Semantics* (2022): <https://www.rfc-editor.org/rfc/rfc9110>.

---

## 8. Anexo: equivalencias con PHP, Python y Java

Una sola tabla para quien llega de otro lenguaje. Las columnas dan la herramienta habitual, no la única.
Lo marcado con `[comprobar]` no se ha verificado con la versión actual.

| Concepto | Node y Express (este documento) | PHP | Python | Java |
| --- | --- | --- | --- | --- |
| Hash de contraseña | `crypto.scrypt` (incluido) | `password_hash()` y `password_verify()` | `hashlib.scrypt` (incluido) | `BCryptPasswordEncoder` de Spring Security `[comprobar]` |
| Sal | `crypto.randomBytes` | la genera `password_hash()` | `secrets.token_bytes()` | la genera el encoder |
| Sesión | `express-session` | `session_start()` | sesiones de Flask (cookie firmada) | `HttpSession` |
| Regenerar id | `req.session.regenerate()` | `session_regenerate_id(true)` | nueva sesión tras login `[comprobar]` | `changeSessionId()` `[comprobar]` |
| Token CSRF | middleware propio (2.3) | token en `$_SESSION` | Flask-WTF `CSRFProtect` | activo por defecto en Spring Security |
| Consulta parametrizada | `pool.query(sql, [valores])` | PDO `prepare()` con `?` o `:nombre` | `cursor.execute(sql, (valor,))` | `PreparedStatement` |
| Escapar salida | función propia o plantilla con escape | `htmlspecialchars()` | `markupsafe.escape` (Jinja2 escapa por defecto) | escape de Thymeleaf `[comprobar]` |
| Subida de fichero | `multer` | `$_FILES` y `move_uploaded_file()` | `request.files` (Flask) | `MultipartFile` |
| Límite de tamaño | `multer` (`limits.fileSize`), `express.json({ limit })` | `upload_max_filesize` en `php.ini` | `MAX_CONTENT_LENGTH` (Flask) | `spring.servlet.multipart.max-file-size` |
| Validación por lista | función propia (2.6) | `filter_var()` | Pydantic | Bean Validation (`@Valid`, `@NotBlank`) |
| Cabeceras de seguridad | `res.setHeader` o `helmet` `[comprobar]` | `header()` | `response.headers` | filtros de Spring Security |
| Configuración por entorno | `process.env` y `--env-file` | `getenv()` y `.env` con librería | `os.environ` y python-dotenv | `application.properties` y variables |
| Correo | `nodemailer` | `mail()` o PHPMailer | `smtplib` (incluido) | `JavaMailSender` |
| Trabajo en segundo plano | tabla de pendientes y proceso (2.12) | cron o cola de la aplicación | Celery o RQ | `@Scheduled` o Spring Batch |
| Manejador de errores | middleware de cuatro argumentos | excepciones y `http_response_code()` | `errorhandler` de Flask | `@ControllerAdvice` |
| Límite de tasa | middleware propio (2.9) | librería o regla del servidor web | Flask-Limiter `[comprobar]` | Bucket4j o filtro propio `[comprobar]` |

Lo que cruza todas las columnas: sesión, hash y consulta parametrizada son fáciles de usar bien y fáciles
de usar mal. Que el marco de trabajo tenga la opción segura no garantiza que el código la use.

---

[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
