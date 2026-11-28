---
title: "Programación en servidor · Tarjetas de repaso"
description: "Tarjetas para repasar la programación en el servidor: ciclo de vida, orientación a objetos, HTTP, MVC, sesiones, seguridad, ficheros y configuración, con respuestas de una línea."
section: servidor
unit: programacion
unit_n: 4
kind: tarjetas
order: 70
revision: 2026-11
estado: borrador
tags:
  - servidor
  - http
  - seguridad
  - tarjetas
---

# Programación en servidor · Tarjetas de repaso

Responde cada pregunta en voz alta antes de leer la respuesta. Repasa los bloques en orden y vuelve a los que fallas.

**Calendario.** Marca como fallada toda tarjeta en la que dudes, aunque reconozcas la respuesta al leerla. Repasa las falladas de cada sesión a 1, 3, 7 y 14 días, según el [calendario de repaso](../../00_Indice/Ruta_de_aprendizaje.md), y si fallas una, vuelve a empezar por el día 1.

## Ciclo de vida y requisitos

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué elegir cascada en lugar de un modelo iterativo? | Cuando los requisitos están cerrados y cambiarlos después sería muy caro, como en un contrato con especificación fija. |
| ¿Cuándo conviene un modelo en V? | Cuando cada fase tiene una prueba de validación asociada que hay que demostrar, como en sistemas sanitarios o de transporte. |
| ¿Por qué hacer un prototipo desechable antes de programar? | Porque prueba una idea con usuarios cuando cambiarla todavía cuesta poco, y después se descarta. |
| ¿Qué hace el desarrollo incremental? | Entrega partes funcionales completas, cada una usable, y deja valorar el resultado antes de añadir la siguiente. |
| ¿Cuándo tiene sentido RAD? | Cuando el plazo es corto, el equipo es pequeño y los usuarios pueden participar de forma continua en la construcción. |
| ¿Por qué separar requisitos funcionales de no funcionales? | Porque el rendimiento, la seguridad y la disponibilidad cuestan más si aparecen tarde y no se ven en los casos de uso. |
| ¿Cuándo usar un diagrama de casos de uso? | Al principio, para acordar con el cliente qué actores intervienen y qué objetivo persigue cada uno. |
| ¿Por qué pedir criterios de aceptación para cada historia? | Porque dicen sin discusión cuándo una funcionalidad está terminada y se pueden convertir en pruebas. |
| ¿Qué hace un diagrama de secuencia de UML (lenguaje unificado de modelado)? | Muestra el orden de los mensajes entre objetos o componentes durante una interacción concreta. |

## Orientación a objetos

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué ocultar los atributos de una clase? | Para que solo la clase decida cómo cambia su estado, y un cambio interno no rompa el código que la usa. |
| ¿Cuándo usar herencia y cuándo composición? | Hereda solo cuando el subtipo es una especialización real del padre; si solo quieres reutilizar código, compón objetos. |
| ¿Por qué la herencia muy profunda da problemas? | Porque cada nivel acopla más las clases, y un cambio en la base llega a todas las subclases sin verse en ellas. |
| ¿Cuándo aparece un polimorfismo útil? | Cuando varios objetos responden al mismo mensaje de formas distintas y quien los llama no necesita saber cuál es. |
| ¿Qué hace una clase abstracta? | Define un contrato con métodos que las subclases deben completar, y no se puede instanciar directamente. JavaScript no tiene la palabra clave: se simula lanzando un error en el constructor o en el método que falta. |
| ¿Por qué lanzar una excepción en lugar de devolver un código de error? | Porque el error no se ignora en silencio y el flujo normal queda limpio, con el manejo en un punto concreto. |
| ¿Cuándo capturar una excepción? | Solo cuando sabes qué hacer con ella; en los demás casos conviene que suba hasta un manejador central. |
| ¿Por qué una clase de dominio no debe conocer HTTP (protocolo de transferencia de hipertexto)? | Porque la misma lógica sirve para una API (interfaz de programación de aplicaciones), una prueba o un proceso en segundo plano sin arrastrar detalles del protocolo. |
| ¿Cuándo definir una interfaz o contrato explícito? | Cuando varias implementaciones deben poder intercambiarse, por ejemplo un almacén en memoria para pruebas y otro en base de datos. |

