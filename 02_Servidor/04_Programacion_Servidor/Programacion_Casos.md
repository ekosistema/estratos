---
title: "Programación en servidor · Casos prácticos resueltos"
description: "Ocho casos resueltos de programación en servidor con Node y Express: diseño, MVC, API, depuración, XSS, CSRF, sesiones, subida de ficheros y una decisión de arquitectura."
section: servidor
unit: programacion
unit_n: 4
kind: casos
order: 50
revision: 2026-11
estado: borrador
tags:
  - servidor
  - http
  - seguridad
  - casos
---

# Programación en servidor · Casos prácticos resueltos

> **Cómo usar esto.** Cada caso trae enunciado, lo que se pide, solución y una rúbrica de diez puntos.
> Resuélvelo primero sin mirar la solución y puntúate con la rúbrica. Lo que más enseña es **justificar**:
> en un proyecto real, una solución que funciona pero no se puede explicar no se puede mantener.

Los ocho casos recorren la unidad: requisitos y diseño, MVC (modelo, vista y controlador), una API (interfaz de programación de aplicaciones) con errores, XSS (secuencias de comandos entre sitios), CSRF (falsificación de petición en sitios cruzados), sesiones y
permisos, subida de ficheros y una decisión de arquitectura. Los casos 3 y 6 son de depuración: hay un
error literal y un síntoma, y hay que llegar a la causa. Todo el código usa Node 26 y Express 5.3, con
módulos ES y APIs estándar. Cuando una pieza no sea de Express o de Node y dependa de una librería
externa, se dice.

---

## Caso 1. Del requisito al diagrama

**Nivel: 1**

**Enunciado.** Un club de pádel con cuatro pistas quiere una aplicación para reservar. Las franjas son de
una hora, de 8:00 a 22:00. Un socio reserva una franja libre, anula sus reservas si faltan 12 horas o más
para el inicio, y consulta sus propias reservas. Recepción anula cualquier reserva y ve la agenda de todas
las pistas. Hay unos 300 socios. El pago se hace en recepción, no online, en esta versión. El club pide que
la lista de franjas responda con rapidez en un móvil con conexión normal.

**Se pide.**

1. Tres requisitos funcionales y dos no funcionales, cada uno con una forma de comprobarlo.
2. El caso de uso «Reservar pista»: actor, precondición, flujo principal y dos flujos alternativos.
3. Un diagrama de clases mínimo, con sus multiplicidades.
4. Qué queda fuera de alcance y por qué.

**Solución.**

Paso 1. Requisitos funcionales:

- RF1: un socio autenticado ve las franjas libres de una pista para un día y reserva una. Se comprueba
  intentando reservar una franja ocupada: debe rechazarse.
- RF2: un socio anula su reserva si faltan 12 horas o más para el inicio. Se comprueba con una reserva a
  11 horas (rechazada) y otra a 13 horas (aceptada).
- RF3: recepción anula cualquier reserva y consulta la agenda de todas las pistas.

Requisitos no funcionales:

- RNF1: la lista de franjas se sirve en menos de 500 ms en el servidor, con 300 socios y cuatro pistas. Se
  comprueba con una prueba de carga sencilla, que se ve en la unidad 7.
- RNF2: los datos de un socio solo los ven él y recepción. Se comprueba con una prueba de autorización por
  cada rol.

Paso 2. Caso de uso «Reservar pista».

- Actor: socio autenticado.
- Precondición: el socio tiene la cuota al día.
- Flujo principal: 1. el socio elige el día. 2. El sistema muestra las franjas libres. 3. El socio elige
  una franja. 4. El sistema vuelve a comprobar que la franja sigue libre. 5. El sistema crea la reserva y
  la confirma en pantalla.
- Alternativa A1: entre los pasos 2 y 4 otro socio reserva la misma franja. El sistema avisa y vuelve a la
  lista actualizada.
- Alternativa A2: la cuota no está al día. El sistema rechaza la reserva y dice cómo regularizarla.

Paso 3. Diagrama de clases:

```text
+-----------+ 1       * +-----------+ *       1 +-----------+
|  Socio    |-----------|  Reserva  |-----------|   Pista   |
+-----------+           +-----------+           +-----------+
| id        |           | id        |           | id        |
| nombre    |           | inicio    |           | nombre    |
| cuotaAlDia|           | estado    |           +-----------+
+-----------+           +-----------+
```

Un socio tiene muchas reservas, y una reserva pertenece a un socio. Una pista tiene muchas reservas, y una
reserva está en una pista. La multiplicidad «1 a muchos» es la que impide que dos reservas ocupen la misma
franja si la base de datos la hace cumplir con una restricción única sobre pista e inicio.

Paso 4. Fuera de alcance: pagos online, avisos por correo y reservas recurrentes. Cada una añade un servicio
externo o un flujo que el club no ha validado. Se dejan para una versión posterior con su propio análisis.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (tres requisitos funcionales y dos no funcionales, cada uno con criterio de comprobación).
- Apartado 2: 3 puntos (caso de uso con actor, precondición, flujo principal y dos alternativas coherentes con los pasos).
- Apartado 3: 3 puntos (diagrama con clases, atributos y multiplicidades correctas, sin clases que el caso de uso no necesita).
- Apartado 4: 2 puntos (alcance con razón para cada elemento excluido).

**Comentario.** El fallo habitual es escribir requisitos que no se pueden comprobar: «la aplicación debe ser
rápida» no sirve, porque nadie puede decir si se cumple. El segundo fallo es el diagrama de doce clases:
el mínimo es lo que el caso de uso necesita, y lo demás se añade cuando haga falta.

