---
title: "Usabilidad y accesibilidad · Audioapuntes, parte 1"
description: "Guion de audio de la unidad tres, parte uno: la barrera en el diseño, los cuatro principios de la accesibilidad, el foco y la evaluación como método."
section: audio
unit: usabilidad
unit_n: 3
kind: audioapuntes
parte: 1
order: 10
duration: "11 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - usabilidad
---

Estás escuchando la primera parte de la unidad dedicada a la usabilidad y a la accesibilidad. El objetivo de este rato es construir una idea de fondo, un modelo mental que te sirva para mirar cualquier página web con otros ojos. No vamos a memorizar listas de reglas. Vamos a entender por qué una interfaz falla, a quién le duele ese fallo y qué herramientas tenemos para detectarlo a tiempo.

La barrera está en el diseño y no en la persona. Es muy tentador pensar que, cuando alguien no puede usar una web, el problema está en esa persona. Ese diagnóstico suele ser que no ve bien, que no domina el ratón o que no sabe usar el teclado. Esa mirada tiene una trampa, porque deja intacta la página y carga la culpa sobre quien menos puede cambiarla. Un formulario que marca los errores solo con un borde rojo está levantando un muro para quien no distingue ese color, y el muro lo levantó quien diseñó el formulario.

Conviene, por tanto, invertir la pregunta. En lugar de preguntar qué le pasa a esta persona, preguntamos qué le pedimos a la interfaz y si está preparada para responder. La misma barrera afecta a alguien con poca visión, a quien escribe con una mano, a quien mira el móvil al sol o a quien tiene un brazo escayolado. La discapacidad permanente es solo una parte del problema, porque casi todas las limitaciones son temporales o situacionales. Por eso diseñar para la accesibilidad mejora la web para casi todo el mundo.

Para pensar en esas barreras, las pautas internacionales proponen cuatro principios, que son como las patas de una mesa: si falla una, se cae todo. El primero es que la información sea perceptible, es decir, que llegue por algún sentido disponible, porque un texto convertido en imagen o un sonido sin subtítulos la dejan fuera. El segundo es que la interfaz sea operable, de modo que se pueda usar con teclado, con voz o con un interruptor, y no solo con un puntero preciso. El tercero es que sea comprensible, con un lenguaje claro, un comportamiento previsible y errores explicados con palabras. El cuarto es que sea robusta, es decir, que funcione en distintos navegadores y con las tecnologías de apoyo que la gente ya usa.

Un ejemplo sencillo ayuda a fijarlo. Si el texto de un botón es gris claro sobre fondo blanco, puede parecer elegante a una persona con buena vista. Para otra persona, o para cualquiera que mire la pantalla con sol fuerte, resulta sencillamente ilegible. Lo mismo pasa con un carrusel que avanza solo y no se puede detener, porque quien lee despacio lo pierde antes de terminar. La operabilidad exige que cada acción pueda hacerse de más de una forma y que nadie tenga prisa impuesta por la página. Estos detalles parecen menores, pero casi siempre son los que separan una web que funciona de una que solo funciona para algunas personas.

La accesibilidad dice si alguien puede llegar a usar algo, mientras que la usabilidad mide qué tan bien lo consigue. Piensa en ello como en probar un coche: no basta con mirar la carrocería, hay que ver si arranca, cuánto gasta y si el conductor sale contento. Una norma internacional de ergonomía convierte esa idea en tres medidas observables.

La primera es la efectividad, es decir, si la persona logra su objetivo. La segunda es la eficiencia, que mide cuánto esfuerzo y tiempo le cuesta. La tercera es la satisfacción, que recoge cómo se siente al hacerlo. Si alguien tarda diez minutos en comprar una entrada que debería costar dos, la eficiencia falla, aunque al final lo consiga. Por eso la usabilidad no es una opinión sobre si la pantalla es bonita, sino una medida de comportamiento real.

