---
title: "Documentos web · Audioapuntes, parte 2"
description: "Guion de audio de la unidad uno, parte dos: la caja y el espacio, la rejilla y la fila flexible, el diseño adaptable, los formularios y la publicación."
section: audio
unit: documentos
unit_n: 1
kind: audioapuntes
parte: 2
order: 20
duration: "11 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - documentos
---

Esta es la segunda parte del audioapunte de la unidad uno, dedicada a los documentos web. La primera te dio el modelo mental, y esta baja al oficio: qué se hace, en qué orden, dónde suele fallar y cuánto cuesta equivocarse. Empezamos por la caja y el espacio, porque casi todo lo que se ve en una página depende de ellas. Después veremos la rejilla, la fila flexible, el diseño adaptable, los formularios, la publicación y los errores más caros de todos.

Todo elemento de una página es una caja. Tiene un contenido en el centro, un relleno que lo separa de su propio borde, el borde en sí, y un margen que lo separa de sus vecinos. Conviene imaginar el relleno como el aire dentro de un sobre y el margen como la distancia entre dos sobres. Si no se indica nada, el navegador coloca las cajas en flujo normal, de modo que cada bloque ocupa una línea entera y se apila debajo del anterior.

Los elementos en línea, en cambio, se sientan uno al lado de otro, como palabras en un renglón, y ocupan solo el espacio que necesita su texto. Por eso un enlace puede convivir dentro de una frase sin partirla en dos. Cuando se quiere otra disposición, hay que decírselo al navegador mediante una propiedad de disposición. Ahí entran las dos herramientas modernas para colocar piezas, que son la rejilla y la fila flexible.

La fila flexible coloca elementos en una sola dirección, de izquierda a derecha o de arriba abajo, y reparte el espacio sobrante entre ellos. Va muy bien para una barra de navegación, una fila de botones o una tarjeta con icono y texto. La rejilla, que en inglés se llama grid, define filas y columnas a la vez, y sirve para la estructura general de la página. La regla práctica es sencilla: fila flexible para una dimensión, rejilla cuando hay que controlar dos.

En el oficio, el orden importa tanto como la herramienta. Primero se escribe el contenido con etiquetas que dicen qué es cada parte, como section para una sección, nav para la navegación o main para el contenido principal. Después se aplican la caja y el espacio. Solo al final se coloca todo con rejilla o con fila flexible. Hacerlo al revés obliga a deshacer decisiones, y eso casi siempre sale caro.

El diseño adaptable consiste en que la misma página se vea bien en una pantalla estrecha de teléfono y en un monitor ancho. Para que eso funcione, el documento necesita una etiqueta meta en su encabezado que pida al navegador ajustar la ventana de visualización al ancho real del aparato. Esa ventana se llama viewport en inglés, y sin la indicación muchos teléfonos muestran la página como si fuera un escritorio diminuto. Las reglas que cambian la disposición según la anchura se escriben como consultas de medios, o media queries.

Los puntos de ruptura son las anchuras en las que la disposición cambia. El error habitual es elegirlos según marcas de dispositivo, como tal teléfono o tal tableta, porque los aparatos cambian cada año. Lo sensato es mirar el propio contenido. Se estira la ventana despacio y se anota el momento en que una tarjeta se descoloca, un título se parte mal o una lista se vuelve ilegible. Ese es el punto de ruptura, y no una cifra copiada de cualquier tabla de internet.

Los formularios son donde más se nota si una página se ha hecho con cuidado. Una persona que no usa ratón debe poder llegar a cada campo con la tecla tabulador, en el mismo orden en que lee la página. Cada campo necesita una etiqueta label, que en castellano es un rótulo, asociada de forma explícita. Así el lector de pantalla dice el nombre del campo y no se limita a leer una casilla vacía. Y el foco, ese marco que indica dónde está el cursor del teclado, nunca debe quitarse.

