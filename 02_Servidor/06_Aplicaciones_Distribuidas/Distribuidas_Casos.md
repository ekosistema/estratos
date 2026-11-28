---
title: "Aplicaciones distribuidas · Casos prácticos resueltos"
description: "Siete casos resueltos sobre diseño de una API REST, un 200 que oculta un error, versionado, OAuth con PKCE, webhooks idempotentes, llamada síncrona o cola, y canal en directo."
section: servidor
unit: distribuidas
unit_n: 6
kind: casos
order: 50
revision: 2026-11
estado: borrador
tags:
  - api
  - http
  - rest
  - casos
---

# Aplicaciones distribuidas · Casos prácticos resueltos

> **Cómo usar esto.** Cada caso trae enunciado, lo que se pide, solución y una rúbrica de diez puntos.
> Resuélvelo primero sin mirar la solución y puntúate. Lo que más enseña es **justificar** cada decisión:
> en una API (interfaz de programación de aplicaciones), un código de estado sin razón no le sirve a nadie, porque otro equipo lo consume sin verte.

Los siete casos recorren la unidad: diseño de recursos, un error que llega con código 200, versionado,
OAuth con PKCE (clave de prueba para el intercambio de código), webhook con reintentos e idempotencia, una decisión entre llamada síncrona y cola, y la elección del canal en directo con la lectura de un WSDL. Los
casos 2 y 5 son de depuración: hay un síntoma, código completo y un mensaje de error, y hay que llegar a
la causa. Los casos 6 y 7 son de decisión; el 6 integra apartados del técnico: idempotencia, reintentos y errores.

**Nota de entorno.** El código de los casos 2 y 5 se ejecutó el 28 de noviembre de 2026 con Node 26.13 y
Express 5.3.0, y los mensajes de error que se citan (el `TypeError` del caso 2, el 401 y el 409 de las
comprobaciones) son los que salieron. Los valores del apéndice B de la RFC (petición de comentarios) 7636 del caso 4 se comprobaron con
`node:crypto`. El resto son fragmentos de diseño que no se ejecutan por separado.

---

## Caso 1. Recursos de un banco de herramientas

**Nivel: 1**

**Enunciado.** Un banco de herramientas de barrio presta taladros, escaleras y cortacéspedes a sus socios.
Hoy todo se apunta en una hoja de cálculo. La asociación quiere una API para que una aplicación móvil y
una web hagan tres cosas: consultar qué herramientas están libres, reservar una herramienta para una fecha
y registrar la entrega y la devolución. Hay tres tipos de usuario: socio, voluntario del mostrador y junta
directiva, que solo lee estadísticas.

**Se pide.**

1. Define los recursos, sus nombres y las relaciones entre ellos.
2. Para cada operación, indica el método HTTP (protocolo de transferencia de hipertexto), la ruta, el código de éxito y el código de error más probable.
3. Justifica por qué la devolución no es un `PUT` sobre el préstamo.
4. Define cómo se pagina y se filtra el listado de herramientas libres.

**Solución.**

REST (Representational State Transfer) no es un protocolo: es un estilo que organiza la API alrededor de
recursos con nombre y de verbos HTTP con significado. El problema previo es que cada equipo inventa rutas
distintas para la misma cosa. La pregunta que responde es qué es el recurso y qué le hace cada verbo. Es
mala elección cuando el flujo es de eventos entre sistemas que no esperan respuesta; ahí conviene una cola.

Recursos: `socios`, `herramientas`, `reservas` y `prestamos`. Una reserva es una intención («quiero el
taladro el sábado») y un préstamo es un hecho («el taladro salió del local a las diez»). Separarlos evita
que una reserva cancelada deje rastro en el historial de préstamos.

| Operación | Método y ruta | Éxito | Error habitual |
| --- | --- | --- | --- |
| Listar herramientas libres | `GET /herramientas?estado=libre&categoria=jardin&page=2&per_page=20` | 200 | 422 si `per_page` supera el máximo |
| Ver una herramienta | `GET /herramientas/{id}` | 200 | 404 |
| Reservar | `POST /reservas` | 201 con `Location` | 409 si ya está reservada esas fechas |
| Cancelar una reserva | `DELETE /reservas/{id}` | 204 | 409 si ya se entregó |
| Registrar entrega | `POST /prestamos` con `reserva_id` | 201 | 409 si la reserva no está activa |
| Registrar devolución | `POST /prestamos/{id}/devolucion` | 200 | 409 si ya estaba devuelto |
| Ver estadísticas | `GET /estadisticas/prestamos?desde=2026-01-01` | 200 | 403 si no es de la junta |

La devolución no es un `PUT` sobre el préstamo por tres razones. Una devolución es una transición de estado
con reglas: solo se devuelve lo que está prestado, y una sola vez. Una acción con nombre (`/devolucion`)
expresa esa regla. Un `PUT` con el recurso completo obliga al cliente a reenviar socio, fechas y herramienta,
que no cambian, y deja la regla en manos de quien escribe el cliente. Una alternativa válida es
`PATCH /prestamos/{id}` con `{"estado": "devuelto"}`, siempre que el servidor valide la transición. Lo que
no vale es un `PUT` que cambie el estado a ciegas.

Paginación: con `page` y `per_page` basta para un banco con un centenar de herramientas. El problema
aparece cuando los datos cambian mientras el usuario pasa de página: un elemento se repite o se salta. Para
listados que cambian mucho se usa paginación por cursor, con un valor opaco que el servidor devuelve en cada
respuesta. El listado devuelve los datos y la información de página:

```json
{
  "datos": [{ "id": 14, "nombre": "Taladro percutor", "estado": "libre" }],
  "pagina": { "numero": 2, "por_pagina": 20, "total": 87 }
}
```

Un error de conflicto sigue el formato de problema (problem details, RFC 9457), con el mismo aspecto en
todas las rutas:

