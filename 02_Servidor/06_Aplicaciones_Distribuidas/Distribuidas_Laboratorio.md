---
title: "Aplicaciones distribuidas · Guía de laboratorio"
description: "Cinco prácticas para consumir una API pública, construir otra con errores consistentes, probar OAuth con PKCE, verificar un webhook y notificar por WebSocket."
section: servidor
unit: distribuidas
unit_n: 6
kind: laboratorio
order: 80
revision: 2026-11
estado: borrador
ejecutado: si
entorno: "Node 26.13, Express 5.3.0, ws 8.23.1, Redocly CLI 2.84, OpenSSL 3.5 y Chrome 156, noviembre de 2026"
tags:
  - api
  - http
  - rest
  - laboratorio
---

# Aplicaciones distribuidas · Guía de laboratorio

> **Cómo usar esta guía.** Cada práctica se hace en su propia carpeta de trabajo, con los datos inventados que propone el enunciado. Las versiones son las de [Entorno de referencia](../../00_Indice/Entorno_de_referencia.md); si las tuyas son otras y un resultado no coincide, anótalo. La teoría está en el [Técnico](Distribuidas_Tecnico.md) y en el [conceptual](Distribuidas_Conceptual.md).

> **Sobre las salidas.** Las cinco prácticas se ejecutaron enteras el 28 de noviembre de 2026 con Node 26.13 en Windows, Express 5.3.0, ws 8.23.1, Redocly CLI (interfaz de línea de órdenes) 2.84.0, OpenSSL 3.5, curl 8.22 y Chrome 156 (el navegador integrado de Claude). Las salidas son copias de esa ejecución, recortadas donde se indica. Lo que depende de la interfaz del navegador o de un servicio externo y no se probó lleva `[comprobar]`. Si lo ves distinto, importa el resultado que describe la práctica, no el texto exacto de la salida. En Windows, usa `curl.exe` en PowerShell: `curl` es un alias con otra sintaxis.

## Práctica 1. Consumir una API pública y describirla con OpenAPI

**Ejecución:** con Node 26.13, npm 11.20, curl 8.22 y Redocly CLI 2.84.0, el 28 de noviembre de 2026.

### Objetivo

Hacer una petición real a una API (interfaz de programación de aplicaciones) pública, leer su respuesta y describir una parte con OpenAPI 3.1 validado. Al terminar sabrás separar el contrato (lo que la API promete) del dato (lo que devuelve hoy).

### Requisitos (software gratuito y versión)

- Node 26 LTS (soporte a largo plazo) con npm 11, para `npx`. Gratuito, en nodejs.org.
- VS Code, última estable. Gratuito.
- `curl`. Viene en Linux y macOS; en Windows, `curl.exe`.
- La API pública de GitHub se usa sin cuenta ni token, con un límite de peticiones por hora (en esta ejecución, `X-RateLimit-Limit: 60` por dirección).

### Pasos

1. Crea la carpeta `practica-1` y ábrela en VS Code.
2. Pide un repositorio y lee las cabeceras:

```bash
curl -i -H "Accept: application/vnd.github+json" -H "X-GitHub-Api-Version: 2022-11-28" https://api.github.com/repos/nodejs/node
```

3. Anota `Content-Type`, `X-RateLimit-Limit` y `X-RateLimit-Remaining`.
4. Pide `nodejs/no-existe-esta-practica` y anota el código y el cuerpo.
5. Guarda la respuesta buena en `repo.json` (`curl -s -o repo.json` con la misma petición) y localiza `full_name`, `default_branch` y `stargazers_count`.
6. Crea `repositorio.openapi.yaml`:

