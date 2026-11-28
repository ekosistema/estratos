---
title: "Despliegue y operación · Audioapuntes, parte 1"
description: "Guion de audio de la unidad siete, parte uno: publicar como asumir el fallo, los nombres y dominios, la frontera de red, los servicios y el sistema operativo."
section: audio
unit: despliegue
unit_n: 7
kind: audioapuntes
parte: 1
order: 10
duration: "11 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - despliegue
---

Esta es la primera parte del audioapunte de la unidad de despliegue y operación, y se dedica a la idea que sostiene todo lo demás. Desplegar un sitio web es poner una aplicación al alcance de otras personas, en un lugar donde siga funcionando aunque tú no estés mirando. En este guion no habrá comandos, solo el modelo mental que los hace comprensibles.

Muchos principiantes creen que desplegar es el final del trabajo, el momento en que el proyecto por fin se termina. En realidad es ahí donde empieza la parte difícil. A partir de ese momento el código corre en máquinas que no controlas, con usuarios que no conoces y datos que no has previsto. Publicar, por tanto, es aceptar de antemano que algo va a fallar, y diseñar para que ese fallo se detecte pronto y se corrija sin dramatismo.

Hay una imagen útil para esto. Un despliegue se parece a abrir un restaurante. La cocina puede estar perfecta y aun así se quemará un plato, se irá la luz o llegará un cliente con una alergia que nadie anticipó. El buen restaurante no es el que nunca falla, sino el que tiene extintor, plan de emergencia y alguien que se da cuenta antes de que el problema llegue al comedor.

Empecemos por el nombre. Cuando alguien escribe la dirección de un sitio en el navegador, está usando un dominio, que es la parte que identifica a la organización. Después viene la otra mitad de la dirección, la que indica qué página o recurso concreto se pide dentro de ese sitio. Esa mitad se llama la ruta, y conviene no mezclarla con el dominio.

Las dos piezas se gestionan distinto y fallan de forma distinta. El dominio decide a qué máquina o servicio llega la petición. La ruta decide qué hace ese servicio con ella. Cambiar un dominio afecta a todo el que lo usa, mientras que cambiar una ruta solo afecta a esa página. Por eso se planifican con cuidados muy distintos cuando se publican.

Un ordenador no entiende nombres, entiende números. Para traducir un nombre a una dirección numérica de protocolo de internet, el navegador consulta el sistema de nombres de dominio, conocido por sus siglas de ene ese. Es como pedir el número de teléfono de alguien a una agenda compartida. Tú das el nombre y recibes el número donde localizarlo.

La respuesta casi nunca sale directa del origen. Suele pasar por servidores intermedios que guardan copias durante un tiempo, lo que se llama caché. Esas copias solo se renuevan cuando caduca el plazo que fijó el dueño del dominio. Por eso un cambio de dirección puede tardar horas en verse en todas partes, y conviene acortar ese plazo antes de una migración.

Dentro del dominio hay registros, que son las entradas que dicen qué significa cada nombre. Uno indica a qué dirección apunta el sitio principal. Otro indica qué servidor se encarga del correo. Un tercero puede servir para demostrar que quien publica el sitio es realmente su dueño. Si uno de esos registros está mal escrito, el sitio parece caído aunque esté perfectamente bien.

El dominio es también un activo frágil. Si el dominio caduca sin que nadie lo renueve, el sitio desaparece de internet aunque el servidor siga encendido, y el nombre puede acabar en manos de otra persona. Por eso conviene que la titularidad y los contactos estén a nombre de la organización, no de una sola persona, y que haya avisos de caducidad.

Ahora vamos con la frontera. Una aplicación vive en al menos tres zonas distintas. La red interna es la de la organización o del propio equipo, la que solo ven quienes están dentro, como una oficina con puertas cerradas. La red asociada es la de socios o proveedores que necesitan acceder a ciertas cosas, con permisos concretos. Internet es el espacio abierto, donde cualquiera puede llegar.

