---
title: "Usabilidad y accesibilidad · Autoevaluación"
description: "Treinta y seis preguntas de cuatro opciones sobre marco legal, POUR, formularios, teclado, ARIA, auditoría y métricas, con claves que explican por qué falla cada distractor."
section: cliente
unit: usabilidad
unit_n: 3
kind: autoevaluacion
order: 60
revision: 2026-11
estado: borrador
ejecutado: parcial
entorno: "Chrome 156 (navegador integrado) y axe-core 4.10.2, noviembre de 2026"
tags:
  - accesibilidad
  - usabilidad
  - wcag
  - aria
  - html
  - evaluacion
---

# Usabilidad y accesibilidad · Autoevaluación

Aquí tienes treinta y seis preguntas de cuatro opciones, con una sola respuesta correcta. Contéstalas sin mirar el resumen técnico, anota la letra de cada una y solo después pasa a la sección de claves. Cada explicación nombra el error de razonamiento que lleva cada distractor, así que los fallos te dicen qué repasar. El 28 de noviembre de 2026 se comprobaron en Chrome 156 con axe-core 4.10.2 y con teclado real los fragmentos de las preguntas 11, 15, 18, 20 y 21; los de SUS (escala de usabilidad de sistemas) y de contraste (8, 30 y 31) se recalcularon con código; y los niveles y nombres de los criterios WCAG (pautas de accesibilidad para el contenido web) de las preguntas 12, 17 y 26 se contrastaron con el texto de WCAG 2.2.

## Marco legal

**1.** Un ayuntamiento quiere saber qué norma le obliga a que su sede electrónica sea accesible. ¿Cuál es la respuesta más precisa?

- a) Ninguna: la accesibilidad es una recomendación voluntaria para las administraciones
- b) La ley de protección de datos, porque las fotos de los ciudadanos son datos personales
- c) El Real Decreto 1112/2018, que aplica a los sitios web y aplicaciones móviles del sector público
- d) La norma ISO (Organización Internacional de Normalización) 9241-11, porque es la única norma de accesibilidad vigente

**2.** ¿Cuál de estas afirmaciones sobre WCAG 2.2 es correcta?

- a) Es una recomendación técnica del W3C que organiza sus criterios en cuatro principios y tres niveles de conformidad: A, AA y AAA
- b) Es una norma ISO que sustituye a la norma europea EN 301 549
- c) Solo se aplica a páginas con vídeo y audio, porque el texto no necesita criterios propios
- d) Tiene cinco principios, uno más que POUR (perceptible, operable, comprensible y robusto), para incluir la seguridad

**3.** Una tienda online de productos de consumo quiere saber qué le exige la Directiva de la Unión Europea (UE) 2019/882. ¿Qué afirmación es correcta?

- a) Solo obliga a las administraciones públicas, igual que el Real Decreto 1112/2018
- b) Obliga a las empresas que superen cierto número de empleados, sin importar el tipo de servicio
- c) No obliga a nada, porque es una directiva de recomendaciones para los países
- d) Fija requisitos de accesibilidad para productos y servicios de consumo del sector privado, como el comercio electrónico o la banca, con excepciones para algunas microempresas [comprobar]

**4.** La declaración de accesibilidad de un sitio del sector público tiene que informar de algo concreto. ¿Cuál de estas opciones es la correcta?

- a) Un certificado de calidad firmado por el fabricante del navegador
- b) El grado de cumplimiento, los contenidos que no son accesibles con sus motivos y un procedimiento para pedir información o presentar una reclamación
- c) Una lista de navegadores compatibles, sin más datos
- d) Un enlace al proveedor de alojamiento del sitio

**5.** Una auditoría indica que el 95 por ciento de los criterios de nivel AA se cumple en un sitio. ¿Qué puede afirmarse?

- a) Que no hay conformidad AA: se evalúa criterio a criterio sobre las páginas del alcance, y un criterio incumplido en una de ellas impide declararla
- b) Que hay conformidad parcial, equivalente al nivel A
- c) Que el sitio cumple AA si los criterios fallados son de los menos importantes
- d) Que el sitio es accesible, porque el porcentaje supera el 90 por ciento

**6.** Un colegio público y un blog personal publican contenido en la web. ¿Qué afirmación es correcta?

