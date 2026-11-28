---
title: "Glosario"
description: "Términos y siglas de la guía, en orden alfabético, con una definición breve de cada uno para consultar mientras estudias las siete unidades del proyecto."
section: indice
kind: referencia
order: 50
revision: 2026-11
tags:
  - glosario
  - referencia
---

# Glosario

Este glosario reúne los términos y las siglas de la guía, ordenados por letra. Úsalo cuando una palabra no te quede clara al leer una unidad, no como lista para memorizar de un tirón. Cada definición es breve: el detalle está en la unidad donde aparece el término.

## A

**accesibilidad**. Cualidad de un sitio que puede usar cualquier persona, también con teclado o con lector de pantalla. Se comprueba con normas como WCAG.

**ACID** (Atomicity, Consistency, Isolation, Durability). Cuatro garantías de una transacción: todo o nada, datos válidos, sin interferencias entre transacciones y cambios que persisten tras un fallo.

**ámbito**. Zona del código donde una variable existe y se puede usar. Una variable declarada dentro de una función no se ve desde fuera de ella.

**API** (Application Programming Interface). Conjunto de operaciones que un programa expone para que otro programa las llame. En la web suele ser un conjunto de URL que devuelven datos.

**ARIA** (Accessible Rich Internet Applications). Atributos que añaden a HTML información de función y estado para las tecnologías de apoyo. Si el HTML nativo basta, conviene no usarlos.

**asincronía**. Forma de ejecutar tareas que tardan, como una petición de red, sin bloquear el resto del programa. El resultado llega más tarde.

**async/await**. Sintaxis de JavaScript para escribir código asíncrono como si fuera secuencial. Dentro de una función marcada como async, await espera a que una promesa se resuelva.

**atributo**. Par nombre y valor dentro de la etiqueta de apertura, como href en un enlace.

**autenticación**. Comprobación de quién eres, por ejemplo con contraseña o con un código de un solo uso. Responde a la pregunta «¿quién eres?».

**autorización**. Decisión sobre lo que puede hacer una identidad ya autenticada. Responde a «¿qué puedes hacer?» y no sustituye a la autenticación.

## B

**base de datos**. Conjunto de datos organizados para consultarlos y modificarlos de forma fiable, normalmente gestionado por un SGBD.

**burbujeo** (bubbling). Propagación de un evento desde el elemento donde ocurre hacia sus ancestros, hasta llegar al documento. Permite escuchar muchos elementos desde un único padre.

## C

**cabecera**. Par nombre y valor que viaja con una petición o una respuesta HTTP, como Content-Type. Indica cómo interpretar el cuerpo del mensaje.

**caché**. Copia guardada de una respuesta para no volver a calcularla ni descargarla. Si la copia está desactualizada, el usuario ve datos viejos.

**cadena de conexión**. Texto con el servidor, la base de datos y las credenciales que usa un programa para conectarse. Si está mal escrita, la aplicación falla al arrancar con un error de conexión.

**cascada**. Regla que decide qué declaración CSS gana cuando varias se aplican al mismo elemento, según su origen, su especificidad y su orden.

**CDN** (Content Delivery Network). Red de servidores repartidos por el mundo que sirven copias de tus ficheros desde el punto más cercano al usuario.

**certificado**. Documento firmado que liga una clave pública con un dominio o una organización. El navegador lo comprueba antes de confiar en un servidor TLS.

**CI/CD** (integración y entrega continuas). Automatización que prueba cada cambio al integrarlo en el código común y lo prepara o lo publica de forma continua.

**clave foránea** (foreign key). Columna que apunta a la clave primaria de otra tabla. Impide referencias a filas que no existen.

**clave primaria** (primary key). Columna o conjunto de columnas que identifica cada fila de una tabla de forma única y sin valores nulos.

**cliente**. Programa que pide recursos o servicios a otro, como el navegador que pide una página. También es el código que se ejecuta en ese navegador.

**closure** (clausura). Función que recuerda las variables del ámbito donde se creó, aunque ese ámbito ya haya terminado. Por eso un contador puede conservar su valor entre llamadas.

**CMS** (sistema de gestión de contenidos). Aplicación que guarda y publica textos e imágenes sin programar cada página a mano, como WordPress.

**codificación**. Regla que convierte caracteres en bytes, como UTF-8. Si el documento y el servidor no coinciden, aparecen símbolos rotos: una ñ se ve como «Ã±».

