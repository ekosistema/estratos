---
title: "Usabilidad y accesibilidad · Audioapuntes, parte 2"
description: "Guion de audio de la unidad tres, parte dos: qué exige la norma, cómo se audita, el contraste, los formularios, los atributos de accesibilidad y las métricas."
section: audio
unit: usabilidad
unit_n: 3
kind: audioapuntes
parte: 2
order: 20
duration: "10 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - usabilidad
---

Esta es la segunda parte del audioapunte sobre usabilidad y accesibilidad, la de los procedimientos, los errores frecuentes y el criterio con el que se decide. Empecemos por lo que la norma exige y a quién. La referencia técnica es el conjunto de pautas que publica el consorcio que fija los estándares de la web. Se llaman pautas de accesibilidad para el contenido web, y casi todo el mundo las nombra por sus siglas, doble u ce a ge. Su versión dos coma dos es la base habitual, y el objetivo más pedido es el nivel doble a.

Desde hace años, la normativa europea y su transposición en España obligan a las administraciones públicas a cumplir ese estándar en sus sitios y aplicaciones. Desde dos mil veinticinco, la ley europea de accesibilidad amplía la obligación a buena parte del sector privado, sobre todo a la banca, al comercio electrónico, al transporte y a los servicios de comunicación. Por eso el estándar sirve como guía para cualquiera que diseñe un servicio.

El procedimiento tiene un orden que conviene respetar. Primero se define el alcance, es decir, qué páginas y qué flujos cuentan, como el registro, la compra o la solicitud de cita. Después se pasa una herramienta automática, que detecta una parte de los problemas, como contrastes insuficientes o imágenes sin texto alternativo. Una máquina no entiende el sentido de los botones, así que la revisión manual importa de verdad. Esa revisión empieza siempre con el teclado.

Se recorre la página solo con la tecla tabulador, la tecla intro y las flechas, y se comprueba que el orden tiene sentido y que nada atrapa el foco. Después viene el lector de pantalla, un programa que lee en voz alta lo que hay en la página. En Windows se suele usar el que se llama ene uve de a, en los equipos de Apple viene integrado el lector propio del sistema, y en Android existe otro equivalente. No hace falta dominarlo, pero sí escuchar un formulario entero. Las herramientas de desarrollador del navegador muestran lo que recibe el lector.

Cada hallazgo se anota en un registro con la página, el criterio incumplido, la gravedad y una captura. Ese registro permite después arreglar, volver a medir y justificar el trabajo ante un cliente o una auditoría. Sin registro, la revisión se olvida y el siguiente despliegue reintroduce los mismos fallos.

Dos comprobaciones merecen atención propia porque fallan a menudo. La primera es el contraste: el texto normal necesita al menos cuatro coma cinco a uno frente al fondo, y el texto grande, al menos tres a uno. Los componentes de interfaz, como el borde de un campo o un icono necesario para entender algo, también necesitan tres a uno para distinguirse del fondo. Hay que medirlo con una herramienta y no a ojo, porque el gris claro sobre blanco parece aceptable a quien tiene buena vista y no lo es para muchos. La segunda es el foco visible.

Cuando una persona avanza con el teclado, debe ver siempre dónde está. Eliminar el contorno del foco con un estilo genérico es un error muy común, y arreglarlo cuesta casi nada. Otro fallo frecuente es un menú fijo o una cabecera que tapa el elemento enfocado, de modo que la persona avanza a ciegas.

Los formularios son donde más se pierde la gente, y donde más barato es evitarlo. Cada campo necesita una etiqueta asociada de forma explícita, no un texto suelto junto a la caja, para que el lector anuncie qué se pide. Las instrucciones deben estar antes del campo, no solo en un texto gris de ayuda que desaparece al escribir. Cuando algo falla, el error tiene que decirse con palabras, indicar qué campo es y cómo corregirlo, porque marcar el borde en rojo no basta para quien no distingue el color. Y nunca se debe borrar lo que la persona ya escribió.