## HTTP

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué GET no debe cambiar datos? | Porque los buscadores, las cachés y las precargas pueden repetir un GET sin que el usuario lo pida. |
| ¿Cuándo es idempotente un PUT? | Siempre que repetir la misma petición deje el recurso en el mismo estado, como al reemplazar el documento completo. |
| ¿Por qué POST no es idempotente? | Porque cada envío puede crear un recurso nuevo, y repetirlo tras un fallo de red duplica el alta. |
| ¿Cuándo responder 201 en lugar de 200? | Cuando la petición ha creado un recurso nuevo, y entonces se añade la cabecera Location con su URL (localizador uniforme de recursos). |
| ¿Por qué 401 y 403 no significan lo mismo? | El 401 indica que falta una identidad válida y el 403 que la identidad se reconoce pero no tiene permiso. |
| ¿Cuándo usar 400 y cuándo 422? | 400 cuando la petición no se puede interpretar y 422 cuando llega bien formada pero los datos incumplen las reglas. |
| ¿Qué hace la cabecera Cache-Control? | Indica si una respuesta puede guardarse en caché, durante cuánto tiempo y quién puede guardarla. |
| ¿Por qué existen HTTP/2 y HTTP/3 si HTTP/1.1 ya admite conexiones persistentes? | HTTP/2 multiplexa varias peticiones en una conexión y HTTP/3 usa QUIC sobre UDP (protocolo de datagramas de usuario) para que un paquete perdido no frene a todas las demás. |
| ¿Por qué el servidor debe fijar el Content-Type de la respuesta? | Porque sin él el navegador puede interpretar el contenido de otra forma, y en las subidas esa ambigüedad es un riesgo. |

## MVC y enrutado

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué separar modelo, vista y controlador? | Para que las reglas de negocio no dependan de cómo se muestran los datos, y cambiar una plantilla no obligue a tocar consultas. |
| ¿Cuándo debe el controlador llamar al modelo? | Siempre que haga falta un dato o una operación de negocio, porque la vista no debe consultar la base de datos. |
| ¿Por qué importa el orden de los middleware? | Porque Express los ejecuta en el orden en que se registran, así que un parser colocado después de la ruta llega tarde. |
| ¿Cuándo usar un router separado? | Cuando un grupo de rutas comparte prefijo y reglas, como las de usuarios, para no llenar el fichero principal. |
| ¿Qué hace next() dentro de un middleware? | Pasa el control al siguiente middleware que coincida; si no se llama y tampoco se responde, la petición queda colgada. |
| ¿Por qué un middleware de error tiene cuatro parámetros? | Porque Express reconoce el manejador de errores por su aridad: con (err, req, res, next) lo trata como error y no como ruta normal. |
| ¿Por qué en Express 5 un error lanzado en un manejador async llega al middleware de error? | Porque Express 5 recoge la promesa rechazada y la pasa a next, así que no hace falta un try y catch en cada ruta. |
| ¿Cuándo usar plantillas en servidor frente a una API JSON (notación de objetos de JavaScript)? | Cuando la página se genera completa en el servidor; si la interfaz vive en el cliente, el servidor devuelve solo datos. |
| ¿Por qué req.body llega indefinido sin middleware de cuerpo? | Porque Express 5 no lee el cuerpo de la petición por defecto; hace falta registrar express.json() o express.urlencoded(). |

## Sesiones y estado

| Pregunta | Respuesta |
| --- | --- |
| ¿Dónde viven los datos de una sesión? | En el servidor, asociados a un identificador aleatorio que viaja en una cookie. |
| ¿Por qué regenerar el identificador de sesión al hacer login? | Para evitar la fijación de sesión: un identificador que el atacante conocía antes deja de servir tras autenticarse. |
| ¿Cuándo marcar una cookie como HttpOnly? | Siempre que la cookie de sesión no deba leerla JavaScript, lo que limita el robo de la sesión mediante XSS (secuencias de comandos entre sitios). |
| ¿Por qué SameSite reduce el riesgo de CSRF (falsificación de petición en sitios cruzados)? | Porque limita cuándo el navegador envía la cookie en peticiones iniciadas desde otro sitio. |
| ¿Cuándo es preferible una sesión en servidor frente a un JWT (token web de JSON)? | Cuando hay que cerrar sesiones al instante, porque un JWT válido sigue siéndolo hasta que caduca. |
| ¿Por qué no guardar un token de acceso en localStorage? | Porque cualquier script de la página puede leerlo, y el dato persiste entre sesiones del navegador. |
| ¿Qué hace un almacén de sesiones compartido? | Permite que varias instancias del servidor vean la misma sesión, de modo que el balanceador no obligue a entrar de nuevo. |
| ¿Por qué una sesión caduca por inactividad y también por tiempo absoluto? | La inactividad corta sesiones abandonadas en equipos ajenos, y el tiempo absoluto limita el daño de un identificador robado. |
| ¿Cuándo borrar la sesión en el servidor al cerrar sesión? | Siempre: borrar solo la cookie del navegador deja vivo el identificador si alguien lo copió. |