```json
{
  "type": "https://banco.ejemplo.test/errores/herramienta-reservada",
  "title": "La herramienta ya está reservada",
  "status": 409,
  "detail": "El taladro 14 tiene una reserva del 12 al 13 de diciembre."
}
```

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (recursos en plural, relaciones claras, reserva y préstamo separados).
- Apartado 2: 3 puntos (método, ruta y códigos correctos en al menos cinco operaciones, con el error de conflicto en un cuerpo consistente con `type`, `title` y `status`).
- Apartado 3: 2 puntos (la devolución se justifica como transición con regla, no como `PUT`).
- Apartado 4: 3 puntos (paginación y filtrado con su coste; límite de `per_page` y cursor frente a página).

**Comentario.** El error más frecuente es diseñar pensando en pantallas («la pantalla de devolución») en
lugar de recursos. El segundo es poner verbos en la ruta (`/crearReserva`), que obliga a memorizar nombres
en lugar de deducirlos. El tercero es devolver 200 cuando no hay stock: sin stock es un conflicto, no un
éxito. Lo verás en el caso 2 con consecuencias reales.

---

## Caso 2. Un 200 que miente

**Nivel: 2. Depuración**

**Enunciado.** Una tienda pequeña tiene una API de pedidos. La aplicación móvil muestra «Pedido creado»
cada vez que el servidor contesta con un código 2xx, y el equipo de atención dice que hay clientes con
pedidos que no aparecen en ningún sitio. Además, un técnico ha probado el servidor con `curl -d` y la
consola del servidor ha mostrado un error. Este es el servidor:

```js
// servidor.js
import express from 'express';

const app = express();
app.use(express.json());

const stock = new Map([['sku-100', 3], ['sku-200', 0]]);
const pedidos = [];

function reservarStock(sku, cantidad) {
  const disponible = stock.get(sku);
  if (disponible === undefined) return { ok: false, motivo: 'sku-desconocido' };
  if (disponible < cantidad) return { ok: false, motivo: 'sin-stock' };
  stock.set(sku, disponible - cantidad);
  return { ok: true };
}

app.post('/pedidos', (req, res) => {
  const { sku, cantidad } = req.body;
  const reserva = reservarStock(sku, cantidad);

  if (!reserva.ok) {
    res.status(200).json({ error: reserva.motivo });
    return;
  }

  const pedido = { id: pedidos.length + 1, sku, cantidad, estado: 'creado' };
  pedidos.push(pedido);
  res.status(201).json(pedido);
});

app.listen(3000, () => console.log('Escuchando en 3000'));
```

El mensaje que aparece en la consola del servidor cuando el técnico envía el pedido con `curl -d` es este
(la traza que lo sigue apunta a la línea donde se desestructura `req.body`):

```text
TypeError: Cannot destructure property 'sku' of 'req.body' as it is undefined.
```

**Se pide.**

1. Explica por qué un 2xx que lleva un error es un fallo de contrato y qué ve el cliente.
2. Localiza la causa del `TypeError` con un procedimiento de diagnóstico, no por intuición.
3. Corrige el servidor: validación de entrada, códigos de estado correctos y un cuerpo de error consistente.
4. Escribe la comprobación con `curl` que demuestre la corrección, con al menos tres peticiones.

**Solución.**

**Paso 1. Reproducir con la cabecera a la vista.** Con `curl -i` se ven el código de estado y las cabeceras,
que es lo que el cliente decide:

```text
$ curl -i -X POST http://localhost:3000/pedidos \
    -H "Content-Type: application/json" \
    -d '{"sku":"sku-200","cantidad":1}'
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"error":"sin-stock"}
```

El cliente móvil comprueba `response.ok`, que es verdadero para cualquier 2xx. Para él, esta respuesta es un
«Pedido creado». El 200 es el primer fallo, y el cuerpo con `error` queda ignorado.

**Paso 2. Reproducir el segundo síntoma.** El técnico usó `curl -d` sin cabecera JSON (notación de objetos de JavaScript):

```text
$ curl -i -X POST http://localhost:3000/pedidos -d 'sku=sku-100&cantidad=1'
HTTP/1.1 500 Internal Server Error
```

`express.json()` solo lee cuerpos con `Content-Type: application/json`. Con cualquier otro tipo no toca el
cuerpo, y en Express 5 `req.body` queda como `undefined` (en Express 4 era `{}`). La desestructuración
`const { sku, cantidad } = req.body` lanza el `TypeError` de la consola. La causa de fondo no es el tipo de
contenido: es que el servidor no valida la entrada antes de usarla.

**Paso 3. Separar los dos fallos.** El código tiene tres problemas: decide éxito o fallo por el cuerpo y no
por el estado HTTP; no valida la entrada; y una entrada mala termina en excepción en lugar de en un error
controlado. La corrección los trata uno a uno:

```js
function problema(res, status, titulo, detalle) {
  res.status(status)
     .type('application/problem+json')
     .json({ title: titulo, status, detail: detalle });
}

app.post('/pedidos', (req, res) => {
  const { sku, cantidad } = req.body ?? {};

  if (typeof sku !== 'string' || !Number.isInteger(cantidad) || cantidad < 1) {
    return problema(res, 422, 'Datos no válidos',
      'sku (texto) y cantidad (entero mayor que 0) son obligatorios.');
  }

  const reserva = reservarStock(sku, cantidad);
  if (!reserva.ok && reserva.motivo === 'sku-desconocido') {
    return problema(res, 404, 'Producto no encontrado', `No existe ${sku}.`);
  }
  if (!reserva.ok) {
    return problema(res, 409, 'Sin stock', `No quedan ${cantidad} unidades de ${sku}.`);
  }

  const pedido = { id: pedidos.length + 1, sku, cantidad, estado: 'creado' };
  pedidos.push(pedido);
  res.status(201).location(`/pedidos/${pedido.id}`).json(pedido);
});
```

Con `req.body ?? {}`, el formato incorrecto llega a la validación y se responde 422 en lugar de romper. Si
prefieres distinguir el formato, el 415 (Unsupported Media Type) es el código para un `Content-Type` que no
aceptas; aquí se usa 422 porque el cuerpo llega pero no cumple la validación.

**Paso 4. Comprobación.** Cuatro peticiones, cada una con su resultado, que coincide con el de la ejecución:

