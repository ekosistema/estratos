---
title: "Programación en servidor · Autoevaluación"
description: "Cincuenta preguntas de cuatro opciones sobre ciclo de vida, orientación a objetos, HTTP, MVC, sesiones, seguridad, ficheros y API, con claves explicadas para comprobar lo aprendido."
section: servidor
unit: programacion
unit_n: 4
kind: autoevaluacion
order: 60
revision: 2026-11
estado: borrador
tags:
  - servidor
  - http
  - seguridad
  - autoevaluacion
---

# Programación en servidor · Autoevaluación

Responde sin mirar el técnico. Cada pregunta tiene una sola respuesta correcta. Al final están las claves, con la razón de la correcta y el error de razonamiento que lleva a cada distractor. Anota tus respuestas antes de leerlas.

## Ciclo de vida y requisitos

**1.** Un equipo entrega una primera versión con el registro de usuarios. En cada entrega siguiente añade una funcionalidad completa que ya funciona. ¿Qué metodología describe mejor ese reparto?
- a) Cascada, porque cada fase termina antes de empezar la siguiente.
- b) Incremental, porque cada entrega es funcional y se suma a la anterior.
- c) En V, porque cada fase de desarrollo tiene una prueba asociada.
- d) RAD, porque el objetivo principal es construir prototipos rápidos.

**2.** Un requisito dice: «la búsqueda de productos responde en menos de dos segundos en el 95 por ciento de las peticiones con 500 usuarios simultáneos». ¿Qué tipo de requisito es?
- a) Funcional, porque describe una búsqueda que el sistema debe realizar.
- b) De negocio, porque el objetivo lo fija la dirección comercial.
- c) De interfaz, porque afecta a lo que ve el usuario en pantalla.
- d) No funcional, porque fija un atributo de calidad medible: el rendimiento.

**3.** ¿Qué comprueba una prueba de integración?
- a) Que dos o más módulos funcionan juntos, por ejemplo que el servicio de pedidos guarda bien en la base de datos.
- b) Que una función aislada devuelve el resultado esperado, sustituyendo sus dependencias.
- c) Que la aplicación completa cumple el flujo de compra desde el navegador.
- d) Que el código cumple las normas de estilo sin llegar a ejecutarse.

**4.** Se escribe una prueba de caja blanca para esta función:

```js
function descuento(total) {
  if (total > 100) {
    return total * 0.9;
  }
  return total;
}
```

¿Qué conjunto de casos cubre las dos ramas del código?
- a) `descuento(150)`, que cubre la rama con descuento y deja sin cubrir la otra.
- b) `descuento(150)` y `descuento(200)`, que son dos casos del mismo camino.
- c) `descuento(150)` y `descuento(50)`, uno por cada rama.
- d) `descuento(50)` y `descuento(60)`, que cubren solo la rama sin descuento.

**5.** En UML (lenguaje unificado de modelado) mínimo, ¿qué representa un caso de uso?
- a) Una interacción entre un actor y el sistema que logra un objetivo concreto.
- b) La estructura de clases, con sus atributos y relaciones.
- c) El orden de los mensajes entre objetos a lo largo del tiempo.
- d) La distribución física de nodos y componentes en la infraestructura.

**6.** ¿Cuál es el propósito del entorno de preproducción?
- a) Que cada desarrollador pruebe sus cambios en su propio ordenador.
- b) Que los usuarios reales utilicen la versión más reciente mientras se corrigen errores.
- c) Guardar copias de seguridad de la base de datos de producción.
- d) Reproducir producción con la misma configuración para validar un despliegue antes de liberarlo.

## Orientación a objetos

**7.** ¿Qué es la encapsulación?
- a) Heredar atributos y métodos de una clase padre.
- b) Ocultar el estado interno de un objeto y exponer solo operaciones que protegen sus reglas.
- c) Ejecutar implementaciones distintas de un mismo método según el tipo del objeto.
- d) Capturar los errores de una operación para que no detengan el programa.

**8.** Se ejecuta el siguiente código, con el saldo inicial en 50:

```js
class Cuenta {
  #saldo = 50;

  ingresar(cantidad) {
    if (cantidad <= 0) throw new Error('Cantidad no válida');
    this.#saldo += cantidad;
  }

  get saldo() {
    return this.#saldo;
  }
}

const cuenta = new Cuenta();
cuenta.ingresar(-5);
```

¿Qué ocurre?
- a) El saldo pasa a 45, porque el ingreso negativo resta.
- b) El saldo sigue en 50 y el programa continúa sin avisar de nada.
- c) Se lanza un Error con el mensaje «Cantidad no válida» y el saldo no cambia.
- d) Se produce un error de sintaxis al cargar el fichero, antes de ejecutar nada.

**9.** Una clase `Coche` necesita un motor. ¿Qué relación de diseño es la más adecuada?
- a) Composición: `Coche` guarda una referencia a un objeto `Motor` y delega en él.
- b) Herencia: `Coche` extiende a `Motor`, porque un coche es un motor con ruedas.
- c) Polimorfismo: `Coche` redefine los métodos de `Motor` para cambiar su comportamiento.
- d) Copia: el código del motor se duplica dentro de cada clase `Coche`.