```yaml
openapi: 3.1.0
info:
  title: Repositorios de GitHub (subconjunto de práctica)
  version: 1.0.0
  license:
    name: MIT
    identifier: MIT
security: []
servers:
  - url: https://api.github.com
paths:
  /repos/{owner}/{repo}:
    get:
      operationId: obtenerRepositorio
      summary: Obtener un repositorio público
      parameters:
        - { name: owner, in: path, required: true, schema: { type: string } }
        - { name: repo, in: path, required: true, schema: { type: string } }
      responses:
        "200":
          description: Repositorio encontrado.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Repositorio"
        "404":
          description: No existe o no es visible.
components:
  schemas:
    Repositorio:
      type: object
      required: [full_name, default_branch, stargazers_count]
      properties:
        full_name: { type: string }
        default_branch: { type: string }
        stargazers_count: { type: integer, minimum: 0 }
```

7. Valídalo con un linter gratuito: `npx @redocly/cli@latest lint repositorio.openapi.yaml` (Redocly CLI 2.84.0 en esta ejecución). Las tres líneas nuevas del paso 6 (`license`, `security: []` y `operationId`) están ahí porque la configuración recomendada del linter las exige: sin ellas, el comando da un error (`security-defined`) y dos avisos. `security: []` declara que la operación no pide autenticación.

### Resultado esperado

En el paso 2, la respuesta empieza por la línea de estado `200` (en HTTP/2 aparece como `HTTP/2 200`), con `content-type: application/json; charset=utf-8` y un cuerpo JSON (notación de objetos de JavaScript) cuyo `full_name` es `nodejs/node`. En el paso 4, el código es `404` y el cuerpo trae un campo `message`. En el paso 7, el linter no muestra errores ni avisos y termina con `Woohoo! Your API description is valid.` seguido de un emoticono de fiesta, con código de salida 0.

### Comprobación

- Tu YAML declara `openapi: 3.1.0`.
- Los tres campos de `required` existen en `repo.json`, y `stargazers_count` es un número, no texto.
- En tu informe, escribe qué cambia cada día en la respuesta (el número de estrellas) y qué no cambia (el tipo).

### Si falla

- **Un `403` con mensaje de límite.** `X-RateLimit-Remaining` vale `0`. Espera a la hora que indica `X-RateLimit-Reset` (segundos Unix) o usa la variante de abajo.
- **`curl` pide otros parámetros en Windows.** Es el alias de PowerShell. Usa `curl.exe`.
- **El linter da error en `"200"`.** Sin comillas, YAML puede leer la clave como entero. Deja las comillas.

### Variantes

- Busca la operación `repos/get` en el repositorio público `github/rest-api-description` y anota dos campos que falten en tu contrato.
- Si el límite te bloquea, repite todo con `https://jsonplaceholder.typicode.com/posts/1`, una API de prueba sin token.

## Práctica 2. Construir una API con validación y errores consistentes

**Ejecución:** con Node 26.13, npm 11.20 y Express 5.3.0, el 28 de noviembre de 2026.

### Objetivo

Construir tres rutas de una API de tareas con validación, errores en formato problem details (RFC 9457, de la serie de peticiones de comentarios) y códigos de estado correctos. Después provocarás el fallo más caro de esta unidad, responder `200` con un error dentro, y lo arreglarás.

### Requisitos (software gratuito y versión)

- Node 26 LTS con npm 11. Gratuito.
- Express 5.3, instalado con npm. Gratuito, licencia MIT.
- VS Code y `curl` (`curl.exe` en Windows). Gratuitos.
- Puerto 3000 libre.

### Pasos

1. Crea `practica-2`, entra y ejecuta `npm init -y`, `npm pkg set type=module` y `npm install express@5`.
2. Crea `app.mjs`:

