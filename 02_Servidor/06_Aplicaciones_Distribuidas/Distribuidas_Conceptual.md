---
title: "Aplicaciones distribuidas · Resumen conceptual"
description: "Tu aplicación deja de estar sola al hablar con otros sistemas. Contratos, fallos de red, quién llama, latencia e idempotencia explican cómo diseñarla."
section: servidor
unit: distribuidas
unit_n: 6
kind: conceptual
order: 20
revision: 2026-11
estado: borrador
tags:
  - api
  - http
  - rest
  - asincronia
  - seguridad
  - idempotencia
---

# Aplicaciones distribuidas · Resumen conceptual

> **En una frase.** Cuando tu aplicación habla con otros sistemas, hereda sus retrasos, sus caídas y su falta de memoria. Diseñar el contrato, los reintentos y la idempotencia antes que el código es lo que impide que un fallo de red se convierta en un cobro duplicado.

## Por qué existe este tema

En la unidad 4 se construyó un servidor que responde a un navegador. Esta unidad trata de lo que ocurre después: tu aplicación consulta una pasarela de pagos, envía correos con un proveedor, lee mapas de otro servicio y expone su propia API (interfaz de programación de aplicaciones) a aplicaciones móviles que no controlas. Cada una de esas conversaciones cruza la red, y la red no garantiza nada: la respuesta llega tarde, llega dos veces o no llega.

Un caso concreto: una tienda confirma un pedido, cobra con una pasarela y después envía el correo de confirmación. La pasarela cobra, pero la respuesta se pierde por el camino. La tienda muestra un error, el cliente vuelve a pulsar el botón y, sin ninguna protección, el cobro se hace dos veces. Ningún fallo de sintaxis lo explica. Es un fallo en el diseño de la conversación.

## El mapa

```text
+---------------------+     +---------------------+
| 1. CONTRATO         | --> | 2. RED              |
| recurso, mensaje    |     | reintento y         |
| o consulta          |     | tiempo de espera    |
+---------------------+     +---------------------+
                                       |
                                       v
+---------------------+     +---------------------+
| 4. TIEMPO           | <-- | 3. QUIEN LLAMA      |
| latencia y          |     | en nombre de        |
| idempotencia        |     | quien pide          |
+---------------------+     +---------------------+
```

El orden es el de las decisiones. Primero se decide qué se pide y qué se responde, porque sin contrato no hay nada que proteger. Después se piensa cómo puede fallar la conversación, quién la inicia y cuánto tiempo puede durar. Al final queda lo que no se puede repetir sin consecuencias. La tecnología concreta (transferencia de estado representacional o REST, colas, OAuth) llega después de esas preguntas, no antes. Los ejemplos de este resumen son de diseño y no se han ejecutado en este documento.

## Los conceptos, uno a uno

### 1. Tu aplicación no está sola

**Intuición.** Tu aplicación es una pieza más de un conjunto de sistemas que se llaman entre sí. Cada llamada a otro sistema es una frontera, y en cada frontera puede pasar algo que tu código no controla.

**Lo formal.** Una aplicación distribuida reparte su trabajo entre procesos que se comunican por red. Cada proceso tiene su propio fallo, su propio despliegue y su propio ritmo de cambio. Una llamada entre ellos sustituye a una llamada de función, pero puede tardar, fallar a medias o llegar duplicada.

**Ejemplo.** Un pedido descuenta stock en un servicio y cobra en otro. Si el cobro responde con un tiempo de espera agotado, el pedido no sabe si se cobró. Dentro de un solo programa, esa pregunta no existía.

### 2. El contrato antes que la tecnología

**Intuición.** Antes de elegir si la conversación será REST, una cola o una consulta a medida, hay que decir qué se pide y qué se responde. Eso es el contrato, y sobrevive a cualquier cambio de tecnología.

