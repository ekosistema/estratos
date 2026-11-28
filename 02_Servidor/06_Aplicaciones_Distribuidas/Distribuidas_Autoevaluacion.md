---
title: "Aplicaciones distribuidas · Autoevaluación"
description: "Cuarenta preguntas de cuatro opciones sobre REST y HTTP, contratos y versionado, tokens y OAuth, integración asíncrona, tiempo real y pruebas, con claves que explican cada respuesta."
section: servidor
unit: distribuidas
unit_n: 6
kind: autoevaluacion
order: 60
revision: 2026-11
estado: borrador
tags:
  - api
  - http
  - rest
  - autoevaluacion
---

# Aplicaciones distribuidas · Autoevaluación

Cuarenta preguntas de cuatro opciones, con una sola respuesta correcta, agrupadas por tema. Contéstalas sin mirar las claves, apunta los aciertos y lee después la explicación de todas, también de las acertadas, porque a veces se acierta por intuición y la explicación lo confirma o lo corrige.

Las trazas y fragmentos son los esperados. Este fichero no se ha ejecutado contra un servidor real en esta redacción.

## REST y HTTP

**1.** Una API (interfaz de programación de aplicaciones) expone una única ruta `/api` y todas las operaciones van en `POST` con un campo `accion`. ¿Qué se pierde frente a un diseño por recursos?

- a) Nada: es el mismo diseño con otra notación.
- b) La posibilidad de validar los datos de entrada en el servidor.
- c) Que la caché y los intermediarios no pueden distinguir qué recurso se lee, porque todo llega como `POST` a la misma ruta.
- d) El protocolo HTTP (protocolo de transferencia de hipertexto), que deja de usarse.

**2.** Observa la traza de un cliente contra la misma API:

```text
PUT  /usuarios/7   -> 200 OK        cuerpo: {"nombre": "Ana"}
PUT  /usuarios/7   -> 200 OK        cuerpo: {"nombre": "Ana"}
POST /usuarios     -> 201 Created   Location: /usuarios/8
```

¿Qué propiedad muestra la traza?

- a) `PUT` es idempotente: repetirlo deja el mismo estado, y cada `POST` crea un recurso nuevo.
- b) `PUT` es seguro: no modifica el servidor.
- c) `POST` es idempotente, porque devuelve 201 la primera vez.
- d) Un `PUT` solo puede devolver 204 y nunca 200.

**3.** ¿Qué código indica que el servicio no puede atender la petición ahora, que el error no viene del cliente y que conviene reintentar más tarde?

- a) 400 Bad Request.
- b) 403 Forbidden.
- c) 404 Not Found.
- d) 503 Service Unavailable, con la cabecera `Retry-After`.

**4.** ¿Qué afirmación sobre la paginación con cursor frente a la paginación por página (`?page=3`) es correcta?

- a) El cursor devuelve siempre el total exacto de filas, y la paginación por página no.
- b) Con cursor, si se insertan filas mientras se pagina, no se repiten ni se saltan elementos; con `page=3` sí puede ocurrir.
- c) La paginación por página es más rápida con millones de filas en cualquier base de datos.
- d) El cursor obliga a enviar un cuerpo en la petición `GET`.

**5.** Un endpoint responde así:

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"ok": false, "mensaje": "stock insuficiente"}
```

¿Cuál es el problema principal?

- a) Ninguno: el JSON (notación de objetos de JavaScript) es válido y el mensaje es claro.
- b) El estado HTTP indica éxito, así que los intermediarios y los clientes genéricos tratan la respuesta como correcta. El error debe expresarse en el código de estado y, si hace falta detalle, en un cuerpo de tipo problem details.
- c) Falta un campo obligatorio llamado `error`.
- d) Los valores booleanos no son válidos en JSON.

**6.** Un cliente que ya tiene una copia envía esta petición:

```http
GET /pedidos/9 HTTP/1.1
Host: api.ejemplo.test
If-None-Match: "v3"