**10.** Una lista de medios de pago contiene objetos `Tarjeta` y `Bizum`. El código llama a `cobrar()` sobre cada uno sin preguntar de qué tipo es. ¿Qué principio se aplica?
- a) Encapsulación, porque cada objeto oculta sus datos internos.
- b) Sobrecarga, porque el mismo nombre de método acepta parámetros distintos.
- c) Composición, porque el cobro se delega en un objeto auxiliar.
- d) Polimorfismo, porque cada tipo responde a la misma llamada con su propia implementación.

**11.** Una función de búsqueda de pedidos recibe un identificador que no existe. ¿Qué diseño es más claro?
- a) Devolver `undefined` y dejar que el llamador lo ignore si quiere.
- b) Devolver un objeto vacío con estado de éxito, para no interrumpir el flujo.
- c) Registrar el error en el log y seguir como si el pedido hubiera existido.
- d) Lanzar una excepción descriptiva y dejar que la capa superior decida el mensaje.

**12.** Una función recibe un objeto que cumple la interfaz `enviar(mensaje)`, sea correo, SMS o notificación en la aplicación. ¿Qué ventaja tiene depender de la interfaz y no de la clase concreta?
- a) Obliga a que todas las clases hereden de una misma clase base.
- b) Permite cambiar el canal de envío sin modificar la función que lo usa.
- c) Hace que el envío sea más rápido porque evita la llamada a método.
- d) Elimina la necesidad de probar cada canal de envío por separado.

## HTTP

**13.** ¿Qué método HTTP (protocolo de transferencia de hipertexto) es seguro e idempotente para leer un recurso?
- a) GET, porque lee el recurso sin modificarlo.
- b) POST, porque envía los datos al servidor para leerlos.
- c) PUT, porque al ser idempotente también es seguro.
- d) PATCH, porque solo modifica los campos que se indican.

**14.** Un cliente crea un pedido con POST y el servidor lo guarda correctamente. ¿Qué código de estado es el más preciso en la respuesta?
- a) 200 OK, porque la petición ha tenido éxito.
- b) 404 Not Found, porque el recurso nuevo no existía antes.
- c) 500 Internal Server Error, porque el servidor ha tenido que escribir datos.
- d) 201 Created, porque se ha creado un recurso nuevo.

**15.** Un cliente envía esta petición y recibe esta respuesta:

```text
GET /productos/42 HTTP/1.1
Host: tienda.example
Accept: application/json

HTTP/1.1 404 Not Found
Content-Type: application/json
```

¿Qué debe concluir el cliente?
- a) Que el servidor ha fallado internamente y que conviene reintentar más tarde.
- b) Que la petición ha tenido éxito, porque el cuerpo está en formato JSON (notación de objetos de JavaScript).
- c) Que el servidor no encuentra el producto 42, y que el recurso no existe en ese momento.
- d) Que debe cambiar el método a DELETE para retirar el producto de la tienda.

**16.** ¿Qué atributo de una cookie impide que el código JavaScript del navegador la lea?
- a) `Secure`, que obliga a enviarla solo por HTTPS (HTTP sobre TLS).
- b) `HttpOnly`, que la oculta a `document.cookie`.
- c) `SameSite`, que limita el envío a peticiones del mismo sitio.
- d) `Max-Age`, que fija cuánto dura la cookie.

**17.** ¿Qué cambia en HTTP/3 respecto a HTTP/2 en el transporte?
- a) Usa QUIC sobre UDP (protocolo de datagramas de usuario), lo que evita el bloqueo de cabecera de línea de TCP (protocolo de control de transmisión).
- b) Introduce la cabecera `Host`, que no existía en versiones anteriores.
- c) Elimina los códigos de estado 4xx, que ya no se usan en ninguna versión.
- d) Introduce la compresión de cabeceras con HPACK (compresión de cabeceras de HTTP/2), que HTTP/2 no tenía.

**18.** Una petición incluye la cabecera `Accept: application/json`. ¿Qué significa?
- a) Que el cuerpo de la petición está en formato JSON.
- b) Que el navegador envía el origen de la página que hace la petición.
- c) Que el cliente indica los formatos de respuesta que puede procesar.
- d) Que la conexión va cifrada con un algoritmo de clave pública.

## MVC y enrutado

**19.** ¿Dónde deben vivir las reglas de negocio, como que un pedido no puede tener cantidad cero?
- a) En la plantilla, para que el usuario vea el error antes de enviar el formulario.
- b) En el modelo o en una capa de servicio, a la que el controlador llama.
- c) En el controlador, porque es lo primero que se ejecuta en cada petición.
- d) En el fichero de rutas, que decide qué debe ocurrir con cada petición.

**20.** Con esta ruta:

```js
app.get('/usuarios/:id', (req, res) => {
  res.json({ id: req.params.id });
});
```

una petición a `/usuarios/7` recibe la respuesta `{"id":"7"}`. ¿Qué tipo tiene `req.params.id` dentro del manejador?
- a) Number, con el valor 7, porque Express convierte los parámetros numéricos.
- b) Undefined, porque el valor está en `req.query` y no en `req.params`.
- c) String, con el valor `'7'`, porque los parámetros de ruta llegan como texto.
- d) Object, porque Express agrupa todos los parámetros en un objeto anidado.

