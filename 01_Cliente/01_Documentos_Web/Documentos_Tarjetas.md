---
title: "Documentos web · Tarjetas de repaso"
description: "Sesenta tarjetas para repasar el marcado, los formularios, el XML, la cascada, la caja, el layout y el diseño adaptable, con una respuesta de una línea para cada pregunta."
section: cliente
unit: documentos
unit_n: 1
kind: tarjetas
order: 70
revision: 2026-11
estado: borrador
tags:
  - html
  - css
  - tarjetas
---

# Documentos web · Tarjetas de repaso

Tapa la columna de respuesta y contesta cada pregunta en voz alta, con tus palabras, antes de comprobarla.

**Calendario.** Marca como fallada toda tarjeta en la que dudes, aunque reconozcas la respuesta al leerla. Repasa las falladas de cada sesión a 1, 3, 7 y 14 días, según el [calendario de repaso](../../00_Indice/Ruta_de_aprendizaje.md), y si fallas una, vuelve a empezar por el día 1.

## Estructura y semántica

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué declarar `lang="es"` en el elemento raíz? | Para que el lector de pantalla pronuncie con acento correcto y el traductor sepa en qué idioma está la página. |
| ¿Cuándo usar `article` en vez de `section`? | Cuando la pieza tendría sentido fuera de la página, como una noticia, una ficha o un comentario. |
| ¿Por qué debe haber un solo `main` por página? | Porque marca dónde empieza el contenido principal, y con dos el lector no sabe cuál es el importante. |
| ¿Qué hace `aria-label` en un `nav`? | Distingue cada navegación en la lista de regiones del lector cuando hay más de una. |
| ¿Cuándo elegir el nivel de un encabezado? | Cuando refleja la jerarquía del contenido; el tamaño de letra se ajusta después con CSS (hojas de estilo en cascada). |
| ¿Por qué no saltar de `h1` a `h3`? | Porque el lector de pantalla construye el índice por niveles y el salto hace pensar que falta uno. |
| ¿Por qué usar `button` para una acción y `a` para navegar? | Porque un `a` con `href="#"` y un manejador de clic pierde el clic con tecla modificadora, el menú contextual y confunde al lector de pantalla. |
| ¿Cuándo usar `hidden` y cuándo `aria-hidden`? | `hidden` oculta para todos; `aria-hidden` solo quita el elemento del lector, que seguirá visible en pantalla. |
| ¿Por qué prohibir `tabindex` positivo? | Porque cambia el orden de tabulación sin cambiar el DOM (modelo de objetos del documento), y quien navega con teclado salta de forma impredecible. |

## Texto, enlaces, imágenes y tablas

| Pregunta | Respuesta |
| --- | --- |
| ¿Cuándo usar `strong` y cuándo una negrita en CSS? | `strong` cuando cambia el significado, porque el lector lo anuncia como énfasis; la negrita decorativa va en CSS. |
| ¿Por qué «clic aquí» es mal texto de enlace? | Porque quien lista los enlaces seguidos no sabe a dónde lleva cada uno. |
| ¿Cuándo añadir `download` a un enlace? | Cuando el recurso debe guardarse en disco en vez de abrirse, y el texto debe decir qué se descarga. |
| ¿Qué formato de imagen conviene para una fotografía? | AVIF (formato de imagen basado en AV1) o WebP dentro de `picture`, con JPEG (grupo conjunto de expertos en fotografía) de respaldo solo si el público lo justifica. |
| ¿Por qué declarar `width` y `height` en una imagen? | Para que el navegador reserve el hueco antes de cargarla y la página no salte. |
| ¿Cuándo usar `loading="lazy"`? | En las imágenes que quedan fuera de la primera pantalla, nunca en la imagen principal. |
| ¿Por qué `alt=""` en una imagen decorativa? | Porque el lector la omite a propósito; sin el atributo puede leer el nombre del fichero. |
| ¿Cuándo usar `scope="col"` o `scope="row"`? | En cada encabezado de tabla, para que el lector anuncie cada dato junto a su título. |
| ¿Cuándo usar una tabla y cuándo no? | Solo para datos con dos dimensiones; para maquetar sirve Grid. |
| ¿Por qué no poner las celdas en `display: block` para hacer la tabla adaptable? | Porque destruye la relación entre encabezado y celda; en móvil es mejor una lista de tarjetas con los mismos datos. |

## Formularios

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué asociar cada `label` con `for` e `id`? | Para que hacer clic en el texto enfoque el campo y el lector anuncie su nombre. |
| ¿Por qué un `placeholder` no sustituye a la etiqueta? | Porque desaparece al escribir y suele tener poco contraste. |
| ¿Cuándo agrupar controles con `fieldset` y `legend`? | Cuando varios controles responden a la misma pregunta, como un grupo de radios. |
| ¿Cuándo usar `novalidate`? | Solo si JavaScript muestra sus propios mensajes; si no, el envío no hace nada visible. |
| ¿Por qué validar también en el servidor si ya hay validación nativa? | Porque cualquiera puede enviar la petición a mano y saltarse el navegador. |
| ¿Cuándo usar `type="number"` y cuándo `type="text"`? | `number` para cantidades con las que se calcula; `text` para códigos, aunque tengan cifras. |
| ¿Por qué ligar el mensaje de error con `aria-describedby`? | Para que el lector lo anuncie al llegar al campo, algo que un borde rojo no hace. |
| ¿Qué hace `required` en un campo? | Hace que el navegador bloquee el envío mientras el campo esté vacío y muestre su aviso. |
| ¿Por qué no marcar un campo obligatorio solo con un asterisco de color? | Porque el color no llega a todos los usuarios; el texto de la etiqueta debe decir que es obligatorio. |

