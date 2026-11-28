---
title: "Documentos web · Autoevaluación"
description: "Cuarenta preguntas sobre estructura, formularios, XML, cascada, caja y maquetación, con la explicación de cada respuesta y de los errores de razonamiento que lleva cada distractor."
section: cliente
unit: documentos
unit_n: 1
kind: autoevaluacion
order: 60
revision: 2026-11
estado: borrador
tags:
  - html
  - css
  - autoevaluacion
---

# Documentos web · Autoevaluación

Aquí tienes cuarenta preguntas de cuatro opciones con una sola respuesta correcta. Contéstalas sin mirar el resumen técnico, anota la letra de cada una y solo después pasa a la sección de claves. Cada explicación nombra el error de razonamiento que lleva cada distractor, así que los fallos te dicen qué repasar.

## Estructura y semántica

**1.** Un documento tiene una cabecera con logotipo, una navegación y un contenido principal. ¿Qué elementos describen esa estructura sin recurrir a `div` genéricos?

- a) `div#top`, `div.menu` y `div.contenido`, con nombres que describan el aspecto
- b) `section`, `section` y `article`, sin ningún encabezado dentro
- c) `header`, `nav` y `main`
- d) `table` con tres filas, una por cada bloque

**2.** ¿Cuántos elementos `h1` debería tener, como norma, una página con un único tema principal?

- a) Uno
- b) Ninguno, porque el navegador toma el título de la pestaña del elemento `title`
- c) Uno por cada sección visible
- d) Tantos como líneas ocupe el titular en pantalla

**3.** Observa la jerarquía de encabezados de una página:

```html
<h1>Facturas</h1>
<h3>Primer trimestre</h3>
<h2>Detalle</h2>
```

¿Qué problema tiene?

- a) Ninguno: el navegador reajusta los niveles al pintar la página
- b) El `h1` no puede estar seguido de ningún otro encabezado
- c) Ninguno, porque los encabezados solo cuentan para el buscador
- d) Salta de `h1` a `h3` sin pasar por `h2`, así que el lector de pantalla pierde un nivel al listar los encabezados

**4.** ¿Cuál de estos usos de `aside` es correcto?

- a) Como cajón de sastre para cualquier bloque que no encaje en otro sitio
- b) Para contenido tangencial, como una nota al margen o enlaces relacionados con el artículo
- c) Para sustituir a `main` cuando la página tiene barra lateral
- d) Para el pie de página, porque aparece al final del documento

**5.** Un bloque de noticia tendría sentido copiado en otra web. ¿Qué elemento lo describe mejor?

- a) `section`, porque siempre tiene un título propio
- b) `div` con la clase `noticia`
- c) `aside`, porque la noticia es un contenido secundario
- d) `article`

**6.** Observa esta lista:

```html
<ul>
  <div class="grupo">
    <li>Pendientes</li>
    <li>Pagadas</li>
  </div>
</ul>
```

¿Qué problema tiene?

- a) La lista solo admite `li` como hijos directos, y el `div` rompe la estructura que lee el lector de pantalla
- b) Ninguno: el navegador lo muestra igual, así que es válido
- c) Falta el atributo `role="list"` en el `ul`
- d) Los `li` deben ir dentro de un `section`

## Texto, enlaces, imágenes y tablas

**7.** Un enlace dice «Haz clic aquí» en una página de facturas. ¿Por qué es un problema?

- a) No lo es: el lector de pantalla lee el párrafo completo antes de anunciar el enlace
- b) Solo es un problema si el enlace no tiene un color distinto del texto
- c) Un lector de pantalla puede listar todos los enlaces fuera de contexto, y ese texto no dice a dónde lleva
- d) Porque la norma exige que todos los enlaces tengan más de cinco palabras

**8.** ¿Qué elemento usarías para el botón «Eliminar factura», que ejecuta una acción sin cambiar de URL (localizador uniforme de recursos)?

- a) Un `a` con `href="#"` y un manejador de clic
- b) Un `button` con `type="button"` y su manejador de clic
- c) Un `span` con estilo de enlace y un evento de clic
- d) Un `a` con `href="javascript:void(0)"`

