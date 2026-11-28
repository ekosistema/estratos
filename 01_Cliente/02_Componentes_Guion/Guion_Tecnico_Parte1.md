---
title: "Componentes y multimedia · Resumen técnico, parte 1"
description: "Lenguaje, DOM, eventos y formularios del lado del cliente: tipos, coerción, ámbito, closures, módulos, delegación de eventos, AbortController y validación accesible."
section: cliente
unit: guion
unit_n: 2
kind: tecnico
order: 30
parte: 1
revision: 2026-11
estado: borrador
ejecutado: parcial
entorno: "Node 26.13 y Chrome 156 (navegador integrado), noviembre de 2026"
tags:
  - javascript
  - dom
  - eventos
---

# Componentes y multimedia · Resumen técnico, parte 1

> **Cómo usar este documento.** Se consulta por bloques: primero el modelo, después la sintaxis que necesites y
> al final la **Decisión**, la regla que conviene llevarse si solo se recuerda una cosa.

> **Estado de ejecución.** El 28 de noviembre de 2026 se ejecutaron los ejemplos de lenguaje en Node 26.13 y los
> de DOM (modelo de objetos del documento), eventos y formularios en el navegador integrado (Chrome 156) sobre una página de prueba. Las salidas
> que aparecen son las comprobadas. No se pudo comprobar el orden de los escuchadores en un mismo objetivo ni el
> panel de escuchadores del inspector. Lo que depende de un detalle de versión lleva `[comprobar]`.

> **Alcance.** Lenguaje, DOM, eventos y formularios. Asincronía, `fetch`, CORS (intercambio de recursos entre orígenes), almacenamiento, multimedia,
> componentes y depuración están en la parte 2.

---

## Mapa del documento