```js
import express from "express";

const app = express();
app.use(express.json({ limit: "10kb" }));

const tareas = [];
let siguienteId = 1;
const ESTADOS = ["pendiente", "hecha"];

// Error en formato problem details (RFC 9457).
function problema(res, estado, titulo, detalle, extra = {}) {
  return res
    .status(estado)
    .type("application/problem+json")
    .json({ type: "about:blank", title: titulo, status: estado, detail: detalle, ...extra });
}

function validarTarea(cuerpo) {
  const errores = [];
  if (typeof cuerpo.titulo !== "string" || cuerpo.titulo.trim().length < 3) {
    errores.push({ campo: "titulo", mensaje: "Debe tener al menos 3 caracteres." });
  }
  if (cuerpo.estado !== undefined && !ESTADOS.includes(cuerpo.estado)) {
    errores.push({ campo: "estado", mensaje: "Debe ser pendiente o hecha." });
  }
  return errores;
}

app.post("/v1/tareas", (req, res) => {
  const cuerpo = req.body ?? {};
  const errores = validarTarea(cuerpo);
  if (errores.length > 0) {
    return problema(res, 422, "Datos no válidos", "Hay campos que no cumplen las reglas.", { errores });
  }
  const tarea = { id: siguienteId++, titulo: cuerpo.titulo.trim(), estado: cuerpo.estado ?? "pendiente" };
  tareas.push(tarea);
  res.status(201).location(`/v1/tareas/${tarea.id}`).json(tarea);
});

app.get("/v1/tareas", (req, res) => {
  const pagina = Number(req.query.pagina ?? 1);
  if (!Number.isInteger(pagina) || pagina < 1) {
    return problema(res, 400, "Parámetro no válido", "pagina debe ser un entero mayor que 0.");
  }
  const { estado } = req.query;
  const filtradas = estado ? tareas.filter((t) => t.estado === estado) : tareas;
  const inicio = (pagina - 1) * 10;
  res.json({ datos: filtradas.slice(inicio, inicio + 10), pagina, total: filtradas.length });
});

app.get("/v1/tareas/:id", (req, res) => {
  const tarea = tareas.find((t) => t.id === Number(req.params.id));
  if (!tarea) {
    return problema(res, 404, "No encontrada", `No existe la tarea ${req.params.id}.`);
  }
  res.json(tarea);
});

// Manejador de errores: va al final y tiene cuatro parámetros.
app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return problema(res, 400, "JSON mal formado", "El cuerpo no es JSON válido.");
  }
  console.error(error);
  return problema(res, 500, "Error interno", "Ha ocurrido un error inesperado.");
});

app.listen(3000, () => console.log("API en http://localhost:3000"));
```

3. Crea tres ficheros de prueba: `ok.json` con `{"titulo":"Leer la guía de REST"}`, `mal.json` con `{"titulo":"a"}` y `roto.txt` con `{"titulo":`.
4. Arranca con `node app.mjs`.
5. Crea una tarea correcta:

```bash
curl -i -X POST http://localhost:3000/v1/tareas -H "Content-Type: application/json" --data-binary @ok.json
```

6. Envía `mal.json` y `roto.txt` con la misma orden, cambiando el fichero. Anota código y `Content-Type` de cada respuesta.
7. Pide `http://localhost:3000/v1/tareas?pagina=0` y anota el código.
8. **Romper.** Para el servidor. En el `POST`, sustituye la línea `return problema(res, 422, ...)` por `return res.status(200).json({ error: "Datos no válidos", errores });`. Arranca y envía `mal.json`.
9. **Diagnosticar.** La respuesta trae `HTTP/1.1 200` y un campo `error`. Ningún registro muestra un fallo, porque el servidor contestó lo que le pediste. Un cliente que mira solo el código de estado cree que la tarea se ha creado.
10. **Arreglar.** Restaura la línea original, reinicia y repite `mal.json`. Debe responder `422` con `application/problem+json`.

### Resultado esperado

- Paso 5: `HTTP/1.1 201 Created`, cabecera `Location: /v1/tareas/1` y cuerpo `{"id":1,"titulo":"Leer la guía de REST","estado":"pendiente"}`.
- Paso 6, `mal.json`: `422` con `Content-Type: application/problem+json; charset=utf-8`, `title` "Datos no válidos" y una lista `errores` con el campo `titulo`. Con `roto.txt`: `400` con `title` "JSON mal formado".
- Paso 7: `400` con `title` "Parámetro no válido".
- Paso 9, con el fallo puesto: `200` y un cuerpo `{"error": ...}` con `Content-Type: application/json`.

