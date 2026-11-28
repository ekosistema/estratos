---
title: "Componentes y multimedia · Casos prácticos resueltos"
description: "Ocho casos resueltos de JavaScript en el navegador: estructuras de datos, lista interactiva, delegación, formulario accesible, fetch con estados, CORS, carrito persistente y multimedia."
section: cliente
unit: guion
unit_n: 2
kind: casos
order: 50
revision: 2026-11
estado: borrador
ejecutado: parcial
entorno: "Node 26.13 y Chrome 156 (navegador integrado) con servidores locales, noviembre de 2026"
tags:
  - javascript
  - dom
  - casos
---

# Componentes y multimedia · Casos prácticos resueltos

> **Cómo usar esto.** Cada caso trae enunciado, lo que se pide, una solución paso a paso con código, una rúbrica de diez puntos y un comentario. Resuélvelo primero sin mirar la solución y puntúate. Lo que más enseña es **justificar** cada decisión: un código que funciona sin razón explicada no sirve en un proyecto real.

> **Estado de ejecución.** El 28 de noviembre de 2026 se ejecutaron los ocho casos: el 1 en Node 26.13 y los demás en una página local del navegador integrado (Chrome 156), con servidores de Node en `127.0.0.1` para los casos 5 y 6 (en el 5, un servidor de prueba en lugar de `jsonplaceholder`, con los mismos campos). Los textos de error del caso 6 son capturas reales de la consola. No se comprobaron: la preferencia de movimiento reducido del sistema (caso 8), la limitación de red de DevTools y el panel de escuchadores de Elementos. Los módulos se sirven siempre desde un servidor local, nunca con `file://`: Chromium bloquea los módulos abiertos así, y esa es una lección de CORS (intercambio de recursos entre orígenes) que aparece en el caso 6.

Los ocho casos recorren la unidad: estructuras de datos, DOM (modelo de objetos del documento) con una lista, delegación en una tabla, formulario accesible, `fetch` con estados, CORS, almacenamiento y estado, y rendimiento con multimedia. Los casos **3** y **6** son de depuración: hay un síntoma y hay que llegar a la causa. El caso **7** es de decisión, con dos opciones defendibles. El caso **8** integra apartados de los dos técnicos.

---

## Caso 1. Un pedido que suma bien

**Nivel: 1**

**Enunciado.** Una tienda recibe las líneas de un pedido ya leídas de un CSV (valores separados por comas). El precio llega como texto (`"12.50"`), la cantidad como número, y alguna línea trae datos imposibles (un precio como `"gratis"` o una cantidad cero). Hay que agrupar el importe por categoría, calcular el total sin errores de redondeo y dejar constancia de las líneas rechazadas sin detener el proceso.

**Se pide.**

1. Escribe `aCentimos(texto)` que convierta `"12.50"` en `1250` y devuelva `null` si el texto no es un importe válido.
2. Escribe `resumirPedido(lineas)` que devuelva `{ porCategoria, totalCentimos, errores }`, con `porCategoria` como `Map`.
3. Explica por qué trabajas en céntimos enteros y por qué usas `Map` en lugar de un objeto plano.

**Solución.**

**Paso 1 · Convertir el importe sin pasar por coma flotante.** Leemos el precio como texto, validamos su forma con una expresión regular y lo partimos en euros y céntimos. Así `"12.50"` nunca pasa por un `Number` con decimales.

```js
// resumen-pedido.mjs · Node 26 · ejecutado: si

/**
 * Convierte "12.50" en 1250 céntimos. Devuelve null si el texto no es un importe válido.
 * Se parte el texto en lugar de multiplicar un decimal: 1.15 * 100 no da exactamente 115.
 */
function aCentimos(texto) {
  if (typeof texto !== 'string') return null;
  const limpio = texto.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return null;   // solo hasta dos decimales
  const [euros, decimales = ''] = limpio.split('.');
  // padEnd: "5" pasa a "50" (50 céntimos), y "" pasa a "00"
  return Number(euros) * 100 + Number(decimales.padEnd(2, '0'));
}
```

**Paso 2 · Agrupar y acumular sin detenerse ante una línea mala.** Cada línea se valida; si falla, se registra su posición y el motivo, y el bucle sigue. El operador `??` da `0` como valor inicial de una categoría nueva, sin confundir `0` con ausencia.

```js
/**
 * @param {Array<{sku: string, categoria: string, precio: string, cantidad: number}>} lineas
 * @returns {{porCategoria: Map<string, number>, totalCentimos: number, errores: Array<{indice: number, motivo: string}>}}
 */
export function resumirPedido(lineas) {
  const porCategoria = new Map();   // claves de cualquier tipo, sin el riesgo de "constructor" o "__proto__"
  const errores = [];
  let totalCentimos = 0;

  lineas.forEach((linea, indice) => {
    const precio = aCentimos(linea.precio);
    const cantidad = Number.isInteger(linea.cantidad) && linea.cantidad > 0 ? linea.cantidad : null;
    if (precio === null || cantidad === null) {
      errores.push({ indice, motivo: 'precio o cantidad no válidos' });
      return;                        // salida temprana: la línea mala no detiene el resto
    }
    const importe = precio * cantidad;
    totalCentimos += importe;
    const actual = porCategoria.get(linea.categoria) ?? 0;   // ?? solo reemplaza null y undefined
    porCategoria.set(linea.categoria, actual + importe);
  });

  return { porCategoria, totalCentimos, errores };
}
```

**Paso 3 · Probar con un pedido de ejemplo.** Las salidas esperadas van en comentario; con Node 26 se comprueban pegando el bloque en un `.mjs`.

```js
// Pruebas de aCentimos
console.log(aCentimos('12.5'), aCentimos('12.05'), aCentimos('12.555'));
// 1250 1205 null  (tres decimales no son un importe)

const pedido = [
  { sku: 'A1', categoria: 'papel', precio: '12.50', cantidad: 2 },
  { sku: 'B2', categoria: 'tinta', precio: '3.5', cantidad: 4 },
  { sku: 'C3', categoria: 'papel', precio: 'gratis', cantidad: 1 },   // inválido
  { sku: 'D4', categoria: 'tinta', precio: '0.10', cantidad: 0 },     // inválido: cantidad 0
];

const r = resumirPedido(pedido);
console.log([...r.porCategoria]);          // [['papel', 2500], ['tinta', 1400]]
console.log(r.totalCentimos);               // 3900
console.log(r.errores);                     // [{indice: 2, motivo: ...}, {indice: 3, motivo: ...}]
console.log((r.totalCentimos / 100).toFixed(2));   // "39.00"
```

Comprobación manual: `A1` vale 1250 × 2 = 2500 en `papel`; `B2` vale 350 × 4 = 1400 en `tinta`; el total es 3900 y las dos líneas malas aparecen en `errores` con sus índices.

**Rúbrica (10 puntos).** Apartado 1, `aCentimos`: 3 puntos (conversión a céntimos con validación). Apartado 2, `resumirPedido`: 5 puntos (acumulación con `Map` y `??`, 2; líneas inválidas registradas con motivo sin detener el proceso, 2; salida comprobada con el pedido de ejemplo, 1). Apartado 3, justificación: 2 puntos (céntimos enteros y `Map`).

**Comentario.** El error más caro de este caso es multiplicar decimales directamente: `0.1 + 0.2` da `0.30000000000000004` (parte 1, 2.2), y en dinero eso son céntimos fantasma que aparecen en un albarán. El segundo error habitual es usar `||` para el valor inicial: `0 || 0` no falla aquí, pero un `||` con otro valor por defecto descartaría cualquier `0` legítimo (parte 1, 2.5).

---

## Caso 2. Una lista que responde al clic

**Nivel: 1**

**Enunciado.** Una página de tareas necesita un formulario para añadir tareas, una lista donde cada tarea se puede marcar como hecha o borrar, y un resumen que diga cuántas quedan. El título lo escribe el usuario, así que nunca puede interpretarse como HTML (lenguaje de marcado de hipertexto).

