---
title: "Despliegue y operación · Tarjetas de repaso"
description: "Tarjetas de repaso de la unidad de despliegue: redes, Linux, TLS, contenedores, copias, monitorización, rendimiento y Git, para fijar ideas antes de la autoevaluación."
section: implantacion
unit: despliegue
unit_n: 7
kind: tarjetas
order: 70
revision: 2026-11
estado: borrador
tags:
  - despliegue
  - tls
  - monitorizacion
  - tarjetas
---

# Despliegue y operación · Tarjetas de repaso

Setenta y dos tarjetas en ocho bloques. Contesta en voz alta antes de mirar la respuesta y vuelve al apartado del técnico cuando falles.

**Calendario.** Marca como fallada toda tarjeta en la que dudes, aunque reconozcas la respuesta al leerla. Repasa las falladas de cada sesión a 1, 3, 7 y 14 días, según el [calendario de repaso](../../00_Indice/Ruta_de_aprendizaje.md), y si fallas una, vuelve a empezar por el día 1.

## Redes y DNS

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué un registro A no basta para un sitio con IPv6? | Porque un cliente que solo tiene IPv6 no puede usar un registro A, así que hace falta un registro AAAA con una dirección IPv6. |
| ¿Qué hace un registro CNAME (nombre canónico)? | Hace que un nombre sea alias de otro nombre, y no puede convivir con otros registros del mismo nombre ni usarse en la raíz del dominio. |
| ¿Cuándo usar un registro MX (intercambio de correo)? | Cuando el dominio recibe correo, para indicar a qué servidores entregar los mensajes y con qué prioridad. |
| ¿Qué hace el TTL (tiempo de vida) de un registro? | Indica cuánto tiempo pueden guardar las cachés la respuesta antes de volver a preguntar. |
| ¿Por qué conviene bajar el TTL antes de cambiar de servidor? | Porque las cachés caducan antes y el cambio llega más pronto a los usuarios. |
| ¿Qué hace un registro TXT? | Guarda texto libre que sirve para verificar dominios y para políticas como SPF (marco de políticas del remitente) en el correo. |
| ¿Cuándo aparecen los registros NS (servidor de nombres)? | Cuando una zona se delega en otros servidores de nombres, que son los que responden por ella. |
| ¿Por qué el DNS (sistema de nombres de dominio) usa mucho el puerto 53? | Porque es el puerto por defecto del servicio de nombres, normalmente sobre UDP (protocolo de datagramas de usuario) y sobre TCP (protocolo de control de transmisión) cuando la respuesta no cabe. |
| ¿Por qué un navegador no necesita escribir el puerto 80 o el 443 en la URL (localizador uniforme de recursos)? | Porque son los puertos por defecto de HTTP (protocolo de transferencia de hipertexto) y HTTPS (HTTP sobre seguridad de la capa de transporte o TLS), y el navegador los supone si no se indican. |

## HTTP

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué HTTP/2 multiplexa peticiones en una sola conexión? | Para no abrir muchas conexiones TCP por página, aunque TCP sigue bloqueando todo si se pierde un paquete. |
| ¿Por qué HTTP/3 no depende de TCP? | Porque usa QUIC sobre UDP, lo que evita el bloqueo entre flujos de TCP y acorta el establecimiento de la conexión. |
| ¿Cuándo devolver 301 y cuándo 302? | Un 301 cuando el cambio de dirección es definitivo y un 302 cuando es temporal, porque buscadores y cachés los tratan distinto. |
| ¿Por qué usar 410 en lugar de 404 para una página retirada? | Porque el 410 dice que el recurso se eliminó a propósito y no volverá, lo que ayuda a sacarlo de los buscadores. |
| ¿Qué hace la cabecera Cache-Control? | Indica si una respuesta puede guardarse, durante cuánto tiempo y en qué cachés. |
| ¿Cuándo responder 401 y cuándo 403? | Con 401 cuando falta una identidad válida y con 403 cuando el cliente se identificó pero no tiene permiso. |
| ¿Por qué PUT debe ser idempotente? | Porque repetir la misma petición debe dejar el mismo estado, y así un reintento tras un fallo de red no duplica efectos. |
| ¿Qué hace la cabecera Host en HTTP/1.1? | Indica qué sitio se pide, y permite que una sola IP (protocolo de Internet) atienda varios dominios. |
| ¿Por qué un 502 no siempre es culpa de la aplicación? | Porque lo emite el proxy cuando no recibe una respuesta válida de su origen, que puede estar caído, mal configurado o cerrar la conexión. |

## Linux y servidores web