---

## Caso 2. Separar responsabilidades

**Nivel: 1**

**Enunciado.** La página «Agenda de la pista» se hizo en una sola función de ruta. Esa función consulta la
base de datos, calcula las franjas libres, construye el HTML (lenguaje de marcado de hipertexto) a mano y decide la respuesta. Funciona, pero
cambiar el horario del club obliga a tocar la consulta, el cálculo y el HTML a la vez. Así estaba:

```js
app.get('/pistas/:id/agenda', async (req, res) => {
  const { rows } = await db.query(
    'SELECT EXTRACT(HOUR FROM inicio)::int AS hora FROM reservas WHERE pista_id = $1 AND inicio::date = $2',
    [req.params.id, req.query.dia]
  );
  const libres = [];
  for (let h = 8; h < 22; h++) {
    if (!rows.some((r) => r.hora === h)) libres.push(h);
  }
  res.send('<ul>' + libres.map((h) => `<li>${h}:00 libre</li>`).join('') + '</ul>');
});
```

**Se pide.** Separarlo en modelo, controlador y vista, con el código de cada parte. Explicar qué no puede
hacer cada una y qué prueba se puede escribir sin levantar el servidor.

**Solución.**

Paso 1. El modelo tiene la lógica y el acceso a datos. No recibe `req` ni `res`. La parte pura, el cálculo
de franjas, se separa en una función que no toca la base de datos:

```js
// src/modelos/agenda.js
export function calcularFranjasLibres(horasOcupadas, desde = 8, hasta = 22) {
  const libres = [];
  for (let hora = desde; hora < hasta; hora++) {
    if (!horasOcupadas.includes(hora)) libres.push(hora);
  }
  return libres;
}

export async function franjasLibres(pool, pistaId, dia) {
  const { rows } = await pool.query(
    'SELECT EXTRACT(HOUR FROM inicio)::int AS hora FROM reservas WHERE pista_id = $1 AND inicio::date = $2',
    [pistaId, dia]
  );
  return calcularFranjasLibres(rows.map((r) => r.hora));
}
```

Paso 2. El controlador lee la entrada, valida, llama al modelo y elige la vista. No contiene SQL (lenguaje de consulta estructurado) ni HTML:

```js
// src/controladores/pistas.js
import * as agenda from '../modelos/agenda.js';

export async function verAgenda(req, res) {
  const { pistaId } = req.params;
  const dia = req.query.dia;
  if (typeof dia !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dia)) {
    return res.status(400).send('Fecha no válida');
  }
  const libres = await agenda.franjasLibres(req.app.locals.db, pistaId, dia);
  res.render('pistas/agenda', { pistaId, dia, libres });
}
```

Paso 3. La ruta solo conecta la dirección con el controlador:

```js
// src/rutas.js
import { Router } from 'express';
import { verAgenda } from './controladores/pistas.js';

const router = Router();
router.get('/pistas/:pistaId/agenda', verAgenda);
export default router;
```

Paso 4. La vista solo muestra. Escapa con `<%= %>`, que es el valor por defecto para texto:

```ejs
<h1>Pista <%= pistaId %>, día <%= dia %></h1>
<ul>
  <% libres.forEach(function (hora) { %>
    <li><%= hora %>:00 libre</li>
  <% }) %>
</ul>
```

Paso 5. La prueba sin servidor. `calcularFranjasLibres([10, 11])` debe devolver `[8, 9, 12, 13, 14, 15, 16,
17, 18, 19, 20, 21]`. Esa prueba no necesita base de datos ni red, y se ejecuta en milisegundos.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (el modelo no recibe `req` ni `res`, y la lógica pura está separada del acceso a datos).
- Apartado 2: 3 puntos (el controlador lee la entrada, valida, llama al modelo y elige la vista, sin SQL ni HTML).
- Apartado 3: 2 puntos (la vista no calcula nada y escapa la salida).
- Apartado 4: 3 puntos (prueba escrita sin base de datos y explicación de por qué la separación la hace posible).

**Comentario.** La señal de un MVC mal hecho es un controlador con SQL o una vista que calcula. El caso 3
vuelve sobre el controlador, pero desde el lado de la entrada que llega mal.

---

## Caso 3. Una API que contesta dos veces

**Nivel: 2. Depuración**

**Enunciado.** La API de reservas devuelve los datos de una reserva por su identificador. Cuando la
reserva no existe, el cliente recibe un `404` con el cuerpo correcto, pero el servidor registra un error
en la consola. Un compañero dice que «el 404 funciona, así que el error no importa». Este es el código,
completo:

```js
import express from 'express';
import { buscarReserva } from './reservas.js';

const app = express();

app.get('/api/reservas/:id', async (req, res) => {
  const reserva = await buscarReserva(req.params.id);
  if (!reserva) {
    res.status(404).json({ error: 'no_encontrada' });
  }
  res.set('X-Reserva-Version', String(reserva.version));
  res.json({ data: reserva });
});

app.listen(3000, () => console.log('API en 3000'));
```

Al pedir `GET /api/reservas/999` con `curl -i`, el cliente recibe `HTTP/1.1 404 Not Found`. En la consola
aparece este mensaje literal:

```text
TypeError: Cannot read properties of undefined (reading 'version')
```

La traza señala la línea 11 de `api.js`, la de la cabecera `X-Reserva-Version`. Pedir un identificador que
sí existe no produce ningún error.

**Se pide.**

