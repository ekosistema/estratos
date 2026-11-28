---
title: "Documentos web · Resumen conceptual"
description: "Un documento web es una estructura con significado, no una imagen: aquí se entiende por qué el marcado semántico y la cascada de estilos deciden todo lo que viene después."
section: cliente
unit: documentos
unit_n: 1
kind: conceptual
order: 20
revision: 2026-11
estado: borrador
tags:
  - html
  - css
  - semantica
  - accesibilidad
---

# Documentos web · Resumen conceptual

> **En una frase.** Antes de que exista una aplicación hay un documento: una estructura con significado
> que el navegador interpreta y que un lector de pantalla puede recorrer. Si esa base está mal, ninguna
> capa posterior lo arregla.

## Por qué existe este tema

Una persona abre un navegador, escribe una dirección y, en menos de un segundo, ve una página. Entre la tecla y el píxel han pasado varias cosas. El nombre se ha resuelto en una dirección, se ha abierto una
conexión, se ha pedido un recurso y el servidor ha contestado con un texto. Con ese texto, el navegador ha
construido dos árboles (uno de estructura y otro de estilos) para decidir qué se pinta y dónde.

Nada de eso se ve. Por eso la tentación es empezar por lo que se ve: colores, márgenes, columnas. Y ahí
empieza el problema. Un documento construido solo para que se vea bien se rompe en cuanto cambia el
tamaño de la pantalla, lo lee un lector de pantalla, lo indexa un buscador o lo abre un navegador
distinto. Y cuando ese documento tiene que convertirse en una aplicación con formularios, estado y
llamadas al servidor, la deuda se paga entera.

El problema de fondo es que **HTML describe significado y CSS (hojas de estilo en cascada) describe apariencia**. Casi todos los errores caros nacen de mezclarlos: usar una tabla para colocar columnas, un `div` con un `onclick` en
lugar de un botón, o `font-size` en lugar de una jerarquía de encabezados.

## El mapa

```text
   +---------------------+     +---------------------+     +---------------------+
   | 1. PETICION         |     | 2. ESTRUCTURA       |     | 3. PRESENTACION     |
   | url, dns, http,     | --> | html semantico,     | --> | css: cascada, caja, |
   | respuesta, motor    |     | texto, formularios  |     | flex, grid, adaptable|
   +---------------------+     +---------------------+     +---------------------+
                                                                       |
                                                                       v
                                                          +---------------------+
                                                          | 4. PUBLICACION      |
                                                          | validar, medir,     |
                                                          | servir, indexar     |
                                                          +---------------------+
```

Se recorre en ese orden porque es el orden en que se depura: primero se comprueba que la respuesta llega
y con qué tipo, después que la estructura es correcta, después que el estilo se aplica, y solo al final
que el resultado se publica bien.

## Los conceptos, uno a uno

### 1. Un documento es un árbol, no una lista de líneas

**Intuición.** El navegador no lee el HTML como lees tú. Lo convierte en un árbol genealógico de cajas
dentro de cajas, y todo lo que hace después (estilos, eventos, accesibilidad) se apoya en ese árbol.

**Lo formal.** El texto se analiza y produce el árbol del documento, el modelo de objetos del documento (DOM). Cada etiqueta es un nodo con
padre, hijos y atributos. El navegador tolera errores de anidamiento: cierra etiquetas por ti y coloca
lo que falta donde le parece. Esa tolerancia es la causa de la mitad de los errores silenciosos: el
documento «se ve» pero el árbol no es el que creías.

**Ejemplo.** Un `<p>` abierto dentro de un `<a>` y cerrado después del `</a>` produce un árbol distinto
del que sugiere el texto: el navegador parte el enlace en dos elementos `a` y el párrafo acaba conteniendo
el segundo (comprobado en Chrome 156). Se arregla cerrando en orden,
pero el síntoma aparece lejos: un clic que no responde, un lector que lee el enlace dos veces.

### 2. La semántica es la interfaz de los demás

**Intuición.** Usar `<button>` en lugar de un `div` con estilo de botón es como poner una puerta donde
antes había un dibujo de puerta: para quien mira, es igual; para quien la empuja con las manos ocupadas,
no.