```text
$ curl -i -X POST localhost:3000/pedidos -H "Content-Type: application/json" \
    -d '{"sku":"sku-200","cantidad":1}'        -> 409 y cuerpo problem+json
$ curl -i -X POST localhost:3000/pedidos -H "Content-Type: application/json" \
    -d '{"sku":"sku-999","cantidad":1}'        -> 404
$ curl -i -X POST localhost:3000/pedidos -H "Content-Type: application/json" \
    -d '{"sku":"sku-100","cantidad":1}'        -> 201 y cabecera Location
$ curl -i -X POST localhost:3000/pedidos -d 'sku=sku-100&cantidad=1'
                                              -> 422, ya no 500
```

Además, el cliente móvil cambia la decisión: deja de mirar `response.ok` y lee el estado y el cuerpo de
error cuando no es 201.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (explica que el cliente decidía por el estado y que el 200 ocultaba el error).
- Apartado 2: 2 puntos (usa `curl -i`, lee `Content-Type` y el estado, y explica el `req.body` indefinido).
- Apartado 3: 3 puntos (valida la entrada y usa 404, 409, 422 y 201 con `Location`, con error en formato de problema).
- Apartado 4: 3 puntos (comprobación con al menos tres peticiones, incluida la que antes daba 500, y corrige también el cliente para que no dependa solo de `response.ok`).

**Comentario.** Un 2xx con error es de los fallos más caros de una API, porque nadie lo ve en los registros
de errores: el cliente lo da por bueno y el problema aparece días después en el almacén. La regla práctica es
que el estado HTTP es el resultado y el cuerpo lo explica. Y una entrada mala no es una excepción del
servidor: si cae en la validación, la respuesta es un 4xx, no un 500.

---

## Caso 3. Cambiar el precio sin romper a nadie

**Nivel: 2**

**Enunciado.** La API de catálogo de una tienda de vinos se usa desde tres sitios: la web pública, una
aplicación móvil que se actualiza cada seis meses y un socio comercial que importa el catálogo cada noche.
Hoy `GET /productos` devuelve el precio como número de céntimos:

```json
{"id": 12, "nombre": "Albariño Val do Salnés 2024", "precio": 1250, "stock": 40}
```

Se quiere que el precio sea un objeto con importe en texto y moneda, que la categoría pase a ser un objeto
y que `stock` se llame `unidades_disponibles`.

**Se pide.**

1. Clasifica cada cambio en compatible o incompatible, con el motivo.
2. Elige un mecanismo de versión y justifícalo frente a otro que hayas descartado.
3. Escribe el plan de convivencia: qué pasa con la versión anterior, cuánto dura y qué avisa cada respuesta.
4. Describe la prueba que impide romper el contrato en la siguiente entrega.

**Solución.**

**Clasificación.** Un cambio es compatible si un cliente que se fía del contrato anterior sigue funcionando
sin tocar nada. Según eso:

- **Añadir un campo nuevo** (por ejemplo `precio_importe` junto a `precio`) es compatible, siempre que los
  clientes ignoren los campos que no conocen. Es una suposición del cliente, y hay que escribirla en el contrato.
- **Renombrar `stock`** es incompatible: el cliente que lee `stock` recibe `undefined` y no hay error visible.
- **Cambiar `precio` de número a objeto** es incompatible: un cliente que calcula `precio * 1.21` obtiene `NaN`.
- **Cambiar la unidad de `precio` de céntimos a euros sin cambiar el nombre** es la más peligrosa. No hay
  error de tipo ni de ejecución: el precio llega cien veces menor. Un cambio de significado es incompatible
  aunque el tipo siga siendo el mismo.

**Mecanismo.** Hay tres opciones. La expansión sin versión (solo añadir campos) no basta, porque los cambios
de tipo y de unidad rompen clientes. La cabecera de tipo de contenido (`Accept: application/vnd.tienda.v2+json`)
es elegante, pero el cliente que no la envía recibe la versión antigua sin darse cuenta. Por eso se elige la
ruta versionada, `/v2/productos`: el socio que importa cada noche ve la URL (localizador uniforme de recursos) en sus registros y el cambio se
detecta a la primera. Es una elección defendible; la cabecera también lo sería si la API tuviera pocos
clientes, todos conocidos y controlados.

**Plan de convivencia.**

1. Se publica `/v2/productos` con los datos nuevos. `/v1/productos` no cambia ni un byte.
2. Las respuestas de v1 llevan avisos. La cabecera `Sunset` (RFC 8594) indica la fecha de apagado, y un
   enlace `Link` con `rel="deprecation"` apunta a la guía de migración. La cabecera `Deprecation` (RFC 9745)
   marca el momento en que se declaró obsoleta, con una fecha de estructura (`Deprecation: @1751241599`, segundos desde 1970).
3. La convivencia dura doce meses, es decir, dos ciclos de la aplicación móvil. Los registros separan el
   tráfico por cabecera `User-Agent`, y el socio recibe un correo con la fecha de apagado.
4. Al apagar, v1 responde 410 Gone (RFC 9110) con el enlace a la migración. No se redirige a v2: un
   redireccionamiento cambia el significado de los campos sin que el cliente lo note.

Ejemplo de la respuesta de v1 durante la convivencia:

```text
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Sunset: Wed, 30 Jun 2027 23:59:59 GMT
Link: <https://tienda.ejemplo.test/docs/migracion-v2>; rel="deprecation"
```