| Pregunta | Respuesta |
| --- | --- |
| ¿Cuándo mirar systemctl status antes de reiniciar un servicio? | Siempre que haya que saber si está activo y cuál fue su último error, para no reiniciar a ciegas. |
| ¿Por qué no ejecutar la aplicación como root? | Porque un fallo o una vulnerabilidad daría control total del sistema, y con un usuario de servicio el daño queda acotado. |
| ¿Qué hace journalctl con la opción -u? | Muestra solo los registros de una unidad concreta de systemd. |
| ¿Cuándo poner un proxy inverso delante de la aplicación? | Cuando hacen falta TLS, compresión, caché o varios servicios bajo un mismo dominio, sin exponer el puerto de la aplicación. |
| ¿Por qué validar con nginx -t antes de recargar? | Porque una sintaxis rota haría caer el sitio al recargar, y la prueba detecta el error sin tocar el servicio activo. |
| ¿Qué hace la directiva try_files? | Busca el fichero pedido y, si no existe, prueba la alternativa indicada, como el index de una aplicación de página única. |
| ¿Por qué servir los estáticos desde nginx y no desde Node? | Porque nginx entrega ficheros con menos coste, y así Node queda libre para la lógica de la aplicación. |
| ¿Cuándo un tipo MIME (tipos de medios de Internet) incorrecto rompe una página? | Cuando el navegador se niega a ejecutar un script o a aplicar una hoja de estilos servidos con un tipo que no reconoce. |
| ¿Qué hace la directiva client_max_body_size? | Fija el tamaño máximo de una petición, y las subidas mayores reciben un 413. |

## TLS y seguridad

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué un certificado caducado rompe el sitio aunque el cifrado sea correcto? | Porque sin certificado vigente el navegador no puede verificar la identidad del servidor, y lo trata como un fallo de seguridad. |
| ¿Qué hace la cadena de certificados? | Une el certificado del servidor con una autoridad de confianza que el sistema ya conoce. |
| ¿Cuándo activar HSTS (seguridad estricta de transporte HTTP)? | Cuando todo el dominio y los subdominios que se usan ya funcionan en HTTPS, porque el navegador dejará de aceptar HTTP durante el plazo indicado. |
| ¿Por qué Let's Encrypt emite certificados de 90 días? | Porque una caducidad corta limita el daño de una clave comprometida y obliga a automatizar la renovación. |
| ¿Qué hace la cabecera Content-Security-Policy? | Limita de qué orígenes puede cargar scripts, estilos y otros recursos la página. |
| ¿Por qué añadir X-Content-Type-Options con el valor nosniff? | Porque impide que el navegador adivine el tipo de un fichero y lo ejecute como script o estilo. |
| ¿Cuándo elegir Referrer-Policy strict-origin-when-cross-origin? | Cuando no quieres que las rutas internas del sitio viajen completas a otros sitios, pero sí el origen para la analítica. |
| ¿Por qué la clave privada del certificado no va en el repositorio? | Porque cualquiera con acceso al repositorio o a su historial podría suplantar el sitio, así que va en un almacén de secretos o con permisos restringidos. |
| ¿Por qué desactivar el acceso de root por SSH (shell seguro)? | Porque root es el objetivo más buscado, y entrar con un usuario normal y elevar después deja rastro y permite acotar el acceso. |

## Despliegue y contenedores

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué desplegar un artefacto inmutable en lugar de recompilar en cada entorno? | Porque lo probado en preproducción es exactamente lo que llega a producción, y recompilar puede introducir cambios que nadie revisó. |
| ¿Por qué separar las migraciones del arranque de la aplicación? | Porque una migración puede fallar a mitad o ser incompatible con la versión anterior, y conviene controlarla y revertirla por separado. |
| ¿Cuándo conviene un despliegue azul-verde? | Cuando no se puede tener caída y se quiere volver atrás en segundos, porque la versión anterior sigue encendida mientras se prueba la nueva. |
| ¿Qué hace un Dockerfile? | Describe paso a paso cómo construir una imagen a partir de una base y del código. |
| ¿Por qué ejecutar el contenedor con un usuario sin privilegios? | Porque si la aplicación se compromete, el atacante no tiene root dentro del contenedor y el daño queda más acotado. |
| ¿Cuándo usar un volumen en lugar de la capa del contenedor? | Cuando los datos deben sobrevivir a reconstruir el contenedor, como una base de datos o los ficheros subidos. |
| ¿Qué hace docker compose? | Levanta varios contenedores relacionados, con sus redes y volúmenes, a partir de un único fichero. |
| ¿Por qué una imagen pequeña es mejor para desplegar? | Porque se descarga y arranca más deprisa y contiene menos software que pueda tener vulnerabilidades. |
| ¿Cuándo es mala idea desplegar directamente desde la rama principal? | Cuando no hay pruebas ni aprobación previas, porque cualquier cambio roto llega a producción sin filtro. |