### Comprobación

- Ningún error responde `200`.
- Todos los errores llevan `application/problem+json` con `title`, `status` y `detail`.
- Ninguna respuesta de error es HTML (lenguaje de marcado de hipertexto), y el `POST` correcto responde `201` con `Location`.

### Si falla

- **`Cannot find package 'express'`.** No ejecutaste `npm install` dentro de `practica-2`. Ejecútalo ahí.
- **El error llega en HTML con una pila de llamadas.** El manejador de cuatro parámetros está antes de las rutas. Muévelo al final de `app.mjs`.
- **`EADDRINUSE`.** El puerto 3000 está ocupado. Cambia a `4000` en el código y en los comandos, y anótalo.

### Variantes

- Usa `400` en lugar de `422` para la validación y explica en el informe por qué. Lo que importa es la coherencia.
- Añade `PUT /v1/tareas/:id` y razona si es idempotente. Lo es: repetirlo con el mismo cuerpo deja el mismo estado.

## Práctica 3. Flujo de código con PKCE contra un servidor de pruebas

**Ejecución:** con Node 26.13 y curl 8.22, el 28 de noviembre de 2026.

### Objetivo

Recorrer el flujo de código con PKCE (clave de prueba para el intercambio de código) contra un servidor de autorización de pruebas y ver cada mensaje: la redirección que trae el código, el canje por token y el rechazo cuando falta la prueba del verificador. Después romperás la comprobación y verás qué pasa.

### Requisitos (software gratuito y versión)

- Node 26 LTS, con `crypto` y `fetch` integrados. Gratuito.
- `curl` (`curl.exe` en Windows) y dos terminales.
- Puerto 4000 libre. El servidor es un simulacro de un fichero: no es seguro y no sirve para producción.

### Pasos

1. Crea `practica-3` y dentro `servidor-oauth.mjs`:

```js
import { createServer } from "node:http";
import { createHash, randomBytes } from "node:crypto";

// Simulacro de servidor de autorización: no guarda clientes ni usuarios.
const codigos = new Map(); // código -> { desafio, caduca }

createServer((req, res) => {
  const url = new URL(req.url, "http://localhost:4000");

  if (req.method === "GET" && url.pathname === "/authorize") {
    const redirect = url.searchParams.get("redirect_uri");
    const desafio = url.searchParams.get("code_challenge");
    const metodo = url.searchParams.get("code_challenge_method");
    if (!redirect || !URL.canParse(redirect) || !desafio || metodo !== "S256") {
      res.writeHead(400).end("Falta redirect_uri o code_challenge con S256");
      return;
    }
    const codigo = randomBytes(16).toString("base64url");
    codigos.set(codigo, { desafio, caduca: Date.now() + 60_000 });
    const destino = new URL(redirect);
    destino.searchParams.set("code", codigo);
    destino.searchParams.set("state", url.searchParams.get("state") ?? "");
    res.writeHead(302, { Location: destino.href }).end();
    return;
  }

  if (req.method === "POST" && url.pathname === "/token") {
    let cuerpo = "";
    req.on("data", (trozo) => (cuerpo += trozo));
    req.on("end", () => {
      const datos = new URLSearchParams(cuerpo);
      const codigo = datos.get("code");
      const registro = codigos.get(codigo);
      codigos.delete(codigo); // un código sirve una sola vez
      const verificador = datos.get("code_verifier") ?? "";
      const calculado = createHash("sha256").update(verificador).digest("base64url");
      const valido = registro && Date.now() < registro.caduca && calculado === registro.desafio;
      if (!valido) {
        res.writeHead(400, { "Content-Type": "application/json" }).end(JSON.stringify({ error: "invalid_grant" }));
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" }).end(
        JSON.stringify({ access_token: randomBytes(24).toString("base64url"), token_type: "Bearer", expires_in: 300 })
      );
    });
    return;
  }

  res.writeHead(404).end();
}).listen(4000, () => console.log("Autorización de pruebas en http://localhost:4000"));
```