**Lo formal.** Los elementos semánticos (`header`, `nav`, `main`, `article`, `section`, `aside`,
`footer`, `button`, `label`, `table` con `th`) declaran el papel de cada parte. De esa declaración salen
gratis el foco con teclado, el anuncio del lector de pantalla, el envío del formulario con Intro y el
índice del buscador. Un `div` no aporta nada de eso: hay que reconstruirlo a mano, y casi nunca se hace
completo.

**Ejemplo.** Un botón hecho con `div` necesita `tabindex="0"`, `role="button"`, escuchar Intro y Espacio
y gestionar el foco visible. Un `<button>` ya lo trae. Las cuatro líneas que ahorras se pagan en tres
fallos de accesibilidad.

### 3. HTML estructura, CSS presenta, y no se mezclan

**Intuición.** El esqueleto y la ropa. Puedes cambiar de ropa sin romperte un hueso; si metes el hueso en
la ropa, cada cambio de temporada requiere cirugía.

**Lo formal.** HTML lleva la estructura y el significado; los atributos de presentación (`bgcolor`,
`align`, `font`) están retirados y su lugar es CSS. La separación permite tres cosas que se necesitan
siempre: cambiar el aspecto sin tocar el contenido, servir el mismo contenido a otro medio (impresión,
lector, texto plano) y cachear el estilo por separado.

**Ejemplo.** Una tabla con `cellpadding` y `bgcolor` para simular una tarjeta se rompe cuando el cliente
pide modo oscuro. La misma tarjeta con `div` semánticos y una clase en CSS cambia con dos líneas, y la
tabla sigue sirviendo para lo que existe: datos tabulares.

### 4. La cascada es un algoritmo, no una intuición

**Intuición.** Cuando dos reglas se pelean por el mismo elemento, no gana la que escribiste más abajo ni
la que te gusta más: gana la que el navegador calcula con tres criterios en orden.

**Lo formal.** Se compara, en este orden: origen e importancia (`!important` de usuario > autor >
navegador), especificidad, orden de aparición. La especificidad se cuenta como tres columnas: identificadores,
clases y atributos y pseudoclases, y elementos y pseudoelementos. Los estilos en línea ganan a todo salvo
`!important`. La herencia solo pasa en propiedades heredables (tipografía, color) y no en caja.

**Ejemplo.** `#menu a` (1,0,1) gana a `.nav a.activo` (0,2,1), aunque el segundo parezca más específico.
El síntoma típico: «pongo el color y no cambia». Se diagnostica mirando qué regla aparece tachada en el
inspector y por qué, no añadiendo `!important`.

### 5. Todo es una caja, y la caja tiene cuatro capas

**Intuición.** Cada elemento es una caja de cartón con relleno dentro, un borde y una etiqueta fuera que
la separa de las demás. El tamaño que ocupa no es el que declaras, salvo que lo decidas tú.

**Lo formal.** El modelo de caja suma contenido, relleno, borde y margen. Con `box-sizing: border-box`, el
ancho declarado incluye relleno y borde, que es lo que casi siempre quieres. Los márgenes verticales de
elementos en flujo normal se colapsan: el mayor gana, no se suman. El desbordamiento y el contexto de
formato (por ejemplo, con `display: flex` o `overflow: hidden`) cambian las reglas de los hijos.

**Ejemplo.** Dos cajas de `width: 50%` con `padding: 1rem` y `box-sizing: content-box` suman más del 100
por ciento y la segunda salta de línea. Con `border-box` y las cajas dentro de un contenedor Flexbox, encajan
(con `inline-block` sigue sobrando el espacio en blanco entre etiquetas). No era el navegador: era la cuenta.

### 6. Del flujo normal a Flexbox y Grid

**Intuición.** El flujo normal es una fila de texto que se llena y baja: sirve para leer, no para
componer. Flexbox reparte una línea; Grid coloca una cuadrícula.

**Lo formal.** En flujo normal los elementos de bloque ocupan el ancho y se apilan; los de línea siguen
el texto. Flexbox distribuye el espacio libre en un eje con `justify-content`, `align-items` y
`gap`, y permite crecer o encoger con `flex`. Grid define filas y columnas con `grid-template`, coloca por
líneas o por áreas y puede ser implícito o explícito. Ninguno sustituye al otro: Flexbox es para una
dimensión dominante, Grid para dos.

