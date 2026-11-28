---
title: "Componentes y multimedia · Tarjetas de repaso"
description: "Tarjetas de repaso de lenguaje, DOM, eventos, red, almacenamiento, multimedia, componentes y depuración: 72 preguntas con respuesta breve para practicar."
section: cliente
unit: guion
unit_n: 2
kind: tarjetas
order: 70
revision: 2026-11
estado: borrador
tags:
  - javascript
  - tarjetas
---

# Componentes y multimedia · Tarjetas de repaso

> Repaso por bloques. Responde cada pregunta en voz alta antes de leer la respuesta.

**Calendario.** Marca como fallada toda tarjeta en la que dudes, aunque reconozcas la respuesta al leerla. Repasa las falladas de cada sesión a 1, 3, 7 y 14 días, según el [calendario de repaso](../../00_Indice/Ruta_de_aprendizaje.md), y si fallas una, vuelve a empezar por el día 1.

## Lenguaje

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué usar `const` por defecto en lugar de `let`? | Porque fija la referencia y avisa de que el enlace no debe reasignarse, lo que evita errores al leer el código. |
| ¿Cuándo conviene `let`? | Solo cuando la variable se reasigna de verdad dentro de su bloque, nunca como sustituto de `var`. |
| ¿Qué hace `typeof null`? | Devuelve "object", un error histórico del lenguaje: `null` no es un objeto. |
| ¿Por qué `[] == false` da `true`? | Porque al comparar con un booleano, `false` pasa a 0 y el array vacío pasa a cadena vacía y luego a 0. |
| ¿Cuándo conviene `??` en lugar del operador lógico de alternativa para valores por defecto? | Cuando 0, la cadena vacía o `false` son datos válidos, porque `??` solo descarta `null` y `undefined`. |
| ¿Cómo se comporta `Number('12px')`? | Devuelve `NaN`, porque la conversión exige que toda la cadena sea un número válido. |
| ¿Por qué `'10' > '9'` da `false`? | Porque ambos operandos son cadenas y se comparan carácter a carácter, así que "1" va antes que "9". |
| ¿Cuándo se ejecuta un `script type="module"`? | Se descarga sin bloquear el análisis del HTML (lenguaje de marcado de hipertexto) y se ejecuta después, siempre en modo estricto. |
| ¿Cuál es la diferencia entre `for...in` y `for...of`? | `for...in` recorre claves enumerables, incluidas las heredadas; `for...of` recorre los valores de un iterable como un array. |

## DOM

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué `childNodes` cuenta nodos de texto que no ves? | Porque los espacios y saltos de línea entre etiquetas también son nodos de texto en el árbol. |
| ¿Cuándo conviene `children` frente a `childNodes`? | Casi siempre, porque `children` devuelve solo elementos y evita los nodos de texto. |
| ¿Qué diferencia hay entre `querySelectorAll` y `getElementsByClassName`? | La primera devuelve una lista estática de ese momento; la segunda es una colección viva que se actualiza sola. |
| ¿Por qué hay que copiar una colección viva antes de borrar sus elementos? | Porque al eliminar elementos la colección cambia de tamaño y el recorrido salta nodos. |
| ¿Cuándo usar `closest` en lugar de `querySelector`? | Cuando se parte de un elemento concreto, como el objetivo de un evento, y se busca su ancestro más cercano. |
| ¿Qué hace un `DocumentFragment` al insertar muchos nodos? | Reúne los nodos en memoria para insertarlos en el DOM (modelo de objetos del documento) con una sola operación. |
| ¿Por qué `textContent` es más seguro que `innerHTML` con datos externos? | Porque trata el contenido como texto literal y no como marcado, así que no ejecuta código inyectado. |
| ¿Cuándo debe usarse `value` como propiedad y no como atributo? | Siempre que se quiera leer o cambiar lo que ve y edita el usuario, porque el atributo no cambia al escribir. |
| ¿Cómo se leen los atributos `data-*` y qué tipo tienen? | Con `dataset`, en camelCase, y sus valores son siempre cadenas porque el HTML no tiene tipos. |