## Seguridad

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué SHA (algoritmo de resumen seguro)-256 solo no sirve para guardar contraseñas? | Porque es muy rápido, y un atacante con un volcado de la base prueba miles de millones de intentos por segundo. |
| ¿Para qué sirve la sal en un hash de contraseña? | Para que dos usuarios con la misma contraseña tengan hashes distintos y no sirvan las tablas precalculadas. |
| ¿Por qué usar un algoritmo lento como bcrypt o Argon2? | Porque su coste configurable encarece cada intento del atacante, mientras el login de un usuario legítimo apenas nota la diferencia. |
| ¿Cuándo aparece un XSS almacenado? | Cuando el servidor guarda texto del usuario y lo muestra a otros sin escaparlo, por ejemplo un comentario con una etiqueta script. |
| ¿Por qué una consulta sigue siendo vulnerable si concatenas la entrada? | Porque la entrada pasa a formar parte del SQL (lenguaje de consulta estructurado), aunque la hayas validado a medias; hay que pasarla como parámetro. |
| ¿Por qué un token CSRF no basta si no se valida en el servidor? | Porque el token solo protege si el servidor comprueba en cada petición que coincide con el de la sesión. |
| ¿Por qué una cabecera Content-Security-Policy reduce el daño de un XSS? | Porque indica de qué orígenes puede ejecutar scripts el navegador, así que un script inyectado desde otro origen no se ejecuta. |
| ¿Cuál es la diferencia entre autenticación y autorización? | Autenticación confirma quién eres, y autorización decide qué puedes hacer con lo que pides. |
| ¿Cuándo aplicar un límite de tasa? | En el login, el registro y cualquier formulario que permita adivinar contraseñas, contando por IP (protocolo de Internet) y por cuenta. |

## Ficheros y correo

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué guardar una subida con un nombre generado? | Porque el nombre original puede traer ../ o chocar con otro fichero, y el generado evita sobrescribir nada. |
| ¿Cuándo guardar un fichero subido fuera de la carpeta pública? | Siempre que no deba descargarse ni ejecutarse por URL directa; se sirve después por una ruta que controla la aplicación. |
| ¿Por qué limitar el tamaño de una subida antes de leerla? | Porque sin límite un solo envío puede agotar el disco o la memoria del servidor. |
| ¿Cuándo leer un fichero en trozos con streams? | Cuando puede ser grande, para procesarlo por partes sin cargarlo entero en memoria. |
| ¿Por qué una ruta construida con la entrada necesita comprobación? | Porque ../ puede salir de la carpeta permitida; hay que resolver la ruta final y comprobar que sigue dentro. |
| ¿Cuándo enviar un correo fuera de la petición HTTP? | Cuando el envío puede tardar o fallar, como una confirmación de alta: se encola y un proceso de fondo lo envía con reintentos. |
| ¿Por qué un formulario sin límite puede convertir la aplicación en generador de spam? | Porque cada envío dispara un correo, y un bucle automatizado llena de mensajes a terceros y puede llevar a bloquear el dominio. |
| ¿Qué hacen SPF (marco de políticas del remitente), DKIM (correo identificado con claves de dominio) y DMARC (autenticación de mensajes basada en el dominio)? | Autentican el dominio remitente para que el destinatario distinga el correo legítimo del falsificado. |
| ¿Cuándo usar una tarea en segundo plano? | Cuando el trabajo supera lo razonable para una petición, como generar un informe, y el usuario puede consultar el resultado después. |

## API y configuración

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué validar en el servidor si el formulario ya valida? | Porque cualquier cliente puede saltarse el formulario; la validación del navegador es comodidad, no control. |
| ¿Cuándo devolver los errores en un formato JSON uniforme? | Siempre en una API, porque un único formato permite al cliente tratar cualquier fallo sin adivinar la forma de cada respuesta. |
| ¿Por qué paginar una colección? | Porque devolver miles de filas de golpe cuesta memoria y tiempo, y casi nadie necesita todas a la vez. |
| ¿Cuándo usar paginación por cursor en lugar de por página? | Cuando la colección cambia mucho mientras se recorre, porque el desplazamiento por número repite o salta elementos. |
| ¿Por qué no guardar secretos en el código fuente? | Porque el repositorio se copia y se filtra, y el secreto queda en el historial de Git aunque luego se borre. |
| ¿Cuándo leer la configuración al arrancar y fallar? | Siempre que falte un valor obligatorio, para detectar el error al desplegar y no en la primera petición que lo necesite. |
| ¿Por qué usar variables de entorno para la configuración? | Porque el mismo código sirve en desarrollo, preproducción y producción, y solo cambia el entorno donde se ejecuta. |
| ¿Cuándo usar CORS (intercambio de recursos entre orígenes) con credenciales? | Solo cuando un origen concreto y de confianza necesita leer respuestas con cookies, nunca con un comodín para todos los orígenes. |
| ¿Por qué no registrar contraseñas ni tokens en el log? | Porque los logs se leen, se copian y se guardan durante meses, así que quien los lee obtiene la credencial. |

[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