Llegamos a los atributos que se dicen a erre i a, abreviatura de atributos para aplicaciones web enriquecidas accesibles. Su función es describir a los lectores lo que un elemento es cuando las etiquetas nativas no bastan. Pensemos en un panel de pestañas, un selector personalizado o un aviso que aparece sin recargar la página. Ahí ayuda mucho: un aviso de estado marcado como región en directo se anuncia sin que la persona tenga que ir a buscarlo. La regla de oro es la más antigua: si existe un elemento nativo que hace lo mismo, se usa ese, porque ya trae el teclado y los estados incorporados.

Empeora cuando se usa para tapar un problema. Poner un papel de botón a un simple contenedor sin hacerlo enfocable con teclado produce algo que parece un botón y no responde al teclado. Un nombre accesible que no coincide con el texto visible confunde a quien usa el control por voz, que pronuncia lo que ve y no encuentra nada. Un atributo mal puesto es peor que ninguno, porque miente con seguridad.

Hay tres errores que aparecen una y otra vez, y que se reconocen por su síntoma. El primero es el carrusel que avanza solo, sin botón de pausa: la persona con teclado no puede llegar al final de la lista y el contenido cambia bajo el cursor. El segundo es el botón sin nombre, como un icono de cerrar que el lector anuncia como botón a secas, sin decir para qué sirve. El tercero es el cuadro emergente que no atrapa el foco ni se cierra con la tecla escape. Así, el foco se queda detrás y la persona cree que la página se ha colgado.

Las pruebas anti robot, o captcha, que solo se resuelven con imágenes dejan fuera a personas ciegas, así que debe existir una alternativa, por ejemplo una verificación por correo. Los tiempos de sesión que caducan sin aviso hacen perder los datos de un formulario largo, y conviene avisar antes y permitir ampliar el tiempo. Hay además un riesgo menos obvio. Los complementos de terceros que prometen arreglar la accesibilidad con un fragmento de código ajeno se ejecutan con acceso a todo lo que la persona escribe, incluidas contraseñas y datos bancarios. Ningún código ajeno hace accesible un sitio; lo que lo hace es el código propio bien escrito.

El coste depende sobre todo de cuándo se detecta el problema. Un fallo de contraste o de etiqueta se corrige en minutos durante el diseño, y puede costar días rehacer un componente si aparece al final. Usar elementos nativos no cuesta nada extra y ahorra mantenimiento, mientras que cada atributo añadido a mano hay que revisarlo cada vez que cambia el componente. Una auditoría externa varía mucho de precio según el tamaño del sitio, así que conviene empezar por las páginas críticas. Y la declaración de accesibilidad, obligatoria en el sector público, debe reflejar lo que de verdad se ha comprobado.

Las pruebas con personas son el paso que más se salta y el que más enseña. Se recluta a personas con discapacidad visual, motora, auditiva y cognitiva, usando sus propias tecnologías, y se les pide que completen tareas reales mientras hablan en voz alta. Conviene observar sin ayudar demasiado, porque cuando alguien se atasca el problema está en el diseño y no en la persona. Las métricas tienen que ser sencillas. La tasa de éxito en cada tarea, el tiempo que tarda, el número de errores y las veces que pide ayuda dicen mucho más que una opinión.

Como medida de conjunto sirve la escala de usabilidad del sistema, que se dice ese u ese, un cuestionario corto de diez preguntas que permite comparar versiones. Para accesibilidad, un buen indicador es cuántos problemas bloqueantes quedan por página, porque un solo botón inaccesible puede impedir una compra entera. Las cifras solo sirven si se repiten en cada versión.

Para cerrar, una regla que se puede recordar: la accesibilidad no es un añadido al final, es la forma de comprobar que la interfaz funciona para todo el mundo. Si solo te llevas una idea, que sea esta. Una herramienta puede decir que una página no tiene errores, pero solo una persona que navega con teclado o con lector puede decir que funciona.