**Prueba de contrato.** Las pruebas de contrato fijan lo que el cliente necesita, no cómo se implementa el
servidor. Esta prueba se ejecuta en cada entrega y falla si desaparece un campo de v1:

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('v1 conserva los campos que usan los clientes', async () => {
  const res = await fetch('http://localhost:3000/v1/productos/12');
  const cuerpo = await res.json();

  for (const campo of ['id', 'nombre', 'precio', 'stock']) {
    assert.ok(campo in cuerpo, `falta el campo ${campo}`);
  }
  assert.equal(typeof cuerpo.precio, 'number');
});
```

La prueba unitaria del cálculo del precio es otro asunto y vive en la unidad de programación del servidor;
la de contrato es de esta unidad.

**Rúbrica (10 puntos).**

- Apartado 1: 3 puntos (clasifica los cuatro cambios, con el de unidad de precio como caso peligroso).
- Apartado 2: 2 puntos (elige un mecanismo y compara con otro descartado).
- Apartado 3: 2 puntos (plan con fecha de apagado, avisos `Sunset` y `Link`, y 410 al final).
- Apartado 4: 3 puntos (prueba que fija el contrato de v1 y se ejecuta en cada entrega).

**Comentario.** El cambio más caro no es el que da error: es el que cambia el significado sin cambiar el
nombre. Un cliente que lo ignora factura cien veces menos y nadie lo ve hasta fin de mes. Por eso el
contrato incluye unidades, no solo tipos.

---

## Caso 4. Entrar con PKCE, paso a paso

**Nivel: 3**

**Enunciado.** La aplicación de notas «Cuadernos» es una web con servidor propio (Node 26 con Express 5) y
quiere que los usuarios entren con su cuenta de un proveedor de identidad. El proveedor de pruebas es
`auth.ejemplo.test` y soporta OpenID Connect (OIDC) sobre OAuth 2.0. El cliente registrado es
`cuadernos-web`, con redirección a `https://cuadernos.ejemplo.test/callback`. Es un cliente confidencial:
guarda un secreto en el servidor, y aun así usa PKCE.

Antes de los pasos, las siglas con su problema previo:

- **OAuth 2.0** resuelve que una aplicación use tus datos de otro servicio sin que le des tu contraseña. Pregunta
  que responde: qué puede hacer la aplicación y durante cuánto tiempo. Es mala elección para saber quién es
  el usuario.
- **OIDC** añade a OAuth la identidad: el `id_token`, un JWT (token web de JSON) firmado que dice quién se ha autenticado. Pregunta
  que responde: quién es el usuario. Es mala elección si lo que quieres es que otra API acepte la petición.
- **PKCE** (Proof Key for Code Exchange) resuelve que alguien intercepte el código de autorización en la
  redirección y lo canjee por tokens. Pregunta que responde: quién inició esta petición. Es mala elección
  como sustituto de validar la respuesta, porque protege un paso y no todo el flujo.

**Se pide.**

1. Genera el `code_verifier` y el `code_challenge` con el método S256.
2. Escribe la petición de autorización con `state` y `nonce` y explica para qué sirve cada parámetro.
3. Escribe la petición de canje del código y la respuesta que se espera.
4. Enumera las comprobaciones que se hacen sobre el `id_token` antes de crear la sesión.
5. Explica, en una frase por cada uno, quién demuestra qué a quién en el flujo.

**Solución.**

**Paso 1. Verifier y challenge.** El `code_verifier` es una cadena aleatoria de 43 a 128 caracteres
(RFC 7636). El `code_challenge` es el resumen SHA-256 del verifier, codificado en base64url, sin relleno.
Generar un verifier de 32 bytes aleatorios produce exactamente 43 caracteres:

```js
import crypto from 'node:crypto';

const verifier = crypto.randomBytes(32).toString('base64url');
const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
```

Los valores del apéndice B de la RFC 7636 sirven para comprobar la implementación:

```text
code_verifier  = dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
code_challenge = E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
```

El verifier se guarda en la sesión del servidor. Nunca viaja por la redirección del navegador.

**Paso 2. Petición de autorización.** El servidor redirige al navegador a esta URL (en una sola línea):

```text
https://auth.ejemplo.test/authorize?response_type=code&client_id=cuadernos-web&redirect_uri=https%3A%2F%2Fcuadernos.ejemplo.test%2Fcallback&scope=openid%20profile%20email&state=Kq3vX9mR2t&nonce=Zb7wP4hL0s&code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256
```

- `state` es un valor aleatorio guardado en la sesión. Al volver, el servidor comprueba que coincide. Sin
  esa comprobación, un atacante puede hacer que el navegador de la víctima complete un inicio de sesión que
  él ha preparado (ataque de fijación o de login CSRF).
- `nonce` viaja dentro del `id_token`. Si el valor que devuelve el proveedor no es el de esta sesión, el
  `id_token` se ha reutilizado de otra petición.
- `scope=openid` es lo que pide OIDC. Sin él, la respuesta es solo OAuth y no hay `id_token`.

**Paso 3. Callback y canje.** El proveedor autentica al usuario (contraseña, y si procede segundo factor) y
redirige al callback con un código de un solo uso y de vida corta:

```text
https://cuadernos.ejemplo.test/callback?code=SplxlOBeZQQYbYS6WxSbIA&state=Kq3vX9mR2t
```

El servidor compara `state` con el guardado. Si no coincide, responde 400 y no canjea nada. Si coincide,
canjea el código en el endpoint de tokens:

```text
POST /token HTTP/1.1
Host: auth.ejemplo.test
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code
&code=SplxlOBeZQQYbYS6WxSbIA
&redirect_uri=https%3A%2F%2Fcuadernos.ejemplo.test%2Fcallback
&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
```

Como `cuadernos-web` es confidencial, la petición también lleva `Authorization: Basic`, con el identificador
y el secreto en base64. El secreto vive en el servidor y nunca en el navegador. La respuesta esperada es un
200 con cuatro piezas:

```json
{
  "token_type": "Bearer",
  "expires_in": 300,
  "access_token": "eyJhbGciOiJSUzI1NiIs... (truncado)",
  "id_token": "eyJhbGciOiJSUzI1NiIs... (truncado)",
  "refresh_token": "(opaco, guardado en el servidor)"
}
```

Cada pieza tiene un uso distinto. El código sirve una sola vez para obtener tokens. El `access_token` se
presenta a la API de recursos. El `id_token` dice quién es el usuario y lo valida la aplicación. El
`refresh_token` pide tokens nuevos sin volver a pedir contraseña, y no sale del servidor.

**Paso 4. Validar el `id_token` antes de crear la sesión.** Un JWT tiene tres partes en base64url. Leer el
payload es decodificar, no verificar: cualquiera puede escribir un payload. Antes de confiar en el token, se
comprueba:

