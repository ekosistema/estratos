---
title: "Componentes y multimedia · Resumen conceptual"
description: "El navegador es un entorno de programación: DOM, eventos, asincronía, estado, componentes y rendimiento explican qué se ejecuta, dónde y cuánto cuesta."
section: cliente
unit: guion
unit_n: 2
kind: conceptual
order: 20
revision: 2026-11
estado: borrador
tags:
  - javascript
  - dom
  - eventos
  - asincronia
---

# Componentes y multimedia · Resumen conceptual

> **En una frase.** El código de una página no corre en el vacío: corre dentro de un entorno que ya tiene
> documento, red, almacenamiento y reglas de seguridad. Entender ese entorno antes que la sintaxis es lo que
> separa un script que funciona en tu ordenador de una interfaz que funciona en el móvil de cualquiera.

## Por qué existe este tema

En la unidad 1 se construyó un documento: un árbol con significado que el navegador pinta. Esta unidad
añade lo que hace que la página reaccione. Un botón que cuenta clics, un formulario que valida antes de
enviar, una lista que se llena con datos de un servidor o un vídeo que se pausa cuando la pestaña queda
oculta. Todo eso ocurre porque JavaScript se ejecuta dentro del navegador y no fuera de él.

La tentación es aprender la sintaxis del lenguaje y luego «pegarlo» a la página. Ahí aparecen los errores
caros. Un listener que se registra dos veces, una variable que se pierde al recargar, una respuesta que
llega después de que el usuario ya cambió de pantalla, o una página que tarda cuatro segundos en ser
interactiva porque descarga un marco entero para mostrar una lista. Ninguno de esos fallos es de sintaxis.
Todos son de modelo.

## El mapa

```text
   +---------------------+     +---------------------+     +---------------------+
   | 1. ENTORNO          |     | 2. ESTRUCTURA VIVA  |     | 3. COMPORTAMIENTO   |
   | navegador, motor,   | --> | el arbol de nodos   | --> | eventos, estado,    |
   | origen, almacenam.  |     | y cambios de estado |     | asincronia, red     |
   +---------------------+     +---------------------+     +---------------------+
                                                                       |
                                                                       v
                                                          +---------------------+
                                                          | 4. ORGANIZACION     |
                                                          | componentes, carga, |
                                                          | rendimiento, medir  |
                                                          +---------------------+
```

Se recorre en ese orden porque es el orden en que el código llega a tener efecto. Primero existe un entorno
con permisos concretos; después hay un árbol que se puede leer y modificar; después ese árbol reacciona a
eventos y a respuestas que llegan cuando quieren; y solo entonces tiene sentido organizar el conjunto en
piezas reutilizables y medir lo que cuesta. Los comportamientos que se describen (orden de microtareas y temporizadores,
colecciones vivas, `target` y `currentTarget`, `fetch` ante un 404, `localStorage`) se comprobaron el 28 de noviembre
de 2026 en Node 26.13 y Chrome 156; el detalle está en el [técnico, parte 1](Guion_Tecnico_Parte1.md) y la
[parte 2](Guion_Tecnico_Parte2.md).

## Los conceptos, uno a uno

### 1. El navegador como entorno de programación

**Intuición.** Tu código es un invitado en un programa enorme que ya tiene pantalla, red, disco y reglas de
convivencia. Tiene permisos concretos, y solo ve lo que ese entorno le deja ver.

**Lo formal.** El navegador incluye un motor de render que construye el DOM (modelo de objetos del documento) y el árbol de estilos y pinta,
un intérprete de JavaScript, la pila de red, el almacenamiento y un modelo de seguridad basado en el origen
(esquema, host y puerto). Un script se ejecuta en el contexto de una página y ese contexto define qué APIs
existen.

**Ejemplo.** El mismo fichero que funciona en el navegador falla en Node al encontrar `document`, porque ese
entorno no lo crea. Y una página servida desde `https://a.example` no puede leer el `localStorage` de
`https://b.example`: el origen es la frontera.