**9.** En una página hay dos imágenes: un gráfico que muestra una tendencia de ventas y un separador decorativo. ¿Qué combinación de `alt` es correcta?

- a) Gráfico con `alt=""` y separador con `alt="separador"`
- b) Gráfico con `title` y separador sin atributo `alt`
- c) Ambas con `alt` vacío, para que el lector no las anuncie
- d) Gráfico con un `alt` que describe la tendencia y separador con `alt=""`

**10.** ¿Qué atributos evitan que la maqueta salte cuando termina de cargar una imagen?

- a) `width` y `height` con las dimensiones reales de la imagen
- b) `loading="lazy"` en la imagen principal de la página
- c) Un `alt` con una descripción larga
- d) `srcset` con tres tamaños distintos

**11.** Esta tabla tiene dos filas de datos:

```html
<table>
  <tr><td>Primero</td><td>120</td></tr>
  <tr><td>Segundo</td><td>145</td></tr>
</table>
```

¿Qué falta para que el lector pueda anunciar «Importe, segundo trimestre: 145»?

- a) Un `div` alrededor de cada fila
- b) Encabezados `th` con `scope` y un `caption` que dé título a la tabla
- c) Un `aria-hidden` en cada celda
- d) Que la tabla use `display: grid` en lugar de la maqueta de tabla

**12.** ¿Cuál es una buena decisión para una tabla de datos que se consulta en móvil?

- a) Aplicar `display: block` a todas las celdas para que se apilen
- b) Usar una tabla para colocar la cabecera y la barra lateral
- c) Mostrar una lista de tarjetas con los mismos datos en móvil y la tabla solo en pantallas anchas
- d) Quitar los `th` para que cada celda pese lo mismo

## Formularios

**13.** Un campo tiene `placeholder="Correo electrónico"` y no tiene ninguna `label`. ¿Qué síntoma aparece?

- a) Ninguno: el placeholder se anuncia igual que una etiqueta en todos los lectores
- b) El campo se envía siempre vacío, aunque el usuario escriba
- c) El navegador rechaza el formulario sin mostrar ningún mensaje
- d) Al escribir, la pista desaparece y el lector de pantalla anuncia el campo sin un nombre fiable

**14.** Observa el formulario:

```html
<form novalidate>
  <input id="email" name="email" type="email" required>
  <button type="submit">Enviar</button>
</form>
```

Un usuario escribe «hola» y pulsa Enviar, en una página sin JavaScript. ¿Qué ocurre?

- a) El formulario se envía con «hola», porque `novalidate` desactiva la comprobación del navegador y nada la sustituye
- b) El navegador muestra el error de formato, como si `novalidate` no existiera
- c) El formulario no se envía, porque `required` bloquea el botón
- d) El campo se envía vacío, porque `type="email"` no admite texto

**15.** ¿Qué estructura hace que un grupo de tres radios se anuncie como grupo, con su pregunta?

- a) Un `div` con un `p` encima que contiene la pregunta
- b) Tres `label` sueltos, sin ningún `input` asociado
- c) Un `fieldset` con un `legend` que contenga la pregunta
- d) Un `section` con un `aria-label` distinto en cada radio

**16.** Un campo obligatorio se marca solo con un asterisco de color rojo. ¿Qué problema tiene?

- a) Ninguno: el asterisco es el estándar y el lector lo anuncia como obligatorio
- b) Quien no distingue el color no lo ve, y el lector de pantalla no lo anuncia; la obligatoriedad debe estar en el texto de la etiqueta o en `required`
- c) Un asterisco solo vale si está fuera de la etiqueta
- d) El campo necesita `tabindex="-1"` para que el lector lo anuncie

**17.** Un error de validación aparece solo como un borde rojo. ¿Qué falta para que lo sepa quien usa un lector de pantalla?

- a) Asociar el mensaje al campo con `aria-describedby` y anunciarlo en una región viva
- b) Cambiar el borde a verde cuando el campo está bien
- c) Añadir `tabindex="0"` al mensaje de error
- d) Repetir el mensaje en el `title` del formulario