**Se pide.**

1. Escribe el HTML con formulario, etiqueta asociada, lista y región de estado presente desde el inicio.
2. Escribe el módulo que crea las tareas con `createElement`, con `textContent` y con botones que anuncien su estado.
3. Gestiona el envío sin recargar la página y actualiza el resumen tras cada cambio.
4. Describe la prueba manual que demuestra que funciona.

**Solución.**

**Paso 1 · Estructura del documento.** La región `role="status"` existe desde el principio. Si la creáramos al mostrar el resumen, el lector de pantalla no lo anunciaría (parte 1, 5.4).

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Caso 2 · Lista de tareas</title>
</head>
<body>
  <h1>Tareas</h1>
  <form id="alta">
    <label for="titulo">Nueva tarea</label>
    <input id="titulo" name="titulo" type="text" autocomplete="off">
    <button type="submit">Añadir</button>
  </form>
  <p id="resumen" role="status"></p>
  <ul id="lista"></ul>
  <script type="module" src="lista.js"></script>
</body>
</html>
```

**Paso 2 · Crear una tarea como nodos.** Cada tarea es un `li` con su texto y dos botones. El título va con `textContent`. El botón de completar usa `aria-pressed`, que comunica el estado; el de borrar lleva un nombre accesible con contexto.

```js
// lista.js · módulo del caso 2 · cargado con <script type="module">
const form = document.querySelector('#alta');
const entrada = document.querySelector('#titulo');
const lista = document.querySelector('#lista');
const resumen = document.querySelector('#resumen');

/** Crea un <li> con sus propios botones. Devuelve el nodo sin insertarlo. */
function crearTarea(titulo) {
  const li = document.createElement('li');

  const texto = document.createElement('span');
  texto.textContent = titulo;           // textContent: el título nunca se interpreta como HTML

  const completar = document.createElement('button');
  completar.type = 'button';
  completar.textContent = 'Hecha';
  completar.setAttribute('aria-pressed', 'false');
  completar.addEventListener('click', () => {
    const hecha = li.classList.toggle('hecha');    // toggle devuelve el nuevo estado
    completar.setAttribute('aria-pressed', String(hecha));
    actualizarResumen();
  });

  const borrar = document.createElement('button');
  borrar.type = 'button';
  borrar.textContent = 'Borrar';
  borrar.setAttribute('aria-label', `Borrar tarea: ${titulo}`);   // el nombre incluye el contexto
  borrar.addEventListener('click', () => {
    li.remove();
    actualizarResumen();
  });

  li.append(texto, ' ', completar, ' ', borrar);
  return li;
}
```

**Paso 3 · Gestionar el envío y el resumen.** `preventDefault` evita que el formulario recargue la página. La validación vacía se hace en el script, no con `required`, para que el mensaje lo vea también el lector de pantalla a través de la región de estado.

```js
/** Escribe cuántas tareas hay y cuántas están hechas. */
function actualizarResumen() {
  const total = lista.children.length;
  const hechas = lista.querySelectorAll('.hecha').length;
  resumen.textContent = total === 0
    ? 'No hay tareas.'
    : `${hechas} de ${total} hechas.`;
}

form.addEventListener('submit', (evento) => {
  evento.preventDefault();              // sin esto, el navegador navega al action
  const titulo = entrada.value.trim();
  if (titulo === '') {
    resumen.textContent = 'Escribe un título antes de añadir.';
    entrada.focus();
    return;
  }
  lista.append(crearTarea(titulo));
  entrada.value = '';
  entrada.focus();                      // el foco vuelve a la entrada para seguir escribiendo
  actualizarResumen();
});

actualizarResumen();                    // estado inicial: "No hay tareas."
```

**Paso 4 · Prueba manual.** Con la página servida en local: (a) pulsar Añadir con la entrada vacía, que debe mostrar el aviso y no crear nada; (b) añadir tres tareas; (c) marcar una como hecha y comprobar que el resumen dice «1 de 3 hechas» y que `aria-pressed` pasa a `true`; (d) borrar una, comprobando que el resumen se actualiza; (e) recorrer todo con Tab y activar los botones con Intro. Si algún paso falla, el fallo está en el paso que lo cubre.

**Rúbrica (10 puntos).** Apartado 1, HTML: 2 puntos (etiqueta asociada y región de estado desde el inicio). Apartado 2, módulo: 4 puntos (nodos con `textContent`, sin `innerHTML`, 2; `aria-pressed` y nombre accesible, 2). Apartado 3, envío: 3 puntos (`preventDefault` y resumen actualizado tras cada cambio). Apartado 4, prueba manual: 1 punto (vacío, completar, borrar y teclado).

**Comentario.** Con tres tareas, un `addEventListener` por botón es correcto. Con trescientas, cada tarea arrastra sus listeners y hay que retirarlos al borrar. El caso 3 resuelve eso con delegación. Otro error frecuente es montar el `li` con `innerHTML` y el título dentro: funciona hasta que alguien escribe `<img onerror=...>` (parte 1, 3.4).

---

## Caso 3. Los botones de la tabla que no responden

**Nivel: 2. Depuración**

**Enunciado.** Una tabla de pedidos tiene en cada fila los botones «Enviar» y «Anular». El icono de «Enviar» es un `span` decorativo dentro del botón. La tabla se filtra con una búsqueda que vuelve a pintar las filas. Dos síntomas: (1) al pulsar el icono de «Enviar» no pasa nada, aunque pulsar el texto sí funciona; (2) después de escribir en el filtro, ningún botón de las filas visibles responde.

**Se pide.**

1. Reproduce los dos síntomas y reúne la evidencia en la consola.
2. Explica la causa de cada síntoma.
3. Corrige con delegación en un ancestro estable, resolviendo el botón con `closest`.

**Solución.**

**Paso 1 · Versión con fallos.** Los datos se pintan y después se engancha un listener a cada botón que existe en ese momento. El `innerHTML` con datos del propio programa no es el fallo que buscamos, pero es mala costumbre (parte 1, 3.4).

```js
// tabla-pedidos.js · VERSIÓN CON FALLOS
const cuerpo = document.querySelector('#cuerpo');
const aviso = document.querySelector('#aviso');
const filtro = document.querySelector('#filtro');

const pedidos = [
  { id: 'P-101', estado: 'pendiente' },
  { id: 'P-102', estado: 'enviado' },
  { id: 'P-103', estado: 'pendiente' },
];

function pintar(lista) {
  cuerpo.replaceChildren();
  for (const p of lista) {
    const tr = document.createElement('tr');
    tr.dataset.id = p.id;
    tr.innerHTML = `
      <th scope="row">${p.id}</th>
      <td>${p.estado}</td>
      <td>
        <button type="button" data-accion="enviar"><span aria-hidden="true">✈</span> Enviar</button>
        <button type="button" data-accion="anular">Anular</button>
      </td>`;
    cuerpo.append(tr);
  }
}

pintar(pedidos);

// «Delegación» a medias: un listener por botón, registrado una sola vez
cuerpo.querySelectorAll('button').forEach((boton) => {
  boton.addEventListener('click', (evento) => {
    const accion = evento.target.dataset.accion;     // FALLO 1: si el clic cae en el span, target es el span
    const fila = evento.target.closest('tr');
    if (accion === 'enviar') fila.cells[1].textContent = 'enviado';
    if (accion === 'anular') fila.cells[1].textContent = 'anulado';
  });
});