HTTP/1.1 304 Not Modified
ETag: "v3"
```

¿Qué ha ocurrido?

- a) La copia del cliente sigue siendo válida; el servidor confirma que no ha cambiado y no envía cuerpo.
- b) El servidor ha borrado el pedido 9.
- c) El pedido es nuevo y se creó con la versión `v3`.
- d) La petición ha fallado y hay que repetirla sin cabeceras.

**7.** Un diseño de API tiene las rutas `/crearPedido`, `/cancelarPedido` y `/obtenerPedido`. ¿Qué recomienda la guía?

- a) Está bien: los verbos en la URL (localizador uniforme de recursos) son el estilo REST (transferencia de estado representacional) clásico.
- b) Añadir el método al nombre, como en `/pedidos/42/getPOST`.
- c) Da igual, porque todas las rutas acaban en `GET`.
- d) Nombrar el recurso en la ruta (`/pedidos`) y dejar la acción al método (`POST /pedidos`, `GET /pedidos/42`), expresando el cambio de estado sobre el recurso.

## Contratos y versionado

**8.** ¿Qué ventaja tiene describir una API con OpenAPI 3.1 antes de implementarla?

- a) Sustituye a las pruebas, que ya no hacen falta.
- b) Hace innecesario validar en el servidor.
- c) Permite validar peticiones y respuestas contra un documento compartido y generar documentación y clientes a partir de él.
- d) Obliga a usar Express como marco de trabajo.

**9.** Un campo `precio` pasa de ser un número a ser un objeto `{"importe": 12.5, "moneda": "EUR"}`. ¿Es un cambio compatible?

- a) No: rompe a los clientes que leen `precio` como número. Hay que versionar, o añadir un campo nuevo y retirar el antiguo con aviso.
- b) Sí, porque JSON es un formato flexible.
- c) Sí, porque el código 200 no cambia.
- d) Sí, si se documenta en el registro de cambios.

**10.** ¿Cuál es el coste principal de versionar por ruta (`/v1/`, `/v2/`)?

- a) Impide usar HTTPS (HTTP sobre TLS, seguridad de la capa de transporte).
- b) Obliga a usar `PUT` para todas las operaciones.
- c) Hace imposible la caché, porque las URL cambian.
- d) Duplica las rutas que mantener y puede fragmentar a los clientes, aunque un cambio aditivo y compatible no requiera nueva versión.

**11.** Te entregan un servicio SOAP (protocolo simple de acceso a objetos) con su WSDL (lenguaje de descripción de servicios web). ¿Cómo lo lees?

- a) Lo ignoras y deduces el contrato a partir de las peticiones que ves en el tráfico.
- b) Lo lees como contrato: los tipos van en `types`, los mensajes y las operaciones en `portType`, y el enlace (`binding`) con la dirección del servicio.
- c) Lo conviertes a GraphQL automáticamente y no lo revisas.
- d) Lo buscas en UDDI (descripción, descubrimiento e integración universales), que es donde se describe cada mensaje.

**12.** Lee este fragmento de contrato:

```yaml
paths:
  /pedidos/{id}:
    get:
      responses:
        "200":
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Pedido"
```

¿Qué falta?

- a) El tipo `Pedido`, porque la referencia no existe en el documento; se define en `components`, fuera de este fragmento.
- b) El método, porque no aparece `get`.
- c) Las respuestas de error: solo se describe la 200, y el contrato no dice qué pasa si el pedido no existe.
- d) Nada: el contrato está completo.

**13.** ¿Cuándo tiene sentido elegir GraphQL frente a REST?

- a) Un cliente móvil necesita cargar un pedido con su cliente y sus líneas en una sola petición, y el equipo acepta controlar la complejidad de las consultas.
- b) Una API de subida de ficheros grandes, porque GraphQL es la forma eficiente de transferir binarios.
- c) Un aviso de pago confirmado a otro sistema, porque GraphQL notifica eventos.
- d) Una caché pública de imágenes, porque GraphQL se cachea igual que un `GET`.

## Seguridad y tokens

**14.** ¿Qué demuestra el token de acceso de OAuth 2.0 ante el recurso que lo recibe?

- a) La identidad del usuario, comprobada con su contraseña.
- b) Que el portador tiene permiso para una acción concreta sobre un recurso, durante un tiempo limitado.
- c) Que la conexión está cifrada con TLS.
- d) Que el usuario ha cerrado sesión en el proveedor.

**15.** En el flujo de código con PKCE (clave de prueba para el intercambio de código), el cliente envía en la autorización un `code_challenge` calculado como SHA-256 de un `code_verifier` secreto. ¿Para qué?

- a) Para saltarse el consentimiento del usuario.
- b) Para cifrar el código de autorización.
- c) Para que el proveedor guarde la contraseña del usuario.
- d) Para que el cliente que intercambia el código en el token endpoint sea el mismo que inició la petición. Un atacante que intercepte el código no conoce el verificador.

**16.** Un JWT (token web de JSON) firmado con HS256 lleva en su cuerpo `"rol": "admin"`. ¿Qué garantiza la firma?

- a) Que el contenido es secreto, porque el cuerpo está cifrado.
- b) Que el token no caduca.
- c) Que quien lo emitió conoce la clave y que el contenido no se modificó después de firmarlo. El cuerpo sigue siendo legible por cualquiera.
- d) Que el servidor no necesita validar el token al recibirlo.

**17.** Un cliente envía una petición y recibe esta respuesta:

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer error="invalid_token", error_description="token expired"
```