1. [Arquitectura en capas y qué hace el navegador](#1-arquitectura-en-capas-y-qué-hace-el-navegador)
2. [JavaScript desde cero](#2-javascript-desde-cero) (tipos, coerción, igualdad, operadores, control de flujo, funciones, ámbito, closure, arrays, objetos, desestructuración, módulos)
3. [El DOM y su API](#3-el-dom-y-su-api) (árbol, selección, creación, contenido, atributos, clases, estilos, fragmentos)
4. [Eventos](#4-eventos) (modelo, fases, burbujeo, cancelación, delegación, `AbortController`)
5. [Formularios y validación en cliente](#5-formularios-y-validación-en-cliente) (`FormData`, Constraint Validation API, mensajes accesibles)
6. [Qué cambia con un marco](#6-qué-cambia-con-un-marco)
7. [Errores frecuentes y diagnóstico](#7-errores-frecuentes-y-diagnóstico)
8. [Perspectiva profesional](#8-perspectiva-profesional)
9. [Para profundizar](#9-para-profundizar)

---

## 1. Arquitectura en capas y qué hace el navegador

### 1.1. Una aplicación en capas

Cada capa tiene una responsabilidad. Casi todo error de mantenimiento nace de mezclarlas: un servidor que devuelve
HTML (lenguaje de marcado de hipertexto) con reglas de negocio, o un script que calcula precios y además pinta la tabla.

| Capa | Responsabilidad | No debe |
| --- | --- | --- |
| 0. Transporte | Traer recursos y datos (protocolo de transferencia de hipertexto o HTTP, caché, API) | Decidir cómo se muestran |
| 1. Documento | Estructura, semántica, idioma | Llevar estilos ni lógica |
| 2. Presentación | Aspecto y disposición (hojas de estilo en cascada, CSS) | Cambiar el significado del contenido |
| 3. Comportamiento | Responder a eventos, validar, actualizar el DOM | Guardar la verdad del negocio |
| 4. Estado | Datos mientras la página vive y su copia local | Depender del orden de los scripts |
| 5. Componentes | Agrupar 1 a 4 en una pieza con interfaz clara | Conocer el resto de la aplicación |

**Decisión.** Cada capa tiene un dueño. Si el script decide el significado de un elemento o el CSS decide qué
datos llegan, el cambio de mañana rompe dos cosas a la vez.

### 1.2. Qué hace el navegador

| Subsistema | Qué hace | Qué puede romper tu código |
| --- | --- | --- |
| Motor de render | Convierte HTML y CSS en árbol de render, maqueta y píxeles | Un anidamiento incorrecto desplaza elementos sin error |
| Intérprete de JavaScript | Ejecuta el código en un único hilo principal | Un bucle largo congela clics, desplazamiento y pintado |
| Red | Pide recursos, aplica caché, gestiona conexiones | Recursos cargados dos veces o nunca |
| Almacenamiento | Guarda datos por origen (cookies, `localStorage`, IndexedDB) | Datos de otra sesión que aparecen en la tuya |
| Seguridad del origen | Aísla lo que un sitio puede leer de otro | Un `iframe` o un script externo que no alcanza tus datos |

El navegador construye el DOM desde el HTML analizado y el CSSOM (modelo de objetos de CSS) desde las hojas de estilo, los cruza para
calcular el estilo de cada nodo, luego la maqueta y por último pinta. Un error de anidamiento no se ve donde
se escribe, sino donde el árbol resultante coloca el elemento.

**Decisión.** Antes de culpar al script, mira el árbol en el inspector. El código fuente no es lo que se pinta.

### 1.3. El origen

Un origen es la combinación de **esquema, host y puerto**. Dos URL (localizador uniforme de recursos) son del mismo origen solo si coinciden las tres.

| Comparada con `https://ventas.ejemplo.es/panel` | ¿Mismo origen? | Motivo |
| --- | --- | --- |
| `https://ventas.ejemplo.es/facturas` | Sí | La ruta no cuenta |
| `http://ventas.ejemplo.es/panel` | No | Esquema distinto |
| `https://api.ejemplo.es/panel` | No | Host distinto |
| `https://ventas.ejemplo.es:8443/panel` | No | Puerto distinto |

```js
console.log(location.origin);   // en la consola de la página: "https://ventas.ejemplo.es"
```

**Decisión.** Trata el origen como frontera de datos. Todo lo que guardes en `localStorage` lo puede leer cualquier
script que corra en ese origen, incluido uno de terceros que se haya colado.

---

## 2. JavaScript desde cero

### 2.1. Dónde se ejecuta el código

Un `script` clásico se ejecuta al alcanzarlo y puede bloquear el análisis del HTML. Un `script type="module"` se
descarga sin bloquear, se ejecuta tras el análisis y es siempre estricto. En Node 26, un `.mjs` es módulo; un `.js`
lo es si el `package.json` declara `"type": "module"`; Node 26.13 además detecta la sintaxis de módulo en un
`.js` sin esa declaración y lo ejecuta como módulo (comprobado). Declara `type` igualmente: no dependas de la detección.

```html
<script type="module" src="/js/app.js"></script>
```

El modo estricto convierte en error `ReferenceError` la asignación a una variable no declarada y evita que `this`
apunte al global en funciones sueltas.

**Decisión.** Escribe módulos, no scripts sueltos: tienen ámbito propio y declaran sus dependencias.

### 2.2. Tipos

Siete tipos son **primitivos** y se comparan por valor. `object` agrupa el resto y se compara por referencia.

| Tipo | Ejemplo | `typeof` |
| --- | --- | --- |
| Número | `42`, `3.14`, `NaN`, `Infinity` | `"number"` |
| Entero grande | `2n ** 64n` | `"bigint"` |
| Cadena | `"hola"`, `` `hola ${n}` `` | `"string"` |
| Booleano | `true`, `false` | `"boolean"` |
| Indefinido | `undefined` | `"undefined"` |
| Nulo | `null` | `"object"` (error histórico) |
| Símbolo | `Symbol("id")` | `"symbol"` |
| Objeto | `{}`, `[]`, `new Date()`, funciones | `"object"` o `"function"` |

```js
const lista = [1, 2];
console.log(typeof null);             // "object": error histórico, no es un objeto
console.log(typeof lista);            // "object"
console.log(Array.isArray(lista));    // true: typeof no distingue arrays
console.log(0.1 + 0.2);               // 0.30000000000000004
console.log(2 ** 53 + 1 === 2 ** 53); // true: 2^53+1 no es representable
```

Para comprobar nulos, `=== null`. Los números son de coma flotante de 64 bits: para dinero, céntimos enteros o `bigint`.

**Decisión.** `const` por defecto, `let` si hay reasignación real, nunca `var`. Para dinero, céntimos enteros.

### 2.3. Coerción

La coerción convierte tipos automáticamente. `+` concatena si hay una cadena; `-`, `*` y `/` convierten a número.

```js
console.log('5' + 3);                  // "53"
console.log('5' - 3);                  // 2
console.log(true + 1);                 // 2
console.log([] + {});                  // "[object Object]"
console.log(+'');                      // 0
console.log(+'12px');                  // NaN
console.log(Number(null));             // 0
console.log(Number(undefined));        // NaN
console.log('10' > '9');               // false: compara cadenas carácter a carácter
console.log(Number('10') > Number('9')); // true
```

Hay **ocho valores falsy**: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined` y `NaN`. Todo lo demás es truthy,
incluidos `"0"`, `" "`, `[]` y `{}`.

**Decisión.** Convierte en el punto de entrada de los datos (un formulario, una respuesta) con `Number()`,
`String()` o `Boolean()`. Un `if (valor)` sobre un número trata un `0` válido como ausencia.

### 2.4. Igualdad

| Operador | Compara | Ejemplo |
| --- | --- | --- |
| `===` | Tipo y valor | `1 === '1'` es `false` |
| `==` | Valor, con coerción | `1 == '1'` es `true` |
| `Object.is` | Como `===`, pero `NaN` iguala a `NaN` y distingue `-0` | `Object.is(-0, 0)` es `false` |

| Expresión con `==` | Resultado | Motivo |
| --- | --- | --- |
| `0 == ''` | `true` | La cadena vacía pasa a 0 |
| `'' == '0'` | `false` | Dos cadenas se comparan como cadenas |
| `null == undefined` | `true` | Regla especial |
| `null == 0` | `false` | Regla especial: `null` solo iguala a `undefined` |
| `null >= 0` | `true` | En relacionales, `null` pasa a 0 |
| `[] == false` | `true` | `[]` pasa a `''` y luego a 0 |

```js
console.log(NaN === NaN);        // false
console.log(Number.isNaN(NaN));  // true: la forma correcta
console.log(isNaN('abc'));       // true: la global convierte antes y engaña
console.log({} === {});          // false: igualdad por referencia
```

**Decisión.** `===` y `!==` en todo el código. Para `NaN`, `Number.isNaN`. Para objetos, dos literales idénticos
no son iguales.

### 2.5. Operadores

```js
console.log(2 ** 3 ** 2);             // 512: la potencia asocia por la derecha
console.log(-7 % 3);                  // -1: el resto tiene el signo del dividendo
console.log(0 || 'defecto');          // "defecto": || descarta cualquier falsy
console.log(0 ?? 'defecto');          // 0: ?? descarta solo null y undefined
const perfil = { direccion: null };
console.log(perfil.direccion?.ciudad ?? 'sin ciudad'); // "sin ciudad"
let nombre = null;
nombre ??= 'anónimo';                 // asigna solo si es null o undefined
console.log('nombre' in { nombre: 'Ana' }); // true: mira claves, no valores
```

| Grupo | Operadores | Cuidado |
| --- | --- | --- |
| Lógicos | `&&` `\|\|` `!` | Devuelven el operando, no necesariamente booleano |
| Nulos | `??` `?.` `??=` | Solo `null` y `undefined` |
| Incremento | `++` `--` | Prefijo y postfijo devuelven valores distintos |
| Pertenencia | `typeof` `instanceof` `in` | `in` recorre la cadena de prototipos |

**Decisión.** Usa `??` para valores por defecto, no `||`, que descarta también `0`, `""` y `false`, que pueden ser
datos legítimos. Usa `?.` para datos que pueden faltar, nunca para tapar errores de programación.

### 2.6. Control de flujo

```js
function clasificarNota(nota) {
  if (typeof nota !== 'number' || Number.isNaN(nota)) return 'no válida';  // salida temprana
  if (nota < 0 || nota > 10) return 'fuera de rango';
  if (nota >= 5) return 'aprobado';
  return 'suspenso';
}
console.log(clasificarNota('9'));     // "no válida": no se coerciona en silencio

switch ('en-curso') {
  case 'pendiente':
  case 'en-curso':                    // dos casos con el mismo bloque
    console.log('activa');
    break;                            // sin break, el flujo cae al siguiente caso
  default:
    console.log('desconocido');
}

for (let i = 0; i < 2; i++) console.log(i);   // cuando necesitas el índice
for (const v of ['a', 'b']) console.log(v);   // cuando necesitas valores
```

`for...in` recorre claves enumerables, incluidas las heredadas: con arrays da índices como cadenas. Para arrays,
`for...of` o los métodos de la sección 2.10.

```js
function parsear(texto) {
  try {
    return JSON.parse(texto);
  } catch (error) {
    console.log('no era JSON:', error.name);   // SyntaxError
    return null;
  } finally {
    console.log('lectura terminada');          // se ejecuta siempre
  }
}
```

**Decisión.** Salidas tempranas para validar y `for...of` para recorrer. `break` en cada caso de `switch`, salvo caída
intencionada y escrita. En `try/catch`, captura lo previsto y relanza el resto.

### 2.7. Declaración y ámbito

| Declaración | Ámbito | Reasignable | Antes de su línea |
| --- | --- | --- | --- |
| `var` | Función | Sí | Existe, valor `undefined` |
| `let` | Bloque | Sí | Zona muerta: `ReferenceError` |
| `const` | Bloque | No (la referencia) | Zona muerta: `ReferenceError` |

```js
console.log(typeof uno);     // "undefined": var se eleva con valor undefined
var uno = 1;
// console.log(dos);         // ReferenceError: Cannot access 'dos' before initialization
let dos = 2;

const config = { modo: 'lectura' };
config.modo = 'edición';     // permitido: const fija la referencia, no el contenido
// config = {};              // TypeError: Assignment to constant variable.
```

Las declaraciones `function` se elevan completas. El ámbito se busca por la **cadena de ámbitos**: bloque actual,
exterior y global.

**Decisión.** `const` por defecto, `let` solo con reasignación, `var` nunca. Declara en el bloque más pequeño
donde se usa.

### 2.8. Funciones

```js
function saludar(nombre = 'visitante') { return `Hola, ${nombre}`; }  // valor por defecto
const doblar = n => n * 2;                                            // flecha
const sumar = (...nums) => nums.reduce((acc, n) => acc + n, 0);       // rest

console.log(saludar());          // "Hola, visitante"
console.log(sumar(1, 2, 3));     // 6
```

| Forma | `this` | Uso típico |
| --- | --- | --- |
| `function` o método abreviado | Lo fija la llamada | Métodos invocados como `obj.metodo()` |
| Flecha `() =>` | Hereda el `this` del punto donde se escribe | Callbacks dentro de métodos |

```js
const contador = {
  cuenta: 0,
  iniciar() {
    setTimeout(() => { this.cuenta++; }, 0);   // con function, this no sería contador
  },
};
```

Una flecha con llaves necesita `return`: `n => { n * n; }` devuelve `undefined`.

**Decisión.** Declaraciones `function` para funciones con nombre y flechas para callbacks. Si un método se pasa
como callback, enlázalo con flecha o `.bind(objeto)`.

### 2.9. Closure

Una función recuerda el ámbito en el que se creó. Esa pareja es un **closure**, y da estado privado sin clases.

```js
function crearContador(inicio = 0) {
  let valor = inicio;                          // invisible desde fuera
  return {
    incrementar() { valor += 1; return valor; },
    leer() { return valor; },
  };
}
const c = crearContador(5);
console.log(c.incrementar());  // 6
console.log(c.valor);          // undefined
```

El mismo mecanismo explica el clásico error con `var` en bucles:

```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log('var', i));
for (let j = 0; j < 3; j++) setTimeout(() => console.log('let', j));
// Salida esperada: var 3, var 3, var 3, let 0, let 1, let 2
```

**Decisión.** Closures para estado privado y estable. No dejes que retengan nodos del DOM o datos grandes: retira
el listener al desmontar (sección 4.6).

### 2.10. Arrays

Los métodos se dividen en los que **mutan** el original y los que **devuelven una copia**.

| Mutan el original | Devuelven copia |
| --- | --- |
| `push`, `pop`, `shift`, `unshift`, `splice` | `map`, `filter`, `slice`, `concat`, `flat`, `flatMap` |
| `sort`, `reverse`, `fill` | `toSorted`, `toReversed`, `with` (ES2023) |

```js
const precios = [12.5, 3, 40];
const conIva = precios.map(p => p * 1.21);            // mismo tamaño
const caros = precios.filter(p => p > 10);            // [12.5, 40]
const total = precios.reduce((acc, p) => acc + p, 0); // 55.5
const primero = precios.find(p => p > 10);            // 12.5
const ordenado = precios.toSorted((a, b) => a - b);   // precios no cambia
console.log([10, 9, 1].sort());                       // [1, 10, 9]: orden alfabético
console.log([10, 9, 1].sort((a, b) => a - b));        // [1, 9, 10]
```

`reduce` sin valor inicial sobre un array vacío lanza `TypeError`. `[...arr]` copia de forma superficial: los objetos
siguen compartidos.

**Decisión.** Prefiere `map`, `filter`, `reduce` y `toSorted`: el resultado depende solo de la entrada. Pasa siempre
comparador numérico a `sort`.

### 2.11. Objetos

```js
const nombre = 'Lucía';
const usuario = {
  nombre,                                // propiedad abreviada
  rol: 'editora',
  ['fecha-' + 'alta']: '2026-03-14',     // clave calculada
  saludar() { return `Hola, ${this.nombre}`; },
};
const copia = { ...usuario, rol: 'admin' };  // copia superficial; el último valor gana
console.log(usuario.rol);                    // "editora"

const fijo = Object.freeze({ nivel: 1, datos: { x: 1 } });
fijo.datos.x = 2;                            // funciona: freeze es superficial

const original = { titulo: 'Informe', etiquetas: ['q3'] };
const clon = structuredClone(original);      // copia profunda; no admite funciones
clon.etiquetas.push('borrador');
console.log(original.etiquetas);             // ["q3"]
```

`Object.hasOwn(obj, clave)` comprueba que la clave existe; `obj[clave] !== undefined` confunde una clave con valor
`undefined` con una clave ausente. Los getters calculan al leer: `get area() { return this.ancho * this.alto; }`.

**Decisión.** Trata los objetos recibidos como datos de solo lectura y crea copias con spread o `structuredClone`.
`Object.freeze` para configuración, sabiendo que es superficial.

### 2.12. Desestructuración

```js
const [primero, , tercero = 'vacío'] = ['a', 'b'];   // la coma salta un índice
const { nombre: n, rol: cargo = 'lector', ciudad } = { nombre: 'Lucía', rol: undefined };
console.log(n, cargo, ciudad);      // "Lucía" "lector" undefined

const { color = 'azul' } = { color: null };
console.log(color);                 // null: el valor por defecto solo actúa con undefined

function resumir({ titulo, autor = 'anónimo', ...resto }) {
  return `${titulo} · ${autor} · ${Object.keys(resto).length} extra`;
}
console.log(resumir({ titulo: 'T', ano: 2026, paginas: 90 })); // "T · anónimo · 2 extra"

let x = 1, y = 2;
[x, y] = [y, x];                    // intercambio sin temporal
```

**Decisión.** Desestructura en parámetros cuando una función recibe un objeto de opciones: la firma documenta lo que
espera. No llegues a más de dos niveles de anidamiento.

### 2.13. Módulos

```js
// utilidades/fechas.js
export const FORMATO = 'es-ES';
export function formatear(fecha) { return fecha.toLocaleDateString(FORMATO); }
const interno = 'no se exporta';
export default function hoy() { return new Date(); }
```

```js
// main.mjs
import hoy, { FORMATO, formatear } from './utilidades/fechas.js';
import * as fechas from './utilidades/fechas.js';
console.log(formatear(new Date(2026, 10, 28)));  // "28/11/2026" con es-ES
console.log(typeof fechas.interno);              // "undefined"
const modulo = await import('./utilidades/fechas.js');  // carga bajo demanda
```

- **Ruta con extensión.** En el navegador, la ruta es relativa o absoluta y termina en `.js`. Un
  `import x from 'fechas'` falla sin un mapa de importación `[comprobar]`.
- **Enlaces vivos.** `import` referencia la variable exportada: si el módulo la cambia, quien la importó lo ve.
- **Ejecución única.** Un módulo se evalúa una vez aunque se importe desde varios sitios.
- **Error típico.** `Uncaught SyntaxError: Cannot use import statement outside a module` aparece al cargar un
  script con `import` como clásico. La solución es `type="module"`.

**Decisión.** Un módulo por responsabilidad, exportaciones nombradas por defecto y `export default` solo si hay una
única cosa que exportar.

---

## 3. El DOM y su API

### 3.1. El árbol de nodos

El DOM es el documento en memoria como árbol de nodos. Los espacios entre etiquetas también son nodos de texto.

| Constante | `nodeType` | Ejemplo |
| --- | --- | --- |
| `ELEMENT_NODE` | 1 | `<p>`, `<button>` |
| `TEXT_NODE` | 3 | El texto de un `<p>`, o un espacio |
| `COMMENT_NODE` | 8 | `<!-- nota -->` |
| `DOCUMENT_FRAGMENT_NODE` | 11 | Un fragmento sin padre |

```js
const lista = document.querySelector('#lista');   // <ul id="lista"> con un <li> dentro
console.log(lista.childNodes.length);             // 3: texto, li, texto
console.log(lista.children.length);               // 1: solo elementos
console.log(lista.firstElementChild.tagName);     // "LI"
```

**Decisión.** Recorre hijos con `children` y `firstElementChild`. `childNodes` y `firstChild` solo si quieres texto.

### 3.2. Selección

```js
const titulo = document.getElementById('titulo');         // elemento o null
const todas = document.querySelectorAll('.tarea');        // NodeList estática
const vivas = document.getElementsByClassName('tarea');   // HTMLCollection viva
const borrar = document.querySelector('[data-accion="borrar"]');
const tarjeta = borrar?.closest('.tarea');                // ancestro más cercano, incluido el propio
console.log(borrar.matches('button'));                    // true
```

- `querySelectorAll` devuelve una foto del momento; `getElementsByClassName` se actualiza sola.
- Recorrer una colección viva mientras se modifica salta elementos:

```js
for (const el of document.getElementsByClassName('tarea')) el.remove();        // se saltan elementos
for (const el of [...document.getElementsByClassName('tarea')]) el.remove();   // correcto
```

- `querySelector` devuelve `null` si no encuentra nada, y acceder a una propiedad de `null` lanza `TypeError`.

**Decisión.** `querySelector` y `querySelectorAll` como API principal, porque usan la sintaxis de CSS. `closest`
para subir desde un evento. Copia las colecciones vivas antes de modificar lo que recorres.

### 3.3. Creación, inserción y fragmentos

```js
const lista = document.querySelector('#lista');
const nuevo = document.createElement('li');
nuevo.textContent = 'Segunda';
nuevo.classList.add('pendiente');
lista.append(nuevo);                    // al final; admite nodos y cadenas
nuevo.before('Justo antes');            // una cadena se convierte en nodo de texto
nuevo.remove();
lista.replaceChildren();                // vacía la lista
```

Para insertar muchos nodos, se construye un `DocumentFragment` y se inserta una sola vez:

```js
const lote = document.createDocumentFragment();
for (const titulo of ['A', 'B', 'C']) {
  const li = document.createElement('li');
  li.textContent = titulo;
  lote.append(li);
}
lista.append(lote);                     // una inserción en el DOM, no tres
```

`insertAdjacentElement` acepta `beforebegin`, `afterbegin`, `beforeend` y `afterend`. `insertAdjacentHTML` interpreta
HTML: con datos externos, es un vector de XSS (secuencias de comandos entre sitios).

**Decisión.** Crea con `createElement`, asigna texto con `textContent` y construye lotes en un fragmento.

### 3.4. Modificación de contenido

```js
const caja = document.querySelector('#caja');
const dato = '<b>Hola</b>';
caja.innerHTML = dato;       // se interpreta: aparece "Hola" en negrita
caja.textContent = dato;     // literal: aparecen los caracteres < b > Hola < /b >
```

| Propiedad | Qué hace | Riesgo |
| --- | --- | --- |
| `textContent` | Lee o escribe texto sin interpretar marcado | Ninguno de inyección |
| `innerHTML` | Lee o escribe marcado interpretado | XSS si el contenido no es de confianza |
| `innerText` | Texto tal como lo muestra el navegador | Fuerza cálculo de maqueta |

Con datos de usuario, `innerHTML` permite inyectar código que se ejecuta en el origen de la página: es el XSS.

**Decisión.** `textContent` por defecto, sin excepciones para datos externos. Nunca concatenes HTML con datos del
usuario; si necesitas formato, construye nodos.

### 3.5. Atributos y propiedades

El elemento tiene **atributos** (lo que declara el HTML) y **propiedades** (el estado vivo). A menudo se reflejan,
pero no siempre.

```html
<input id="nombre" value="Ana">
<input id="acepto" type="checkbox" checked>
```

```js
const campo = document.querySelector('#nombre');
campo.value = 'Lucía';                       // propiedad: lo que ve y edita el usuario
console.log(campo.getAttribute('value'));    // "Ana": el atributo no cambia al escribir
console.log(campo.defaultValue);             // "Ana"

const acepto = document.querySelector('#acepto');
acepto.checked = false;
console.log(acepto.hasAttribute('checked')); // true: el atributo sigue ahí

const li = document.querySelector('[data-tarea-id]');   // <li data-tarea-id="42">
console.log(li.dataset.tareaId);             // "42": siempre cadena
el.hidden = true;                            // la propiedad hidden añade o quita el atributo
```

**Decisión.** Lee y escribe propiedades para estado (`value`, `checked`, `hidden`). Atributos para lo que declara
el HTML y para `aria-*`. `dataset` solo para identificadores pequeños.

### 3.6. Clases y estilos

```js
el.classList.add('activo', 'destacado');
el.classList.toggle('abierto');           // alterna
el.classList.toggle('activo', true);      // fuerza: solo añade
el.style.setProperty('--ancho', '24rem'); // propiedad personalizada
console.log(getComputedStyle(el).color);  // valor final tras cascada y herencia
```

`style.color = ...` escribe estilo en línea, que gana a cualquier hoja y genera batallas de especificidad. Leer
`getComputedStyle` fuerza cálculo de maqueta: si se intercala con escrituras en un bucle, aparece el *layout
thrashing*.

**Decisión.** Estado con clases; `style` solo para valores que dependen de datos en tiempo de ejecución. Lee estilos
calculados en bloque antes de escribir.

---

## 4. Eventos

### 4.1. Modelo: listener, objetivo y objeto evento

Un evento es una notificación sobre un nodo: clic, tecla, envío, carga. Un **listener** es la función que reacciona.

```js
const boton = document.querySelector('#guardar');
function alGuardar(event) {
  console.log(event.type, event.target.id);      // "click" "guardar"
}
boton.addEventListener('click', alGuardar);
boton.removeEventListener('click', alGuardar);   // misma función y mismas opciones
boton.addEventListener('click', iniciarPago, { once: true });  // se retira tras la primera vez
```

| Propiedad | Significado |
| --- | --- |
| `target` | Nodo donde ocurrió (puede ser un hijo del que tiene el listener) |
| `currentTarget` | Nodo cuyo listener se ejecuta ahora |
| `eventPhase` | 1 captura, 2 objetivo, 3 burbujeo |
| `defaultPrevented` | Si alguien ya canceló la acción por defecto |

Opciones del tercer argumento: `capture`, `once`, `passive` (promete no cancelar; útil en el desplazamiento) y `signal`
(retira el listener al abortar).

**Decisión.** `addEventListener` siempre, nunca `onclick` en el HTML. Si el listener debe retirarse, guárdalo con
nombre o usa `signal` (4.6).

### 4.2. Fases: captura, objetivo y burbujeo

Un evento baja desde la raíz hasta el objetivo (**captura**), llega al objetivo y sube hasta la raíz (**burbujeo**).

```js
const caja = document.querySelector('#caja');       // <div id="caja"><button>Pulsar</button></div>
const boton = caja.querySelector('button');
caja.addEventListener('click', () => console.log('caja, captura'), true);
boton.addEventListener('click', () => console.log('botón, objetivo'));
caja.addEventListener('click', () => console.log('caja, burbujeo'));
// Clic en el botón. Salida esperada: caja, captura / botón, objetivo / caja, burbujeo
```

Por defecto un listener escucha en burbujeo. Captura sirve para actuar antes que los hijos, por ejemplo para cerrar un
menú al hacer clic fuera. El orden de los listeners en el propio objetivo tiene matices que cambian entre versiones
`[comprobar]`: no dependas de él.

**Decisión.** Burbujeo por defecto; captura solo para interceptar antes de los hijos o para escuchar eventos que no
burbujean desde un ancestro.

### 4.3. Qué burbujea y qué no

| Evento | Burbujea | Alternativa que sí burbujea |
| --- | --- | --- |
| `click`, `input`, `change`, `submit`, `keydown` | Sí | No hace falta |
| `focus` | No | `focusin` |
| `blur` | No | `focusout` |
| `mouseenter` | No | `mouseover` (se dispara también por los hijos) |
| `invalid` | No | Escuchar con captura en el `form` |

```js
form.addEventListener('focusin', (e) => e.target.classList.add('en-foco'));
form.addEventListener('focusout', (e) => e.target.classList.remove('en-foco'));
```

**Decisión.** Para observar el foco dentro de un contenedor, usa `focusin` y `focusout`. Delegar `focus` no
funciona: no llega al ancestro.

### 4.4. Cancelar y detener

```js
enlace.addEventListener('click', (event) => {
  if (!esInterno(event.currentTarget.href)) event.preventDefault();  // no navegar
});
caja.addEventListener('click', (event) => event.stopPropagation());   // no subir
boton.addEventListener('click', (event) => event.stopImmediatePropagation()); // ni otros del mismo nodo
document.addEventListener('touchmove', manejar, { passive: true });
```

`preventDefault` cancela la acción por defecto (navegar, enviar, desplazar) y solo funciona si `event.cancelable` es
`true`. Un listener pasivo que la llame se ignora, y el navegador avisa en consola. `stopPropagation` esconde el
evento a quien lo espera, incluidos los listeners de delegación de otros componentes.

**Decisión.** Cancela solo cuando tu interfaz sustituye la acción. Evita `stopPropagation`: si lo necesitas, el diseño
de eventos debería cambiar.

### 4.5. Delegación

Delegar es poner **un** listener en un ancestro estable y decidir según `event.target`. Funciona con listas que cambian
sin reenganchar nada.

```js
const lista = document.querySelector('#tareas');   // contiene botones con data-accion
lista.addEventListener('click', (event) => {
  const boton = event.target.closest('button[data-accion]');  // desde el icono o el texto
  if (!boton || !lista.contains(boton)) return;              // closest puede salir de la lista
  const tarea = boton.closest('li');
  switch (boton.dataset.accion) {
    case 'completar': tarea.classList.toggle('hecha'); break;
    case 'borrar': tarea.remove(); break;
  }
});
```

Los dos fallos típicos: comparar `event.target` directamente (falla si el objetivo es un `span` dentro del botón) y
olvidar que `closest` puede encontrar un ancestro fuera de la lista.

**Decisión.** Delega en el contenedor estable cuando los hijos se crean, borran o repiten, y resuelve el botón con
`closest`. Sin un listener por elemento, no hay nada que retirar.

### 4.6. AbortController

`AbortController` retira varios listeners a la vez. Su `signal` se pasa en las opciones y `abort()` los retira todos.

```js
const controlador = new AbortController();
const { signal } = controlador;
window.addEventListener('resize', ajustar, { signal });
document.addEventListener('keydown', atajos, { signal });

controlador.abort();          // retira los dos
console.log(signal.aborted);  // true
```

Patrón de componente con ciclo de vida:

```js
function montarPanel(panel) {
  const controlador = new AbortController();
  const { signal } = controlador;
  panel.querySelector('.cerrar').addEventListener('click', desmontar, { signal });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') desmontar(); }, { signal });
  function desmontar() {
    controlador.abort();      // retira todos los listeners del panel
    panel.remove();
  }
}
```

`removeEventListener` exige la misma referencia y las mismas opciones; `signal` evita guardar nada. La misma señal
sirve para `fetch` (parte 2).

**Decisión.** Todo componente que escucha fuera de sí (`document`, `window`) crea un `AbortController` al montarse y
aborta al desmontarse.

---

## 5. Formularios y validación en cliente

### 5.1. Leer un formulario con FormData

```js
const form = document.querySelector('#alta');
const datos = new FormData(form);
console.log(datos.get('correo'));              // el valor escrito, o null
console.log([...datos.entries()]);             // [["correo", "ana@ejemplo.es"]]: sin checkbox desmarcado
const porNombre = Object.fromEntries(datos);   // si hay nombres repetidos, queda el último
const etiquetas = datos.getAll('etiqueta');    // varios valores con el mismo name
```

`FormData` incluye solo campos con `name`, no deshabilitados y, si son casillas o radios, marcados. Una casilla
desmarcada no aparece: el servidor debe tratar la ausencia como `false`.

**Decisión.** Lee con `FormData`, no campo a campo. Usa `getAll` cuando un nombre se repite.

### 5.2. Eventos de formulario

| Evento | Cuándo | Observación |
| --- | --- | --- |
| `input` | Cada cambio de valor | Validación en vivo |
| `change` | Al confirmar el valor (en texto, al salir del campo) | Acciones al terminar |
| `submit` | Al enviar | Burbujea; cancelable |
| `invalid` | Un campo falla la validación | No burbujea |

```js
form.addEventListener('submit', (event) => {
  event.preventDefault();        // sin esto, el navegador navega al action
});
form.requestSubmit();            // valida, dispara submit y envía si procede
// form.submit();                // envía sin validar y sin disparar submit: evitar
```

**Decisión.** Valida en `submit` y envía con `requestSubmit`. Un formulario que "recarga la página" casi siempre
carece de `preventDefault`.

### 5.3. Constraint Validation API

El navegador valida según los atributos (`required`, `minlength`, `pattern`, `type`, `min`, `max`, `step`) y expone el
resultado en `validity`.

| `validity` | Se activa cuando |
| --- | --- |
| `valueMissing` | Falta un valor obligatorio |
| `typeMismatch` | No cumple el `type` (un correo mal formado) |
| `patternMismatch` | No cumple el `pattern` |
| `tooShort` / `tooLong` | Fuera de `minlength` o `maxlength` |
| `rangeUnderflow` / `rangeOverflow` | Fuera de `min` o `max` |
| `customError` | Hay mensaje propio con `setCustomValidity` |

```js
const campo = form.elements.namedItem('correo');
console.log(campo.validity.valueMissing);   // true si está vacío y es required
console.log(campo.checkValidity());         // false si falla; dispara invalid
campo.reportValidity();                     // muestra la burbuja nativa

if (campo.value && !campo.value.endsWith('@empresa.es')) {
  campo.setCustomValidity('Usa tu correo corporativo.');
} else {
  campo.setCustomValidity('');   // imprescindible: si no se limpia, el campo queda inválido para siempre
}
```

`checkValidity` valida sin mostrar nada. `reportValidity` muestra la burbuja nativa, que no se puede estilizar.

**Decisión.** Deja que el navegador valide con atributos y añade `setCustomValidity` solo para reglas que los
atributos no expresan. Limpia siempre el mensaje propio.

### 5.4. Validación propia con mensajes accesibles

Si el diseño exige mensajes propios, hay que anunciarlos. Un error solo en rojo no existe para un lector de pantalla.

```html
<form id="alta" novalidate>
  <label for="correo">Correo</label>
  <input id="correo" name="correo" type="email" required aria-describedby="correo-error">
  <p id="correo-error" class="error" role="alert"></p>
  <button>Enviar</button>
</form>
```

```js
const correo = form.elements.namedItem('correo');
const error = document.querySelector('#correo-error');

function mensajeDe(campo) {
  if (campo.validity.valueMissing) return 'Escribe tu correo para continuar.';
  if (campo.validity.typeMismatch) return 'El formato no es válido. Ejemplo: nombre@dominio.es.';
  return campo.validationMessage;
}

function validarCampo(campo, mensaje) {
  const ok = campo.checkValidity();
  campo.setAttribute('aria-invalid', String(!ok));
  mensaje.textContent = ok ? '' : mensajeDe(campo);   // rellena; nunca crea ni oculta la región
  return ok;
}

correo.addEventListener('input', () => validarCampo(correo, error));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!validarCampo(correo, error)) { correo.focus(); return; }  // foco en el primer error
  const datos = new FormData(form);
  // enviar(datos);   // marcador: en la parte 2, con fetch
});
```

Tres decisiones de accesibilidad:

- **`novalidate`** apaga la burbuja nativa. Es válido solo porque el script muestra siempre un mensaje; si no, el
  formulario parece roto.
- **`role="alert"` presente desde el principio.** Un lector anuncia cambios en una región que ya existe. Si la región
  se crea o se oculta al mostrarse, el anuncio se pierde.
- **`aria-invalid` y `aria-describedby`** comunican el estado de error y leen el texto al entrar en el campo.

**Decisión.** Con mensajes propios: `novalidate`, región viva desde el inicio, `aria-invalid`, `aria-describedby` y
foco en el primer error. Nunca un error solo en color.

### 5.5. Qué resuelve el cliente y qué no

La validación en cliente da respuesta inmediata y evita peticiones inútiles. No garantiza la integridad: cualquier
regla se salta enviando la petición a mano o cambiando el DOM desde la consola. Las reglas que dependen de la base de
datos viven solo en el servidor.

**Decisión.** Duplica las reglas en cliente y servidor, con el servidor como única fuente de verdad.

---

## 6. Qué cambia con un marco

Este documento no usa jQuery ni un marco. Lo que aquí se hace con `querySelector`, `addEventListener` y `classList` es
lo que un marco hace por debajo.

| Tarea | Sin marco (esta parte) | Con marco |
| --- | --- | --- |
| Actualizar texto | `elemento.textContent = valor` | Plantilla declarada; el marco actualiza |
| Responder a un clic | `addEventListener('click', ...)` | Sintaxis del marco; por debajo, el evento nativo |
| Listas dinámicas | Delegación o fragmento | Renderizado por clave |
| Limpiar listeners | `AbortController` | Ciclo de vida del componente |

Un marco no cambia las reglas del navegador: `this`, la captura, el burbujeo y la inyección por HTML siguen ahí con
otra sintaxis.

**Decisión.** Aprende DOM y eventos antes que un marco. Un marco usado sin ellos produce errores que no se pueden
diagnosticar.

---

## 7. Errores frecuentes y diagnóstico

| Síntoma | Causa probable | Comprobación | Arreglo |
| --- | --- | --- | --- |
| `Cannot read properties of null (reading 'addEventListener')` | El script corre antes del HTML o el selector no casa | `console.log(document.querySelector(sel))` | `type="module"` o revisar el selector |
| `Cannot use import statement outside a module` | Script con `import` cargado como clásico | Atributo `type` del `script` | `type="module"` |
| `Cannot access 'x' before initialization` | `let` o `const` usados antes de su línea | Orden de las declaraciones | Declarar antes de usar |
| `Assignment to constant variable.` | Reasignación de `const` | Buscar la asignación | `let`, o un objeto nuevo |
| Un `if (valor)` ignora el `0` | Coerción a falsy | Imprimir valor y tipo | Comparar con `!== undefined` |
| Un `sort` ordena mal los números | Orden alfabético por defecto | Ver el resultado | `(a, b) => a - b` |
| Un array cambia en otro sitio | Un método muta el original | Buscar `sort`, `splice`, `push` | Copiar o `toSorted` |
| Los callbacks del bucle ven el mismo valor | `var` en el bucle | Valor dentro del callback | `let` |
| `this` es `undefined` en un callback | Método pasado sin enlazar | Quién invoca | Flecha o `bind` |
| Un listener no se retira | Función anónima o referencia distinta | Revisar `removeEventListener` | Función con nombre o `signal` |
| El clic sobre el icono no hace nada | Se compara `target` con el botón | `console.log(event.target)` | `closest('button')` |
| La delegación ignora elementos nuevos | Listener en el hijo, no en el contenedor | Dónde está registrado | Mover al contenedor estable |
| El enlace navega aunque no debe | Falta `preventDefault` | `event.defaultPrevented` | `preventDefault` |
| El formulario recarga la página | `submit` sin `preventDefault` | Evento `submit` | Cancelar y enviar por script |
| El formulario "no hace nada" | `novalidate` sin mensajes propios | Atributos y consola | Mensajes propios o quitar `novalidate` |
| Un campo nunca vuelve a ser válido | `setCustomValidity` sin limpiar | `campo.validationMessage` | `setCustomValidity('')` |
| El lector no anuncia el error | La región viva se crea al mostrarse | Árbol de accesibilidad | Región presente desde el inicio |
| `FormData` no trae un campo | Sin `name`, deshabilitado o casilla desmarcada | Atributo `name` | Añadir `name`; tratar la ausencia en servidor |

**Procedimiento para un evento que no responde.** (1) Confirma que el listener se registró: el inspector de elementos
muestra los escuchadores `[comprobar]` en Chromium 159. (2) Pon `console.log(event.type, event.target,
event.currentTarget)`. Si no sale nada, el nodo o el selector están mal. (3) Si sale, revisa `defaultPrevented` y
`target`. (4) Si el listener está en un ancestro, confirma que el evento burbujea (4.3). (5) Si falla a veces, busca un
`stopPropagation` o un segundo listener que se pise.

---

## 8. Perspectiva profesional

**Coste.** El lenguaje es el mismo en un proyecto pequeño y en uno grande. Lo caro es el estado: quién cambia qué en el
DOM y cuándo. La deuda aparece cuando cada componente toca el DOM por su cuenta.

**Riesgo.** Dos riesgos son de seguridad: la inyección por `innerHTML` con datos externos y las validaciones que solo
existen en el cliente. Un tercero es de rendimiento: listeners en `document` que nunca se retiran acumulan trabajo en
aplicaciones que cambian de vista.

**Mantenimiento.** Delegación, fragmentos y módulos pequeños permiten cambiar un comportamiento sin tocar diez sitios.
Un `onclick` en el HTML, concatenaciones de `innerHTML` y un script de 800 líneas sin módulos son lo más caro de
mantener, y lo que más se encuentra en código heredado.

**Accesibilidad.** Un formulario sin etiqueta asociada, un error solo en color o un `div` con `click` no cumplen WCAG (pautas de accesibilidad para el contenido web) 2.2
y no se arreglan con CSS. En el sector público es un incumplimiento; en el privado, cada vez más una exigencia normativa
europea de accesibilidad.

**Qué se puede defender.** Explicar por qué `===`, por qué `textContent` y por qué `closest` en la delegación distingue
a quien entiende lo que escribe de quien copia.

**Límite.** No cubre asincronía, red, almacenamiento, multimedia, componentes web ni el inspector en profundidad. Eso
está en la parte 2 y en el laboratorio, y usa lo aquí aprendido sin cambios.

---

## 9. Para profundizar

- MDN (documentación web de Mozilla) Web Docs, guía de JavaScript: tipos, operadores, funciones y módulos `[comprobar enlace]`.
- MDN Web Docs, referencia del DOM: `Node`, `Element`, `DocumentFragment` `[comprobar enlace]`.
- MDN Web Docs, guía de eventos y `AbortController` `[comprobar enlace]`.
- MDN Web Docs, Constraint Validation API `[comprobar enlace]`.
- WHATWG (grupo que mantiene el estándar vivo de HTML), DOM Living Standard: nodos, eventos y propagación `[comprobar enlace]`.
- WHATWG, HTML Living Standard: scripts y módulos `[comprobar enlace]`.
- Ecma International, especificación de ECMAScript: igualdad y coerción `[comprobar enlace]`.
- W3C, WAI (Iniciativa de Accesibilidad Web)-ARIA (aplicaciones de Internet enriquecidas accesibles) Authoring Practices Guide: formularios y regiones vivas `[comprobar enlace]`.
- W3C, WCAG 2.2, criterios 3.3.1 a 3.3.4 sobre errores de entrada `[comprobar enlace]`.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