## Copias y monitorización

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué una copia que nunca se ha restaurado no sirve de nada? | Porque no se sabe si el fichero se puede leer ni cuánto tarda la restauración, y el primer intento real suele llegar en plena avería. |
| ¿Qué mide el objetivo de punto de recuperación? | Cuántos datos, medidos en tiempo, se pueden perder como máximo desde la última copia válida. |
| ¿Cuándo hacer copias completas y cuándo incrementales? | Completas si el volumen es pequeño o para empezar una cadena, e incrementales para reducir tiempo y espacio cada día. |
| ¿Por qué guardar una copia fuera del mismo servidor? | Porque un fallo de disco, un ransomware o un error del operador afectarían a la vez al original y a la copia. |
| ¿Qué hace un registro estructurado? | Guarda cada evento como campos con nombre, lo que permite filtrarlo y agregarlo sin interpretar texto libre. |
| ¿Por qué una alerta por CPU (unidad central de procesamiento) al 80 por ciento genera ruido? | Porque salta en picos normales que no afectan a nadie y acaba ignorándose, así que conviene alertar sobre el síntoma que nota el usuario. |
| ¿Cuándo medir la disponibilidad desde fuera del servidor? | Siempre que se quiera saber lo que ve el usuario, porque un proceso puede estar vivo y responder mal o no responder. |
| ¿Qué hace un chequeo de disponibilidad? | Pide una URL a intervalos regulares desde fuera y registra si responde a tiempo y con el código esperado. |
| ¿Por qué el percentil 95 dice más que la media de latencia? | Porque la media oculta a los usuarios más lentos, y el percentil muestra cuánto tarda la experiencia peor habitual. |

## Rendimiento

| Pregunta | Respuesta |
| --- | --- |
| ¿Cuándo una caché del navegador no basta? | Cuando el recurso cambia con frecuencia, porque sin validación el navegador puede servir una copia vieja durante todo el plazo de caducidad. |
| ¿Por qué usar una red de distribución de contenido? | Porque sirve el contenido desde nodos cercanos al usuario, lo que reduce la latencia y descarga al servidor de origen. |
| ¿Qué hace la compresión Brotli o gzip? | Reduce el tamaño de las respuestas de texto antes de enviarlas, a cambio de un poco de CPU. |
| ¿Por qué indicar el ancho y el alto de una imagen? | Porque el navegador reserva su espacio antes de cargarla, y el texto no salta al llegar. |
| ¿Cuándo conviene precargar un recurso? | Cuando se sabe que se necesitará pronto y está en la ruta crítica, como una fuente o la imagen principal. |
| ¿Qué mide una prueba de carga? | Cómo responde el sistema ante un escenario de usuarios concurrentes, con tiempos, errores y punto de saturación. |
| ¿Por qué una prueba de carga corta no permite concluir nada? | Porque no muestra colas, saturación ni variaciones en el tiempo, así que hacen falta un escenario realista y una duración suficiente. |
| ¿Cuándo usar font-display con el valor swap? | Cuando el texto debe verse enseguida con una fuente de respaldo, aunque cambie un instante después. |
| ¿Por qué importa la prioridad de los recursos? | Porque el navegador decide el orden de descarga, y un script bloqueante retrasa el pintado de todo lo demás. |

## Git y documentación

| Pregunta | Respuesta |
| --- | --- |
| ¿Cuándo usar rebase y cuándo fusionar? | Rebase para reordenar commits locales que aún no se han compartido, y fusionar cuando la rama es pública y no conviene reescribir su historia. |
| ¿Por qué no hacer rebase de una rama compartida? | Porque obliga a los demás a reconciliar historias distintas y puede hacer perder trabajo ajeno. |
| ¿Qué hace git tag? | Señala un commit con un nombre fijo, normalmente una versión. |
| ¿Por qué usar etiquetas anotadas para publicar versiones? | Porque guardan autor, fecha y mensaje, y describen mejor una publicación que una etiqueta ligera. |
| ¿Cuándo escribir un mensaje de commit con cuerpo? | Cuando el cambio necesita explicar por qué se hizo, porque el diff ya muestra qué cambió. |
| ¿Qué hace un gancho pre-commit? | Ejecuta una comprobación antes de registrar el commit y puede rechazarlo si falla. |
| ¿Por qué el README es el punto de entrada del proyecto? | Porque responde en pocas líneas qué es, cómo se instala y dónde seguir leyendo. |
| ¿Cuándo escribir un registro de decisiones? | Cuando se toma una elección difícil de revertir, para que quien llegue después entienda el motivo y no la repita sin querer. |
| ¿Por qué separar el manual de la referencia de API (interfaz de programación de aplicaciones)? | Porque el manual enseña a completar tareas en orden y la referencia describe cada elemento, y mezclarlos impide encontrar lo que se busca. |

[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