¿Qué debe hacer el cliente?

- a) Renovar el token con el refresh token, si lo tiene, y repetir la petición. Si no lo tiene, pedir al usuario que vuelva a iniciar sesión.
- b) Reenviar la misma petición sin cambios, que funcionará.
- c) Cambiar la petición para que devuelva 403 y reintentarla.
- d) Guardar la contraseña del usuario para reautenticarse en silencio.

**18.** Un usuario con el rol `cliente` consulta `/admin/usuarios` y el servidor responde 403. ¿Qué significa?

- a) Que el token ha caducado.
- b) Que el usuario no existe en el sistema.
- c) Que la base de datos está caída.
- d) Que el usuario está autenticado, pero su rol no le permite la acción. La decisión de autorización la toma el servidor.

**19.** ¿Dónde debe guardarse el secreto de un cliente OAuth confidencial, como un servicio del servidor?

- a) En el código de la aplicación web, para que cualquier navegador lo use.
- b) En una variable de entorno o en un gestor de secretos del servidor, fuera del repositorio.
- c) En el repositorio, en un fichero `config.example.json` con el valor real.
- d) En la URL de redirección registrada.

**20.** Un proveedor envía un webhook con la cabecera `X-Signature: sha256=...`. ¿Qué debe hacer el receptor?

- a) Confiar en el cuerpo si la IP (protocolo de Internet) de origen pertenece al proveedor.
- b) Parsear el JSON, reconstruir el objeto y calcular la firma sobre ese objeto.
- c) Calcular HMAC (código de autenticación de mensajes basado en hash)-SHA256 del cuerpo bruto con el secreto compartido y comparar el resultado en tiempo constante.
- d) Comprobar que la cabecera existe y no está vacía.

**21.** ¿Qué debe usar un servidor para guardar contraseñas?

- a) Cifrado reversible con AES (estándar de cifrado avanzado) y la clave guardada junto al código.
- b) Una función de derivación lenta, con sal única por usuario (bcrypt, scrypt o Argon2). Así, si se filtra la base, cada intento de adivinar una contraseña es caro.
- c) Codificación Base64, para que no se lean a simple vista.
- d) SHA-256 sin sal, porque es rápido y por eso seguro.

## Asincronía e integración

**22.** Una pasarela de pago tarda unos 40 segundos en responder. ¿Qué diseño es adecuado?

- a) Aceptar la operación, responder 202 con un recurso de estado y recibir el resultado por webhook o consultándolo después.
- b) Subir el timeout del cliente a infinito y reintentar el `POST` sin clave de idempotencia.
- c) Convertir el pago en un `GET`, que tarda menos.
- d) Ocultar el estado al usuario y no avisarle del resultado.

**23.** ¿Qué estrategia de reintento es la recomendada ante fallos temporales?