filtro.addEventListener('input', () => {
  const texto = filtro.value.trim().toUpperCase();
  pintar(pedidos.filter((p) => p.id.includes(texto)));  // FALLO 2: los botones nuevos no tienen listener
});
```

**Paso 2 · Reproducir y reunir evidencia.**

- Síntoma 1: clic sobre el icono de «Enviar», sin efecto; clic sobre el texto «Enviar», la fila pasa a «enviado». En la consola, `console.log(evento.target)` muestra `<span aria-hidden="true">`, y `evento.target.dataset.accion` vale `undefined`. El `span` no tiene `data-accion`; el atributo está en el botón que lo contiene.
- Síntoma 2: escribir `P-10` en el filtro hace que las filas vuelvan a pintarse. Pulsar sus botones no hace nada. En el panel de escuchadores de Elementos, el botón nuevo no debería mostrar ningún listener (este panel no se comprobó).

**Paso 3 · Causa de cada fallo.**

- **Fallo 1.** `event.target` es el nodo más interno donde se hizo clic, no el botón. Comparar o leer `dataset` directamente sobre `target` falla cuando hay un hijo (parte 1, 4.5).
- **Fallo 2.** Cada `replaceChildren` destruye los botones antiguos y crea otros nuevos. Los listeners viven en los nodos antiguos. El listener de `cuerpo` no sufre nada, pero aquí se había puesto en los botones.

**Paso 4 · Versión corregida.** Un único listener en `tbody`, que nunca se reemplaza: solo cambian sus hijos. `closest('button[data-accion]')` sube desde el span al botón. El estado vive en los datos, y la vista se repinta desde ellos.

```js
// tabla-pedidos.js · VERSIÓN CORREGIDA
const cuerpo = document.querySelector('#cuerpo');
const aviso = document.querySelector('#aviso');
const filtro = document.querySelector('#filtro');

const pedidos = [
  { id: 'P-101', estado: 'pendiente' },
  { id: 'P-102', estado: 'enviado' },
  { id: 'P-103', estado: 'pendiente' },
];
const CAMBIOS = { enviar: 'enviado', anular: 'anulado' };   // acción → nuevo estado
let textoFiltro = '';

/** Construye una fila con nodos, sin interpretar texto como HTML. */
function filaDe(pedido) {
  const tr = document.createElement('tr');
  tr.dataset.id = pedido.id;

  const th = document.createElement('th');
  th.scope = 'row';
  th.textContent = pedido.id;

  const tdEstado = document.createElement('td');
  tdEstado.textContent = pedido.estado;

  const tdAcciones = document.createElement('td');
  const enviar = document.createElement('button');
  enviar.type = 'button';
  enviar.dataset.accion = 'enviar';
  const icono = document.createElement('span');
  icono.setAttribute('aria-hidden', 'true');   // el icono es decorativo; el texto da el nombre
  icono.textContent = '✈';
  enviar.append(icono, ' Enviar');

  const anular = document.createElement('button');
  anular.type = 'button';
  anular.dataset.accion = 'anular';
  anular.textContent = 'Anular';

  tdAcciones.append(enviar, ' ', anular);
  tr.append(th, tdEstado, tdAcciones);
  return tr;
}

/** Vuelve a pintar solo las filas que casan con el filtro. */
function repintar() {
  const visibles = pedidos.filter((p) => p.id.includes(textoFiltro));
  cuerpo.replaceChildren(...visibles.map(filaDe));
}

// Un solo listener en el tbody, que no se reemplaza nunca
cuerpo.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button[data-accion]');   // del span al botón
  if (!boton || !cuerpo.contains(boton)) return;                // clic fuera de los botones
  const accion = boton.dataset.accion;
  if (!Object.hasOwn(CAMBIOS, accion)) return;
  const id = boton.closest('tr').dataset.id;
  const pedido = pedidos.find((p) => p.id === id);
  if (!pedido) return;
  pedido.estado = CAMBIOS[accion];        // el dato manda; la vista se repinta desde él
  aviso.textContent = `Pedido ${id}: ${pedido.estado}.`;
  repintar();
});

filtro.addEventListener('input', () => {
  textoFiltro = filtro.value.trim().toUpperCase();
  repintar();
});

repintar();
```

**Paso 5 · Prueba de regresión.** Escribir en el filtro, pulsar el icono de «Enviar» de una fila filtrada y comprobar que cambia a «enviado»; después, anular otra fila y comprobar que el aviso lo dice. Si el listener estuviera en la fila, este paso fallaría igual que antes.

**Rúbrica (10 puntos).** Apartado 1, reproducir: 2 puntos (los dos síntomas con la evidencia de consola). Apartado 2, causas: 3 puntos (`target` que no es el botón, 1; listeners en nodos sustituidos, 2). Apartado 3, corrección: 5 puntos (delegación en el `tbody` con `closest` y `contains`, 3; estado en los datos y repintado tras la acción, 1; prueba de regresión que filtra y pulsa el icono, 1).

**Comentario.** El síntoma «a veces sí y a veces no» casi siempre es un `target` que no es lo que se esperaba. La causa del segundo síntoma no es un error de sintaxis: es el ciclo de vida de los nodos. Con delegación, el código deja de depender de cuántos botones existen en cada momento. Para la regla general, ver parte 1, 4.2 y 4.5.

---

## Caso 4. Un formulario de inscripción que cualquiera puede rellenar

**Nivel: 2**

**Enunciado.** Un formulario de inscripción a un taller tiene cuatro campos: nombre (al menos dos caracteres), correo, plazas (entero de 1 a 20) y una casilla de aceptación de la política. Quiere validación propia, mensajes que se lean con lector de pantalla y foco en el primer error. El formulario no recarga la página.

**Se pide.**

1. Escribe el HTML con etiquetas asociadas, una descripción por campo y una región de resumen presente desde el principio.
2. Escribe la función que elige el mensaje correcto según `validity`, en lugar de uno genérico.
3. Escribe el envío: revalida todos los campos, mueve el foco al primer error y no recarga.
4. Explica por qué `novalidate` obliga a escribir mensajes propios y por qué el servidor debe validar de nuevo.

**Solución.**

**Paso 1 · Marcado.** Cada campo tiene su `label` y su párrafo de error con `id` fijo. El campo lo referencia con `aria-describedby`. El `p` de resumen tiene `role="alert"` y está vacío al principio.

```html
<form id="inscripcion" novalidate>
  <h1>Inscripción al taller</h1>
  <p id="resumen" role="alert"></p>

  <div class="campo">
    <label for="nombre">Nombre completo</label>
    <input id="nombre" name="nombre" type="text" autocomplete="name"
           required minlength="2" aria-describedby="nombre-error">
    <p id="nombre-error" class="error"></p>
  </div>

  <div class="campo">
    <label for="correo">Correo electrónico</label>
    <input id="correo" name="correo" type="email" autocomplete="email"
           required aria-describedby="correo-error">
    <p id="correo-error" class="error"></p>
  </div>

  <div class="campo">
    <label for="aforo">Plazas (de 1 a 20)</label>
    <input id="aforo" name="aforo" type="number" min="1" max="20" step="1"
           required aria-describedby="aforo-error">
    <p id="aforo-error" class="error"></p>
  </div>

  <div class="campo">
    <input id="acepto" name="acepto" type="checkbox" required aria-describedby="acepto-error">
    <label for="acepto">Acepto la política de privacidad</label>
    <p id="acepto-error" class="error"></p>
  </div>

  <button type="submit">Inscribirme</button>
</form>
```

**Paso 2 · Mensajes según la regla incumplida.** `validity` dice qué falla; el mensaje lo elegimos nosotros. Se recorren las reglas en orden y gana la primera que se incumple. Si ninguna aplica, se usa el mensaje del navegador como respaldo.

```js
// inscripcion.js · módulo del caso 4
const form = document.querySelector('#inscripcion');
const resumen = document.querySelector('#resumen');
const campos = [...form.querySelectorAll('input')];
let intentoEnviado = false;            // antes del primer envío no se muestran errores