1. Explicar por qué el cliente recibe un 404 correcto y el servidor, a la vez, un fallo.
2. Corregir el flujo para que cada petición tenga una única respuesta.
3. Diseñar un formato de error común y un manejador final para la API.
4. Probar con `curl` tres casos: reserva existente, reserva que no existe e identificador no válido.

**Solución.**

Paso 1. Lectura de la traza. La línea 11 se ejecuta también cuando `reserva` vale `undefined`, porque el
`if` de la línea 8 no corta el flujo. Falta un `return`.

Paso 2. Explicación. `res.status(404).json(...)` envía la respuesta. Después la función sigue, intenta leer
`reserva.version` y lanza una excepción. Express 5 pasa esa excepción al manejador de errores. Como las
cabeceras ya salieron hacia el cliente, el manejador por defecto no puede responder otra vez: solo registra
el error. Por eso el cliente ve un 404 correcto y el servidor, un fallo.

Paso 3. Corrección del flujo. Cada rama termina en una sola respuesta, y los errores se lanzan para que un
único manejador los traduzca:

```js
import express from 'express';
import { buscarReserva } from './reservas.js';

const app = express();

class ErrorApi extends Error {
  constructor(status, codigo, mensaje) {
    super(mensaje);
    this.status = status;
    this.codigo = codigo;
  }
}

app.get('/api/reservas/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErrorApi(400, 'id_no_valido', 'El identificador debe ser un entero positivo.');
  }
  const reserva = await buscarReserva(id);
  if (!reserva) {
    throw new ErrorApi(404, 'reserva_no_encontrada', 'No existe ninguna reserva con ese identificador.');
  }
  res.set('X-Reserva-Version', String(reserva.version));
  res.json({ data: reserva });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status ?? 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    error: {
      codigo: err.codigo ?? 'error_interno',
      mensaje: status === 500 ? 'Error interno.' : err.message,
    },
  });
});

app.listen(3000, () => console.log('API en 3000'));
```

Paso 4. El manejador final va después de las rutas, porque Express 5 lo reconoce por sus cuatro parámetros.
Un error de programación (status 500) se registra en el servidor, pero al cliente solo le llega «Error
interno.», sin traza. Un error esperado (400, 404) lleva su código y su mensaje.

Paso 5. Pruebas. Con la API arrancada:

```bash
curl -i http://localhost:3000/api/reservas/abc
```

Resultado esperado, primera línea y cuerpo:

```text
HTTP/1.1 400 Bad Request
{"error":{"codigo":"id_no_valido","mensaje":"El identificador debe ser un entero positivo."}}
```

```bash
curl -i http://localhost:3000/api/reservas/999
```

Resultado esperado: `HTTP/1.1 404 Not Found` y un cuerpo con `"codigo":"reserva_no_encontrada"`. La consola
del servidor no debe mostrar ningún error para esta petición.

```bash
curl -i http://localhost:3000/api/reservas/1
```

Resultado esperado, con una reserva `1` que exista: `HTTP/1.1 200 OK`, la cabecera `X-Reserva-Version` con la
versión de la reserva y el cuerpo `{"data":{...}}`. Con la versión defectuosa, el `999` devuelve el 404 y a la
vez escribe en la consola el `TypeError` de la línea 11 de `api.js`; con la corregida, la consola queda en
silencio.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (diagnóstico: el error aparece después de enviar la respuesta porque falta el `return`; distingue lo que ve el cliente, el 404, de lo que registra el servidor).
- Apartado 2: 2 puntos (corrección con una única respuesta por petición, explicada).
- Apartado 3: 3 puntos (formato de error común y manejador final que no filtra la traza al cliente en un error 500).
- Apartado 4: 3 puntos (pruebas con `curl` de los tres casos: reserva existente con 200, reserva inexistente con 404 e identificador no válido con 400).

**Comentario.** Este caso enseña que un 404 correcto puede esconder un fallo. Un cliente lo ve bien y
nadie avisa, pero la consola acumula errores y, cuando la API crezca, el síntoma será intermitente. La
regla que lo evita es simple: cada rama termina en `return` o en una excepción, nunca en las dos cosas.

---

## Caso 4. Un comentario que ejecuta código

**Nivel: 2**

**Enunciado.** Cada pista del club tiene un muro de comentarios. Un socio autenticado escribe un texto y
ese texto aparece en la página de la pista para todos los socios. Así están la ruta y la plantilla:

```js
app.post('/pistas/:pistaId/comentarios', requiereSesion, express.urlencoded({ extended: false }),
  async (req, res) => {
    await comentarios.crear({
      pistaId: req.params.pistaId,
      autor: req.session.usuario.nombre,
      texto: req.body.texto.trim(),
    });
    res.redirect(`/pistas/${req.params.pistaId}`);
  });
```

```ejs
<ul>
  <% comentarios.forEach(function (c) { %>
    <li><strong><%- c.autor %></strong>: <%- c.texto %></li>
  <% }) %>
</ul>
```

**Se pide.**

1. Demostrar el fallo con un comentario de prueba y el HTML que recibe el navegador.
2. Corregir en el lugar correcto, que es la salida, y explicar por qué.
3. Explicar por qué validar la entrada no basta.
4. Añadir una segunda capa, la política de contenido, y decir qué no cubre.

**Solución.**

Paso 1. Demostración en el entorno local. El texto del comentario es:

```bash
curl -s -c cookies.txt -X POST http://localhost:3000/login \
  --data-urlencode "correo=ana@club.example" --data-urlencode "clave=prueba" > /dev/null
curl -s -b cookies.txt -X POST http://localhost:3000/pistas/1/comentarios \
  --data-urlencode 'texto=<img src=x onerror="alert(document.cookie)">' > /dev/null
```