1. **Firma**, con la clave pública del proveedor, obtenida del JWKS (conjunto de claves web de JSON) que anuncia su documento de descubrimiento
   (`/.well-known/openid-configuration`). Se rechaza el algoritmo `none`.
2. **`iss`**, que debe ser exactamente `https://auth.ejemplo.test`.
3. **`aud`**, que debe contener `cuadernos-web`.
4. **`exp`**, que no debe estar vencido, y `iat`, que debe ser razonable.
5. **`nonce`**, que debe coincidir con el guardado en la sesión.

Lo recomendable es no implementar esta validación a mano, sino usar una biblioteca que la haga (por ejemplo
`jose` en npm, versión 6.2 en noviembre de 2026) y pasarle las cinco comprobaciones como opciones. Solo después se crea la
sesión propia del servidor, con una cookie `HttpOnly`, `Secure` y `SameSite`. Las cookies tienen su dueño
en la unidad de programación del servidor; aquí basta con enlazarlas.

**Paso 5. Quién demuestra qué a quién.**

- El **usuario** demuestra al proveedor quién es, con su contraseña o su segundo factor.
- La **aplicación** demuestra al proveedor que es la misma que empezó la petición, con el `code_verifier`
  (y con su secreto, por ser confidencial).
- El **proveedor** demuestra a la aplicación que el `id_token` es suyo, con la firma que se verifica con el JWKS.
- La **aplicación** demuestra a la API de recursos que tiene permiso, presentando el `access_token` como
  portador (Bearer).

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (verifier de 43 caracteres o más, challenge S256 correcto y comprobado con el apéndice B).
- Apartado 2: 2 puntos (`state` y `nonce` con su función, y `scope=openid` explicado).
- Apartado 3: 2 puntos (canje con `code_verifier` y `redirect_uri` idéntica, y las cuatro piezas distinguidas).
- Apartado 4: 2 puntos (firma, `iss`, `aud`, `exp` y `nonce`, sin decodificar como si fuera verificar).
- Apartado 5: 2 puntos (los cuatro actores y lo que demuestra cada uno).

**Comentario.** PKCE no sustituye al secreto del cliente: protege el código en la redirección, que pasa por el
navegador y por el historial. El borrador de OAuth 2.1 exige PKCE a todos los clientes (sigue siendo un borrador en noviembre de 2026).
El fallo más común no es técnico, sino conceptual: confundir autorización con autenticación. El
`access_token` dice qué puede hacer quien lo presenta, no quién es el usuario; para eso está el `id_token`,
y solo cuenta si se ha verificado.

---

## Caso 5. El correo que llega tres veces

**Nivel: 2. Depuración**

**Enunciado.** Una tienda recibe de su proveedor de pagos un webhook (una petición HTTP que el proveedor envía
al servidor de la tienda cuando pasa algo) cuando un cliente paga: el evento `pago.confirmado`. El proveedor
reintenta cuando no recibe un 2xx en diez segundos, con retroceso exponencial. Hay dos síntomas. Algunos
webhooks auténticos se rechazan con el mensaje «Firma no válida». Y algunos clientes reciben el correo de
confirmación dos o tres veces. Este es el receptor:

```js
// webhook.js
import express from 'express';
import crypto from 'node:crypto';

const app = express();
app.use(express.json());

const SECRETO = process.env.WEBHOOK_SECRET ?? 'whsec_demo';
const pagados = new Set();

function firmaValida(cuerpo, firmaRecibida) {
  const esperada = crypto
    .createHmac('sha256', SECRETO)
    .update(cuerpo)
    .digest('hex');
  return esperada === firmaRecibida;
}

async function marcarPagado(pedido) {
  pagados.add(pedido);
}

async function enviarCorreo(pedido) {
  await new Promise((resolver) => setTimeout(resolver, 12000)); // servidor SMTP lento
  console.log(`Correo enviado para el pedido ${pedido}`);
}

app.post('/webhooks/pagos', async (req, res) => {
  const cuerpo = JSON.stringify(req.body);
  if (!firmaValida(cuerpo, req.get('X-Firma'))) {
    return res.status(401).json({ error: 'Firma no válida' });
  }

  const evento = req.body;
  if (evento.tipo === 'pago.confirmado') {
    await marcarPagado(evento.pedido);
    await enviarCorreo(evento.pedido);
  }
  res.status(200).json({ recibido: true });
});

app.listen(3000);
```

Una prueba manual con un evento firmado sobre su cuerpo exacto produce esta respuesta:

```text
$ curl -i -X POST localhost:3000/webhooks/pagos \
    -H "Content-Type: application/json" \
    -H "X-Firma: 9f2c...e41a" \
    -d '{"id": "evt_4812", "tipo": "pago.confirmado", "pedido": 4812}'
HTTP/1.1 401 Unauthorized
Content-Type: application/json; charset=utf-8

{"error":"Firma no válida"}
```

El valor de `X-Firma` está abreviado a propósito: lo importante es que el cálculo se hizo sobre los bytes
`{"id": "evt_4812", "tipo": "pago.confirmado", "pedido": 4812}`, con espacios, tal como los envió el proveedor.

**Se pide.**

1. Explica por qué una firma auténtica falla, y qué bytes son los que hay que firmar.
2. Explica con la secuencia en el tiempo por qué llegan correos repetidos.
3. Corrige el receptor: verificación sobre el cuerpo bruto con comparación en tiempo constante, deduplicación
   por identificador de evento y respuesta rápida con el envío fuera de la petición.
4. Indica qué responde el receptor en cada caso y cómo se prueba que un reenvío no duplica nada.

**Solución.**

**Paso 1. Diagnosticar la firma.** Un webhook se firma sobre el cuerpo tal como viaja por la red. El
middleware `express.json()` lo convierte en un objeto, y `JSON.stringify(req.body)` lo vuelve a escribir con
su propio formato: quita los espacios, puede reordenar escapes y cambia las secuencias Unicode. El HMAC (código de autenticación de mensajes basado en hash) que se
calcula es sobre otros bytes, y la comparación falla aunque el emisor sea legítimo. Para confirmarlo, el
diagnóstico imprime los dos textos y los compara:

```js
console.log(JSON.stringify(req.body));  // lo que el servidor reconstruye
```

