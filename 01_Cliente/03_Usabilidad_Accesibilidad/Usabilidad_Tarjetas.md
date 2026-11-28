---
title: "Usabilidad y accesibilidad · Tarjetas de repaso"
description: "Cuarenta y ocho tarjetas para repasar el marco legal, las pautas de contenido, los formularios, el teclado, ARIA, la auditoría y las métricas de usabilidad, con una respuesta corta cada una."
section: cliente
unit: usabilidad
unit_n: 3
kind: tarjetas
order: 70
revision: 2026-11
estado: borrador
tags:
  - accesibilidad
  - usabilidad
  - tarjetas
---

# Usabilidad y accesibilidad · Tarjetas de repaso

Tapa la columna de respuesta y contesta cada pregunta en voz alta, con tus palabras, antes de comprobarla.

**Calendario.** Marca como fallada toda tarjeta en la que dudes, aunque reconozcas la respuesta al leerla. Repasa las falladas de cada sesión a 1, 3, 7 y 14 días, según el [calendario de repaso](../../00_Indice/Ruta_de_aprendizaje.md), y si fallas una, vuelve a empezar por el día 1.

## Marco legal y normas

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué WCAG (pautas de accesibilidad para el contenido web) 2.2 es la referencia vigente? | Porque es la versión actual de las pautas, publicada en 2023 como recomendación del W3C, y añade criterios sobre foco y tamaño de objetivo. |
| ¿Cuándo se aplica el Real Decreto 1112/2018? | Cuando el titular del sitio o de la aplicación es una administración pública o un organismo del sector público. |
| ¿Por qué la Directiva europea 2019/882 afecta a empresas privadas? | Porque fija requisitos de accesibilidad para productos y servicios de consumo, como banca, comercio electrónico o transporte, aplicables desde 2025. |
| ¿Qué es la declaración de accesibilidad? | Documento público que indica el grado de cumplimiento, el contenido no accesible y cómo pedir una alternativa. |
| ¿Cuál es la diferencia entre sector público y privado en la declaración? | El público la publica con un formato y un mecanismo de reclamación fijados por ley; el privado la ofrece según las obligaciones de la directiva europea. |
| ¿Qué relación tiene EN 301 549 con WCAG? | Traslada los criterios de WCAG a requisitos de compra de productos y servicios TIC (tecnologías de la información y la comunicación) en Europa, en su versión de 2021 [comprobar]. |
| ¿Por qué el nivel AA es el exigido y no el A? | Porque las normas de referencia piden AA, y el nivel A deja barreras graves sin resolver. |
| ¿Cuándo es obligatorio ofrecer un mecanismo de reclamación? | Siempre que se publica la declaración de accesibilidad, porque la norma exige una vía para avisar de barreras y recibir respuesta. |

## Principios y pautas de contenido

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué POUR (perceptible, operable, comprensible y robusto) se resume en cuatro preguntas? | Perceptible: ¿lo veo u oigo? Operable: ¿lo manejo? Comprensible: ¿lo entiendo? Robusto: ¿lo leen las ayudas técnicas? |
| ¿Por qué el texto alternativo depende de la función de la imagen? | Porque una imagen que enlaza debe decir adónde lleva, y una decorativa no debe decir nada. |
| ¿Cuándo basta un contraste de 3 a 1? | Solo en texto grande, de 18 puntos o 14 en negrita; el texto normal exige cuatro y medio a uno. |
| ¿Por qué no quitar el contorno de foco con `outline: none`? | Porque es la única señal de dónde está quien navega con teclado, y si se quita hay que poner otra igual de visible. |
| ¿Cuándo debe el orden de tabulación seguir al orden visual? | Siempre, porque quien navega con teclado recorre el DOM (modelo de objetos del documento) y, si no coincide con lo que ve, se pierde. |
| ¿Cuándo hacen falta subtítulos en un vídeo? | Siempre que haya voz o información sonora, también en directo, porque no todas las personas oyen el audio. |
| ¿Por qué ofrecer transcripción además de subtítulos? | Porque permite leer todo el audio a su ritmo, con los sonidos y las pausas que los subtítulos no recogen. |
| ¿Cuándo respetar `prefers-reduced-motion`? | Siempre que haya animaciones largas, desplazamientos o parpadeos, porque quien lo activa puede marearse con el movimiento. |

## Formularios y errores

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué cada etiqueta debe estar ligada a su campo? | Para que el lector anuncie el nombre al enfocarlo y el clic sobre el texto active el control. |
| ¿Cuándo mostrar el error junto al campo y no solo arriba? | Casi siempre junto al campo, ligado con `aria-describedby`; en formularios largos, además, un resumen arriba con enlaces a cada campo. |
| ¿Por qué el error no puede expresarse solo con el color rojo? | Porque quien no distingue el rojo no lo ve, y el texto debe decir qué falta y cómo corregirlo. |
| ¿Cuándo mover el foco al resumen de errores? | Tras un envío fallido, para que el lector sepa que algo salió mal y llegue al primer mensaje. |
| ¿Por qué usar `autocomplete` en los datos personales? | Porque el navegador rellena nombre, dirección o correo, lo que ayuda a quien tiene dificultad motriz o cognitiva al escribir. |
| ¿Qué exigencia tiene un captcha de imágenes? | Excluye a personas ciegas, así que siempre debe existir una alternativa que no dependa de la vista. |
| ¿Por qué el envío debe ser un `button` y no un `div` con clic? | Porque el `button` recibe foco y responde a Intro y Espacio, mientras que el `div` no hace nada desde el teclado. |
| ¿Cuándo usar `inputmode` en un campo? | Cuando el teclado del móvil debe mostrar cifras o arroba, sin cambiar lo que el campo acepta. |