**21.** Se declaran en este orden `app.get('/usuarios/:id', ...)` y después `app.get('/usuarios/nuevo', ...)`. ¿Qué ocurre al pedir `/usuarios/nuevo`?
- a) Express da error al arrancar porque las rutas se solapan.
- b) Express responde siempre 404, porque no encuentra una coincidencia exacta.
- c) Se ejecuta la primera ruta que coincide, `:id`, y la de `nuevo` nunca se alcanza.
- d) Express ejecuta las dos rutas y envía dos respuestas, una después de otra.

**22.** Un middleware no envía respuesta. ¿Qué debe hacer para que la petición continúe?
- a) Llamar a `next()` para pasar el control al siguiente middleware o ruta.
- b) Cerrar el socket de la conexión con el cliente.
- c) Llamar a `res.redirect()` a la misma ruta para reiniciar el flujo.
- d) Reiniciar el proceso de Node para liberar la petición.

**23.** ¿Qué problema aparece cuando el controlador contiene las reglas de negocio?
- a) La vista no puede mostrar el resultado porque el controlador lo oculta.
- b) Las reglas no se pueden reutilizar desde otra entrada, como una API (interfaz de programación de aplicaciones) o una tarea, y acaban duplicadas.
- c) El navegador tarda más en cargar la página porque el HTML (lenguaje de marcado de hipertexto) es más largo.
- d) Express deja de aceptar rutas con parámetros dinámicos.

**24.** ¿Qué protege el escape automático de las plantillas?
- a) La base de datos frente a consultas SQL (lenguaje de consulta estructurado) construidas con texto del usuario.
- b) La sesión frente a peticiones enviadas desde otro sitio.
- c) El servidor frente a un número excesivo de intentos de acceso.
- d) El navegador frente a HTML o scripts inyectados en datos que controla el usuario.

## Sesiones y estado

**25.** En una aplicación con sesiones por cookie, ¿dónde vive el estado de la sesión?
- a) En un almacén del servidor, y la cookie solo guarda un identificador.
- b) Dentro de la propia cookie, en claro, con todos los datos del usuario.
- c) En una variable global de Node, que se comparte entre todas las instancias.
- d) Solo en `localStorage` del navegador, que el servidor lee en cada petición.

**26.** ¿Qué medida evita la fijación de sesión?
- a) Usar identificadores más largos, para que no puedan adivinarse.
- b) Guardar el identificador de sesión en `localStorage` para que no se pierda.
- c) Generar un identificador nuevo al iniciar sesión, descartando el anterior.
- d) Dar a la cookie una duración de un año para evitar cierres inesperados.

**27.** En la petición `DELETE /pedidos/88`, el servidor ya sabe por la sesión que el usuario es Ana. ¿Qué fase comprueba que Ana puede borrar ese pedido?
- a) La identificación, que comprueba quién dice ser el usuario.
- b) La autenticación, que vuelve a pedir la contraseña en cada petición.
- c) El cifrado de la conexión, que impide leer la petición en tránsito.
- d) La autorización, que comprueba si Ana tiene permiso sobre ese pedido concreto.

**28.** Un carrito de compra debe conservarse tras reiniciar el proceso de Node. ¿Dónde debe guardarse?
- a) En un array en la memoria del proceso, que es rápido de leer.
- b) En una base de datos o un almacén persistente, asociado al usuario.
- c) En el HTML de la página, que el servidor vuelve a enviar.
- d) En la caché de la red de distribución, que conserva la copia más reciente.

**29.** Un balanceador reparte las peticiones entre dos instancias de la aplicación. ¿Qué debe ser cierto para que el carrito funcione siempre?
- a) El carrito debe estar en un almacén compartido o en el cliente, no en la memoria de una instancia.
- b) Cada instancia debe tener su propia variable de módulo con el carrito de todos los usuarios.
- c) Hay que desactivar las cookies para que cada petición sea independiente.
- d) Cada instancia necesita más memoria RAM (memoria de acceso aleatorio) para guardar más carritos.

**30.** Con dos instancias de la aplicación detrás de un balanceador, se ejecuta este código:

```js
let contador = 0;
app.get('/visitas', (req, res) => {
  contador++;
  res.send(`Visitas: ${contador}`);
});
```

Si se hacen cinco peticiones a `/visitas`, ¿qué puede ocurrir?
- a) Siempre se verá «Visitas: 5», porque el contador es único para toda la aplicación.
- b) Siempre se verá «Visitas: 1», porque cada petición reinicia el contador.
- c) Las cifras dependen de a qué instancia llegue cada petición, y no tienen por qué llegar a 5.
- d) Express impide usar `send` con texto construido, y el servidor no arranca.

## Seguridad

**31.** ¿Por qué no basta con guardar la contraseña como SHA (algoritmo de resumen seguro)-256 sin más?
- a) Porque SHA-256 es un cifrado reversible y la contraseña se puede recuperar.
- b) Porque es tan rápido que un atacante puede probar millones de candidatos por segundo; conviene un algoritmo lento y con sal.
- c) Porque SHA-256 produce colisiones frecuentes con contraseñas cortas.
- d) Porque 256 bits no alcanzan para representar una contraseña de más de diez caracteres.

**32.** ¿Qué es la sal de una contraseña?
- a) Una clave secreta compartida por todos los usuarios para cifrar los hashes.
- b) Un segundo hash que se aplica encima del primero para alargar la comprobación.
- c) La contraseña escrita dos veces en el formulario de registro.
- d) Un valor aleatorio, único por usuario y guardado junto al hash, que impide reutilizar tablas precalculadas.

**33.** Esta ruta muestra el término buscado:

```js
app.get('/buscar', (req, res) => {
  res.send(`<p>Resultados para: ${req.query.q}</p>`);
});
```

Un atacante envía un enlace con `q` igual a `<script>alert(1)</script>`, y la víctima lo abre. ¿Qué tipo de XSS (secuencias de comandos entre sitios) es?
- a) Reflejado, porque el valor vuelve en la respuesta de esa petición sin escaparse.
- b) Almacenado, porque el script se guarda en la base de datos del servidor.
- c) Basado en DOM (modelo de objetos del documento), porque el fallo está en el JavaScript de la página del navegador.
- d) Un CSRF (falsificación de petición en sitios cruzados), porque el atacante usa la sesión de la víctima para lanzar la acción.

**34.** Un sitio malicioso hace que el navegador de la víctima envíe un POST a `banco.example/transferir`, y la cookie de sesión viaja con la petición. ¿Qué defensa es la más directa?
- a) Escapar la salida HTML de todas las plantillas del sitio.
- b) Forzar HTTPS en todas las páginas, porque así no se envía la cookie.
- c) Un token anti-CSRF por sesión o formulario, comprobado en el servidor, y `SameSite` como capa adicional.
- d) Limitar a diez peticiones por minuto la ruta de transferencias.

**35.** La función de login construye la consulta concatenando texto:

```js
const sql = "SELECT * FROM usuarios WHERE email = '" + email
  + "' AND clave = '" + clave + "'";
```

Si `email` vale `' OR '1'='1' --`, ¿qué resultado produce la consulta?
- a) Ningún resultado, porque la sintaxis resultante es inválida y el motor la rechaza.
- b) Solo el usuario con email vacío, porque el texto inicial no coincide con nada.
- c) Un error de conexión a la base de datos, porque la comilla cierra la sesión.
- d) Todas las filas de usuarios, porque la condición OR es siempre verdadera y el resto queda comentado.

**36.** ¿Cuál es la forma correcta de consultar con un valor que llega del usuario?
- a) Concatenar el texto en la cadena SQL y comprobar después que no contiene comillas.
- b) Usar una consulta parametrizada, por ejemplo `db.query('SELECT ... WHERE email = $1', [email])`.
- c) Escapar las comillas a mano con `replace` antes de concatenar.
- d) Validar que la entrada tiene menos de veinte caracteres y concatenarla.

## Ficheros y correo

**37.** Una aplicación solo comprueba que el nombre del fichero subido termine en `.jpg`. ¿Qué riesgo queda?
- a) Ninguno, porque la extensión basta para conocer el tipo real del fichero.
- b) El navegador no mostrará la imagen aunque el fichero sea correcto.
- c) Un ejecutable renombrado como `foto.jpg` pasa el filtro si su contenido real no se comprueba.
- d) El servidor se queda sin espacio, porque los nombres terminados en `.jpg` son más largos.

**38.** ¿Dónde conviene guardar los ficheros subidos por los usuarios?
- a) Fuera de la carpeta pública de la aplicación, con un nombre generado, y servidos mediante una ruta que comprueba permisos.
- b) En la carpeta public junto al código, con el nombre original, para que sean accesibles.
- c) Dentro de la carpeta del código fuente, para que queden versionados con Git.
- d) En la misma carpeta que el ejecutable, con más permisos de los necesarios para evitar errores.

**39.** ¿Por qué no conviene usar el nombre original del fichero subido como nombre en disco?
- a) Porque el sistema de ficheros no admite nombres con tildes ni espacios.
- b) Porque los nombres largos hacen más lenta la lectura del fichero.
- c) Porque el navegador siempre rechaza nombres que no sean numéricos.
- d) Porque el nombre puede contener secuencias como `../` o coincidir con otro fichero, y sobrescribirlo.

**40.** Esta ruta sirve ficheros de una carpeta de subidas:

```js
import path from 'node:path';
app.get('/descargas', (req, res) => {
  const ruta = path.join('/srv/subidas', req.query.nombre);
  res.sendFile(ruta);
});
```

La petición es `/descargas?nombre=../../etc/passwd`. ¿Qué fichero intenta servir la aplicación?
- a) `/srv/subidas/etc/passwd`, porque los puntos se ignoran al unir las partes.
- b) `/etc/passwd`, porque `path.join` normaliza los `../` y sube hasta la raíz.
- c) `/srv/subidas/../../etc/passwd`, porque `join` conserva los puntos tal cual.
- d) Ninguno, porque Express rechaza las rutas que contienen `../` con un error.

**41.** ¿Por qué no conviene enviar el correo de confirmación dentro de la propia petición de registro?
- a) Porque HTTP no admite contenido en texto plano en el cuerpo de la respuesta.
- b) Porque el protocolo SMTP (protocolo simple de transferencia de correo) solo funciona por el puerto 80.
- c) Porque si el proveedor tarda o falla, el usuario espera o ve un error aunque su cuenta ya exista.
- d) Porque el correo siempre llega antes que la respuesta HTTP y la duplica.

**42.** Un trabajo que envía un correo puede reintentarse tras un fallo. ¿Qué propiedad debe cumplir?
- a) Idempotencia: reintentarlo no debe enviar dos veces el mismo correo, por ejemplo con un identificador de envío.
- b) Sincronía: debe ejecutarse en el mismo hilo que la petición del usuario.
- c) Persistencia en cookie: el estado del envío debe guardarse en el navegador.
- d) Exclusividad: solo puede ejecutarse una vez en la vida de la aplicación, sin reintentos.

