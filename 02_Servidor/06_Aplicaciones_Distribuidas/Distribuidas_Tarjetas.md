---
title: "Aplicaciones distribuidas · Tarjetas de repaso"
description: "Sesenta tarjetas para repasar REST, contratos y versionado, OAuth y JWT, integración con colas y webhooks, tiempo real y pruebas, con una respuesta de una línea."
section: servidor
unit: distribuidas
unit_n: 6
kind: tarjetas
order: 70
revision: 2026-11
estado: borrador
tags:
  - http
  - rest
  - oauth
  - jwt
  - tarjetas
---

# Aplicaciones distribuidas · Tarjetas de repaso

Tapa la columna de respuesta y contesta cada pregunta en voz alta, con tus palabras, antes de comprobarla.

**Calendario.** Marca como fallada toda tarjeta en la que dudes, aunque reconozcas la respuesta al leerla. Repasa las falladas de cada sesión a 1, 3, 7 y 14 días, según el [calendario de repaso](../../00_Indice/Ruta_de_aprendizaje.md), y si fallas una, vuelve a empezar por el día 1.

## REST y HTTP

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué nombrar rutas con sustantivos, como `/pedidos/42`, y no con verbos? | Porque el método HTTP (protocolo de transferencia de hipertexto) ya pone la acción, y `/borrarPedido` la repetiría dentro del nombre. |
| ¿Cuál es la diferencia entre PUT y PATCH? | PUT reemplaza el recurso completo y PATCH cambia solo los campos enviados, así que confundirlos borra datos sin avisar. |
| ¿Por qué GET nunca debe cambiar el estado del servidor? | Porque cachés, proxies y buscadores pueden repetirlo o guardarlo, y un borrado con GET se ejecuta sin querer. |
| ¿Cuándo devolver 201 y cuándo 200 tras crear algo? | Con 201 cuando se crea un recurso nuevo y Location apunta a él; con 200 cuando solo confirmas una operación. |
| ¿Por qué 404 no sirve para decir que el usuario no tiene permiso? | Porque 404 afirma que el recurso no existe; para permisos insuficientes corresponde 403, o 404 si quieres ocultar que existe. |
| ¿Qué pasa si devuelves 200 con un error dentro del cuerpo? | Cachés, monitores y clientes deciden por el código de estado, así que el fallo pasa por éxito y nadie lo ve a tiempo. |
| ¿Por qué las cabeceras de caché importan en una API (interfaz de programación de aplicaciones) de lectura? | Porque permiten responder sin volver al servidor, y eso ahorra latencia y carga en los dos extremos. |
| ¿Cuándo usar ETag con If-None-Match? | Cuando el recurso cambia poco y quieres responder 304 si el cliente ya tiene la última versión. |
| ¿Qué pasa si falta Content-Type en una petición con cuerpo? | El servidor puede no analizar el cuerpo y responder 415, o tratarlo como texto sin estructura. |
| ¿Cómo se diferencian 400 y 422? | 400 indica que la petición está mal formada; 422 que la forma es correcta pero los datos no cumplen las reglas. |

## Contratos y versionado

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué describir la API con OpenAPI antes de programarla? | Porque el contrato se revisa en equipo, genera documentación y clientes, y muestra los cambios que rompen antes de desplegar. |
| ¿Cuándo versionar la ruta, como `/v2/`? | Cuando un cambio incompatible debe convivir con el anterior mientras los clientes migran. |
| ¿Por qué añadir un campo suele ser compatible y renombrar uno no? | Porque los clientes antiguos ignoran lo que no conocen, pero dejan de encontrar el nombre que usaban. |
| ¿Cómo se añade un campo nuevo sin romper a los clientes antiguos? | Hazlo opcional, con un valor por defecto que mantenga el comportamiento previo, y no retires el anterior hasta que nadie lo use. |
| ¿Por qué no devolver siempre todos los campos de un recurso? | Porque las respuestas grandes cuestan red y tiempo, y exponen datos que el cliente no necesita. |
| ¿Cuándo usar paginación por cursor en lugar de por número de página? | Cuando los datos cambian mientras se pagina, porque el número de página salta o repite elementos. |
| ¿Qué evita el formato problem details (RFC 9457, de la serie de peticiones de comentarios)? | Que cada API invente su forma de describir errores, de modo que el cliente los pueda leer siempre igual. |
| ¿Por qué el campo `type` de un error debe ser estable? | Porque el cliente lo compara para decidir qué hacer, y debe seguir igual aunque cambie el texto del mensaje. |
| ¿Cuándo usar las cabeceras Deprecation y Sunset? | Cuando una versión o un campo va a retirarse, para avisar a los clientes con antelación. |
| ¿Cuál es la diferencia entre un cambio de forma y uno de semántica? | El de forma altera el JSON (notación de objetos de JavaScript) y lo detecta el validador; el de semántica mantiene el JSON, cambia su significado y no da ningún error. |