2. En la terminal 1, ejecuta `node servidor-oauth.mjs` y déjala abierta.
3. En la terminal 2, crea un verificador y su desafío (Linux y macOS):

```bash
VERIFICADOR=$(node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))")
DESAFIO=$(node -e "console.log(require('node:crypto').createHash('sha256').update(process.argv[1]).digest('base64url'))" "$VERIFICADOR")
```

En PowerShell, genera cada valor con `node -e` y guárdalo en una variable. Lo importante es que el verificador no cambie entre pasos.

4. Pide autorización y anota la línea de estado y la cabecera `Location`:

```bash
curl -i "http://localhost:4000/authorize?response_type=code&client_id=practica-3&redirect_uri=http://localhost:3000/callback&state=abc123&code_challenge=$DESAFIO&code_challenge_method=S256"
```

5. Copia el valor de `code` de `Location` y canjéalo enviando el verificador. Sustituye `CODIGO`:

```bash
curl -s -X POST http://localhost:4000/token -d "grant_type=authorization_code&client_id=practica-3&redirect_uri=http://localhost:3000/callback&code=CODIGO&code_verifier=$VERIFICADOR"
```

6. Repite el canje del mismo código. Debe fallar.
7. Pide un código nuevo y canjéalo con un verificador distinto, generado de nuevo con el paso 3. Debe fallar.
8. **Romper.** Para el servidor. En la línea `const valido = ...`, cambia `calculado === registro.desafio` por `true`. Arranca, pide un código nuevo (paso 4) y canjéalo sin `code_verifier`.
9. **Arreglar.** Restaura la comparación, reinicia y repite el paso 8. Debe fallar.

### Resultado esperado

- Paso 4: `HTTP/1.1 302 Found` y `Location` con `http://localhost:3000/callback?code=...&state=abc123`. El destino no existe y no importa: basta leer el código de la cabecera.
- Paso 5: JSON con `access_token`, `token_type` "Bearer" y `expires_in` 300.
- Pasos 6 y 7: `400` con `{"error":"invalid_grant"}`.
- Paso 8, con el fallo puesto: `200` con un `access_token`. Sin verificador, el código robado basta. Eso es exactamente lo que PKCE impide.

### Comprobación

- Tu cliente debe comparar el `state` de vuelta con el que envió (`abc123`). Aquí lo haces a mano, pero el paso existe.
- Un código sirve una sola vez y caduca a los 60 segundos.
- En tu informe, explica en tres frases quién demuestra qué a quién: la aplicación demuestra, con el verificador que solo ella conoce, que es la misma que inició la petición.

### Si falla

- **`invalid_grant` con el verificador correcto.** Generaste el verificador dos veces: cada `$(node -e ...)` crea uno nuevo. Usa una sola variable en todas las llamadas.
- **`invalid_grant` con el desafío bien copiado.** Lo calculaste con `base64` en vez de `base64url`, y aparecen `+`, `/` o `=`. Usa `digest('base64url')` en los dos sitios.
- **`Falta redirect_uri o code_challenge`.** La URL (localizador uniforme de recursos) del paso 4 se corta en el `&` en algunos shells. Ponla entre comillas dobles.

### Variantes

- Sustituye el simulacro por Keycloak, un servidor de identidad libre (Apache 2.0), en Docker `[comprobar imagen, versión y comandos]`. El flujo es el mismo; cambian las direcciones y el registro del cliente.
- Cambia `state` en la vuelta y explica en el informe qué ataque evita esa comprobación (falsificación de petición entre sitios al iniciar el flujo).

## Práctica 4. Webhook con verificación de firma y reintentos (romper y arreglar)

**Ejecución:** con Node 26.13 y OpenSSL 3.5.9, el 28 de noviembre de 2026.

### Objetivo