**código de estado**. Número de tres cifras con el que el servidor resume el resultado de una petición HTTP, como 200 o 404.

**columna**. Campo con nombre y tipo que todas las filas de una tabla tienen. Cada columna guarda un solo dato por fila.

**commit**. Instantánea registrada en Git con los cambios de los ficheros, un mensaje y su autor. Cada commit tiene un identificador que sirve para volver a él.

**componente web**. Elemento personalizado y reutilizable, con su propio marcado, estilo y comportamiento, construido con las APIs nativas del navegador. Se usa como cualquier etiqueta HTML.

**consulta parametrizada**. Consulta SQL con marcadores en lugar de valores concatenados. La base trata el dato como dato y no como SQL, y así se evita la inyección.

**contenedor**. Proceso aislado que ejecuta una aplicación con sus dependencias a partir de una imagen. Varios contenedores pueden convivir en la misma máquina sin pisarse.

**cookie**. Dato pequeño que el servidor envía con una cabecera Set-Cookie y que el navegador devuelve en cada petición posterior al mismo sitio.

**copia de seguridad**. Duplicado de los datos guardado aparte para restaurarlos tras un fallo, un borrado o un ataque. Sin una restauración probada, la copia no sirve de nada.

**CORS** (Cross-Origin Resource Sharing, compartición de recursos entre orígenes). Mecanismo de cabeceras con el que un servidor indica qué orígenes distintos pueden leer sus respuestas. Sin ellas, el navegador bloquea la lectura y aparece un error en la consola.

**CSRF** (Cross-Site Request Forgery, falsificación de petición entre sitios). Ataque en el que otra web hace que tu navegador envíe una petición con tu sesión sin que lo sepas. Se evita con tokens y con cookies SameSite.

**CSS** (Cascading Style Sheets, hojas de estilo en cascada). Lenguaje que describe cómo se ve un documento: colores, tamaños y posiciones. Se aplica sobre el HTML sin cambiar su contenido.

**CSV** (Comma-Separated Values, valores separados por comas). Fichero de texto con una fila por línea y columnas separadas por comas o por punto y coma. Lo abre cualquier hoja de cálculo, pero no guarda tipos ni relaciones.

**cursor**. Mecanismo de un procedimiento que recorre fila a fila el resultado de una consulta. Es más lento que operar sobre el conjunto entero, así que se usa solo cuando hace falta.

## D

**DDL** (Data Definition Language, lenguaje de definición de datos). Parte de SQL que crea, modifica y borra estructuras, como CREATE TABLE o ALTER TABLE.

**delegación** (de eventos). Técnica en la que un único escuchador en un padre atiende los eventos de sus hijos, aprovechando el burbujeo. Sirve bien cuando los hijos se crean dinámicamente.

**despliegue**. Proceso que lleva una versión de la aplicación a un entorno real, donde la usan las personas. Subir el código a un repositorio no equivale a desplegarlo.

**diseño adaptable**. Técnica que hace que el mismo sitio se vea bien en pantallas de distintos tamaños, con media queries y unidades relativas. Se opone a maquetar solo para un ancho fijo.

**disparador** (trigger). Procedimiento que la base de datos ejecuta cuando una fila se inserta, se modifica o se borra. Esconder ahí lógica que nadie espera hace que, cuando un dato cambia, nadie sepa por qué.

**DML** (Data Manipulation Language, lenguaje de manipulación de datos). Parte de SQL que inserta, consulta, modifica y borra filas: INSERT, SELECT, UPDATE y DELETE.

**DMZ** (zona desmilitarizada, en inglés Demilitarized Zone). Red intermedia entre internet y la red interna donde se colocan los servicios públicos, con cortafuegos a ambos lados.

**DNS** (Domain Name System, sistema de nombres de dominio). Servicio que traduce un nombre de dominio a una dirección IP. Si falla, el navegador dice que no encuentra el servidor, aunque la máquina esté encendida.

**doctype** (declaración de tipo de documento). Línea `<!DOCTYPE html>` al inicio del documento que indica al navegador cómo interpretarlo. Sin ella, el navegador entra en modo de compatibilidad y la maquetación cambia.