**18.** Observa estos tres campos:

```html
<input id="a" tabindex="2">
<input id="b">
<input id="c" tabindex="1">
```

Si el usuario pulsa Tabulador desde el inicio de la página, ¿en qué orden recibe el foco?

- a) a, b, c
- b) b, a, c
- c) a, c, b
- d) c, a, b

**19.** Un icono SVG (gráficos vectoriales escalables) en línea es la única señal de error de un campo de formulario. ¿Qué le añadirías para que se pueda entender?

- a) `aria-hidden="true"`, para que el lector no lea el icono dos veces
- b) `tabindex="-1"`, para sacarlo del orden de tabulación
- c) `role="img"` y un `title` dentro del propio SVG, o un texto equivalente cercano
- d) `hidden`, para que el lector no lo vea

## XML y documentos válidos

**20.** Un documento XML (lenguaje de marcado extensible) tiene dos elementos raíz, `factura` y `cliente`, al mismo nivel. ¿Qué afirmación es correcta?

- a) Está bien formado, porque cada etiqueta se cierra correctamente
- b) No está bien formado: un documento XML solo puede tener un elemento raíz
- c) Es válido, porque ningún DTD (definición de tipo de documento) lo contradice
- d) Solo es un problema si el documento viaja por HTTP (protocolo de transferencia de hipertexto)

**21.** En un documento XML aparece este texto: `<linea>Filtro & aceite</linea>`. ¿Qué afirma la gramática XML?

- a) Está bien formado: el `&` solo es un problema en HTML (lenguaje de marcado de hipertexto)
- b) Está bien formado y es válido, porque el contenido de texto es libre
- c) No está bien formado: el `&` debe escribirse como `&amp;`
- d) Solo falla si falta el atributo `xmlns` en la raíz

**22.** ¿Qué resuelve el prefijo de `<fac:total>` frente a un `<total>` sin prefijo en un documento que mezcla dos esquemas?

- a) Evita que dos elementos con el mismo nombre local se confundan, porque cada uno pertenece a un espacio de nombres distinto
- b) Hace que el total se calcule solo con los decimales de la factura
- c) Cambia el orden en que los elementos aparecen dentro del esquema
- d) Sustituye la necesidad de declarar `xmlns` en la raíz

**23.** Un esquema XML exige que `total` vaya después de las `linea`, pero el documento los tiene al revés. ¿Qué ocurre?

- a) Sigue siendo válido, porque en XML el orden de los hermanos no importa
- b) Sigue siendo válido, porque los errores de orden solo se detectan al pintar la página
- c) Deja de estar bien formado, porque el orden es parte de la gramática XML
- d) No es válido: el esquema fija el orden y el validador lo rechaza, aunque esté bien formado

**24.** ¿Cuál es el argumento más sólido para usar XML en lugar de JSON (notación de objetos de JavaScript)?

- a) Es más corto y ocupa menos bytes en la respuesta
- b) Un contrato que exige un esquema formal y espacios de nombres, como ocurre en administración o banca
- c) El navegador lo pinta sin necesidad de CSS (hojas de estilo en cascada)
- d) Permite cambiar el formato de una fecha sin avisar a nadie

## Cascada y especificidad

**25.** Calcula la especificidad del selector `#menu li.activo a[href]`.

- a) (0,2,2)
- b) (1,1,2)
- c) (1,2,1)
- d) (1,2,2)

**26.** Observa estas dos reglas:

```css
#lista li { color: navy; }
.caja li.destacado { color: crimson; }
```

Un `li class="destacado"` está dentro de `<ul id="lista">`, que a su vez está dentro de `<div class="caja">`. ¿De qué color se pinta?

- a) Azul marino (navy), porque el identificador de la primera regla pesa más que las dos clases
- b) Carmesí (crimson), porque tiene dos clases y eso lo hace más específico
- c) Carmesí (crimson), porque la segunda regla aparece después y la última gana
- d) Depende del navegador, porque la cascada no es fija

**27.** Un compañero añade `!important` a una regla para arreglar un color. ¿Qué problema introduce?