- a) Los dos quedan obligados por el Real Decreto 1112/2018
- b) Ninguno tiene obligación, porque las normas de accesibilidad solo afectan a las empresas
- c) Solo el blog, porque es el que se publica para el público general
- d) El colegio queda en el ámbito del Real Decreto 1112/2018; el blog personal no, aunque la accesibilidad siga siendo una buena práctica

## POUR y pautas de contenido

**7.** Esta imagen es un gráfico de tendencia de ventas:

```html
<img src="ventas.png" alt="Ventas">
```

¿Qué problema tiene el marcado?

- a) El atributo `alt` debe ir antes que `src`, o el navegador no lo lee
- b) Falta el atributo `title`, que es el que lee el lector de pantalla
- c) El texto nombra el tema y no la información: el lector anuncia «Ventas» y no la tendencia que muestra el gráfico
- d) Ninguno: tener un `alt` no vacío ya cumple el criterio, aunque el texto sea breve

**8.** Un texto gris `#999999` se muestra sobre fondo blanco, con una relación de contraste de 2,85:1. ¿Cumple el texto normal el criterio 1.4.3?

- a) Sí, porque cualquier gris con más de 2 de contraste cumple el mínimo
- b) No, porque el mínimo para texto normal en nivel AA es 4,5:1 y 2,85:1 queda muy por debajo
- c) Sí, porque el criterio solo mide el contraste de los textos de más de 18 puntos
- d) No, porque el mínimo es 7:1 en cualquier caso

**9.** Una tarjeta de carga gira sin parar mientras se espera un resultado. ¿Qué regla CSS (hojas de estilo en cascada) respeta a quien pide menos movimiento?

- a) `@media (max-width: 600px) { .carga { animation: none; } }`
- b) `@media (prefers-reduced-motion: reduce) { .carga { animation: none; } }`
- c) `@media (orientation: landscape) { .carga { animation: none; } }`
- d) `@media (prefers-color-scheme: dark) { .carga { animation: none; } }`

**10.** Un vídeo tutorial tiene voz y muestra en pantalla cómo se rellena un formulario. ¿Qué alternativas necesita para llegar a las personas sordas y a las personas ciegas?

- a) Solo una imagen fija con el título del vídeo, porque el título ya describe el contenido
- b) Solo subtítulos automáticos, porque el reconocimiento de voz describe lo que se ve
- c) Nada, porque la voz basta para explicar el procedimiento
- d) Subtítulos sincronizados para la voz, y una alternativa textual o audiodescripción para lo que solo se ve en pantalla

**11.** Un enlace contiene solo un icono de flecha. Este es su código:

```html
<a href="/contacto"><svg aria-hidden="true" viewBox="0 0 10 10"></svg></a>
```

¿Qué nombre accesible tiene el enlace?

- a) Ningún nombre: queda vacío y el lector anuncia solo que hay un enlace
- b) «Contacto», tomado de la URL (localizador uniforme de recursos) del `href`
- c) «Enlace», que es el nombre por defecto de cualquier enlace
- d) El título de la página, porque el navegador lo usa como respaldo

**12.** Un botón de cerrar mide 16 × 16 píxeles CSS, y el botón más cercano está a 4 píxeles. ¿Qué criterio de WCAG 2.2 incumple?

- a) 1.4.3 Contraste mínimo, porque los botones pequeños no se distinguen del fondo
- b) 3.3.2 Etiquetas o instrucciones, porque el botón no tiene texto visible
- c) 2.5.8 Tamaño mínimo del objetivo, de nivel AA, porque no llega a 24 × 24 píxeles CSS ni tiene espacio suficiente alrededor
- d) 2.4.1 Saltar bloques, porque el botón no permite saltar el contenido

## Formularios y teclado

**13.** Un campo y su mensaje de error tienen este marcado, y el campo se marca como no válido al enviar:

```html
<input id="nif" aria-invalid="true">
<p class="error">Formato incorrecto</p>
```

¿Qué falta para que el lector anuncie el mensaje al llegar al campo?

- a) Nada: `aria-invalid` anuncia el error con su texto
- b) Que el `p` sea un `div`, porque los párrafos no se leen dentro de un formulario
- c) Un `title` en el campo, que el lector usa como descripción
- d) Que el campo y el `p` estén asociados con `aria-describedby` apuntando al `id` del mensaje

**14.** Se abre un diálogo modal, pero el foco se queda en el botón que lo abrió, detrás del fondo. ¿Qué debe ocurrir?