**43.** Dentro de un manejador de Express se llama a `fs.readFileSync` sobre un fichero de 200 megabytes. ¿Qué efecto tiene?
- a) Lee el fichero en paralelo con las demás peticiones, sin coste apreciable.
- b) Devuelve una promesa que el servidor puede seguir atendiendo mientras espera.
- c) Cierra el servidor al superar el límite de memoria del proceso.
- d) Bloquea el hilo principal hasta terminar la lectura, y las demás peticiones esperan.

## API y configuración

**44.** Una petición POST llega a la API con un cuerpo JSON mal formado, con una coma de más. ¿Qué código es el más adecuado?
- a) 404, porque el recurso solicitado no se ha encontrado.
- b) 400, porque la petición no puede interpretarse.
- c) 401, porque el cliente no ha demostrado su identidad.
- d) 500, porque el servidor no ha podido analizar el contenido.

**45.** ¿Qué ventaja tiene un formato de error único, por ejemplo `{ "error": { "codigo", "mensaje", "campos" } }`?
- a) El cliente puede tratar cualquier fallo con la misma lógica, y el código de estado sigue informando del tipo de error.
- b) El cuerpo sustituye al código de estado, por lo que el cliente ya no necesita leer las cabeceras.
- c) Permite omitir la validación de la entrada, porque el mensaje ya explica el error.
- d) Reduce el tamaño de la respuesta a costa de ocultar el motivo del fallo.

**46.** Con Express 5, esta ruta usa una función asíncrona:

```js
app.get('/pedidos/:id', async (req, res) => {
  const pedido = await buscarPedido(req.params.id);
  res.json(pedido);
});
```

Si `buscarPedido` rechaza la promesa, ¿qué ocurre?
- a) El proceso de Node se cae siempre, porque la promesa rechazada no puede capturarse.
- b) La petición queda colgada para siempre, porque Express no espera a la función asíncrona.
- c) Express pasa el error al middleware de errores, y el cliente recibe una respuesta de error.
- d) Express responde 200 con el cuerpo vacío, porque el valor de `pedido` es `undefined`.

**47.** ¿Dónde debe validarse una entrada de formulario para que la validación cuente?
- a) Solo en el navegador, con los atributos de validación de HTML y un script.
- b) Solo en la base de datos, con restricciones que devuelvan un error técnico.
- c) Solo en la plantilla, con el atributo `required` en cada campo.
- d) En el servidor, porque cualquier cliente puede saltarse la validación del navegador.

**48.** ¿Dónde deben guardarse las claves de la base de datos y otros secretos?
- a) En un fichero `config.js` dentro del repositorio, para que cada desarrollador las tenga.
- b) En variables de entorno o en un gestor de secretos, fuera del repositorio.
- c) En el HTML de la página de inicio, oculto con un estilo CSS (hojas de estilo en cascada).
- d) En un fichero `.env` subido al repositorio, para que el despliegue sea automático.

**49.** Una página de `https://app.example` pide datos a `https://api.example` con `fetch`. ¿Qué cabecera de la respuesta permite que el navegador entregue el resultado a la página?
- a) `Content-Type: application/json`, que indica el formato del cuerpo.
- b) `Set-Cookie`, que crea una cookie en el navegador del usuario.
- c) `Access-Control-Allow-Origin: https://app.example`, que autoriza ese origen.
- d) `Origin: https://app.example`, que la página envía con la petición.

**50.** Un endpoint de productos usa este código, con 50 productos en total:

```js
app.get('/productos', (req, res) => {
  const pagina = Number(req.query.pagina) || 1;
  const limite = 20;
  const inicio = (pagina - 1) * limite;
  res.json(productos.slice(inicio, inicio + limite));
});
```

Si se pide `/productos?pagina=3`, ¿qué devuelve?
- a) Los elementos del 41 al 50, es decir, diez productos.
- b) Los elementos del 61 al 80, porque la página se multiplica por el límite.
- c) Los elementos del 21 al 40, porque la página 3 empieza en la posición 20.
- d) Veinte elementos, del 41 al 60, porque `slice` rellena hasta el límite pedido.

## Claves y explicaciones

**1. b.** Cada entrega es un incremento funcional que se suma a lo anterior, que es lo que define el modelo incremental. La a confunde «por fases» con «por entregas»: en cascada el software no existe hasta la última fase. La c confunde la prueba asociada a cada fase con la entrega parcial, y el modelo en V sigue siendo secuencial.

**2. d.** Describe cómo de bien debe funcionar el sistema, medido con cifras, y eso es un requisito no funcional de rendimiento. La a confunde qué hace el sistema con cómo lo hace: la búsqueda existe en ambos casos, y lo que cambia es la exigencia de tiempo. La c confunde lo visible con lo medible, porque los tiempos de respuesta no dependen de la pantalla.

**3. a.** La prueba de integración busca fallos en las uniones entre módulos, como el contrato entre el servicio y la base de datos. La b describe una prueba unitaria y confunde aislar con integrar. La c confunde integración con prueba de sistema, que valida la aplicación entera, y la d confunde probar con revisar el código sin ejecutarlo.