Los mensajes de error importan igual. Deben decir qué campo falla y cómo se arregla, y estar unidos a ese campo para que el lector de pantalla los anuncie a la vez. No conviene marcar un error solo con el color rojo, porque una persona con daltonismo puede no distinguirlo. Y el tipo correcto de campo, como el de correo electrónico o el de fecha, hace que el teclado del teléfono muestre las teclas adecuadas. Un formulario que obliga a rellenar de nuevo todo tras un error hace que la gente se marche.

Antes de publicar, la página necesita sus metadatos, que son datos sobre la página y no contenido visible para el lector. El más importante es el título del documento, que aparece en la pestaña del navegador y en los resultados de búsqueda. Después viene la descripción, una frase breve que resume la página para quien decide si hacer clic. También hay que declarar el idioma del documento, para que los lectores de pantalla pronuncien bien cada palabra.

Otro bloque de metadatos controla la tarjeta de vista previa que aparece cuando alguien comparte el enlace en una red social. Sin esas etiquetas meta, la red inventa una vista previa pobre o no muestra imagen alguna. Conviene comprobar también que la página tiene un único encabezado principal, y que cada enlace tiene un texto que describe su destino. Un enlace que dice aquí no le sirve a nadie que navegue con voz. Publicar bien es repasar esta lista antes de que llegue la gente.

Ahora, los errores más caros, y el primero es maquetar con tablas. Una tabla sirve para datos en filas y columnas, pero durante años se usó para colocar la página entera, con celdas hechas para los márgenes. Eso confunde al lector de pantalla, que anuncia cada celda como si fuera un dato, y casi nunca se adapta a una pantalla estrecha. Cuando un proyecto hereda esa maquetación, cada cambio cuesta el doble.

El segundo error es el contrario, poner una etiqueta div para todo. Una página hecha solo con divs se ve bien, pero no dice nada a quien no la ve. El navegador no sabe qué es la cabecera, qué es la navegación ni cuál es el contenido importante. Eso perjudica a la accesibilidad, a los buscadores y a cualquiera que tenga que mantener el código después. Lo barato es usar etiquetas semánticas desde el principio, es decir, etiquetas que describen el papel de cada bloque.

Hay un tercer error, menos famoso pero igual de frecuente. Consiste en fijar anchuras exactas en píxeles a todo, de modo que el contenido se sale por la derecha en cuanto la ventana cambia. El síntoma se reconoce enseguida. En un teléfono aparece una barra de desplazamiento horizontal que nadie pidió, y el texto se corta en mitad de una palabra. La corrección es usar anchuras relativas y dejar que el contenido ocupe el espacio disponible.

Hablemos de seguridad, que en maquetación parece lejana pero no lo es del todo. Todo lo que escribe el usuario en un formulario es un dato no confiable. La validación en el navegador ayuda a la persona, pero no protege nada, porque cualquiera puede saltársela con una herramienta sencilla. La comprobación de verdad se hace en el servidor. Y nunca conviene insertar en la página texto del usuario como si fuera código. Eso abre la puerta a la inyección de código, lo que en siglas es equis ese ese.

La accesibilidad y el coste van de la mano. Una página accesible cuesta menos mantener, se encuentra mejor y, en muchos países, las webs públicas tienen obligaciones legales al respecto. El coste más alto, sin embargo, aparece tarde, el día en que hay que rehacer una maquetación entera porque se construyó con tablas o con divs sin nombre. Además, cada tipografía y cada imagen pesada añade tiempo de carga, y en un teléfono con cobertura floja ese tiempo se nota de verdad. Una página lenta y confusa pierde visitas, y cada visita perdida es dinero.

Para terminar, una regla que se pueda recordar. Primero el contenido con etiquetas que dicen qué es, después la caja y el espacio, luego la rejilla o la fila flexible, y al final la prueba con teclado y con una pantalla estrecha. Si una página supera esos cuatro pasos, casi todo lo demás se arregla con poco esfuerzo. Esa es la idea que conviene llevarse de esta unidad.