La corrección es leer el cuerpo como bytes (`express.raw`), verificar la firma sobre esos bytes y parsear
después. Además, la comparación se hace en tiempo constante, para que el tiempo de respuesta no revele cuántos
caracteres coinciden. Por eso se comparan buffers con `crypto.timingSafeEqual`, que exige la misma longitud.

**Paso 2. La secuencia de los correos.** La cronología que produce los duplicados es esta:

1. t = 0 s: llega el evento. El receptor marca el pedido y empieza a enviar el correo.
2. t = 10 s: el proveedor no ha recibido 2xx y programa un reintento.
3. t = 12 s: el servidor SMTP (protocolo simple de transferencia de correo) responde, se envía el primer correo y el receptor contesta 200. Ya es tarde:
   el proveedor ya lo considera un fallo.
4. Tras el retroceso, llega el reintento. El receptor no sabe que ese evento ya se procesó, así que marca y
   envía el correo otra vez.

La causa de fondo no es el correo. Es que el receptor hace trabajo lento dentro de la petición y no tiene
ningún identificador que deduplique. Un webhook se entrega «al menos una vez»: el proveedor prefiere repetir
antes que perder un evento. Quien recibe tiene que tolerar la repetición.

**Paso 3. La corrección.**

```js
import express from 'express';
import crypto from 'node:crypto';

const app = express();
const SECRETO = process.env.WEBHOOK_SECRET ?? 'whsec_demo';
const procesados = new Set(); // en producción: tabla con restricción UNIQUE, ver el paso 4
const cola = [];              // en producción: una cola real con un consumidor aparte

function firmaValida(cuerpoBruto, firmaRecibida) {
  if (!Buffer.isBuffer(cuerpoBruto) || typeof firmaRecibida !== 'string') return false;
  const esperada = crypto.createHmac('sha256', SECRETO).update(cuerpoBruto).digest();
  const recibida = Buffer.from(firmaRecibida, 'hex');
  return recibida.length === esperada.length && crypto.timingSafeEqual(recibida, esperada);
}

app.post('/webhooks/pagos',
  express.raw({ type: 'application/json' }),
  (req, res) => {
    if (!firmaValida(req.body, req.get('X-Firma'))) {
      return res.status(401).json({ error: 'Firma no válida' });
    }

    // Una firma válida no garantiza un cuerpo útil: sin JSON o sin id no se puede procesar ni deduplicar.
    let evento;
    try {
      evento = JSON.parse(req.body.toString('utf8'));
    } catch {
      return res.status(400).json({ error: 'Cuerpo no válido' });
    }
    if (typeof evento?.id !== 'string') {
      return res.status(400).json({ error: 'Falta el identificador del evento' });
    }

    if (procesados.has(evento.id)) {
      return res.status(200).json({ recibido: true, duplicado: true });
    }
    procesados.add(evento.id);

    if (evento.tipo === 'pago.confirmado') {
      cola.push({ tipo: 'correo', pedido: evento.pedido });
    }
    res.status(200).json({ recibido: true });
  });

app.listen(3000);
```

El receptor ya no envía el correo: deja un trabajo en la cola y responde en milisegundos (1,8 ms en la ejecución, frente a 12 s del original). El identificador del evento es obligatorio: sin él, el primer evento sin `id` se guardaría como `undefined` y todos los siguientes se tomarían por duplicados y se perderían en silencio. El consumidor envía
el correo, con sus propios reintentos, fuera de la petición del proveedor.

**Paso 4. Por qué la deduplicación debe ser atómica.** El `Set` de memoria basta para ver la idea, pero
desaparece al reiniciar el servidor y no sirve con varias instancias. En producción, la comprobación y la
escritura van en la misma transacción de PostgreSQL, con una restricción `UNIQUE` sobre el identificador del
evento:

```text
INSERT INTO eventos_procesados (id) VALUES ($1) ON CONFLICT (id) DO NOTHING
```

Si el `INSERT` no inserta ninguna fila (`rowCount` igual a 0), el evento ya estaba y se responde como
duplicado. El trabajo para la cola se inserta en la misma transacción, para que no haya un evento marcado
como procesado sin su trabajo ni al revés. Así, aunque el proveedor reenvíe en paralelo, solo una de las dos
peticiones gana la inserción.

**Paso 5. Comprobación.** Tres pruebas:

1. Enviar el mismo evento con la misma firma dos veces. La primera responde 200 con `recibido: true`; la
   segunda, 200 con `duplicado: true`, y la cola solo tiene un trabajo.
2. Enviar el cuerpo con espacios firmado sobre esos mismos bytes. Debe responder 200, no 401.
3. Enviar el evento con un `X-Firma` cambiado en un carácter. Debe responder 401 con `Firma no válida`, sin
   tocar la cola.

Y, como medida de tiempo, la respuesta al proveedor debe llegar en menos de un segundo aunque el servidor
SMTP tarde doce.

**Rúbrica (10 puntos).**

- Apartado 1: 3 puntos (diagnostica que `JSON.stringify` no reproduce los bytes firmados y propone el cuerpo bruto).
- Apartado 2: 2 puntos (explica la secuencia de reintento y que la respuesta llega después del límite de diez segundos).
- Apartado 3: 3 puntos (deduplicación por identificador de evento, atómica, con el trabajo en cola y respuesta rápida).
- Apartado 4: 2 puntos (comparación en tiempo constante y prueba de reenvío con los tres casos).

**Comentario.** Los webhooks son entregas «al menos una vez», y el que recibe debe ser idempotente: que
procesar dos veces el mismo evento tenga el mismo efecto que procesarlo una vez. Responder rápido es la otra
mitad: un receptor lento provoca los reintentos que luego debe absorber. Y la firma se verifica sobre los bytes
recibidos, nunca sobre un objeto que se ha vuelto a escribir.

---

## Caso 6. Llamada o cola: el pedido de recambios

**Nivel: 3. Decisión, e integra idempotencia, reintentos y errores**