**4. c.** Con 150 se entra en el `if` y con 50 se sale por el `return` final, así que ambas ramas quedan cubiertas. La b suma dos casos que recorren el mismo camino, por lo que el número de casos no garantiza cobertura. La d confunde «dos casos» con «dos caminos», porque ambos caen en la rama sin descuento, y la a cubre una sola rama al ignorar la salida normal.

**5. a.** El caso de uso describe qué quiere conseguir un actor con el sistema, sin entrar en cómo se implementa. La b confunde el caso de uso con el diagrama de clases, y la c con el diagrama de secuencia, que sí muestra el orden de los mensajes. La d confunde el modelo funcional con el diagrama de despliegue.

**6. d.** Preproducción se parece a producción en configuración y en datos de prueba, y sirve para comprobar un despliegue antes de que llegue a los usuarios. La a describe el entorno de desarrollo, que es local y no reproduce la configuración real. La b confunde preproducción con producción, y la c confunde un entorno con una política de copias de seguridad.

**7. b.** La encapsulación protege el estado: el objeto decide cómo cambia y nadie lo modifica por la puerta de atrás. La a confunde encapsulación con herencia, que reutiliza código entre clases. La c describe el polimorfismo y la d describe el manejo de excepciones, que son conceptos distintos aunque se usen juntos.

**8. c.** La validación está dentro del método, así que la excepción sale antes de tocar el estado. La a confunde ingresar con retirar, como si el signo negativo se aplicara y no se comprobara. La b confunde una validación explícita con un fallo silencioso, y la d confunde una excepción en tiempo de ejecución con un error de sintaxis, que se detecta al analizar el código.

**9. a.** La relación es de tipo «tiene un», y para eso la composición encaja mejor que la herencia. La b confunde «tiene un» con «es un» y acopla el coche a la implementación del motor. La c confunde una relación entre clases con la redefinición de métodos, y la d confunde reutilizar con duplicar, lo que multiplica los errores.

**10. d.** Mismo mensaje, distinta implementación según el objeto: eso es polimorfismo. La a describe ocultación de datos, que no explica la llamada uniforme. La b confunde el polimorfismo con la sobrecarga, que elige el método según la firma y no según el objeto, y la c describe una relación entre clases, no una forma de llamar a varias.

**11. d.** Una excepción no se puede ignorar sin querer, y la capa superior, que conoce el contexto, decide cómo responder. La a y la c silencian el fallo, con lo que el error aparece más tarde y lejos de su causa. La b confunde éxito con ausencia de datos y oculta el problema tras una respuesta correcta.

**12. b.** La función conoce solo el contrato, así que se puede sustituir el canal sin tocarla. La a confunde depender de una interfaz con heredar de una clase base, que no hace falta. La c atribuye a la abstracción una mejora de rendimiento que no tiene, y la d confunde reducir el acoplamiento con dejar de probar cada implementación.

**13. a.** GET no modifica el recurso, así que es seguro, y repetirlo produce el mismo efecto, así que es idempotente. La b confunde leer con crear, porque POST genera un recurso nuevo en cada llamada. La c confunde idempotente con seguro: PUT repite el mismo efecto, pero escribe, y la d confunde modificación parcial con lectura.

**14. d.** El 201 indica que se ha creado un recurso, y suele acompañarse de su ubicación en la cabecera `Location`. La a es correcta en sentido general, pero no informa de la creación y por eso es menos precisa. La b confunde «no existía antes» con «no encontrado», y la c confunde una escritura correcta con un fallo del servidor.

**15. c.** El código 404 comunica que no hay recurso en esa dirección, y el formato del cuerpo no cambia ese significado. La a confunde 404 con 500, que sí indica un fallo interno del servidor. La b confunde el formato del contenido con el resultado de la petición, y la d confunde leer un recurso con eliminarlo.

**16. b.** `HttpOnly` deja la cookie fuera del alcance de `document.cookie`, lo que dificulta robarla con un script inyectado. La a confunde la protección del canal con la del acceso desde el script, y la c confunde el control de envío entre sitios con la lectura desde el navegador. La d solo regula la duración.

**17. a.** HTTP/3 usa QUIC sobre UDP, y QUIC evita que la pérdida de un paquete bloquee todos los flujos a la vez. La b confunde un cambio con algo que existe desde HTTP/1.1, porque la cabecera `Host` ya era obligatoria entonces. La d confunde HTTP/3 con HTTP/2, que es quien introdujo HPACK, y la c inventa una eliminación de códigos que no ha ocurrido.

**18. c.** `Accept` describe lo que el cliente quiere recibir, y el servidor elige uno de esos formatos con la negociación de contenido. La a confunde `Accept` con `Content-Type`, que describe el cuerpo que se envía. La b confunde `Accept` con `Origin`, y la d confunde una cabecera de contenido con la seguridad del canal.

**19. b.** Las reglas pertenecen al dominio, de modo que cualquier entrada (web, API o tarea programada) las cumpla. La a confunde mostrar un aviso con garantizar la regla, porque la plantilla se puede saltar. La c confunde orden de ejecución con responsabilidad, y la d confunde el enrutado con la lógica.

**20. c.** Los parámetros de ruta son siempre cadenas, así que hay que convertirlos con `Number` o similar antes de compararlos como números. La a supone una conversión automática que Express no hace, y la b confunde los parámetros de ruta con la cadena de consulta. La d confunde el contenedor `req.params` con el valor de `id`.