**DOM** (Document Object Model, modelo de objetos del documento). Árbol en memoria que el navegador construye a partir del HTML y que JavaScript lee y modifica. Cambiar el DOM cambia lo que se ve, pero no el fichero original.

**DTD** (Document Type Definition, definición de tipo de documento). Reglas antiguas que describen qué elementos y atributos puede tener un documento XML. Hoy se consideran legado frente a los esquemas XML.

## E

**ECMAScript**. Especificación que estandariza el lenguaje JavaScript. Cada año se publica una edición nueva, y los navegadores la incorporan a su ritmo.

**elemento**. Unidad de un documento formada por una etiqueta de apertura, un contenido y una etiqueta de cierre. Los elementos vacíos, como img, solo tienen la etiqueta de apertura.

**endpoint**. Dirección concreta de una API a la que se envía una petición con un método determinado, como GET /productos. Un mismo recurso puede tener varios endpoints según el método.

**entorno**. Conjunto de condiciones en el que corre la aplicación, como desarrollo, pruebas o producción, con su configuración y sus datos. El mismo código puede comportarse distinto en cada uno.

**espacio de nombres** (namespace). Ámbito que agrupa nombres de elementos para evitar choques. En XML se declara con xmlns, de modo que title puede pertenecer a HTML o a SVG sin confundirse.

**especificidad**. Peso de un selector CSS que decide, junto con el orden, qué regla gana cuando hay empate en la cascada. Un id pesa más que una clase, y una clase pesa más que una etiqueta.

**etiqueta**. Marca escrita entre ángulos, como `<p>` o `</p>`, que indica dónde empieza y dónde acaba un elemento. Un `<p>` sin cerrar altera toda la estructura que sigue.

**evento**. Notificación de que algo ha ocurrido, como un clic, una tecla pulsada o la carga de una imagen. El manejador de eventos es la función que reacciona a él.

**Express**. Marco de trabajo minimalista de Node.js para crear servidores HTTP y APIs con rutas y middleware. Es el servidor principal de esta guía.

## F

**fetch**. Función de JavaScript que hace una petición HTTP y devuelve una promesa con la respuesta. Un fallo de red la rechaza, pero un 404 no: hay que comprobar response.ok.

**fila**. Registro de una tabla: un conjunto de valores, uno por columna, que describe una entidad concreta, como un cliente.

**Flexbox**. Modelo de maquetación CSS para colocar elementos en una fila o en una columna, repartir el espacio y alinearlos. Va bien en barras y listas; para rejillas de dos dimensiones conviene Grid.

**formulario**. Elemento HTML que agrupa controles para que la persona introduzca datos y los envíe a una URL. Si los campos no tienen etiqueta asociada, el lector de pantalla no dice qué pide cada uno.

## G

**Git**. Sistema de control de versiones que guarda el historial de cambios de un proyecto en un repositorio. Permite volver atrás y trabajar en ramas paralelas.

**GraphQL**. Lenguaje de consulta para APIs en el que el cliente pide exactamente los campos que necesita en una sola petición. El coste se traslada al servidor, que debe limitar las consultas más caras.

**Grid**. Modelo de maquetación CSS en dos dimensiones, con filas y columnas definidas en el contenedor. Sirve para plantillas de página y para tarjetas alineadas.

**gRPC** (gRPC Remote Procedure Calls). Sistema de llamadas a procedimientos remotos sobre HTTP, con mensajes binarios definidos en un fichero de contrato. Es habitual entre servicios internos.

## H

**hash**. Huella de longitud fija calculada a partir de un dato. Para contraseñas se usa una función lenta y con sal, nunca un hash rápido como MD5 a secas.

**herencia**. En CSS, propiedad que un elemento recibe de su padre si no la declara, como el color del texto. En JavaScript, relación entre clases que reutiliza los métodos de otra.

**HSTS** (HTTP Strict Transport Security, seguridad estricta de transporte HTTP). Cabecera que indica al navegador que hable solo por HTTPS con ese sitio durante un tiempo. Evita que una red intermedia lo rebaje a HTTP.

**HTML** (HyperText Markup Language, lenguaje de marcas de hipertexto). Lenguaje que describe la estructura y el significado del contenido de una página mediante elementos. El navegador lo convierte en el DOM.

**HTTP** (HyperText Transfer Protocol, protocolo de transferencia de hipertexto). Protocolo con el que el navegador pide recursos a un servidor, y el servidor responde con un código de estado, cabeceras y un cuerpo. Cada petición se entiende por sí sola.

