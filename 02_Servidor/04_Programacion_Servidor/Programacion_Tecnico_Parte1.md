---
title: "Programación en servidor · Resumen técnico, parte 1"
description: "Resumen técnico (parte 1) de programación en servidor: ciclo de vida y requisitos, orientación a objetos, MVC con Express 5, HTTP a fondo, sesiones y registro, con procedimientos y decisiones."
section: servidor
unit: programacion
unit_n: 4
kind: tecnico
order: 30
revision: 2026-11
estado: borrador
parte: 1
ejecutado: si
entorno: "Node 26.13, Express 5.3.0 y EJS 7.0.2, noviembre de 2026"
tags:
  - nodejs
  - express
  - http
  - mvc
---

# Programación en servidor · Resumen técnico, parte 1

**Ejecutado el 28 de noviembre de 2026** con Node 26.13, Express 5.3.0 y EJS (plantillas incrustadas de JavaScript) 7.0.2. La aplicación de la sección 4 se montó con los once ficheros tal como están escritos, las cuatro pruebas pasaron y las salidas de `curl` son copias de la ejecución, con `...` donde se recortan. Las fechas, los tiempos y las huellas `ETag` cambian en cada ejecución. Los fragmentos sueltos de la sección 3 (por ejemplo, una sola ruta o un `return` fuera de una función) ilustran una idea y no se ejecutan por separado.

Esta es la primera de dos partes. Aquí están el ciclo de vida del software, los requisitos, las pruebas, los entornos, la orientación a objetos, la arquitectura en capas y MVC (modelo, vista y controlador), HTTP (protocolo de transferencia de hipertexto) a fondo, el enrutado, las plantillas, los formularios con validación en servidor, las cookies, las sesiones y los tokens, el middleware y el registro. La parte 2 trae la seguridad, el correo, los ficheros, CORS (intercambio de recursos entre orígenes) y la API (interfaz de programación de aplicaciones) REST (transferencia de estado representacional) completa. El marco conceptual está en [Programación en servidor, conceptos](Programacion_Conceptual.md).

## 1. Mapa del documento