**21. c.** Express busca en orden de declaración y se queda con la primera coincidencia que responde, así que las rutas específicas van antes que las genéricas. La a supone una validación de solapamiento que no existe. La b confunde la falta de coincidencia con una coincidencia anterior, y la d confunde el paso con `next()` con el envío de varias respuestas.

**22. a.** `next()` entrega el control a la siguiente función de la cadena; si no se llama ni se responde, la petición queda colgada. La b cierra la conexión y deja al cliente sin respuesta, y la c confunde una redirección con el paso de control. La d confunde una petición concreta con el proceso entero, que atiende a todos los clientes.

**23. b.** Las reglas atadas a una petición HTTP no se pueden usar desde una tarea programada, así que cada entrada acaba copiando la regla. La a confunde acoplamiento con bloqueo técnico, porque la vista no depende de dónde se calcula. La c confunde diseño con rendimiento de la página, y la d inventa una restricción que el marco de trabajo no tiene.

**24. d.** Al escapar, los caracteres de marcado se muestran como texto y no se interpretan, lo que evita muchos XSS. La a confunde el escape de HTML con la parametrización SQL, que es otra capa. La b describe la protección frente a CSRF y la c describe el límite de tasa; ninguna de las dos se logra escapando la salida.

**25. a.** El servidor guarda el estado y la cookie es una llave que lo localiza, así que el cliente no decide lo que la sesión contiene. La b confunde la cookie con un almacén, y además expone datos al cliente. La c confunde la memoria de un proceso con un almacén compartido, porque cada instancia tendría su propia variable, y la d confunde el almacenamiento del navegador con el del servidor, que el servidor no lee en cada petición.

**26. c.** En la fijación, un atacante impone un identificador conocido antes del inicio de sesión; regenerarlo al autenticarse invalida ese valor. La a confunde la fijación con la adivinación por fuerza bruta, que la longitud resuelve en parte pero no este ataque. La b confunde la comodidad con la seguridad, y la d además alarga la ventana de uso de un identificador robado.

**27. d.** La identificación dice quién se afirma que es, la autenticación verifica esa afirmación, y la autorización decide qué puede hacer esa identidad con un recurso concreto. La a confunde afirmar con verificar, y la b confunde comprobar la identidad con decidir el permiso: la contraseña ya se validó al entrar, no sobre este pedido. La c confunde proteger el canal con controlar el acceso.

**28. b.** Lo que debe sobrevivir al reinicio necesita un almacén persistente, y el carrito asociado al usuario encaja ahí. La a confunde velocidad con persistencia, porque la memoria del proceso desaparece al reiniciarlo. La c confunde lo que se muestra con lo que se guarda, y la d confunde una caché, que es temporal y compartida, con el lugar donde vive el estado.

**29. a.** Si el estado está en la memoria de una instancia, la siguiente petición puede llegar a otra que no lo tiene. La b confunde una variable de módulo con un almacén compartido, porque cada proceso tiene la suya. La c elimina la identificación del usuario en lugar de resolver el estado, y la d confunde capacidad con compartición: más memoria no hace visible el dato en otra instancia.

**30. c.** Cada proceso tiene su propia variable, así que los contadores se reparten y pueden sumar menos de 5 entre las dos instancias. La a supone una memoria compartida entre procesos, que no existe. La b supone que el contador se reinicia en cada petición, y la d inventa un error que no se produce.

**31. b.** La velocidad, que es una ventaja en otros contextos, es aquí el problema, y por eso se usan funciones lentas y costosas, como bcrypt, scrypt o Argon2, con sal. La a confunde hash con cifrado: un hash no se revierte. La c y la d inventan problemas que SHA-256 no tiene con contraseñas normales.

**32. d.** La sal hace que el hash de cada usuario sea distinto aunque la contraseña coincida, y por eso no sirven tablas precalculadas. La a confunde la sal con una clave global, que sería un secreto del servidor y no un valor por usuario. La b confunde la sal con la iteración del hash, y la c confunde la sal con la confirmación de contraseña.

**33. a.** El texto de la petición se devuelve tal cual en la respuesta y el navegador lo ejecuta; no se guarda en ningún sitio, así que es reflejado. La b confunde reflejado con almacenado, que requiere persistencia, y la c confunde el origen del fallo, porque aquí el servidor genera el HTML vulnerable. La d confunde XSS con CSRF, que fuerza una acción sin leer ni inyectar código.

**34. c.** El token demuestra que la petición nace del propio formulario, algo que el sitio malicioso no puede leer. La a es la defensa frente a XSS, no frente a CSRF, y la b confunde proteger el canal con impedir un envío que el navegador hace igualmente con HTTPS. La d confunde frecuencia con legitimidad, porque una transferencia falsa puede ser la única petición de ese minuto.

**35. d.** La entrada cierra la cadena, añade una condición siempre verdadera y comenta el resto de la consulta con `--`. La a supone que cualquier comilla rompe la sintaxis, y aquí la entrada está construida para no romperla. La b supone que la comilla solo afecta a la cadena vacía, y la c confunde una inyección con un fallo de red.

**36. b.** La base de datos recibe la consulta y los datos por separado, así que el valor nunca se interpreta como SQL. La a confía en un filtro que se puede esquivar, y la c confunde escapar con parametrizar, porque el escape manual es frágil según el motor. La d confunde longitud con seguridad, ya que una entrada corta también puede ser maliciosa.

