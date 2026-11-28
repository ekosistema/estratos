---
title: "Despliegue y operación · Audioapuntes, parte 2"
description: "Guion de audio de la unidad siete, parte dos: certificados, refuerzo del servidor, despliegue sin caída, copias, monitorización, carga y documentación."
section: audio
unit: despliegue
unit_n: 7
kind: audioapuntes
parte: 2
order: 20
duration: "11 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - despliegue
---

Esta segunda parte del audioapunte sobre despliegue y operación trata de la práctica diaria, es decir, de qué se hace en el oficio, en qué orden y qué errores aparecen con más frecuencia. Empezamos por la identidad, porque todo lo demás depende de que el navegador sepa con quién habla. Después veremos el canal, el servidor, los despliegues, las copias y la monitorización.

Un certificado es un documento firmado por una entidad certificadora que dice que este dominio pertenece a esta organización. El navegador lo comprueba contra una lista de entidades de confianza. Si la firma no cuadra o la fecha ha caducado, el navegador avisa y el usuario debería desconfiar. Por eso el certificado es identidad verificable y no un adorno. Sin él, cualquiera puede hacerse pasar por la tienda.

El canal cifrado se monta con el protocolo te ele ese, que sustituye a la versión antigua, ese ese ele, que hoy no debe usarse. En el servidor se decide qué versiones se aceptan y qué algoritmos, y se desactivan las antiguas. Conviene redirigir todo el tráfico sin cifrar hacia la versión cifrada. La prueba es sencilla: el candado debe aparecer en todas las páginas, no solo en la portada.

Reforzar el servidor significa reducir lo que queda expuesto. Se cierran los puertos que no hacen falta, de modo que solo quede abierto el de la web cifrada. El acceso remoto, que se hace por el protocolo ese ese hache, se limita a claves y a usuarios concretos, nunca a contraseñas compartidas. Un servidor reforzado no es el que nunca falla, sino el que falla poco y de forma contenida.

Desplegar sin caída significa cambiar la versión en marcha sin que el usuario lo note. Una técnica habitual es el despliegue azul verde, donde hay dos entornos gemelos que se turnan. Se prepara la versión nueva en el inactivo, se comprueba y, cuando está lista, se cambia el tráfico de golpe. Otra es el despliegue canario, que manda primero una pequeña parte del tráfico a la versión nueva y la amplía solo si los indicadores aguantan. Revertir debe ser un procedimiento ensayado, con un solo paso y sin improvisar.

El punto delicado son las bases de datos. Si la versión nueva cambia el esquema, la vuelta atrás ya no es simple, así que el cambio se hace en pasos. Primero se añade la columna nueva sin borrar la antigua, después se migran los datos y solo al final se retira lo viejo. Así, si algo sale mal, la versión anterior todavía funciona, y cada escalón puede deshacerse por separado.

Los contenedores empaquetan la aplicación con todo lo que necesita para correr igual en cualquier máquina. De o ce ker es la herramienta más conocida para crearlos. Kubernétis organiza muchos contenedores a la vez, los reinicia si caen y reparte la carga entre ellos. Para un proyecto pequeño, un contenedor bien hecho sobre un servidor sencillo suele bastar, y no hace falta orquestar nada.

Las siglas ce i de i designan la integración continua y el despliegue continuo. La integración consiste en que cada cambio se prueba y se empaqueta automáticamente al subirlo al repositorio. El despliegue continuo añade el paso final, de modo que la versión que pasa las pruebas llega sola al servidor. El riesgo es automatizar un despliegue sin pruebas fiables, porque entonces se automatiza también el error.

Una copia de seguridad no existe hasta que se ha restaurado. La práctica es programar copias periódicas, guardarlas fuera del servidor y restaurarlas de vez en cuando en un entorno de prueba para medir cuánto tarda y qué se pierde. De ahí salen dos objetivos realistas. El primero dice cuánto puede tardar la recuperación, y el segundo cuántos datos se pueden perder. Si nadie ha restaurado nunca, la copia es solo una esperanza.