- a) Ninguno: `!important` es la forma recomendada de resolver conflictos de estilo
- b) Obliga a usar otro `!important` en la siguiente regla que quiera ganar, y el CSS se vuelve difícil de mantener
- c) Reduce la especificidad de la regla, así que pierde contra cualquier selector
- d) Impide que el color se herede hacia los elementos hijos

**28.** Observa estas dos hojas, cargadas en este orden:

```css
/* base.css */
.boton { color: red; }

/* componentes.css, cargada después */
button { color: blue; }
```

¿De qué color se pinta un `<button class="boton">`?

- a) Azul, porque la hoja cargada después siempre gana
- b) Azul, porque el elemento tiene prioridad sobre la clase
- c) Rojo, porque la clase tiene más especificidad aunque su hoja vaya antes
- d) Ninguno de los dos, porque el navegador descarta las reglas en conflicto

**29.** En un `div` con `color: green` y `border: 2px solid`, ¿qué propiedad hereda un `span` que está dentro?

- a) El color, porque es heredable; el borde no, porque pertenece a la caja
- b) El borde, porque el `span` está dentro del `div`
- c) Ninguna, porque la herencia solo existe en las listas
- d) Ambas, porque toda propiedad se hereda de forma automática

**30.** ¿Cuál es la especificidad del selector `:is(.nav, #pie) a`?

- a) (0,1,1)
- b) (0,2,1)
- c) (0,1,0)
- d) (1,0,1)

## Modelo de caja y layout

**31.** Observa esta hoja:

```css
.col {
  display: inline-block;
  width: 50%;
  padding: 1rem;
  border: 1px solid;
  box-sizing: content-box;
}
```

Dos elementos `.col` van dentro de un contenedor de 800 px, y 1rem equivale a 16 px. ¿Cuánto ocupa cada uno y qué pasa con el segundo?

- a) 400 px cada uno, y caben los dos sin problema
- b) 432 px cada uno, y el segundo cabe por poco
- c) 434 px cada uno, y el segundo salta de línea porque 868 px superan los 800 px
- d) 800 px cada uno, y el segundo se encoge solo

**32.** Observa esta hoja:

```css
section { margin-bottom: 40px; }
.bloque { margin-top: 24px; }
```

Un `section` va seguido de un `div class="bloque"` en flujo normal. ¿Qué hueco vertical hay entre ambos?

- a) 64 px, la suma de los dos márgenes
- b) 40 px, porque los márgenes verticales se colapsan y gana el mayor
- c) 24 px, porque manda el último margen de la cadena
- d) 40 px, pero solo si los dos elementos aparecen en ese orden en la hoja

**33.** Una página tiene cabecera, barra lateral y pie, y en móvil la barra lateral debe pasar debajo del contenido sin tocar el HTML. ¿Qué herramienta es la adecuada?

- a) Flexbox con `order` en cada hijo, cambiado según la pantalla
- b) Flexbox con `flex-wrap` y anchos fijos en píxeles
- c) Una tabla con `colspan` para cada bloque de la página
- d) Grid con `grid-template-areas` y un cambio de áreas dentro de una `@media`

**34.** Una insignia con `position: absolute` aparece en la esquina de la página, no dentro de su tarjeta. ¿Qué falta?

- a) Un ancestro con `position: relative` que sirva de referencia
- b) Un `z-index` mayor que el de la tarjeta
- c) Un `display: block` en la propia insignia
- d) Un `float` en la tarjeta

**35.** Observa esta hoja:

```css
.padre { transform: translateX(0); }
.padre .hijo { position: relative; z-index: 9999; }
.vecino { position: relative; z-index: 1; }
```

El `.hijo` tiene `z-index: 9999` y el `.vecino` tiene `z-index: 1`, pero el `.vecino` se pinta encima. ¿Por qué?

- a) Los valores de `z-index` se comparan como texto, y «1» gana a «9999»
- b) El `transform` del padre crea un contexto de apilamiento, y el `z-index` del hijo solo compite dentro de él
- c) El `z-index` solo funciona con `position: static`
- d) El navegador ignora `z-index` en los elementos que están dentro de `main`