**HTTPS** (HTTP Secure). HTTP que viaja dentro de una conexión cifrada con TLS. El candado del navegador indica que el canal está cifrado, pero no que el sitio sea de fiar.

## I

**imagen**. En contenedores, plantilla inmutable con el sistema de ficheros y la configuración a partir de la que se crean los contenedores. Se construye una vez y se ejecuta muchas veces.

**IndexedDB**. Base de datos integrada en el navegador para guardar objetos y ficheros grandes de forma estructurada. Su API es asíncrona y más compleja que localStorage.

**índice**. Estructura auxiliar que acelera la búsqueda por una columna, a cambio de ocupar espacio y de hacer más lentas las escrituras. Un índice mal elegido no ayuda en nada.

**intranet**. Red privada de una organización que usa las mismas tecnologías que internet, pero solo es accesible desde dentro. Por ejemplo, el sistema interno de incidencias de una empresa.

**inyección SQL**. Ataque en el que un dato de entrada se mezcla con la consulta y cambia su significado. Un formulario de acceso que acepta `' OR '1'='1` puede dejar entrar sin contraseña.

## J

**JavaScript**. Lenguaje de programación del navegador que hoy también se usa en el servidor con Node.js. Añade comportamiento a la página y la conecta con la red.

**JOIN**. Cláusula SQL que combina filas de dos o más tablas según una condición, normalmente la igualdad entre una clave foránea y una clave primaria. Un JOIN sin condición produce combinaciones absurdas de miles de filas.

**JSON** (JavaScript Object Notation, notación de objetos de JavaScript). Formato de texto para intercambiar datos estructurados con objetos y listas. Se parece a JavaScript, pero exige comillas dobles en las claves y no admite comentarios.

**JWT** (JSON Web Token). Token firmado que lleva datos como la identidad y los permisos de una persona. Quien lo recibe verifica la firma, pero el contenido se puede leer, así que no se guardan secretos dentro.

## L

**lector de pantalla**. Programa que lee en voz alta, o en braille, el contenido de la pantalla. Depende de que el HTML tenga la estructura y los nombres correctos.

**lenguaje de marcas**. Lenguaje que describe la estructura de un documento con etiquetas, como HTML o XML. A diferencia de un lenguaje de programación, no ejecuta lógica.

**Let's Encrypt**. Autoridad de certificación gratuita que emite certificados TLS automáticos y renovables. Con un cliente adecuado, el servidor obtiene el certificado sin comprarlo ni instalarlo a mano.

**localStorage**. Almacenamiento de pares clave y valor en el navegador, por origen y sin caducidad, pensado para datos pequeños. Solo guarda texto, así que los objetos hay que convertirlos a JSON.

## M

**media query**. Regla CSS que aplica estilos solo si se cumple una condición, como un ancho mínimo de pantalla. Con `@media (min-width: 40em)` la columna única pasa a ser doble.

**método**. Verbo de una petición HTTP que indica la acción: GET para leer, POST para crear, PUT o PATCH para modificar y DELETE para borrar.

**middleware**. Función que recibe la petición, puede hacer algo con ella (validarla, registrarla, autenticarla) y pasa el control a la siguiente. Express encadena los middleware en orden.

**migración**. Fichero versionado que cambia el esquema de la base de datos, por ejemplo para añadir una columna, y que se aplica en orden. Así todos los entornos tienen la misma estructura.

**MIME** (Multipurpose Internet Mail Extensions, extensiones multipropósito de correo de internet). Etiqueta del tipo de contenido, como text/html o image/png, que indica al navegador cómo tratar un recurso. Un CSS servido como text/plain se ignora en modo estándar.

**modelo de caja**. Forma en que CSS calcula el espacio de cada elemento: contenido, relleno (padding), borde y margen. Con box-sizing: border-box, el ancho declarado incluye el relleno y el borde.

**módulo**. Fichero con su propio ámbito que exporta lo que ofrece e importa lo que necesita de otros. Evita variables globales compartidas por accidente.

**monitorización**. Medición continua de la salud de un sistema, como el uso de CPU, los errores o el tiempo de respuesta, con alertas cuando se supera un umbral.