## Seguridad y tokens

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué usar PKCE (clave de prueba para el intercambio de código) en una aplicación pública? | Porque una SPA (aplicación de una sola página) o una app móvil no puede guardar un secreto sin que se filtre, y PKCE lo sustituye por una prueba que solo conoce quien empezó el flujo. |
| ¿Debe usar PKCE un cliente que sí tiene secreto? | Sí: OAuth 2.1 lo exige en el flujo de código a todos los clientes, con secreto o sin él. |
| ¿Por qué no guardar el token de acceso en localStorage? | Porque cualquier script de la página puede leerlo, así que una inyección XSS (secuencias de comandos entre sitios) lo entrega; una cookie HttpOnly lo oculta a JavaScript. |
| ¿Cuándo usar un token de refresco? | Cuando el token de acceso caduca pronto y el usuario no debe volver a entrar; el de refresco se guarda con más cuidado y se puede revocar. |
| ¿Cómo se lee un JWT (token web de JSON) sin verificarlo? | Se separan sus tres partes por puntos y se decodifican cabecera y payload en Base64, pero eso no demuestra nada sobre su autenticidad. |
| ¿Por qué comprobar la firma y no solo decodificar el JWT? | Porque decodificar es leer, y sin verificar la firma cualquiera puede fabricar un token con los datos que quiera. |
| ¿Cuándo comprobar `exp` además de la firma? | Siempre: una firma válida de hace un año sigue siendo auténtica, pero ya no debe aceptarse. |
| ¿Por qué el servidor debe fijar el algoritmo esperado? | Porque el token puede indicar otro algoritmo, incluido `none`, y confiar en esa cabecera permite falsificarlo. |
| ¿Cuándo usar RBAC (control de acceso basado en roles) frente a permisos por recurso? | RBAC cuando los permisos se agrupan en pocos roles estables; por recurso cuando cada dato tiene dueño, como un documento compartido. |
| ¿Cuándo firmar la petición además de usar TLS (seguridad de la capa de transporte)? | Cuando el mensaje pasa por intermediarios como colas o proxies, o cuando el receptor debe probar quién lo emitió. |

## Asincronía e integración

| Pregunta | Respuesta |
| --- | --- |
| ¿Cuándo usar una cola en lugar de una llamada HTTP directa? | Cuando el emisor no necesita la respuesta ya y el trabajo puede tardar o fallar, porque la cola absorbe los picos. |
| ¿Por qué un consumidor de cola debe ser idempotente? | Porque el broker suele entregar al menos una vez, así que el mismo mensaje puede llegar dos veces. |
| ¿Cuándo usar un webhook en lugar de consultar la API cada minuto? | Cuando el evento es poco frecuente y urgente, porque el proveedor avisa al ocurrir y evitas peticiones vacías. |
| ¿Por qué verificar la firma de un webhook antes de procesarlo? | Porque la URL (localizador uniforme de recursos) pública la conoce cualquiera, y sin firma un atacante puede enviar un pago confirmado que nunca existió. |
| ¿Por qué el reintento necesita retroceso exponencial con variación aleatoria? | Porque reintentos constantes y simultáneos golpean un servicio caído y lo mantienen caído; la espera crece y se dispersa. |
| ¿Cuándo reintentar una petición y cuándo no? | Reintenta fallos transitorios como un 503 o un corte de red, y solo si la operación es idempotente; un 400 no cambia al repetirlo. |
| ¿Qué hace un cortacircuitos cuando el servicio remoto falla de forma repetida? | Deja de llamarlo durante un tiempo y responde con un fallo inmediato, para no agotar hilos ni tiempo de espera. |
| ¿Cuándo compensar en lugar de revertir? | Cuando los pasos cruzan servicios sin transacción común, y lo deshecho se hace con una operación nueva, como un reembolso. |
| ¿Qué pasa al encadenar tres llamadas síncronas con un 99 por ciento de disponibilidad cada una? | Cada eslabón resta: la disponibilidad se multiplica y baja a unos 97 por ciento. |
| ¿Cuándo introducir una clave de idempotencia en un pago? | Siempre que el cliente pueda repetir la petición tras un corte sin saber si llegó, para no cobrar dos veces. |

