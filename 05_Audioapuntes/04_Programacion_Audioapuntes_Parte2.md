---
title: "Programacion en servidor · Audioapuntes, parte 2"
description: "Guion de audio de la unidad cuatro, parte dos: la frontera de confianza, las contraseñas, las sesiones, las inyecciones, los ficheros y la primera interfaz."
section: audio
unit: programacion
unit_n: 4
kind: audioapuntes
parte: 2
order: 20
duration: "11 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - programacion
---

Estamos en la segunda parte del repaso de programación en servidor, y ahora toca la práctica. Es decir, lo que se hace en el oficio, en qué orden, y dónde fallan casi siempre los programas. Escucha con calma, porque cada idea sostiene la siguiente. La seguridad no es un capítulo aparte.

Vamos a recorrer el camino en este orden. Empezamos por la frontera de confianza y seguimos con las contraseñas, las sesiones, las peticiones falsas, los guiones inyectados, las consultas, los ficheros, los secretos, los errores y la primera interfaz de programación. Algunos temas traen un error típico, con el síntoma que lo delata. Así sabrás qué buscar cuando algo falle en un servicio real.

El primer paso de cualquier procedimiento es dibujar la frontera de confianza. Es la línea que separa lo que controlas, tu servidor y tu base de datos, de lo que no controlas, que es todo lo que llega desde el navegador. Cada dato que cruza esa línea se trata como sospechoso hasta que se compruebe. Tu formulario puede impedir una cantidad negativa, pero cualquiera puede enviar lo que quiera sin pasar por él. Por eso la validación importante va en el servidor, porque olvidarlo es el primer error típico, y su síntoma son pedidos imposibles en el registro.

Las contraseñas nunca se guardan tal cual. Se guardan como una huella, en inglés hash, que es el resultado de una operación que no se puede deshacer. Antes de calcularla, la contraseña se mezcla con un valor aleatorio llamado sal, que se guarda junto a la huella. Así dos usuarios con la misma contraseña tienen huellas distintas, y una lista de huellas precalculadas no sirve de nada. Para comprobar un acceso, el servidor calcula la huella del intento y la compara, sin conocer nunca la original.

El segundo error típico es usar una función de huella rápida, de las que sirven para comprobar que un fichero no se ha alterado, en lugar de una pensada para contraseñas. El síntoma aparece tras una filtración, cuando las contraseñas se recuperan en poco tiempo, porque un programa puede probar millones de intentos por segundo. La solución es una función deliberadamente lenta, que ya viene en las bibliotecas habituales. Nunca conviene escribir una propia.

Después de identificar a alguien viene la sesión, que es la forma en que el servidor recuerda que una petición pertenece a una persona ya identificada. El navegador guarda un identificador en una cookie, un pequeño dato que viaja con cada petición. Ese identificador debe ser largo, aleatorio y caducar tras un tiempo sin actividad. Además conviene marcarlo para que el código de la página no pueda leerlo y para que solo viaje hacia tu propio sitio. Al cerrar sesión, el servidor debe invalidar el identificador, y no basta con borrarlo del navegador.

Una falsificación de peticiones entre sitios, conocida por la sigla ce ese ese, ocurre cuando otra página hace que el navegador de la víctima envíe una acción a tu sitio. Por ejemplo, la acción puede ser cambiar el correo, aprovechando que la cookie viaja sola. La defensa habitual es un token de un solo uso, es decir, un valor secreto que el formulario incluye y el servidor comprueba. Una petición sin ese valor se rechaza, aunque lleve la cookie correcta. Las cookies también pueden marcarse para que no viajen desde otros sitios.

Los guiones inyectados, conocidos por la sigla equis ese ese, aparecen cuando el servidor devuelve a otra persona un texto del usuario sin escaparlo. Escapar significa marcar los caracteres peligrosos para que el navegador los muestre como texto. Si no se hace, el navegador lo interpreta como código y lo ejecuta dentro de tu página. Basta un comentario con código oculto para que el atacante actúe con los permisos de quien lo lee. La defensa tiene dos capas, tratar todo dato como texto al mostrarlo y declarar en una cabecera de política de contenidos qué programas de la página puede cargar el navegador.