- a) Reintentar de inmediato, cada 10 milisegundos, hasta que funcione.
- b) Reintentar cada segundo, sin límite.
- c) Lanzar cien reintentos en paralelo, sin esperar.
- d) Retroceso exponencial con variación aleatoria (jitter) y un máximo de intentos.

**24.** Observa la traza de un receptor de webhooks:

```text
evt_881 recibido   -> procesado, guardado
evt_881 recibido   -> ?   (reintento del proveedor, mismo identificador)
```

¿Qué debe hacer el receptor en el segundo envío?

- a) Procesarlo de nuevo, porque es un evento nuevo.
- b) Responder 500, para que el proveedor deje de enviarlo.
- c) Reconocer `evt_881` por su identificador, responder 2xx y no repetir el efecto.
- d) Borrar el registro anterior, para que el proceso empiece limpio.

**25.** ¿Cuándo se abre un cortacircuitos (circuit breaker)?

- a) Cada vez que una petición falla una sola vez.
- b) Tras superar un umbral de fallos en una ventana de tiempo, para dejar de llamar a un servicio caído. Después se prueba de nuevo, pasado un periodo.
- c) Cuando el servicio responde más rápido de lo esperado.
- d) Solo al apagar la aplicación.

**26.** Una saga reserva stock y, después, el pago falla. ¿Qué se hace?

- a) Se ejecuta una acción compensatoria: se libera el stock reservado, porque no hay una transacción única que abarque los dos servicios.
- b) Se hace un rollback SQL (lenguaje de consulta estructurado) sobre la base de datos del otro servicio.
- c) Se deja el stock reservado hasta que alguien lo revise a mano.
- d) Se borra el pedido sin registrar nada.

**27.** ¿Qué diferencia una cola de mensajes de una llamada HTTP directa?

- a) La cola siempre es más rápida.
- b) La cola obliga a responder dentro de la misma petición.
- c) La cola desacopla productor y consumidor: el mensaje se guarda y el consumidor lo procesa cuando puede, con reintentos.
- d) La cola sustituye a la base de datos como almacén principal.

**28.** Un cliente envía `POST /pagos` con la cabecera `Idempotency-Key: k-77`, pero la red se corta antes de recibir la respuesta. ¿Qué debe hacer cada parte?

- a) El cliente cambia la clave a `k-78` para asegurarse de que es una petición nueva.
- b) El cliente no reintenta nunca, para no duplicar el pago.
- c) El servidor crea otro pago, porque es otra petición que llega.
- d) El cliente reenvía con la misma clave. Si el servidor ya procesó `k-77`, devuelve el resultado guardado sin cobrar de nuevo.

**29.** La aplicación envía correos transaccionales con un proveedor externo. ¿Dónde debe estar la clave de la API?

- a) En una variable de entorno o en un gestor de secretos del servidor. El correo se envía desde el servidor, no desde el navegador.
- b) En el JavaScript del cliente, por comodidad de acceso.
- c) En el repositorio público, en el fichero de configuración.
- d) En la contraseña de correo del usuario, que ya la tiene.

## Tiempo real

**30.** Un panel debe recibir cambios del servidor en tiempo real. Solo viaja información del servidor al navegador. ¿Qué elige el equipo?

- a) Consultar la base de datos desde el navegador cada pocos segundos.
- b) Server-Sent Events, porque es un flujo unidireccional del servidor al cliente sobre HTTP.
- c) WebSocket, porque es el único mecanismo válido para tiempo real.
- d) Un canal RSS que se relee a mano.

**31.** Observa el inicio de una conexión WebSocket:

```http
GET /chat HTTP/1.1
Host: notificaciones.ejemplo.test
Upgrade: websocket
Connection: Upgrade

HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
```

¿Qué significa el 101?

- a) Un error de versión de HTTP.
- b) Que el servidor ha cerrado la conexión.
- c) Una redirección permanente a otra dirección.
- d) Que la conexión cambia de protocolo a WebSocket sin abrir otra conexión TCP (protocolo de control de transmisión).