- a) El foco pasa al primer elemento interactivo del diálogo y vuelve al botón al cerrarlo
- b) El foco se queda en el botón, porque el fondo sigue siendo la página
- c) El foco va al `body`, porque los diálogos no son elementos interactivos
- d) El foco se pierde y el lector de pantalla lo corrige solo

**15.** Esta es la parte de un formulario tal como está escrita:

```html
<div tabindex="5">Aceptar</div>
<button>Cancelar</button>
<div tabindex="1">Ayuda</div>
```

¿En qué orden recibe el foco al pulsar Tab desde el inicio de la página?

- a) Aceptar, Cancelar, Ayuda, porque manda el orden del documento
- b) Ayuda, Aceptar, Cancelar, porque los valores positivos de `tabindex` van primero, de menor a mayor
- c) Cancelar, Ayuda, Aceptar, porque los botones nativos van primero
- d) Ayuda, Cancelar, Aceptar, porque solo cuenta el valor de `tabindex` de cada elemento

**16.** Un grupo de radios de envío (Normal, Urgente) necesita una pregunta común que el lector anuncie. ¿Qué elemento lo agrupa?

- a) Un `div` con la clase `grupo`, porque el estilo ya lo presenta como grupo
- b) Un `label` alrededor de cada radio, sin más elementos
- c) Un `fieldset` con un `legend` que contiene la pregunta
- d) Un `ul` con un `li` por cada opción

**17.** Un campo de código postal debe poder rellenarse con los datos del perfil del usuario. ¿Qué atributo cumple el criterio 1.3.5 Identificar el propósito de los campos?

- a) `placeholder="CP"`, porque el lector lo lee como nombre del campo
- b) `autocomplete="postal-code"`, porque declara el dato que el campo recoge
- c) `pattern="[0-9]{5}"`, porque describe el formato que se espera
- d) `name="cp"`, porque identifica el campo al enviar

**18.** Este marcado tiene un fallo de asociación entre etiqueta y campo:

```html
<label for="f">Fecha de entrega</label>
<input id="fecha" type="date">
```

¿Qué ocurre?

- a) Nada: el navegador asocia la etiqueta por el atributo `name`
- b) El lector anuncia la etiqueta dos veces, una por cada elemento
- c) El campo deja de ser editable hasta que coincidan los atributos
- d) El campo queda sin etiqueta, porque `for` debe coincidir con el `id` del campo

## ARIA

**19.** ¿Cuál es la primera regla de ARIA (aplicaciones de Internet enriquecidas accesibles)?

- a) Usar ARIA en cada `div` que tenga clase de botón
- b) Añadir `role` a todos los elementos interactivos de la página
- c) Si HTML (lenguaje de marcado de hipertexto) ya tiene un elemento con la semántica necesaria, usarlo antes que ARIA
- d) Usar ARIA solo en dispositivos móviles, donde el marcado nativo falla

**20.** Este botón tiene un nombre en `aria-label` y un símbolo dentro:

```html
<button aria-label="Cerrar">
  <span aria-hidden="true">×</span>
</button>
```

¿Qué anuncia el lector de pantalla?

- a) «Botón, Cerrar»
- b) «Botón, ×»
- c) «Cerrar, enlace»
- d) «Multiplicación, botón»

**21.** Un enlace tiene `aria-hidden="true"`, pero sigue siendo alcanzable con Tab. ¿Qué problema genera?

- a) Ninguno: `aria-hidden` solo oculta el elemento visualmente
- b) Que el enlace desaparece de la página para todos los usuarios
- c) Que el enlace se convierte en un encabezado de sección
- d) Un control que recibe el foco pero que el árbol de accesibilidad no muestra, así que el lector no lo anuncia

**22.** Un contador del carrito pasa de 2 a 3 al pulsar «Añadir». ¿Qué marcado anuncia el cambio sin mover el foco?

- a) Un `role="alert"` en cada botón de «Añadir»
- b) Un `aria-live="polite"` alrededor del contador, presente antes del cambio
- c) Un `aria-hidden="false"` en el contador, que activa el anuncio
- d) Un `title` en el contador, que el lector anuncia al cambiar el valor

**23.** Un `nav` de la página tiene `role="navigation"` escrito a mano. ¿Qué opinión es la correcta?