const mensajes = {
  nombre: {
    valueMissing: 'Escribe tu nombre completo.',
    tooShort: 'El nombre necesita al menos dos caracteres.',
  },
  correo: {
    valueMissing: 'Escribe tu correo electrónico.',
    typeMismatch: 'El correo no tiene un formato válido, por ejemplo nombre@dominio.es.',
  },
  aforo: {
    valueMissing: 'Indica cuántas plazas quieres.',
    badInput: 'Escribe un número.',
    rangeUnderflow: 'Como mínimo, una plaza.',
    rangeOverflow: 'Como máximo, veinte plazas.',
    stepMismatch: 'Usa un número entero de plazas.',
  },
  acepto: {
    valueMissing: 'Debes aceptar la política de privacidad para inscribirte.',
  },
};

/** Devuelve el texto de la primera regla incumplida, o el del navegador como respaldo. */
function mensajeDe(campo) {
  const reglas = mensajes[campo.name] ?? {};
  for (const [motivo, texto] of Object.entries(reglas)) {
    if (campo.validity[motivo]) return texto;
  }
  return campo.validationMessage;
}

/** Marca un campo como válido o inválido y escribe su mensaje. La región ya existe: solo cambia su texto. */
function validarCampo(campo) {
  const error = document.querySelector(`#${campo.id}-error`);
  const valido = campo.checkValidity();          // calcula sin mostrar la burbuja nativa
  campo.setAttribute('aria-invalid', String(!valido));
  error.textContent = valido ? '' : mensajeDe(campo);
  return valido;
}
```

**Paso 3 · Envío, foco y revalidación.** El envío marca todos los errores de una vez (el `filter` no se corta en el primero) y lleva el foco al primero. Después del primer intento, cada campo se revalida al cambiar: `change` para la casilla, `input` para el resto.

```js
// Revalidar al cambiar, pero solo después del primer intento
for (const campo of campos) {
  const evento = campo.type === 'checkbox' ? 'change' : 'input';
  campo.addEventListener(evento, () => {
    if (intentoEnviado) validarCampo(campo);
  });
}

form.addEventListener('submit', (evento) => {
  evento.preventDefault();              // el envío lo gestiona el script
  intentoEnviado = true;
  const conErrores = campos.filter((campo) => !validarCampo(campo));
  if (conErrores.length > 0) {
    const n = conErrores.length;
    resumen.textContent = `Hay ${n} ${n === 1 ? 'campo' : 'campos'} por revisar.`;
    conErrores[0].focus();              // foco en el primer error
    return;
  }
  resumen.textContent = 'Datos correctos. Listo para enviar.';
  // En la parte 2 del técnico: fetch(url, { method: 'POST', body: new FormData(form) })
});
```

**Paso 4 · Prueba.** Enviar vacío: deben aparecer los cuatro mensajes, el resumen debe anunciar cuatro campos y el foco debe quedar en el nombre. Escribir un correo sin arroba: el mensaje de formato debe aparecer al salir del campo. Tabular solo con teclado, sin ratón, y comprobar que cada campo se anuncia con su etiqueta y su error.

**Rúbrica (10 puntos).** Apartado 1, HTML: 4 puntos (etiquetas y nombres accesibles, 2; región de resumen presente desde el inicio, 2). Apartado 2, mensajes: 3 puntos (el mensaje se elige según `validity` y se asocia con `aria-describedby` y `aria-invalid`). Apartado 3, envío: 2 puntos (foco en el primer error y `preventDefault`). Apartado 4, explicación: 1 punto (por qué `novalidate` exige mensajes propios y por qué el servidor vuelve a validar).

**Comentario.** Un formulario accesible tiene las mismas líneas que uno inaccesible, con atributos extra. Lo que ocupa líneas es el mensaje de error, y ese hace falta también sin lector de pantalla. La regla completa está en parte 1, 5.4; la razón de validar de nuevo en el servidor, en parte 1, 5.5. Si el mensaje cambia de color pero no de texto, el criterio 3.3.1 sigue sin cumplirse.

---

## Caso 5. Una lista que carga, falla y se reintenta

**Nivel: 2**

**Enunciado.** Un panel muestra las tareas de un usuario elegido en un desplegable, tomadas de `https://jsonplaceholder.typicode.com/todos` con los parámetros `userId` y `_limit=5`. Tiene que mostrar cuatro situaciones: cargando, lista con datos, lista vacía y error con botón de reintento. Si el usuario cambia de selección mientras una respuesta aún no ha llegado, la respuesta antigua no puede pisar a la nueva.

**Se pide.**

1. Escribe `pedirJSON(url, signal)` que convierta cualquier estado de error en un error con tipo propio.
2. Escribe `cargar()` con los cuatro estados explícitos, una región viva y el estado de ocupado correcto.
3. Maneja la cancelación y el tiempo de espera distinguiendo errores por `name`.
4. Describe cómo comprobar cada estado con DevTools.

**Solución.**

**Paso 1 · Marcado.** La región `role="status"` existe desde el principio. El botón de reintento empieza oculto.

```html
<label for="usuario">Usuario</label>
<select id="usuario">
  <option value="1" selected>Usuario 1</option>
  <option value="2">Usuario 2</option>
  <option value="3">Usuario 3</option>
</select>
<button type="button" id="reintentar" hidden>Reintentar</button>
<p id="estado" role="status"></p>
<ul id="tareas"></ul>
<script type="module" src="tareas.js"></script>
```

**Paso 2 · Pedir y convertir `!ok` en error.** `fetch` solo rechaza sin respuesta. Un 404 llega como `Response` con `ok` en `false`, así que se convierte en un `HttpError` antes de que alguien lo confunda con una lista vacía (parte 2, 2.3). El límite de cinco segundos y la cancelación se combinan con `AbortSignal.any` (comprobado en Chrome 156: la señal combinada propaga `AbortError` y `TimeoutError`).

```js
// tareas.js · módulo del caso 5
const URL_BASE = 'https://jsonplaceholder.typicode.com/todos';
const TIEMPO_MAXIMO_MS = 5000;

const selector = document.querySelector('#usuario');
const estado = document.querySelector('#estado');
const lista = document.querySelector('#tareas');
const reintentar = document.querySelector('#reintentar');

/** El servidor respondió, pero con un estado de error. */
class HttpError extends Error {
  constructor(respuesta) {
    super(`HTTP ${respuesta.status} en ${respuesta.url}`);
    this.name = 'HttpError';
    this.status = respuesta.status;
  }
}

/** Pide JSON. Se cancela si la señal externa se aborta o si pasan cinco segundos. */
async function pedirJSON(url, signal) {
  const respuesta = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIEMPO_MAXIMO_MS)]),
  });
  if (!respuesta.ok) throw new HttpError(respuesta);   // un 404 no puede ser una lista vacía
  return respuesta.json();
}
```

**Paso 3 · Cuatro estados y cancelación de la petición anterior.** Antes de cada carga se aborta la petición vigente; así una respuesta antigua no llega nunca a pintarse. El estado `aria-busy` solo lo apaga la petición que sigue vigente: si no, una petición cancelada que termina tarde pondría la lista como lista cuando la nueva sigue cargando.

```js
let controlador = null;     // la petición vigente

function pintarTareas(tareas) {
  lista.replaceChildren(...tareas.map((t) => {
    const li = document.createElement('li');
    li.textContent = `${t.completed ? 'Hecha' : 'Pendiente'}: ${t.title}`;
    return li;
  }));
}

/** Mensaje para la persona, según el tipo de error. */
function mensajeDeError(error) {
  if (error.name === 'HttpError') return `El servidor respondió con error ${error.status}. Inténtalo de nuevo.`;
  if (error.name === 'TimeoutError') return 'La respuesta tardó demasiado. Inténtalo de nuevo.';
  return 'No se pudieron cargar las tareas. Comprueba la conexión.';   // TypeError: red o CORS
}

async function cargar() {
  controlador?.abort();                       // cancela la anterior
  controlador = new AbortController();
  const { signal } = controlador;

  reintentar.hidden = true;
  lista.replaceChildren();
  lista.setAttribute('aria-busy', 'true');
  estado.textContent = 'Cargando tareas…';     // fase: cargando

  try {
    const url = `${URL_BASE}?userId=${encodeURIComponent(selector.value)}&_limit=5`;
    const tareas = await pedirJSON(url, signal);
    pintarTareas(tareas);
    estado.textContent = tareas.length === 0
      ? 'Este usuario no tiene tareas.'         // fase: listo y vacío
      : `Se muestran ${tareas.length} tareas.`;  // fase: listo con datos
  } catch (error) {
    if (error.name === 'AbortError') return;    // el usuario cambió de selección: no es un error
    reintentar.hidden = false;                  // fase: error
    estado.textContent = mensajeDeError(error);
  } finally {
    if (controlador.signal === signal) lista.setAttribute('aria-busy', 'false');
  }
}

selector.addEventListener('change', cargar);
reintentar.addEventListener('click', cargar);
cargar();                                       // primera carga al abrir la página
```

