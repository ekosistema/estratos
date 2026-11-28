---
title: "Componentes y multimedia · Audioapuntes, parte 1"
description: "Guion de audio de la unidad dos, parte uno: el navegador como entorno de programación, el árbol del documento, los eventos, el ámbito y los módulos."
section: audio
unit: guion
unit_n: 2
kind: audioapuntes
parte: 1
order: 10
duration: "9 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - guion
---

Empezamos la unidad dos, la de componentes y multimedia, y antes de hablar de piezas conviene entender el lugar donde viven. Esta es la parte uno de dos, y en ella construimos el modelo mental sobre el que descansa todo lo demás. Como vas a escucharlo andando o en el transporte público, no hay pantalla que sirva de apoyo, así que describiré cada idea con una imagen que puedas guardar en la cabeza. Empecemos por el terreno.

Lo primero es el navegador. Mucha gente lo ve como una ventana para mirar páginas, pero para quien programa es un entorno de ejecución. Es decir, un lugar donde un programa puede arrancar, reaccionar a lo que hace la persona usuaria y cambiar lo que se ve. Una página web no es un fichero que se muestra tal cual. Llega escrita en lenguaje ele hache te eme ele, que describe la estructura, y el navegador la lee, la interpreta y la mantiene viva mientras la pestaña esté abierta. Esa diferencia es la base de todo lo que sigue.

El núcleo de esa pieza viva es el árbol del documento. Imagínalo como un árbol genealógico, con un elemento raíz del que cuelgan otros, cada uno con sus hijos, y con nodos que saben quién es su padre. Cada etiqueta de la página, sea la etiqueta div, la etiqueta section o la etiqueta span, se convierte en un nodo de ese árbol. Cuando el programa necesita cambiar algo, no toca el texto original, sino el árbol que el navegador tiene en memoria, que es la copia con la que trabaja de verdad.

Eso convierte al árbol en una estructura viva. Si añadimos un nodo, aparece en pantalla. Si quitamos uno, desaparece con él todo lo que colgaba de él, porque los hijos se van con el padre. Además, el navegador recalcula el diseño cada vez que algo cambia, así que cada modificación tiene un coste. Un error muy frecuente es creer que el fichero original cambia cuando el programa modifica la página. No cambia. El fichero sigue igual, y lo que se transforma es la copia viva que el navegador mantiene en memoria.

Ahora, los eventos. Un evento es un aviso que el navegador emite cuando ocurre algo: alguien pulsa un botón, escribe una letra, mueve el ratón o termina de cargarse una imagen. Para escuchar ese aviso, el programa registra una función que se llama manejador, y se compromete a reaccionar cuando llegue. Por eso decimos que el evento es un contrato. Quien emite no sabe qué hará el que escucha, y quien escucha no necesita saber quién emitió el aviso, solo que el aviso tiene una forma conocida. Lo importante es que el contrato no depende de quién esté al otro lado.

El contrato tiene un detalle que conviene dominar, y es el burbujeo. Cuando ocurre un evento sobre un elemento concreto, el aviso sube por el árbol, desde ese elemento hasta la raíz, pasando por cada uno de sus ancestros. Es parecido a una noticia que sube de planta en planta en un edificio, y cualquier piso puede escucharla. Esto permite colocar un único escuchador en un contenedor común y atender a muchos hijos a la vez, algo muy útil cuando la lista crece o cuando se añaden elementos nuevos después. También permite cortar la subida si el manejador decide que ya no debe seguir.

Hablemos del lenguaje. El que se ejecuta en el navegador es jota ese, y es el lenguaje que el navegador entiende sin que haya que instalar nada más. Se ejecuta mientras la página vive, así que puede leer el árbol, cambiarlo y responder a los eventos. Conviene recordar que no es lo mismo que el lenguaje de marcado, que solo describe, porque este sí actúa. Tiene una forma de pensar basada en funciones, que son piezas de código que se pueden guardar en variables, pasar a otras funciones y devolver como resultado. Esa flexibilidad es potente, pero también es fuente de sorpresas, sobre todo para quien viene de lenguajes más rígidos.

Lo siguiente es el ámbito. El ámbito es la zona del código donde una variable existe y se puede usar. Piensa en las habitaciones de una casa: lo que está guardado en un cuarto no se ve desde otro, salvo que haya una puerta abierta. Una variable declarada dentro de una función vive en el ámbito de esa función y desaparece cuando la función termina. Una variable declarada fuera de cualquier función queda en el ámbito global, que es como la sala común de la casa, y allí cualquiera puede tocarla, lo cual suele ser una mala idea.

De ahí sale el cierre, uno de los conceptos más útiles y más mal explicados. Una función creada dentro de otra recuerda las variables del ámbito donde nació, aunque la función exterior ya haya terminado. Es como si la función llevara una mochila con lo que necesita para trabajar. Eso permite guardar estado privado sin recurrir a variables globales. Un ejemplo típico es un contador que nadie puede tocar directamente, salvo a través de las funciones que el propio contador expone. Así se protege el dato y se controla quién lo modifica.

Por último, los módulos. Un módulo es un fichero con su propio ámbito, que decide qué le ofrece al exterior y qué se queda para sí. Lo que ofrece se exporta, y quien lo necesita lo importa desde otro fichero. Es como una pieza de mobiliario con cajón oculto: por fuera se ve la superficie que el fabricante quiso dejar a la vista, y lo de dentro queda protegido. Esta separación evita que un fichero pise las variables de otro, y hace que el proyecto sea más fácil de mantener cuando crece. Gracias a eso, varias personas pueden trabajar en el mismo proyecto sin pisarse.

El error más caro de todo esto es tratar el navegador como un lugar pasivo y el código como algo que corre una sola vez, en orden, de arriba abajo. En una página viva, los eventos llegan cuando quieren, el árbol cambia mientras tanto, y un escuchador registrado dos veces sigue ahí aunque ya no haga falta. Ese supuesto produce fallos que solo aparecen al interactuar, cuando la persona usuaria hace algo que nadie previó, y que luego cuestan horas de depuración. Conviene preguntarse siempre cuándo ocurre cada cosa y quién la escucha.

Para cerrar, la idea que hay que llevarse es esta. El navegador es un entorno vivo, el documento se representa como un árbol, los eventos son contratos que suben por ese árbol, y el código se organiza con ámbitos, cierres y módulos. Si tienes claro quién emite un aviso, quién lo escucha y dónde vive cada variable, la mayor parte de los errores se vuelven visibles antes de llegar a las personas que usan la página. En la parte dos veremos cómo se aplica todo esto en el oficio diario.