- a) Es redundante: el elemento `nav` ya tiene ese papel, así que repetirlo no aporta nada
- b) Es obligatorio, porque sin él el lector no reconoce la navegación
- c) Es un error que rompe la navegación con el teclado
- d) Solo es necesario en HTML antiguo, y hoy se puede quitar sin revisar nada más

**24.** Un acordeón tiene un botón que despliega un panel. ¿Qué atributo expresa si el panel está abierto?

- a) `aria-hidden="false"` en el panel
- b) `role="open"` en el botón
- c) `aria-expanded="true"` en el botón, con `aria-controls` apuntando al panel
- d) `title="abierto"` en el panel

## Auditoría

**25.** En una auditoría de un sitio con cien páginas no se revisan todas. ¿Por qué se muestrea por plantillas, y cómo se hace?

- a) Medir solo la página de inicio y dar el sitio por auditado
- b) Medir cada página con una herramienta automática y contar los avisos
- c) Pedir a una persona que pruebe todo el sitio de principio a fin
- d) Elegir páginas representativas de cada plantilla (inicio, listado, formulario, pago) y auditar cada tipo con su muestra

**26.** Al pulsar Tab desde el inicio, el foco recorre esta secuencia:

```text
Tab 1: Logo
Tab 2 a 13: Menú principal (12 enlaces)
Tab 14: Buscar
Tab 15 a 26: Menú principal (el mismo menú, otra vez)
Tab 27: Contenido
```

¿Qué criterio apunta el hallazgo?

- a) 2.4.7 Foco visible, porque no se distingue bien el foco en el menú
- b) 2.4.1 Saltar bloques, porque no hay ningún mecanismo para saltar el menú repetido
- c) 1.3.1 Información y relaciones, porque el menú no está marcado como lista
- d) 3.2.1 Al recibir el foco, porque el menú cambia al llegar el foco

**27.** En el árbol de accesibilidad, un botón de «Pagar» aparece como `generic` y sin nombre. ¿Qué indica?

- a) Que el elemento es un `div` o un `span` sin papel ni nombre, así que el lector no lo anuncia como botón
- b) Que el botón está oculto a la vista, porque los elementos ocultos aparecen con el rol `generic`
- c) Que el navegador no soporta el árbol de accesibilidad y el resultado no es fiable
- d) Que el botón es decorativo y no hace falta cambiarlo

**28.** Una auditoría encuentra cuatro hallazgos. ¿Cuál debe corregirse primero?

- a) Un texto del pie con un tono de gris que solo cambia la estética, aunque cumple el contraste
- b) Un `alt` redundante en una imagen decorativa que repite el texto del párrafo siguiente
- c) Un título de sección poco descriptivo, pero que no impide llegar al contenido
- d) Un formulario de pago que el teclado no puede completar, porque bloquea la tarea

**29.** Una auditoría revisa cuatro formularios y encuentra un fallo en tres. ¿Qué conclusión es prudente?

- a) El 75 por ciento de los formularios del sitio falla
- b) Solo hay que corregir los cuatro formularios auditados, porque el resto no se ha visto
- c) El fallo aparece en la muestra y probablemente viene de una plantilla común: conviene revisar todos los formularios que la usan
- d) El resultado es un error de la herramienta, porque tres de cuatro es demasiado para ser real

**30.** Un texto de 14 píxeles en negrita tiene una relación de contraste de 3,4:1 con su fondo. ¿Cumple el criterio 1.4.3 de contraste mínimo?

```text
Texto grande: 18 puntos, o 14 puntos en negrita (18,66 píxeles en negrita)
Texto normal: el resto
```

- a) Sí, porque supera 3:1
- b) No, porque el texto normal exige 4,5:1 y 14 píxeles en negrita no llega al umbral de texto grande
- c) Sí, porque la negrita aumenta el contraste percibido
- d) No, porque el mínimo es 7:1 en todos los casos

## Usabilidad y métricas

**31.** Una persona responde al SUS con estos valores, en los ítems del 1 al 10: 4, 2, 5, 1, 4, 2, 4, 2, 4, 2. ¿Qué puntuación SUS obtiene?

- a) 32
- b) 75
- c) 80
- d) 68

**32.** Un formulario de compra de varios pasos no indica en ningún momento en cuál está la persona. ¿Qué heurística de Nielsen incumple?

- a) Visibilidad del estado del sistema
- b) Prevención de errores
- c) Estética y diseño minimalista
- d) Reconocimiento antes que recuerdo