**Paso 4 · Probar cada estado.**

- **Cargando:** DevTools, pestaña Red, «Limitación de red» en Slow 3G. Debe verse el texto «Cargando tareas…» y `aria-busy="true"` en la lista.
- **Listo con datos y vacío:** usuarios 1 y 2 muestran cinco tareas. Un `userId` sin tareas se prueba editando el `option` del HTML a un valor inexistente.
- **Error y reintento:** Red → «Sin conexión». Debe aparecer el mensaje de red y el botón Reintentar. Restaurar la conexión y pulsar Reintentar.
- **Carrera:** cambiar rápido de usuario 1 a 2 y a 3. Debe quedar la lista del 3, y en Red las peticiones anteriores figuran como canceladas.

**Rúbrica (10 puntos).** Apartado 1, `pedirJSON`: 2 puntos (convierte `!ok` en un error con tipo propio). Apartado 2, `cargar()`: 3 puntos (cuatro estados explícitos con región viva, 2; botón de reintento, 1). Apartado 3, cancelación y tiempo: 4 puntos (cancelación de la petición anterior y `aria-busy` solo de la vigente, 2; límite de tiempo y mensajes distintos según `name`, 2). Apartado 4, comprobación: 1 punto (cómo se prueba cada estado).

**Comentario.** Los dos fallos que más se ven en producción son tratar un 404 como lista vacía y dejar un «cargando» eterno porque un `finally` de una petición cancelada lo apaga en el momento equivocado. El primero se evita con `!ok`; el segundo, con la comprobación de `controlador.signal === signal`. Ver parte 2, 1.5 y 2.2.

---

## Caso 6. CORS: el error literal y el arreglo en el servidor

**Nivel: 2. Depuración**

**Enunciado.** Una página de ventas se sirve desde `http://localhost:8080` y consume una API (interfaz de programación de aplicaciones) en `http://127.0.0.1:3000`. El mismo ordenador, dos orígenes. Al cargar el listado de facturas, la consola muestra un error de CORS. Tras arreglar el listado, al marcar una factura como pagada (un `PUT` con `Authorization` y JSON) aparece un segundo error. El cliente no puede cambiar: se corrige en el servidor.

**Se pide.**

1. Clasifica los dos errores a partir del texto literal que muestra la consola.
2. Localiza la causa en la petición (la cabecera `Origin`) y en la respuesta (las cabeceras de CORS).
3. Corrige el servidor con origen exacto, preflight respondido primero y las cabeceras de permiso necesarias.
4. Explica por qué no se arregla con `mode: 'no-cors'`, con `Access-Control-Allow-Origin: *` ni con una extensión del navegador.
5. Describe cómo se comprueba cada corrección.

**Solución.**

**Paso 1 · Reproducir con el servidor que tiene los fallos.** El servidor de prueba tiene dos errores: la lista de orígenes contiene `127.0.0.1` y la página se sirve desde `localhost`, y el `OPTIONS` no tiene respuesta propia, así que cae en la ruta general y responde sin cabeceras de preflight.

```js
// servidor-facturas.mjs · VERSIÓN CON FALLOS · Node 26
import { createServer } from 'node:http';

const ORIGENES = new Set(['http://127.0.0.1:8080']);   // FALLO 1: la página está en localhost, no en 127.0.0.1
const TOKEN = 'Bearer token-de-prueba';

createServer((req, res) => {
  const origen = req.headers.origin;
  if (ORIGENES.has(origen)) res.setHeader('Access-Control-Allow-Origin', origen);

  if (req.method === 'PUT' && req.headers.authorization !== TOKEN) {
    res.writeHead(401);
    return res.end();
  }
  // FALLO 2: el OPTIONS no tiene ruta propia y responde 200 sin Allow-Methods ni Allow-Headers
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify([{ id: 7, estado: 'pendiente' }]));
}).listen(3000);
```

Cliente en la página (`http://localhost:8080`):

```js
// Cliente en http://localhost:8080
const lista = await fetch('http://127.0.0.1:3000/api/facturas');

const respuesta = await fetch('http://127.0.0.1:3000/api/facturas/7', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json', Authorization: 'Bearer token-de-prueba' },
  body: JSON.stringify({ estado: 'pagada' }),
});
console.log(respuesta.status);
```

**Paso 2 · Primer síntoma: el listado.** El error literal que aparece en la consola de Chrome 156 (capturado, igual que los del técnico, parte 2, 3.3):

```text
Access to fetch at 'http://127.0.0.1:3000/api/facturas' from origin 'http://localhost:8080' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

Lectura: el navegador compara el origen de la página (`http://localhost:8080`) con la cabecera de la respuesta, y no hay ninguna. El origen es esquema, host y puerto (parte 1, 1.3): `localhost` y `127.0.0.1` son hosts distintos aunque apunten a la misma máquina. El servidor, que solo conoce `127.0.0.1:8080`, no devuelve `Access-Control-Allow-Origin`. Ese mensaje no dice nada de «red»: el `TypeError: Failed to fetch` que llega al código es el mismo para cualquier bloqueo, y la pista está en la consola.

**Paso 3 · Segundo síntoma: el preflight del `PUT`.** Un `PUT` con `Authorization` y `Content-Type: application/json` no es una petición simple. El navegador envía antes un `OPTIONS` (parte 2, 3.2). Una vez corregido el origen del listado, en la pestaña Red aparece la petición `OPTIONS` con estado 200 y sin cabeceras de permiso, y la consola muestra un mensaje de método no permitido. Con el servidor tal como está en el paso 1, que tiene los dos fallos a la vez, el preflight ni siquiera lleva `Access-Control-Allow-Origin` y el mensaje es el del preflight sin cabecera de origen (comprobado). El mensaje de método aparece cuando solo queda el fallo 2:

```text
Method PUT is not allowed by Access-Control-Allow-Methods in preflight response.
```

Comprobación fuera del navegador (`curl` no aplica CORS, pero sí muestra las cabeceras):

```text
curl -i -X OPTIONS http://127.0.0.1:3000/api/facturas/7 \
  -H "Origin: http://localhost:8080" \
  -H "Access-Control-Request-Method: PUT" \
  -H "Access-Control-Request-Headers: authorization, content-type"
```

Esperado con el servidor con fallos: `HTTP/1.1 200` y ninguna cabecera `Access-Control-Allow-Methods` ni `Access-Control-Allow-Headers`. Eso confirma el fallo 2 sin depender del navegador.

**Paso 4 · Servidor corregido.** Cuatro reglas. Origen exacto en una lista blanca. El preflight se responde antes que cualquier otra cosa, sin autenticación. Las cabeceras de permiso listan los métodos y las cabeceras que el cliente pide. `Vary: Origin` evita que una caché sirva a otro origen una respuesta ajena.