- [2. Fundamentos y modelo mental](#2-fundamentos-y-modelo-mental)
  - 2.1 Ciclo de vida y metodologías
  - 2.2 Requisitos, casos de uso y UML (lenguaje unificado de modelado) mínimo
  - 2.3 Pruebas y calidad
  - 2.4 Entornos de trabajo
  - 2.5 Orientación a objetos con criterio
  - 2.6 Arquitectura web: capas y MVC
  - 2.7 HTTP como contrato
  - 2.8 Identificación, autenticación y autorización
- [3. Sintaxis, tablas y API](#3-sintaxis-tablas-y-api)
  - 3.1 Clases en JavaScript
  - 3.2 Métodos HTTP: seguridad e idempotencia
  - 3.3 Códigos de estado
  - 3.4 Cabeceras y contenido negociado
  - 3.5 Versiones de HTTP: 1.1, 2 y 3
  - 3.6 Enrutado en Express 5
  - 3.7 Plantillas con EJS
  - 3.8 Middleware
  - 3.9 Cookies, sesiones y tokens
  - 3.10 Formularios y validación en servidor
  - 3.11 Registro (logging)
- [4. Procedimientos paso a paso](#4-procedimientos-paso-a-paso): P1 a P5, con la aplicación completa de tareas
- [5. Decisiones técnicas](#5-decisiones-técnicas)
- [6. Errores frecuentes y diagnóstico](#6-errores-frecuentes-y-diagnóstico)
- [7. Perspectiva profesional](#7-perspectiva-profesional)
- [8. Para profundizar](#8-para-profundizar)

Convención de esta parte: los comandos se escriben para una terminal de Linux o macOS. En Windows, la sintaxis de las rutas y de `mkdir -p` cambia, pero los resultados son los mismos.

## 2. Fundamentos y modelo mental

### 2.1 Ciclo de vida y metodologías

Un software pasa por las mismas fases de siempre: entender qué se pide, diseñar, construir, probar, entregar y mantener. Lo que cambia de una metodología a otra es el orden en que se recorren esas fases y cuántas veces se recorren.

En la **cascada** cada fase cierra antes de empezar la siguiente. Funciona cuando los requisitos son estables y equivocarse al final es caro pero conocido, como en contratos cerrados o sistemas regulados. Se rompe cuando el cliente descubre al final lo que quería de verdad.

En el modelo **iterativo** se hacen versiones completas, cada vez más maduras, y cada ciclo revisa el diseño a partir de lo aprendido. En el **incremental** se entrega una parte que funciona y se va añadiendo función tras función; el cliente puede usar algo pronto. El **modelo en V** asocia cada fase de desarrollo con una prueba: los requisitos con la aceptación, el diseño con la integración y el código con las pruebas unitarias.

Sirve cuando la trazabilidad es obligatoria. El **RAD** (desarrollo rápido de aplicaciones) apuesta por prototipos y por reutilizar componentes con equipos pequeños. Va bien con plazos cortos y requisitos borrosos, y se queda corto en sistemas grandes sin diseño previo.

```text
  Cascada:     Requisitos > Diseño > Código > Pruebas > Entrega
  Iterativo:   [Requisitos > Diseño > Código > Pruebas] repetido, cada vez más maduro
  Incremental: [Parte 1 en uso] [Parte 2 en uso] [Parte 3 en uso]
```

Para elegir hay cuatro preguntas: si los requisitos van a cambiar, cuánto cuesta equivocarse al final, si el cliente necesita ver algo pronto y si hay obligación de dejar trazas de qué se probó y cuándo.

**Decisión.** Usa cascada solo si el alcance está cerrado por contrato y el coste de cambiarlo es conocido. Usa iterativo o incremental cuando el cliente aprende sobre el producto mientras lo ve. Si eliges cascada con requisitos que cambian, descubres los errores de diseño cuando ya no son baratos de corregir.

### 2.2 Requisitos, casos de uso y UML mínimo

Un **requisito funcional** dice qué hace el sistema («el usuario puede añadir una tarea»). Un **requisito no funcional** dice con qué calidad lo hace («la lista se muestra en menos de dos segundos con mil tareas» [orientativo]). Los no funcionales son los que más se olvidan y los que más cuestan cuando aparecen tarde.

Una **historia de usuario** tiene forma de frase: «como persona usuaria quiero añadir una tarea para no olvidarla». Un **caso de uso** es más detallado: describe un actor, las condiciones previas, el flujo normal, los flujos alternativos y lo que queda al terminar. La tabla siguiente es un caso de uso real de la aplicación de la sección 4.

| Campo | Contenido |
| --- | --- |
| Caso | Añadir tarea |
| Actor | Persona usuaria del navegador |
| Precondición | La página de tareas está cargada |
| Flujo normal | Escribe un texto de 1 a 120 caracteres y envía el formulario. El sistema guarda la tarea y muestra la lista actualizada |
| Flujo alternativo | El texto está vacío o supera 120 caracteres. El sistema rechaza la petición con un mensaje |
| Postcondición | La tarea aparece en la lista, con su fecha de creación |

El **UML** (lenguaje unificado de modelado) es la notación para dibujar esto. Solo hacen falta tres diagramas. El de **casos de uso** muestra actores y funciones y sirve para fijar el alcance. El de **secuencia** muestra qué mensajes pasan entre las capas y sirve para fijar los contratos entre ellas. El de **clases** muestra el modelo de datos y sirve para discutir responsabilidades. Un diagrama de secuencia de la petición de crear una tarea se lee así:

```text
  Navegador       Controlador        Servicio        Repositorio
      |  POST          |                |                 |
      |--------------->|  crear(texto)  |                 |
      |                |--------------->|  insertar(t)    |
      |                |                |---------------->|
      |                |                |<-- tarea -------|
      |                |<-- tarea ------|                 |
      |<-- 303 --------|                |                 |
      |  Location:/tareas               |                 |
```

**Decisión.** Dibuja casos de uso para fijar el alcance, secuencias para fijar los contratos entre capas y clases solo cuando el modelo de datos tenga reglas que discutir. Si dibujas clases para todo, el diagrama se vuelve un inventario que nadie lee. Si no dibujas la secuencia, la capa de negocio acaba llamando a la capa HTTP sin que nadie lo decida.

### 2.3 Pruebas y calidad

Hay cuatro niveles que conviene distinguir. Las **pruebas unitarias** comprueban una clase o una función sin red, sin disco y sin base de datos. Las **pruebas de integración** juntan dos o más piezas reales, por ejemplo el servicio con el repositorio. Las **pruebas de sistema** ejecutan la aplicación completa y la prueban por HTTP. Las **pruebas de aceptación** las hace el cliente o alguien que representa al cliente, en el lenguaje de los requisitos.

Según lo que mire el que prueba hay dos enfoques. La **caja negra** solo conoce entradas y salidas: se eligen valores por clases de equivalencia (un texto válido, uno vacío, uno demasiado largo) y en los límites. La **caja blanca** mira el código: se diseña para cubrir todas las ramas de un `if`. En la aplicación de tareas, el límite de 120 caracteres se prueba en caja negra con 120 (válido) y 121 (rechazado). La cobertura de ramas se mira en caja blanca, y el `if` vacío de un texto de longitud cero es una rama que hay que cubrir.

Calidad es algo más que probar. La norma **ISO/IEC 25010** (publicada en 2011 y revisada desde entonces [comprobar edición vigente]) describe ocho características del producto: adecuación funcional, eficiencia de desempeño, compatibilidad, usabilidad, fiabilidad, seguridad, mantenibilidad y portabilidad. Sirve de lista para preguntar qué se espera del sistema, no solo que funcione. Las métricas típicas son la cobertura, la complejidad ciclomática (el número de caminos independientes de una función) y los defectos encontrados por fase. Una complejidad alta indica que una función necesita pruebas más numerosas y que probablemente debe dividirse.

Una advertencia que se repite con razón: las pruebas muestran la presencia de errores, no su ausencia. Una cobertura del cien por cien de ramas no garantiza que el código sea correcto, solo que se ha ejecutado.

**Decisión.** Escribe muchas pruebas unitarias para la lógica de reglas, pocas de sistema para los caminos felices y algunas de integración donde las piezas se hablan de verdad. Si solo escribes pruebas de sistema, cada fallo tarda en localizarse. Si solo escribes unitarias sobre piezas aisladas, la aplicación puede pasar todas las pruebas y fallar al juntarse.

### 2.4 Entornos de trabajo

Un software se ejecuta en tres entornos que conviene separar. El de **desarrollo** es el equipo de la persona programadora, con datos ficticios y herramientas de depuración. El de **preproducción** (también llamado de pruebas o *staging*) imita la producción: misma versión de Node, configuración parecida y datos anonimizados. El de **producción** es el que usan las personas reales, con datos reales y cambios hechos por un proceso controlado.

Los fallos típicos de «en mi equipo funcionaba» vienen de diferencias que nadie anotó: versión de Node, variables de entorno, rutas de ficheros que distinguen mayúsculas, zona horaria, permisos del usuario que ejecuta el proceso o el modo `NODE_ENV`. Por eso la configuración va fuera del código (sección 3.9 y parte 2) y por eso la versión del entorno se fija en el documento de referencia del proyecto.

```text
  Código > Pruebas en equipo > Preproducción > Producción
     |            |                  |              |
  datos        datos             datos          datos
  ficticios    ficticios         anonimizados   reales
```

**Decisión.** Usa preproducción siempre que haya datos reales o usuarios que no puedan permitirse un fallo. Si no la tienes, la primera prueba real de un cambio ocurre con clientes delante. Si la preproducción es distinta de la producción en versión o en configuración, pruebas algo que no existirá en el despliegue.

### 2.5 Orientación a objetos con criterio

Una **clase** es una plantilla que reúne datos (estado) y operaciones (comportamiento). Un **objeto** es una instancia concreta de esa plantilla. El punto de la orientación a objetos no es tener clases, sino que cada clase tenga una responsabilidad clara y que los demás la usen solo por su interfaz.

La **encapsulación** consiste en que el estado solo cambie a través de métodos que validan. En JavaScript moderno se usan campos privados con `#`. Una tarea con texto vacío no debería existir, y la clase lo garantiza en su constructor en lugar de confiar en que todos los llamadores lo recuerden.

La **herencia** expresa «es un» (un `Administrador` es un `Usuario`). La **composición** expresa «tiene un» (un `Pedido` tiene un `Pagador`). La herencia parece ahorrar código, pero acopla la subclase a los detalles de la base: un cambio en la clase padre puede romper todas las hijas. La composición permite cambiar una pieza sin tocar las demás.

El **polimorfismo** permite llamar a la misma operación sobre objetos distintos. Si el servicio de tareas solo sabe que el repositorio tiene `insertar` y `todas`, puede recibir uno en memoria o uno en fichero sin cambiar una línea. Eso es polimorfismo por contrato, y en JavaScript basta con que los objetos tengan los mismos métodos (tipado de pato).

Las **excepciones** sirven para señalar que una operación no puede completarse. Una excepción de dominio con nombre propio («`ErrorDeDominio`») comunica algo útil. Capturar un error y no hacer nada (un `catch` vacío) es la forma más común de esconder un fallo hasta que es caro.

**Decisión.** Usa composición por defecto. Usa herencia solo cuando la subclase sea una variante real y el comportamiento de la base no vaya a cambiar. Si heredas para reutilizar código, cada cambio en la base se propaga a todas las subclases, y el síntoma es que una modificación pequeña rompe cinco pruebas que no tenían nada que ver.

### 2.6 Arquitectura web: capas y MVC

Una petición HTTP atraviesa varias capas antes de volver como respuesta. El enrutado la dirige a un controlador, los middleware la preparan, el controlador la traduce a llamadas de negocio, el servicio aplica las reglas, el repositorio habla con los datos, y el resultado vuelve como vista HTML (lenguaje de marcado de hipertexto) o como JSON (notación de objetos de JavaScript).

```text
  Petición HTTP
       |
  [Middleware]        registro, cuerpo, cookies
       |
  [Ruta]              método + URL > controlador
       |
  [Controlador]       traduce HTTP a llamadas de negocio
       |
  [Servicio]          reglas de negocio, sin HTTP
       |
  [Repositorio]       datos, sin reglas de negocio
       |
  [Vista o JSON]      la respuesta
```

El patrón **MVC** (modelo, vista, controlador) separa esas responsabilidades. El **modelo** guarda los datos y las reglas. La **vista** decide cómo se presenta. El **controlador** recibe la petición y decide qué modelo usar y qué vista devolver. En un servidor, la vista suele ser una plantilla HTML o una respuesta JSON, y el controlador no debe contener ni SQL (lenguaje de consulta estructurado) ni cálculos de negocio.

La ventaja práctica es que cada capa se puede cambiar sin tocar las demás. Si la base de datos pasa de memoria a PostgreSQL (unidad 05), el repositorio cambia y el servicio no. Si la API pasa de JSON a HTML, cambia la vista y el modelo sigue igual. Y el servicio se puede probar sin levantar un servidor, que es lo que hacen las pruebas de la sección 4.

**Decisión.** Separa en capas cuando la aplicación tenga reglas de negocio que van a sobrevivir a un cambio de tecnología o de interfaz. En un prototipo de dos pantallas, una sola función por ruta es razonable. Si mezclas SQL, HTTP y reglas en el mismo fichero, cada cambio pequeño exige leer todo el fichero y el riesgo de romper algo sube con el tamaño del proyecto.

### 2.7 HTTP como contrato

HTTP es un protocolo de petición y respuesta. El cliente envía un método, una URL (localizador uniforme de recursos), cabeceras y, a veces, un cuerpo. El servidor responde con un código de estado, cabeceras y un cuerpo. Cada petición es independiente: el servidor no recuerda la anterior salvo que se le haya dado una pista en la propia petición (una cookie, un token). Esa propiedad se llama falta de estado y es el origen de casi todo lo que sigue en esta parte.

Tratar HTTP como contrato significa que cada respuesta tiene un significado que el cliente puede interpretar sin adivinar. Un `404` significa que el recurso no existe. Un `400` significa que la petición está mal formada. Un `500` significa que el servidor falló por algo que el cliente no puede arreglar. Si el servidor devuelve siempre `200` con un mensaje de error dentro, el cliente tiene que leer el cuerpo para saber qué pasó, y las herramientas intermedias (cachés, monitores) lo tratan como un éxito.

**Decisión.** Usa el código de estado que describe lo que pasó, no el que evita una discusión. Si devuelves `200` para todo, los monitores no detectan los fallos y los clientes no pueden reaccionar. El coste de equivocarse es una cadena de errores silenciosos que aparece en producción y no en pruebas.

### 2.8 Identificación, autenticación y autorización

Son tres preguntas distintas, y mezclarlas es uno de los errores más caros de la seguridad web.

La **identificación** responde a «¿quién dices ser?». Escribir un nombre de usuario la hace, pero no prueba nada. La **autenticación** responde a «¿cómo demuestras que eres quien dices?»: una contraseña, un código de un solo uso, un certificado. La **autorización** responde a «¿qué puedes hacer?» una vez que se sabe quién eres.

Un ejemplo de biblioteca lo aclara. Dices que eres la socia 42 (identificación). Enseñas el carné con tu foto y el bibliotecario lo comprueba (autenticación). Puedes sacar libros pero no entrar al almacén (autorización). Si el bibliotecario te deja entrar al almacén porque «pareces socio», falló la autorización aunque la autenticación fuera correcta.

Con HTTP, el código `401` debería significar «no estás autenticado» y `403` «estás autenticado pero no puedes hacer esto». El nombre de `401` es histórico y engaña, y se explica en la sección 3.3. La autorización siempre se decide en el servidor: ocultar un botón en la interfaz es una comodidad, no una medida de control.

**Decisión.** Comprueba la autorización en el servidor, en cada petición que cambia algo. Si la compruebas solo en la interfaz, cualquier persona con una herramienta como `curl` salta la restricción. El síntoma de un fallo así es que una petición que el formulario no permite llega igual y modifica datos.

## 3. Sintaxis, tablas y API

### 3.1 Clases en JavaScript

Sintaxis básica de clases, campos privados, getters y herencia. Las clases de JavaScript son azúcar sobre el prototipo, pero el comportamiento que se observa es el de clases tradicionales.

```js
// Modelo de tarea: el estado es privado y solo se cambia desde la propia clase.
export class Tarea {
  #id;        // campo privado: solo la clase lo lee o escribe
  #texto;
  #creada;

  constructor(id, texto) {
    this.#id = id;
    this.#texto = texto;
    this.#creada = new Date();   // la fecha la fija el modelo, no quien llama
  }

  get id() { return this.#id; }          // getter de solo lectura
  get texto() { return this.#texto; }

  // JSON.stringify llama a toJSON: así controlamos qué se expone
  toJSON() {
    return { id: this.#id, texto: this.#texto, creada: this.#creada.toISOString() };
  }
}

// Herencia: solo cuando la subclase es una variante real.
class TareaUrgente extends Tarea {
  constructor(id, texto) {
    super(id, texto);            // obligatorio antes de usar this
  }
}

// Comprobación de tipo en tiempo de ejecución
const t = new TareaUrgente(1, 'Entregar');
console.log(t instanceof Tarea);  // true
```

Salida esperada al ejecutar la última línea: `true`.

**Decisión.** Usa campos privados `#` cuando una clase tenga reglas sobre su estado, y getters para exponerlo en solo lectura. Si dejas los campos públicos, cualquier código puede poner `texto` a una cadena vacía y saltarse la validación. El coste aparece más tarde, cuando un valor inválido llega a la base y hay que buscar quién lo escribió.

### 3.2 Métodos HTTP: seguridad e idempotencia

Dos propiedades definen cada método según la especificación. Un método es **seguro** si no pretende cambiar el estado del servidor. Un método es **idempotente** si repetir la misma petición produce el mismo estado final que hacerla una vez. Son propiedades de la semántica, no de lo que haga el código: un `GET` que borra datos es un error de diseño que el navegador, un rastreador o una caché pueden disparar sin avisar.

| Método | Seguro | Idempotente | Uso habitual | Nota |
| --- | --- | --- | --- | --- |
| GET | sí | sí | leer un recurso | nunca debe cambiar estado |
| HEAD | sí | sí | leer solo cabeceras | igual que GET sin cuerpo |
| OPTIONS | sí | sí | preguntar qué métodos admite | lo usa CORS (parte 2) |
| POST | no | no | crear o ejecutar una acción | repetirlo puede crear duplicados |
| PUT | no | sí | reemplazar un recurso completo | enviar lo mismo dos veces deja el mismo estado |
| PATCH | no | depende | cambiar parte de un recurso | idempotente solo si el diseño lo garantiza |
| DELETE | no | sí | borrar un recurso | la segunda vez suele responder `404`, pero el estado final es el mismo |

**Decisión.** Usa `GET` para leer, `POST` para crear o disparar una acción, `PUT` cuando el cliente envía el recurso completo y `DELETE` para borrar. Si usas `GET` para cambiar datos, un enlace en un correo o un rastreador borra información. Si usas `POST` para algo que debe ser idempotente, un reintento de la red crea dos registros.

### 3.3 Códigos de estado

Los códigos son de tres dígitos y su primera cifra indica la familia: `2xx` éxito, `3xx` redirección, `4xx` error del cliente, `5xx` error del servidor. Las cifras que más se usan son estas.

| Código | Nombre | Cuándo usarlo | Cabecera asociada |
| --- | --- | --- | --- |
| 200 | OK | la lectura o la acción ha salido bien | ninguna |
| 201 | Created | se ha creado un recurso | `Location` con su URL |
| 204 | No Content | la acción ha salido bien y no hay cuerpo | ninguna |
| 301 y 308 | Moved Permanently y Permanent Redirect | la URL cambió para siempre | `Location` |
| 302 | Found | redirección temporal (es el valor por defecto de `res.redirect`) | `Location` |
| 303 | See Other | tras un `POST`, redirigir a una página de lectura | `Location` |
| 304 | Not Modified | la caché sigue siendo válida | `ETag` o `Last-Modified` |
| 400 | Bad Request | la petición está mal formada o no pasa la validación | ninguna |
| 401 | Unauthorized | falta autenticación o es inválida (el nombre es histórico) | `WWW-Authenticate` |
| 403 | Forbidden | estás autenticado y no tienes permiso | ninguna |
| 404 | Not Found | el recurso no existe | ninguna |
| 405 | Method Not Allowed | la URL existe pero no admite ese método | `Allow` (obligatoria) |
| 409 | Conflict | el estado actual impide la operación (duplicado, versión antigua) | ninguna |
| 415 | Unsupported Media Type | el tipo del cuerpo no se acepta | ninguna |
| 422 | Unprocessable Content | sintaxis correcta pero contenido semánticamente inválido | ninguna |
| 429 | Too Many Requests | límite de peticiones superado | `Retry-After` |
| 500 | Internal Server Error | fallo del servidor no previsto | ninguna |
| 503 | Service Unavailable | no disponible ahora, con mantenimiento o sobrecarga | `Retry-After` |

Un detalle que confunde en la práctica: Express responde `404` a un método no registrado en una URL concreta, no `405`. Para devolver `405` con su cabecera `Allow` hay que escribir ese caso a mano. Tampoco hay un código estándar para «usuario bloqueado», así que se usa `403` con un cuerpo que lo explique, o `423` (Locked) en servicios que lo implementan [comprobar uso].

**Decisión.** Usa `400` cuando la petición no se puede interpretar y `422` cuando se interpreta pero no cumple una regla (si tu equipo distingue ambas). Usa `401` cuando falta identidad y `403` cuando sobra falta de permiso. Si devuelves `500` para una entrada inválida, el monitor avisa de un fallo del servidor que no lo es, y el cliente no sabe que debe corregir la entrada.

### 3.4 Cabeceras y contenido negociado

Una petición HTTP/1.1 es texto con una línea inicial, cabeceras y una línea vacía antes del cuerpo. Así es lo que viaja por la red (sin cifrar, sobre HTTP y no sobre HTTPS):

```text
POST /tareas HTTP/1.1
Host: localhost:3000
Content-Type: application/x-www-form-urlencoded
Content-Length: 17
Cookie: ultima_visita=2026-11-28T10:00:00.000Z
Accept: text/html

texto=Estudiar+HTTP
```

Y una respuesta con el estado de la sección 3.3:

```text
HTTP/1.1 303 See Other
Location: /tareas
Content-Length: 0
```

Las cabeceras que más se usan en esta parte son estas.

| Cabecera | Sentido | Para qué |
| --- | --- | --- |
| `Content-Type` | ambos | tipo del cuerpo (`text/html`, `application/json`) |
| `Content-Length` | ambos | tamaño del cuerpo en bytes |
| `Accept` | petición | tipos que el cliente entiende |
| `Accept-Language` | petición | idioma preferido |
| `Location` | respuesta | URL nueva tras un `201` o una redirección |
| `Cache-Control` | respuesta | cuánto tiempo y dónde se puede guardar la respuesta |
| `ETag` | respuesta | huella de la versión del recurso, para validar la caché |
| `Vary` | respuesta | qué cabeceras de la petición cambian la respuesta |
| `Set-Cookie` | respuesta | pide al navegador que guarde una cookie |
| `Cookie` | petición | devuelve al servidor las cookies guardadas |
| `Allow` | respuesta | métodos admitidos (obligatoria con `405`) |
| `Retry-After` | respuesta | cuándo reintentar (con `429` o `503`) |
| `X-Powered-By` | respuesta | identifica la tecnología; conviene quitarla (sección 3.8) |

**Contenido negociado.** El cliente dice en `Accept` qué formatos entiende, y el servidor elige la representación. El mismo recurso puede devolverse como HTML o como JSON. Express lo hace con `res.format`, que elige según la cabecera `Accept`. Si ningún formato encaja, responde `406 Not Acceptable`.

```js
// El mismo recurso, en dos representaciones, según la cabecera Accept
app.get('/tareas', async (req, res) => {
  const tareas = await servicio.listar();
  res.format({
    html: () => res.render('lista', { tareas }),   // Accept: text/html
    json: () => res.json(tareas),                  // Accept: application/json
  });
});
```

**Decisión.** Negocia el contenido cuando un mismo recurso lo consumen navegadores y programas. Si solo lo consume una aplicación, usa JSON y no negocies. Si negocias sin necesidad, cada cambio de formato duplica pruebas y la caché de intermediarios necesita `Vary: Accept` para no mezclar respuestas.

### 3.5 Versiones de HTTP: 1.1, 2 y 3

La semántica de los métodos y los códigos es la misma en todas las versiones. Lo que cambia es cómo viaja la información. La especificación de semántica es la RFC (petición de comentarios) 9110 (2022), y cada versión tiene la suya: RFC 9112 para HTTP/1.1, RFC 9113 para HTTP/2 y RFC 9114 para HTTP/3, todas de 2022.

| Versión | Transporte | Peticiones simultáneas | Cabeceras | Qué cambia para ti |
| --- | --- | --- | --- | --- |
| 1.1 | TCP (protocolo de control de transmisión), texto | una respuesta por vez en cada conexión (se abren varias) | texto, repetidas en cada petición | es lo que habla `node:http` por defecto |
| 2 | TCP, binario, un solo flujo multiplexado | varias sobre una misma conexión | comprimidas (HPACK, compresión de cabeceras de HTTP/2) | los navegadores lo exigen con TLS (seguridad de la capa de transporte) en la práctica |
| 3 | QUIC sobre UDP (protocolo de datagramas de usuario), con TLS 1.3 integrado | varias, y un fallo en una no bloquea las demás | comprimidas (QPACK, compresión de cabeceras de HTTP/3) | útil en redes móviles y con cambios de red |

Express 5 se apoya en `node:http`, que habla HTTP/1.1. Node tiene también `node:http2`, pero Express no lo expone de forma directa [comprobar en la versión fijada]. En la práctica, HTTP/2 y HTTP/3 se activan en el proxy inverso (nginx, unidad 07) y la aplicación sigue hablando HTTP/1.1 con él.

**Decisión.** Deja que el proxy inverso negocie HTTP/2 y HTTP/3 con el cliente, y deja la aplicación en HTTP/1.1 por dentro. Si intentas activar HTTP/2 dentro de Express, pasas tiempo con un detalle de transporte que no cambia tu código. El coste de no saber esto es depurar un problema de red en la aplicación cuando el fallo está en el proxy.

### 3.6 Enrutado en Express 5

Una ruta asocia un método y un patrón de URL con una función. Los parámetros se marcan con `:nombre`, y los datos de la consulta (`?pagina=2`) llegan en `req.query`.

```js
import express from 'express';

const app = express();

// Parámetro de ruta: llega como texto en req.params
app.get('/tareas/:id', (req, res) => {
  const id = Number(req.params.id);        // siempre convertir y validar
  res.json({ id });
});

// Varias rutas sobre la misma URL, sin repetir el patrón
app.route('/perfil')
  .get((req, res) => res.send('ver perfil'))
  .post((req, res) => res.send('actualizar perfil'));

// Comodín con nombre: en Express 5 es obligatorio ponerle nombre
app.get('/archivos/*ruta', (req, res) => {
  res.send(req.params.ruta);               // lo que viene detrás de /archivos/
});
```

Diferencias importantes respecto a Express 4, que tiene mucho código antiguo en circulación. Express 5 usa `path-to-regexp` en su versión 8: el comodín `*` sin nombre ya no vale, los parámetros opcionales se escriben con llaves `{}` en lugar de `?`, y `req.query` usa por defecto el analizador «simple» de la biblioteca `querystring` (no el «extended» de Express 4). Además, `req.body` ya no es `{}` por defecto: vale `undefined` si no se ha puesto un middleware que lea el cuerpo (sección 6).

Las rutas se evalúan en orden de registro. La primera que encaja y no llama a `next()` responde. Por eso la ruta de error 404 va al final.

**Decisión.** Usa rutas con parámetros para identificar recursos y `req.query` para filtrar o paginar. Si la URL cambia el significado de la acción (`/borrar?id=3` con `GET`), el enrutado deja de ser un contrato. El coste aparece en el primer rastreador que visita la URL.

### 3.7 Plantillas con EJS

Una plantilla mezcla HTML con código que se ejecuta en el servidor. EJS es la plantilla más sencilla de Express. Su regla de oro es que lo que se imprime con `<%= %>` se escapa (los caracteres como `<` se convierten en entidades), y lo que se imprime con `<%- %>` se inserta tal cual.

```ejs
<%# Comentario de plantilla: no sale en el HTML %>
<h1>Tareas</h1>

<%# Escapado: seguro para texto del usuario %>
<p>Última visita: <%= ultimaVisita %></p>

<%# Sin escapar: solo para HTML que el propio servidor ha construido %>
<%- include('parcial/cabecera') %>

<ul>
  <% for (const t of tareas) { %>
    <li><%= t.texto %></li>
  <% } %>
</ul>
```

Configuración y uso desde Express:

```js
app.set('view engine', 'ejs');                  // extensión por defecto: .ejs
app.set('views', ruta_de_las_vistas);           // carpeta con las plantillas
app.get('/tareas', (req, res) => {
  res.render('lista', { tareas: [] });          // renderiza views/lista.ejs
});
```

**Decisión.** Usa `<%= %>` siempre que el dato venga de fuera del servidor (base de datos, cookies, formularios). Usa `<%- %>` solo para fragmentos que tú generas o que has escapado antes. Si usas `<%-` con texto del usuario, lo que escribió una persona se ejecuta en el navegador de otra: es un XSS (secuencias de comandos entre sitios) almacenado, que se desarrolla en la parte 2.

### 3.8 Middleware

Un middleware es una función con la firma `(req, res, next)`. Recibe la petición, puede modificarla, puede responder y puede pasar el control al siguiente con `next()`. Express encadena middleware en el orden en que se registran. Hay tres formas.

```js
// 1. Middleware global: se ejecuta en todas las peticiones
app.use((req, res, next) => {
  console.log(req.method, req.originalUrl);
  next();                       // sin next(), la petición se queda colgada
});

// 2. Middleware de ruta: solo en una ruta o grupo
app.get('/admin', comprobarSesion, (req, res) => res.send('panel'));

// 3. Middleware de error: cuatro parámetros, obligatorio para Express
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);     // si ya hay respuesta, delegar
  res.status(err.estado ?? 500).send('Error');
});

// Ocultar la cabecera X-Powered-By, que revela la tecnología
app.disable('x-powered-by');

// Lectura del cuerpo: sin esto, req.body es undefined en Express 5
app.use(express.urlencoded({ extended: false }));  // formularios
app.use(express.json());                           // JSON
```

Para terminar una cadena con error se llama a `next(err)`. Para saltar al siguiente manejador de la misma ruta, `next('route')`. Express 5 también reenvía al middleware de error las promesas rechazadas de los manejadores `async`, así que un `await` que falla no deja la petición colgada.

**Decisión.** Usa middleware global para lo que afecta a todo (registro, cuerpo, cabeceras) y de ruta para lo que afecta a un grupo (autorización de una zona). Si pones el middleware de cuerpo después de las rutas, esas rutas reciben `req.body` vacío. El síntoma es un formulario que parece vacío aunque el navegador lo envíe bien.

### 3.9 Cookies, sesiones y tokens

Una cookie es un par nombre-valor que el servidor pide guardar al navegador con `Set-Cookie`, y que el navegador devuelve en cada petición con `Cookie`. Es el mecanismo base para recordar algo entre peticiones.

```js
// Escribir una cookie con atributos de seguridad
res.cookie('ultima_visita', new Date().toISOString(), {
  httpOnly: true,     // el JavaScript de la página no puede leerla
  secure: true,       // solo se envía por HTTPS (en local, quitar o usar localhost con cuidado)
  sameSite: 'lax',    // no viaja en peticiones iniciadas desde otros sitios
  maxAge: 30 * 24 * 60 * 60 * 1000,  // duración en milisegundos
  path: '/',
});

// Borrarla: el navegador la elimina al recibir la respuesta
res.clearCookie('ultima_visita', { path: '/' });

// Leer las cookies de la petición (sin la biblioteca cookie-parser)
function leerCookie(req, nombre) {
  const cabecera = req.get('cookie') ?? '';
  for (const par of cabecera.split(';')) {
    const [clave, ...resto] = par.trim().split('=');
    if (clave === nombre) return decodeURIComponent(resto.join('='));
  }
  return undefined;
}
```

Una **sesión** guarda el estado de una persona usuaria en el servidor. Al navegador solo se le da un identificador opaco, aleatorio y largo, en una cookie. Es el patrón que se usa para no guardar datos sensibles en el navegador. Un **token** (por ejemplo un JWT, token web JSON) contiene la información firmada dentro de sí mismo. Un JWT tiene tres partes en base64url separadas por puntos: cabecera, cuerpo y firma. El cuerpo viaja legible: está firmado, no cifrado. Cualquiera puede leer lo que contiene; solo el servidor puede fabricar una firma válida.

| Mecanismo | Dónde vive el estado | Se puede revocar al instante | Lo que pesa en la petición |
| --- | --- | --- | --- |
| Sesión con id opaco | servidor (memoria, base de datos, almacén) | sí, borrando la sesión | un identificador corto |
| Token firmado (JWT) | el propio token | no, salvo con lista de revocación | el token completo en cada petición |

**Decisión.** Usa sesión con identificador opaco cuando necesites cerrar sesiones al momento, cambiar permisos en caliente o guardar algo más que la identidad. Usa token firmado cuando varios servicios independientes deban verificar la identidad sin consultar al mismo almacén. Si eliges token para una aplicación con un solo servidor, pierdes la revocación y ganas complejidad. Si eliges sesión para una API pública con muchos servicios, el almacén de sesiones se vuelve el cuello de botella.

### 3.10 Formularios y validación en servidor

Un formulario HTML puede validar con atributos (`required`, `maxlength`, `type="email"`). Esa validación es una comodidad para la persona usuaria, porque avisa antes de enviar. No protege nada: cualquiera puede enviar una petición sin pasar por el formulario. La validación que cuenta es la del servidor, y debe repetir las reglas.

```js
// Valida un texto de formulario: devuelve el valor limpio o un error explicado
export function leerTexto(valor, { minimo = 1, maximo = 120 } = {}) {
  if (typeof valor !== 'string') {
    return { ok: false, error: 'Falta el texto' };     // tipo inesperado (un array, un objeto)
  }
  const limpio = valor.trim();                         // quitar espacios de los extremos
  if (limpio.length < minimo) {
    return { ok: false, error: 'El texto es obligatorio' };
  }
  if (limpio.length > maximo) {
    return { ok: false, error: `Máximo ${maximo} caracteres` };
  }
  return { ok: true, valor: limpio };
}

// Uso en un controlador
const resultado = leerTexto(req.body?.texto);
if (!resultado.ok) return res.status(400).json({ error: resultado.error });
```

Tres reglas. Primera: comprobar el tipo antes que el contenido, porque el cuerpo puede llegar con un array donde se esperaba texto. Segunda: normalizar (quitar espacios) antes de validar la longitud. Tercera: la longitud se mide en caracteres de texto, no en bytes, y conviene decidir si se cuenta por caracteres visibles o por unidades de código (esto último es lo que hace `.length`). Para formularios complejos existen bibliotecas de esquemas (sección 5), pero la regla de fondo es la misma.

**Decisión.** Valida siempre en servidor, aunque el formulario también valide en el navegador. Si confías en la validación del navegador, cualquier petición manual llega a la base de datos. Usa una función escrita a mano cuando el formulario tenga pocos campos y reglas simples. Si el formulario crece y las reglas se repiten en varias rutas, pasa a una biblioteca de esquemas.

### 3.11 Registro (logging)

Un registro (log) es una línea por evento que permite saber qué pasó después. Un registro útil tiene una marca temporal, un nivel (`error`, `warn`, `info`, `debug`), el evento y los datos mínimos para reproducirlo. Una línea en formato JSON se puede buscar y filtrar con herramientas, y una línea de texto libre no.

```js
// Registro de cada petición: método, ruta, estado y tiempo
export function registro(req, res, next) {
  const inicio = process.hrtime.bigint();           // reloj de alta resolución
  res.on('finish', () => {                          // se ejecuta cuando la respuesta sale
    const ms = Number(process.hrtime.bigint() - inicio) / 1e6;
    console.log(JSON.stringify({
      nivel: res.statusCode >= 500 ? 'error' : 'info',
      metodo: req.method,
      ruta: req.path,                               // sin query string: puede llevar datos personales
      estado: res.statusCode,
      ms: Math.round(ms),
    }));
  });
  next();
}
```

Salida esperada tras hacer una petición `GET /tareas`: `{"nivel":"info","metodo":"GET","ruta":"/tareas","estado":200,"ms":3}`.

Qué no se registra: contraseñas, tokens, cookies completas, cuerpos de formularios enteros. El registro es una base de datos sin control de acceso, y lo que se escribe en él sale después.

**Decisión.** Usa `console` con JSON para empezar y una biblioteca de registro (por ejemplo pino [comprobar versión y API]) cuando necesites niveles, rotación o envío a un sistema central. Si registras sin nivel, no puedes filtrar los errores reales entre el ruido. Si registras cuerpos completos, tienes datos personales en un lugar que nadie ha revisado, con las obligaciones del RGPD (sección 7).

## 4. Procedimientos paso a paso

Todo lo de esta sección forma una sola aplicación: la de tareas, con capas y MVC, en Node y Express 5, sin base de datos (la memoria sustituye a la base de datos, que llega en la unidad 05). Se ejecutó entera el 28 de noviembre de 2026 y las salidas de los pasos son las reales.

### P1. Preparar el proyecto

1. Crea la carpeta del proyecto y entra en ella.

```bash
mkdir tareas-servidor && cd tareas-servidor
```

2. Inicializa el paquete de Node y activa los módulos ES (`import` y `export`).

```bash
npm init -y
npm pkg set type=module
```

Salida esperada: `Wrote to .../tareas-servidor/package.json`.

3. Instala Express 5 y EJS.

```bash
npm install express@5 ejs
```

4. Comprueba las versiones. Anótalas: son las que se usaron para las salidas de esta parte.

```bash
node --version
npm ls express ejs
```

Salida de la ejecución (las versiones que instaló npm el 28 de noviembre de 2026):

```text
v26.13.0
tareas-servidor@1.0.0 /ruta/al/proyecto/tareas-servidor
+-- ejs@7.0.2
`-- express@5.3.0
```

### P2. Crear la estructura de carpetas

1. Crea las carpetas por capa. La expansión de llaves funciona en `bash` y `zsh`.

```bash
mkdir -p src/{rutas,controladores,servicios,repositorios,modelos,middleware,vistas} test
```

2. Comprueba el árbol. Si no tienes `tree`, usa `find`.

```bash
find . -path ./node_modules -prune -o -type d -print | sort
```

Salida esperada:

```text
.
./src
./src/controladores
./src/middleware
./src/modelos
./src/repositorios
./src/rutas
./src/servicios
./src/vistas
./test
```

### P3. Escribir los ficheros de la aplicación

Cada fichero va en la ruta que indica su encabezado. El orden de lectura va de dentro hacia fuera: modelo, repositorio, servicio, controlador, rutas, aplicación y arranque.

**Fichero `src/modelos/tarea.js`**

```js
// Modelo: una tarea con estado privado. No sabe nada de HTTP ni de la base de datos.
export class Tarea {
  #id;
  #texto;
  #creada;

  constructor(id, texto) {
    this.#id = id;
    this.#texto = texto;
    this.#creada = new Date();
  }

  get id() { return this.#id; }
  get texto() { return this.#texto; }

  // res.json y JSON.stringify llaman a este método: controlamos la forma de salida
  toJSON() {
    return { id: this.#id, texto: this.#texto, creada: this.#creada.toISOString() };
  }
}
```

**Fichero `src/repositorios/tareas.js`**

```js
import { Tarea } from '../modelos/tarea.js';

// Repositorio en memoria: los datos se pierden al reiniciar el proceso.
// Las funciones son async aunque no esperen nada: así el servicio no cambia
// cuando el repositorio pase a una base de datos real (unidad 05).
export function crearRepositorioMemoria() {
  const tareas = new Map();
  let siguienteId = 1;

  return {
    async todas() {
      return [...tareas.values()];
    },
    async insertar(texto) {
      const tarea = new Tarea(siguienteId++, texto);
      tareas.set(tarea.id, tarea);
      return tarea;
    },
    async borrar(id) {
      return tareas.delete(id);        // true si existía, false si no
    },
  };
}
```

**Fichero `src/servicios/tareas.js`**

```js
const LONGITUD_MAXIMA = 120;

// Error con significado de negocio. Lleva el estado HTTP sugerido,
// pero no sabe cómo se envía: eso lo decide el middleware de error.
export class ErrorDeDominio extends Error {
  constructor(mensaje, estado = 400) {
    super(mensaje);
    this.name = 'ErrorDeDominio';
    this.estado = estado;
  }
}

// Servicio: aplica las reglas de negocio. No importa nada de Express.
export function crearServicioTareas(repositorio) {
  return {
    listar: () => repositorio.todas(),

    async crear(texto) {
      const limpio = typeof texto === 'string' ? texto.trim() : '';
      if (limpio === '') {
        throw new ErrorDeDominio('El texto es obligatorio');
      }
      if (limpio.length > LONGITUD_MAXIMA) {
        throw new ErrorDeDominio(`El texto no puede superar ${LONGITUD_MAXIMA} caracteres`);
      }
      return repositorio.insertar(limpio);
    },

    async borrar(id) {
      return repositorio.borrar(id);
    },
  };
}
```

**Fichero `src/controladores/tareas.js`**

```js
// Lee una cookie de la cabecera Cookie (versión de la sección 3.9)
function leerCookie(req, nombre) {
  const cabecera = req.get('cookie') ?? '';
  for (const par of cabecera.split(';')) {
    const [clave, ...resto] = par.trim().split('=');
    if (clave === nombre) return decodeURIComponent(resto.join('='));
  }
  return undefined;
}

// Controlador: traduce HTTP a llamadas al servicio y vuelve a HTTP.
// Los manejadores son async: si el servicio lanza un error, Express 5 lo reenvía
// al middleware de error sin que haga falta try/catch.
export function crearControladorTareas(servicio) {
  return {
    // GET /tareas: página HTML con la lista y la fecha de la visita anterior
    async listaHtml(req, res) {
      const tareas = await servicio.listar();
      const ultimaVisita = leerCookie(req, 'ultima_visita');
      res.cookie('ultima_visita', new Date().toISOString(), {
        httpOnly: true,                    // no legible desde JavaScript de la página
        sameSite: 'lax',                   // no viaja desde otros sitios
        maxAge: 30 * 24 * 60 * 60 * 1000,  // treinta días
      });
      res.render('lista', { tareas, ultimaVisita });
    },

    // POST /tareas desde el formulario: crea y redirige con 303 (patrón PRG:
    // Post/Redirect/Get). Así recargar la página no vuelve a enviar el formulario.
    async crearHtml(req, res) {
      await servicio.crear(req.body?.texto);
      res.redirect(303, '/tareas');
    },

    // GET /api/tareas: lista en JSON
    async listaApi(req, res) {
      res.json(await servicio.listar());
    },

    // POST /api/tareas: 201 con cabecera Location hacia el recurso creado
    async crearApi(req, res) {
      const tarea = await servicio.crear(req.body?.texto);
      res.status(201).location(`/api/tareas/${tarea.id}`).json(tarea);
    },

    // DELETE /api/tareas/:id: 204 si se borra, 404 si no existía
    async borrarApi(req, res) {
      const borrada = await servicio.borrar(Number(req.params.id));
      if (!borrada) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
      }
      res.status(204).end();
    },
  };
}
```

**Fichero `src/rutas/tareas.js`**

```js
import express from 'express';
import { crearControladorTareas } from '../controladores/tareas.js';

// Las rutas solo asocian método y URL con un controlador.
// No contienen lógica: si una ruta hace algo más que llamar, algo está mal.
export function crearRutasTareas(servicio) {
  const router = express.Router();
  const ctrl = crearControladorTareas(servicio);

  router.get('/tareas', ctrl.listaHtml);
  router.post('/tareas', ctrl.crearHtml);
  router.get('/api/tareas', ctrl.listaApi);
  router.post('/api/tareas', ctrl.crearApi);
  router.delete('/api/tareas/:id', ctrl.borrarApi);

  return router;
}
```

**Fichero `src/middleware/registro.js`**

```js
// Registra método, ruta, estado y tiempo de cada petición (sección 3.11)
export function registro(req, res, next) {
  const inicio = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - inicio) / 1e6;
    console.log(JSON.stringify({
      nivel: res.statusCode >= 500 ? 'error' : 'info',
      metodo: req.method,
      ruta: req.path,
      estado: res.statusCode,
      ms: Math.round(ms),
    }));
  });
  next();
}
```

**Fichero `src/middleware/errores.js`**

```js
// Middleware de error: cuatro parámetros, obligatorio para que Express lo trate como tal.
export function manejadorErrores(err, req, res, next) {
  if (res.headersSent) return next(err);           // ya hay respuesta: delegar en Express

  // ErrorDeDominio trae estado; los errores de body-parser traen status; el resto, 500
  const estado = err.estado ?? err.status ?? 500;
  const esErrorDelCliente = estado >= 400 && estado < 500;

  if (estado >= 500) {
    console.error(err);                            // la traza va al registro, no al cliente
  }

  // Solo se muestra el mensaje si es un error del cliente. Un error de servidor
  // puede llevar rutas internas o datos sensibles en su mensaje.
  const mensaje = esErrorDelCliente ? err.message : 'Error interno';

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(estado).json({ error: mensaje });
  }
  res.status(estado).type('text/plain; charset=utf-8').send(mensaje);
}
```

**Fichero `src/vistas/lista.ejs`**

```ejs
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Tareas</title>
</head>
<body>
  <h1>Tareas</h1>

  <% if (ultimaVisita) { %>
    <p>Última visita: <%= ultimaVisita %></p>
  <% } %>

  <ul>
    <% for (const t of tareas) { %>
      <li><%= t.texto %></li>
    <% } %>
  </ul>

  <%# maxlength y required son ayudas para la persona usuaria; el servidor valida de nuevo %>
  <form method="post" action="/tareas">
    <label for="texto">Nueva tarea</label>
    <input id="texto" name="texto" maxlength="120" required>
    <button>Añadir</button>
  </form>
</body>
</html>
```

**Fichero `src/app.js`**

```js
import express from 'express';
import { fileURLToPath } from 'node:url';
import { registro } from './middleware/registro.js';
import { crearRutasTareas } from './rutas/tareas.js';
import { manejadorErrores } from './middleware/errores.js';

// Construye la aplicación sin arrancarla. Así las pruebas pueden crearla
// con un repositorio distinto y levantarla en un puerto libre.
export function crearApp({ servicioTareas }) {
  const app = express();

  app.disable('x-powered-by');
  app.set('view engine', 'ejs');
  app.set('views', fileURLToPath(new URL('./vistas', import.meta.url)));

  app.use(registro);                                    // 1. registro de todo
  app.use(express.urlencoded({ extended: false }));     // 2. formularios
  app.use(express.json());                              // 3. JSON

  app.use(crearRutasTareas(servicioTareas));            // 4. rutas

  // 5. Fallback 404: se registra después de las rutas, antes del manejador de errores
  app.use((req, res) => {
    res.status(404).type('text/plain; charset=utf-8').send('No encontrado');
  });

  app.use(manejadorErrores);                            // 6. errores, siempre el último
  return app;
}
```

**Fichero `src/server.js`**

```js
import { crearApp } from './app.js';
import { crearRepositorioMemoria } from './repositorios/tareas.js';
import { crearServicioTareas } from './servicios/tareas.js';

// Configuración por entorno: el puerto viene del entorno, con valor por defecto
const puerto = Number(process.env.PORT ?? 3000);

// Composición: aquí se eligen las implementaciones concretas
const repositorio = crearRepositorioMemoria();
const app = crearApp({ servicioTareas: crearServicioTareas(repositorio) });

app.listen(puerto, () => {
  console.log(`Escuchando en http://localhost:${puerto}`);
});
```

**Fichero `test/tareas.test.js`**

```js
import { describe, it, before, after } from 'node:test';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { crearApp } from '../src/app.js';
import { crearRepositorioMemoria } from '../src/repositorios/tareas.js';
import { crearServicioTareas } from '../src/servicios/tareas.js';

describe('API de tareas', () => {
  let servidor;
  let base;

  before(async () => {
    // Puerto 0: el sistema elige uno libre, así no hay choques con EADDRINUSE
    const app = crearApp({ servicioTareas: crearServicioTareas(crearRepositorioMemoria()) });
    servidor = app.listen(0);
    await once(servidor, 'listening');
    base = `http://localhost:${servidor.address().port}`;
  });

  after(() => new Promise((resolve) => servidor.close(resolve)));

  const crear = (texto) => fetch(`${base}/api/tareas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texto }),
  });

  it('rechaza un texto vacío con 400 y un mensaje', async () => {
    const r = await crear('   ');
    assert.equal(r.status, 400);
    assert.deepEqual(await r.json(), { error: 'El texto es obligatorio' });
  });

  it('acepta 120 caracteres y rechaza 121 (valor límite)', async () => {
    assert.equal((await crear('a'.repeat(120))).status, 201);
    assert.equal((await crear('a'.repeat(121))).status, 400);
  });

  it('crea con 201 y devuelve Location', async () => {
    const r = await crear('Estudiar HTTP');
    assert.equal(r.status, 201);
    const tarea = await r.json();
    assert.equal(r.headers.get('location'), `/api/tareas/${tarea.id}`);
  });

  it('borra con 204 la primera vez y con 404 la segunda', async () => {
    // Cada prueba crea sus propios datos: no depende del orden de las demás
    const tarea = await (await crear('Borrar esto')).json();
    const borrar = () => fetch(`${base}/api/tareas/${tarea.id}`, { method: 'DELETE' });
    assert.equal((await borrar()).status, 204);
    assert.equal((await borrar()).status, 404);
  });
});
```

Comprobación de la escritura: deben existir once ficheros. Cuenta con `find src test -type f | wc -l`. Salida esperada: `11`. Son el modelo, el repositorio, el servicio, el controlador, las rutas, los dos middleware, la vista, la aplicación, el arranque y la prueba.

### P4. Arrancar y comprobar con curl

1. Arranca el servidor. Con `--watch` (disponible en Node) se reinicia al guardar.

```bash
node --watch src/server.js
```

Salida esperada:

```text
Escuchando en http://localhost:3000
```

2. En otra terminal, pide la lista vacía. La opción `-i` muestra las cabeceras.

```bash
curl -i http://localhost:3000/api/tareas
```

Salida esperada:

```text
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 2
ETag: W/"2-..."

[]
```

Observa que no aparece `X-Powered-By`: lo quitó `app.disable('x-powered-by')`.

3. Crea una tarea por JSON y mira el código y la cabecera `Location`.

```bash
curl -i -X POST -H 'Content-Type: application/json' \
  -d '{"texto":"Estudiar HTTP"}' http://localhost:3000/api/tareas
```

Salida esperada:

```text
HTTP/1.1 201 Created
Location: /api/tareas/1
Content-Type: application/json; charset=utf-8

{"id":1,"texto":"Estudiar HTTP","creada":"2026-11-28T10:00:00.000Z"}
```

4. Envía un texto vacío. El estado es `400` y el mensaje sale de `ErrorDeDominio`.

```bash
curl -i -X POST -H 'Content-Type: application/json' \
  -d '{"texto":"   "}' http://localhost:3000/api/tareas
```

Salida esperada:

```text
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":"El texto es obligatorio"}
```

5. Envía un formulario, como lo haría el navegador. La respuesta es `303` y no hay cuerpo.

```bash
curl -i -X POST -d 'texto=Desde+el+formulario' http://localhost:3000/tareas
```

Salida esperada:

```text
HTTP/1.1 303 See Other
Location: /tareas
```

6. Pide la página HTML con una cookie guardada. El `-c` guarda las cookies que llegan y el `-b` las envía. Sin ellos, `curl` no mantiene la cookie entre peticiones.

```bash
curl -i -c jar.txt -b jar.txt http://localhost:3000/tareas
curl -i -c jar.txt -b jar.txt http://localhost:3000/tareas
```

En la primera respuesta aparece `Set-Cookie: ultima_visita=2026-11-28T11%3A01%3A42.562Z; Max-Age=2592000; Path=/; Expires=...; HttpOnly; SameSite=Lax`: Express codifica los dos puntos del valor y añade `Expires` además de `Max-Age`. En la segunda, la página muestra la fecha de la visita anterior, porque `curl` envió la cookie.

7. Comprueba un recurso que no existe y un método que no está en la ruta.

```bash
curl -i http://localhost:3000/no-existe
curl -i -X PUT http://localhost:3000/api/tareas/1
```

Salida esperada: `404 Not Found` con el cuerpo `No encontrado` en el primer caso, y `404 Not Found` con `No encontrado` en el segundo, porque Express no responde `405` por defecto (sección 3.3).

8. Borra la tarea dos veces: la primera responde `204` y la segunda `404`.

```bash
curl -i -X DELETE http://localhost:3000/api/tareas/1
curl -i -X DELETE http://localhost:3000/api/tareas/1
```

### P5. Ejecutar las pruebas

1. Ejecuta el fichero de pruebas con el ejecutor integrado de Node. No hace falta instalar nada más.

```bash
node --test test/tareas.test.js
```

2. Salida en Node 26.13. El ejecutor usa el formato «spec» (con marcas ✔), también cuando la salida no va a una terminal; el formato TAP solo aparece si lo pides con `--test-reporter=tap`. Entre las líneas de las pruebas salen las del registro de la aplicación, porque `registro` escribe en la consola:

```text
▶ API de tareas
  ✔ rechaza un texto vacío con 400 y un mensaje (52.4827ms)
  ✔ acepta 120 caracteres y rechaza 121 (valor límite) (4.8041ms)
  ✔ crea con 201 y devuelve Location (1.6044ms)
  ✔ borra con 204 la primera vez y con 404 la segunda (2.8931ms)
✔ API de tareas (66.9932ms)
ℹ tests 4
ℹ pass 4
ℹ fail 0
```

3. Si una prueba falla, el ejecutor muestra la diferencia entre lo esperado y lo recibido. Para comprobarlo, cambia `400` por `422` en la prueba del texto vacío y vuelve a ejecutar. Debe aparecer `fail 1` y un bloque con `actual: 400` y `expected: 422`: el primero es lo que devolvió el servidor y el segundo, lo que la prueba esperaba tras el cambio. Después deshaz el cambio.

### P6. Seguir una petición en el registro

1. Con el servidor en marcha, haz la petición del paso P4.3 y mira la última línea de la terminal del servidor.

Salida esperada:

```text
{"nivel":"info","metodo":"POST","ruta":"/api/tareas","estado":201,"ms":4}
```

2. Repite con una URL que devuelva `500` (por ejemplo, añade temporalmente `throw new Error('prueba')` al inicio de `listaApi`). La línea de registro sale con `"nivel":"error"`, y el cliente recibe `{"error":"Error interno"}` sin la traza. Deshaz el cambio al terminar.

## 5. Decisiones técnicas

Cuatro decisiones que aparecen en cualquier proyecto de este tipo. Cada una tiene su coste de equivocarse.

**Decisión técnica 1. Metodología para un encargo con requisitos que cambian.**

- **Problema.** Un cliente pide una aplicación de gestión de tareas para su equipo. No sabe aún si necesita asignar tareas, etiquetarlas o integrarlas con el correo.
- **Opciones.** Cascada, con una especificación cerrada al principio. Iterativo, con entregas de la aplicación completa cada dos semanas. Incremental, con una primera entrega solo de crear y listar, y después funciones.
- **Criterio.** Si el cliente va a decidir funciones después de usar la primera versión, elige incremental con entregas que puedan usarse. Si el alcance está cerrado por contrato y las funciones son conocidas, cascada basta.
- **Coste de equivocarse.** Cascada con requisitos cambiantes descubre el fallo en la entrega, cuando el cambio cuesta el doble o más. Incremental sin disciplina de pruebas produce funciones que no encajan entre sí.

**Decisión técnica 2. Sesión en servidor frente a token firmado.**

- **Problema.** La aplicación de tareas tendrá usuarios con sus propias listas. Hay que decidir cómo se recuerda quién ha entrado.
- **Opciones.** Sesión con identificador opaco guardada en el servidor (memoria, luego base de datos). Token firmado (JWT) que el cliente guarda y envía.
- **Criterio.** Si la aplicación es una sola, con un servidor, y necesitas cerrar sesiones al momento, elige sesión. Si varios servicios independientes deben verificar la identidad sin consultar al mismo lugar, elige token, y acepta que revocarlo es más difícil.
- **Coste de equivocarse.** Un token sin revocación sigue valiendo después de un cambio de contraseña o de un despido, hasta que caduque. Una sesión en memoria se pierde al reiniciar el proceso y deja a todos fuera.

**Decisión técnica 3. HTML renderizado en servidor frente a JSON con interfaz en el navegador.**

- **Problema.** La lista de tareas se puede pintar en el servidor con una plantilla o en el navegador con JavaScript leyendo JSON.
- **Opciones.** Plantillas EJS en el servidor, con formularios que envían y redirigen. Una API JSON con una interfaz en JavaScript que la consume.
- **Criterio.** Si la aplicación es sobre todo de lectura y formularios simples, plantillas: menos piezas, la página funciona sin JavaScript y la validación vive en el servidor. Si hay interacciones frecuentes (arrastrar, actualizar sin recargar), JSON con una interfaz en el navegador.
- **Coste de equivocarse.** Con plantillas en un producto muy interactivo, cada acción recarga la página y el usuario lo nota. Con JSON en un producto simple, se duplican las reglas entre servidor y navegador y se trabaja el doble.

**Decisión técnica 4. Validación a mano frente a biblioteca de esquemas.**

- **Problema.** Las reglas de los formularios (longitud, tipo, formato) se repiten en rutas y se pueden desincronizar.
- **Opciones.** Funciones escritas a mano, como `leerTexto` de la sección 3.10. Una biblioteca de esquemas (por ejemplo zod o express-validator [comprobar nombres y versiones vigentes]) que declara las reglas una vez.
- **Criterio.** Con dos o tres campos y reglas simples, a mano basta y no añade dependencias. A partir de cinco o seis formularios con reglas compartidas, o cuando las reglas dependen unas de otras, la biblioteca se paga sola.
- **Coste de equivocarse.** La validación a mano que crece sin orden acaba con dos rutas que aceptan valores distintos para el mismo campo, y ese desajuste es una vulnerabilidad en la parte 2. Una biblioteca mal usada, con reglas que no se aplican en todas las rutas, da una falsa sensación de seguridad.

## 6. Errores frecuentes y diagnóstico

Cada error se da con síntoma, causa, comprobación y arreglo. Los mensajes son los que muestra Node o Express.

**Error 1. El formulario parece vacío aunque el navegador lo envía.**

- **Síntoma.** `POST /tareas` devuelve `400` con «El texto es obligatorio», aunque el texto esté escrito.
- **Causa.** Falta `app.use(express.urlencoded(...))`. En Express 5, `req.body` vale `undefined` sin middleware de cuerpo. El código usa `req.body?.texto`, así que no falla con un `TypeError`: pasa `undefined` al servicio, y el servicio responde con el mensaje de texto vacío. El error queda oculto por el `?.`.
- **Comprobación.** Añade temporalmente `console.log(req.body)` al inicio de `crearHtml`. Si sale `undefined`, falta el middleware.
- **Arreglo.** Registra el middleware de cuerpo antes que las rutas (en `app.js`, paso 2). Quita el `console.log`.

**Error 2. Todas las rutas responden `404`.**

- **Síntoma.** `curl -i http://localhost:3000/tareas` devuelve `404 No encontrado`, aunque la ruta esté escrita.
- **Causa.** El `app.use` del 404 está antes que `crearRutasTareas(...)`. Express ejecuta los middleware en orden, y el fallback responde antes de que la petición llegue a la ruta.
- **Comprobación.** Revisa el orden de `app.use` en `app.js`: el fallback 404 debe ir después de las rutas.
- **Arreglo.** Mueve el bloque del 404 debajo de las rutas y antes de `manejadorErrores`.

**Error 3. El servidor no arranca.**

- **Síntoma.** `Error: listen EADDRINUSE: address already in use :::3000`.
- **Causa.** Otro proceso ocupa el puerto 3000, a menudo otra instancia de `node --watch` que sigue viva.
- **Comprobación.** En Linux, `ss -ltnp | grep 3000` muestra el proceso que escucha. En macOS, `lsof -i :3000`.
- **Arreglo.** Para ese proceso, o arranca con otro puerto: `PORT=3001 node --watch src/server.js`.

**Error 4. La cookie aparece en la respuesta, pero la siguiente petición no la envía.**

- **Síntoma.** `Set-Cookie` aparece en la primera respuesta de `curl`. En la segunda, la página no muestra la visita anterior.
- **Causa.** `curl` no guarda cookies por defecto. Sin `-c` y `-b`, cada petición es nueva para él. En un navegador, el mismo síntoma aparece si la cookie tiene `Secure` y la página se sirve por HTTP, o si el `path` no coincide.
- **Comprobación.** Mira la cabecera `Set-Cookie` completa (atributos `Path`, `Secure`, `SameSite`). En el navegador, mira la pestaña de cookies de las herramientas de desarrollo.
- **Arreglo.** En `curl`, usa `-c jar.txt -b jar.txt`. En el navegador, ajusta `path` y `secure` al protocolo real.

**Error 5. Se ven trazas de error en producción, o las vistas se recargan en cada petición.**

- **Síntoma.** Un error muestra la pila de llamadas al cliente, o la plantilla se vuelve a compilar en cada petición y la aplicación va lenta.
- **Causa.** `NODE_ENV` no está en `production`. Express usa esa variable para decidir si cachea las vistas y si muestra la traza en su manejador por defecto.
- **Comprobación.** `node -e "console.log(process.env.NODE_ENV)"` con el mismo entorno del proceso. Si sale vacío o `development`, la configuración no llega.
- **Arreglo.** Define `NODE_ENV=production` en el entorno de arranque, no en el código. Usa también el manejador de errores propio de la sección 3.8, que no muestra la traza.

**Error 6. Un `401` donde debería haber un `403`, o al revés.**

- **Síntoma.** Un usuario conectado recibe `401` al intentar borrar algo de otro, y el equipo busca un fallo de inicio de sesión que no existe.
- **Causa.** El código devuelve `401` para todo fallo de permisos, porque el nombre del código lo sugiere. `401` significa que falta identidad o es inválida; `403` que la identidad es válida y no alcanza.
- **Comprobación.** Revisa el middleware de autorización: si comprueba quién eres y no qué puedes hacer, el código correcto es `403` cuando la identidad ya está verificada.
- **Arreglo.** Separa las dos comprobaciones en dos middleware y responde `401` o `403` según cuál falle.

**Error 7. Una petición se queda colgada sin responder.**

- **Síntoma.** La petición no termina nunca. En el registro no aparece la línea de `finish`.
- **Causa.** Un middleware no llama a `next()` ni responde. Pasa también con un `async` que falla en una versión de Express anterior a la 5 y sin `try/catch`, porque la promesa rechazada nunca llega a un manejador de error. En Express 5 eso ya está resuelto para los manejadores de ruta, pero no para un callback que se pase a `setTimeout` o a un evento.
- **Comprobación.** Pon un `console.log` a la entrada y a la salida de cada middleware. El último que sale sin `next()` ni respuesta es el culpable.
- **Arreglo.** Llama a `next()` o responde en cada rama. Para callbacks fuera de Express, captura el error y llama a `next(err)`.

## 7. Perspectiva profesional

**Coste.** Una aplicación en memoria cuesta poco al principio y mucho después, cuando hay que migrar los datos. Separar el repositorio del servicio cuesta un par de horas al inicio y evita reescribir las rutas cuando llega la base de datos. Las dependencias también cuestan: cada una es un punto de mantenimiento, de seguridad y de licencia. Un proyecto con cuatro dependencias es más fácil de mantener que uno con cuarenta.

**Riesgo y mantenimiento.** Node tiene versiones LTS (soporte a largo plazo) con fecha de fin de soporte. Un proyecto que se queda en una versión retirada deja de recibir correcciones de seguridad. La versión de referencia del proyecto (Node 26 LTS, Express 5) debe revisarse con cada cambio de LTS. Las versiones anteriores a Express 5 tienen un comportamiento distinto en el enrutado y en `req.body`, y el código copiado de internet suele ser de Express 4.

**Seguridad.** Todo lo de esta parte tiene un ángulo de seguridad: el mensaje de error que filtra la traza, el registro que guarda la contraseña, la cookie sin `HttpOnly`, la autorización que solo está en la interfaz. La parte 2 los desarrolla uno a uno con ataques concretos. Aquí basta con recordar que cada respuesta, cada cookie y cada línea de registro es una superficie que alguien puede leer.

**Cumplimiento.** El registro guarda rutas, direcciones IP (protocolo de Internet) y, a veces, datos personales. El RGPD obliga a minimizar los datos, a justificar su uso y a no conservarlos más de lo necesario, así que el registro también es un tratamiento de datos. Las cookies técnicas, como la de sesión, suelen estar exentas de pedir consentimiento en la normativa española (LSSI-CE, Ley de Servicios de la Sociedad de la Información y de Comercio Electrónico) cuando son estrictamente necesarias [comprobar con el asesoramiento jurídico vigente]. Una cookie de preferencias o de analítica no entra en esa exención.

**Mantenibilidad.** Una aplicación que separa rutas, controlador, servicio y repositorio se puede leer por partes: quien mantiene el servicio no necesita saber de Express. Una aplicación con todo en un fichero se lee entera cada vez, y los cambios pequeños rompen cosas lejanas.

**Operación.** Un servidor en producción se reinicia, se actualiza y se mide. Por eso la configuración va en variables de entorno, el puerto no está fijado en el código, el registro sale en JSON y el proceso no depende de la terminal en la que se lanzó. Esas decisiones se heredan a la unidad 07, donde el proceso se gestiona con un servicio del sistema y un proxy inverso delante.

## 8. Para profundizar

1. IETF (grupo de ingeniería de Internet), RFC 9110, *HTTP Semantics* (2022): la especificación de métodos, códigos y cabeceras que usa esta parte. https://www.rfc-editor.org/rfc/rfc9110
2. IETF, RFC 9112, *HTTP/1.1* (2022): el formato de mensaje de la sección 3.4. https://www.rfc-editor.org/rfc/rfc9112
3. IETF, RFC 9114, *HTTP/3* (2022): el transporte sobre QUIC de la sección 3.5. https://www.rfc-editor.org/rfc/rfc9114
4. Express, *Guía de migración a Express 5* (2024 [comprobar año]): las diferencias de enrutado, `req.body` y manejo de promesas. https://expressjs.com/en/guide/migrating-5.html
5. OpenJS Foundation, *Node.js test runner* (documentación de Node 26 [comprobar]): el ejecutor que se usa en P5. https://nodejs.org/api/test.html
6. OpenJS Foundation, *Módulo http de Node.js* (documentación de Node 26 [comprobar]): para entender qué hace Express por debajo. https://nodejs.org/api/http.html

[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