**32.** En un canal de notificaciones, el móvil pierde mensajes cada vez que cambia de red. ¿Qué diseño lo resuelve?

- a) Enviar cada notificación dos veces, por si se pierde una.
- b) Ignorar los mensajes perdidos, porque las notificaciones no son importantes.
- c) Numerar los eventos y permitir que el cliente, al reconectar, pida los que faltan desde el último identificador recibido.
- d) Aumentar el número de hilos del servidor.

**33.** ¿Cuándo es WebSocket una mala elección?

- a) Para mostrar el historial de pedidos que el usuario consulta una vez al abrir la pantalla, porque basta una petición REST.
- b) Para un chat con mensajes en las dos direcciones.
- c) Para un marcador de partido en directo, que es un flujo continuo.
- d) Para la edición colaborativa de un documento, que es bidireccional.

**34.** Un canal de notificaciones necesita que solo se conecten usuarios autenticados. ¿Dónde se valida?

- a) En la URL del canal, con el token en el query string.
- b) No hace falta: al ser WebSocket, el canal ya es seguro.
- c) En el handshake: el servidor valida el token antes de aceptar la conexión con 101, y comprueba los permisos del canal.
- d) En cada mensaje, solo si el cliente lo pide.

## Pruebas

**35.** ¿Qué prueba verifica que el proveedor cumple lo que el consumidor espera de él?

- a) Una prueba de carga, que mide cuántas peticiones aguanta.
- b) Una prueba de contrato, consumer-driven o derivada de OpenAPI, que comprueba que las respuestas tienen los campos y los tipos que el consumidor usa.
- c) Una prueba visual de la interfaz de usuario.
- d) Una prueba de regresión en el navegador.

**36.** Una prueba del pedido falla con esta salida:

```text
FAIL crea pedido
  esperado: 201 Created
  recibido: 200 OK
```

¿Qué decisión es la correcta?

- a) Cambiar la prueba para que espere 200 y que pase.
- b) Ignorar el fallo, porque 200 y 201 son equivalentes.
- c) Borrar la prueba, porque ya no aporta nada.
- d) Decidir cuál es el contrato. Si debe ser 201, se corrige el servidor; si no, se corrige el contrato.

**37.** ¿Cuándo tiene sentido un mock del proveedor de pagos?

- a) Nunca: los mocks siempre ocultan fallos.
- b) En las pruebas unitarias y de la aplicación, para no depender de la red. Además, una prueba de integración aparte contra el entorno de pruebas del proveedor.
- c) Siempre en producción, para no depender del proveedor.
- d) Solo cuando el proveedor no tiene API.

**38.** Una prueba envía dos veces el mismo `POST` con la misma clave de idempotencia y espera un único pedido. ¿Qué comprueba realmente?

- a) Que el servidor no duplica el efecto: el segundo envío devuelve el resultado del primero.
- b) Que el `POST` responde 200 las dos veces.
- c) Que la tabla de pedidos está vacía antes de empezar.
- d) Nada útil: es una prueba de carga disfrazada.

**39.** ¿Cómo pruebas en CI (integración continua) un endpoint de webhook sin el proveedor real?

- a) Desactivando la verificación de firma durante la prueba.
- b) Enviando las peticiones de prueba al entorno de producción del proveedor.
- c) Generando la firma en la prueba con el secreto de pruebas. Se envía un cuerpo firmado, que debe aceptarse, y otro con firma falsa, que debe rechazarse.
- d) Esperando a que llegue un webhook real durante la ejecución.

**40.** Una petición a un servicio externo falla en producción. ¿Cuál es el mínimo para diagnosticarla?

- a) Un registro con la palabra «error», sin más datos.
- b) Solo el código de salida del proceso.
- c) Un contador de peticiones, sin identificador por petición.
- d) Una traza con identificador de correlación que siga la petición entre servicios, con el estado y el tiempo de la llamada externa.

## Claves y explicaciones

**1. c.** La caché y los proxies se apoyan en el método y en la URL, y un `POST` no se cachea como un `GET`. El error de a) es confundir el estilo de la notación con lo que ve un intermediario. El de b) atribuye a la ruta un problema de validación, que vive en el código del servidor.

