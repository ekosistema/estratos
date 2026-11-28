---
title: "Aplicaciones distribuidas · Audioapuntes, parte 2"
description: "Guion de audio de la unidad seis, parte dos: recursos y errores, versionado, autorización con prueba de clave, testigos, colas, webhooks y tiempo real."
section: audio
unit: distribuidas
unit_n: 6
kind: audioapuntes
parte: 2
order: 20
duration: "11 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - distribuidas
---

Esta es la segunda parte del audioapunte de la unidad seis, y aquí no hay conceptos nuevos, sino oficio. Repasamos qué se hace primero, qué errores aparecen casi siempre y qué criterio conviene llevarse al terminar. Empezamos por el diseño de los recursos, que es donde se decide casi todo lo demás. Un recurso es cada cosa que la interfaz deja ver, como un pedido, un usuario o una factura.

Conviene nombrar los recursos en plural y con sustantivos, para que la forma se adivine sola. Cada recurso tiene una ruta estable, y las acciones se expresan con el método del protocolo HTTP, el idioma de la web, y no con verbos escritos en la dirección. Lo mismo vale para los errores. Si un fallo llega de cinco formas distintas, el cliente acaba escribiendo cinco lectores diferentes. Lo sensato es una única forma de error, en jotasón, que es un formato de texto estructurado, con un código legible, un mensaje y un identificador para rastrearlo.

El primer error típico es que cada equipo devuelve el fallo a su manera. El síntoma es una aplicación que muestra un hueco en blanco cuando el servidor responde con un error cuatrocientos cuatro, o que reintenta algo que no debía repetir. Tratar los errores como parte del contrato evita buena parte de estas sorpresas.

Versionar sin romper significa que lo ya publicado no cambia de significado. Se puede añadir un campo nuevo, pero nunca quitar uno ni cambiarle el nombre, y se puede crear una versión dos mientras la uno sigue viva. Un cliente antiguo, como una aplicación que nadie actualiza, seguirá pidiendo la versión uno durante meses. Lo sensato es anunciar la retirada con una fecha, medirla en los registros y retirarla solo cuando nadie la usa.

El segundo error típico es renombrar un campo porque el nombre nuevo queda más claro. El síntoma llega al día siguiente del despliegue: una aplicación antigua deja de mostrar los precios, y nadie entiende por qué, porque el servidor responde bien. La regla es sencilla de decir y cuesta cumplir: el contrato publicado se trata como una promesa.

Antes de proteger nada conviene separar quién llama y en nombre de quién, dos preguntas distintas. La primera identifica a la aplicación cliente, por ejemplo la web o el móvil, con su propia credencial. La segunda identifica a la persona cuyos datos se tocan, y es la que da sentido a la petición. Cuando una aplicación actúa en nombre de un usuario, el servicio debe comprobar ambas cosas, porque una sola no basta. El estándar que organiza esta delegación se llama o auth dos, y la capa que añade la identidad de la persona se llama o i de ce.

El flujo de autorización es la secuencia que permite a una aplicación obtener permiso sin conocer nunca la contraseña de la persona. Primero, la aplicación envía a la persona al servicio de identidad, donde ella acepta lo que se le pide. Después recibe un código de un solo uso, que sirve solo para canjearlo por un testigo, es decir, un papel digital que demuestra la autorización. El punto delicado es que quien intercepte ese código podría canjearlo, así que se añade una prueba de clave.

La prueba de clave funciona así. Antes de empezar, la aplicación genera un secreto temporal y envía al principio solo una huella de ese secreto, una transformación que no se puede deshacer. Al canjear el código presenta el secreto original, y el servicio comprueba que la huella coincide. Quien robó el código no tiene el secreto, así que no puede completar el canje. Es una idea pequeña, pero es la que hace seguro el flujo en aplicaciones que no pueden guardar un secreto propio.

El testigo, que en inglés se llama token, es lo que la aplicación presenta en cada petición para demostrar que ya fue autorizada. Hay dos tipos que conviene distinguir. El de acceso es de vida corta, y el de renovación sirve para pedir otro de acceso cuando el primero caduca. Los testigos firmados, que siguen el formato yate ve ve te, llevan una firma digital y se pueden comprobar sin consultar la base de datos. Ese mismo beneficio es su límite, porque revocar uno antes de que caduque exige una lista de rechazados.