Monitorizar es mirar el sistema antes de que avise el usuario. Se vigilan tres cosas básicas: si el servicio responde, cuánto tarda en hacerlo y cuántos errores devuelve. Un error quinientos indica que el servidor ha fallado, y conviene alertar por él de inmediato. Las alertas deben ser pocas y accionables, porque una alerta que suena cada mañana acaba ignorándose.

Las pruebas de carga simulan muchos usuarios a la vez para ver dónde se rompe el sistema antes de que lo haga la realidad. Se empieza con una carga normal y se sube poco a poco. No conviene hacerlas contra el servicio real sin avisar, porque la prueba puede tumbar lo que se quería proteger. El resultado útil no es un número bonito, sino el límite real y el cuello de botella que lo causa.

El rendimiento percibido es lo que siente quien usa la página, y no siempre coincide con lo que mide el servidor. Mostrar pronto algo útil, aunque el resto siga cargando, da una sensación de velocidad mayor. Conviene medir la experiencia real, en un móvil modesto y con red lenta, y no solo en una máquina potente.

El control de versiones, hecho con git, guarda la historia de cada cambio y permite volver a cualquier punto. Una regla sana es que la rama principal siempre sea desplegable. Las etiquetas marcan qué versión está en producción, de modo que revertir sea tan simple como apuntar a una etiqueta anterior. Sin esa disciplina, nadie sabe con seguridad qué código corre en el servidor.

La documentación de operación es el manual de quien despliega a las tres de la mañana. Debe decir cómo se despliega, cómo se revierte, a quién avisar y dónde están las copias. Ha de escribirse antes del incidente, no durante él, y revisarse tras cada cambio importante. Un procedimiento que nadie ha probado es una suposición, así que conviene que otra persona lo siga en un entorno de prueba.

Ahora, los errores que más se repiten, cada uno con su síntoma. El primero es dejar caducar el certificado. El síntoma es un aviso de sitio no seguro en el móvil de un cliente, un día cualquiera, y la causa suele ser una renovación que falló en silencio semanas antes. La solución es vigilar la fecha de caducidad y avisar con bastante antelación, nunca el mismo día.

El segundo error es desplegar cambios de base de datos que no se pueden deshacer. El síntoma aparece en mitad de un despliegue: la versión nueva falla, la anterior ya no entiende el esquema y el sitio queda roto durante horas. Se evita con los pasos encadenados que se han descrito antes y con un ensayo de reversión. Si la reversión no se ha probado, en la práctica no existe.

El tercer error es la alerta que nadie escucha. Puede sonar cada noche por una métrica sin importancia, y entonces el equipo aprende a ignorarla. El síntoma es que el incidente real llega por un usuario enfadado y no por el sistema. La corrección es reducir las alertas a las que exigen actuar y quitar las que nadie atiende.

En cuanto a la seguridad, hay tres hábitos que no admiten excepciones. Las claves y contraseñas nunca van al repositorio, porque el historial de git las conserva aunque se borren después. Los accesos se conceden con el mínimo necesario y se retiran cuando alguien deja el proyecto. Cada dependencia se actualiza con regularidad, porque una librería antigua es una puerta que cualquiera conoce.

La accesibilidad también entra en la operación. Un indicador de carga debe anunciarse a los lectores de pantalla y no solo mostrarse con un color. Las pruebas de rendimiento deben incluir un teléfono modesto y una red lenta, porque ahí es donde más esperan quienes tienen menos recursos.

Todo esto tiene un coste. Un despliegue canario necesita más máquinas durante el cambio. Las copias fuera del servidor cuestan almacenamiento y tiempo de restauración. Los contenedores y la orquestación añaden mantenimiento, que se paga en horas de persona y no en facturas. La decisión sensata es la más sencilla que cubra el riesgo real del proyecto, no la más moderna.

Para cerrar, la idea que hay que llevarse es esta: nada está desplegado de verdad hasta que se ha comprobado que se puede revertir y restaurar. Pero la confianza real se gana con ensayos, no con configuraciones. Si solo recuerdas una cosa, que sea esta: la reversión y la restauración forman parte del producto.