**Lo formal.** Un contrato fija nombres, formas de los datos, códigos de respuesta y reglas de uso. REST es el estilo de API que modela recursos sobre HTTP (protocolo de transferencia de hipertexto) con sus verbos. Un mensaje describe algo que ocurrió o un encargo que hay que procesar. Una consulta pide una forma de datos a medida. La elección depende de quién consume, con qué frecuencia cambia y qué tiene que pasar si la respuesta se retrasa.

**Ejemplo.** «Dame el pedido 42» es un recurso (`GET /pedidos/42`). «Un pedido se ha pagado» es un mensaje que un servicio publica para otros. «Dame del pedido 42 solo el total y el nombre del cliente» es una consulta, y ahí GraphQL o un parámetro de campos encaja mejor que un recurso nuevo.

### 3. La red falla y hay que diseñar para el reintento

**Intuición.** En una llamada local, la función termina bien o lanza un error. En red hay una tercera respuesta, que es no saberlo. La respuesta se perdió, el servidor tardó demasiado o la conexión se cortó después de que el servidor actuara.

**Lo formal.** Una petición puede fallar antes de llegar, después de procesarse pero antes de que la respuesta vuelva, o por tiempo de espera agotado. Los reintentos se espacian con retroceso exponencial y con una variación aleatoria, y solo se repiten operaciones seguras de repetir. Un cortacircuitos deja de llamar a un servicio que lleva varios fallos seguidos.

**Ejemplo.** El cliente envía un `POST` para crear un envío. El servidor lo crea, pero la respuesta se pierde. Sin reintento, el usuario ve un error y el envío existe igual. Con un reintento sin protección, se crean dos envíos.

### 4. Quién llama y en nombre de quién

**Intuición.** Cuando un servicio llama a otro hay dos preguntas distintas: quién es el que llama y para qué persona está actuando. Una tarea nocturna actúa en nombre del sistema, no de un usuario concreto.

**Lo formal.** Un servicio demuestra quién es con su propio certificado o con un secreto. La persona se demuestra con un token que dice quién es, qué puede hacer y hasta cuándo sirve. Hay que comprobar las dos cosas en cada salto, porque un servicio válido no basta para actuar en nombre de cualquiera.

**Ejemplo.** Un servicio de facturación recibe una petición para borrar un cliente. Si la acepta solo porque llega de la red interna, cualquier servicio comprometido puede borrar datos. Si además comprueba que el usuario original puede borrar ese cliente, el fallo queda acotado.

### 5. La latencia como presupuesto

**Intuición.** Cada llamada gasta tiempo. Si el usuario espera un segundo y tu página encadena cuatro llamadas de trescientos milisegundos, el presupuesto se agota antes de pintar nada.

**Lo formal.** El presupuesto de latencia es el tiempo máximo que una operación puede consumir, y se reparte entre sus saltos. Las llamadas en serie suman sus tiempos; las independientes en paralelo cuestan lo de la más lenta. Un tiempo de espera sin presupuesto es una espera sin fin. Con presupuesto, el sistema decide qué hace cuando el servicio no responde: devolver algo parcial, avisar o fallar de forma visible.

**Ejemplo.** Una ficha de producto llama en serie a precio, stock y reseñas, de trescientos milisegundos cada una: son novecientos. En paralelo, el coste ronda los trescientos. Si reseñas supera su tope, la ficha se muestra sin reseñas y no se queda en blanco.

### 6. Lo que no se puede deshacer: idempotencia

**Intuición.** Una operación es idempotente si repetirla deja el mismo resultado que hacerla una vez. Pulsar «encender» dos veces deja la luz encendida; pulsar «cobrar» dos veces cobra dos veces.

**Lo formal.** En HTTP, `GET`, `PUT` y `DELETE` son idempotentes por definición, y `POST` no. Para que una operación de negocio sea segura de repetir, el cliente envía una clave de idempotencia y el servidor guarda la clave y el resultado en la misma transacción que el efecto. Si la clave ya existe, devuelve el resultado anterior sin repetir la acción. Las transacciones son tema de la [unidad 5](../05_Acceso_Datos/README.md).