```js
// servidor-facturas.mjs · VERSIÓN CORREGIDA · Node 26
import { createServer } from 'node:http';

const ORIGENES = new Set(['http://localhost:8080']);   // origen exacto de la página
const TOKEN = 'Bearer token-de-prueba';                  // ejemplo del caso; no es un patrón de producción

const facturas = new Map([[7, { id: 7, estado: 'pendiente' }]]);

function enviarJSON(res, estado, datos) {
  res.writeHead(estado, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(datos));
}

/** Lee el cuerpo de la petición y lo parsea como JSON. */
function leerCuerpo(req) {
  return new Promise((resolver, rechazar) => {
    let texto = '';
    req.setEncoding('utf8');
    req.on('data', (trozo) => { texto += trozo; });
    req.on('end', () => {
      try { resolver(JSON.parse(texto)); } catch (error) { rechazar(error); }
    });
    req.on('error', rechazar);
  });
}

createServer(async (req, res) => {
  const origen = req.headers.origin;
  const permitido = ORIGENES.has(origen);     // Set.has(undefined) es false: sin Origin, sin permiso
  if (permitido) res.setHeader('Access-Control-Allow-Origin', origen);
  res.setHeader('Vary', 'Origin');            // la respuesta depende del origen: no mezclar cachés

  // 1) El preflight se responde antes que nada, sin autorización
  if (req.method === 'OPTIONS') {
    res.writeHead(permitido ? 204 : 403, {
      'Access-Control-Allow-Methods': 'GET, PUT',
      'Access-Control-Allow-Headers': 'authorization, content-type',
      'Access-Control-Max-Age': '600',
    });
    return res.end();
  }

  // 2) Rutas de la API
  if (req.method === 'GET' && req.url === '/api/facturas') {
    return enviarJSON(res, 200, [...facturas.values()]);
  }

  const coincidencia = /^\/api\/facturas\/(\d+)$/.exec(req.url ?? '');
  if (req.method === 'PUT' && coincidencia) {
    if (req.headers.authorization !== TOKEN) return enviarJSON(res, 401, { error: 'no autorizado' });
    let datos;
    try {
      datos = await leerCuerpo(req);
    } catch {
      return enviarJSON(res, 400, { error: 'JSON no válido' });
    }
    if (typeof datos?.estado !== 'string') return enviarJSON(res, 400, { error: 'estado no válido' });
    const id = Number(coincidencia[1]);
    const actual = facturas.get(id);
    if (!actual) return enviarJSON(res, 404, { error: 'no existe' });
    const nueva = { ...actual, estado: datos.estado };
    facturas.set(id, nueva);
    return enviarJSON(res, 200, nueva);
  }

  enviarJSON(res, 404, { error: 'ruta no encontrada' });
}).listen(3000);
```

**Paso 5 · Comprobación.**

1. Con el servidor corregido, el `curl` del paso 3 debe devolver `204` con `Access-Control-Allow-Origin: http://localhost:8080`, `Access-Control-Allow-Methods: GET, PUT` y las cabeceras de permiso.
2. Repetir el mismo `curl` con `Origin: http://127.0.0.1:8080`: debe devolver `403` y no la cabecera de origen. Así se comprueba que la lista blanca es exacta.
3. En el navegador: el listado carga; el `PUT` devuelve `200` y el estado cambia a `pagada`. En Red, el `OPTIONS` aparece antes con `204`.

**Por qué no las salidas fáciles.** `mode: 'no-cors'` hace que la petición se envíe, pero la respuesta es opaca: no se puede leer, así que la página no sabe si la factura se pagó. `Access-Control-Allow-Origin: *` no vale con credenciales, y aun sin ellas abre la API a cualquier sitio. Desactivar la seguridad del navegador solo afecta a quien lo hace. CORS no autentica: el `401` sin token sigue siendo necesario (parte 2, 3.4).

**Rúbrica (10 puntos).** Apartado 1, clasificar: 2 puntos (lectura del texto literal de los dos errores). Apartado 2, causa: 2 puntos (`localhost` frente a `127.0.0.1` en `Origin`, y cabeceras de la respuesta). Apartado 3, servidor: 3 puntos (origen exacto, `OPTIONS` primero y cabeceras de permiso). Apartado 4, por qué no: 1 punto (`no-cors`, `*` y la extensión). Apartado 5, comprobación: 2 puntos (`curl` o Red, con la lista blanca exacta).

**Comentario.** La pregunta que ahorra media hora es: ¿qué origen exacto muestra la consola? Si el texto dice `localhost:8080` y la lista dice `127.0.0.1:8080`, el arreglo está en el servidor y ya está identificado. El segundo error es el más caro: un `401` que llega antes que el `OPTIONS` produce un preflight sin cabeceras, y el mensaje cambia a `Response to preflight request doesn't pass access control check: It does not have HTTP ok status.` (comprobado). Regla: el preflight se responde antes que la autenticación.

---

## Caso 7. Un carrito que sobrevive a la recarga

**Nivel: 3. Decisión**

**Enunciado.** Una tienda de libros sin cuentas de usuario quiere que el carrito siga ahí tras recargar la página y se actualice en otras pestañas abiertas del mismo sitio. Hay que decidir dónde vive el carrito. El precio que guardamos en el carrito es una copia; el importe que se cobra lo calcula el servidor al confirmar.

**Se pide.**

1. Escribe un módulo `carrito.mjs` que guarde tras cada cambio, lea al arrancar y valide lo que lee.
2. Gestiona los casos de almacenamiento: JSON corrupto, versión distinta, almacenamiento bloqueado y cupo lleno.
3. Sincroniza las pestañas con el evento `storage`.
4. Decide entre dos opciones defendibles: `localStorage` o una cookie con el carrito en el servidor. Elige una y justifícala.

**Solución.**

**Paso 1 · Qué se guarda.** Solo lo necesario para pintar el carrito: identificador, precio en céntimos como copia y cantidad. El formato lleva una versión para poder descartar datos de un esquema anterior.

```js
// carrito.mjs · caso 7 · módulo del navegador (usa localStorage y window)
const CLAVE = 'carrito';
const VERSION = 1;              // si cambia el formato, los datos antiguos se descartan
const MAX_CANTIDAD = 99;

const oyentes = new Set();
```

**Paso 2 · Lectura defensiva.** Lo que sale de `localStorage` es entrada externa: puede estar corrupto, venir de otra versión, o el navegador puede haber bloqueado el almacenamiento. Se valida cada línea con la misma disciplina que una entrada de formulario (parte 1, 5.5).

```js
/** Lee el carrito guardado sin fiarse de él. Siempre devuelve un array válido. */
function leerCarrito() {
  let bruto;
  try {
    bruto = localStorage.getItem(CLAVE);
  } catch {
    return [];                  // almacenamiento bloqueado por el navegador o la configuración
  }
  if (bruto === null) return [];

  let datos;
  try {
    datos = JSON.parse(bruto);
  } catch {
    localStorage.removeItem(CLAVE);   // dato corrupto: se descarta, no se intenta reparar
    return [];
  }
  if (datos?.version !== VERSION || !Array.isArray(datos.lineas)) return [];

  // Validación línea a línea: nada de lo leído se usa sin comprobar
  return datos.lineas.filter((l) =>
    typeof l?.id === 'string' &&
    Number.isInteger(l.precioCentimos) && l.precioCentimos >= 0 &&
    Number.isInteger(l.cantidad) && l.cantidad >= 1 && l.cantidad <= MAX_CANTIDAD
  );
}

let lineas = leerCarrito();     // al cargar el módulo: así el carrito sobrevive a la recarga
```

**Paso 3 · Guardar después de cada cambio, sin mutar.** Cada cambio construye un array nuevo, en lugar de modificar el anterior (parte 1, 2.11). Si el cupo está lleno, el carrito en memoria sigue funcionando y el resultado `false` permite avisar.