### 2. El DOM como estructura viva

**Intuición.** El HTML (lenguaje de marcado de hipertexto) que descargaste es una fotografía; el DOM es la película. JavaScript lo cambia en
marcha y el navegador repinta lo que cambió.

**Lo formal.** El DOM es un árbol de nodos con API (interfaz de programación de aplicaciones) para buscarlos (`querySelector`), crearlos
(`createElement`), modificarlos y reaccionar a sus eventos. Cambiar el contenido de un nodo recalcula
estilos; si además mueve la geometría, obliga a maquetar de nuevo, que es la parte cara. Las colecciones
como `getElementsByClassName` se actualizan solas, mientras que `querySelectorAll` devuelve una lista fija.

**Ejemplo.** Un contador que hace `el.textContent = n` en cada tick toca un único nodo. Si en cambio
concatenas `innerHTML` dentro de un bucle, reconstruyes el árbol entero: destruyes los nodos, pierdes el foco
de los campos y los listeners que tenían encima.

### 3. El evento como contrato

**Intuición.** Un evento es un aviso con nombre (`click`, `input`, `submit`) que el navegador emite. Quien lo
emite no sabe quién escucha, y quien escucha no necesita saber de dónde viene.

**Lo formal.** Cada evento tiene tipo y objetivo y recorre el árbol en dos fases: captura desde la raíz hasta
el objetivo y burbujeo de vuelta. `addEventListener` registra un oyente con opciones como `once`, `capture`
o `signal`. `preventDefault` cancela la acción por defecto (enviar un formulario, seguir un enlace) y
`stopPropagation` corta el recorrido. El contrato es el nombre del evento y la forma de su objeto.

**Ejemplo.** Un único listener de `click` en un `ul` recibe los clics de todos sus `li`, incluidos los que se
añadan después. `event.target` es el `li` pulsado y `event.currentTarget` es el `ul` donde está el listener.

### 4. La asincronía como norma

**Intuición.** La red, el disco y los temporizadores responden cuando responden. El programa no puede
quedarse parado esperando: JavaScript tiene un solo hilo, así que registra qué hacer después y sigue.

**Lo formal.** El bucle de eventos toma tareas de sus colas (temporizadores, eventos, red) y, tras cada una,
vacía la cola de microtareas, donde van las promesas. Una promesa está pendiente, cumplida o rechazada.
`await` suspende la función que lo contiene sin bloquear el hilo. Un rechazo sin capturar no detiene el resto
del programa, pero deja el error sin tratar y la interfaz en un estado que nadie previó.

**Ejemplo.** En `setTimeout(() => log('a'), 0); Promise.resolve().then(() => log('b'));` se imprime primero
`b`: las microtareas se vacían antes de que el bucle pase a la siguiente tarea, aunque el temporizador sea de
0 ms.

### 5. El estado y dónde vive

**Intuición.** El estado es todo lo que la aplicación recuerda entre un momento y otro. La pregunta difícil no
es cómo cambiarlo, sino en qué sitio vive la verdad.

**Lo formal.** El estado puede vivir en variables de la página, en el propio DOM (el valor de un `input`), en
almacenamiento del navegador (cookies, `localStorage`, IndexedDB) o en el servidor. Cada sitio tiene vida y
alcance distintos: una variable muere al recargar, `localStorage` sobrevive y es por origen, y una cookie
viaja en cada petición. La regla práctica es una sola fuente de verdad y el resto de vistas derivadas de ella.

**Ejemplo.** Un carrito guardado solo en una variable se pierde al recargar. Guardado en `localStorage`
sobrevive, pero el precio final debe confirmarse en el servidor, porque el cliente puede alterar lo que
guardó.

### 6. El componente como unidad reutilizable

**Intuición.** Un componente es una pieza con una entrada y una salida claras, que se puede colocar en varios
sitios sin conocer el resto de la página.