## Teclado y foco

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué un `div` con clic no es un botón? | Porque no recibe foco, no responde a Intro ni a Espacio, y el lector no lo anuncia como acción. |
| ¿Cuándo añadir un enlace de salto al contenido? | Al inicio de cada página con cabecera repetida, para saltar el menú sin pulsar el tabulador decenas de veces. |
| ¿Cuándo atrapar el foco dentro de un diálogo? | Solo en un diálogo modal abierto, y siempre con Escape para cerrarlo. |
| ¿Por qué devolver el foco al botón que abrió el diálogo? | Para que quien usa teclado siga donde estaba y no tenga que volver a recorrer la página. |
| ¿Cuándo usar `:focus-visible` en vez de `:focus`? | Cuando se quiere el contorno solo al navegar con teclado, sin marcar el elemento tras un clic de ratón. |
| ¿Por qué el área de pulsación debe medir al menos 24 píxeles? | Porque los objetivos pequeños son difíciles de acertar con el dedo o con un puntero poco preciso (criterio 2.5.8 de WCAG 2.2). |
| ¿Cuándo evitar los atajos de una sola tecla? | Cuando el usuario de voz o el de lector los dispara sin querer, por eso deben poder desactivarse o cambiarse. |
| ¿Por qué un `tabindex="0"` no convierte un `div` en botón? | Porque da foco pero no comportamiento: el lector no sabe que es un botón y Intro no hace nada. |

## ARIA y semántica

| Pregunta | Respuesta |
| --- | --- |
| ¿Cuándo usar ARIA (aplicaciones de Internet enriquecidas accesibles)? | Solo cuando no hay un elemento nativo que sirva, porque ARIA cambia lo que se anuncia pero no lo que el elemento hace. |
| ¿Por qué un `aria-label` puede empeorar un enlace? | Porque sustituye el texto visible, y quien habla con la voz pide el enlace por lo que ve y no lo encuentra. |
| ¿Cuándo usar `aria-live`? | Cuando un cambio aparece sin que el usuario lo pida, como un contador de resultados o un aviso de carrito. |
| ¿Por qué `role="button"` sobre un `a` no basta? | Porque cambia el anuncio, pero no añade el comportamiento: el enlace no responde a la barra espaciadora como lo haría un botón. |
| ¿Cuándo usar `aria-expanded` en un menú? | Cuando el control despliega y pliega contenido, para que el lector diga si está abierto o cerrado. |
| ¿Por qué `aria-hidden="true"` sobre algo enfocable es un error? | Porque el usuario recibe el foco en algo que el lector no anuncia, y queda sin saber qué es. |
| ¿Cuándo usar `aria-describedby` en un campo? | Cuando el campo necesita una explicación extra, como el formato de una fecha o el texto de un error. |
| ¿Por qué repetir `role="navigation"` en un `nav` sobra? | Porque el elemento ya tiene ese papel, y repetirlo ni aporta ni arregla nada. |

## Auditoría y usabilidad

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué una herramienta automática no basta para auditar? | Porque solo detecta fallos medibles, como un `alt` ausente, y no juzga si el texto alternativo tiene sentido. |
| ¿Cuándo revisar una página solo con el teclado? | En cada plantilla nueva, porque sin ratón se ven el orden de foco, las trampas y los controles inalcanzables. |
| ¿Por qué revisar también con el árbol de accesibilidad? | Porque muestra lo que recibe la tecnología de apoyo: nombre, rol y estado de cada elemento. |
| ¿Cuándo basta un muestreo de páginas? | Cuando el sitio es grande: se revisan páginas de cada plantilla, incluidas las de formularios y las de error. |
| ¿Por qué quien diseña no es buen evaluador de su propia interfaz? | Porque ya sabe qué significa cada etiqueta y no tropieza donde tropieza quien llega por primera vez. |
| ¿Cuándo bastan cinco usuarios en una prueba? | Cuando el objetivo es encontrar los problemas graves de una ronda, y después conviene corregir y volver a probar. |
| ¿Por qué SUS (escala de usabilidad de sistemas) da una cifra de 0 a 100? | Porque combina diez respuestas de escala de cinco puntos en una sola puntuación: resume la percepción, pero no dice qué falla. |
| ¿Por qué medir la tarea completada además del tiempo? | Porque el tiempo bajo no sirve si el usuario abandona o llega a un resultado equivocado. |

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