Al abrir `/pistas/1` el navegador recibe esto en el HTML:

```text
<li><strong>Ana</strong>: <img src=x onerror="alert(document.cookie)"></li>
```

El navegador interpreta `<img>` como una etiqueta real. La imagen no carga, `onerror` se dispara y su código
se ejecuta en el origen de la aplicación. Es un XSS almacenado: el ataque queda guardado y lo sufre cada
visitante.

Paso 2. El dato es texto, y tiene que llegar al navegador como texto. `<%- %>` imprime sin escapar. Se
cambia por `<%= %>`, que convierte `<` en `&lt;` y `>` en `&gt;`:

```ejs
<li><strong><%= c.autor %></strong>: <%= c.texto %></li>
```

Ahora la salida es:

```text
<li><strong>Ana</strong>: &lt;img src=x onerror="alert(document.cookie)"&gt;</li>
```

El navegador muestra el texto tal cual y no crea ninguna etiqueta. La corrección va en la salida porque
el mismo dato puede mostrarse en una página, en un correo o en una exportación, y cada salida necesita su
propio escape.

Paso 3. Validar la entrada no basta. Limitar la longitud o quitar los caracteres `<` y `>` parece una
solución, pero el mismo dato puede llegar por otra ruta, por una importación o por una versión antigua de
la aplicación. Y las listas de caracteres prohibidos se rompen con variantes de codificación. La validación
reduce daños y el escape evita el ataque.

Paso 4. Segunda capa. Una cabecera `Content-Security-Policy` con `default-src 'self'` impide que el
navegador ejecute manejadores en línea como `onerror`. No sustituye al escape: un comentario malicioso
seguiría mostrando texto engañoso, y una política mal configurada puede romper la página.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (demostración con un payload y el HTML que llega al navegador).
- Apartado 2: 3 puntos (identifica `<%-` como salida sin escape y corrige con `<%=`, con la salida comparada, y explica por qué la corrección va en la salida).
- Apartado 3: 3 puntos (explica por qué validar la entrada no basta, con un caso concreto: otra ruta, una importación o una versión antigua).
- Apartado 4: 2 puntos (la política de contenido como segunda capa, con su límite).

**Comentario.** El XSS almacenado es el más caro, porque lo ve cada visitante y no solo quien lo escribió.
Se aprende viendo el payload llegar al HTML, no memorizando una lista de caracteres. La pregunta que hay
que hacerse en cada plantilla es qué espera el navegador en ese punto: texto, un atributo o una URL (localizador uniforme de recursos).

---

## Caso 5. El formulario de otro sitio

**Nivel: 2**

**Enunciado.** En «Mi perfil», el socio cambia su correo con un formulario que hace `POST` a
`/perfil/correo`. La sesión va en una cookie. La cookie se creó sin atributo `SameSite`. En este caso se
supone que el navegador la envía en peticiones que nacen de otro sitio: los navegadores actuales tratan por
defecto una cookie sin el atributo como `Lax`, con excepciones (Chrome deja pasar el `POST` durante los dos
primeros minutos de vida de la cookie), así que el ataque no se apoya en ese detalle y la defensa tampoco
debe hacerlo. La ruta es esta:

```js
app.post('/perfil/correo', requiereSesion, express.urlencoded({ extended: false }), async (req, res) => {
  await usuarios.cambiarCorreo(req.session.usuario.id, req.body.correo);
  res.redirect('/perfil?ok=1');
});
```

**Se pide.**

1. Montar el ataque con una página ajena y explicar la cadena completa.
2. Explicar por qué el servidor no puede distinguir esa petición de una legítima.
3. Implementar un token sincronizador con su comprobación.
4. Decidir el orden de los middleware y el código de respuesta ante un fallo.
5. Decir qué aporta `SameSite` y qué no.

**Solución.**

Paso 1. El ataque. La página de otro sitio contiene:

```html
<form action="https://club.example/perfil/correo" method="post" id="f">
  <input type="hidden" name="correo" value="atacante@example.com">
</form>
<script>document.getElementById('f').submit();</script>
```

Cuando la víctima, que tiene sesión abierta, visita esa página, el navegador envía el `POST` con la cookie
de sesión. El servidor cambia el correo. Después, el atacante pide un restablecimiento de contraseña, que
llega a su buzón. La víctima no hizo clic en nada: se cargó una página.

Paso 2. El servidor ve una petición con cookie válida y campos correctos. No sabe en qué página nació. El
atacante no lee la respuesta, porque el navegador no la comparte entre sitios, pero no necesita leerla: le
basta con que la acción ocurra.

Paso 3. Token sincronizador. El token vive en la sesión, el formulario lo lleva como campo oculto y el
servidor lo compara. Un sitio ajeno no puede leer la página de la víctima, así que no conoce el token:

```js
import { randomBytes, timingSafeEqual } from 'node:crypto';

function tokenCsrf(req, res, next) {
  req.session.csrf ??= randomBytes(32).toString('hex');
  res.locals.csrf = req.session.csrf;
  next();
}

function verificaCsrf(req, res, next) {
  const enviado = Buffer.from(String(req.body?._csrf ?? ''));
  const esperado = Buffer.from(String(req.session?.csrf ?? ''));
  if (enviado.length === 0 || enviado.length !== esperado.length
      || !timingSafeEqual(enviado, esperado)) {
    return res.status(403).send('Token CSRF no válido');
  }
  next();
}
```

El formulario legítimo añade `<input type="hidden" name="_csrf" value="<%= csrf %>">`. Así, `res.locals.csrf`
llega a la plantilla gracias a `res.render`.