## Diseño adaptable y publicación

**36.** ¿Qué rango de tamaño de letra permite esta regla?

```css
h1 { font-size: clamp(1.5rem, 1rem + 2vw, 2.5rem); }
```

- a) Entre 1rem y 2.5rem, porque la expresión central marca el mínimo
- b) Entre 1.5rem y 2vw, porque el segundo valor es el máximo
- c) Entre 1.5rem y 2.5rem: nunca menos ni más, y la expresión decide el tamaño dentro de ese rango
- d) Fijo en 2rem, porque `clamp` siempre elige el valor central

**37.** Una imagen tiene `width="800"` como atributo y la hoja contiene `img { max-width: 100%; height: auto; }`. La imagen está en un contenedor de 328 px dentro de un móvil de 360 px. ¿Qué ancho ocupa?

- a) 800 px, y la imagen desborda la pantalla
- b) 800 px, y el navegador la reescala sola al terminar de cargar
- c) 360 px siempre, porque el ancho de la ventana manda sobre cualquier contenedor
- d) 328 px como máximo, con la altura proporcional al ancho

**38.** Un archivo `estilos.css` se sirve con `Content-Type: text/plain`. ¿Qué ocurre?

- a) El navegador puede ignorar la hoja por seguridad, y la pestaña de red muestra un tipo que no es `text/css`
- b) La página se muestra como texto plano, porque el navegador toma el tipo de la página principal
- c) Ninguno: el navegador aplica cualquier hoja cuya extensión sea `.css`
- d) Solo falla la codificación de los caracteres, pero la hoja sí se aplica

**39.** ¿Qué hace una línea `Disallow: /admin/` en un `robots.txt`?

- a) El servidor deja de responder a cualquier petición dirigida a `/admin/`
- b) Pide a los rastreadores que cumplen el protocolo que no rastreen `/admin/`, pero no impide que alguien abra esa ruta
- c) Cifra el contenido de la carpeta `/admin/` para que no se lea desde fuera
- d) Hace privada la carpeta para quien no tenga contraseña

**40.** Una página está en `https://ejemplo.com/clientes/alta/` y contiene `<link href="datos.css">`. ¿A qué recurso apunta?

- a) A `https://ejemplo.com/datos.css`, porque las rutas relativas siempre parten de la raíz
- b) A `https://ejemplo.com/clientes/datos.css`, porque sube un nivel desde `alta`
- c) A `https://ejemplo.com/clientes/alta/datos.css`, porque la barra final convierte `alta/` en la carpeta base
- d) A `https://ejemplo.com/clientes/alta/datos.css`, pero solo si el servidor redirige la barra final

## Claves y explicaciones

1. **c)** Un documento con `header`, `nav` y `main` declara el papel de cada bloque, y el lector lo anuncia sin trabajo extra. Un `div` con nombre descriptivo describe el aspecto y no el papel, así que el lector no sabe que es navegación (a); una tabla para maquetar confunde datos con diseño (d).

2. **a)** Una página tiene un único tema principal, y su `h1` es el título de ese contenido. Quien elige el nivel por el tamaño de letra (d) confunde estilo con jerarquía, y quien cree que `title` lo sustituye (b) confunde la pestaña con el contenido.

3. **d)** La jerarquía salta de `h1` a `h3` sin `h2` en el primer bloque, y el lector pierde ese nivel al listar encabezados. Quien piensa que el navegador corrige los niveles (a) confunde lo que se pinta con la estructura, y quien cree que los encabezados solo cuentan para el buscador (c) olvida al lector de pantalla.

4. **b)** `aside` es para contenido tangencial, como una nota o unos enlaces relacionados, que no hace falta para leer el principal. Usarlo como cajón de sastre (a) lo convierte en un contenedor sin sentido, y usarlo en lugar de `main` (c) deja la página sin contenido principal.

5. **d)** `article` es una pieza autónoma: una noticia tendría sentido copiada en otra web. Quien elige `section` (a) confunde agrupar dentro de un documento con ser autónomo, y quien elige un `div` (b) no declara ningún papel.