Una inyección de consultas ocurre cuando el texto del usuario se pega dentro de una orden escrita en ese ky ele, el lenguaje de las bases de datos. Así el texto deja de ser un dato y pasa a formar parte de la orden. El tercer error típico es construir esa orden uniendo texto a mano, sin separar los datos. El síntoma suele ser un error raro al buscar un apellido con un carácter especial, o peor, una búsqueda que devuelve toda la tabla. La solución es la consulta preparada, donde la orden y los datos viajan por separado.

Subir ficheros es otra frontera. Hay que comprobar un tamaño máximo, por ejemplo cuatro megabytes, y el tipo real del contenido, no solo la extensión que declara el nombre. Los ficheros deben guardarse fuera de la carpeta pública, con un nombre que genera el servidor, y nunca deben ejecutarse. El síntoma de no hacerlo puede ser una imagen que, al abrirse, ejecuta algo que no debía, o un disco lleno por una subida que nadie limitó. Cada una de estas medidas corta una vía distinta.

Las claves de acceso, las contraseñas de la base de datos y las llaves de firma son secretos. No deben vivir en el código ni en el repositorio, porque quien lea el repositorio las obtiene. Se cargan desde variables de entorno o desde un gestor de secretos, y la configuración de producción es distinta de la de desarrollo. Si una clave se filtra, se cambia cuanto antes. Y el servidor no debe mostrar al público nombres de carpetas internas ni trazas de error. Un inventario sencillo, con el nombre de cada secreto y la fecha de su último cambio, evita muchas sorpresas.

Los errores también forman parte del diseño. Un error debe tener siempre la misma forma, con un código de estado, un mensaje breve y un identificador que permita buscarlo en el registro interno. Así el cliente sabe cómo reaccionar, y el equipo investiga sin exponer nada. Un error cuatrocientos uno indica que falta identificarse, y un error cuatrocientos tres indica que no hay permiso. Mezclar esos casos confunde a quien usa la aplicación y a quien la mantiene.

Por último está la primera interfaz de programación, es decir, el conjunto de direcciones y formas de pedir datos que el servidor ofrece a otros programas. Empieza pequeña, y diseña los nombres como si los leyera otra persona dentro de un año. Usa nombres en plural para las colecciones, por ejemplo pedidos, y deja que el tipo de petición indique la acción, leer, crear o borrar. Responde siempre en un formato de texto estructurado llamado jotasón, para que cualquier cliente lo pueda leer. Y aplica las mismas reglas de identificación y de errores que en el resto del servicio.

La seguridad también tiene coste, pero es mucho menor si se planifica desde el principio. Una función lenta para contraseñas gasta procesador en cada inicio de sesión, y ese gasto es justo lo que frena a un atacante. Cada token, cada comprobación y cada registro añade trabajo al servidor. Corregir una filtración después cuesta mucho más en tiempo, en dinero y en confianza. Por eso conviene pensar en estas protecciones antes de la primera versión, no después de la primera fuga.

Hay un vínculo entre seguridad y accesibilidad. Un mensaje de error claro y un formulario que explica sus fallos sirven a todas las personas, también a quien usa un lector de pantalla. Y un inicio de sesión que no depende de un gesto difícil deja entrar a más personas sin abrir la puerta a un robot.

Antes de dar un servicio por cerrado, haz una revisión del camino de un dato. Sigue su recorrido desde que entra por el formulario hasta que se guarda y vuelve a salir hacia otra persona. En cada paso pregunta quién lo controla y qué pasa si llega distinto de lo esperado. Esa pasada corta casi todos los fallos que el resto de la lista deja escapar. Hazla con calma, y mejor por escrito.

Para terminar, lleva contigo una sola regla. Lo que llega de fuera es sospechoso hasta que se compruebe, y lo que se guarda, se guarda protegido. Si recuerdas esa frase, ya sabes por dónde empezar ante cualquier decisión de programación en servidor. Repásala en el trayecto de vuelta.