```js
/** Guarda el estado. Devuelve false si el navegador no tiene cupo. */
function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ version: VERSION, lineas }));
    return true;
  } catch (error) {
    if (error.name === 'QuotaExceededError') return false;   // lleno: el estado en memoria sigue valiendo
    throw error;                                              // lo imprevisto sube
  }
}

function notificar() {
  for (const oyente of oyentes) oyente(lineas);
}

/** Suscribe una función a los cambios. Devuelve la función para darse de baja. */
export function suscribir(oyente) {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
}

/** Lectura del estado actual. No debe modificarse el array devuelto. */
export function leer() {
  return lineas;
}

/** Añade un producto. Devuelve false si el cambio no pudo guardarse. */
export function añadir(producto, cantidad = 1) {
  const existe = lineas.some((l) => l.id === producto.id);
  lineas = existe
    ? lineas.map((l) => (l.id === producto.id
        ? { ...l, cantidad: Math.min(l.cantidad + cantidad, MAX_CANTIDAD) }
        : l))
    : [...lineas, {
        id: producto.id,
        precioCentimos: producto.precioCentimos,
        cantidad: Math.min(cantidad, MAX_CANTIDAD),
      }];
  const guardado = guardar();
  notificar();
  return guardado;
}

/** Total en céntimos, calculado con enteros. */
export function total() {
  return lineas.reduce((acc, l) => acc + l.precioCentimos * l.cantidad, 0);
}

export function vaciar() {
  lineas = [];
  localStorage.removeItem(CLAVE);
  notificar();
}
```

**Paso 4 · Sincronizar pestañas.** El evento `storage` llega a las demás pestañas del mismo origen, no a la que escribió (parte 2, 4.3). Al recibirlo se vuelve a leer y validar el carrito en lugar de usar `evento.newValue`, que llega sin validar.

```js
// Otras pestañas del mismo origen reciben 'storage'; la que escribe, no
window.addEventListener('storage', (evento) => {
  if (evento.key !== CLAVE) return;
  lineas = leerCarrito();      // releer y validar
  notificar();
});
```

**Paso 5 · Interfaz.** El contador se pinta al arrancar, con el estado que llegó del almacenamiento, y después con cada notificación. El precio se formatea con `Intl`; la fuente de verdad del total la pone el servidor al pagar.

```js
// interfaz.mjs · caso 7
import { añadir, leer, suscribir, total } from './carrito.mjs';

const contador = document.querySelector('#resumen-carrito');   // role="status" en el HTML
const formato = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

function pintar() {
  const unidades = leer().reduce((acc, l) => acc + l.cantidad, 0);
  contador.textContent = `${unidades} artículos · ${formato.format(total() / 100)}`;
}

suscribir(pintar);
pintar();                       // estado inicial: puede venir de la recarga

document.querySelector('#anadir-demo').addEventListener('click', () => {
  const guardado = añadir({ id: 'LIB-01', precioCentimos: 1250 });
  if (!guardado) contador.textContent = 'No se pudo guardar el carrito en este navegador.';
});
```

**Paso 6 · Decisión: ¿dónde vive el carrito?** Hay dos opciones defendibles.

- **A. `localStorage`** (lo implementado). Sin servidor para el carrito, sobrevive a la recarga y al cierre del navegador. Es válida si el carrito es anónimo, no contiene datos personales y el servidor recalcula precios y stock al confirmar. Coste: el estado vive en el cliente y cualquier script del origen lo lee (parte 2, 4.3).
- **B. Cookie `HttpOnly; Secure; SameSite=Lax` con el identificador del carrito, y el estado en el servidor** (parte 2, 4.2). Es válida si hay cuentas, si el stock o el precio cambian con frecuencia, o si el carrito debe verse en otro dispositivo. Coste: una petición por cambio, gestión de caducidad en el servidor y de sesiones.

**Elección:** A, porque el enunciado no pide cuenta y el total se recalcula al pagar. Con cualquiera de las dos, el importe que se cobra nunca se acepta del cliente: la copia del precio en `localStorage` sirve para pintar, no para cobrar. Si el enunciado cambiara a «carrito de cuenta con stock real», la respuesta cambiaría a B sin tocar el criterio.

**Paso 7 · Pruebas.** (a) Añadir dos productos, recargar y comprobar que el contador no cambia. (b) Abrir una segunda pestaña del mismo origen, añadir allí y comprobar que la primera se actualiza. (c) En la consola, `localStorage.setItem('carrito', '{"roto')`, recargar y comprobar que el carrito aparece vacío sin errores en consola. (d) Con la versión cambiada en el JSON, comprobar que se descarta.

**Rúbrica (10 puntos).** Apartado 1, módulo: 3 puntos (guarda tras cada cambio y recupera tras la recarga, 2; valida cada línea, 1). Apartado 2, casos de almacenamiento: 3 puntos (JSON corrupto y versión distinta, 2; almacenamiento bloqueado y cupo lleno sin romper la página, 1). Apartado 3, pestañas: 2 puntos (`storage` y releer en vez de fiarse de `newValue`). Apartado 4, decisión: 2 puntos (las dos opciones, criterios y elección justificada).

**Comentario.** El error de diseño más común es guardar el carrito en `localStorage` y, en el servidor, aceptar el total que manda el cliente. El carrito es un dato del cliente; el precio que se cobra es del servidor. Ver parte 2, 4.5. Otro error habitual es tratar `localStorage.getItem` como si nunca fallara: en navegadores con el almacenamiento bloqueado lanza una excepción.

---

## Caso 8. Un catálogo rápido con multimedia accesible

**Nivel: 3. Integra rendimiento, imagen, vídeo y movimiento**

**Enunciado.** Un catálogo de 240 productos pinta todas las fotos a la vez y la página se queda bloqueada durante un momento al filtrar. Hay además un banner de promociones que cambia solo cada seis segundos y un vídeo de presentación sin subtítulos. Se pide dejar la interacción fluida, las imágenes con formatos modernos y dimensiones, el movimiento respetuoso, y el vídeo accesible.

**Se pide.**

1. Mide la causa con el observador de tareas largas antes de cambiar nada.
2. Pinta la galería por lotes, cediendo el hilo entre lotes y cancelando el trabajo obsoleto cuando cambia el filtro.
3. Marca las imágenes con `picture`, `srcset`, `sizes`, dimensiones y carga diferida fuera de pantalla.
4. Haz que el banner respete `prefers-reduced-motion` y se pueda pausar.
5. Añade el vídeo con subtítulos, transcripción y respaldo.

**Solución.**

**Paso 1 · Medir.** Antes de optimizar, se registran las tareas largas (más de 50 ms) que bloquean la interacción (parte 2, 7.4). El tipo `longtask` está soportado en Chrome 156.

```js
// medicion.js · cargar primero, antes que el resto
if (typeof PerformanceObserver !== 'undefined') {
  new PerformanceObserver((lista) => {
    for (const entrada of lista.getEntries()) {
      console.log('tarea larga:', Math.round(entrada.duration), 'ms');
    }
  }).observe({ entryTypes: ['longtask'] });
}
```

Al filtrar sin cambiar nada, en un equipo lento o con fotos pesadas el registro muestra una tarea larga por cada repintado de las 240 fotos, y ese es el dato que justifica el paso 2. Aviso de la ejecución: en el portátil de prueba, crear las 240 figuras de una vez tardó unos 3 ms y no apareció ninguna tarea larga. El enunciado describe un dispositivo más lento; el método, medir antes de cambiar, es el que importa, y si tu medición no muestra tareas largas, el lote no es la causa.

**Paso 2 · Pintar por lotes, cediendo el hilo.** `ceder()` devuelve el control al bucle de eventos entre lotes: el navegador pinta y atiende clics (parte 2, 1.1). Cada lote se inserta una vez con un `DocumentFragment`. Un contador de generación permite abandonar un trabajo cuando ya hay un filtro nuevo.