## XML y validación

| Pregunta | Respuesta |
| --- | --- |
| ¿Cuál es la diferencia entre bien formado y válido? | Bien formado cumple la gramática XML (lenguaje de marcado extensible); válido cumple además un esquema que fija qué elementos existen y en qué orden. |
| ¿Cuándo usar XML y cuándo JSON (notación de objetos de JavaScript)? | XML cuando el contrato lo exige, como en administración, banca o industria; JSON para el resto. |
| ¿Por qué validar contra un esquema y no solo comprobar que el XML abre? | Porque un documento bien formado puede llevar un elemento mal colocado, y sin esquema eso aparece en producción. |
| ¿Cuándo hace falta un prefijo en un elemento XML? | Cuando el documento mezcla espacios de nombres y dos esquemas definen un `total` distinto: el prefijo, declarado con `xmlns:prefijo`, indica a cuál pertenece. |
| ¿Cuándo incrustar un SVG (gráficos vectoriales escalables) en línea en vez de usar `img`? | Cuando hay que estilizarlo con CSS o hacerlo accesible desde el propio documento. |
| ¿Cuándo añadir `role="img"` y `title` a un SVG? | Cuando transmite información; si es decorativo, se oculta con `aria-hidden="true"`. |
| ¿Por qué los atributos XML llevan siempre comillas? | Porque la gramática XML lo exige: sin ellas el documento no es bien formado y no se analiza. |
| ¿Qué pasa si un XML tiene dos elementos raíz? | No es bien formado, y el analizador lo rechaza con un error de sintaxis. |

## Cascada y especificidad

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué evitar `!important`? | Porque traslada el conflicto a la siguiente regla y el CSS acaba como una cadena de excepciones. |
| ¿Por qué estilizar con clases y no con identificadores? | Porque el `id` pesa más y obliga a escribir selectores más fuertes para sobrescribirlo después. |
| ¿Cuándo gana la última regla del fichero? | Cuando las reglas en conflicto tienen la misma especificidad; si no, gana la más específica. |
| ¿Qué hace `:is()` en un selector? | Agrupa varios selectores en uno y cuenta con la especificidad del más fuerte de ellos. |
| ¿Por qué el `color` llega a los hijos y el `padding` no? | Porque la tipografía y el color se heredan, y las cajas como margen, relleno y borde no. |
| ¿Cuándo usar propiedades personalizadas (`--variable`)? | Para valores que se repiten en muchos sitios, como colores, espaciados o el tema oscuro. |
| ¿Por qué las hojas van de base a utilidades y no al revés? | Porque cuanto más abajo, más específico y menos reutilizable; al invertirlo, las reglas se pisan entre sí. |
| ¿Qué ocurre cuando una regla no se aplica aunque el selector parece correcto? | Gana otra regla por especificidad u orden, y el inspector muestra cuál aparece tachada. |

## Caja y layout

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué poner `box-sizing: border-box` en todo el documento? | Para que el ancho incluya relleno y borde, y dos columnas al 50 por ciento quepan sin desbordar. |
| ¿Cuándo colapsan los márgenes verticales? | Entre bloques adyacentes sin relleno, sin borde y sin contexto nuevo; dentro de Flexbox o Grid no colapsan. |
| ¿Cuándo usar `gap` en vez de márgenes entre hijos? | Siempre que los hijos estén en Flexbox o Grid, porque el espacio no se suma ni se colapsa. |
| ¿Cuándo elegir Grid frente a Flexbox? | Grid cuando hay filas y columnas a la vez; Flexbox cuando es una fila o una columna que reparte espacio. |
| ¿Por qué un `absolute` aparece en la esquina de la página? | Porque ningún ancestro está posicionado y se coloca respecto al bloque inicial; basta `position: relative` en el padre. |
| ¿Por qué `z-index` no sube un elemento por encima de otro? | Porque solo compara elementos del mismo contexto de apilamiento, y `transform` o `filter` crean uno nuevo. |
| ¿Cuándo usar `rem` en lugar de `px` para el tamaño del texto? | Casi siempre, porque `rem` parte del tamaño que el usuario fija en su navegador y `px` lo ignora. |
| ¿Por qué limitar los párrafos con `max-width: 68ch`? | Para quedarse entre 45 y 75 caracteres por línea, que es la medida cómoda de lectura. |

## Adaptable y publicación

| Pregunta | Respuesta |
| --- | --- |
| ¿Cuándo poner un punto de ruptura? | Cuando el diseño se rompe a ese ancho; el valor sale del contenido, no de un catálogo de dispositivos. |
| ¿Por qué escribir primero el CSS para móvil? | Porque el caso estrecho es el más restrictivo y obliga a priorizar lo esencial. |
| ¿Cuándo usar una consulta de contenedor en lugar de `@media`? | Cuando el componente debe adaptarse al hueco donde vive y no a la ventana, para poder reutilizarlo. |
| ¿Por qué poner `img { max-width: 100% }`? | Para que ninguna imagen sea más ancha que su contenedor, algo que en móvil desborda la pantalla. |
| ¿Qué hace `srcset` junto con `sizes`? | Elige la resolución según el ancho que ocupa la imagen, para no descargar la de escritorio en el móvil. |
| ¿Por qué ocultar la navegación en `@media print`? | Porque en papel no es interactiva ni aporta, y las URL (localizador uniforme de recursos) de los enlaces se muestran para sustituir al clic. |
| ¿Cuándo crear `robots.txt` y `sitemap.xml`? | Al publicar, para indicar a los buscadores qué rastrear y qué URL públicas existen. |
| ¿Por qué tener una página `404` propia? | Para que quien llega a una URL inexistente vea una salida y no un error genérico del servidor. |

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
