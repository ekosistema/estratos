---
title: "Documentos web · Audioapuntes, parte 1"
description: "Guion de audio de la unidad uno, parte uno: qué es un documento web, el camino de una petición hasta la pantalla y por qué la semántica decide todo lo demás."
section: audio
unit: documentos
unit_n: 1
kind: audioapuntes
parte: 1
order: 10
duration: "10 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - documentos
---

Esta es la primera parte del audioapunte de la unidad uno, dedicada a los documentos web. Durante los próximos minutos vamos a pensar en qué es realmente una página que se abre en el navegador, sin tocar todavía ninguna herramienta. Si esta idea queda clara, el resto del recorrido encaja solo. No hace falta memorizar nada a la primera. Basta con escuchar con calma y quedarse con el modelo.

Una página web no es un dibujo. Es un texto, un fichero de caracteres que cualquiera puede leer, y que lleva marcas para indicar qué es cada trozo. Ese lenguaje de marcas se llama ele hache te eme ele, que viene de lenguaje de marcado de hipertexto. Cada marca es una etiqueta, y el conjunto de etiquetas forma el marcado. La analogía más útil es una lista de la compra escrita a mano, con títulos subrayados y casillas para marcar lo comprado.

Cuando escribes un título entre una etiqueta de apertura y otra de cierre, no solo cambias el tamaño de la letra. Le estás diciendo a cualquier programa que ese trozo de texto es un título. Un lector humano lo entiende sin pensar, porque ve el subrayado. Un programa necesita que la estructura esté escrita de forma explícita, y eso es exactamente lo que hace el marcado. Por eso el marcado significa algo, y no solo sirve para decorar.

Ahora sigamos el camino de una petición, desde que escribes una dirección hasta que ves la pantalla. Primero, el navegador traduce el nombre del sitio a una dirección de la red, con un servicio que se llama de ene ese, sistema de nombres de dominio. Después abre una conexión con el servidor y pide el documento usando hache te te pe, el protocolo que es la lengua común de la web. Cada paso puede fallar, y cada fallo tiene su propio síntoma.

El servidor responde con un código de estado. Doscientos significa que todo ha ido bien y que aquí tienes el documento. Cuatrocientos cuatro significa que la página no existe, y es el error que todos hemos visto alguna vez. Es parecido a enviar una carta por correo: el sobre es la red, la respuesta dice si lo pedido existe, y el contenido llega en el orden en que fue escrito.

Cuando el documento llega, el navegador lo lee de arriba abajo y construye una estructura interna en forma de árbol. Ese árbol se llama de o eme, modelo de objetos del documento, y cada etiqueta pasa a ser un nodo con su lugar y sus relaciones. Mientras lee, el navegador encuentra referencias a la hoja de estilos en cascada y a programas escritos en jota ese, y los pide también al servidor. Solo cuando tiene todo, calcula dónde va cada cosa y pinta la pantalla.

Todo esto ocurre en fracciones de segundo, pero conviene entenderlo como una cadena. Si el servidor responde mal, el navegador no tiene nada que pintar. Si la hoja de estilos llega tarde, la página puede verse sin formato durante un instante. Y si el marcado está mal construido, el árbol que sale de él será confuso, y todo lo que dependa de ese árbol heredará la confusión, incluidos los lectores de pantalla y los buscadores.

Ahora llegamos a la idea central de la unidad, que es la semántica. Semántica significa significado. Un documento semántico elige cada etiqueta por lo que el contenido es, y no por cómo queremos que se vea. El bloque principal se marca como principal, la navegación como navegación y un artículo como artículo. Así la estructura describe el contenido de forma honesta, y no depende de que alguien la haya pintado bien.

Piensa en quién se beneficia de esto. Una persona que usa un lector de pantalla, un programa que lee en voz alta lo que hay en la página, puede saltar de encabezado en encabezado y entrar directamente a la zona que le interesa. Sin semántica tiene que escucharlo todo en orden, como si la página fuera una lista sin títulos. El buscador hace algo parecido: entiende cuál es el titular, cuál es secundario y cuál es relleno, y ordena la importancia según eso.

Compara dos maneras de marcar la misma cabecera. En la primera se usa una etiqueta div con una clase que dice cabecera. En la segunda se usa la etiqueta de cabecera que el lenguaje ya ofrece para ese fin. Visualmente son idénticas, pero la segunda ya dice algo y la primera no dice nada. La etiqueta div es una caja anónima. Sirve para agrupar, no para explicar lo que contiene.

Esto nos lleva a una separación que conviene tener grabada, estructura frente a presentación. La estructura es lo que el documento es. La presentación es cómo se ve. El marcado se ocupa de la primera, y la hoja de estilos de la segunda. Piensa en un libro. El texto y sus capítulos son la estructura, mientras que el tamaño de letra y los márgenes de la edición son la presentación. Una misma novela puede editarse en bolsillo o en tapa dura sin reescribirla.

Mezclar ambas cosas tiene un coste. Si el aspecto vive dentro del contenido, cambiar el diseño exige tocar el texto, y el texto se vuelve difícil de reutilizar en otro sitio, en otro formato o para otra persona. Si la estructura está limpia, el mismo contenido puede pintarse de muchas formas, o escucharse, o indexarse, sin que nadie tenga que rehacerlo desde cero.

Y aquí entra la cascada. Una página suele tener varias reglas de estilo que apuntan al mismo elemento. Un párrafo puede recibir un color de la hoja principal, otro de un tema visual y otro de una regla escrita con prisa en mitad del proyecto. El navegador tiene que elegir cuál gana, y lo hace con un criterio fijo. Primero mira si alguna regla lleva la palabra importante. Después compara la especificidad, es decir, lo concreta que es cada regla. Solo si empatan mira el orden en que se escribieron.

Por eso gana una regla y no otra. Una regla que apunta a un identificador concreto pesa más que una que apunta a todos los párrafos de la página. Una regla que apunta a una clase pesa más que una que apunta a una etiqueta. Y una regla escrita más abajo, con la misma fuerza, sustituye a la anterior. Entender este orden evita horas de frustración. Cuando un color no cambia, casi nunca es que el estilo esté roto. Casi siempre es que otra regla más específica lo está ganando.

El error más caro de esta unidad es usar la cascada como parche. Alguien pone importante en una regla porque no le sale, otra regla necesita importante para ganarla, y el proyecto se convierte en una carrera de fuerza en la que nadie sabe ya qué manda. Ese error se suma al primero, el de maquetar con cajas anónimas. El resultado se ve bien, pero el lector de pantalla no sabe qué hay en la página, el buscador tampoco, y mantenerlo cuesta cada vez más.

Para llevarte una idea, quédate con esta. Un documento web es un texto con marcas que dicen qué es cada parte. La semántica elige esas marcas por su significado, para que las personas y los programas entiendan el contenido. La hoja de estilos decide cómo se ve. Cuando dos reglas compiten, gana la más específica, y si empatan, gana la última escrita. Escribe primero la estructura y después el aspecto, y no al revés.
