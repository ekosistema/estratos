---
title: "Aplicaciones distribuidas · Resumen técnico"
description: "Resumen técnico de las aplicaciones distribuidas: REST, OpenAPI, OAuth con PKCE, JWT, webhooks firmados, WebSocket y los criterios para elegir entre recurso, mensaje o consulta."
section: servidor
unit: distribuidas
unit_n: 6
kind: tecnico
order: 30
revision: 2026-11
estado: borrador
ejecutado: si
entorno: "Node 26.13, Express 5.3.0, Redocly CLI 2.84 y curl 8.23, noviembre de 2026"
parte: 1
tags:
  - api
  - http
  - rest
  - resumen-tecnico
---

# Aplicaciones distribuidas · Resumen técnico

> **Estado de ejecución: ejecutado el 28 de noviembre de 2026** con Node 26.13, Express 5.3.0, Redocly CLI (interfaz de línea de órdenes) 2.84 y curl 8.23. Los procedimientos 3.2, 3.3, 3.4, 3.5, 3.6 y 3.7 se ejecutaron enteros y sus salidas son reales, con `...` donde se recortan; los 3.1 y 3.5 llaman a servicios externos, y el dominio `auth.ejemplo.test` no existe a propósito. Los fragmentos de las secciones 2.x que no son un procedimiento (el `.proto`, el WSDL, la consulta GraphQL, el JSON-RPC) ilustran una idea y no se ejecutan. Los seis enlaces de la sección 7 respondieron con 200 ese día.

> **Cómo usar este documento.** No se lee de una tirada. Consulta el modelo mental, después el grupo de sintaxis que necesites y, al final, los procedimientos. Las versiones de referencia están en [Entorno de referencia](../../00_Indice/Entorno_de_referencia.md).

## Mapa del documento