**Enunciado.** Una cadena de tres talleres de bicicletas tiene una aplicación de gestión, web y móvil, con las
reparaciones. Cuando un mecánico necesita una pieza que no hay en el taller, la aplicación debe enviar el pedido
al proveedor mayorista, que tiene su propia API. El proveedor responde en segundos, pero está caído varias
horas al mes según sus avisos de mantenimiento. El taller necesita saber si la pieza sale hoy, no en los
próximos segundos. Hay dos propuestas defendibles:

- **Opción A. Llamada REST síncrona.** Al pulsar «Pedir», la aplicación llama a `POST /pedidos` del proveedor,
  espera la confirmación y muestra el número de pedido. Si falla, el mecánico lo reintenta.
- **Opción B. Cola con patrón de bandeja de salida (outbox).** La aplicación guarda el pedido con estado
  «pendiente» y un trabajo en la misma transacción. Un consumidor llama al proveedor, reintenta con retroceso
  y actualiza el estado. El mecánico ve «pendiente» hasta la confirmación.

**Se pide.**

1. Identifica los requisitos que deciden entre A y B.
2. Defiende A y di cuál es su coste de equivocarse.
3. Defiende B y di cuál es su coste de equivocarse.
4. Elige una y diseña el tratamiento de idempotencia, reintentos y error para el usuario.
5. Di qué trazas y métricas mirarías para saber que funciona en producción.

**Solución.**

**Paso 1. Requisitos que deciden.**

- **Latencia.** El mecánico no necesita respuesta en milisegundos; necesita saber si la pieza sale hoy. Favorece B.
- **Disponibilidad del proveedor.** Las caídas de varias horas bloquean la pantalla de A o obligan al mecánico a
  repetir a mano. Favorece B.
- **Volumen.** Tres talleres y unos pocos pedidos al día. Favorece A por sencillez.
- **Respuesta inmediata de stock.** Si el proveedor dice «sin stock» en el momento, el mecánico cambia de pieza
  allí mismo. Favorece A.
- **Capacidad de operación.** Un equipo pequeño, sin guardia nocturna. B añade cola, consumidor y un panel de
  pedidos fallidos que alguien debe vigilar. Favorece A.

**Paso 2. Defensa de A.** A tiene un solo salto, un error visible en el momento y una decisión inmediata para
el mecánico. Su coste de equivocarse no es la espera, sino el duplicado: si el proveedor recibe el pedido pero
la respuesta se pierde por el camino, el reintento crea un segundo pedido. Para que A sea segura hace falta
idempotencia en el servidor del proveedor, y eso no siempre se puede exigir.

**Paso 3. Defensa de B.** B guarda el pedido aunque el proveedor esté caído, reintenta sin intervención y no
bloquea al mecánico. Su coste de equivocarse es la complejidad: hay que mantener estados intermedios («pendiente»,
«enviado», «confirmado», «rechazado», «fallido»), explicar en la pantalla qué significa «pendiente» sin que el
mecánico pida la pieza otra vez, y vigilar un consumidor que puede atascarse sin que nadie lo note.

**Paso 4. Elección y diseño.** Se elige B, con una condición escrita: el proveedor cae varias horas al mes, y
el coste de perder un pedido es mayor que el de mantener una cola. Si la caída fuera de minutos al año, se
elegiría A. Diseño:

- **Bandeja de salida.** El pedido y su trabajo se insertan en la misma transacción. Lo que no se hace es escribir
  en la base y publicar en la cola después: si la publicación falla, el pedido existe sin trabajo y nadie lo
  envía.
- **Idempotencia.** El consumidor envía la referencia del pedido en la cabecera `Idempotency-Key` (sigue
  siendo un borrador de la IETF en noviembre de 2026). Si el proveedor reconoce la clave, devuelve el pedido ya creado y no lo
  duplica. Si no soporta la cabecera, el consumidor consulta antes por la referencia. Así, un reintento nunca
  crea un segundo pedido.
- **Reintentos.** Retroceso exponencial con variación aleatoria: 30 segundos, 2 minutos, 8 minutos, 32 minutos y 128 minutos (cada espera multiplica por cuatro la anterior; seis intentos dejan cinco esperas).
  Los fallos 5xx y los tiempos de espera se reintentan. Los 4xx no: un 422 del proveedor significa que el pedido
  está mal, y reintentarlo solo lo repite. Tras seis intentos, el estado pasa a «fallido» y avisa al encargado.
- **Cortacircuitos.** Tras cinco fallos seguidos, el consumidor deja de llamar durante diez minutos y deja los
  pedidos en cola. Así no martillea a un proveedor caído, y el reintento llega cuando hay señal de recuperación.

**Paso 5. Errores para el usuario y observabilidad.** La aplicación responde al mecánico con 202 Accepted: el
pedido está aceptado, pero aún no enviado. La cabecera `Location` apunta a su estado:

```text
POST /pedidos-recambio HTTP/1.1
Content-Type: application/json

HTTP/1.1 202 Accepted
Location: /pedidos-recambio/812
```

Si el estado final es fallido, la respuesta de consulta usa el formato de problema, con un texto que dice qué
hacer:

```json
{
  "id": 812,
  "estado": "fallido",
  "intentos": 6,
  "type": "https://taller.ejemplo.test/errores/proveedor-no-responde",
  "title": "El proveedor no respondió",
  "detail": "Revisa el pedido o llama al proveedor con la referencia 812."
}
```

Para la observabilidad, cada pedido lleva un identificador de traza que viaja con la cabecera `traceparent`
(W3C Trace Context), desde la petición del mecánico hasta la llamada al proveedor. Se miran tres cosas: el número
de pedidos pendientes, la edad del más antiguo (una alerta si supera 60 minutos) y la tasa de fallos por código
de estado.

**Comprobación.** Un servidor falso del proveedor que responde 503 cinco veces seguidas. Debe ocurrir lo
siguiente: el pedido queda «pendiente», el cortacircuitos se abre tras el quinto fallo, reenviar la misma
referencia no crea un segundo pedido cuando el proveedor se recupera, y la respuesta al mecánico es 202 en
todos los casos.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (identifica al menos tres requisitos y explica en qué sentido empujan la decisión).
- Apartado 2: 2 puntos (defiende A con su coste real, el duplicado, y no solo la espera).
- Apartado 3: 2 puntos (defiende B con su coste real, la complejidad operativa y los estados).
- Apartado 4: 2 puntos (integra idempotencia y reintentos: clave, retroceso, 4xx que no se reintentan y bandeja de salida).
- Apartado 5: 2 puntos (integra 202 con `Location`, problema con `detail` accionable, y trazas y métricas).