**2. a.** Repetir el `PUT` no cambia el resultado final; repetir el `POST` crea otro usuario más, con su propio identificador. El error de b) es confundir idempotencia con seguridad, porque `PUT` sí modifica el servidor. El de c) es tomar el código 201 como garantía de idempotencia.

**3. d.** El 503 indica que el servicio no puede atender ahora, y `Retry-After` dice cuándo volver. El error de a) es tratar como fallo temporal un 400, que señala una petición mal formada: reintentarla sin cambios repite el error. El de c) es confundir un recurso inexistente con un fallo temporal.

**4. b.** El cursor marca una posición estable en el conjunto, así que las inserciones no desplazan la página. El error de a) es atribuir al cursor una garantía de total, que depende de la consulta. El de c) es confundir la sintaxis con el rendimiento: el `OFFSET` alto empeora en tablas grandes.

**5. b.** Un 200 dice que todo fue bien, y los intermediarios y clientes genéricos se fían de ese código. El error de a) es confundir un JSON válido con una semántica HTTP correcta. El de c) es inventar un campo obligatorio que no existe.

**6. a.** El 304 confirma que la copia sigue vigente y no trae cuerpo, así que el cliente reutiliza la suya. El error de b) es tomar el 304 por un borrado, que se expresaría de otra forma. El de d) es confundir la caché con un fallo de red.

**7. d.** El recurso va en la ruta y la acción en el método, o en el cambio de estado del recurso. El error de a) es confundir RPC (llamada a procedimiento remoto) con REST. El de b) es meter el método en el nombre, lo que es redundante, y el de c) es creer que REST consiste en usar solo `GET`.

**8. c.** El contrato permite validar y generar documentación y clientes, sin ejecutar el servicio. El error de a) es confundir un contrato con una prueba: describe, pero no verifica el comportamiento. El de b) es creer que documentar sustituye a validar en ejecución, y el de d) confunde un estándar con una implementación concreta.

**9. a.** El cambio rompe a quien lee `precio` como número, aunque JSON admita el objeto. El error de b) es confundir flexibilidad del formato con compatibilidad del contrato. El de d) es creer que un registro de cambios vuelve compatible una ruptura que ya ha llegado a clientes desplegados.

**10. d.** Versionar por ruta multiplica lo que hay que mantener y divide a los clientes. El error de a) es confundir versionado con transporte. El de c) es pensar que la URL versionada impide la caché, cuando cada versión tiene su propia clave de caché.

**11. b.** El WSDL describe tipos, mensajes, operaciones y el enlace con la dirección del servicio, y así se lee. El error de d) es confundir UDDI, que es un directorio de servicios, con el documento que describe el contrato. El de c) es suponer que el contrato se traduce solo y sin revisión.

**12. c.** El fragmento describe solo la 200, y no dice qué pasa si el pedido no existe. El error de a) es dar por inexistente una referencia que se define fuera del fragmento. El de d) es confundir que describa bien lo que funciona con que describa todo.

**13. a.** Un cliente que necesita agregar datos de varios recursos en una petición se beneficia de GraphQL, siempre que el equipo controle la complejidad de las consultas. El error de b) es pensar que GraphQL sirve para binarios, que es lo que resuelve bien HTTP directo. El de d) es ignorar que una consulta por `POST` no se cachea como un `GET`.

**14. b.** El token de acceso autoriza una acción sobre un recurso y caduca, y no identifica al usuario por sí mismo. El error de a) es confundir OAuth con la identificación, que da OIDC, y OAuth no comparte contraseñas. El de c) es confundir el token con el cifrado del transporte.

**15. d.** Quien intercepta el código no conoce el verificador, así que no puede canjearlo. El error de a) es creer que PKCE evita el consentimiento. El de b) es confundir un desafío criptográfico con un cifrado: PKCE no cifra nada.

**16. c.** La firma prueba origen e integridad, y el payload sigue siendo legible. El error de a) es confundir firma con cifrado. El de b) es confundir firma con caducidad, que va en `exp`, y el de d) es creer que una firma exime de validar.