**Ejemplo.** Un cobro envía la clave `pedido-42-intento-1`. Si el cliente reintenta tras un tiempo de espera agotado con la misma clave, el servidor responde con el cobro original. Con otra clave, cobra de nuevo.

## Las confusiones que cuestan horas

**Recurso frente a mensaje:** el recurso se lee o se modifica; el mensaje avisa de algo que ya ocurrió o encarga un trabajo. Si los confundes, acabas con un `GET` que cambia datos o con clientes que consultan cada segundo si algo ha pasado.

**Tiempo de espera frente a fallo:** el tiempo agotado dice que no llegó respuesta a tiempo, no que la operación no se hiciera. Si lo tratas como fallo, reintentas algo que quizá ya se completó, y el síntoma es un duplicado.

**Error del cliente frente a error del servidor:** un 400 dice que la petición está mal y reintentarla no cambia nada; un 503 dice que el servicio no puede ahora y reintentar tiene sentido. Confundirlos hace reintentar en bucle un formulario inválido o abandonar un pago que habría funcionado a la segunda.

**Autenticación frente a autorización:** la primera responde quién eres; la segunda, si puedes hacer esta acción concreta. Confundirlas produce servicios que comprueban el inicio de sesión pero no la propiedad del recurso, y el síntoma es un usuario que ve o borra datos ajenos cambiando un número en la URL (localizador uniforme de recursos).

**Seguro frente a idempotente:** seguro significa que no cambia nada en el servidor; idempotente, que repetirlo deja el mismo estado. Un `PUT` es idempotente pero no seguro. Un `POST` que crea un pedido no es ninguno de los dos, así que reintentarlo sin clave duplica el pedido.

**Síncrono frente a asíncrono:** en lo síncrono el cliente espera la respuesta; en lo asíncrono deja el encargo en una cola y recibe el resultado después. Si lo confundes, la pantalla se queda bloqueada esperando un proceso de cinco minutos y el usuario vuelve a pulsar.

## Tres ideas que completan el cuadro

**La seguridad cruza cada salto.** Una llamada interna no es de confianza por el mero hecho de ser interna. Cada servicio debe comprobar quién llama, con TLS (seguridad de la capa de transporte) para el canal (tema de la [unidad 7](../../03_Implantacion/07_Despliegue_Operacion/README.md)) y con tokens para la persona, sin fiarse de que la red privada lo haga por él.

**El rendimiento lo marca el servicio más lento.** Con llamadas en paralelo, la espera es la del más lento; en serie, la suma. Un servicio que responde en diez segundos arrastra toda la página si no hay un tope ni una respuesta parcial.

**Cada llamada tiene un coste.** Muchos proveedores cobran por petición, y un bucle que consulta un mapa por cada marcador puede costar más que el resto del sistema. Reducir llamadas, usar caché y recibir avisos en vez de preguntar son decisiones de presupuesto, no solo de rendimiento.

## Conexiones

La [unidad 4](../04_Programacion_Servidor/README.md) es dueña de HTTP, de las sesiones y de las pruebas unitarias. Aquí se usan esos temas sin repetirlos. El hilo que se engancha es la confianza, porque cada salto necesita saber quién llama y en nombre de quién.

La [unidad 5](../05_Acceso_Datos/README.md) aporta la base donde viven la clave de idempotencia y la transacción que la hace fiable. El hilo compartido es el estado y la persistencia: lo que debe sobrevivir a un reintento tiene que estar en una base de datos, no en la memoria del proceso.

La [unidad 7](../../03_Implantacion/07_Despliegue_Operacion/README.md) es dueña de TLS, de la observabilidad y de las pruebas de carga. Sin esos datos, el presupuesto de latencia es una estimación. El hilo que se enlaza es el del diagnóstico: lo que falla se mide.