Recibir eventos de un proveedor simulado, verificar la firma HMAC (código de autenticación de mensajes basado en hash) antes de hacer nada, tratar los duplicados una sola vez y reintentar con espera creciente cuando el receptor no responde. Después romperás la verificación y lo arreglarás.

### Requisitos (software gratuito y versión)

- Node 26 LTS. Gratuito.
- `openssl`, incluido en macOS, Linux y Git para Windows (en esta ejecución, la 3.5.9). Gratuito.
- Puerto 8080 libre y dos terminales.

### Pasos

1. Crea `practica-4` con `receptor.mjs`:

```js
import { createServer } from "node:http";
import { createHmac, timingSafeEqual } from "node:crypto";

const SECRETO = process.env.SECRETO_WEBHOOK;
if (!SECRETO) {
  console.error("Falta la variable SECRETO_WEBHOOK");
  process.exit(1);
}
const procesados = new Set(); // ids ya tratados: base de la idempotencia

createServer((req, res) => {
  if (req.method !== "POST" || req.url !== "/webhook") {
    res.writeHead(404).end();
    return;
  }
  const trozos = [];
  req.on("data", (trozo) => trozos.push(trozo));
  req.on("end", () => {
    const crudo = Buffer.concat(trozos); // los bytes exactos que firmó el emisor
    const esperada = "sha256=" + createHmac("sha256", SECRETO).update(crudo).digest("hex");
    const a = Buffer.from(req.headers["x-firma-webhook"] ?? "");
    const b = Buffer.from(esperada);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      res.writeHead(401).end();
      return;
    }
    let evento;
    try {
      evento = JSON.parse(crudo.toString("utf8"));
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (procesados.has(evento.id)) {
      console.log("Duplicado", evento.id);
      res.writeHead(200).end("duplicado, ignorado");
      return;
    }
    console.log("Procesando", evento.id, evento.tipo);
    procesados.add(evento.id); // en un sistema real, marcar solo al terminar el trabajo
    res.writeHead(200).end("ok");
  });
}).listen(8080, () => console.log("Receptor en http://localhost:8080/webhook"));
```

2. Crea `emisor.mjs` en la misma carpeta:

```js
import { createHmac } from "node:crypto";

const evento = { id: "evt_0001", tipo: "pedido.pagado", datos: { pedido: 17, importe: 2500 } };
const cuerpo = JSON.stringify(evento);
const firma = "sha256=" + createHmac("sha256", process.env.SECRETO_WEBHOOK).update(cuerpo).digest("hex");

for (let intento = 0; intento < 4; intento++) {
  try {
    const respuesta = await fetch("http://localhost:8080/webhook", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Firma-Webhook": firma },
      body: cuerpo,
    });
    console.log(`Intento ${intento + 1}: HTTP ${respuesta.status}`);
    const reintentable = respuesta.status >= 500 || respuesta.status === 429;
    if (!reintentable) break; // 2xx y 4xx: repetir no tiene sentido
  } catch (error) {
    console.log(`Intento ${intento + 1}: ${error.cause?.code ?? error.message}`);
  }
  if (intento < 3) await new Promise((r) => setTimeout(r, 1000 * 2 ** intento));
}
```

3. Terminal 1, con el secreto de prueba. Linux y macOS: `SECRETO_WEBHOOK=cambia-este-secreto node receptor.mjs`. PowerShell: `$env:SECRETO_WEBHOOK="cambia-este-secreto"; node receptor.mjs`.
4. Terminal 2, con la misma variable: `SECRETO_WEBHOOK=cambia-este-secreto node emisor.mjs`.
5. Repite el paso 4 sin cambiar nada. El mismo evento llega otra vez.
6. Para el receptor con Ctrl+C y ejecuta el emisor. Mientras espera entre intentos, arranca el receptor de nuevo.
7. Firma a mano. Guarda `evento2.json` con `{"id":"evt_0002","tipo":"pedido.cancelado","datos":{"pedido":18}}`, **sin salto de línea al final**. Calcula la firma:

```bash
openssl dgst -sha256 -hmac "cambia-este-secreto" evento2.json
```