**Ejemplo.** Una barra de navegación con logo, enlaces y botón: Flexbox con `gap` y `margin-left: auto`.
Una galería de tarjetas que debe mantener columnas iguales: Grid con `repeat(auto-fit, minmax(16rem, 1fr))`.
Intentar la galería con Flexbox obliga a calcular anchos a mano y se rompe al cambiar el contenido.

### 7. Adaptable no es «móvil y escritorio»

**Intuición.** El diseño adaptable no consiste en hacer dos diseños, sino en uno que se comporta bien
entre 320 y 2560 píxeles sin que nadie lo vigile.

**Lo formal.** Se parte del contenido: tipografía fluida con unidades relativas, anchos máximos con
`max-width`, y puntos de ruptura con `@media` donde el diseño se rompe, no donde lo dice un catálogo de
dispositivos. `clamp()` resuelve tipografía y espaciado sin escalones. Las consultas de contenedor
permiten que un componente responda a su hueco, no al ancho de la ventana.

**Ejemplo.** `font-size: clamp(1rem, 0.9rem + 0.5vw, 1.25rem)` evita el salto brusco entre móvil y
escritorio. Un `@container (min-width: 30rem)` sobre el componente de tarjetas evita tener que rehacer el
diseño cuando el mismo componente aparece en una barra lateral estrecha.

### 8. Un documento se publica, y publicar tiene reglas

**Intuición.** Tener el fichero en tu ordenador no es tener una web, igual que tener una carta escrita no
es haberla enviado.

**Lo formal.** Publicar implica servir los ficheros por HTTP (protocolo de transferencia de hipertexto) con el tipo correcto, con una codificación
declarada, con rutas que no se rompan, con un documento por URL (localizador uniforme de recursos), y con metadatos que permitan indexar y
compartir. Ahí entran `doctype`, `lang`, `meta viewport`, `title` único, `meta description`, canónicas,
`robots.txt` y mapa del sitio.

**Ejemplo.** Un archivo servido como `text/plain` se ve como código en lugar de como página: el servidor
no adivinó la extensión. Y dos páginas con el mismo `title` compiten entre sí en el buscador y se
confunden en el historial y en las pestañas.

## Las confusiones que cuestan horas

**Etiqueta frente a elemento.** La etiqueta es el texto (`<p>`); el elemento es el nodo del árbol con sus
atributos y sus hijos. Confundirlos lleva a buscar «la etiqueta» que no existe tras un error de anidamiento.

**Clase frente a identificador.** La clase agrupa y se reutiliza; el identificador es único y sube la
especificidad. Usar identificadores para estilizar es la causa número uno de CSS que no se puede mantener.

**`display: none` frente a `visibility: hidden`.** El primero saca el elemento del flujo y del árbol de
accesibilidad; el segundo lo oculta pero sigue ocupando sitio. Para ocultar solo a la vista existe la
técnica de texto para lectores de pantalla.

**Ancho frente a tamaño real.** `width` no es lo que ocupa la caja si hay relleno, borde o
`box-sizing: content-box`. El síntoma es un elemento que «no cabe» con un ancho que suma 100 por ciento.

**`alt` frente a `title`.** `alt` es el texto alternativo de la imagen y es obligatorio cuando la imagen
informa; `title` es un complemento que casi nadie ve. Poner la información solo en `title` la hace
inaccesible.

**Diseño adaptable frente a versión móvil.** Una versión aparte se queda obsoleta el día que cambia el
contenido; un diseño adaptable se adapta solo. La segunda es más trabajo al principio y menos para
siempre.

**Validar frente a comprobar.** El validador dice si el marcado cumple la gramática; no dice si el
documento tiene sentido, si el orden de encabezados es correcto ni si un formulario se puede usar con
teclado.

## Tres ideas que completan el cuadro

**El documento también es una API (interfaz de programación de aplicaciones).** El árbol del DOM que construye el navegador es lo que consulta
JavaScript, lo que recorre el lector de pantalla y lo que indexa el buscador. Un marcado correcto es,
literalmente, una interfaz pública de tu página: los tres clientes dependen de él.