El marcado es la primera tecnología de apoyo que tiene una página, aunque casi nadie lo piense así. Cuando escribes un título con su etiqueta de encabezado, una lista con sus elementos de lista o un botón con su etiqueta de botón, estás describiendo qué es cada cosa. Piensa en el marcado como en el plano de un edificio con cada puerta rotulada, y en el lector de pantalla, un programa que recorre ese plano en voz alta. Si construyes un botón con una etiqueta div y le das estilo para que parezca un botón, el plano dirá que allí hay un bloque de texto sin función. Nada de lo que pintes con estilos le llega a esa persona, pero el significado sí.

Las tecnologías de apoyo son programas y dispositivos que se sitúan entre la persona y la página para adaptarla. Hay lectores de pantalla que leen en voz alta, ampliadores que agrandan el texto, programas de reconocimiento de voz que obedecen órdenes y teclados o pulsadores adaptados. Todos ellos leen la estructura que hay debajo, el marcado, y no la apariencia. Por eso una página bien escrita funciona con ellos sin que nadie tenga que programar nada especial para cada caso.

El foco es la marca que indica qué elemento de la página está activo en ese momento. Quien navega con teclado avanza con la tecla de tabulación de un elemento a otro, y el foco es lo único que le dice dónde está. Piensa en él como el dedo que sigue el renglón cuando lees una lista de la compra en voz baja.

Por eso el foco funciona como un contrato con el teclado. La página promete que todo lo que se puede pulsar se alcanza con la tecla, en un orden que siga la lectura, y que siempre se ve dónde está la marca. Romper ese contrato es grave, porque quitar el contorno del foco sin sustituirlo deja a quien navega sin saber en qué punto está.

Hay dos casos en los que el contrato se rompe con frecuencia. El primero es el orden: si el foco salta del menú superior al pie de página sin pasar por el contenido, la persona se pierde en un laberinto que nadie diseñó. El segundo son las ventanas emergentes: cuando una ventana se abre, el foco debe entrar en ella, mantenerse dentro hasta que se cierre y volver después al punto de partida. Si el foco se queda detrás de la ventana, la persona pulsa a ciegas y no sabe qué está ocurriendo.

Queda el último concepto, que es la evaluación. Piensa en ella como en probarse un pantalón en la tienda, en lugar de mirarlo solo en el escaparate. Las herramientas automáticas de análisis detectan una parte de los problemas, normalmente la más visible, como una imagen sin texto alternativo o un campo de formulario sin etiqueta. Lo que no detectan es si el flujo tiene sentido, si el mensaje de error ayuda o si alguien se pierde a mitad de la compra. Para eso hace falta probar: recorrer la tarea principal solo con el teclado, escuchar la página con un lector de pantalla y observar a personas reales intentando algo sin ayuda.

Una sesión de prueba no necesita un laboratorio. Basta con elegir dos o tres tareas reales, pedir a alguien que las intente en voz alta y no intervenir cuando se atasque. Lo que la persona dice mientras se equivoca vale más que cualquier informe automático, porque muestra dónde se rompe el contrato y qué esperaba encontrar. Si varias personas tropiezan en el mismo punto, el problema es del diseño y no de quienes participaron.

El error más caro es dejar la accesibilidad para el final, como si fuera una capa de pintura que se da cuando la obra ya está terminada. Cada decisión de estructura, de color, de orden de los elementos o de comportamiento al pulsar tiene consecuencias que cuestan mucho de cambiar después. Arreglar el foco de una web terminada puede obligar a rehacer media interfaz, mientras que corregirlo en el boceto cuesta una conversación.

Los cuatro principios dan el mapa y la usabilidad da la medida. El marcado hace de primera tecnología de apoyo, el foco cumple el contrato con el teclado y la evaluación comprueba que todo funciona de verdad. Te llevas una idea que cabe en una frase: la barrera casi siempre está en el diseño y no en la persona, y el diseño se puede corregir.