1. [Fundamentos y modelo mental](#1-fundamentos-y-modelo-mental)
2. [Sintaxis, tablas y API (interfaz de programación de aplicaciones)](#2-sintaxis-tablas-y-api)
   - [2.1. REST (transferencia de estado representacional): recursos y URI (identificador uniforme de recursos)](#21-rest-recursos-y-uri)
   - [2.2. Verbos y semántica](#22-verbos-y-semántica)
   - [2.3. Códigos de estado y problem details](#23-códigos-de-estado-y-problem-details)
   - [2.4. Concurrencia, paginación y cabeceras](#24-concurrencia-paginación-y-cabeceras)
   - [2.5. Versionado](#25-versionado)
   - [2.6. Idempotencia](#26-idempotencia)
   - [2.7. OpenAPI 3.1](#27-openapi-31)
   - [2.8. RPC: JSON-RPC y gRPC](#28-rpc-json-rpc-y-grpc)
   - [2.9. GraphQL](#29-graphql)
   - [2.10. SOAP (protocolo simple de acceso a objetos), WSDL y UDDI (descripción, descubrimiento e integración universales)](#210-soap-wsdl-y-uddi)
   - [2.11. Tiempo real: SSE (eventos enviados por el servidor) y WebSocket](#211-tiempo-real-sse-y-websocket)
   - [2.12. RSS y Atom](#212-rss-y-atom)
   - [2.13. TLS (seguridad de la capa de transporte) en los servicios](#213-tls-en-los-servicios)
   - [2.14. OAuth 2.0 con código y PKCE (clave de prueba para el intercambio de código)](#214-oauth-20-con-código-y-pkce)
   - [2.15. OpenID Connect](#215-openid-connect)
   - [2.16. JWT (token web de JSON)](#216-jwt)
   - [2.17. RBAC (control de acceso basado en roles) y propiedad](#217-rbac-y-propiedad)
   - [2.18. Firma de peticiones y secretos](#218-firma-de-peticiones-y-secretos)
   - [2.19. Integración: síncrono, asíncrono y fallos](#219-integración-síncrono-asíncrono-y-fallos)
   - [2.20. Servicios de terceros](#220-servicios-de-terceros)
   - [2.21. Pruebas de contrato y observabilidad](#221-pruebas-de-contrato-y-observabilidad)
3. [Procedimientos paso a paso](#3-procedimientos-paso-a-paso)
4. [Decisiones técnicas](#4-decisiones-técnicas)
5. [Errores frecuentes y diagnóstico](#5-errores-frecuentes-y-diagnóstico)
6. [Perspectiva profesional](#6-perspectiva-profesional)
7. [Para profundizar](#7-para-profundizar)

---

## 1. Fundamentos y modelo mental

### 1.1. Tu aplicación no está sola

**Qué problema resuelve.** Una tienda tiene web, app móvil, panel de administración, un servicio de pagos y otro de correo. Cada pareja que habla por red necesita un contrato: qué se pide, qué se devuelve y qué pasa si falla. La tecnología (REST, gRPC, una cola) es la forma de escribirlo, y se elige después.

```text
+----------+   peticion (contrato)      +-----------+
| cliente  | -------------------------> | servidor  |
| quien    |                            | quien     |
| pide     | <------------------------- | responde  |
+----------+   respuesta, error o       +-----------+
               evento (mismo contrato)
```

**Intuición.** Encargar algo por teléfono sin acordar qué se encarga no funciona, dé igual lo buena que sea la línea.

**Lo formal.** Un contrato define la operación, los datos de entrada con sus tipos, las respuestas y los errores con su significado, y las garantías (idempotencia, plazos). Lo que no está en el contrato no existe para el cliente, y cualquier cambio no declarado rompe a alguien.

**Ejemplo.** El equipo de pagos cambia `importe` de número a texto (`"12.50"`). La app móvil hace `total + importe`, con `total = 10`, y muestra «1012.50 euros». El servidor no se rompió: se rompió el contrato.

### 1.2. La red falla: diseñar para el reintento

**Intuición.** Ante un timeout, el cliente no sabe si el servidor procesó la petición. Puede que no llegara, que llegara y la respuesta se perdiera, o que fallara a medias. Desde fuera, las tres se ven igual.

**Lo formal.** Toda operación que cambie estado y pueda reintentarse debe ser idempotente o llevar una clave que reconozca el reintento (sección [2.6](#26-idempotencia)).

**Ejemplo.** `POST /cobros` por 40 euros, timeout a los 5 segundos, reintento. El primer cobro sí se hizo: son 80 euros cobrados.

### 1.3. Quién llama y en nombre de quién

**Intuición.** Hay tres preguntas: quién eres (autenticación), qué puedes hacer (autorización) y en nombre de quién actúa quien llama. La tercera es la que más se confunde.

**Lo formal.** Un servicio llama con sus credenciales (actúa como sí mismo) o con una delegación del usuario (actúa en su nombre, solo con lo que el usuario puede y ha autorizado). Son permisos distintos: un proceso nocturno de facturación no debe heredar los de un administrador.

### 1.4. La latencia como presupuesto

**Intuición.** Las llamadas en serie se suman. Una página con 300 ms de presupuesto no puede esperar en fila a cuatro servicios de 120 ms.

**Lo formal.** Las llamadas independientes van en paralelo, cada una con su timeout. Un timeout sin límite no protege: es una espera sin fin. Cuatro llamadas en serie de 120 ms suman 480 ms; en paralelo cuestan lo que tarde la más lenta, unos 120 ms.

### 1.5. Lo que no se puede deshacer

**Intuición.** Leer un pedido no cambia nada; crearlo, sí. Repetir una lectura es inofensivo; repetir una creación, no. La idempotencia es lo que hace seguro repetir.

**Lo formal.** Una operación es idempotente si ejecutarla una vez o varias deja el mismo estado final. Es segura si no cambia el estado. RFC (petición de comentarios) 9110 fija estas propiedades por verbo, pero cada endpoint debe cumplirlas de verdad. `PUT /pedidos/42` con el pedido completo es idempotente; `POST /pedidos` no lo es.

### 1.6. Mensajes frente a recursos

**Intuición.** Un servicio expone sustantivos (pedidos, facturas) o verbos (calcular, enviar). Los sustantivos se consultan, cachean y versionan; los verbos describen acciones que hay que entender una a una.

**Lo formal.** En una arquitectura orientada a servicios (SOA), el servicio es la unidad de contrato, modelada como recursos (REST), llamadas (RPC), mensajes o eventos. Lo que cuesta es el acoplamiento: cuanto más conocimiento interno comparte el cliente, más cambios se propagan. Un contrato explícito (OpenAPI, WSDL, un `.proto`, un esquema de evento) lo reduce, porque el cliente depende de la descripción y no del código.

---

## 2. Sintaxis, tablas y API

Cada grupo de este apartado termina en una línea **Decisión.** que dice cuándo usar cada opción y qué se rompe al elegir mal.

### 2.1. REST: recursos y URI

**Problema previo.** Las URL (localizador uniforme de recursos) que nombran acciones (`/getPedidosByCliente?id=7`, `/crearPedido`) añaden un nombre al catálogo por cada operación nueva. REST (Representational State Transfer) propone recursos con URI propia y el verbo HTTP (protocolo de transferencia de hipertexto) como acción.

**Pregunta que responde.** ¿Cómo modelo el dominio para que un cliente lo descubra sin leer el código?

**Mala elección.** Forzar un recurso sobre una operación: un cálculo de importes acaba en `POST /calculos-de-importe/9/ejecuciones`. Ahí conviene RPC, o un recurso que sí se consulte (`POST /presupuestos`).

```text
Bien                              Mal
GET  /pedidos                     GET  /getPedidos
GET  /pedidos/42                  GET  /pedido?id=42
GET  /clientes/7/pedidos          GET  /pedidosDelCliente/7
GET  /pedidos?estado=pagado       GET  /pedidosPagados
POST /pedidos/42/cancelacion      POST /cancelarPedido
```

Reglas: plural y minúsculas; guion para palabras compuestas; los filtros van en la consulta (`?estado=`); no más de dos niveles de jerarquía, porque una ruta de cinco niveles acopla al cliente a toda la jerarquía. Hipermedia (HATEOAS) añade a la respuesta los enlaces a las acciones posibles, de modo que el cliente no construye URL: si el pedido está enviado, el enlace `cancelar` simplemente no aparece.

**Decisión.** Usa recursos en plural para lo que el cliente consulta o modifica por partes, y verbos solo como subrecurso de acciones concretas. Si fuerzas recursos sobre operaciones, nadie sabe qué URL usar sin el manual. Hipermedia compensa con muchos clientes independientes; en una API interna con un solo cliente, cuesta más de lo que aporta.

### 2.2. Verbos y semántica

**Problema previo.** Usar `POST` para todo anula lo que HTTP garantiza: cachés, navegadores e intermediarios hacen suposiciones según el verbo.

**Pregunta que responde.** ¿Esta petición cambia algo? ¿Puedo repetirla? ¿Puede cachearse?

**Mala elección.** Un `GET` que cambia estado. Un rastreador o un precargador del navegador puede ejecutarlo sin que nadie lo pida: una URL de «marcar como leído» en un `GET` puede marcar todo el correo.

| Verbo | Seguro | Idempotente | Uso típico |
| --- | --- | --- | --- |
| GET | sí | sí | Leer |
| POST | no | no | Crear o ejecutar una acción |
| PUT | no | sí | Reemplazar un recurso completo |
| PATCH | no | no garantizado | Cambiar algunos campos |
| DELETE | no | sí | Eliminar (la segunda vez puede dar 404) |

**Decisión.** Usa `GET` solo para lo que no cambia nada, `PUT` cuando el cliente tiene la representación completa y el identificador, y `POST` para crear con identificador asignado por el servidor o para acciones. Si usas `POST` para reemplazar, el reintento duplica el recurso; si usas `GET` para cambiar estado, se ejecuta sin que nadie lo pida.

### 2.3. Códigos de estado y problem details

**Problema previo.** Responder 200 con `{"ok": false}` obliga a leer el cuerpo para saber si funcionó. Los proxies, las cachés y los reintentos miran solo el código.

**Pregunta que responde.** ¿Qué pasó, de forma que una máquina lo entienda? ¿Es culpa del cliente o del servidor? ¿Se puede reintentar?

**Mala elección.** Un 500 para cualquier error, incluido el de validación: el cliente reintenta lo que nunca va a funcionar.

| Código | Cuándo |
| --- | --- |
| 201 | `POST` que crea; lleva `Location` |
| 400 | JSON mal formado |
| 401 | Falta credencial o está caducada |
| 403 | Autenticado sin permiso |
| 404 | Inexistente, o que no debes ver |
| 409 | Conflicto de estado (cancelar un pedido enviado) |
| 412 | `If-Match` no coincide con la versión actual |
| 422 | Datos no válidos |
| 429 | Demasiadas peticiones, con `Retry-After` |
| 503 | Mantenimiento o sobrecarga |

Problem details (RFC 9457, que sustituye a la RFC 7807) define el cuerpo de error con `application/problem+json`:

```json
{
  "type": "https://api.ejemplo.test/errores/saldo-insuficiente",
  "title": "Saldo insuficiente",
  "status": 409,
  "detail": "El pedido 42 cuesta 40,00 EUR y la cuenta tiene 12,50 EUR.",
  "instance": "/cobros/9981"
}
```

Salida esperada en la respuesta: línea de estado `409 Conflict` y `Content-Type: application/problem+json`.

**Decisión.** Usa el código que describe la causa, nunca 200 para un fallo. Separa 400 (mal formado), 422 (dato no válido) y 409 (conflicto con el estado): cada uno exige otra acción. Un 500 sale solo cuando el fallo es del servidor, y su detalle va al registro, no al cliente.

### 2.4. Concurrencia, paginación y cabeceras

**Problema previo.** Dos personas editan el mismo pedido y la segunda borra sin querer los cambios de la primera (actualización perdida). Y una lista de 50 000 pedidos no cabe en una respuesta.

**Pregunta que responde.** ¿La versión que modifico es la actual? ¿Qué trozo de la lista quiero, y cómo sigo desde ahí?

**Mala elección.** Paginar por `offset` sobre una lista que cambia: si entra un pedido nuevo mientras lees la página 2, la página 3 repite uno que ya viste.

```text
GET /pedidos/42                     -> ETag: "v7"
PUT /pedidos/42   If-Match: "v7"    -> 200, ETag: "v8"
PUT /pedidos/42   If-Match: "v7"    -> 412 (la versión actual ya es la v8)
```

Paginación por cursor: `GET /pedidos?limite=20&cursor=eyJpZCI6NDJ9`. El cursor es opaco (aquí, base64 de `{"id":42}`) y la respuesta trae `"siguiente"` con la siguiente URL.

**Decisión.** Usa cursor cuando la lista cambia mientras se lee (feeds, historiales) y `offset` solo en listados pequeños de administración. Usa `ETag` con `If-Match` en todo recurso que dos personas puedan editar. Con cursor mal elegido, el usuario ve duplicados que parecen fallos; sin `If-Match`, la última escritura gana y nadie se entera de que ha borrado algo.

### 2.5. Versionado

**Problema previo.** Renombras un campo y la app móvil antigua, que nadie actualiza, deja de funcionar.

**Pregunta que responde.** ¿Este cambio rompe a quien ya usa la API? Si lo rompe, ¿cómo conviven las dos formas?

**Mala elección.** Versionar cada cambio, incluso los compatibles: acumulas `v1`, `v2`, `v3` con código duplicado.

Compatible: añadir un campo opcional en la salida, un endpoint nuevo o un valor aceptado en la entrada. Incompatible: quitar o renombrar un campo, cambiar su tipo, hacer obligatorio un opcional o cambiar el significado de un valor.

Formas: en la ruta (`/v1/pedidos`, visible y cacheable, pero duplica rutas); en la cabecera (`Accept: application/vnd.ejemplo.v2+json`, más limpia pero invisible en el navegador); o sin versión, con cambios compatibles y lo antiguo marcado `deprecated: true` en OpenAPI.

**Decisión.** Empieza sin versión y con cambios compatibles. Versiona en la ruta cuando el cambio incompatible sea inevitable. Si versionas por costumbre, mantienes dos APIs durante años; si no versionas un cambio roto, rompes en silencio a clientes que no puedes avisar, como las apps móviles antiguas.

### 2.6. Idempotencia

**Problema previo.** El cliente crea un pedido, la respuesta se pierde y reintenta. Sin protección hay dos pedidos. El método no basta: `POST` no es idempotente.

**Pregunta que responde.** ¿He procesado ya esta intención? ¿Qué devuelvo a quien la repite?

**Mala elección.** Usar un hash del contenido como clave: dos compras idénticas y legítimas del mismo cliente tendrían la misma clave. La clave identifica la intención, no el contenido.

Mecanismo con la cabecera `Idempotency-Key` (a fecha de noviembre de 2026 sigue siendo un borrador activo de la IETF, `draft-ietf-httpapi-idempotency-key-header`, no una RFC):

1. El cliente genera un UUID (identificador único universal) por intención y lo reutiliza en todos sus reintentos.
2. El servidor guarda la clave y un hash del cuerpo, y al terminar guarda estado y respuesta.
3. Misma clave y mismo hash: devuelve la respuesta guardada, sin ejecutar nada.
4. Misma clave y hash distinto: 422, porque la clave se reutilizó para otra intención.
5. Si la primera petición sigue en curso, la repetición recibe 409 o espera; nunca ejecuta de nuevo.

La protección real está en la base de datos. Dos reintentos simultáneos pasan los dos un «¿existe?»; con clave primaria, uno falla al insertar:

```sql
-- La clave primaria hace atómica la reserva de la intención (ver unidad 5)
CREATE TABLE idempotencia (
  clave   text PRIMARY KEY,
  hash    text NOT NULL,
  estado  integer,
  cuerpo  jsonb,
  creada  timestamptz NOT NULL DEFAULT now()
);
```

**Decisión.** Exige `Idempotency-Key` en todo `POST` que cobre, reserve, envíe o cree algo que no debe duplicarse. No la exijas en lecturas ni en `PUT`. Si la omites, cada reintento de red es un duplicado posible. Si la implementas como «buscar y luego insertar», dos reintentos simultáneos pasan la comprobación los dos.

### 2.7. OpenAPI 3.1

**Problema previo.** La documentación se escribe en un wiki y queda atrás en la primera semana.

**Pregunta que responde.** ¿Qué dice exactamente la API, en un fichero que una máquina pueda validar y usar para generar documentación, clientes y pruebas?

**Mala elección.** Escribir el documento después del código, en un proyecto con varios equipos: queda como estaba hace seis meses, y el cliente lo usa como verdad.

OpenAPI 3.1 alinea sus esquemas con JSON Schema 2020-12. Este fragmento lo usa el procedimiento 3.4. Las líneas de `license`, `servers`, `security` y `operationId` no describen el pedido: están porque la configuración recomendada de Redocly CLI 2.84 las exige, y sin ellas el comando da dos errores y dos avisos.

```yaml
openapi: 3.1.0
info:
  title: API de pedidos de prueba
  version: 1.0.0
  license:
    name: MIT
    identifier: MIT
servers:
  - url: https://api.ejemplo.test
security: []                  # sin autenticación: es una API de prueba
paths:
  /pedidos:
    post:
      operationId: crearPedido
      summary: Crea un pedido
      parameters:
        - name: Idempotency-Key
          in: header
          required: true
          schema: { type: string, format: uuid }
      requestBody:
        required: true
        content:
          application/json:
            schema: { $ref: '#/components/schemas/NuevoPedido' }
      responses:
        '201':
          description: Pedido creado
          headers:
            Location: { schema: { type: string } }
        '422':
          description: Datos no válidos
          content:
            application/problem+json:
              schema: { type: object }
components:
  schemas:
    NuevoPedido:
      type: object
      required: [cliente, lineas]
      properties:
        cliente: { type: string, minLength: 2 }
        lineas:
          type: array
          minItems: 1
          items:
            type: object
            required: [sku, cantidad]
            properties:
              sku: { type: string }
              cantidad: { type: integer, minimum: 1 }
```

**Decisión.** Escribe el contrato antes que el código cuando hay varios equipos o clientes externos (contract first). Genera la descripción desde el código solo si un equipo lo mantiene todo y acepta que el documento sea derivado. Si lo escribes después y nunca lo validas, el primer cambio lo deja mintiendo.

### 2.8. RPC: JSON-RPC y gRPC

**Problema previo.** Hay operaciones que son llamadas a función (`calcularImpuestos(pedido)`, `reservarStock(sku, cantidad)`). Forzarlas en recursos da rutas artificiales.

**Pregunta que responde.** ¿Cómo llamo a una función remota con argumentos y resultado tipados?

- **JSON-RPC 2.0** (especificación de 2013): JSON sobre cualquier transporte, normalmente un `POST` a un único endpoint: `{"jsonrpc":"2.0","method":"calcularImpuestos","params":{"base":100,"tipo":0.21},"id":1}`. Respuesta esperada: `{"jsonrpc":"2.0","result":21,"id":1}`.
- **gRPC**: HTTP/2 y Protocol Buffers. El contrato es un `.proto` que genera cliente y servidor:

```proto
syntax = "proto3";
package pedidos.v1;

service Impuestos {
  rpc Calcular (CalculoRequest) returns (CalculoResponse);
}

message CalculoRequest {
  int64 base_centimos = 1;   // céntimos: evita errores de coma flotante
  int32 tipo_por_mil = 2;    // 210 es el 21 por ciento
}

message CalculoResponse {
  int64 impuesto_centimos = 1;
}
```

Los números de campo forman parte del contrato binario: cambiarlos rompe a todos los clientes.

- Mala elección de JSON-RPC: una API pública que espera rutas, caché HTTP y documentación estándar.
- Mala elección de gRPC: un navegador sin proxy (necesita gRPC-Web) o terceros sin herramientas de depuración binaria.

**Decisión.** Usa RPC para acciones internas entre servicios de tu equipo. Elige gRPC si importan el tipado y la latencia; JSON-RPC si quieres sintaxis de función sin binario. En una API pública pierdes caché y consumo casual con `curl`; desde el navegador sin proxy, la llamada simplemente no llega.

### 2.9. GraphQL

**Problema previo.** Con REST, la app móvil recibe datos de sobra (over-fetching) o el panel hace diez peticiones para una pantalla (under-fetching).

**Pregunta que responde.** ¿Puede el cliente pedir la forma exacta de los datos en una sola petición, dentro de un esquema tipado?

```graphql
query PedidoResumen($id: ID!) {
  pedido(id: $id) {
    estado
    cliente { nombre }
    lineas { sku cantidad }
  }
}
```

Salida esperada: `{"data":{"pedido":{"estado":"pagado","cliente":{"nombre":"Ana Ruiz"},"lineas":[{"sku":"P01","cantidad":1}]}}}`.

Coste: un solo endpoint hace que la caché por URL deje de servir; un resolver por campo puede producir el problema N+1 (100 pedidos, 101 consultas, salvo carga por lotes); hacen falta límites de profundidad y de coste; y la autorización se decide por campo.

- Mala elección: una API pública con caché intensiva y consultas simples.

**Decisión.** Elige GraphQL con muchos clientes que piden formas distintas de datos que cambian a menudo, y si puedes pagar límites, caché y autorización por campo. Elige REST si los recursos son estables y la caché HTTP es parte del valor. Mal elegido, GraphQL es una API que cualquiera tumba con una consulta anidada.

### 2.10. SOAP, WSDL y UDDI

**Problema previo (legado).** A principios de los 2000, las empresas integraban sistemas de distintos proveedores con contratos formales sobre HTTP. SOAP (Simple Object Access Protocol) usa un sobre XML (lenguaje de marcado extensible) con cabecera y cuerpo; WS-* añadió seguridad y transacciones.

**Pregunta que responde (en su época).** ¿Cómo describo un servicio con tipos y operaciones para cualquier plataforma? WSDL es ese contrato. UDDI era un registro para buscar servicios; hoy se considera abandonado.

Cómo se lee un WSDL, en este orden: `types` (tipos), `message` (mensajes), `portType` (operaciones), `binding` (serialización SOAP) y `service` (la URL real). Fragmento abreviado:

```xml
<definitions name="Pedidos" targetNamespace="https://ejemplo.test/pedidos"
    xmlns="http://schemas.xmlsoap.org/wsdl/" xmlns:tns="https://ejemplo.test/pedidos">
  <portType name="PedidosPort">                 <!-- 3. operaciones -->
    <operation name="consultarPedido"/>
  </portType>
  <service name="PedidosService">               <!-- 5. dónde está -->
    <port name="PedidosPortEp">
      <soap:address location="https://ejemplo.test/ws/pedidos"/>
    </port>
  </service>
</definitions>
```

Lo que se obtiene al leerlo: la operación `consultarPedido` y la URL del servicio. Un error llega como `fault` dentro del sobre.

- Mala elección: un proyecto nuevo sin requisito de SOAP. Pagas XML verboso y WS-* sin ganar nada.

**Decisión.** Un proyecto nuevo no elige SOAP por iniciativa propia; lo mantiene si un cliente lo exige. Lee un WSDL por sus cinco partes y no empieces por el `portType` si no conoces los tipos. Leído mal, llamas a una operación con un tipo que no existe y el `fault` no siempre dice dónde está el fallo.

### 2.11. Tiempo real: SSE y WebSocket

**Problema previo.** HTTP no deja que el servidor hable primero. Sin canal, el cliente sondea cada pocos segundos (polling) y casi todas las respuestas llegan vacías.

Opciones:

- **Polling**: simple y cacheable, pero con latencia igual al intervalo.
- **SSE (Server-Sent Events)**: una respuesta HTTP que el servidor mantiene abierta y por la que envía texto `text/event-stream`. Es unidireccional, pasa por los proxies y el navegador se reconecta solo.
- **WebSocket (RFC 6455, 2011)**: empieza como HTTP con `Upgrade` y el servidor responde `101 Switching Protocols`. Después es un canal bidireccional con su propio protocolo.

**Pregunta que responde.** ¿Necesita el cliente hablar también por el canal con baja latencia, o solo escuchar?

```text
event: pedido.creado
data: {"id":"3f0c","cliente":"Ana Ruiz","estado":"pendiente"}

```

El navegador lo consume con `new EventSource('/eventos')` y `addEventListener('pedido.creado', ...)`; `data` siempre llega como texto, así que se parsea con `JSON.parse`.

- Mala elección de WebSocket: avisos de un solo sentido. Obligas al servidor a mantener estado por conexión y a balancear con sesiones fijas, para algo que SSE resuelve.
- Mala elección de polling: un chat sondeado cada 2 segundos. La carga sube y la latencia no baja de ese intervalo.

**Decisión.** Usa SSE para avisos del servidor (estado de un pedido, progreso de un proceso). Usa WebSocket cuando el cliente también envía con latencia baja (chat, edición colaborativa). Usa polling si las actualizaciones son raras. Si eliges WebSocket para avisos, pagas un servidor con estado sin necesidad; si eliges SSE para un chat, necesitas un canal de subida aparte.

### 2.12. RSS y Atom

**Problema previo (legado).** Un lector quiere saber cuándo hay una publicación nueva sin visitar la web. RSS 2.0 y Atom (RFC 4287, 2005) lo resolvieron con un XML que lista entradas.

**Pregunta que responde.** ¿Qué entradas nuevas hay, en un formato que cualquier lector entienda?

```xml
<rss version="2.0">
  <channel>
    <title>Blog de pedidos</title>
    <item>
      <title>Nuevo plazo de envío</title>
      <link>https://ejemplo.test/blog/plazo</link>
      <pubDate>Mon, 02 Nov 2026 09:00:00 +0100</pubDate>
    </item>
  </channel>
</rss>
```

Siguen vivos en blogs y podcasts. Para avisar a una aplicación, lo sustituyen el webhook o el evento de servidor.

- Mala elección: un canal de avisos para una app móvil sobre RSS. El usuario no tiene lector y no hay control de entrega.

**Decisión.** Publica RSS o Atom si tu público los usa (un podcast, un blog técnico). No los elijas para avisos entre sistemas: pierdes control de entrega e identidad, y mantienes un formato que nadie consume.

### 2.13. TLS en los servicios

**Qué problema resuelve.** TLS protege el canal: nadie en medio lee ni cambia lo que viaja, y el cliente comprueba que habla con el servidor correcto. Su desarrollo (handshake, cadena de certificados, renovación) es del [bloque de implantación](../../03_Implantacion/README.md).

Lo que toca a un servicio: el cliente valida la cadena y el nombre de host. Desactivar esa validación (`rejectUnauthorized: false` en Node, `curl -k`) deja un cifrado sin identidad, y cualquiera en medio puede hacerse pasar por el servidor. Un token en la URL (`?access_token=...`) acaba en registros e historiales, aunque viaje cifrado.

```text
$ curl -vi https://jsonplaceholder.typicode.com/todos/1
* SSL certificate verify ok.
```

**Decisión.** Todo servicio accesible entre redes usa HTTPS (HTTP sobre TLS) con certificado válido, y el código cliente no desactiva la validación. Si el `-k` se queda en un script, el canal se vuelve legible y modificable en cualquier red compartida.

### 2.14. OAuth 2.0 con código y PKCE

**Problema previo.** Una aplicación de terceros quiere leer los pedidos del usuario. Antes se le daba la contraseña: la app podía hacer cualquier cosa y el usuario no podía revocar una parte. OAuth 2.0 (RFC 6749, 2012) delega un permiso concreto, con alcance y revocable, sin compartir contraseña.

**Pregunta que responde.** ¿Puede esta aplicación actuar sobre estos recursos, con este alcance y durante este tiempo? OAuth no responde «quién es el usuario»: eso es OpenID Connect.

- Mala elección: usar OAuth solo para iniciar sesión. Un `access_token` no certifica quién es el usuario ni cuándo se autenticó.

Flujo de código de autorización, con los parámetros reales:

1. El cliente crea un `code_verifier` de 43 a 128 caracteres y calcula `code_challenge` = BASE64URL(SHA-256(verifier)) (PKCE, RFC 7636, 2015).
2. El navegador va a `/authorize` con `response_type=code`, `client_id`, `redirect_uri`, `scope`, `state` (contra CSRF), `code_challenge` y `code_challenge_method=S256`.
3. El usuario se autentica y consiente en el servidor de autorización.
4. El servidor redirige a `redirect_uri?code=XYZ&state=...`. El cliente comprueba que `state` es el suyo.
5. El cliente hace `POST /token` con `grant_type=authorization_code`, `code` y `code_verifier`.
6. El servidor calcula SHA-256 del verifier y lo compara con el challenge guardado. Si coincide, emite tokens.

PKCE responde a «quién demuestra qué a quién»: el verifier nunca viaja en la redirección, así que quien intercepte el código (otra app que registró el mismo esquema de URL en el dispositivo) no puede canjearlo.

Los tokens tienen papeles distintos: el **código** dura minutos y sirve una vez; el **access token** es la credencial para la API (`Authorization: Bearer ...`), que el cliente no debe interpretar; el **refresh token** renueva el access token, rota en cada uso y se guarda fuera del alcance de scripts.

Validaciones que no se saltan: `state` igual al enviado, `redirect_uri` idéntica byte a byte (no por prefijo) y código de un solo uso.

**Decisión.** Usa código de autorización con PKCE en todo cliente, público (aplicación de una sola página o SPA, app móvil) o confidencial (backend con secreto). Los flujos implícito y de contraseña del propietario están desaconsejados en la buena práctica de seguridad de OAuth 2.0 y en el borrador de OAuth 2.1 (sigue siendo un borrador de la IETF, `draft-ietf-oauth-v2-1`, en su revisión 17 a fecha de noviembre de 2026). Sin PKCE en un cliente público, quien intercepte el código lo canjea; con la `redirect_uri` validada por prefijo, un atacante registra una ruta que empieza igual y recibe el código.

### 2.15. OpenID Connect

**Problema previo.** Con OAuth, la app recibe un token para la API pero no puede verificar quién inició sesión ni cuándo. Cada aplicación improvisa su «inicio de sesión con…».

**Pregunta que responde.** ¿Quién es el usuario, cuándo se autenticó y para qué cliente se emitió la identidad?

OpenID Connect Core 1.0 (2014) añade el scope `openid` y devuelve un `id_token`: un JWT firmado por el proveedor. Claims que el cliente valida: `iss` (el proveedor esperado), `aud` (tu `client_id`), `exp` e `iat`, `sub` (identificador estable; no uses el correo como clave si puede cambiar) y `nonce` (el que enviaste). Las claves públicas están en `/.well-known/openid-configuration`.

- Mala elección: leer el `access_token` como prueba de login. Sin comprobar `aud`, un token emitido para otra aplicación entra también.

**Decisión.** Usa `id_token` para «quién es el usuario» (login, perfil, sesión propia) y `access_token` para «qué puede hacer» frente a una API. Si validas el `access_token` como identidad, aceptas tokens ajenos; si no compruebas `iss` ni `aud`, un token robado de otro sistema sirve aquí.

### 2.16. JWT

**Problema previo.** Un servidor con sesiones en memoria no escala sin compartir ese almacén. JWT (RFC 7519, 2015) mete la información en el token: tres partes en base64url separadas por puntos (cabecera, carga y firma). Decodificadas, las dos primeras son JSON:

```json
{ "alg": "HS256", "typ": "JWT" }
{ "iss": "https://auth.ejemplo.test", "sub": "usuario-42", "aud": "api-pedidos",
  "exp": 1793500000, "iat": 1793499100, "scope": "pedidos:leer" }
```

Verificación, en este orden: fijar el algoritmo en el código (nunca leerlo de la cabecera); verificar la firma; comprobar `exp` y `nbf` con unos 60 segundos de tolerancia; comprobar `iss` y `aud` con igualdad exacta; rechazar `alg: none`.

No meter: contraseñas; datos sensibles (la carga está codificada, no cifrada); datos que cambian (un rol revocado sigue válido hasta `exp`); lo que no necesitas (minimización del RGPD).

- Mala elección: un JWT de larga duración como sesión sin forma de revocarlo, o con cientos de permisos dentro, que desbordan las cabeceras HTTP.

**Decisión.** Usa JWT para credenciales de vida corta que cualquier servicio verifica sin preguntar a nadie. Usa sesión con identificador opaco cuando necesites revocar al instante, porque un JWT válido sigue valiendo hasta `exp`. Si no fijas el algoritmo, un atacante puede usar la clave pública como secreto de firma (confusión de algoritmo); si aceptas `none`, cualquiera firma lo que quiera.

### 2.17. RBAC y propiedad

**Problema previo.** Todo usuario autenticado puede hacer todo. «Estar identificado» no equivale a «tener permiso», ni eso a «ser dueño del recurso».

**Pregunta que responde.** ¿Puede este sujeto hacer esta operación sobre este recurso concreto?

RBAC (Role-Based Access Control) asigna permisos a roles y roles a usuarios. 401 significa que no sabemos quién eres; 403, que lo sabemos y no puedes. La propiedad no la cubre el rol: un cliente lee sus pedidos, no los de otro, aunque ambos tengan el rol `cliente`.

```js
// Comprueba un permiso antes del manejador (usa problema() del procedimiento 3.2)
function requierePermiso(permiso) {
  return (req, res, next) => {
    if (!req.usuario) return problema(res, 401, 'No autenticado', 'Falta un token válido.');
    if (!req.usuario.permisos.includes(permiso)) {
      return problema(res, 403, 'Prohibido', `Falta el permiso ${permiso}.`);
    }
    next();
  };
}
```

La propiedad va en la consulta. Si el pedido no es del cliente, la respuesta es 404, no 403, para no confirmar que existe:

```sql
SELECT id, estado FROM pedidos WHERE id = $1 AND cliente_id = $2;
```

- Mala elección: comprobar permisos solo en el frontend, o meter cientos de permisos en el JWT.

**Decisión.** Usa RBAC con pocos roles estables (cliente, operador, administrador) y filtra por propietario en la consulta para todo recurso personal. Si los permisos dependen del recurso (dueño, equipo, estado), el rol no basta. Un rol sin filtro de propiedad convierte cualquier `:id` en una lectura de todos los datos.

### 2.18. Firma de peticiones y secretos

**Problema previo.** Un servicio no sabe si la llamada la envió quien dice. La IP (protocolo de Internet) y los campos del cuerpo se falsifican. La firma prueba que quien envía conoce un secreto y que el mensaje no cambió.

**Pregunta que responde.** ¿Quién envió esto y está intacto?

HMAC (código de autenticación de mensajes basado en hash)-SHA256 firma los bytes exactos del cuerpo, a menudo con una marca de tiempo contra repeticiones. La verificación compara en tiempo constante (`timingSafeEqual`): un `===` tarda más cuantos más caracteres coinciden, y ese tiempo filtra la firma. La firma no oculta el contenido; para eso está TLS.

Secretos: fuera del repositorio, de la URL y de los registros. Se cargan de variables de entorno o de un gestor, y se rotan aceptando dos claves durante el cambio.

- Mala elección: un secreto compartido con un tercero que no puede guardarlo. El tercero se convierte en un punto de fuga.

**Decisión.** Usa HMAC con secreto compartido entre dos sistemas que controlas. Usa firma asimétrica (RSA o Ed25519) cuando hay muchos receptores o no quieres repartir un secreto capaz de firmar: el receptor solo necesita la clave pública. Si el secreto acaba en un registro, quien lea los logs puede firmar peticiones falsas hasta la rotación.

### 2.19. Integración: síncrono, asíncrono y fallos

**Problema previo.** Llamas a un proveedor de envíos en la misma petición: si cae, falla el pedido. Con una cola, el pedido se guarda y el envío se hace cuando el proveedor responde.

| Mecanismo | Cuándo |
| --- | --- |
| Llamada síncrona | El dato cambia lo que el usuario ve ahora (precio, disponibilidad) |
| Cola de trabajo | Tarea que se hace una vez (factura, correo) |
| Tema (publicar y suscribir) | Varios sistemas reaccionan al mismo hecho |
| Webhook | Un tercero te avisa cuando algo pasa |

Reintentos con retroceso exponencial y jitter completo: la espera es aleatoria entre 0 y `min(tope, base * 2^n)`. Solo se reintentan fallos transitorios (red, 5xx, 408, 429). Con 429, se respeta `Retry-After`.

```js
// esTransitorio() la define cada integración: red, 5xx, 408 y 429
async function conReintentos(operacion, { intentos = 5, base = 500, tope = 30000 } = {}) {
  for (let n = 0; n < intentos; n++) {
    try {
      return await operacion();
    } catch (err) {
      if (n === intentos - 1 || !esTransitorio(err)) throw err; // un error de datos no se reintenta
      const espera = Math.random() * Math.min(tope, base * 2 ** n);
      await new Promise((resolver) => setTimeout(resolver, espera));
    }
  }
}
```

Cortacircuitos (circuit breaker): tras varios fallos seguidos, el circuito se abre y las llamadas fallan al instante durante un tiempo; después deja pasar una llamada de prueba. Compensación: si el paso 3 de un proceso falla (reservar, cobrar, enviar), se deshacen los anteriores con acciones explícitas. Es el patrón saga.

**Decisión.** Usa llamada síncrona solo si la respuesta cambia lo que el usuario ve en ese instante; para lo demás, cola o evento. Reintenta solo lo transitorio, con jitter, y pon cortacircuitos delante de cada dependencia externa. Sin jitter, todos los clientes reintentan a la vez y tumban al proveedor al recuperarse. Reintentar un 400 repite un error de datos para siempre. Sin compensación, el stock queda reservado para un pedido que no existe.

### 2.20. Servicios de terceros

**Problema previo.** Pasarelas de pago, correo y mapas cambian, cobran por llamada, caen y tienen límites.

- Encapsúlalos en un adaptador: la app llama a `cobrar(pedido)`, no al SDK (kit de desarrollo de software). Cambiar de proveedor toca un fichero.
- **Pagos**: envía `Idempotency-Key` y confirma con el webhook firmado, no con la redirección del navegador, porque el usuario puede cerrar la pestaña antes de volver.
- **Correo**: el envío va por cola; lo que registra la entrega es el evento de entrega o rebote.
- **Mapas**: restringe la clave por dominio o IP y cachea las geocodificaciones, que cuestan dinero.
- **Todos**: las claves son secretos (sección 2.18). Los datos personales que tratan exigen contrato de encargado del tratamiento (RGPD, artículo 28).

- Mala elección: dejar que el SDK decida reintentos sin leer su documentación de idempotencia.

**Decisión.** Usa adaptador propio y webhook como fuente de verdad para pagos y entregas. Si la redirección del navegador es la confirmación, el pedido puede quedar sin pagar aunque el cobro existiera, o pagado sin cobro. Si envías el correo en línea, una caída del proveedor bloquea el registro de usuarios.

### 2.21. Pruebas de contrato y observabilidad

**Problema previo.** El servicio A cambia un campo; el cliente B se rompe en producción aunque las pruebas unitarias de A pasen. Las unitarias no ven la frontera entre servicios.

Pruebas de contrato: el proveedor se valida contra su OpenAPI, y en el enfoque dirigido por el consumidor (Pact, herramienta libre) el consumidor escribe lo que espera y el proveedor lo verifica en su integración continua.

Observabilidad mínima (la desarrolla el [bloque de implantación](../../03_Implantacion/README.md)): cada petición lleva un identificador (`X-Request-Id` o `traceparent`) que se propaga y aparece en el registro, más tres métricas: peticiones, errores y latencia por ruta. No registres el cuerpo completo: ahí viajan tokens y datos personales.

**Decisión.** Valida en el CI (integración continua) las respuestas contra el contrato en cada cambio, y prueba la integración contra una base real, no contra un mock. Sin esas pruebas, el primer cambio incompatible llega a producción. Sin identificador de petición, cada incidencia entre servicios exige cruzar registros a mano.

---

## 3. Procedimientos paso a paso

Todos se hacen en un directorio de trabajo propio, con Node 26 y npm 11 según el [entorno de referencia](../../00_Indice/Entorno_de_referencia.md). Todos se ejecutaron el 28 de noviembre de 2026.

### 3.1. Leer una respuesta HTTP real

1. Pide un recurso de un servicio público de prueba (comprueba antes que sigue activo):

```bash
curl -vi https://jsonplaceholder.typicode.com/todos/1
```

2. Salida de la ejecución. Las cabeceras y hasta la versión de HTTP varían según el cliente y el día; el código de estado y el contenido del cuerpo, no. Con el curl de Git para Windows (8.23, que usa Schannel y no OpenSSL) no aparece la línea `SSL certificate verify ok` que escribe un curl con OpenSSL, la versión de HTTP fue `HTTP/1.1` y el servicio devolvió el JSON con sangría:

```text
< HTTP/1.1 200 OK
< Content-Type: application/json; charset=utf-8
...
{
  "userId": 1,
  "id": 1,
  "title": "delectus aut autem",
  "completed": false
}
```

3. Lee la línea de estado (versión y código) y `content-type`, que decide cómo parsear el cuerpo.
4. Si aparece `SSL certificate problem`, no uses `-k` para seguir: el problema está en el certificado o en la red.

### 3.2. Levantar la API de pedidos

1. Crea el proyecto y fija el módulo ES:

```bash
mkdir api-pedidos && cd api-pedidos
npm init -y
npm pkg set type=module
npm install express@5
```

Salida esperada: la línea `added <N> packages`; el número depende de la versión.

2. Crea `server.js`:

```js
// server.js: API de pedidos de prueba con validación, problem details,
// idempotencia y eventos SSE. Requiere Node 26 y Express 5.
import express from 'express';
import { randomUUID, createHash } from 'node:crypto';

const app = express();
app.use(express.json({ limit: '10kb' })); // rechaza cuerpos grandes antes de procesarlos

// Almacenes en memoria: se pierden al reiniciar. Sirven para aprender, no para producción.
const pedidos = new Map();      // id -> pedido
const idempotencia = new Map(); // clave -> { hash, status, cuerpo }
const suscriptores = new Set(); // respuestas SSE abiertas

// Error con formato application/problem+json (RFC 9457).
function problema(res, status, titulo, detalle, extra = {}) {
  return res.status(status).type('application/problem+json').json({
    type: 'about:blank', title: titulo, status, detail: detalle, ...extra,
  });
}

// Lista de errores de validación; vacía si el cuerpo es correcto.
function validarPedido(body) {
  if (typeof body !== 'object' || body === null) return ['El cuerpo debe ser un objeto JSON.'];
  const errores = [];
  if (typeof body.cliente !== 'string' || body.cliente.trim().length < 2) {
    errores.push('cliente: obligatorio, mínimo 2 caracteres.');
  }
  if (!Array.isArray(body.lineas) || body.lineas.length === 0) {
    errores.push('lineas: al menos una línea.');
  } else {
    body.lineas.forEach((l, i) => {
      if (typeof l?.sku !== 'string') errores.push(`lineas[${i}].sku: obligatorio.`);
      if (!Number.isInteger(l?.cantidad) || l.cantidad < 1) {
        errores.push(`lineas[${i}].cantidad: entero mayor que 0.`);
      }
    });
  }
  return errores;
}

// Crear pedido. Con Idempotency-Key, un reintento devuelve la respuesta anterior.
app.post('/pedidos', (req, res) => {
  const clave = req.get('Idempotency-Key');
  // Huella del cuerpo: distingue «mismo reintento» de «clave reutilizada con otro contenido».
  const hash = createHash('sha256').update(JSON.stringify(req.body ?? null)).digest('hex');

  if (clave && idempotencia.has(clave)) {
    const previa = idempotencia.get(clave);
    if (previa.hash !== hash) {
      return problema(res, 422, 'Clave reutilizada', 'La misma Idempotency-Key se usó con otro cuerpo.');
    }
    res.set('Idempotent-Replayed', 'true'); // marca que es una repetición
    return res.status(previa.status).json(previa.cuerpo);
  }

  const errores = validarPedido(req.body);
  if (errores.length > 0) {
    return problema(res, 422, 'Datos no válidos', 'Revisa los campos indicados.', { errores });
  }

  const pedido = { id: randomUUID(), cliente: req.body.cliente.trim(), lineas: req.body.lineas, estado: 'pendiente' };
  pedidos.set(pedido.id, pedido);
  if (clave) idempotencia.set(clave, { hash, status: 201, cuerpo: pedido });
  for (const r of suscriptores) {
    r.write(`event: pedido.creado\ndata: ${JSON.stringify(pedido)}\n\n`);
  }
  return res.status(201).location(`/pedidos/${pedido.id}`).json(pedido);
});

// Listado con paginación por desplazamiento y filtro por estado.
app.get('/pedidos', (req, res) => {
  const limite = Math.min(Number(req.query.limite) || 20, 100); // tope de 100 por página
  const pagina = Math.max(Number(req.query.pagina) || 1, 1);
  let lista = [...pedidos.values()];
  if (req.query.estado) lista = lista.filter((p) => p.estado === req.query.estado);
  const inicio = (pagina - 1) * limite;
  res.json({ datos: lista.slice(inicio, inicio + limite), pagina, limite, total: lista.length });
});

app.get('/pedidos/:id', (req, res) => {
  const pedido = pedidos.get(req.params.id);
  if (!pedido) return problema(res, 404, 'No encontrado', `No hay ningún pedido con id ${req.params.id}.`);
  return res.json(pedido);
});

// Eventos enviados por el servidor: el cliente abre una conexión y recibe avisos.
app.get('/eventos', (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  res.flushHeaders();
  suscriptores.add(res);
  req.on('close', () => suscriptores.delete(res)); // al cerrar, dejamos de escribir en ese socket
});

// Errores que Express no clasifica. El detalle va al registro, no al cliente.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.parse.failed') return problema(res, 400, 'JSON mal formado', 'El cuerpo no es JSON válido.');
  if (err.type === 'entity.too.large') return problema(res, 413, 'Cuerpo demasiado grande', 'El límite es de 10 kB.');
  console.error(err);
  return problema(res, 500, 'Error interno', 'Ha fallado el servidor.');
});

app.listen(3000, () => console.log('API escuchando en http://localhost:3000'));
```

3. Arranca el servidor con `node server.js`. Salida esperada: `API escuchando en http://localhost:3000`.

### 3.3. Probar validación, errores e idempotencia

Con el servidor en marcha, en otra terminal:

1. Crear un pedido con clave de idempotencia:

```bash
curl -i -X POST http://localhost:3000/pedidos \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: 6f1c2a10-0b7e-4c1e-9d2a-000000000001" \
  -d '{"cliente":"Ana Ruiz","lineas":[{"sku":"P01","cantidad":1}]}'
```

Salida de la ejecución:

```text
HTTP/1.1 201 Created
Location: /pedidos/<uuid>
Content-Type: application/json; charset=utf-8
...
{"id":"<uuid>","cliente":"Ana Ruiz","lineas":[{"sku":"P01","cantidad":1}],"estado":"pendiente"}
```

2. Repite el mismo comando. Esperado: `201`, el mismo `id` y `Idempotent-Replayed: true`. No se crea un segundo pedido ni se emite un segundo evento.
3. Misma clave con `"cantidad":2`. Esperado: `422` con `"title":"Clave reutilizada"`.
4. `"cantidad":0` sin clave. Esperado: `422` con `"errores":["lineas[0].cantidad: entero mayor que 0."]`.
5. Sin `Content-Type` JSON (`-d 'cliente=Ana'`): Express no parsea el cuerpo y `req.body` queda `undefined`. Esperado: `422` con `"El cuerpo debe ser un objeto JSON."`.
6. JSON roto (`-d '{"cliente":'` con `Content-Type: application/json`). Esperado: `400` con `"title":"JSON mal formado"`.
7. `curl -i http://localhost:3000/pedidos/no-existe`. Esperado: `404` con `application/problem+json`.
8. `curl "http://localhost:3000/pedidos?estado=pendiente&limite=1"`. Esperado: `{"datos":[...],"pagina":1,"limite":1,"total":1}` si hay un solo pedido pendiente.

### 3.4. Validar la descripción OpenAPI

1. Guarda en `openapi.yaml` el documento de la sección 2.7.
2. Valídalo con un linter (Redocly CLI 2.84.0 en la ejecución):

```bash
npx @redocly/cli@latest lint openapi.yaml
```

3. Salida de la ejecución: `Woohoo! Your API description is valid.` y un aviso, `no-server-example.com`, si dejas una URL con `localhost` o `example.com` en `servers`; con `https://api.ejemplo.test` no hay ningún aviso. Con el fragmento sin las líneas de `license`, `servers`, `security` y `operationId`, el mismo comando da `Validation failed with 2 errors and 2 warnings`.
4. Quita `required: [cliente, lineas]` de `NuevoPedido` y vuelve a lintar. El linter no dice nada: sigue dando el fragmento por válido, porque es un esquema correcto aunque ahora admita pedidos sin cliente. Un linter solo valida lo que le pides; que `cliente` sea obligatorio lo comprueba la validación del servidor (procedimiento 3.3) o una prueba de contrato. Devuelve el `required` tras la prueba.

### 3.5. Generar el par PKCE y comprobarlo

1. Crea `pkce.mjs`:

```js
// pkce.mjs: par verifier/challenge de PKCE (RFC 7636) con el método S256.
import { randomBytes, createHash } from 'node:crypto';

// 32 bytes en base64url dan 43 caracteres: el mínimo permitido.
const verifier = randomBytes(32).toString('base64url');
const challenge = createHash('sha256').update(verifier).digest('base64url');
const state = randomBytes(16).toString('base64url'); // contra CSRF
const nonce = randomBytes(16).toString('base64url'); // contra repetición en el id_token

// Petición de autorización: el navegador va a esta URL. El verifier no aparece en ella.
const url = new URL('https://auth.ejemplo.test/authorize');
url.search = new URLSearchParams({
  response_type: 'code',
  client_id: 'app-pruebas',
  redirect_uri: 'http://localhost:4000/callback',
  scope: 'openid pedidos:leer',
  state,
  nonce,
  code_challenge: challenge,
  code_challenge_method: 'S256',
}).toString();

// Lo que haría el servidor: el SHA-256 del verifier debe dar el challenge.
const recalculado = createHash('sha256').update(verifier).digest('base64url');

console.log('verifier (secreto del cliente):', verifier);
console.log('longitud del verifier:', verifier.length);
console.log('URL de autorización:', url.toString());
console.log('coincide:', recalculado === challenge);
```

2. Ejecuta `node pkce.mjs`.
3. Salida de la ejecución. Los valores aleatorios cambian; la longitud y la última línea no:

```text
verifier (secreto del cliente): <43 caracteres aleatorios>
longitud del verifier: 43
URL de autorización: https://auth.ejemplo.test/authorize?response_type=code&client_id=app-pruebas&...
coincide: true
```

4. Canje del código. El dominio `auth.ejemplo.test` es de ejemplo y no existe a propósito. Para canjear de verdad, sustitúyelo por el servidor de pruebas de tu proveedor o por un servidor simulado que levantes. El canje es un `fetch` a `/token` con el cuerpo `application/x-www-form-urlencoded`: `grant_type=authorization_code`, `code`, `redirect_uri`, `client_id` y `code_verifier: verifier`.
5. Salida con el dominio de ejemplo: `TypeError: fetch failed` con causa `ENOTFOUND`. Con un proveedor real, `200` y los tokens de la sección 2.14. Con un verifier distinto, `400` con `{"error":"invalid_grant"}`.

### 3.6. Webhook con firma, verificación y reintentos

1. Crea `receptor.mjs`:

```js
// receptor.mjs: recibe webhooks firmados. Verifica la firma antes de confiar en nada.
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';

const SECRETO = process.env.WEBHOOK_SECRET;
if (!SECRETO) throw new Error('Falta la variable WEBHOOK_SECRET');

const eventosVistos = new Set(); // en producción, una tabla con clave primaria (sección 2.6)

const app = express();
// La firma se calcula sobre los bytes exactos: no se parsea el JSON antes de verificar.
app.post('/webhooks/pedidos', express.raw({ type: '*/*' }), (req, res) => {
  const cuerpo = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  const recibida = Buffer.from(req.get('X-Signature') ?? '');
  const esperada = Buffer.from(
    'sha256=' + createHmac('sha256', SECRETO).update(cuerpo).digest('hex')
  );
  // timingSafeEqual exige la misma longitud: se comprueba antes.
  if (recibida.length !== esperada.length || !timingSafeEqual(recibida, esperada)) {
    return res.status(401).end();
  }

  // Una firma válida no garantiza un cuerpo útil: sin JSON o sin id no se puede procesar ni deduplicar.
  let evento;
  try {
    evento = JSON.parse(cuerpo.toString('utf8'));
  } catch {
    return res.status(400).end();
  }
  if (typeof evento?.id !== 'string') return res.status(400).end();
  if (eventosVistos.has(evento.id)) return res.status(200).end(); // duplicado: no se procesa otra vez
  eventosVistos.add(evento.id);

  console.log('evento aceptado:', evento.id, evento.tipo);
  return res.status(200).end(); // responde rápido; el trabajo pesado va a una cola
});

app.listen(4000, () => console.log('receptor en http://localhost:4000'));
```

2. Crea `emisor.mjs`:

```js
// emisor.mjs: envía un evento firmado y reintenta solo los fallos transitorios.
import { createHmac, randomUUID } from 'node:crypto';

const SECRETO = process.env.WEBHOOK_SECRET;
const destino = 'http://localhost:4000/webhooks/pedidos';

const evento = { id: randomUUID(), tipo: 'pedido.pagado', datos: { pedido: 'P-1' } };
const cuerpo = JSON.stringify(evento); // estos bytes son los que se firman y se envían
const firma = 'sha256=' + createHmac('sha256', SECRETO).update(cuerpo).digest('hex');

async function enviar(intentos = 5, base = 500, tope = 30000) {
  for (let n = 0; n < intentos; n++) {
    try {
      const r = await fetch(destino, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Signature': firma },
        body: cuerpo,
        signal: AbortSignal.timeout(5000), // 5 segundos por intento, nunca sin límite
      });
      if (r.ok) return console.log(`entregado en el intento ${n + 1}`);
      // Un 4xx de datos no se reintenta; 408, 429 y 5xx sí.
      if (r.status < 500 && r.status !== 408 && r.status !== 429) {
        return console.log(`rechazado con ${r.status}, no se reintenta`);
      }
      console.log(`intento ${n + 1}: respuesta ${r.status}`);
    } catch (err) {
      console.log(`intento ${n + 1}: ${err.name}`); // red caída o timeout
    }
    if (n === intentos - 1) break;
    const espera = Math.random() * Math.min(tope, base * 2 ** n); // jitter completo
    await new Promise((resolver) => setTimeout(resolver, espera));
  }
  console.log('agotados los intentos: el evento pasa a una cola de mensajes no entregados');
}

await enviar();
```

3. Arranca el receptor en una terminal y el emisor en otra, con el secreto de prueba:

```bash
export WEBHOOK_SECRET=secreto-de-prueba-no-usar-en-produccion
node receptor.mjs    # terminal 1
node emisor.mjs      # terminal 2
```

Salida esperada: terminal 1, `receptor en http://localhost:4000` y luego `evento aceptado: <uuid> pedido.pagado`; terminal 2, `entregado en el intento 1`.

4. Firma a mano con `openssl` y `curl`. Firma válida:

```bash
BODY='{"id":"evt-manual-1","tipo":"pedido.pagado","datos":{"pedido":"P-2"}}'
FIRMA=$(printf '%s' "$BODY" | openssl dgst -sha256 -hmac "$WEBHOOK_SECRET" | awk '{print $NF}')
curl -i -X POST http://localhost:4000/webhooks/pedidos \
  -H "Content-Type: application/json" -H "X-Signature: sha256=$FIRMA" --data-binary "$BODY"
```

Salida esperada: `HTTP/1.1 200 OK` y en la terminal 1, `evento aceptado: evt-manual-1 pedido.pagado`.

5. Cambia `P-2` por `P-3` sin recalcular `FIRMA` y repite el `curl`. Esperado: `401 Unauthorized` y ninguna línea nueva en la terminal 1.
6. Repite el paso 4 sin cambios. Esperado: `200 OK` y ninguna línea nueva, porque el `id` ya estaba en `eventosVistos`.
7. Detén el receptor (Ctrl+C) y ejecuta `node emisor.mjs`. Salida esperada en la terminal 2, con tiempos variables:

```text
intento 1: TypeError
intento 2: TypeError
intento 3: TypeError
intento 4: TypeError
intento 5: TypeError
agotados los intentos: el evento pasa a una cola de mensajes no entregados
```

Son cinco intentos porque `enviar` tiene `intentos = 5` por defecto. El tipo de error es `TypeError` (`fetch failed`) con la conexión rechazada como causa, no un `Error` genérico.

### 3.7. Ver eventos en tiempo real con SSE

1. Con la API del procedimiento 3.2 en marcha, abre el flujo. `-N` desactiva el búfer de `curl`:

```bash
curl -N http://localhost:3000/eventos
```

2. En otra terminal, crea un pedido con el comando del paso 1 del procedimiento 3.3, con una clave de idempotencia nueva.
3. Salida esperada en la primera terminal:

```text
event: pedido.creado
data: {"id":"<uuid>","cliente":"Ana Ruiz","lineas":[{"sku":"P01","cantidad":1}],"estado":"pendiente"}

```

4. Cierra `curl` con Ctrl+C. El servidor quita la conexión en el evento `close`; si no lo hiciera, acumularía conexiones muertas.

---

## 4. Decisiones técnicas

### 4.1. Recurso, mensaje o consulta

- **Problema.** Un equipo debe exponer una operación de negocio. ¿REST, RPC, GraphQL o un mensaje en cola?
- **Opciones.** Recurso REST; RPC (JSON-RPC o gRPC); consulta GraphQL; mensaje o evento.
- **Criterio.** Si la operación crea o cambia un objeto que se consulta después, recurso. Si es una acción interna, sin objeto duradero, con tipos fuertes, RPC. Si muchos clientes piden formas distintas de los mismos datos, GraphQL. Si el resultado no hace falta en la misma petición y puede repetirse, mensaje.
- **Coste de equivocarse.** Un recurso forzado sobre una operación da rutas incomprensibles. RPC público pierde caché y consumo con `curl`. GraphQL sin límites deja que una consulta anidada tumbe el servidor. Un mensaje donde hacía falta respuesta deja la interfaz en «procesando» para siempre.

### 4.2. Respuesta síncrona o asíncrona

- **Problema.** La operación depende de un tercero lento o poco fiable. ¿Espera el usuario?
- **Opciones.** Llamada síncrona con timeout; `202 Accepted` con estado consultable; cola con webhook al terminar.
- **Criterio.** Síncrona si el resultado es imprescindible para responder y el proveedor responde en décimas de segundo. `202` más estado si tarda segundos o puede fallar. Webhook si el tercero conoce el resultado final.
- **Coste de equivocarse.** Síncrona sobre un proveedor lento agota el presupuesto de la página. Asíncrona sin estado consultable deja al usuario sin saber si el pago pasó.

### 4.3. Tiempo real: SSE, WebSocket o polling

- **Problema.** La interfaz debe reflejar cambios del servidor sin recargar.
- **Opciones.** Polling; SSE; WebSocket.
- **Criterio.** Cambios raros y esperas tolerables: polling. Avisos del servidor, sobre HTTP y con reconexión: SSE. Comunicación bidireccional de baja latencia: WebSocket.
- **Coste de equivocarse.** Polling rápido sobre muchos clientes multiplica las peticiones vacías. WebSocket para avisos añade estado y balanceo complejo. SSE para un chat obliga a un canal de subida aparte.

### 4.4. Versionar o evolucionar sin versión

- **Problema.** Hay que cambiar un contrato con clientes que no controlas.
- **Opciones.** Versión en la ruta; versión en la cabecera; evolución sin versión con campos marcados como obsoletos.
- **Criterio.** Cambio aditivo: evolución sin versión. Cambio incompatible inevitable: versión en la ruta, con fecha de retirada comunicada. La cabecera solo si ya existe el proceso que la gestiona.
- **Coste de equivocarse.** Versionar por costumbre mantiene dos APIs durante años. No versionar un cambio roto rompe clientes sin aviso, y con apps móviles el aviso no llega, porque la versión antigua sigue instalada.

---

## 5. Errores frecuentes y diagnóstico

| Síntoma | Causa probable | Comprobación | Arreglo |
| --- | --- | --- | --- |
| Pedido duplicado tras un timeout | `POST` reintentado sin `Idempotency-Key` | Contar los pedidos del cliente tras el reintento | Exigir la clave y guardarla con clave primaria (sección 2.6) |
| `200` con `"error"` en el cuerpo | Convención que oculta el fallo al código HTTP | `curl -i` y mirar solo la línea de estado | Código real y `application/problem+json` |
| Webhook responde `401` con el secreto correcto | Se verifica el JSON reserializado, no los bytes recibidos | Imprimir `req.body` en hexadecimal y compararlo con el original | `express.raw` en esa ruta y verificar antes de `JSON.parse` |
| `invalid_grant` al canjear el código | El verifier cambió entre petición y canje, o el código ya se usó | Guardar el verifier en la sesión y comprobar su longitud (43 a 128) | Generar el par una vez por intento; código de un solo uso |
| `redirect_uri_mismatch` | La URI registrada no es idéntica byte a byte a la enviada | Comparar carácter a carácter la URI del registro y la petición | Registrar la URI exacta; nunca comparar por prefijo |
| Token válido rechazado como caducado | Reloj del servidor desfasado | `date` y comparar con el `exp` del token decodificado | Sincronizar el reloj por NTP (protocolo de tiempo de red) y tolerar unos 60 segundos |
| Cualquier cliente lee pedidos ajenos | Solo se comprueba el rol, no la propiedad | Pedir el `id` de un pedido ajeno con un token válido | Filtrar la consulta por el titular y devolver 404 |
| `req.body` es `undefined` | Falta `Content-Type: application/json` o no hay parser | `console.log(req.headers['content-type'])` | Enviar la cabecera y validar el tipo antes de leer el cuerpo |
| Picos de peticiones tras la caída de un proveedor | Reintentos sin jitter ni tope | Agrupar las peticiones del registro por segundo | Retroceso con jitter y cortacircuitos |
| El WebSocket se cae al atravesar nginx | El proxy no reenvía `Upgrade` y `Connection` | `curl -i` con esas cabeceras y ver si llega el `101` | Configurar esas cabeceras en el proxy (bloque de implantación) |

---

## 6. Perspectiva profesional

**Coste.** Un contrato bien escrito cuesta horas al principio y ahorra semanas con más de un equipo. Lo caro son los clientes que se rompen sin que nadie lo decidiera. Una cola añade un componente que vigilar; un webhook, un endpoint público que proteger.

**Riesgo.** Los fallos más caros no devuelven error: un cobro duplicado, un pedido pagado sin cobro, un `200` que oculta un fallo. Por eso la idempotencia, la confirmación por webhook y la validación contra el contrato son controles de riesgo, no detalles de implementación.

**Mantenimiento.** Cada versión incompatible es deuda que alguien paga durante años. OpenAPI validado en el CI mantiene el contrato vivo; sin eso, el equipo nuevo aprende la API leyendo el código de producción.

**Seguridad.** Autenticar no basta: hay que comprobar la propiedad de cada recurso, validar `iss`, `aud` y el algoritmo de cada token, guardar los secretos fuera del repositorio y rotarlos. El canal va por TLS, y los registros no deben contener tokens ni datos personales.

**Cumplimiento.** Tokens, pedidos y datos de cliente son datos personales. Los proveedores que los tratan (pasarelas, correo, mapas) requieren contrato de encargado del tratamiento (RGPD, artículo 28). Conviene revisar en cada integración qué datos salen del sistema y hacia dónde.

---

## 7. Para profundizar

- IETF, RFC 9110, HTTP Semantics (2022): [rfc-editor.org/rfc/rfc9110](https://www.rfc-editor.org/rfc/rfc9110).
- IETF, RFC 9457, Problem Details for HTTP APIs (2023): [rfc-editor.org/rfc/rfc9457](https://www.rfc-editor.org/rfc/rfc9457).
- IETF, RFC 6749, OAuth 2.0 (2012), y RFC 7636, PKCE (2015): [rfc-editor.org/rfc/rfc6749](https://www.rfc-editor.org/rfc/rfc6749).
- OpenID Foundation, OpenID Connect Core 1.0 (2014): [openid.net/specs/openid-connect-core-1_0.html](https://openid.net/specs/openid-connect-core-1_0.html).
- OpenAPI Initiative, OpenAPI Specification 3.1 (2021): [spec.openapis.org/oas/v3.1.0](https://spec.openapis.org/oas/v3.1.0).
- WHATWG (grupo que mantiene el estándar vivo de HTML), HTML Living Standard, eventos enviados por el servidor (actualización continua): [html.spec.whatwg.org](https://html.spec.whatwg.org/multipage/server-sent-events.html).

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