**Lo que no se ve también se paga.** Una imagen de 4 MB y una fuente con seis variantes hacen que la
página tarde aunque el HTML sea perfecto. El rendimiento empieza en el documento: qué se carga, en qué
orden, con qué tamaño y si hace falta.

**La accesibilidad no es una lista final.** Es una consecuencia del marcado. Si empiezas con `div` para
todo, la auditoría del final será una reescritura. Si empiezas con elementos que ya hacen su trabajo, la
mitad del cumplimiento viene incluida.

## Conexiones

Esta unidad es la base del bloque cliente. La [unidad 2](../02_Componentes_Guion/README.md) toma estos
documentos y les añade comportamiento: el árbol del DOM que aquí se construye es lo que allí se consulta
y se modifica. La [unidad 3](../03_Usabilidad_Accesibilidad/README.md) audita lo que aquí se marca, y su
dueño de accesibilidad evalúa el resultado.

Hacia delante, el formulario que aquí se escribe se valida de verdad en la
[unidad 4](../../02_Servidor/04_Programacion_Servidor/README.md), y el documento se sirve por HTTP en la
[unidad 7](../../03_Implantacion/07_Despliegue_Operacion/README.md). Pertenece al hilo 1 (petición y
respuesta) y al hilo 5 (accesibilidad).

## Autoevaluación

1. ¿Qué construye el navegador a partir del HTML y en qué orden?
2. ¿Por qué un `div` con estilo de botón no es un botón?
3. ¿Qué tres criterios decide la cascada y en qué orden?
4. Calcula la especificidad de `main .card h2` y de `#lista li`.
5. ¿Qué cambia `box-sizing: border-box` y por qué se usa casi siempre?
6. ¿Cuándo se colapsan los márgenes y cuándo no?
7. ¿Qué diferencia hay entre `display: none`, `visibility: hidden` y la técnica de texto oculto?
8. ¿Por qué no conviene usar puntos de ruptura copiados de un catálogo de dispositivos?
9. ¿Qué aporta `clamp()` frente a dos `@media`?
10. ¿Qué hace que una imagen necesite `alt` y cuándo debe quedar vacío?
11. ¿Por qué el `title` de la página debe ser único?
12. ¿Qué diferencia hay entre un documento válido y un documento correcto?
13. ¿Qué es el flujo normal y por qué existe?
14. ¿Qué consulta de contenedor resuelve que no resuelve una `@media`?

## Claves

1. El árbol del documento (DOM) y el árbol de estilos; después calcula el estilo, maqueta y pinta.
2. Porque no recibe foco ni se activa con Intro o Espacio, y el lector de pantalla no lo anuncia como
   control: hay que reconstruir a mano lo que el elemento nativo da.
3. Origen e importancia, especificidad y orden de aparición.
4. `main .card h2` es (0,1,2); `#lista li` es (1,0,1) y gana.
5. El ancho declarado incluye relleno y borde, así que dos cajas al 50 por ciento caben sin desbordar.
6. Se colapsan los márgenes verticales de elementos en flujo normal; no ocurre dentro de un contexto de
   formato como Flexbox o Grid, ni con relleno o borde por medio.
7. `display: none` lo quita del flujo y de la accesibilidad; `visibility: hidden` lo oculta pero reserva el
   hueco y lo deja fuera de la accesibilidad; la técnica de texto oculto lo deja para lectores de pantalla.
8. Porque el diseño se rompe por contenido y por anchura del contenedor, no por el modelo de teléfono.
9. Una progresión continua sin saltos y con menos reglas que mantener.
10. `alt` describe la información de la imagen cuando la aporta; si es decorativa, va vacío para que el
    lector no la anuncie.
11. Porque identifica la página en pestañas, historial, marcadores y resultados de búsqueda, y evita que
    dos páginas compitan entre sí.
12. Válido cumple la gramática; correcto además tiene sentido, jerarquía y es usable.
13. El comportamiento por defecto de los elementos de bloque y de línea antes de aplicar layout; existe
    para que un documento sin CSS se pueda leer.
14. Una consulta de contenedor responde al ancho del hueco donde vive el componente, no al de la ventana.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