6. **a)** Un `ul` solo admite `li` como hijos directos, y el `div` interpuesto rompe la lista que anuncia el lector. Quien dice que se ve igual, así que es válido (b), confunde lo que se pinta con lo que es válido, y quien busca un atributo que lo arregle (c) cree que `role` corrige un error de anidamiento.

7. **c)** El lector de pantalla puede listar todos los enlaces sin su párrafo, y «haz clic aquí» no dice a dónde lleva. Quien cree que el lector siempre lee el párrafo entero (a) ignora ese modo de navegación, y quien atribuye el problema al color (b) confunde el aspecto con el destino.

8. **b)** Un `button` ejecuta una acción sin cambiar de URL y recibe foco y activación con Intro o Espacio sin código extra. Un `a` con `href="#"` (a) rompe el clic con tecla modificadora y el menú contextual, y un `span` (c) no recibe foco ni se activa con teclado sin trabajo adicional.

9. **d)** El gráfico transmite información, así que su `alt` describe la tendencia; el separador es decorativo, y `alt=""` evita que el lector lo anuncie. Poner `title` en lugar de `alt` (b) deja la imagen sin nombre, y vaciar también el gráfico (c) borra la información que contiene.

10. **a)** `width` y `height` indican la proporción, y el navegador reserva el hueco antes de que llegue la imagen. Poner `loading="lazy"` en la imagen principal (b) retrasa justo lo que más se ve, y `srcset` (d) elige qué archivo se descarga sin indicar cuánto espacio reservar.

11. **b)** Sin `th` con `scope` y sin `caption`, el lector no sabe qué encabezado corresponde a cada celda. Un `div` por fila (a) no crea ninguna relación entre celda y encabezado, y `aria-hidden` en las celdas (c) oculta justo lo que hay que anunciar.

12. **c)** En móvil, la lista de tarjetas conserva los datos, y la tabla queda para pantallas anchas, donde sí tiene dos dimensiones que mostrar. Aplicar `display: block` a las celdas (a) destruye la relación con sus encabezados, y usar una tabla para la cabecera y la barra lateral (b) es maquetar con tablas.

13. **d)** El placeholder desaparece al escribir y no siempre se toma como nombre del campo, así que el lector puede anunciarlo sin un nombre fiable. Quien cree que el placeholder equivale a una etiqueta (a) olvida que desaparece, y quien piensa que el navegador rechaza el envío sin mensaje (c) confunde un campo sin nombre con un formulario sin validación.

14. **a)** Con `novalidate`, el navegador no comprueba el campo, así que envía «hola»; sin código propio, nadie muestra el error y es el servidor quien debe rechazarlo. Quien cree que el navegador sigue validando (b) olvida que `novalidate` lo desactiva, y quien atribuye el bloqueo a `required` (c) ignora que ese atributo solo actúa con la validación nativa activa.

15. **c)** El `fieldset` agrupa los controles y el `legend` les da nombre, así que el lector anuncia la pregunta al entrar en el grupo. Un `div` con el texto encima (a) no asocia la pregunta a los radios, y tres `aria-label` distintos (d) describen cada radio sin formar un grupo.

16. **b)** El color no se anuncia, y quien no lo distingue no lo ve, así que la obligatoriedad debe estar en el texto de la etiqueta o en `required`. Quien cree que el asterisco basta (a) confunde lo visual con lo que se anuncia, y quien añade `tabindex="-1"` (d) saca el campo del orden de tabulación en lugar de avisar de algo.

17. **a)** El error debe estar asociado al campo con `aria-describedby` y anunciarse en una región viva, o el lector no lo oye. Cambiar el borde a verde (b) sigue dependiendo del color, y un `tabindex` en el mensaje (c) solo mueve el foco sin anunciar nada.

18. **d)** Primero reciben foco los `tabindex` positivos de menor a mayor, y después los de valor 0 en el orden del código: c (1), a (2) y b. Quien sigue el orden del código (a) ignora los valores positivos, y quien pone b primero (b) trata el 0 como si fuera menor que cualquier número positivo.