**17. a.** Un 401 con `invalid_token` pide renovar credenciales, y con el refresh token el cliente puede hacerlo sin molestar al usuario. El error de b) es tratar un token caducado como un fallo de red. El de c) es confundir 401 (no autenticado) con 403 (no autorizado), y el de d) es guardar credenciales en claro.

**18. d.** El 403 significa que la identidad es conocida y la acción está denegada por el rol. El error de a) es confundir 401 con 403. El de c) es tomar un fallo de dependencia, que sería un 5xx, por una denegación.

**19. b.** Un cliente confidencial guarda su secreto en el servidor, y el secreto nunca debe viajar al navegador ni al repositorio. El error de a) es tratar un cliente público como si fuera confidencial. El de c) es publicar el secreto, aunque el valor sea de ejemplo.

**20. c.** La firma se calcula sobre los bytes exactos recibidos, y comparar en tiempo constante evita filtrar información. El error de a) es confiar en la IP, que no prueba quién envía. El de b) es recalcular sobre un JSON reserializado, que cambia los bytes y hace fallar la firma legítima. El de d) es confundir presencia de cabecera con validez.

**21. b.** Una función lenta y con sal hace caro el ataque de fuerza bruta si se filtra la base. El error de a) es usar cifrado reversible, que permite recuperar todas las contraseñas con la clave. El de c) es confundir codificar con proteger, y el de d) es tomar la velocidad por una virtud cuando es lo que facilita el ataque.

**22. a.** Un 202 con recurso de estado separa la aceptación del resultado y no bloquea al cliente. El error de b) es ignorar que reintentar un `POST` sin idempotencia puede cobrar dos veces. El de c) es usar `GET` para cambiar un estado, algo que HTTP no permite por semántica.

**23. d.** La espera creciente con variación aleatoria evita saturar un servicio que ya falla, y el límite evita reintentos eternos. El error de a) es reintentar sin espera, lo que satura el servicio caído. El de b) es un reintento fijo y sin límite, y el de c) es paralelismo sin espera, que multiplica la carga.

**24. c.** Un identificador de evento permite reconocer el duplicado y responder 2xx sin repetir el efecto. El error de a) es confundir un reintento con un evento nuevo. El de b) es responder con error, lo que provoca más reintentos, y el de d) es borrar la protección que el identificador da.

**25. b.** El cortacircuitos actúa sobre un patrón de fallos y deja respirar al servicio antes de volver a probar. El error de a) es reaccionar a un fallo aislado como si fuera un patrón. El de c) es confundir rapidez con fallo, y el de d) es confundir un componente de resiliencia con el apagado de la aplicación.

**26. a.** Sin transacción distribuida, la coherencia se restablece con operaciones que deshacen el efecto de cada paso. El error de b) es suponer que se puede hacer un rollback SQL sobre la base de otro servicio. El de d) es borrar el pedido sin rastro, lo que oculta el fallo.

**27. c.** La cola guarda el mensaje y permite procesarlo después, con reintentos, sin que el productor espere. El error de a) es suponer que una cola siempre es más rápida: añade un paso y latencia. El de b) describe una llamada síncrona, no una cola, y el de d) confunde mensajería con almacenamiento principal.

**28. d.** La misma clave permite al servidor reconocer la petición repetida y devolver el resultado guardado. El error de a) es cambiar la clave, con lo que se pierde la protección y se cobra de nuevo. El de b) deja al cliente sin resultado, y el de c) ignora la clave, que es justo lo que el servidor usa para reconocer la repetición.

**29. a.** El secreto del proveedor pertenece al servidor, y el envío se hace desde allí. El error de b) es llevar la clave al navegador, donde cualquiera puede leerla. El de c) es publicar el secreto en el repositorio, y el de d) es confundir credenciales de la aplicación con credenciales de un usuario.

**30. b.** Server-Sent Events cubre el caso de un flujo solo de servidor a cliente, sobre HTTP. El error de a) es hacer polling a la base de datos, que expone la base y no es un flujo de envío. El de c) es suponer que WebSocket es el único válido, cuando es bidireccional y más complejo de lo necesario.