```js
// galeria.js · caso 8
const contenedor = document.querySelector('#galeria');
const filtro = document.querySelector('#filtro');
const TAMANO_LOTE = 24;

/** Cede el hilo para que el navegador pinte y atienda la entrada entre lotes. */
const ceder = () => new Promise((resolver) => setTimeout(resolver, 0));

const catalogo = Array.from({ length: 240 }, (_, i) => ({
  base: `/img/productos/p${String(i + 1).padStart(3, '0')}`,
  nombre: `Producto ${i + 1}`,
  alt: `Fotografía del producto ${i + 1}`,
}));

/** Crea una figura con imagen moderna y respaldo. Solo la primera imagen se pide con prioridad. */
function crearFoto(item, prioritaria) {
  const figura = document.createElement('figure');
  const picture = document.createElement('picture');

  const fuenteAvif = document.createElement('source');
  fuenteAvif.type = 'image/avif';
  fuenteAvif.srcset = `${item.base}-640.avif 640w, ${item.base}-1280.avif 1280w`;
  fuenteAvif.sizes = '(min-width: 800px) 33vw, 100vw';

  const img = document.createElement('img');
  img.src = `${item.base}-1280.jpg`;       // el respaldo lleva el alt
  img.alt = item.alt;                       // describe la función, no el nombre del fichero
  img.width = 1280;                         // dimensiones: reservan espacio y evitan saltos (CLS)
  img.height = 800;
  img.decoding = 'async';
  if (prioritaria) img.fetchPriority = 'high';   // la imagen más visible, con prioridad
  else img.loading = 'lazy';                     // el resto, fuera de la pantalla inicial

  picture.append(fuenteAvif, img);
  const pie = document.createElement('figcaption');
  pie.textContent = item.nombre;
  figura.append(picture, pie);
  return figura;
}

let generacion = 0;   // si cambia el filtro a mitad, el trabajo anterior se abandona

/** Pinta una lista en lotes. Devuelve cuando termina o cuando lo abandona otro filtro. */
async function pintarPorLotes(lista) {
  const miGeneracion = ++generacion;
  contenedor.replaceChildren();
  for (let i = 0; i < lista.length; i += TAMANO_LOTE) {
    if (miGeneracion !== generacion) return;       // hay un filtro nuevo: no seguir
    const lote = document.createDocumentFragment();
    lista.slice(i, i + TAMANO_LOTE).forEach((item, j) => {
      lote.append(crearFoto(item, i + j === 0));
    });
    contenedor.append(lote);                       // una inserción por lote
    await ceder();
  }
}

filtro.addEventListener('input', () => {
  const texto = filtro.value.trim().toLowerCase();
  pintarPorLotes(catalogo.filter((p) => p.nombre.toLowerCase().includes(texto)));
});

pintarPorLotes(catalogo);
```

**Paso 3 · Banner que respeta el movimiento.** Con `prefers-reduced-motion: reduce` no hay rotación automática: el botón avanza a mano. Sin esa preferencia, la rotación se puede pausar, porque el contenido que se mueve más de cinco segundos debe poder detenerse (criterio 2.2.2, parte 2, 5.6). El texto del banner no es una región viva: rotarlo cada seis segundos sería ruido constante para un lector de pantalla.

```js
// banner.js · caso 8
const promo = document.querySelector('#promo');           // <p>, sin role: no es región viva
const boton = document.querySelector('#pausar');
const reducir = window.matchMedia('(prefers-reduced-motion: reduce)');
const mensajes = ['Envío gratis desde 40 €', 'Devoluciones en 30 días', 'Garantía de dos años'];
let indice = 0;
let temporizador = null;

function avanzar() {
  indice = (indice + 1) % mensajes.length;
  promo.textContent = mensajes[indice];
}

function alternarRotacion() {
  if (temporizador === null) {
    temporizador = setInterval(avanzar, 6000);
    boton.textContent = 'Pausar';
  } else {
    clearInterval(temporizador);
    temporizador = null;
    boton.textContent = 'Reanudar';
  }
}

boton.addEventListener('click', () => {
  if (reducir.matches) avanzar();            // movimiento reducido: avance manual
  else alternarRotacion();
});

if (reducir.matches) {
  boton.textContent = 'Siguiente';           // sin rotación automática
} else {
  alternarRotacion();                        // arranca la rotación y el botón pasa a «Pausar»
}
```

Y en CSS (hojas de estilo en cascada), si el banner tiene animación de entrada, la misma preferencia la apaga (parte 2, 5.6):

```css
.promo { transition: opacity 200ms ease-out; }
@media (prefers-reduced-motion: reduce) {
  .promo { transition: none; }
}
```

**Paso 4 · Vídeo con subtítulos, transcripción y respaldo.** Dos fuentes en orden de preferencia; una pista de subtítulos en español con la cabecera `WEBVTT` del fichero; y un contenido interior que lleva a la transcripción si el vídeo no reproduce (parte 2, 5.3).

```html
<video controls preload="metadata" width="640" height="360" poster="/img/presentacion.jpg">
  <source src="/media/presentacion.webm" type="video/webm">
  <source src="/media/presentacion.mp4" type="video/mp4">
  <track kind="captions" src="/media/presentacion.es.vtt" srclang="es" label="Español" default>
  <p>Tu navegador no reproduce este vídeo.
     <a href="/media/presentacion.transcripcion.html">Lee la transcripción</a>.</p>
</video>
```

**Paso 5 · Comprobación.**

1. Medir de nuevo: con el filtro escrito, la consola de tareas largas no debe mostrar bloques de cientos de milisegundos; cada lote aparece como tareas pequeñas.
2. Escribir rápido en el filtro: el resultado final debe ser el del último texto, sin fotos del filtro anterior.
3. Con la preferencia de movimiento reducido activada en el sistema, el banner no rota y el botón dice «Siguiente».
4. Con la caché desactivada y red limitada, la primera imagen es la que llega antes; el resto carga al desplazarte por la página.
5. Vídeo: los subtítulos aparecen al activarlos, y el enlace de transcripción funciona sin reproducir.

**Rúbrica (10 puntos).** Apartado 1, medir: 1 punto (tareas largas y por qué el lote lo arregla). Apartado 2, lotes: 3 puntos (cesión del hilo y cancelación de trabajo obsoleto). Apartado 3, imágenes: 2 puntos (`picture`, `srcset`, dimensiones, `alt` y carga diferida correcta). Apartado 4, banner: 2 puntos (respeta `prefers-reduced-motion` y se puede pausar). Apartado 5, vídeo: 2 puntos (subtítulos y respaldo).

**Comentario.** Lo que no se hace también es parte de la solución. No se pintan 240 fotos a la vez, aunque el código sea más corto. No se pone `role="status"` en un banner que rota: cada cambio se anunciaría. Y la imagen de portada no se marca con `loading="lazy"`: retrasaría justo la imagen que más pesa en la métrica de contenido principal. Para el criterio de movimiento, ver parte 2, 5.6 y 7.4.

---

## Autocorrección

| Caso | Si has fallado | Qué repasar |
| --- | --- | --- |
| 1 | Conversión a céntimos o acumulación | Técnico parte 1, bloques 2.2 (tipos) y 2.10 (arrays) |
| 2 | Estructura, nodos o estado de los botones | Técnico parte 1, bloques 3.3 (creación), 3.4 (`textContent`) y 4.1 (listeners) |
| 3 | Diagnóstico de la delegación | Técnico parte 1, bloques 3.2 (`closest`), 4.2 (fases) y 4.5 (delegación) |
| 4 | Accesibilidad del formulario | Técnico parte 1, bloques 5.3 (Constraint Validation) y 5.4 (mensajes accesibles) |
| 5 | Estados de carga o cancelación | Técnico parte 2, bloques 1.5 (tiempo de espera), 2.2 (estados) y 2.3 (`!ok`) |
| 6 | Origen o preflight | Técnico parte 2, bloques 3.2 (preflight), 3.3 (error literal) y 3.4 (servidor); parte 1, 1.3 (origen) |
| 7 | Validación, persistencia o decisión | Técnico parte 2, bloques 4.1 (dónde guardar), 4.3 (`localStorage` y `storage`) y 4.5 |
| 8 | Lotes, movimiento o multimedia | Técnico parte 2, bloques 1.1 (bucle de eventos), 5.2 (imagen), 5.3 (vídeo), 5.6 (movimiento) y 7.4 (rendimiento) |

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