19. **c)** Un SVG informativo se nombra dentro de sí mismo con `role="img"` y un `title`, o con un texto equivalente cercano. Quien lo oculta con `aria-hidden` (a) quita la información a quien la necesita, y quien lo saca del orden de tabulación con `tabindex="-1"` (b) no cambia nada de lo que se anuncia.

20. **b)** Un documento XML solo puede tener un elemento raíz, así que con dos al mismo nivel no está bien formado, aunque cada etiqueta esté cerrada. Quien cree que cerrar etiquetas basta (a) confunde una condición necesaria con una suficiente, y quien piensa que la falta de DTD lo valida (c) confunde ausencia de restricciones con cumplimiento.

21. **c)** En XML, un `&` suelto no es válido: debe escribirse como `&amp;`. Quien dice que el `&` solo importa en HTML (a) aplica a XML la tolerancia de HTML, y quien cree que el texto libre es válido (b) confunde lo que se puede escribir como contenido con la gramática.

22. **a)** El prefijo asocia cada `total` a su espacio de nombres, así que dos esquemas pueden usar el mismo nombre local sin chocar. Quien atribuye al prefijo un cálculo (b) confunde espacio de nombres con procesamiento, y quien cree que sustituye a `xmlns` (d) olvida que el prefijo necesita esa declaración.

23. **d)** El esquema fija el orden de los hermanos, así que un `total` mal colocado no cumple y el validador lo rechaza, aunque el documento esté bien formado. Quien cree que el orden no importa en XML (a) confunde la gramática con el esquema, y quien dice que el orden afecta a que esté bien formado (c) mezcla los dos niveles de comprobación.

24. **b)** Cuando un contrato exige un esquema formal con espacios de nombres, como en administración o banca, XML es la opción que lo cumple, y la decisión depende del contrato y no de la longitud. Quien elige XML porque es más corto (a) confunde brevedad con fiabilidad, y quien cree que el navegador pinta XML sin CSS (c) confunde un árbol de datos con una página.

25. **d)** Un identificador (1,0,0), dos clases o atributos (`.activo` y `[href]`, que suman 0,2,0) y dos elementos (`li` y `a`, que suman 0,0,2) dan (1,2,2). Quien olvida el identificador (a) pierde la columna que más pesa, y quien cuenta un elemento menos (c) deja fuera la `a` o la `li` de la suma.

26. **a)** La columna de identificadores decide antes que la de clases, así que `#lista li` (1,0,1) gana a `.caja li.destacado` (0,2,1) aunque tenga menos clases. Quien cuenta solo el número de clases (b) compara sumas en lugar de columnas, y quien mira el orden (c) lo usa solo cuando la especificidad empata.

27. **b)** `!important` cambia la importancia de origen, no la especificidad, y obliga a la siguiente regla a usar otro `!important` para ganar. Quien lo ve como solución (a) confunde el síntoma con la causa, y quien dice que reduce la especificidad (c) confunde la especificidad con la importancia.

28. **c)** Gana la regla de clase, porque `.boton` (0,1,0) supera a `button` (0,0,1), y el orden de las hojas solo decide cuando hay empate. Quien piensa que la hoja cargada después siempre gana (a) aplica el orden antes que la especificidad, y quien da prioridad al elemento sobre la clase (b) confunde tipo con clase.

29. **a)** El color es heredable y pasa del `div` a sus hijos, mientras que el borde pertenece a la caja y no se hereda. Quien cree que estar dentro basta para heredar (b) confunde contención con herencia, y quien dice que toda propiedad se hereda (d) olvida el modelo de caja.

30. **d)** `:is()` toma la especificidad de su argumento más específico, `#pie` (1,0,0), y el `a` añade (0,0,1). Quien se queda con el argumento menos específico (a) ignora el identificador, y quien cuenta `:is()` como una clase (b) suma mal el resultado.

