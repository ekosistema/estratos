---
title: "Componentes y multimedia · Audioapuntes, parte 2"
description: "Guion de audio de la unidad dos, parte dos: la asincronía, pedir datos por la red, el mismo origen, el estado, la multimedia y los componentes."
section: audio
unit: guion
unit_n: 2
kind: audioapuntes
parte: 2
order: 20
duration: "10 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - guion
---

Esta es la segunda parte del audioapunte de la unidad dos, dedicada a los procedimientos, los errores típicos, la seguridad, el coste y el cierre. Empecemos por una norma que conviene grabarse, y es que en la web casi todo es asíncrono. Eso significa que la página no se detiene a esperar, sino que pide un dato, sigue atendiendo al usuario y reacciona cuando el dato llega. Si una operación tarda, el resto de la interfaz debe seguir viva. Pensar así cambia la forma de escribir cada función, porque el código ya no solo tiene que ser correcto, también tiene que saber esperar.

Para gestionar esa espera, el lenguaje usa promesas. Una promesa es un objeto que representa un valor que todavía no existe, pero que existirá más adelante o fallará. Puedes imaginarla como el resguardo de un pedido en un restaurante, que no te da la comida pero sí te dice qué te corresponde. Cuando la promesa se cumple, se ejecuta lo que hay que hacer con el resultado, y cuando falla, se ejecuta el camino del error. La palabra clave await, que en español significa esperar, permite leer ese código de arriba abajo, aunque por debajo siga siendo asíncrono.

Para pedir datos por la red se usa fetch, que significa algo así como traer, y devuelve una promesa de la respuesta. La trampa más extendida es que fetch solo protesta si no logra llegar al servidor, por ejemplo cuando no hay conexión. Si el servidor responde con un error cuatrocientos cuatro o con un error quinientos, fetch lo da por bueno y la promesa se cumple igual. Por eso hay que comprobar la propiedad ok, que indica si la respuesta fue correcta, antes de leer el contenido, o la pantalla mostrará datos inexistentes sin aviso.

La respuesta llega como texto, así que hay que convertirla en objeto con la función de análisis de jotasón, el formato de datos más habitual en las respuestas. Si ese texto no es válido, el fallo aparece en otro punto del código, lejos de su origen. El procedimiento seguro envuelve la petición en un bloque de control de errores, captura el fallo y muestra un mensaje comprensible. Ninguna petición debe quedarse sin camino de error. Un error que no avisa es el peor, porque el usuario no sabe si debe esperar o marcharse.

Conviene además seguir un orden fijo, porque así se evitan muchos problemas. Primero se decide qué datos hacen falta y dónde vive cada uno. Después se dibujan los estados posibles, carga, vacío, error y éxito. Luego se conecta la petición, y solo al final se pinta el resultado. Quien empieza por pintar y deja los estados para el final acaba con una pantalla que solo funciona cuando todo va bien.

Cuando una pantalla necesita varios datos, conviene pedirlos a la vez y no uno detrás de otro, porque las esperas se suman. Existe una función que espera a que todas las promesas se resuelvan juntas, y si una sola falla, el conjunto se trata como fallido. Por eso hay que decidir antes qué mostrar en ese caso, si lo que sí llegó o un aviso general. Esa decisión conviene tomarla al diseñar la pantalla, no después, cuando ya haya usuarios quejándose.

El navegador considera que dos direcciones son del mismo origen cuando comparten protocolo, dominio y puerto. Si tu página pide datos a otro origen, el navegador bloquea por defecto la lectura de la respuesta. La razón es proteger al usuario, porque sin esa barrera cualquier página abierta en otra pestaña podría leer tu correo usando tu sesión. Cuando de verdad hay que hablar con otro origen, el servidor debe declarar que lo permite, mediante un mecanismo llamado CORS, que se deletrea ce o erre ese. Un bloqueo de este tipo aparece en la consola del navegador, casi siempre como un fallo de red y no como un dato vacío.

Otra decisión es dónde vive el estado, es decir, los datos que cambian mientras se usa la aplicación. La norma es guardar cada dato en un único sitio y que el resto lo consulte. Lo que pertenece al servidor, como el stock de un producto, se pide al servidor cada vez que hace falta. Lo que pertenece a la interfaz, como saber si un desplegable está abierto, vive en el componente que lo dibuja. Lo que debe sobrevivir a una recarga, como la preferencia de idioma, puede ir al almacenamiento local del navegador, y copiar el mismo dato en tres sitios es el error típico.

Hay tres errores típicos que se repiten en casi todos los proyectos. El primero es olvidar el estado de carga, de modo que el usuario pulsa, no ve nada y vuelve a pulsar, y el formulario se envía dos veces. El segundo es no controlar el orden de las respuestas, así que la pantalla puede mostrar el resultado de una búsqueda anterior. El tercero es olvidar el estado vacío y el de error, así que una lista sin elementos parece una página rota. El síntoma común es el silencio, nada parece fallar y, aun así, nada funciona.

Pasemos a la multimedia, que también tiene su procedimiento. Cada imagen necesita un texto alternativo que describa su función, que no siempre es describir lo que se ve. Un vídeo necesita subtítulos, y un audio necesita una transcripción escrita, porque quien no oye no tiene otra vía de acceso. No conviene reproducir sonido automáticamente, y los controles deben poder manejarse solo con el teclado. Antes de dar la página por buena, hay que probarla sin ratón y con un lector de pantalla, que lee en voz alta lo que hay en ella.

Para organizar todo esto se usan componentes, que son piezas reutilizables con su estructura, su aspecto y su estado. Una tarjeta de producto recibe sus datos por propiedades y se dibuja igual en el listado que en la ficha, así que el cambio se hace en un solo lugar. El procedimiento consiste en dibujar primero el componente con datos fijos, conectarlo después a la petición y, por último, cubrir sus estados de carga, vacío y error. Un componente bien hecho encaja con otros sin pedirles cambios, como una pieza de construcción. Así cada pieza se puede probar sola antes de unirla con las demás.

La pregunta de criterio es si hace falta un marco, y a menudo no hace falta. Un marco es una biblioteca grande que organiza componentes, estado y rutas, y exige un proceso de construcción, dependencias y formación del equipo. Si la página es un folleto o un formulario con dos interacciones, basta con ele hache te eme ele, la hoja de estilos en cascada y un poco de jota ese, y la página será más rápida y más fácil de mantener. Cada marco añade peso que descarga el usuario, actualizaciones que atender y vulnerabilidades que vigilar. Se justifica cuando hay mucho estado compartido y muchas pantallas, no por moda.

En seguridad, todo lo que llega de la red es dato no confiable, aunque venga de tu propio servidor. Nunca lo insertes como si fuera código de la página, porque quien consiga colar una etiqueta en ese texto ejecutaría su código en tu web. Ese ataque, cuyas siglas se leen equis ese ese, consiste en colar código en la página, y se previene tratando el texto como texto. En cuanto al coste, cada petición, cada imagen pesada y cada vídeo que arranca solo consume tiempo y datos del usuario, que a veces paga por megabyte en el móvil. Por eso se piden solo los datos necesarios y se cargan las imágenes cuando hacen falta.

Para cerrar, conviene recordar una regla. Toda pantalla que depende de la red debe saber decir cargando, vacío o error, y cada dato debe vivir en un único sitio. Si cumples esas dos cosas, el resto del oficio se apoya en ellas, y el marco, cuando hace falta, solo organiza lo que ya está bien pensado. Lo que hay que llevarse es esto: la red siempre tarda y a veces falla, y el código tiene que estar preparado para ambas cosas antes de que aparezcan.