Por eso el testigo de acceso dura minutos y no meses, y el de renovación se guarda con más cuidado y se cambia en cada uso. Nunca debe viajar en la dirección de una petición, porque quedaría escrito en registros e historiales. Lo que demuestra que un testigo sigue siendo válido no es que exista, sino que el servicio compruebe quién lo presenta y para qué lo presenta. Conviene además poder cerrar una sesión concreta desde la cuenta.

Cuando una tarea tarda, no se responde en la misma petición. Se encola, es decir, se deja en una cola, una fila de trabajos que un proceso aparte irá atendiendo. El otro patrón es el webhook, un aviso que un servicio envía a otro cuando algo ocurre, por ejemplo un pago confirmado. El receptor debe contestar enseguida con el código doscientos dos, guardar el aviso y procesarlo después, y comprobar la firma para asegurarse de que llega de quien dice ser.

Hay que asumir que un mismo aviso puede llegar dos veces, o llegar desordenado. Por eso el procesamiento debe ser idempotente, palabra que significa que repetir la operación no cambia el resultado. Cada pago lleva un identificador propio, y si ya fue procesado, el receptor responde igual sin cobrar de nuevo. Es la condición que hace seguro todo lo demás.

Reintentar tiene sentido solo ante fallos transitorios, como un error quinientos tres porque el servicio está saturado, o un error cuatrocientos veintinueve que pide esperar. Lo habitual es esperar cada vez más entre intento e intento, una espera creciente que da aire al servicio. Conviene añadir una pequeña variación aleatoria para que todos los clientes no reintenten a la vez. Hay que poner un máximo de intentos. Reintentar un error cuatrocientos cuatro es perder tiempo, y reintentar sin idempotencia es el tercer error típico.

El síntoma del tercer error es conocido. Un pedido aparece dos veces en el registro, porque el cliente creyó que el primer intento había fallado cuando en realidad sí había llegado. El cortacircuitos, en inglés circuit breaker, es el patrón que evita que un servicio lento tumbe a todos los demás. Tras varios fallos seguidos, deja de enviar peticiones un rato, responde de inmediato con un error controlado y vuelve a probar con cautela.

Para el tiempo real hay tres opciones habituales. La primera es el sondeo, que pregunta cada cierto tiempo si hay novedades, y la segunda es el canal de eventos del servidor, que empuja datos en un solo sentido. La tercera es la conexión bidireccional, que mantiene el canal abierto en los dos sentidos. Sondear es sencillo pero desperdicia peticiones, y mantener muchas conexiones abiertas consume memoria en el servidor. Cualquier aviso que aparezca sin que la persona lo pida debe poder anunciarse a un lector de pantalla, o no existe para quien lo usa.

La seguridad no se añade al final. Todo viaja cifrado con te ele ese, el protocolo de cifrado de las conexiones, y el testigo nunca se guarda en lugares donde pueda filtrarse. Cada integración debe pedir solo los permisos que necesita, que es el principio del mínimo privilegio, y cada respuesta debe comprobar que la persona puede ver ese recurso concreto. Un dato que nadie necesita no debe viajar, porque lo que no se envía no se puede robar.

El coste también se diseña. Cada petición cuesta dinero y tiempo, así que un sondeo cada segundo durante toda la noche es un gasto sin sentido, y un reintento sin límite multiplica la factura. La caché guarda respuestas que no cambian y evita repetir trabajo. Los límites de peticiones protegen al servicio y también a la factura de quien lo usa mal.

Para llevarte una sola regla, quédate con esta. Diseña todo para que repetir una petición no duela y para que lo ya publicado no cambie de significado. Si una operación se puede repetir sin efecto doble, y si un contrato solo crece sin romper a nadie, la mayoría de los errores de este tema desaparecen. Lo demás son detalles de cada tecnología. Esa regla es la que conviene llevarse al terminar.