**37. c.** La extensión es un dato que elige el cliente, así que hay que comprobar el contenido real (su firma inicial), el tamaño y el tipo declarado. La a confunde el nombre con el contenido, y la b confunde un problema de presentación con uno de seguridad. La d inventa un problema de espacio que no tiene relación con la extensión.

**38. a.** Si el fichero no está en una carpeta que el servidor ejecute o sirva sin control, subir algo malicioso tiene menos efecto. La b confunde accesible con seguro, porque el nombre original puede pisar ficheros de otros usuarios. La c confunde versionar con almacenar datos de usuarios, y la d confunde facilitar la escritura con seguridad, porque da al atacante el mismo margen que a la aplicación.

**39. d.** El nombre lo elige el cliente, así que puede escribir fuera del directorio previsto o pisar un fichero existente. La a inventa una restricción que el sistema no impone, y la c hace lo mismo con los nombres del navegador. La b confunde un problema de rendimiento, que es menor, con una cuestión de seguridad.

**40. b.** `path.join` resuelve los segmentos `..`, de modo que la ruta final sale de la carpeta de subidas: es un recorrido de directorios. La a supone que `join` concatena sin interpretar los puntos, y la c afirma lo contrario, que conserva el texto sin normalizar. La d supone una protección que Express no aplica por defecto, y por eso hay que validar el nombre antes.

**41. c.** El registro y el envío son operaciones distintas con fallos distintos, así que conviene separarlos con una tarea en segundo plano y reintentos. La a y la b inventan limitaciones técnicas que no existen, y la d describe un orden de llegada que no está garantizado y que tampoco es el problema.

**42. a.** Cuando un reintento puede repetir el efecto, la idempotencia evita duplicados: el segundo intento reconoce que el envío ya se hizo. La b confunde el segundo plano con la sincronía, que justo se quiere evitar, y la c confunde el estado del servidor con el del navegador. La d confunde reintentar con repetir sin control, que es lo que la idempotencia impide.

**43. d.** La versión `Sync` bloquea el hilo, y Node atiende las peticiones con un hilo principal, así que todas esperan. La a confunde Node con un sistema que lee en paralelo cada petición, y la b confunde la versión `Sync` con la versión con promesas. La c inventa un cierre automático que no ocurre.

**44. b.** El 400 indica que la petición en sí está mal formada, antes de llegar a cualquier regla de negocio. La a confunde un problema de contenido con un recurso inexistente, y la c confunde la falta de identidad con un fallo de formato. La d confunde un error del cliente con un error del servidor.

**45. a.** Un cliente puede manejar todos los errores con un mismo analizador, sin perder el código HTTP. La b confunde el cuerpo con el estado, que sigue siendo la señal principal, y la c confunde informar del error con evitar validarlo. La d presenta como ventaja lo que oculta información, que es justo lo contrario.

**46. c.** Express 5 reenvía al manejador de errores una promesa rechazada en un manejador de ruta, sin que haga falta un `try` y `catch` en cada ruta. La a confunde el comportamiento de Express con una promesa sin manejar en el código del usuario, y la b describe el problema de Express 4, que no reenviaba ese rechazo. La d confunde el fallo con un valor vacío, porque `res.json` nunca llega a ejecutarse.

**47. d.** La validación del navegador mejora la experiencia, pero quien llama a la API puede enviar lo que quiera; por eso la que cuenta está en el servidor. La a confunde comodidad con garantía, y la c confunde una ayuda visual con una regla. La b llega tarde y devuelve errores que el usuario no puede interpretar.

**48. b.** Un secreto no debe estar en el código ni en el repositorio, y las variables de entorno o un gestor permiten cambiarlo por entorno sin tocar el código. La a confunde ocultar con no versionar, porque el historial de Git conserva lo que se subió. La c confunde ocultar con proteger, porque el cliente recibe el HTML completo, y la d confunde comodidad con seguridad.

**49. c.** Es el servidor quien autoriza el origen en la respuesta mediante `Access-Control-Allow-Origin`, y el navegador aplica esa decisión. La a confunde formato con permiso, y la b confunde una cookie con una autorización. La d confunde la cabecera que envía el navegador con la que decide el servidor.

**50. a.** Con `pagina` igual a 3, `inicio` vale 40 y `slice(40, 60)` devuelve los índices 40 a 49, que son los productos del 41 al 50. La b multiplica la página en lugar de desplazar la posición, y la c confunde la página 3 con el inicio de la página 2. La d supone que `slice` rellena hasta el límite, cuando solo devuelve lo que existe.

## Cómo puntuarte

Cuenta tus aciertos sobre 50 y busca el tramo.

| Tramo | Aciertos sobre 50 | Qué hacer |
| --- | --- | --- |
| 90 por ciento o más | 45 a 50 | Pasa a las tarjetas y al laboratorio. Repasa solo las claves de las preguntas que fallaste. |
| Entre 75 y 89 por ciento | 38 a 44 | Vuelve al técnico en los apartados donde fallaste, repite las preguntas falladas dos días después y haz el laboratorio antes de avanzar a la unidad siguiente. |
| Menos del 75 por ciento | 0 a 37 | Relee el conceptual de la unidad y los apartados del técnico de los bloques con más fallos. Haz la práctica del laboratorio que corresponda y vuelve a esta autoevaluación cuando lo tengas. |

[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