**Comentario.** La pregunta correcta no es «REST o cola», sino qué ocurre cuando la llamada falla a mitad: si la
respuesta se pierde, ¿quién sabe que el pedido existe? Esa respuesta decide la arquitectura. GraphQL no aporta
nada aquí: es una escritura con efectos, un solo tipo de cliente y ninguna consulta variable que resolver.

---

## Caso 7. Un panel en directo y un servicio heredado

**Nivel: 2. Decisión y lectura de contrato**

**Enunciado.** Un taller de recambios añade dos funciones a su aplicación. La primera es un panel en el mostrador que
muestra el estado de los pedidos sin recargar la página: solo necesita recibir avisos del servidor. La segunda es un
chat interno entre mostrador y almacén, donde las dos partes escriben y esperan respuesta en menos de un segundo.
Además, el proveedor de recambios ofrece su consulta de existencias solo como servicio SOAP y entrega este fragmento
abreviado de su WSDL (lenguaje de descripción de servicios web):

```xml
<definitions name="Existencias" targetNamespace="https://proveedor.test/existencias"
    xmlns="http://schemas.xmlsoap.org/wsdl/" xmlns:tns="https://proveedor.test/existencias">
  <portType name="ExistenciasPort">
    <operation name="consultarStock"/>
  </portType>
  <service name="ExistenciasService">
    <port name="ExistenciasPortEp">
      <soap:address location="https://proveedor.test/ws/stock"/>
    </port>
  </service>
</definitions>
```

**Se pide.**

1. Elegir entre polling, SSE y WebSocket para el panel y para el chat, y decir qué cuesta equivocarse en cada uno.
2. Leer el WSDL: qué operación ofrece, en qué URL y en qué orden se leen sus partes.
3. Decidir si la integración con el proveedor debe hacerse con SOAP y cómo lo aislarías del resto de la aplicación.

**Solución.**

1. El panel usa SSE: solo viajan avisos del servidor al navegador, va sobre HTTP, atraviesa los proxies y el navegador
   se reconecta solo. El chat usa WebSocket, porque las dos partes envían y la latencia importa. Equivocarse cuesta:
   WebSocket para el panel obliga a mantener estado por conexión y a balancear con sesiones fijas sin necesidad; SSE para
   el chat exige un canal de subida aparte; y un polling de dos segundos en cualquiera de los dos multiplica las peticiones
   vacías sin bajar la latencia de ese intervalo.
2. La operación es `consultarStock` y el servicio está en `https://proveedor.test/ws/stock`. Un WSDL completo se lee en
   este orden: `types`, `message`, `portType`, `binding` y `service`. El fragmento solo trae `portType` y `service`, así que
   falta saber qué tipos recibe y devuelve la operación antes de llamarla. Un error llega como `fault` dentro del sobre SOAP.
3. Se usa SOAP porque lo exige el proveedor, no por elección propia: un proyecto nuevo no elige SOAP por iniciativa propia.
   Para limitar el coste, el acceso se encierra en un único módulo propio que habla SOAP hacia fuera y ofrece al resto de
   la aplicación una función sencilla, de modo que el día que el proveedor cambie de tecnología solo se toca ese módulo.

**Rúbrica (10 puntos).**

- Apartado 1: 4 puntos (SSE para el panel con su criterio, 2; WebSocket para el chat con su criterio, 1; coste de equivocarse en al menos un caso, 1).
- Apartado 2: 3 puntos (operación, 1; URL, 1; orden de lectura y carencia de `types`, 1).
- Apartado 3: 3 puntos (SOAP solo por exigencia, 1; aislamiento en un módulo propio, 2).

**Comentario.** La elección del canal se decide con una sola pregunta: si el cliente necesita hablar también o solo
escuchar. Quien elige WebSocket por costumbre paga un servidor con estado que SSE ahorraba.

---

## Autocorrección

| Caso | Si has fallado | Qué repasar | En qué apartado del técnico está |
| --- | --- | --- | --- |
| 1 | Recursos, verbos o códigos de estado | Recursos, verbos, estados y paginación | Técnico, 2.1 «REST: recursos y URI», 2.2 «Verbos y semántica» y 2.4 «Concurrencia, paginación y cabeceras» |
| 2 | Diagnóstico del 200 o de la entrada | Códigos de estado, validación y problem details | Técnico, 2.3 «Códigos de estado y problem details» y el apartado 5 «Errores frecuentes y diagnóstico» |
| 3 | Clasificación de cambios y convivencia | Versionado, compatibilidad y pruebas de contrato | Técnico, 2.5 «Versionado», 2.21 «Pruebas de contrato y observabilidad» y 4.4 «Versionar o evolucionar sin versión» |
| 4 | Flujo OAuth, tokens y validación del `id_token` | OAuth 2.0, OIDC, PKCE y JWT | Técnico, 2.14 «OAuth 2.0 con código y PKCE», 2.15 «OpenID Connect» y 2.16 «JWT» |
| 5 | Firma, reintentos y duplicados | Webhooks, verificación de firma e idempotencia | Técnico, 2.18 «Firma de peticiones y secretos», 2.6 «Idempotencia» y el procedimiento 3.6 |
| 6 | Argumentación de la decisión | Síncrono frente a asíncrono, colas, reintentos y cortacircuitos | Técnico, 2.19 «Integración: síncrono, asíncrono y fallos», 2.6 «Idempotencia» y 4.2 «Respuesta síncrona o asíncrona» |
| 7 | Elección del canal o lectura del contrato SOAP | Polling, SSE y WebSocket; partes de un WSDL | Técnico, 2.11 «Tiempo real: SSE y WebSocket», 2.10 «SOAP, WSDL y UDDI» y 4.3 «Tiempo real: SSE, WebSocket o polling» |

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