**MVC** (Model-View-Controller, modelo, vista y controlador). Patrón que separa los datos (modelo), la presentación (vista) y la lógica que responde a cada petición (controlador).

## N

**Node.js**. Entorno que ejecuta JavaScript fuera del navegador, con acceso a ficheros y a la red. Es el entorno de ejecución del servidor de esta guía.

**npm**. Gestor de paquetes de Node.js. Descarga las dependencias declaradas en package.json y deja constancia exacta de las versiones usadas en package-lock.json.

**normalización**. Proceso de reorganizar tablas para que cada dato viva en un único sitio y desaparezcan las anomalías al actualizar. La tercera forma normal es el criterio habitual.

**NoSQL** (Not Only SQL, no solo SQL). Familia de bases de datos que no usan tablas relacionales fijas, como documentos, clave-valor o grafos. Ganan en flexibilidad y escala, pero la integridad pasa a depender más de la aplicación.

## O

**OAuth** (Open Authorization, autorización abierta). Protocolo que permite a una aplicación obtener acceso limitado a datos de otro servicio sin conocer la contraseña de la persona. Es lo que hay detrás de «entrar con tu cuenta de».

**OIDC** (OpenID Connect). Capa de identidad sobre OAuth que permite comprobar quién es el usuario y devuelve un token de identidad. Es el mecanismo del botón de inicio de sesión con un proveedor externo.

**OpenAPI**. Formato estándar para describir una API REST en un fichero, con sus rutas, parámetros y respuestas. A partir de ese fichero se generan documentación y pruebas.

**ORM** (Object-Relational Mapping, mapeo objeto-relacional). Biblioteca que traduce objetos del programa a filas y tablas. Ahorra SQL repetitivo, pero oculta consultas costosas que conviene revisar.

## P

**PostgreSQL**. Sistema gestor de bases de datos relacionales de código abierto, con soporte completo de SQL y transacciones. Es la base de datos principal de esta guía.

**procedimiento almacenado**. Bloque de SQL guardado en la base de datos y ejecutado con una llamada. Reúne lógica cerca de los datos, pero dificulta versionarla y probarla.

**promesa** (Promise). Objeto que representa un valor que llegará más tarde, o un error. Se encadena con then y catch, o se espera con await.

**propiedad personalizada**. Propiedad CSS cuyo nombre empieza por dos guiones, como --color-principal, y que se lee con var(). Cambiarla en un contenedor cambia todos los elementos que la usan.

**proxy inverso** (reverse proxy). Servidor que recibe las peticiones desde internet y las reenvía a la aplicación interna, aplicando TLS, caché y límites. nginx suele cumplir ese papel.

**puerto**. Número entre 0 y 65535 que identifica un servicio dentro de una máquina, como el 80 para HTTP. Dos servicios no pueden escuchar en el mismo puerto y la misma dirección a la vez.

**prueba de carga**. Prueba que simula muchos usuarios a la vez para medir los tiempos y el punto en el que el sistema se degrada. Se ejecuta en un entorno parecido a producción, nunca contra un servicio ajeno.

**prueba de integración**. Prueba que comprueba que dos o más partes, como la aplicación y la base de datos, funcionan juntas. Tarda más que una prueba unitaria, pero detecta lo que se rompe en las uniones.

**prueba unitaria**. Prueba que comprueba una función o una clase de forma aislada, sustituyendo sus dependencias. Es rápida y se ejecuta en cada cambio.

## R

**RBAC** (Role-Based Access Control, control de acceso basado en roles). Modelo de autorización en el que se asignan permisos a roles y las personas reciben roles, no permisos sueltos. Un rol editor puede publicar y un rol lector no.

**registro** (log). Anotación con fecha y hora de lo que hace un programa, como un error o un inicio de sesión. Suele ser la primera pista cuando algo falla en producción.

**repositorio**. Carpeta de un proyecto que Git controla, con todo su historial de commits. También designa el sitio remoto donde se publica, que puede ser un servicio en la nube.

**REST** (Representational State Transfer, transferencia de estado representacional). Estilo de diseño de APIs sobre HTTP en el que cada recurso tiene una URL y se opera con los métodos del protocolo. No es un protocolo, sino un conjunto de restricciones.

**RGPD** (Reglamento General de Protección de Datos). Reglamento europeo que regula cómo se recogen, guardan y usan los datos personales. Obliga, por ejemplo, a tener una base legal antes de guardar un correo.