**Lo formal.** Un componente encapsula marcado, estilo y comportamiento detrás de una interfaz: recibe datos o
atributos, emite eventos y no lee variables globales. La web lo ofrece de forma nativa con `template` (una
plantilla inerte que se clona), `slot` (huecos para contenido ajeno) y elementos personalizados, que pueden
usar shadow DOM para aislar sus estilos. Los marcos resuelven lo mismo con más herramientas.

**Ejemplo.** Una tarjeta de producto que recibe `nombre` y `precio` y emite un evento `añadir` sirve igual en
el listado que en la ficha. Si en cambio lee un `carrito` global, ya no se puede usar en otra página.

### 7. El rendimiento del cliente: lo que bajas y lo que ejecutas

**Intuición.** Hay dos costes. Uno es lo que tarda en llegar al navegador (bytes); otro es lo que tarda en
ejecutarse (CPU, unidad central de procesamiento, y pintura). Los paga el usuario, muchas veces en un móvil modesto.

**Lo formal.** Bajar depende del tamaño de scripts, imágenes y fuentes, de la caché y de la compresión.
Ejecutar depende del trabajo en el hilo principal, que es el que atiende entradas y animaciones. Leer y
escribir el DOM de forma alterna fuerza recálculos repetidos. Los scripts `type="module"` se difieren por
defecto, `defer` y `async` controlan el orden, y `requestAnimationFrame` agrupa el trabajo visual al ritmo de
la pantalla. Antes de optimizar hay que medir con la pestaña de rendimiento.

**Ejemplo.** Un bucle que lee `offsetHeight` y escribe `style.height` en cada iteración fuerza un recálculo por
fila. Agrupar primero todas las lecturas y después todas las escrituras da el mismo resultado con una fracción
del coste.

## Las confusiones que cuestan horas

**`==` frente a `===`.** El primero convierte tipos antes de comparar (`0 == ""` es verdadero); el segundo compara tipo y valor, y es el que casi siempre quieres.

**`let` y `const` frente a `var`.** Los dos primeros tienen ámbito de bloque; `var` tiene ámbito de función y se eleva con valor `undefined`, lo que esconde errores.

**`map` frente a `forEach`.** `map` devuelve un array nuevo con los resultados; `forEach` devuelve `undefined` y sirve solo por su efecto.

**`target` frente a `currentTarget`.** El primero es el nodo donde se originó el evento; el segundo es el nodo cuyo listener se está ejecutando en ese momento.

**`fetch` que falla frente a respuesta con error.** Un 404 o un 500 cumplen la promesa con `ok` en `false`; solo un fallo de red o de CORS (intercambio de recursos entre orígenes) la rechaza.

**Promesa frente a temporizador.** Una promesa resuelta se ejecuta antes que un `setTimeout` de 0 ms, aunque se haya registrado después.

**`localStorage` frente a `sessionStorage`.** El primero persiste hasta que alguien lo borre; el segundo se pierde al cerrar la pestaña. Ninguno es un lugar seguro para secretos.

## Tres ideas que completan el cuadro

**El cliente no es de confianza.** Todo lo que corre en el navegador puede ser modificado por quien lo usa. La validación en pantalla mejora la experiencia, pero la regla de negocio se repite en el servidor.

**La interfaz es una función del estado.** Cuando la pantalla no se deduce del estado, aparecen los desajustes: un botón activo que no debería, un contador que miente. Cuanto menos estado duplicado, menos de estos fallos.

**El tiempo es parte del programa.** Una respuesta que llega tarde, una petición repetida o un usuario que cambia de pantalla a mitad de carga son casos normales. Diseñar los estados de carga, error y cancelación es diseñar la aplicación, no adornarla.

## Conexiones

La [unidad 1](../01_Documentos_Web/README.md) entrega el documento que aquí se programa. El árbol del DOM, los
formularios y la semántica de los controles son el punto de partida. Un `button` con un listener funciona
porque el navegador ya lo trataba como botón, mientras que un `div` obliga a reconstruir a mano el foco y el
teclado que este tema da por hechos.