**33.** Un botón «Eliminar cuenta» borra los datos sin pedir confirmación y sin permitir deshacer la acción. ¿Qué heurísticas incumple?

- a) Consistencia y estándares
- b) Ayuda a reconocer y recuperarse de errores
- c) Prevención de errores y control y libertad del usuario
- d) Estética y diseño minimalista

**34.** En una prueba con cinco personas, cuatro fallan en el mismo paso del pago. ¿Qué conclusión es razonable?

- a) La muestra es tan pequeña que el resultado no sirve para decidir nada
- b) Es un problema real y prioritario: el patrón se repite en la mayoría, aunque cinco personas no bastan para medir la satisfacción con precisión
- c) Hace falta una persona más para que la satisfacción se pueda medir
- d) El fallo es de las personas, que no han leído las instrucciones

**35.** Un informe recoge que cuatro de cinco personas completan la tarea, con un tiempo medio de 94 segundos y siete errores en total. ¿Cuál es el dato de efectividad?

- a) 94 segundos, el tiempo medio
- b) 7 errores, el total registrado
- c) 5 personas, el tamaño de la muestra
- d) 80 por ciento, las tareas completadas sobre las intentadas

**36.** El responsable que diseñó la pantalla modera la prueba y, cuando la persona duda, le indica el botón correcto. ¿Qué sesgo describe mejor lo que ha pasado?

- a) Sesgo de confirmación del moderador: el evaluador guía a la persona hacia el resultado que espera
- b) Sesgo de supervivencia: solo se analizan las personas que terminaron la prueba
- c) Efecto de muestra grande: con más personas, el error desaparece
- d) Sesgo de disponibilidad: el fallo más reciente pesa más en el informe

## Claves y explicaciones

**1.** c. La a) confunde una recomendación con una obligación, y la b) mezcla accesibilidad con protección de datos. La d) cita una norma de usabilidad, no una norma legal de accesibilidad.

**2.** a. La b) confunde WCAG con EN 301 549, que es otra norma europea que la toma como referencia y no la sustituye. La c) reduce el alcance al multimedia, cuando la norma cubre todo el contenido, y la d) cuenta cinco principios por error.

**3.** d. La a) limita la directiva al sector público, que se regula con otro real decreto, y la b) inventa un umbral de tamaño en vez de mirar el tipo de servicio. La c) confunde una directiva, que obliga a transponerse a la ley nacional, con una recomendación.

**4.** b. La a) confunde la declaración con una certificación de un tercero, que no es lo que pide la norma. La c) se queda en la compatibilidad técnica y omite el cumplimiento y la reclamación, y la d) mezcla la declaración con datos de infraestructura [comprobar].

**5.** a. La conformidad se declara criterio a criterio sobre las páginas del alcance, así que un porcentaje alto no basta. La b) inventa una equivalencia entre AA y A, la c) crea una jerarquía de importancia que la norma no tiene, y la d) confunde un porcentaje con la conformidad.

**6.** d. El real decreto se aplica al sector público: la a) lo extiende a todos los que publican, y la b) afirma que solo las empresas tienen obligaciones, lo que es falso. La c) confunde que el contenido sea público con que el emisor esté en el ámbito de la norma.

**7.** c. El gráfico transmite una tendencia, y «Ventas» no la dice: el problema está en el contenido del `alt`, no en su presencia. La b) propone un `title`, que no sustituye al texto alternativo, y la d) confunde tener `alt` con tener un `alt` útil.

**8.** b. El texto normal exige 4,5:1 en nivel AA, y 2,85:1 queda lejos de ese umbral. La a) inventa un umbral de 2:1, la c) aplica el umbral de texto grande a todo el texto, y la d) toma el nivel AAA como mínimo obligatorio.

**9.** b. La media query de `prefers-reduced-motion` reacciona a la preferencia del usuario de reducir el movimiento. La a) reacciona al ancho de la pantalla, la c) a la orientación y la d) al tema oscuro: ninguna tiene que ver con el movimiento.

**10.** d. Los subtítulos cubren la voz y la alternativa describe lo que solo se ve, y las dos personas necesitan algo distinto. La a) pone un título, que no informa del procedimiento, la b) supone que el reconocimiento automático describe la pantalla, y la c) asume que la voz basta aunque no explique lo que se muestra.

