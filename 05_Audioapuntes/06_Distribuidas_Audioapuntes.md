---
title: "Aplicaciones distribuidas · Audioapuntes, parte 1"
description: "Guion de audio de la unidad seis, parte uno: la aplicación que no está sola, el contrato antes que la tecnología, la latencia y la idempotencia."
section: audio
unit: distribuidas
unit_n: 6
kind: audioapuntes
parte: 1
order: 10
duration: "9 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - distribuidas
---

Esta es la primera parte del audioapunte de la unidad seis, dedicada a las aplicaciones distribuidas. Aquí no vamos a elegir herramientas. Vamos a entender la idea de fondo, el modelo mental que sostiene cualquier sistema repartido entre varias piezas. Si te quedas con ese modelo, las herramientas encajan solas.

Cuando escribes una aplicación web, tiendes a pensarla como una cosa sola, con su pantalla, su lógica y su base de datos. En la práctica nunca está sola. Hay un servicio de pagos, un proveedor de correo que envía los avisos, un sistema de envíos que necesita saber qué compró el cliente y una aplicación móvil que lee los mismos datos. Cada una de esas piezas vive en otro lugar, con otro equipo y otro ritmo de cambios. Cuando una de ellas falla, tu aplicación tiene que seguir funcionando o avisar con claridad. El usuario no ve nada de esto, pero cada pulsación puede atravesar varias conexiones antes de volver a la pantalla.

La primera idea importante es el contrato. Un contrato es el acuerdo explícito sobre qué se pide, con qué datos, qué se responde y qué ocurre si algo sale mal. Piensa en una ventanilla de correos. No necesitas saber cómo funciona el almacén, solo qué rellenar en el impreso y cuánto tarda la entrega.

Mientras el contrato se mantenga, puedes cambiar por dentro todo lo que quieras, sin que nadie de fuera lo note. Por eso conviene escribir primero el contrato y elegir la tecnología después, y no al revés. Si la tecnología manda, el acuerdo termina siendo lo que resulte más cómodo de implementar en ese momento, y el otro lado lo sufre. El contrato también debe decir qué pasa cuando algo falla, porque ahí es donde más se discute después.

Una vez que tienes el contrato, conviene decidir qué tipo de interacción estás diseñando, porque no es lo mismo pedir algo que dejar un encargo. La primera forma es el recurso. Es algo con nombre estable, como un pedido o un usuario, que se lee o se modifica directamente. Suele exponerse mediante una interfaz de programación, que se deletrea a pe i, y se habla con ella mediante peticiones HTTP, el protocolo de la web. Quien llama pide algo concreto y espera la respuesta en ese mismo momento.

La segunda forma es el mensaje. Dejas una nota en una cola, que es como un buzón compartido, y quien la atienda la procesará cuando pueda. Quien envía no se queda esperando delante de la puerta, así que el trabajo se aplaza sin bloquear a nadie. La tercera forma es la consulta. Pides un conjunto de datos según unos criterios, sin cambiar nada en el sistema.

Elegir bien tiene consecuencias prácticas. Si el usuario necesita ver el resultado ya, una llamada directa tiene sentido. Si la tarea puede esperar unos segundos, como enviar un justificante por correo, un mensaje encaja mejor, porque la aplicación responde enseguida y el trabajo pesado se hace por detrás. Y si solo quieres mirar, la consulta es la forma más segura, porque no deja nada a medias que haya que deshacer. Cada decisión de este tipo cambia cómo se comporta el sistema cuando algo se tuerce.

Aquí aparece la idea más incómoda de todas, que es que la red falla. Una petición puede llegar y no obtener respuesta, o puede obtener una respuesta que nunca llega a leerse. Imagina que pides una comida por teléfono y la línea se corta justo después de dar la dirección, así que no sabes si el restaurante la anotó. Desde fuera no puedes distinguir un pedido que nunca llegó de otro que sí se procesó pero cuya respuesta se perdió. Lo natural, cuando no llega respuesta, es volver a intentarlo, y ese reintento es necesario pero peligroso.

Para el usuario, todo esto se ve como una pantalla que se queda girando o un botón que parece no hacer nada. Ahí es fácil que pulse de nuevo, y entonces la aplicación recibe la misma petición por segunda vez sin saberlo. Por eso el problema no es solo técnico, también afecta a la experiencia de quien espera.

Diseñar para el reintento significa asumir desde el principio que cualquier petición puede llegar dos veces o ninguna. Hay que poner plazos de espera razonables, un límite de intentos y una pausa creciente entre uno y otro, para no tumbar al otro sistema cuando ya está en apuros. Conviene además dejar de reintentar cuando el fallo se repite, y avisar a una persona en lugar de insistir. El error más caro es reintentar una operación que cobra, envía o descuenta sin que el sistema sepa que ya se hizo. El cliente recibe dos cargos y nadie entiende por qué, hasta que alguien revisa los registros con calma.

La latencia es el tiempo que tarda una petición en ir y volver. Piensa en un viaje con hora de llegada, donde cada parada consume minutos del mismo reloj. Cada vez que una aplicación llama a otra, gasta una parte del tiempo total que el usuario está dispuesto a esperar. Si una página necesita hablar con cuatro servicios uno detrás de otro, el tiempo se acumula sin que nadie lo decidiera. Por eso conviene tratar la latencia como un presupuesto. Decides cuánto puede costar cada paso, y lo que no quepa se recorta, se hace en paralelo o se aplaza.

Hay un matiz que se pasa por alto. El tiempo medio casi nunca manda, porque la página no está lista hasta que responde el servicio más lento. Un servicio que suele responder al instante, pero que de vez en cuando tarda mucho, arrastra a toda la página en esos momentos.

Y aquí llegamos a la idea que resuelve buena parte del problema del reintento, que es la idempotencia. Una operación es idempotente cuando repetirla deja el mismo resultado que hacerla una sola vez, igual que pulsar varias veces el botón del ascensor no llama varios ascensores. Marcar un pedido como enviado lo es, pero crear un cobro no, salvo que le pongas una clave única que el sistema reconozca. Esa clave identifica la intención del cliente y no el intento técnico, de modo que si el servidor ya la vio, responde con lo que hizo antes en lugar de hacerlo otra vez.

Pero la idempotencia no se consigue sola. Hace falta que el servidor tenga memoria de lo que ya ha hecho, guardando esa clave antes de actuar y comprobándola cada vez que llega una petición. Esa memoria también tiene que sobrevivir a un reinicio, o de nada sirve. Sin ella, la idempotencia es solo una intención bonita y no una garantía. Y cuando se diseña así, el reintento deja de dar miedo, porque repetir la llamada ya no cambia el resultado.

Si te llevas una sola idea de esta parte, que sea esta. En un sistema distribuido, cada llamada puede llegar dos veces o perderse. Por eso el contrato debe decir qué pasa en ambos casos, y toda acción que cambie algo tiene que poder repetirse sin daño. Escribe el acuerdo antes que la tecnología, elige con cuidado entre recurso, mensaje y consulta, y ten siempre a la vista el presupuesto de tiempo. En la segunda parte veremos cómo llevar todo esto a la práctica, con sus errores típicos.