**31. d.** El 101 indica que la misma conexión TCP pasa a hablar otro protocolo. El error de a) es tomar un código informativo por un error de versión, y el de b) es confundir un cambio de protocolo con un cierre. El de c) es confundir el 101 con una redirección 3xx.

**32. c.** Con eventos numerados, el cliente puede pedir lo que se perdió desde el último identificador recibido. El error de a) es duplicar mensajes, que no recupera lo perdido y añade ruido. El de b) es aceptar la pérdida como si no importara, y el de d) es confundir la capacidad del servidor con la pérdida en la red.

**33. a.** Una consulta puntual no necesita un canal permanente, y ahí una petición REST basta. El error de b) es creer que un chat no encaja con WebSocket, que es justo su caso típico. El de c) y el de d) son flujos continuos o bidireccionales, donde WebSocket sí encaja: confundir «tiempo real» con «siempre WebSocket» es el error de fondo.

**34. c.** La autenticación se hace antes de aceptar el canal, y los permisos se comprueban por canal. El error de a) es poner el token en la URL, donde queda en registros e historiales. El de b) es confundir protocolo con seguridad, y el de d) es validar bajo demanda y dejar el canal sin control.

**35. b.** Una prueba de contrato comprueba lo que el consumidor usa de verdad, y así detecta rupturas antes de desplegar. El error de a) es confundir contrato con rendimiento. El de c) es confundir contrato de API con prueba visual, y el de d) es confundir regresión de interfaz con contrato entre servicios.

**36. d.** La prueba es una especificación: si discrepa del servidor, hay que decidir cuál tiene razón. El error de a) es cambiar la prueba para ocultar el desacuerdo. El de b) es tratar como equivalentes dos códigos con significados distintos, y el de c) es quitar la cobertura del caso.

**37. b.** El mock aísla la lógica y la integración real sigue haciendo falta para validar el contrato verdadero. El error de a) es creer que un mock bien usado oculta fallos, cuando lo que oculta es lo que no se prueba en integración. El de c) es confundir pruebas con producción, y el de d) es suponer que el mock solo sirve sin API.

**38. a.** Lo que importa es el efecto, no la respuesta: el segundo envío no debe crear otro pedido. El error de b) es confundir respuesta con efecto, porque dos 200 pueden seguir creando dos pedidos. El de c) prueba algo sin relación con la clave, y el de d) confunde una prueba funcional con una de carga.

**39. c.** La prueba reproduce el mecanismo real con un secreto de pruebas y comprueba ambos lados: aceptar lo válido y rechazar lo falso. El error de a) es quitar la verificación más importante. El de b) es enviar a producción, con riesgo real, y el de d) es depender de un evento que no se puede controlar.

**40. d.** Una traza con identificador de correlación permite reconstruir la petición entre servicios y ver dónde y cuánto tardó la llamada externa. El error de a) es escribir un texto suelto que no dice qué petición falló, cuándo ni cuánto tardó. El de b) es confiar en un código de salida que no describe una llamada concreta, y el de c) es un contador sin identificador, que no permite seguir una petición.

## Cómo puntuarte

Cuenta tus aciertos sobre 40 y mira el tramo en el que caes.

| Aciertos | Proporción | Tramo | Qué hacer |
| --- | --- | --- | --- |
| 36 a 40 | 90 por ciento o más | Dominio | Pasa a las tarjetas para fijar los «cuándo» y los «por qué», y haz el laboratorio de OAuth con PKCE o el de webhook para comprobar que lo sabes aplicar. |
| 30 a 35 | Entre 75 y 89 por ciento | Base sólida | Repite solo las preguntas falladas, relee el apartado del técnico que indica cada clave y haz el laboratorio que corresponda al bloque con más fallos. |
| 0 a 29 | Menos del 75 por ciento | Repaso necesario | Vuelve al conceptual y al técnico por bloque, no por pregunta. Después, rehaz la autoevaluación completa tras un día de descanso y el laboratorio de la API con errores consistentes antes de seguir. |

[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