La [unidad 3](../03_Usabilidad_Accesibilidad/README.md) audita lo que aquí se construye. Un componente que
cambia contenido sin anunciarlo, un menú que no responde al teclado o una animación sin alternativa de
movimiento reducido son fallos de comportamiento, no de estilo, y su revisión depende de cómo se programó la
interacción.

## Autoevaluación

1. ¿Qué diferencia hay entre el entorno que ofrece el navegador y el que ofrece Node para un mismo fichero de JavaScript?
2. ¿Qué ocurre en el DOM al asignar `textContent` frente a concatenar `innerHTML` dentro de un bucle?
3. ¿Qué son las fases de captura y burbujeo, y en qué orden recorren el árbol?
4. ¿Por qué `event.target` y `event.currentTarget` pueden ser nodos distintos? Pon un ejemplo.
5. ¿Qué imprime `setTimeout(() => log('a'), 0); Promise.resolve().then(() => log('b'));` y por qué?
6. ¿Qué hace `await` con el hilo principal?
7. ¿Por qué una variable en memoria no sirve para guardar un carrito de compra?
8. ¿Qué piezas nativas permiten crear componentes sin usar un marco?
9. ¿Qué diferencia hay entre el coste de bajar y el de ejecutar una página?
10. ¿Qué problema tiene leer y escribir el layout alternando dentro de un bucle?
11. ¿Por qué `fetch` no rechaza la promesa cuando recibe un 404?
12. ¿Qué consecuencia tiene que la validación de un formulario sea solo del cliente?
13. ¿Qué es una fuente de verdad y por qué conviene tener solo una?

## Claves

1. El navegador añade documento, eventos, almacenamiento, red y reglas de origen. Node no crea `document` ni `window`, así que el mismo código puede no tener dónde apoyarse.
2. `textContent` cambia un nodo de texto. `innerHTML` en un bucle reconstruye el árbol: destruye nodos, con ellos el foco y los listeners, y vuelve a analizar el HTML en cada vuelta.
3. La captura baja desde la raíz hasta el objetivo; el burbujeo sube del objetivo a la raíz. Los listeners de captura se ejecutan en la bajada y, por defecto, los de burbujeo en la subida.
4. Porque el evento burbujea. `target` es el nodo donde se originó (por ejemplo, un `span` dentro de un botón) y `currentTarget` es el nodo al que está atado el listener.
5. Imprime `b` y después `a`. Tras la tarea actual, el bucle vacía la cola de microtareas (promesas) antes de pasar a la siguiente tarea (el temporizador).
6. Suspende la función `async` hasta que la promesa se resuelve, pero no bloquea el hilo: el navegador sigue atendiendo otras tareas mientras tanto.
7. Se pierde al recargar, porque vive en la memoria de la pestaña. Hace falta almacenamiento persistente, y el precio final debe validarse en el servidor.
8. `template`, `slot` y los elementos personalizados (custom elements), que pueden aislar sus estilos con shadow DOM.
9. Bajar es el volumen de recursos transferidos. Ejecutar es el trabajo de CPU y pintura en el hilo principal, que puede ser caro aunque la descarga sea pequeña.
10. Fuerza recálculos de layout en cada iteración (conocido como layout thrashing). Agrupar primero las lecturas y luego las escrituras evita el coste.
11. Una respuesta HTTP (protocolo de transferencia de hipertexto) con error es una respuesta válida: la red funcionó. Hay que comprobar `response.ok` o `response.status` y tratar el caso explícitamente.
12. Cualquiera puede saltarse la validación del navegador enviando peticiones directas, así que el servidor debe revalidar. La del cliente sirve para la experiencia, no para la seguridad.
13. Es el dato que manda cuando dos copias discrepan. Con varias copias sincronizadas a mano aparecen desajustes; con una sola, la pantalla se deduce de ella.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