**RPC** (Remote Procedure Call, llamada a procedimiento remoto). Estilo en el que el cliente llama a una función del servidor como si fuera local, indicando el nombre de la operación y sus parámetros. A diferencia de REST, piensa en acciones y no en recursos.

**ruta**. Parte de la URL que decide qué código atiende la petición, como /usuarios/12. En Express se declara junto con el método HTTP que acepta.

## S

**sal** (salt). Valor aleatorio que se añade a una contraseña antes de calcular su hash, para que dos contraseñas iguales no den el mismo resultado y las tablas precalculadas no sirvan.

**selector**. Patrón CSS que elige a qué elementos se aplica una regla, como `p`, `.aviso` o `#cabecera > h1`.

**semántica**. Significado que una etiqueta da al contenido, por ejemplo `nav` o `article` en lugar de `div`. Los lectores de pantalla y los buscadores usan esa información.

**service worker**. Script que el navegador ejecuta en segundo plano, separado de la página, para interceptar peticiones y servir contenido desde caché, incluso sin conexión. Es lo que permite que una aplicación web funcione sin red.

**servidor**. Programa o máquina que espera peticiones y las responde, como un servidor web que entrega páginas. En esta guía, también es el código que corre fuera del navegador.

**sesión**. Estado que el servidor guarda entre peticiones de una misma persona, identificada normalmente por una cookie con un identificador. Si la sesión vive en memoria y el servidor reinicia, se pierde.

**SFTP** (SSH File Transfer Protocol, protocolo de transferencia de ficheros sobre SSH). Transferencia de ficheros cifrada que viaja sobre SSH. Es distinto de FTP, que no cifra nada.

**SGBD** (sistema gestor de bases de datos). Programa que almacena, protege y consulta las bases de datos, con transacciones, permisos y copias. PostgreSQL y SQLite son ejemplos.

**SPA** (Single Page Application, aplicación de página única). Aplicación que carga una página HTML y cambia su contenido con JavaScript sin recargarla. Ahorra viajes al servidor, pero exige cuidar el enrutado y el SEO.

**SQL** (Structured Query Language, lenguaje de consulta estructurado). Lenguaje para definir, consultar y modificar datos en bases relacionales. Es declarativo: describes qué quieres y el SGBD decide cómo obtenerlo.

**SSH** (Secure Shell, intérprete de órdenes seguro). Protocolo que abre una terminal remota cifrada y autentica a la persona con clave o contraseña. Es la forma habitual de administrar un servidor Linux.

**SUS** (System Usability Scale, escala de usabilidad del sistema). Cuestionario de diez afirmaciones con respuestas de uno a cinco que da una puntuación de 0 a 100 de usabilidad percibida.

**SVG** (Scalable Vector Graphics, gráficos vectoriales escalables). Formato de imagen basado en XML y en formas geométricas. Se escala sin perder nitidez, se puede estilizar con CSS y animar con JavaScript.

## T

**tabla**. Conjunto de filas con las mismas columnas que representa una entidad, como clientes o pedidos. En HTML, el elemento table es otra cosa: sirve para presentar datos tabulares.

**TLS** (Transport Layer Security, seguridad de la capa de transporte). Protocolo que cifra la conexión entre dos programas y permite comprobar la identidad del servidor mediante su certificado. Sustituyó a SSL, que ya no debe usarse.

**token**. Cadena que representa una credencial o un permiso concreto, como el de una sesión o el acceso a una API. Si se filtra, quien la tenga puede usarla hasta que caduque o se revoque.

**transacción**. Conjunto de operaciones que se ejecutan como una sola: se confirman todas o no se aplica ninguna. Un traspaso entre dos cuentas es el ejemplo clásico.

**TypeScript**. Lenguaje que añade tipos estáticos a JavaScript y se compila a JavaScript normal. La guía lo trata como anexo de la unidad 4.

## U

**unidad relativa**. Unidad CSS que depende de otro valor, como em (el tamaño de la fuente del elemento), rem (la fuente raíz) o % (el contenedor). A diferencia de px, se adapta a las preferencias del usuario.

**URL** (Uniform Resource Locator, localizador uniforme de recursos). Dirección completa de un recurso: esquema, servidor, ruta y, a veces, parámetros, como https://example.org/buscar?q=pan.