## Tiempo real

| Pregunta | Respuesta |
| --- | --- |
| ¿Cuándo elegir WebSocket en lugar de HTTP normal? | Cuando cliente y servidor intercambian mensajes en los dos sentidos con baja latencia, como un chat o una edición compartida. |
| ¿Cuándo elegir eventos enviados por el servidor (SSE)? | Cuando solo el servidor emite y el cliente escucha, como un marcador en directo, porque SSE va sobre HTTP y el navegador reconecta solo. |
| ¿Por qué SSE no sirve para que el cliente envíe datos de forma continua? | Porque el canal va solo del servidor al cliente, y el cliente necesitaría peticiones aparte para enviar. |
| ¿Por qué autenticar un WebSocket en el momento de abrirlo? | Porque tras el protocolo de actualización el canal queda abierto y no pasa por la comprobación de cada petición HTTP. |
| ¿Cuándo reconectar automáticamente un canal en tiempo real? | Siempre, porque las redes caen y el cliente debe volver a suscribirse y pedir lo que se perdió. |
| ¿Cómo retoma el cliente tras una reconexión sin perder avisos? | Envía el identificador del último evento recibido para que el servidor reenvíe lo que faltaba. |
| ¿Cuándo usar polling en lugar de WebSocket? | Cuando las actualizaciones son poco frecuentes y no urgentes, porque es más sencillo de montar y de escalar. |
| ¿Cómo detecta el servidor una conexión muerta? | Con un ping periódico sin respuesta, tras el que cierra el canal y libera sus recursos. |
| ¿Por qué RSS y Atom se consideran hoy legado para notificaciones? | Porque obligan al lector a sondear el fichero, y los webhooks o los eventos empujan el cambio sin esperar a la siguiente consulta. |
| ¿Cuál es la diferencia entre un canal por tema y un canal por usuario? | El de tema publica una vez para muchos clientes; el de usuario filtra por destinatario y envía el mensaje una vez por cada cliente. |

## Pruebas

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué probar el contrato además de las funciones? | Porque un cambio de forma rompe a los clientes aunque el código interno pase todas sus pruebas unitarias. |
| ¿Cuándo usar una prueba de contrato dirigida por el consumidor? | Cuando un servicio depende de otro que no controlas, para que el proveedor sepa qué campos debe mantener. |
| ¿Por qué una prueba de integración necesita un motor de base de datos real? | Porque los fallos de consulta, de transacción o de tipos aparecen en el motor real y un simulacro los oculta. |
| ¿Cuándo usar un doble del tercero en lugar de su entorno de pruebas? | Cuando el entorno del proveedor es lento, limitado o cobra por llamada, y la prueba solo necesita tu lado del contrato. |
| ¿Por qué probar también el caso de error de un tercero? | Porque los tiempos de espera y los 500 ocurren en producción y son los que más daño causan sin control. |
| ¿Cómo debe responder el servicio a un webhook con firma incorrecta? | Con 401 o 403 y sin ejecutar ninguna acción de negocio, y la prueba debe comprobar que el efecto no ocurre. |
| ¿Cuándo añadir una prueba de carga a una API? | Antes de un lanzamiento o de un cambio de rendimiento, para localizar el punto donde la latencia se dispara. |
| ¿Por qué repetir la misma petición en una prueba de idempotencia? | Porque la segunda ejecución debe devolver el mismo resultado sin duplicar efectos, que es lo que hace el cliente tras un reintento. |
| ¿Cuándo falla una prueba de contrato? | Cuando la respuesta real no cumple el esquema OpenAPI acordado, aunque el servicio responda 200. |
| ¿Por qué una llamada entre servicios necesita un identificador de traza? | Porque sin él no se puede seguir la petición por cada servicio y saber dónde se rompió la cadena. |

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