**11.** a. El enlace no tiene texto que el lector pueda anunciar: el `svg` está oculto y el `href` no es un nombre. La b) confunde la URL con el texto del enlace, la c) confunde el rol, que es «enlace», con el nombre, y la d) toma un respaldo que el navegador no usa para nombrar un enlace.

**12.** c. El botón mide 16 píxeles y no tiene separación suficiente, así que falla el tamaño mínimo de objetivo de 2.5.8 (nivel AA, 24 × 24 píxeles CSS). La a) confunde tamaño con contraste, la b) se refiere a etiquetas de formularios y la d) a los bloques repetidos; ninguno describe un objetivo pequeño.

**13.** d. `aria-invalid` avisa de que el campo está mal, pero no dice por qué, y `aria-describedby` enlaza el mensaje con el campo. La a) confunde estado con mensaje, la b) cambia un elemento sin efecto y la c) confía en el `title`, que no se anuncia de forma fiable.

**14.** a. Un diálogo modal debe tomar el foco al abrirse y devolverlo al botón al cerrarse, para que el teclado no quede fuera de lo que se ve. La b) deja el foco detrás del fondo, la c) manda el foco a un `body` que no es interactivo, y la d) supone que el lector lo corrige, cuando el foco ya está en el sitio equivocado.

**15.** b. Primero van los `tabindex` positivos de menor a mayor (Ayuda con 1 y después Aceptar con 5), y luego los elementos con orden de documento (Cancelar). La a) ignora que un `tabindex` positivo tiene prioridad, la c) pone los elementos nativos primero y la d) cambia el orden entre Aceptar y Cancelar.

**16.** c. El `fieldset` agrupa los radios y el `legend` les da la pregunta común, que el lector anuncia. La a) es un `div` sin significado para el lector, la b) nombra cada opción pero no la pregunta, y la d) convierte los controles en elementos de lista sin formar un grupo de formulario.

**17.** b. `autocomplete="postal-code"` declara qué dato recoge el campo, lo que permite rellenarlo y cumple 1.3.5. La a) usa el `placeholder`, que no es un dato programático y desaparece al escribir, la c) valida el formato sin decir qué es el campo y la d) es un nombre interno para el envío.

**18.** d. La etiqueta se asocia con `for`, y ese valor debe ser igual al `id` del campo; si no coinciden, el campo queda sin nombre accesible. La a) confunde `name` con `id`, la b) inventa una doble lectura que no ocurre y la c) atribuye a los atributos un efecto sobre la edición.

**19.** c. La primera regla de ARIA dice que, si HTML ya tiene el elemento, se usa antes que ARIA, porque el nativo trae comportamiento de teclado. La a) cree que ARIA arregla un `div`, la b) añade roles a todo y crea conflictos, y la d) convierte una regla de uso en un criterio de dispositivo.

**20.** a. `aria-label` da el nombre y `aria-hidden` oculta el símbolo, así que se anuncia «Botón, Cerrar». La b) lee el símbolo que está oculto, la c) cambia el rol de botón por el de enlace y la d) lee el carácter como una operación matemática.

**21.** d. El control sigue recibiendo el foco con Tab, pero el árbol de accesibilidad no lo muestra, y el lector no lo anuncia. La a) confunde `aria-hidden` con la ocultación visual, que es cosa de CSS, y la b) y la c) describen cambios de presentación que no ocurren.

**22.** b. Una región `aria-live="polite"` anuncia el cambio sin robar el foco, y tiene que existir antes de que cambie el contenido. La a) usa `alert`, que es urgente e interrumpe, repetido en cada botón; la c) no crea ninguna región y la d) asume que un `title` se anuncia al cambiar el texto.

**23.** a. El elemento `nav` ya tiene el papel de navegación, así que repetirlo es redundante: no rompe nada, pero tampoco aporta. La b) le atribuye una obligación que no existe, la c) confunde redundancia con error y la d) lo limita a HTML antiguo, cuando la práctica no es un requisito en ningún caso.

**24.** c. `aria-expanded` expresa en el botón si el panel está abierto, y `aria-controls` indica qué panel controla. La a) usa `aria-hidden` en el panel, que oculta el contenido sin comunicar el estado del botón; la b) inventa un rol y la d) pone un título que no es un estado.

**25.** d. Muestrear por plantillas (inicio, listado, formulario, pago) permite auditar cada tipo de página con su muestra, sin revisar cien páginas una a una. La a) confunde la página de inicio con el sitio, la b) toma lo automático por completo y la c) carga todo el trabajo en una persona.