**usabilidad**. Grado en que una persona consigue su objetivo con eficacia, eficiencia y satisfacción en un contexto concreto. Se mide con pruebas con usuarios, no con la opinión del equipo.

## V

**validación**. Comprobación de que un dato cumple lo esperado antes de usarlo. Se hace en el navegador para dar respuesta rápida, y en el servidor, que es la que vale, porque el cliente se puede saltar la primera.

**vista**. Consulta guardada con nombre que se comporta como una tabla de solo lectura. Oculta columnas o combina tablas sin duplicar datos.

**VPN** (Virtual Private Network, red privada virtual). Túnel cifrado que conecta un equipo remoto a una red privada como si estuviera dentro. Sin ella, los servicios internos no son accesibles desde fuera.

## W

**WCAG** (Web Content Accessibility Guidelines, pautas de accesibilidad para el contenido web). Pautas internacionales con criterios verificables de accesibilidad, organizados en niveles A, AA y AAA. La guía toma como referencia la versión 2.2.

**WebSocket**. Canal bidireccional y persistente entre navegador y servidor, abierto sobre una única conexión de red. Sirve para chats y notificaciones en tiempo real.

**WSDL** (Web Services Description Language, lenguaje de descripción de servicios web). Documento XML que describe las operaciones de un servicio SOAP. Aparece en sistemas heredados que hay que saber leer.

## X

**XML** (eXtensible Markup Language, lenguaje de marcas extensible). Lenguaje de marcas genérico en el que defines tus propias etiquetas. Un documento bien formado cumple la sintaxis, y uno válido cumple además un esquema o una DTD.

**XSS** (Cross-Site Scripting, secuencia de comandos entre sitios). Ataque en el que se inyecta JavaScript en una página que otras personas ven. Se evita escapando la salida, es decir, mostrando el texto como texto y no como HTML.

## Siglas

| Sigla | Significado |
| --- | --- |
| ACID | Atomicidad, consistencia, aislamiento y durabilidad |
| API | Interfaz de programación de aplicaciones |
| ARIA | Aplicaciones de Internet enriquecidas y accesibles |
| CDN | Red de distribución de contenidos |
| CI/CD | Integración y entrega continuas |
| CMS | Sistema de gestión de contenidos |
| CORS | Compartición de recursos entre orígenes |
| CSRF | Falsificación de petición entre sitios |
| CSS | Hojas de estilo en cascada |
| CSV | Valores separados por comas |
| DDL | Lenguaje de definición de datos |
| DML | Lenguaje de manipulación de datos |
| DMZ | Zona desmilitarizada |
| DNS | Sistema de nombres de dominio |
| DOM | Modelo de objetos del documento |
| DTD | Definición de tipo de documento |
| gRPC | Llamadas a procedimientos remotos de gRPC |
| HSTS | Seguridad estricta de transporte HTTP |
| HTML | Lenguaje de marcas de hipertexto |
| HTTP | Protocolo de transferencia de hipertexto |
| HTTPS | HTTP seguro |
| JSON | Notación de objetos de JavaScript |
| JWT | Token web JSON |
| MIME | Extensiones multipropósito de correo de internet |
| MVC | Modelo, vista y controlador |
| NoSQL | No solo SQL |
| OAuth | Autorización abierta |
| OIDC | Conexión de identidad abierta |
| ORM | Mapeo objeto-relacional |
| RBAC | Control de acceso basado en roles |
| REST | Transferencia de estado representacional |
| RGPD | Reglamento General de Protección de Datos |
| RPC | Llamada a procedimiento remoto |
| SFTP | Transferencia de ficheros sobre SSH |
| SGBD | Sistema gestor de bases de datos |
| SPA | Aplicación de página única |
| SQL | Lenguaje de consulta estructurado |
| SSH | Intérprete de órdenes seguro |
| SUS | Escala de usabilidad del sistema |
| SVG | Gráficos vectoriales escalables |
| TLS | Seguridad de la capa de transporte |
| URL | Localizador uniforme de recursos |
| VPN | Red privada virtual |
| WCAG | Pautas de accesibilidad para el contenido web |
| WSDL | Lenguaje de descripción de servicios web |
| XML | Lenguaje de marcas extensible |
| XSS | Secuencia de comandos entre sitios |

[Volver a la portada del proyecto](../README.md) · [Índice general](README.md)