La salida con OpenSSL 3.5.9 es `HMAC-SHA2-256(evento2.json)= 5d6f...407c`. Copia la parte hexadecimal, la que va después de `= `. El texto antes del signo cambia entre versiones de OpenSSL; el hexadecimal, no.

8. Envía el fichero tal cual, sustituyendo `HEX` por esa firma:

```bash
curl -i -X POST http://localhost:8080/webhook -H "Content-Type: application/json" -H "X-Firma-Webhook: sha256=HEX" --data-binary @evento2.json
```

9. Repite la petición con la firma `sha256=0000`. Debe fallar.
10. **Romper.** Para el receptor. En `receptor.mjs`, en la línea de `esperada`, cambia `update(crudo)` por `update(JSON.stringify(JSON.parse(crudo.toString("utf8"))))`. Arranca de nuevo.
11. Crea `evento3.json` con el mismo contenido que `evento2.json` (cambia `evt_0002` por `evt_0003`), pero formateado en varias líneas y con sangría. Fírmalo con openssl y envíalo con curl, como en el paso 8.
12. **Diagnosticar y arreglar.** Aparece `401` aunque el secreto es el correcto: el receptor firma otros bytes, los que obtiene al reserializar el JSON sin espacios. Quita el cambio del paso 10, arranca y repite el paso 11. Debe responder `200`.

### Resultado esperado

- Paso 3: el receptor escribe `Receptor en http://localhost:8080/webhook`.
- Paso 4: el emisor escribe `Intento 1: HTTP 200`, y el receptor, `Procesando evt_0001 pedido.pagado`.
- Paso 5: `HTTP 200` otra vez, y el receptor escribe `Duplicado evt_0001`. El evento se trata una sola vez.
- Paso 6: el emisor escribe `ECONNREFUSED` en los cuatro intentos, con esperas de 1, 2 y 4 segundos entre ellos.
- Paso 8: `HTTP/1.1 200 OK` con cuerpo `ok`. Paso 9: `401` sin cuerpo.
- Paso 11, con el fallo puesto: `401`. Tras arreglarlo: `200`.

### Comprobación

- Un evento con firma incorrecta nunca llega a `procesados`.
- Dos envíos del mismo `id` producen un solo tratamiento.
- La comparación usa `timingSafeEqual`, no `===`. Un `===` responde antes cuanto antes encuentra una diferencia, y esa diferencia de tiempo puede dar pistas sobre la firma.
- El secreto viene de una variable de entorno, no del código.

### Si falla

- **`401` con una firma que parece correcta.** Falta el prefijo `sha256=` o el hexadecimal tiene mayúsculas. Copia la cadena tal cual y añade el prefijo.
- **`401` con un fichero que firmaste.** El editor añadió un salto de línea final o cambió los finales de línea. Firma y envía el mismo fichero, sin editarlo después.
- **El receptor o el emisor salen al arrancar.** Falta `SECRETO_WEBHOOK` en esa terminal. En PowerShell, `$env:` vale solo para la sesión donde se define.

### Variantes

- Añade una espera aleatoria (jitter) a los reintentos del emisor y explica en tu informe por qué evita que todos los reintentos lleguen a la vez.
- Guarda los `id` tratados en SQLite con el módulo `node:sqlite` (disponible en Node 26.13 sin opciones) para que sobrevivan a un reinicio del receptor.

## Práctica 5. Canal de notificaciones con WebSocket

**Ejecución:** con Node 26.13, npm 11.20 y `ws` 8.23.1, el 28 de noviembre de 2026. Las dos conexiones se abrieron desde la consola de una misma pestaña de Chrome 156, no desde dos.

### Objetivo

Montar un servidor que mantiene conexiones abiertas, difunde avisos a todos los clientes y recibe mensajes de vuelta. La diferencia con HTTP: aquí el servidor habla primero, sin que nadie se lo pida.

### Requisitos (software gratuito y versión)