## Autoevaluación

1. ¿Qué puede pasar en una llamada entre servicios que no puede pasar en una llamada de función dentro del mismo programa?
2. ¿Qué pregunta responde un recurso y en qué caso encaja mejor un mensaje?
3. ¿Por qué un tiempo de espera agotado no permite afirmar que el servidor no hizo nada?
4. ¿Qué diferencia hay entre autenticar al servicio que llama y autorizar a la persona en cuyo nombre actúa?
5. ¿Cuándo se suman las latencias de varias llamadas y cuándo basta con la más lenta?
6. ¿Qué es un presupuesto de latencia y qué debe decidir el sistema cuando se agota?
7. ¿Por qué `GET`, `PUT` y `DELETE` son idempotentes en HTTP y `POST` no lo es por defecto?
8. ¿Qué guarda el servidor para que un reintento con la misma clave no cobre dos veces?
9. ¿Qué es el retroceso exponencial y por qué se le añade una variación aleatoria?
10. ¿Qué hace un cortacircuitos cuando un servicio acumula fallos seguidos?
11. ¿Qué riesgo tiene recibir avisos de un proveedor sin verificar su firma?
12. ¿Por qué un mismo aviso puede llegar dos veces y qué exige eso al consumidor?
13. ¿Qué diferencia hay entre una operación segura y una operación idempotente?

## Claves

1. Una llamada entre servicios puede tardar, fallar a medias o llegar duplicada; una llamada de función dentro del programa no hace ninguna de esas cosas. El código debe prever los tres casos.
2. El recurso responde a «qué es esto y qué le pasa», y se lee o se modifica con verbos HTTP. El mensaje encaja cuando algo ya ocurrió o cuando hay un trabajo que no debe bloquear a quien lo encarga.
3. El tiempo agotado solo indica que la respuesta no llegó a tiempo. La operación puede haberse completado, así que no prueba que haya fallado.
4. La primera comprueba la identidad del servicio, con certificado o secreto. La segunda comprueba que la persona puede hacer esa acción concreta, con un token; un servicio válido no basta para actuar en nombre de cualquiera.
5. Las llamadas en serie suman sus tiempos. Las llamadas en paralelo cuestan lo de la más lenta, siempre que no dependan unas de otras.
6. Es el tiempo máximo que una operación puede consumir, repartido entre sus saltos. Cuando se agota, el sistema devuelve algo parcial, avisa o falla de forma visible, pero no espera sin límite.
7. En HTTP, `GET`, `PUT` y `DELETE` están definidos como idempotentes. `POST` no lo está, porque cada envío puede crear algo nuevo; para hacerlo seguro de repetir hace falta una clave de idempotencia.
8. Guarda la clave y el resultado de la primera ejecución, en la misma transacción que el efecto. Si la clave ya existe, devuelve ese resultado sin repetir el cobro.
9. Consiste en esperar cada vez más, duplicando el intervalo anterior. La variación aleatoria evita que muchos clientes reintenten a la vez y vuelvan a saturar un servicio que se está recuperando.
10. Deja de enviar peticiones durante un periodo y falla de inmediato, en vez de esperar cada tiempo agotado. Así el servicio caído tiene margen para recuperarse y el sistema que llama no se bloquea.
11. Cualquiera puede enviar un aviso falso de «pago recibido» y conseguir que el sistema marque un pedido como pagado. La firma demuestra que el aviso viene del proveedor.
12. Los avisos se repiten cuando la red o el emisor reintentan. El consumidor debe ser idempotente, por ejemplo guardando el identificador de cada evento ya procesado.
13. Una operación segura no modifica el estado del servidor. Una idempotente, repetida, deja el mismo estado que cuando se hizo una sola vez. Todo lo seguro es idempotente, pero no al revés: un `PUT` es idempotente y no es seguro.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