## Eventos

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué `focus` no sirve para delegar en un contenedor? | Porque `focus` no burbujea hasta el ancestro; para delegar se usa `focusin`, que sí burbujea. |
| ¿Cuándo conviene escuchar en la fase de captura? | Cuando hay que actuar antes que los hijos, por ejemplo para cerrar un menú al hacer clic fuera. |
| ¿Qué diferencia hay entre `target` y `currentTarget`? | `target` es el nodo donde ocurrió el evento; `currentTarget` es el nodo cuyo listener se ejecuta ahora. |
| ¿Cuándo se debe llamar a `preventDefault`? | Cuando la interfaz sustituye la acción por defecto, como navegar o enviar un formulario por script. |
| ¿Por qué evitar `stopPropagation` en la mayoría de casos? | Porque oculta el evento a otros listeners, incluidos los de delegación de otros componentes. |
| ¿Cómo se retira un listener que se registró con una función anónima? | No se puede retirar por referencia: hace falta una función con nombre o un `signal` de AbortController. |
| ¿Por qué un listener `passive` no puede cancelar el evento? | Porque promete no llamar a `preventDefault`, así el navegador puede desplazar sin esperarlo, y la llamada se ignora. |
| ¿Cuándo conviene `once: true` en las opciones? | Cuando el listener debe ejecutarse solo la primera vez, porque el navegador lo retira tras esa llamada. |
| ¿Cómo se cancelan varios listeners a la vez? | Con un AbortController: se pasa su `signal` en cada registro y `abort()` los retira todos. |

## Asincronía y red

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué `setTimeout(fn, 0)` no ejecuta la función de inmediato? | Porque espera a que el hilo principal quede libre: antes corren el código síncrono y las microtareas. |
| ¿Cuándo se vacía la cola de microtareas? | Tras cada tarea, antes de pasar a la siguiente macrotarea. |
| ¿Cuándo conviene `Promise.all` y cuándo `Promise.allSettled`? | `all` cuando las operaciones forman un todo; `allSettled` cuando cada panel puede fallar por separado. |
| ¿Por qué `Promise.all` no cancela las demás al fallar una? | Porque las promesas ya iniciadas siguen ejecutándose; para cancelarlas hay que pasarles una señal de AbortController. |
| ¿Cómo distingue un `catch` un tiempo agotado de una cancelación manual? | Comprobando `error.name`: `TimeoutError` para el límite y `AbortError` para el `abort()`. |
| ¿Por qué `fetch` no lanza error ante un 404? | Porque solo rechaza cuando no obtiene respuesta; un 404 llega como `Response` con `ok` en `false`. |
| ¿Cuándo aparece `TypeError: Failed to fetch`? | Cuando no hay red, falla el DNS (sistema de nombres de dominio), el servidor está caído o CORS (intercambio de recursos entre orígenes) bloquea la respuesta, y el mensaje no dice cuál. |
| ¿Cuándo envía el navegador un preflight `OPTIONS`? | Cuando una petición entre orígenes usa un método no simple o cabeceras como `Authorization` o `Content-Type` JSON (notación de objetos de JavaScript). |
| ¿Por qué no se puede leer `Set-Cookie` desde JavaScript? | Porque el navegador oculta esa cabecera a los scripts, incluso en peticiones del mismo origen. |

## Almacenamiento

| Pregunta | Respuesta |
| --- | --- |
| ¿Cuándo conviene guardar un dato en `localStorage`? | Cuando es pequeño, serializable y no sensible, como una preferencia de tema o de densidad. |
| ¿Por qué no guardar tokens de larga duración en `localStorage`? | Porque cualquier script del mismo origen puede leerlos, así que un XSS (secuencias de comandos entre sitios) los expone. |
| ¿Cuándo es adecuada una cookie `HttpOnly`? | Para identificadores de sesión, porque JavaScript no puede leerlos y el servidor los recibe en cada petición. |
| ¿Qué hace `SameSite=Lax` en una cookie? | Impide que viaje en peticiones iniciadas desde otro sitio, salvo navegación de nivel superior con GET. |
| ¿Por qué aparece `QuotaExceededError` al guardar? | Porque el cupo de almacenamiento está lleno, y hay que tratar el caso en vez de dejar que el código falle. |
| ¿Cuándo conviene IndexedDB en vez de `localStorage`? | Para datos grandes o estructurados, como borradores extensos, o cuando hacen falta transacciones. |
| ¿Por qué no puede haber un `await` de red dentro de una transacción de IndexedDB? | Porque la transacción se cierra cuando el control vuelve al bucle de eventos, y la siguiente operación falla con `TransactionInactiveError` (si ya tenías el almacén) o `InvalidStateError` (si lo pides después de la espera). |
| ¿Cuándo conviene pedir `navigator.storage.persist()`? | Cuando perder los datos duele, porque evita que el navegador los borre al quedarse sin espacio. |
| ¿Cómo se diferencia `sessionStorage` de `localStorage`? | `sessionStorage` dura lo que la pestaña abierta; `localStorage` persiste hasta que alguien lo borra. |