**26.** b. El foco recorre el mismo menú en cada página y no hay un atajo para saltarlo: falta el mecanismo de 2.4.1 Saltar bloques, de nivel A, como un enlace al contenido. La a) se verifica al ver el foco y no en la secuencia, la c) habla de semántica de lista, y la d) se refiere a cambios al recibir el foco, que la secuencia no muestra.

**27.** a. Un `generic` sin nombre indica un `div` o un `span` sin papel: el lector no sabe que es un botón y no lo puede pulsar. La b) confunde con un elemento oculto, que ni siquiera aparecería en el árbol, la c) supone un fallo de la herramienta sin motivo y la d) confunde un control interactivo con uno decorativo.

**28.** d. La prioridad la marca el impacto en la tarea: un formulario que el teclado no completa deja a la persona sin poder pagar. La a) es una preferencia estética que ya cumple, la b) es una redundancia inocua y la c) molesta, pero no impide llegar al contenido.

**29.** c. Con una muestra de cuatro, el hallazgo es una pista y no una cifra del sitio; si la plantilla es común, la corrección sirve para todos los formularios que la usan. La a) convierte una muestra en un porcentaje del sitio, la b) limita la corrección a lo auditado y la d) descarta un hallazgo solo por ser alto.

**30.** b. Un texto de 14 píxeles en negrita no llega a «texto grande», que empieza en 18 puntos o 14 puntos en negrita (18,66 píxeles), así que necesita 4,5:1. La a) aplica el umbral de texto grande a un texto normal, la c) cree que la negrita sube el contraste y la d) toma el nivel AAA como mínimo del nivel AA.

**31.** c. Los ítems impares restan 1 y los pares se restan de 5; la suma de los diez valores transformados es 32, y al multiplicarla por 2,5 sale 80. La a) olvida multiplicar por 2,5, la b) suma las respuestas sin transformar (30, por 2,5 da 75) y la d) confunde la puntuación con una media de referencia.

**32.** a. Un paso sin indicar en qué punto está la persona incumple la visibilidad del estado del sistema. La b) trata de evitar errores antes de que ocurran, la c) es un criterio estético y no de información, y la d) habla de no tener que recordar datos entre pantallas.

**33.** c. Borrar sin confirmación ni deshacer falla la prevención de errores y el control y libertad del usuario. La a) trata de la coherencia de palabras y comportamientos, la b) actúa después del error y no lo evita, y la d) es estética y no afecta a la acción.

**34.** b. Cuatro de cinco en el mismo paso es un patrón fuerte: la muestra sirve para encontrar problemas, aunque no para medir la satisfacción con precisión. La a) confunde detectar un problema con medir una proporción, la c) supone que una persona más basta para medir la satisfacción y la d) culpa a las personas, en contra del método.

**35.** d. La efectividad mide si se logra la tarea: cuatro de cinco son el 80 por ciento. La a) es el tiempo, que mide eficiencia, la b) cuenta errores, que son otra medida, y la c) es el tamaño de la muestra, no un resultado.

**36.** a. Un moderador que sugiere la respuesta empuja el resultado hacia lo que espera, y eso es un sesgo de confirmación. La b) describe a quien mira solo a quien termina, la c) confunde el tamaño de la muestra con un sesgo y la d) describe un sesgo de memoria del informe, que aquí no entra.

## Cómo puntuarte

Cuenta tus aciertos sobre 36 y busca el tramo. Los umbrales son el 90 por ciento (33 aciertos, porque 32 son el 88,9 por ciento) y el 75 por ciento (27 aciertos).

| Resultado | Aciertos (de 36) | Qué hacer |
| --- | --- | --- |
| 90 por ciento o más | 33 a 36 | Pasa a las tarjetas y al laboratorio de auditoría. Repasa solo las claves de las preguntas que fallaste. |
| Entre el 75 y el 89 por ciento | 27 a 32 | Vuelve al técnico en los apartados de cada fallo (ARIA, formularios, auditoría) y repite las preguntas falladas al día siguiente, sin mirar la letra anterior. |
| Menos del 75 por ciento | 0 a 26 | Lee de nuevo el conceptual y el técnico del bloque en el que más fallaste, haz el laboratorio 1 con teclado y árbol de accesibilidad y responde otra vez el cuestionario completo. |

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