- Node 26 LTS y npm 11. Gratuito.
- Librería `ws`, licencia MIT. Gratuita.
- Chromium con su consola de desarrollo. Gratuito.
- Puerto 3000 libre.

### Pasos

1. Crea `practica-5`, entra y ejecuta `npm init -y`, `npm pkg set type=module` y `npm install ws`.
2. Crea `servidor.mjs`:

```js
import { WebSocketServer, WebSocket } from "ws";

const servidor = new WebSocketServer({ port: 3000, path: "/notificaciones" });

function difundir(mensaje) {
  const texto = JSON.stringify(mensaje);
  for (const cliente of servidor.clients) {
    if (cliente.readyState === WebSocket.OPEN) cliente.send(texto);
  }
}

servidor.on("connection", (socket) => {
  console.log("Total:", servidor.clients.size);
  socket.send(JSON.stringify({ tipo: "bienvenida", clientes: servidor.clients.size }));
  socket.on("message", (dato) => socket.send(JSON.stringify({ tipo: "eco", dato: dato.toString() })));
  socket.on("close", () => console.log("Total:", servidor.clients.size));
});

setInterval(() => difundir({ tipo: "aviso", hora: new Date().toISOString() }), 5000);
console.log("Canal en ws://localhost:3000/notificaciones");
```

3. Arráncalo con `node servidor.mjs`.
4. En Chromium, abre una pestaña en blanco (`about:blank`), pulsa F12 y ve a la consola. Pega:

```js
const ws = new WebSocket("ws://localhost:3000/notificaciones");
ws.onmessage = (e) => console.log("Recibido:", e.data);
ws.onclose = () => console.log("Cerrado");
```

5. Espera: cada cinco segundos llega un aviso. Escribe `ws.send("hola")` y observa el eco.
6. Abre una segunda pestaña en blanco, repite el paso 4 y compara: las dos reciben los mismos avisos, y el servidor escribe `Total: 2`.
7. Cierra una conexión con `ws.close()`. El servidor la registra como desconectada.
8. Para el servidor con Ctrl+C. En la consola aparece `Cerrado` y no llega ningún aviso más.
9. En la pestaña Red, filtra por `WS` y abre la conexión para ver las tramas `[comprobar nombre de la pestaña en Chromium 159]`.

### Resultado esperado

- Paso 3: `Canal en ws://localhost:3000/notificaciones`.
- Paso 4: `Recibido: {"tipo":"bienvenida","clientes":1}` de inmediato, y después un aviso con `tipo` "aviso" y una hora ISO (Organización Internacional de Normalización) cada cinco segundos.
- Paso 5: `Recibido: {"tipo":"eco","dato":"hola"}`.
- Paso 8: `Cerrado` en la consola del navegador.

### Comprobación

- Cada cliente recibe los avisos, y la difusión no escribe en conexiones cerradas porque comprueba `readyState`.
- Cada mensaje lleva un campo `tipo`, para que el cliente decida qué hacer con él.

### Si falla

- **`EADDRINUSE` al arrancar.** El puerto 3000 está ocupado, quizá por la práctica 2. Cambia a `4000` en el servidor y en el cliente.
- **`WebSocket connection ... failed` en Chromium.** El servidor no está en marcha o la ruta no es `/notificaciones`. Si la terminal del servidor no muestra ningún `Total`, el cliente no llegó.
- **Una página HTTPS (HTTP sobre TLS, seguridad de la capa de transporte) intenta abrir `ws://`.** El navegador bloquea el contenido mixto. Usa `wss://` sobre TLS, tema de la unidad 7.

### Variantes

- Reescribe el canal con eventos enviados por el servidor (SSE) y el cliente `new EventSource(...)`. Elige WebSocket si el cliente también envía con baja latencia (chat, edición colaborativa). Elige SSE si solo recibe avisos o progreso y quieres HTTP sencillo.
- Envía un `ping()` desde el servidor cada 30 segundos y comprueba que el cliente responde. Un intermediario puede cerrar en silencio una conexión inactiva.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