## Multimedia

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué `alt=""` en una imagen decorativa? | Porque indica al lector de pantalla que la imagen no aporta información y puede omitirla. |
| ¿Cuándo son necesarios `width` y `height` en una imagen? | Siempre, porque reservan el espacio antes de cargar y evitan el salto de contenido (CLS, desplazamiento acumulado del diseño). |
| ¿Cuándo conviene `loading="lazy"`? | Solo en imágenes fuera de la pantalla inicial, porque en la principal retrasa su carga. |
| ¿Qué hace el elemento `picture` con sus `source`? | Elige la primera fuente que el navegador soporta y usa el `img` interior como respaldo. |
| ¿Por qué un vídeo necesita subtítulos aunque tenga controles? | Porque el criterio 1.2.2 exige subtítulos en vídeo con audio, y los controles no lo sustituyen. |
| ¿Cuándo hace falta una transcripción de audio? | Cuando el audio transmite información sin imagen asociada, para ofrecer una alternativa en texto. |
| ¿Por qué declarar dos formatos de vídeo? | Porque el navegador usa la primera fuente que entiende, así que se cubren los códecs no soportados. |
| ¿Cómo se marca un SVG (gráficos vectoriales escalables) informativo para un lector de pantalla? | Con `role="img"` y un título y una descripción vinculados mediante `aria-labelledby`. |
| ¿Cuándo conviene canvas frente a SVG? | Con miles de elementos o animación intensa, porque canvas no crea nodos en el DOM; un gráfico normal va en SVG o tabla. |

## Componentes

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué un `template` no se muestra ni ejecuta hasta clonarlo? | Porque su contenido queda guardado como fragmento inerte que solo se activa al clonarlo. |
| ¿Cuándo usar `slot` en un componente web? | Cuando quien usa el componente debe poner su propio contenido dentro de un hueco. |
| ¿Qué aísla el Shadow DOM? | El marcado y los estilos del componente: el CSS (hojas de estilo en cascada) de la página no entra y el del componente no sale. |
| ¿Por qué el constructor de un componente no debe leer atributos ni añadir hijos? | Porque el elemento puede crearse antes de recibir atributos o hijos, así que esas tareas van en otros callbacks. |
| ¿Cuándo conviene montar listeners en `connectedCallback`? | Cuando el componente entra en el documento, porque ese callback puede repetirse al moverlo de sitio. |
| ¿Cuándo llama el navegador a `disconnectedCallback`? | Cuando el elemento sale del documento, y ahí conviene abortar el controlador de listeners. |
| ¿Por qué hace falta `composed: true` en un evento emitido desde un componente? | Porque sin esa opción el evento no sale del Shadow DOM y no llega a quien usa el componente. |
| ¿Cuándo conviene un marco frente a componentes sin marco? | Cuando varias vistas comparten estado que cambia a menudo y el equipo ya domina el marco. |
| ¿Por qué un componente debe emitir eventos en vez de modificar el estado global? | Porque así no depende de la aplicación: quien lo usa decide qué hacer con lo que emite. |

## Rendimiento y depuración

| Pregunta | Respuesta |
| --- | --- |
| ¿Cuándo se considera una tarea larga? | Cuando supera 50 milisegundos en el hilo principal, porque bloquea la interacción del usuario. |
| ¿Por qué medir antes de optimizar? | Porque la causa real del retraso suele estar en otro sitio, y optimizar a ciegas gasta esfuerzo sin mejorar nada. |
| ¿Qué mide INP (interacción hasta la siguiente pintura) dentro de los Core Web Vitals? | La respuesta de la página a las interacciones del usuario. |
| ¿Cuándo es útil un punto de registro frente a `console.log`? | Cuando se quiere imprimir datos sin detener la ejecución y sin tocar el código. |
| ¿Por qué un objeto impreso en consola puede mostrar un estado distinto al del momento del log? | Porque Chromium muestra el objeto vivo, así que conviene clonarlo con `structuredClone` antes de imprimir. |
| ¿Cuándo conviene el filtro Fetch/XHR (objeto XMLHttpRequest) en la pestaña Red? | Cuando solo interesan las peticiones de datos y se quiere ignorar imágenes, scripts y hojas de estilo. |
| ¿Por qué revisar las cabeceras antes que el cuerpo de una respuesta? | Porque el estado y las cabeceras indican si el fallo es del cliente, del servidor o del navegador. |
| ¿Cuándo no basta una puntuación alta de Lighthouse para hablar de accesibilidad? | Casi siempre, porque las herramientas automáticas no detectan los fallos de teclado ni de lector de pantalla. |
| ¿Cómo se localiza una cabecera CORS que falta? | Leyendo el mensaje de consola, que nombra la cabecera ausente, y comprobando las cabeceras de respuesta en Red. |

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
