---
title: "Acceso a datos · Audioapuntes, parte 2"
description: "Guion de audio de la unidad cinco, parte dos: transacciones y aislamiento, índices con precio, el plan de ejecución, el acceso desde el código y las migraciones."
section: audio
unit: datos
unit_n: 5
kind: audioapuntes
parte: 2
order: 20
duration: "10 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - datos
---

Cuando una aplicación guarda y lee datos, la pregunta práctica no es si funciona, sino si sigue funcionando cuando muchas personas la usan a la vez. Esta segunda parte recorre los procedimientos del oficio, los errores que más se repiten, la seguridad, el coste y una idea final para llevarse. Conviene escucharla con calma.

Una transacción es una promesa hecha a la base de datos. Es un conjunto de operaciones que deben salir todas bien, o no salir ninguna. Si una transferencia resta dinero de una cuenta y falla antes de sumarlo en la otra, ese dinero desaparece sin explicación. Para evitarlo, la base ofrece dos gestos, confirmar, que hace definitivos los cambios, y deshacer, que los descarta. En inglés se llaman commit y rollback, y conviene reconocer ambos términos.

Estas promesas cumplen cuatro propiedades que se resumen en la palabra ácido. Atomicidad es el todo o nada, y durabilidad significa que lo confirmado sobrevive a un corte de luz. La consistencia exige que la base pase de un estado válido a otro estado válido. El aislamiento decide qué ve una transacción de lo que hacen las demás, y es la propiedad más delicada.

Permitir más visibilidad es más rápido, pero también más arriesgado, y por eso existen niveles. El más laxo es la lectura no confirmada, donde se pueden leer datos que luego se deshacen. Después viene la lectura confirmada, habitual en muchos motores, y la lectura repetible, que garantiza que una fila leída dos veces no cambia dentro de la misma transacción. El más estricto es el serializable, que hace que las transacciones parezcan ejecutarse una tras otra.

Cada nivel evita unas anomalías y deja pasar otras. La lectura sucia consiste en leer un cambio que todavía no está confirmado y que después desaparece. La lectura no repetible ocurre cuando una fila cambia entre dos lecturas de la misma transacción. El fantasma aparece cuando una consulta por rangos ve filas nuevas que antes no estaban. La actualización perdida es la más traicionera, porque dos escrituras se pisan y nadie avisa.

El índice es un atajo con precio. Funciona como el índice alfabético de un libro, y en vez de recorrer todas las páginas, la base salta a la zona que busca. Las búsquedas y los ordenamientos se vuelven mucho más rápidos. Pero cada escritura debe actualizar también el índice, que ocupa espacio en disco y en memoria. Por eso un índice no es gratis, y se crea para las consultas que de verdad se repiten, no para todas las que se imaginan.

Para saber si un índice se usa, hay que mirar el plan de ejecución. Es la estrategia que el motor elige para responder a una consulta. Indica qué tablas recorre enteras, qué índices aprovecha, en qué orden une los datos y cuántas filas estima que va a manejar. La mayoría de motores permiten pedir ese plan con un comando de explicación, sin adivinar nada. Leer el plan es el hábito que separa a quien opina de quien comprueba.

Conviene además probar las consultas con un volumen parecido al real, porque un plan que va bien con mil filas puede fallar con diez millones. Las pruebas con datos de juguete engañan y ocultan justo los problemas de índice que luego aparecen en producción. Un conjunto de datos anonimizado y de tamaño realista revela esos fallos antes de que los sufran los usuarios.

Otra decisión es dónde vive la lógica de negocio, en la base o en la aplicación. La base puede imponer reglas mediante restricciones, como que un correo no se repita o que una cantidad nunca sea negativa. Esas reglas se cumplen aunque escriba cualquier programa. Los procedimientos almacenados y los disparadores ejecutan código dentro del motor, lo que da control, pero complica probarlo y versionarlo. La recomendación prudente es poner en la base lo que debe ser cierto siempre, y dejar en la aplicación lo que cambia con el producto.

Desde el código, la forma más segura de hablar con la base es usar consultas parametrizadas, escritas en ese ky ele, el lenguaje estándar de las bases relacionales. Los datos del usuario viajan por separado de la orden, así que nunca se convierten en parte de ella. Concatenar texto para armar una consulta es la clásica puerta de la inyección de órdenes, y todavía aparece en muchos informes de seguridad. Muchas aplicaciones usan además un mapeador, lo que se llama o erre eme, que traduce objetos a tablas. Conviene aun así saber qué consulta real produce, porque ahí se esconde el coste.

Por último, las conexiones se reutilizan desde un grupo, lo que en inglés llaman pool, para no abrir una nueva en cada petición. Abrir una conexión es caro, y el grupo la presta y la devuelve cuando termina. Si el grupo se queda corto, las peticiones esperan en fila. Y si una transacción no se cierra, su conexión nunca vuelve al grupo y el sistema se atasca poco a poco.

Las migraciones son los cambios de esquema escritos como ficheros versionados, que se aplican en orden y quedan registrados. Lo importante es que sean repetibles, sin depender de que alguien recuerde ejecutar algo a mano. Un cambio sano se hace en varios pasos. Primero se añade la columna nueva, después el código empieza a escribir en las dos, luego se rellenan los datos antiguos y solo al final se retira la vieja. Así la versión anterior de la aplicación sigue funcionando mientras se despliega la nueva.

Cuando los datos salen de la base, viajan en formatos de intercambio. El más extendido es el jotasón, un texto de pares de clave y valor que casi cualquier lenguaje entiende. El formato ce ese ve es una tabla plana separada por comas, cómoda para hojas de cálculo pero frágil si un campo contiene comas o saltos de línea. El formato equis eme ele es más verboso y todavía aparece en sistemas heredados. La regla práctica es elegir el formato según quien lo lee, no según la comodidad de quien lo escribe.

Pasemos a los tres errores típicos, cada uno con su síntoma. El primero es la transacción que se abre y se queda esperando, mientras otras escrituras se bloquean. Su síntoma es una aplicación que se atasca solo en horas punta. El segundo es la consulta repetida dentro de un bucle, que pide una fila por cada elemento de una lista.

El síntoma del segundo es una página con pocos datos que tarda segundos, sin que nadie entienda por qué. El tercero es la migración que borra una columna que el código en producción todavía usa. Su síntoma es un error justo después del despliegue.

En seguridad, además de las consultas parametrizadas, hay tres hábitos. El primero es el mínimo privilegio, la cuenta de la aplicación solo puede leer y escribir lo que necesita, nunca administrar la base. El segundo es que las credenciales no viajen en el código ni en el repositorio, sino en variables de entorno o en un gestor de secretos. El tercero es que la conexión vaya cifrada con el protocolo te ele ese, que impide leer el tráfico a quien lo intercepta.

El coste de un acceso a datos se paga en tres monedas, tiempo de respuesta, espacio y dinero del servicio. Cada índice acelera las lecturas, pero encarece las escrituras y ocupa disco. Cada conexión abierta consume memoria, por eso importa el grupo de conexiones. En una base alojada en la nube se paga muchas veces por lo que se lee, y una consulta que recorre una tabla entera puede costar más que el servidor. Medir antes de optimizar sale casi siempre más barato que optimizar a ciegas.

Para cerrar, una regla que se puede recordar. La base protege lo que debe ser cierto, la transacción es breve, el índice se gana su sitio y cada cambio de esquema puede desplegarse sin romper a nadie. Pero la idea que hay que llevarse es todavía más corta. Los datos sobreviven a casi todo lo demás, así que cada decisión sobre ellos debe poder explicarse y revertirse.