Esa separación no es un detalle. Se aplica con un cortafuegos, que es un filtro que decide qué peticiones pasan y cuáles se bloquean según el origen, el destino y el tipo de conexión. El error más común es dejar abierto a internet algo que solo debía verse desde dentro. Por ejemplo, una base de datos o un panel de administración que alguien abrió para probar y nunca cerró.

Por eso lo público debe entrar siempre por una puerta controlada. Lo habitual es que el servidor de aplicaciones no atienda directamente al mundo, sino un intermediario llamado proxy inverso. Este recibe las peticiones, descarta lo sospechoso y reenvía lo válido al lugar correcto. Suele ser también quien cifra la conexión, con un certificado que demuestra que el sitio es el que dice ser.

Un despliegue real no es una sola cosa. Hay un servidor de aplicaciones que ejecuta el código, una base de datos que guarda la información y un almacenamiento para los ficheros que suben los usuarios. Hay además un sistema de copias de seguridad y un servicio de monitorización que vigila y avisa cuando algo se degrada. Cada pieza puede fallar por su cuenta, y muchos fallos aparecen en las uniones entre ellas.

El certificado merece una mención propia. La conexión cifrada se negocia con el protocolo de seguridad conocido como te ele ese, el que hace aparecer el candado en el navegador. Los certificados caducan como los carnés. Un certificado vencido es una de las causas más frecuentes de que un sitio deje de ser accesible de un día para otro. Ocurre sin que el código haya cambiado nada.

Las copias de seguridad son el servicio menos glamuroso y el más importante. Una copia que nunca se ha probado a restaurar no es una copia, es una esperanza. Conviene hacer restauraciones de prueba de vez en cuando, en un entorno separado, para comprobar que lo guardado sirve de verdad cuando lo necesitas. Y conviene guardar una copia fuera de la propia máquina, porque si el disco que aloja el sitio se estropea, la copia guardada junto a él también puede perderse.

Y llegamos a la supervivencia. Cuando lanzas un programa desde una terminal y cierras la sesión, el proceso suele morir con ella. Tampoco sobrevive a un reinicio de la máquina ni a un fallo que lo tumbe. Por eso un despliegue serio no depende de alguien que lo arranque a mano, sino de un servicio gestionado por el sistema operativo.

En Linux, ese gestor de servicios suele ser un programa llamado systemd. Le indicas qué ejecutar, con qué usuario y qué hacer si se cae. Él se encarga de arrancarlo en el momento adecuado, vigilarlo y relanzarlo si muere. Ese usuario debería tener permisos mínimos, para que, si la aplicación se ve comprometida, no pueda tocar todo el sistema.

Relanzar sin límite también tiene su trampa. Si la aplicación falla al arrancar, el gestor la reinicia una y otra vez, y ese ciclo puede consumir recursos y tapar el problema real. Conviene fijar un número máximo de intentos y una pausa entre ellos, de modo que el fallo quede a la vista y no se disfrace de normalidad.

Otra cosa que ayuda a sobrevivir son los registros, que funcionan como el diario del programa. Si la aplicación escribe lo que hace y lo que falla en un sitio ordenado, puedes reconstruir qué pasó después de un incidente. Si no escribe nada, lo único que queda es adivinar, y adivinar en mitad de una caída sale muy caro.

El error más caro de esta parte es confundir funcionar en tu ordenador con estar publicado. Tu equipo tiene versiones, variables y permisos que nadie más tiene. La prueba real es la máquina de destino, con su red, sus servicios y el mismo gestor que la mantendrá viva. Lo que no se ha probado ahí todavía no está desplegado.

Para cerrar, la idea que hay que llevarse. Publicar no es terminar, es poner algo en un lugar donde va a fallar. El trabajo consiste en que, cuando falle, se vea, se entienda y se recupere sin heroísmos. Un dominio bien entendido, una frontera bien trazada, copias probadas y un proceso que el sistema vigila son las piezas que hacen posible esa tranquilidad. En la segunda parte veremos cómo se practica todo esto, con sus errores típicos y sus criterios.