Paso 4. Orden de los middleware. La lectura del cuerpo tiene que ir antes que la verificación, porque el
token está en el cuerpo. Si `verificaCsrf` se pusiera antes de `express.urlencoded`, `req.body` valdría
`undefined` y el token siempre fallaría:

```js
app.post('/perfil/correo',
  requiereSesion,
  express.urlencoded({ extended: false }),
  verificaCsrf,
  async (req, res) => {
    await usuarios.cambiarCorreo(req.session.usuario.id, req.body.correo);
    res.redirect('/perfil?ok=1');
  });
```

Un token que falta o no coincide devuelve `403`, no `401`. El `401` indica que falta identificarse, y aquí
la persona sí está identificada: lo que falla es que la petición no es suya.

Paso 5. `SameSite` reduce el envío de cookies entre sitios, así que conviene fijarlo (`lax` o `strict`).
No sustituye al token: su valor por defecto depende del navegador, la aplicación puede embeberse en otro
sitio y hay peticiones que `lax` sí deja pasar. El token funciona aunque el atributo falle.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (ataque montado con formulario en otro origen y cadena completa hasta el cambio de correo).
- Apartado 2: 2 puntos (explica que el navegador adjunta la cookie y el servidor no conoce el origen de la petición).
- Apartado 3: 3 puntos (token en la sesión, campo oculto, comparación en tiempo constante y validación de longitud).
- Apartado 4: 2 puntos (orden de middleware justificado y código 403 frente a 401, con razón).
- Apartado 5: 1 punto (`SameSite` como capa adicional, con su límite).

**Comentario.** CSRF no es lo mismo que XSS: el sitio ajeno no ejecuta código en tu dominio, solo dispara una
acción. Por eso el token, que el sitio ajeno no puede leer, es la defensa. Comprueba siempre que el token
se verifica en todas las rutas que cambian estado, no solo en las del perfil.

---

## Caso 6. Sesión sin usuario y permisos que no se comprueban

**Nivel: 2. Depuración**

**Enunciado.** La aplicación tiene una agenda para recepción en `/recepcion/agenda` y una ficha de reserva
en `/reservas/:id`. Un visitante sin sesión que entra en la agenda recibe un error 500 en lugar de ir al
login. Además, un socio autenticado puede ver la reserva de otro socio cambiando el número de la URL.
Este es el código completo, con la función de acceso a datos omitida:

```js
import express from 'express';
import session from 'express-session';

const app = express();

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax' },
}));

function requiereRol(rol) {
  return (req, res, next) => {
    if (req.session.usuario.rol !== rol) {
      return res.status(403).send('Sin permiso');
    }
    next();
  };
}

app.post('/login', express.urlencoded({ extended: false }), async (req, res) => {
  const usuario = await buscarUsuario(req.body.correo, req.body.clave); // compara en claro: se corrige en el técnico, parte 2
  if (!usuario) return res.status(401).send('Datos no válidos');
  req.session.usuario = { id: usuario.id, rol: usuario.rol };
  res.redirect('/');
});

app.get('/recepcion/agenda', requiereRol('recepcion'), (req, res) => {
  res.send('Agenda del club');
});

app.get('/reservas/:id', async (req, res) => {
  const reserva = await buscarReserva(req.params.id);
  if (!reserva) return res.status(404).send('No existe');
  res.json(reserva);
});

app.listen(3000);
```

Al visitar `/recepcion/agenda` sin sesión, la consola muestra:

```text
TypeError: Cannot read properties of undefined (reading 'rol')
```

La traza apunta a la comparación dentro de `requiereRol`.

**Se pide.**

1. Diagnosticar el error 500 y explicar qué respuesta debería dar el servidor.
2. Diagnosticar el fallo de `/reservas/:id` distinguiendo identificación, autenticación y autorización.
3. Corregir ambos problemas, con la comprobación en el servidor.
4. Regenerar la sesión en el login para evitar la fijación de sesión.

**Solución.**

Paso 1. Diagnóstico del 500. Para un visitante anónimo, `req.session.usuario` no existe, porque
`saveUninitialized: false` no crea nada hasta que hay un dato que guardar. Leer `.rol` de `undefined` lanza
la excepción. Express 5 la pasa al manejador de errores y el cliente recibe un 500, que dice «el servidor
ha fallado», cuando en realidad es una petición que no debía llegar a esa parte. Un visitante sin sesión
debe recibir una redirección a `/login` (`302`). Si ya está identificado pero no tiene el rol, el `403` es
la respuesta correcta.

Paso 2. Diagnóstico de la ficha. Conviene separar tres preguntas:

- Identificación: ¿quién dice ser quien hace la petición? Es el dato de la sesión, `usuario.id`.
- Autenticación: ¿hay una prueba válida de esa identidad? Es la cookie de sesión, emitida tras comprobar la contraseña.
- Autorización: ¿tiene permiso para esta reserva concreta? Es una comprobación que depende del recurso.

La ruta `/reservas/:id` no comprueba ninguna de las tres: cualquiera con el número puede leer la reserva.
Ocultar el enlace en la interfaz no protege nada, porque la petición se puede repetir a mano.

Paso 3. Corrección. El middleware de sesión y de rol se separa en dos funciones. La primera verifica la
autenticación, la segunda la autorización por rol:

```js
function requiereSesion(req, res, next) {
  if (!req.session.usuario) return res.redirect('/login');
  next();
}

function requiereRol(rol) {
  return (req, res, next) => {
    if (!req.session.usuario) return res.redirect('/login');
    if (req.session.usuario.rol !== rol) return res.status(403).send('Sin permiso');
    next();
  };
}

app.get('/reservas/:id', requiereSesion, async (req, res) => {
  const reserva = await buscarReserva(req.params.id);
  const esDelSocio = reserva?.socioId === req.session.usuario.id;
  const esRecepcion = req.session.usuario.rol === 'recepcion';
  if (!reserva) return res.status(404).send('No existe');
  if (!esDelSocio && !esRecepcion) return res.status(403).send('Sin permiso');
  res.json(reserva);
});
```

Si el club quiere que un socio ajeno no sepa si una reserva existe, la respuesta al no autorizado debe ser
`404` también. Es una decisión de producto, y conviene escribirla.

Paso 4. Fijación de sesión. Si el atacante fija un identificador de sesión antes del login y la aplicación
lo conserva al autenticar, el atacante ya tiene la sesión autenticada. Se regenera el identificador en el
login:

```js
app.post('/login', express.urlencoded({ extended: false }), async (req, res, next) => {
  const usuario = await buscarUsuario(req.body.correo, req.body.clave);
  if (!usuario) return res.status(401).send('Datos no válidos');
  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.usuario = { id: usuario.id, rol: usuario.rol };
    res.redirect('/');
  });
});
```

Paso 5. Pruebas con `curl`. Sin sesión:

```bash
curl -i http://localhost:3000/recepcion/agenda
```

Resultado esperado tras el arreglo: `HTTP/1.1 302 Found` y la cabecera `Location: /login`. Con la cookie de
un socio, que llega al login con `connect.sid` (el nombre por defecto de express-session), la reserva de
otro socio debe dar `403`:

```bash
curl -i -b "connect.sid=<cookie-del-socio>" http://localhost:3000/reservas/17
```

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (identifica el `TypeError`, explica que el visitante anónimo llega sin usuario en la sesión y da la respuesta correcta: redirección a login sin sesión y `403` por rol).
- Apartado 2: 2 puntos (distingue identificación, autenticación y autorización con un ejemplo de cada una en el caso).
- Apartado 3: 3 puntos (autorización comprobada en el servidor y por recurso, no solo por rol ni en la interfaz).
- Apartado 4: 3 puntos (regeneración de la sesión en el login frente a la fijación, con la prueba con `curl`).

**Comentario.** La autorización se comprueba en el servidor, en cada petición, sobre el recurso concreto. El
caso mezcla dos síntomas que parecen distintos y tienen la misma raíz: el servidor asume que la sesión
siempre trae un usuario. La contraseña se compara en claro en este código; ese fallo es de otro tema y se
corrige en el técnico, parte 2, con el hash.

---

## Caso 7. Una foto de perfil que no es una foto

**Nivel: 2**

**Enunciado.** Los socios suben una foto de perfil para su tarjeta, JPEG (grupo conjunto de expertos en fotografía) o PNG (gráficos de red portátiles), de 2 MB como máximo. La
implementación actual guarda el fichero en `public/subidas/` con el nombre que envía el cliente y confía
en el tipo declarado:

```js
app.post('/perfil/foto', requiereSesion, subida.single('foto'), async (req, res) => {
  const destino = `public/subidas/${req.file.originalname}`;
  await fs.promises.writeFile(destino, req.file.buffer);
  res.redirect('/perfil');
});
```

Donde `subida` es un middleware de lectura de ficheros configurado sin límites y con el fichero en memoria.

**Se pide.**

1. Demostrar un fallo de nombre de fichero con un fichero de prueba.
2. Identificar los fallos restantes: tipo, tamaño, ubicación y cómo se sirve.
3. Escribir la versión segura, con validación del contenido, nombre generado y ubicación fuera de `public`.
4. Decir qué respuesta se da en cada caso de error.

**Solución.**

Paso 1. El nombre viene del cliente. Con este comando se envía un HTML con un nombre que sube dos niveles:

```bash
curl -i -b cookies.txt -F "foto=@prueba.html;filename=../../servidor.js;type=image/jpeg" \
  http://localhost:3000/perfil/foto
```

El nombre `../../servidor.js` lo elige el cliente, y el código lo pega en la ruta sin mirarlo: construiría `public/subidas/../../servidor.js`, que sale de `public` y apunta al código de la aplicación. Dependiendo de la librería, ese ataque llega entero o no. Con multer 2.5.0, que es lo habitual, el nombre original se recorta por defecto a su parte final (opción `preservePath` a `false`): en la ejecución, `req.file.originalname` valió `servidor.js`, sin las dos subidas de nivel, y la ruta se queda dentro de `public/subidas`.

Eso no deja el fallo resuelto, solo lo estrecha: el cliente sigue eligiendo el nombre, así que puede sobrescribir un fichero que ya esté en esa carpeta (la foto de otro socio, o un `servidor.js` subido antes), y con otra librería o con `preservePath: true` el recorrido de rutas es real. Este es el primer fallo, y es de nombre.

Paso 2. Fallos restantes:

- Tipo: el `type=image/jpeg` lo declara el cliente. El servidor no lee el contenido, así que un HTML con
  nombre `.jpg` pasa la comprobación.
- Ubicación: al guardar en `public`, el fichero se sirve tal cual. Un HTML subido se ejecuta en el origen
  de la aplicación y hay un XSS almacenado.
- Tamaño: sin límite, un cliente puede llenar el disco con un solo envío.

Paso 3. Versión segura. Se comprueba el contenido por sus primeros bytes. JPEG empieza por `FF D8 FF` y
PNG por la firma `89 50 4E 47 0D 0A 1A 0A`. El nombre lo genera el servidor, y el fichero se guarda en una
carpeta que no es pública:

```js
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs/promises';

const RAIZ_SUBIDAS = path.resolve('storage', 'subidas');

function tipoRealDeImagen(buffer) {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  const firmaPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buffer.subarray(0, 8).equals(firmaPng)) return 'png';
  return null;
}

app.post('/perfil/foto', requiereSesion, subida.single('foto'), async (req, res) => {
  if (!req.file) return res.status(400).send('Falta la foto');
  const extension = tipoRealDeImagen(req.file.buffer);
  if (!extension) return res.status(415).send('Solo JPEG o PNG');
  const nombre = `${randomUUID()}.${extension}`;
  await fs.writeFile(path.join(RAIZ_SUBIDAS, nombre), req.file.buffer);
  await usuarios.guardarFoto(req.session.usuario.id, nombre);
  res.redirect('/perfil');
});
```

Para que `subida` entregue `req.file.buffer`, el almacenamiento tiene que ser en memoria. El límite de 2 MB
se configura en el middleware de subida, en la opción de tamaño de fichero. Un fichero que lo supera
produce un error que llega al manejador de errores, que debe responder `413`. La versión de la librería
de subida debe comprobarse en su documentación [comprobar], porque la compatibilidad con Express 5 depende
de ella.

Paso 4. Servir la imagen con `res.sendFile`, con la raíz fijada. La opción `root` rechaza las rutas que
salen de esa carpeta, y `nosniff` impide que el navegador reinterprete el contenido:

```js
app.get('/fotos/:nombre', requiereSesion, (req, res) => {
  res.sendFile(req.params.nombre, {
    root: RAIZ_SUBIDAS,
    headers: { 'X-Content-Type-Options': 'nosniff' },
  });
});
```

Paso 5. Respuestas por caso: sin foto, `400`; tipo no permitido, `415`; tamaño excedido, `413`; éxito,
redirección al perfil. Cada código dice algo distinto al cliente, y eso permite que la interfaz muestre el
mensaje correcto.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (demostración de que el nombre lo elige el cliente, con el comando y lo que se escribe).
- Apartado 2: 2 puntos (identifica la confianza en el tipo declarado, la ubicación pública y la ausencia de límite).
- Apartado 3: 4 puntos (validación por contenido, nombre generado por el servidor, límite de tamaño, guardado fuera de `public` y servicio con la raíz fijada y `nosniff`).
- Apartado 4: 2 puntos (códigos 400, 413 y 415 distintos y justificados).

**Comentario.** En una subida, la extensión y el tipo declarado son datos del cliente, no hechos. El fallo más
caro es guardar en un sitio que el servidor sirve sin control: el fichero deja de ser un dato y se convierte
en algo que el navegador puede ejecutar. Un fichero subido no debe ejecutarse nunca, aunque su tipo sea
correcto.

---

## Caso 8. Monolito modular o servicios separados

**Nivel: 3. Decisión, e integra apartados del técnico**

**Enunciado.** El club de pádel del caso 1 quiere añadir tres cosas en un año: pagos online, avisos por
correo y una app para recepción. Hay dos personas en el equipo, un servidor, unos 300 socios y un
pico de unas 40 peticiones por minuto en las horas de más reservas. Dos propuestas están
sobre la mesa:

- Opción A, monolito modular: una sola aplicación Express, con módulos por dominio (reservas, pagos,
  avisos) y una sola base de datos. Cada módulo expone una interfaz pública y no toca las tablas de otro.
- Opción B, servicios separados: un servicio de reservas, otro de pagos y otro de avisos, cada uno con su
  base de datos, comunicados por HTTP (protocolo de transferencia de hipertexto) y una cola de mensajes.

**Se pide.**

1. Identificar los requisitos que deciden la elección.
2. Elegir una opción y defenderla con criterio. Describir qué condiciones harían cambiar la elección.
3. Mostrar la frontera entre módulos en el código.
4. Integrar al menos dos apartados del técnico, con una prueba y con la configuración.

**Solución.**

Paso 1. Requisitos que deciden: el tamaño del equipo (dos personas), la carga real (decenas de peticiones
por minuto, no miles), la necesidad de desplegar cada parte por separado (no hay ninguna) y el coste de
equivocarse. Un servicio separado cuesta una red que puede fallar, una trazabilidad distribuida, pruebas de
contrato y un despliegue por servicio. Con dos personas, ese coste es alto y el beneficio, por ahora, nulo.

Paso 2. Elección: la opción A. Se defiende porque la frontera se puede dibujar hoy sin pagar el coste de la
red, y si un módulo necesita separarse, sus interfaces públicas ya dicen qué se mueve. Si el equipo crece,
o si los pagos requieren un aislamiento que el club no pueda cubrir en el mismo servidor, la opción B
pasa a tener sentido. Esas condiciones se escriben, para revisarlas cuando ocurran. El coste de equivocarse
es asimétrico: si se elige A y luego hace falta B, cortar fronteras cuesta trabajo; si se elige B sin
necesidad, el equipo paga cada mes la operación de tres servicios.

Paso 3. Estructura y frontera. Las carpetas siguen la arquitectura en capas dentro de cada módulo:

```text
club/
  src/
    reservas/
      servicio.js       reglas de negocio, sin HTTP
      rutas.js          HTTP: valida y llama al servicio
      repositorio.js    consultas SQL del modulo
      reglas.js         funciones puras
      index.js          interfaz publica del modulo
    pagos/
      index.js
    avisos/
      index.js
    comun/
      configuracion.js
      registro.js
  test/
```

El módulo de reservas llama al de pagos solo por su interfaz pública:

```js
// src/reservas/servicio.js
import { cobrar } from '../pagos/index.js';

export async function reservarPista({ socioId, pistaId, inicio }) {
  // reglas de negocio aquí; el cobro pasa por la interfaz de pagos
  const reserva = await crearReserva({ socioId, pistaId, inicio });
  await cobrar({ socioId, referencia: reserva.id, importe: 0 });
  return reserva;
}
```

Paso 4a. Pruebas, apartado 2.3 «Pruebas y calidad» del técnico, parte 1. La regla de anulación es pura, así que se prueba
sin base de datos:

```js
// src/reservas/reglas.js
export function puedeAnular(inicio, ahora, horasMinimas = 12) {
  const margen = inicio.getTime() - ahora.getTime();
  return margen >= horasMinimas * 60 * 60 * 1000;
}
```

```js
// test/reglas.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { puedeAnular } from '../src/reservas/reglas.js';

test('se puede anular con 12 horas exactas de antelación', () => {
  const ahora = new Date('2026-12-01T08:00:00');
  const inicio = new Date('2026-12-01T20:00:00');
  assert.equal(puedeAnular(inicio, ahora), true);
});
```

La prueba de integración, que sí usa la base de datos de prueba, comprueba que una reserva solo aparece
una vez para la misma pista e inicio. Se ejecutan las dos con el ejecutor de pruebas de Node, `node --test`.

Paso 4b. Configuración y registro, apartados 2.10 «Secretos y configuración por entorno» (parte 2) y 3.11
«Registro (logging)» (parte 1). La configuración se lee una vez, se valida al arrancar y no contiene secretos:

```js
// src/comun/configuracion.js
const requeridas = ['DATABASE_URL', 'SESSION_SECRET'];

for (const nombre of requeridas) {
  if (!process.env[nombre]) {
    throw new Error(`Falta la variable de entorno ${nombre}`);
  }
}

export const configuracion = {
  baseDeDatos: process.env.DATABASE_URL,
  sesionSecreto: process.env.SESSION_SECRET,
  entorno: process.env.NODE_ENV ?? 'desarrollo',
};
```

Si falta una variable, el proceso no arranca. Un error así aparece en el despliegue, no a media tarde.
Cada módulo registra con un mismo formato, con el nombre del módulo y un identificador de petición, de
modo que una reserva fallida se puede seguir entre el módulo de reservas y el de pagos.

Paso 5. Qué se decide y qué no. La decisión de arquitectura no es permanente: se revisa cuando cambien las
condiciones que la justifican. Lo que sí es permanente es la disciplina de las fronteras: si el módulo de
pagos no toca las tablas de reservas, separarlo algún día cuesta una semana, no un trimestre.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (identifica los requisitos que deciden: tamaño de equipo, carga, despliegue y coste de equivocarse).
- Apartado 2: 2 puntos (defiende una opción con criterio y describe las condiciones que harían cambiarla).
- Apartado 3: 2 puntos (frontera por interfaz pública y capas dentro de cada módulo, mostradas en el código).
- Apartado 4: 4 puntos (integra al menos dos apartados del técnico: «Pruebas y calidad», con una prueba unitaria sin base de datos y una de integración con su motivo, y «Secretos y configuración por entorno» y «Registro (logging)», con código y su efecto en el despliegue).

**Comentario.** El error habitual es elegir por moda. Los servicios separados son una buena solución para un
problema que aún no existe. Si tu respuesta es B, la rúbrica valora lo mismo: que los requisitos decidan, que
el coste de equivocarse esté contado y que la frontera exista en el código. La elección es menos importante
que poder defenderla y revisarla.

---

## Autocorrección

Para dar un caso por bueno, la nota tiene que ser de 7 o más sobre 10. Si no llegas, vuelve al apartado del
técnico que aparece en la tabla y resuelve el caso otra vez sin mirar la solución.

| Caso | Para darlo por bueno | Qué repasar | Apartado del técnico |
| --- | --- | --- | --- |
| 1. Del requisito al diagrama | 7 o más | Requisitos verificables, caso de uso y multiplicidades | Técnico, parte 1, 2.2: «Requisitos, casos de uso y UML mínimo» |
| 2. Separar responsabilidades | 7 o más | Modelo, controlador y vista; lógica pura | Técnico, parte 1, 2.6: «Arquitectura web: capas y MVC» |
| 3. Una API que contesta dos veces | 7 o más | Respuesta única, manejador de errores y códigos de estado | Técnico, parte 1, 3.8 y 3.3: «Middleware» y «Códigos de estado» |
| 4. Un comentario que ejecuta código | 7 o más | Escape en la salida y XSS almacenado | Técnico, parte 2, 2.4: «XSS: reflejado, almacenado y de DOM» |
| 5. El formulario de otro sitio | 7 o más | Token sincronizador y orden de middleware | Técnico, parte 2, 2.3: «CSRF: token de sincronización» |
| 6. Sesión sin usuario y permisos | 7 o más | Identificación, autenticación, autorización y fijación de sesión | Técnico, parte 2, 2.2: «Sesiones: fijación y cookie de sesión» |
| 7. Una foto de perfil que no es una foto | 7 o más | Tipo por contenido, nombre generado y ubicación | Técnico, parte 2, 2.7: «Subida de ficheros» |
| 8. Monolito modular o servicios | 7 o más | Decisión con criterio, fronteras, pruebas y configuración | Técnico, parte 1, 2.3 y 3.11: «Pruebas y calidad» y «Registro (logging)»; parte 2, 2.10: «Secretos y configuración por entorno» |

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