31. **c)** Con `content-box`, el 50 por ciento de 800 px son 400 px de contenido; el relleno (32 px) y el borde (2 px) se suman, y cada columna ocupa 434 px. Dos columnas suman 868 px, más que los 800 del contenedor, así que el segundo salta de línea. Quien olvida el borde (b) llega a 432 px y dice que cabe, y quien cree que el ancho declarado ya incluye relleno y borde (a) cuenta mal el total.

32. **b)** En flujo normal, los márgenes verticales adyacentes se colapsan y gana el mayor, así que el hueco es de 40 px. Quien los suma (a) aplica la intuición de la caja sin colapso, y quien cree que gana el último de la cadena (c) confunde el colapso con una sustitución.

33. **d)** Grid trabaja con dos dimensiones y permite cambiar las áreas dentro de una `@media` sin tocar el HTML. Quien usa `order` en Flexbox (a) fuerza una herramienta de una dimensión y deja el orden de foco distinto del visual, y quien usa una tabla (c) mezcla datos con maquetación.

34. **a)** Un elemento `absolute` toma como referencia el ancestro posicionado más cercano; sin él usa el bloque inicial, y por eso aparece en la esquina. Quien espera que `z-index` lo coloque (b) confunde el orden de capas con la posición, y quien cree que `float` basta (d) confunde flotar con posicionar.

35. **b)** Un padre con `transform` crea un contexto de apilamiento, así que el `z-index` del hijo solo compite dentro de él y no con los elementos de fuera. Quien compara los valores como texto (a) ignora que el `z-index` es numérico, y quien dice que solo funciona con `static` (c) invierte la condición, porque `static` es precisamente el valor que no admite `z-index`.

36. **c)** `clamp(mínimo, preferido, máximo)` nunca baja de 1.5rem ni sube de 2.5rem, y dentro de ese rango la expresión decide el tamaño. Quien toma la expresión central como mínimo (a) confunde el orden de los argumentos, y quien lee el segundo argumento como máximo (b) lo trata como un límite cuando es el valor preferido.

37. **d)** La hoja limita la imagen al ancho del contenedor con `max-width: 100%` y mantiene la proporción con `height: auto`, y el atributo `width` solo sugiere el tamaño inicial. Quien cree que se queda en 800 px (a) olvida que el CSS manda sobre el atributo, y quien dice que la ventana manda sobre el contenedor (c) confunde el ancho de la pantalla con el del hueco donde está la imagen.

38. **a)** El navegador puede ignorar una hoja servida como `text/plain` por seguridad, y la pestaña de red muestra un tipo que no es `text/css`; el servidor debe enviar el tipo correcto. Quien cree que el tipo lo marca la página principal (b) confunde el tipo de cada recurso con el del documento, y quien dice que basta la extensión `.css` (c) ignora que el servidor es quien declara el tipo.

39. **b)** `Disallow` es una petición a los rastreadores que cumplen el protocolo; no restringe el acceso ni oculta nada. Quien la trata como barrera (a) confunde una norma de cortesía con un control de acceso, y quien la cree una forma de privacidad (d) confunde ocultar algo de los buscadores con proteger el contenido.

40. **c)** La URL termina en barra, así que `alta/` es la carpeta base y `datos.css` resuelve a `/clientes/alta/datos.css`. Quien olvida la barra final (b) trata `alta` como un archivo y sube un nivel, y quien cree que una ruta relativa parte de la raíz (a) confunde una ruta relativa con una absoluta.

## Cómo puntuarte

| Puntuación | Qué indica | Qué hacer |
| --- | --- | --- |
| 36 o más (90 % o más) | Dominas el bloque: los fallos son despistes de lectura | Pasa a la unidad 2 y repasa solo las preguntas que fallaste con su explicación |
| 30 a 35 (de 75 % a 87 %) | Base sólida con huecos concretos, casi siempre en cascada, caja o formularios | Relee en el técnico los apartados de los bloques con fallos, repite los procedimientos de la sección 10 y vuelve a responder en tres días |
| Menos de 30 (menos del 75 %) | Faltan ideas base, sobre todo el árbol del documento y el orden de la cascada | Vuelve al resumen conceptual y a los audioapuntes, escribe el esqueleto de una página a mano y repite la autoevaluación completa después |

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
