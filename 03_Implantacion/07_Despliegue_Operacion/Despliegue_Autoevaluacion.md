---
title: "Despliegue y operación · Autoevaluación"
description: "Cincuenta preguntas de cuatro opciones sobre redes, HTTP, Linux, TLS, despliegue, copias, rendimiento y Git, con claves que explican cada error para repasar."
section: implantacion
unit: despliegue
unit_n: 7
kind: autoevaluacion
order: 60
revision: 2026-11
estado: borrador
tags:
  - despliegue
  - tls
  - monitorizacion
  - autoevaluacion
---

# Despliegue y operación · Autoevaluación

Cincuenta preguntas de cuatro opciones, agrupadas por tema. Solo una opción es correcta en cada pregunta. Responde sin mirar el técnico, anota tus aciertos y compara al final con las claves y la tabla de puntuación.

## Redes y DNS

**1.** Quieres que `blog.ejemplo.es` sea un alias de `ejemplo.hosting.net`, de modo que, si el proveedor cambia su IP (protocolo de Internet), no tengas que tocar tu zona. ¿Qué registro usas?

- a) Un registro A con la IP actual del proveedor.
- b) Un registro MX (intercambio de correo) que apunte a `ejemplo.hosting.net`.
- c) Un registro CNAME (nombre canónico) de `blog.ejemplo.es` a `ejemplo.hosting.net`.
- d) Un registro TXT con el nombre del proveedor.

**2.** Cambias la IP de `www.ejemplo.es`, cuyo registro A tiene un TTL (tiempo de vida) de 86400 segundos. ¿Qué puede ocurrir?

- a) Algunos usuarios seguirán viendo la IP antigua hasta 24 horas después del cambio.
- b) Todos los servidores DNS (sistema de nombres de dominio) del mundo actualizan el registro en el mismo instante del cambio.
- c) Los navegadores ignoran el TTL y consultan siempre al servidor de origen.
- d) El TTL controla la caducidad del certificado TLS (seguridad de la capa de transporte), así que el sitio cae a las 24 horas.

**3.** Un resolvedor recursivo busca `www.ejemplo.es` sin tener nada en caché. ¿En qué orden consulta la jerarquía?

- a) `.es`, después la raíz y, por último, el servidor de `ejemplo.es`.
- b) El registro MX de `ejemplo.es`, después la raíz y el servidor de `.es`.
- c) Solo el servidor web de `www.ejemplo.es`, sin consultar a nadie más.
- d) La raíz, después el servidor de `.es` y, por último, el servidor autoritativo de `ejemplo.es`.

**4.** Consultas dos registros con `dig`:

```text
$ dig +noall +answer ejemplo.es MX
ejemplo.es.      3600  IN  MX  10 mail.ejemplo.es.
$ dig +noall +answer www.ejemplo.es A
www.ejemplo.es.  300   IN  A   203.0.113.25
```

¿Qué servidor recibe el correo de `ejemplo.es` y cuánto puede guardarse en caché la IP de `www`?

- a) `mail.ejemplo.es`, y la IP de `www` puede guardarse 3600 segundos.
- b) `mail.ejemplo.es`, y la IP de `www` puede guardarse 300 segundos.
- c) `203.0.113.25` recibe el correo, y la IP de `www` puede guardarse 10 segundos.
- d) `mail.ejemplo.es`, y la IP de `www` no se guarda en caché porque es un registro A.

**5.** ¿Qué registro TXT se usa habitualmente para declarar qué servidores pueden enviar correo en nombre de un dominio?

- a) Un TXT con la directiva SPF (marco de políticas del remitente).
- b) Un registro NS (servidor de nombres) con los servidores de correo.
- c) Un CNAME con la lista de remitentes autorizados.
- d) Un registro PTR (puntero) con el nombre del dominio.

**6.** ¿Qué es una zona desmilitarizada (DMZ) en la arquitectura de una red?

- a) Una red interna sin cortafuegos, donde todos los equipos se ven entre sí.
- b) Un túnel cifrado que permite el acceso remoto de los teletrabajadores.
- c) Un conjunto de servidores DNS replicados para repartir la carga.
- d) Un segmento aislado por cortafuegos que aloja los servicios accesibles desde internet.

**7.** Un equipo de la oficina no alcanza el servidor de copias. Ejecuta:

```text
$ ping -c 2 10.20.0.1
2 packets transmitted, 2 received, 0% packet loss
$ ping -c 2 10.20.0.15
From 10.20.0.1 icmp_seq=1 Destination Host Unreachable
2 packets transmitted, 0 received, +2 errors, 100% packet loss
```

¿Cuál es la conclusión más sólida?

- a) La tarjeta de red del equipo está averiada, porque el ping al destino falla.
- b) El destino 10.20.0.15 no responde en la red local, pero el equipo y la pasarela funcionan.
- c) El fallo es de DNS, porque el servidor de copias no se resuelve por nombre.
- d) El puerto 80 del servidor está cerrado, porque ping no llega a la aplicación.

## HTTP

**8.** ¿Qué código de estado indica que un recurso se ha movido de forma permanente y que los clientes deben usar la nueva URL (localizador uniforme de recursos)?

- a) 302 Found
- b) 307 Temporary Redirect
- c) 301 Moved Permanently
- d) 404 Not Found

**9.** Un cliente envía dos veces `PUT /pedidos/42` con el mismo cuerpo. ¿Qué afirma correctamente la semántica de HTTP (protocolo de transferencia de hipertexto)?

- a) PUT crea un pedido nuevo en cada envío, así que habrá duplicados.
- b) La segunda petición se rechaza con 409 por ser una repetición.
- c) PUT no admite cuerpo, así que la segunda petición no cambia nada.
- d) El estado final es el mismo tras una o dos peticiones, porque PUT es idempotente.

**10.** Recibes esta respuesta:

```text
HTTP/1.1 200 OK
Set-Cookie: sesion=abc123; Path=/; HttpOnly; Secure; SameSite=Lax
```

¿Qué protege el atributo `HttpOnly`?

- a) Impide que JavaScript lea la cookie mediante `document.cookie`, lo que dificulta robarla con un XSS (secuencias de comandos entre sitios).
- b) Obliga a enviar la cookie solo por HTTPS (HTTP sobre TLS).
- c) Impide que la cookie viaje en peticiones originadas desde otros sitios.
- d) Hace que la cookie caduque al cerrar el navegador.

**11.** ¿Qué aporta HTTP/2 frente a HTTP/1.1?

- a) Usa UDP (protocolo de datagramas de usuario) en lugar de TCP (protocolo de control de transmisión), así que siempre es más rápido.
- b) Multiplexa varias peticiones sobre una misma conexión TCP y comprime las cabeceras.
- c) Sustituye las cabeceras por un cuerpo binario sin metadatos.
- d) Cambia los métodos GET y POST por otros nuevos.

**12.** Una imagen se pide dos veces. Esta es la respuesta de la primera visita:

```text
HTTP/1.1 200 OK
Cache-Control: no-cache
ETag: "7f3a"
```

En la segunda visita, ¿qué hace el navegador con esa imagen?

- a) La usa sin preguntar al servidor durante un año.
- b) No la guarda, porque `no-cache` significa no almacenar.
- c) La descarga de nuevo completa, sin mirar la ETag.
- d) La guarda, pero la revalida: envía `If-None-Match` y, si no cambió, recibe 304.

**13.** Un formulario de pago hace POST y, al recargar la página de confirmación, el navegador pide reenviar los datos. ¿Qué patrón lo evita?

- a) Cambiar POST por PUT, porque PUT es idempotente.
- b) Responder con 500 para que el cliente reintente con cuidado.
- c) Responder al POST con 303 y redirigir a una página que se pide con GET (patrón PRG).
- d) Desactivar la caché con `no-store` para que el navegador no reenvíe nada.

## Linux y servidores

**14.** Un fichero tiene permisos `-rw-r-----`, propietario `www-data` y grupo `adm`. ¿Quién puede leerlo?

- a) El propietario www-data, con lectura y escritura, y los miembros del grupo adm, con lectura. Nadie más.
- b) Todos los usuarios, porque el permiso de grupo se extiende a los demás.
- c) Nadie, porque el propietario no tiene permiso de lectura.
- d) Solo el grupo adm, porque el propietario no tiene permiso de ejecución.

**15.** Tras un reinicio, nginx no arranca:

```text
$ systemctl status nginx
   Active: failed (Result: exit-code)
$ journalctl -u nginx -n 1
nginx[4121]: nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)
```

¿Cuál es la causa más probable y qué comprobación sigue?

- a) El certificado está caducado; hay que renovarlo con certbot.
- b) El disco está lleno; hay que borrar registros antiguos.
- c) Otro proceso ya usa el puerto 80; buscarlo con `ss -ltnp` y liberarlo o cambiar el puerto.
- d) La unidad no existe; hay que reinstalar el paquete de nginx.

**16.** ¿Qué comando muestra los errores del servicio nginx de la última hora?

- a) `tail -f /etc/nginx/nginx.conf`
- b) `systemctl enable nginx`
- c) `ps aux | grep nginx`
- d) `journalctl -u nginx --since "1 hour ago" -p err`

**17.** ¿Qué mecanismo programa una tarea diaria a las 03:00 en un Linux con systemd, con registro y dependencias?

- a) Un script con un bucle `sleep` lanzado al arrancar.
- b) Un timer de systemd que activa el servicio de copia a esa hora.
- c) Ejecutar la copia a mano cada noche desde una sesión SSH (shell seguro).
- d) Añadir la tarea al fichero `/etc/passwd`.

**18.** Un servicio web ha sido comprometido. ¿Qué configuración limita más el daño?

- a) Ejecutar la aplicación como root, para evitar errores de permisos.
- b) Dar permisos 777 al directorio de subidas, para que nunca falle la escritura.
- c) Ejecutar el proceso con un usuario de servicio sin privilegios y sin acceso de inicio de sesión.
- d) Desactivar los registros, para ahorrar espacio en disco.

**19.** Esta es la configuración del sitio:

```text
server {
    listen 80;
    server_name ejemplo.es;
    root /var/www/ejemplo;

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
    }
}
```

Llega una petición a `/api/usuarios`. ¿Qué ocurre?

- a) nginx la reenvía al proceso que escucha en 127.0.0.1:3000 y devuelve su respuesta.
- b) nginx sirve un fichero de `/var/www/ejemplo/api/usuarios`.
- c) nginx responde 404, porque `/api` no existe dentro de `root`.
- d) nginx responde con una redirección 301 hacia 127.0.0.1:3000.

**20.** Un formulario de subida devuelve 413 Request Entity Too Large con archivos de 5 MB. ¿Qué directiva hay que revisar?

- a) `keepalive_timeout`
- b) `worker_processes`
- c) `gzip on`
- d) `client_max_body_size`

## TLS y seguridad

**21.** ¿Cuándo acepta un navegador un certificado TLS como válido para un sitio?

- a) Cuando está cifrado con la clave pública del servidor.
- b) Cuando la cadena llega a una autoridad de confianza, el nombre coincide y la fecha es válida.
- c) Cuando se generó en el mismo servidor, porque el propio administrador lo firma.
- d) Cuando su clave tiene más de 2048 bits, sea cual sea el dominio.

**22.** Compruebas el certificado de un sitio:

```text
$ openssl x509 -in cert.pem -noout -dates
notBefore=Jul 14 00:00:00 2026 GMT
notAfter=Oct 12 23:59:59 2026 GMT
```

Hoy es 28 de noviembre de 2026. ¿Qué ocurre y qué haces?

- a) El sitio sigue cifrado, así que el navegador lo acepta sin avisar.
- b) Basta con reiniciar nginx, porque el reinicio recarga las fechas del certificado.
- c) Se borran las cookies del sitio, porque el certificado está guardado en ellas.
- d) El navegador muestra un error de fecha de certificado; hay que renovarlo y revisar el temporizador de renovación.

**23.** ¿Qué indica la cabecera `Strict-Transport-Security: max-age=31536000; includeSubDomains`?

- a) Que el navegador usará HTTPS con el dominio y sus subdominios durante un año, sin intentar HTTP.
- b) Que el servidor redirige siempre a la versión con `www`.
- c) Que las cookies del sitio se cifran de extremo a extremo.
- d) Que el certificado se renueva automáticamente cada año.

**24.** La página envía `Content-Security-Policy: script-src 'self'` y contiene `<script>alert(1)</script>` en línea. ¿Qué ocurre?

- a) Se ejecuta, porque `'self'` permite todo el código del mismo origen.
- b) Se ejecuta, porque `script-src` solo afecta a las hojas de estilo.
- c) El navegador lo bloquea y lo registra en la consola como violación de la política.
- d) El servidor devuelve 403 y no llega a cargar la página.

**25.** ¿Qué cabecera impide que el navegador adivine el tipo MIME (tipos de medios de Internet) de una respuesta?

- a) `X-Frame-Options: DENY`
- b) `X-Content-Type-Options: nosniff`
- c) `Referrer-Policy: no-referrer`
- d) `Permissions-Policy: camera=()`

**26.** Una auditoría señala que el sitio, aunque usa HTTPS, acepta TLS 1.0. ¿Qué cambio lo corrige?

- a) Cambiar el puerto 443 por el 8443.
- b) Añadir cifrados antiguos para mantener la compatibilidad con clientes viejos.
- c) Quitar la redirección de HTTP a HTTPS.
- d) Dejar `ssl_protocols TLSv1.2 TLSv1.3;` y desactivar TLSv1 y TLSv1.1.

**27.** Un servidor usa Let's Encrypt con certbot. ¿Qué garantiza la renovación automática?

- a) Un timer o una tarea que ejecuta `certbot renew`, que solo renueva los certificados cerca de caducar.
- b) Renovar a mano cuando el navegador avisa del error.
- c) Un certificado de diez años, que Let's Encrypt emite por defecto.
- d) La validez fijada en la configuración de nginx.

## Despliegue y contenedores

**28.** ¿Cuál es la diferencia entre imagen y contenedor?

- a) El contenedor es una imagen comprimida que se guarda en disco.
- b) Son lo mismo, con distinto nombre según el motor (Docker o Podman).
- c) La imagen es una plantilla inmutable por capas; el contenedor es una instancia en ejecución creada a partir de ella.
- d) La imagen contiene los datos del usuario y el contenedor solo el código.

**29.** Revisas este Dockerfile:

```text
FROM node:26-alpine
WORKDIR /app
COPY . .
RUN npm ci
USER node
CMD ["node", "server.js"]
```

¿Qué problema tiene?

- a) `USER node` hace que el proceso se ejecute como root.
- b) Copiar todo el código antes de `npm ci` invalida la caché de dependencias en cada cambio; conviene copiar antes `package.json` y `package-lock.json`.
- c) La forma JSON (notación de objetos de JavaScript) de `CMD` impide que el contenedor arranque.
- d) La imagen `alpine` no puede ejecutar Node.

**30.** Un contenedor de PostgreSQL pierde los datos cada vez que se recrea. ¿Qué falta?

- a) Más memoria en el host.
- b) Un puerto publicado adicional.
- c) Una variable de entorno con la versión de PostgreSQL.
- d) Un volumen con nombre montado en el directorio de datos de PostgreSQL.

**31.** ¿Qué práctica permite volver a la versión anterior en segundos?

- a) Desplegar artefactos versionados e inmutables y apuntar el tráfico a la versión anterior, por ejemplo con blue-green.
- b) Sobrescribir la carpeta de la aplicación y restaurar desde la papelera si falla.
- c) Editar el código en producción y deshacer con `git reset`.
- d) Esperar a que el usuario comunique el error.

**32.** Vas a renombrar la columna `nombre` a `nombre_completo` sin tiempo de caída. Durante el despliegue conviven dos versiones de la aplicación. ¿Qué orden de cambios es seguro?

- a) Eliminar `nombre` antes del despliegue, para no tener dos esquemas.
- b) Desplegar primero la aplicación que lee `nombre_completo` y crear la columna después.
- c) Añadir `nombre_completo`, escribir en ambas columnas, migrar los datos y retirar `nombre` en una versión posterior.
- d) Ejecutar la migración en cada instancia al arrancar, sin control.

**33.** ¿Dónde conviene guardar la contraseña de la base de datos en un despliegue con contenedores?

- a) En una instrucción `ENV` del Dockerfile, así viaja con la imagen.
- b) En una variable de entorno o un secreto montado, inyectado por el despliegue y ausente de la imagen y del repositorio.
- c) En un fichero `.env` versionado en Git, para que todo el equipo lo tenga.
- d) En una constante del código, para que nunca se pierda.

## Copias y monitorización

**34.** Una copia diaria se guarda en el mismo disco que los datos. ¿Cuál es el riesgo principal?

- a) Un fallo de disco se lleva datos y copia a la vez; la regla 3-2-1 pide al menos una copia fuera del equipo.
- b) La copia tarda demasiado para ser útil.
- c) Las copias diarias ocupan demasiado espacio en el contenedor.
- d) El cifrado no se puede aplicar a copias que están en el mismo disco.

**35.** En un plan de recuperación aparece «RTO de 4 horas». ¿Qué significa?

- a) La cantidad máxima de datos que se pueden perder.
- b) La frecuencia con la que se hace la copia.
- c) El tiempo de espera de la conexión a la base de datos.
- d) El tiempo máximo aceptable para volver a dar servicio tras un fallo.

**36.** Una copia se hace cada noche, pero nunca se ha restaurado. ¿Qué afirmación es correcta?

- a) Si el proceso de copia termina sin error, la copia es válida.
- b) Una copia no restaurada no está verificada: hay que restaurarla en un entorno aparte, medir el tiempo y comprobar los datos.
- c) Basta comprobar que el fichero tiene un tamaño razonable.
- d) Las copias solo sirven contra errores humanos, no contra fallos de hardware.

**37.** Una alerta de CPU (unidad central de procesamiento) salta cada dos minutos porque, durante una carga de un minuto, la CPU supera el 81 por ciento. ¿Qué cambio es más sensato?

- a) Subir el umbral a 99 para que nunca suene.
- b) Desactivar la alerta, porque la CPU alta no es un problema.
- c) Alertar por duración sostenida y por impacto visible, como latencia o errores, en lugar de por picos.
- d) Enviar las alertas a un canal de correo que nadie revisa.

**38.** ¿Qué métrica describe mejor la latencia que vive un usuario?

- a) El percentil 95 o 99, porque la media oculta las peticiones lentas.
- b) La media, porque es más fácil de explicar.
- c) El número de peticiones por día.
- d) El porcentaje de uso del disco.

**39.** Este registro llega desde la aplicación:

```text
{"ts":"2026-11-28T10:04:12Z","level":"error","route":"/pedidos","status":500,"ms":812,"req_id":"a1f9"}
```

Frente a una línea de texto libre como «Error al crear pedido», ¿qué ventaja tiene este formato?

- a) Siempre ocupa menos espacio en disco.
- b) Sustituye la necesidad de un identificador de petición.
- c) Evita registrar los errores del servidor.
- d) Permite filtrar y agregar por campo (ruta, estado, latencia) sin expresiones regulares.

## Rendimiento

**40.** ¿Qué cabecera permite que un recurso estático con nombre versionado se reutilice desde la caché del navegador durante un año, sin revalidar?

- a) `Content-Type: image/png`
- b) `Accept-Language: es-ES`
- c) `Cache-Control: max-age=31536000, immutable`
- d) `Set-Cookie: v=1`

**41.** Una imagen de 4 MB se muestra en una tarjeta de 300 píxeles de ancho. ¿Qué mejora más el rendimiento percibido en móvil?

- a) Subir la resolución para que se vea más nítida.
- b) Servir una versión del tamaño mostrado, en formato moderno, con `srcset` o `picture`.
- c) Añadir una hoja de estilos específica para la imagen.
- d) Cambiar la imagen a GIF animado, porque así carga antes.

**42.** Una página carga una fuente desde un CDN (red de distribución de contenidos) y el texto queda oculto durante dos segundos. ¿Qué cambio reduce ese bloqueo?

- a) Usar tres fuentes distintas, para tener alternativas.
- b) Cargar la hoja de estilos con `@import` dentro de otra hoja.
- c) Desactivar la compresión de la fuente, para que llegue antes.
- d) Declarar `font-display: swap`, para mostrar el texto con una fuente de respaldo mientras llega la fuente.

**43.** ¿Qué gana un sitio al usar una red de distribución de contenido (CDN)?

- a) Sirve el contenido desde nodos cercanos al usuario, con menos latencia y menos peticiones al origen.
- b) Cifra los datos de la base de datos del sitio.
- c) Sustituye al certificado TLS del sitio.
- d) Elimina la necesidad de cabeceras de caché en el origen.

**44.** Recibes esta respuesta a una petición con `Accept-Encoding: gzip, br`:

```text
HTTP/1.1 200 OK
Content-Encoding: br
Content-Length: 41210
Vary: Accept-Encoding
```

¿Qué indica `Vary: Accept-Encoding`?

- a) Que el cliente debe enviar siempre `br` en su petición.
- b) Que el fichero está en Brotli sin comprimir.
- c) Que la respuesta depende de Accept-Encoding, así que las cachés deben guardar variantes separadas.
- d) Que el navegador ignorará la caché con esa respuesta.

**45.** Una prueba de carga con 200 usuarios concurrentes da un p50 de 120 ms, un p95 de 180 ms y un p99 de 2400 ms. ¿Qué conclusión es la más defendible?

- a) El sistema aguanta la carga, porque la mediana es baja.
- b) La mayoría de peticiones va bien, pero una cola de peticiones se degrada; hay que investigarla antes de afirmar que el sistema aguanta.
- c) La prueba no vale, porque el p99 no es una métrica estándar.
- d) Hay que duplicar servidores, porque la cola siempre indica falta de hardware.

## Git y documentación

**46.** ¿Qué hace `git rebase` sobre una rama que ya está publicada y que otras personas usan?

- a) Reescribe commits, lo que obliga a forzar el push y deja a otros con historias divergentes; por eso no se rebasa una rama compartida.
- b) Borra las ramas locales que no se usan.
- c) Crea un commit de fusión, igual que `merge`.
- d) Cambia el autor de todos los commits a la persona que ejecuta el comando.

**47.** Al integrar una rama aparece este resultado:

```text
$ git merge feature
Auto-merging config.yml
CONFLICT (content): Merge conflict in config.yml
Automatic merge failed; fix conflicts and then commit the result.
```

¿Qué pasos siguen?

- a) `git merge --abort` y después `git push --force` para aplicar la rama.
- b) `git checkout --theirs .` sin revisar el fichero, para ir más rápido.
- c) `git stash` y seguir trabajando, porque así el conflicto desaparece.
- d) Editar `config.yml` para resolver las marcas `<<<<<<<`, `=======` y `>>>>>>>`, después `git add config.yml` y `git commit`.

**48.** ¿Cuál de estos mensajes de commit es el mejor?

- a) `cambios`
- b) `Evita el doble envío del formulario de pago al pulsar dos veces`
- c) `WIP: varias cosas, subo todo`
- d) `Arreglado, funciona en mi máquina`

**49.** ¿Qué documento registra por qué se eligió PostgreSQL frente a MySQL para el proyecto?

- a) El README, porque describe el proyecto.
- b) La referencia de la API (interfaz de programación de aplicaciones), porque describe las interfaces.
- c) Un registro de decisiones de arquitectura (ADR).
- d) El manual de usuario, porque explica el producto.

**50.** Un manual describe la versión 2 del software, pero la aplicación ya va por la 3. ¿Qué principio se incumple?

- a) Las guías deben ser más extensas.
- b) La documentación debe publicarse solo en PDF (formato de documento portátil).
- c) El README debe incluir el historial completo de commits.
- d) La documentación debe versionarse junto con el software al que describe.

## Claves y explicaciones

1. **c)** Un CNAME es un alias, así que el nombre sigue funcionando si el proveedor cambia la IP. La a usa un A, que fija una dirección en lugar de seguir a otro nombre; la b confunde el sitio web con el correo, porque MX solo define servidores de correo; la d confunde texto con resolución, porque TXT guarda datos de verificación.
2. **a)** Los resolvedores guardan la respuesta hasta que caduca el TTL, así que pueden servir la IP antigua durante horas. La b supone una propagación instantánea, cuando en realidad solo existe caducidad de caché; la c supone que el navegador ignora el TTL, cuando lo respeta hasta caducar; la d mezcla DNS con TLS, porque el TTL no tiene relación con las fechas del certificado.
3. **d)** La búsqueda sube desde la raíz, que indica quién gestiona `.es`, hasta el servidor que responde por `ejemplo.es`. La a invierte el orden, cuando la búsqueda empieza en la raíz; la b confunde un tipo de registro (MX) con un nivel de la jerarquía; la c salta la jerarquía y confunde el destino con la autoridad que responde.
4. **b)** El MX apunta a `mail.ejemplo.es` y el registro A de `www` tiene TTL 300. La a mezcla los dos TTL, porque 3600 pertenece al MX; la c toma la preferencia 10 como TTL e identifica la IP web con el servidor de correo; la d supone que un registro A no se cachea, cuando todo registro lleva TTL.
5. **a)** Un TXT con SPF declara qué servidores pueden enviar correo para el dominio. La b usa NS, que delega zonas y no regula el correo (error: confundir delegación con autorización); la c usa CNAME, que no puede convivir con otros registros del mismo nombre ni sirve como lista (error: elegir un alias para una lista); la d usa PTR, que hace la resolución inversa de IP a nombre (error: invertir el sentido de la búsqueda).
6. **d)** La DMZ es un segmento separado de la red interna por cortafuegos, pensado para servicios que deben verse desde internet. La a describe lo contrario, una red interna sin filtro (error: suponer que el interior no necesita separación); la b confunde un mecanismo con una zona, porque una VPN (red privada virtual) es un túnel cifrado y no un segmento; la c confunde la zona con la redundancia de DNS, que replica servicios pero no los aísla.
7. **b)** La pasarela responde y el destino no, así que el origen y su pila de red funcionan y el problema está en 10.20.0.15 (apagado o fuera de esa red local). La a concluye que la tarjeta está rota, cuando la respuesta de la pasarela demuestra lo contrario; la c supone un fallo de DNS, pero la prueba usa una IP y no interviene la resolución de nombres; la d atribuye el fallo a un puerto cerrado, cuando ping usa ICMP (protocolo de mensajes de control de Internet) y no TCP.
8. **c)** El 301 indica redirección permanente, y el cliente debe usar la nueva URL a partir de ahora. La a usa 302, que es temporal (error: tratar una mudanza definitiva como provisional); la b usa 307, también temporal, y mantiene el método (error: confundir el método con la permanencia); la d indica que el recurso no existe y no redirige (error: tratar un recurso movido como inexistente).
9. **d)** PUT reemplaza el recurso en esa URL, así que repetirlo deja el mismo estado final: es idempotente. La a confunde PUT con POST, que crea recursos nuevos en cada envío; la b inventa un 409 obligatorio para repeticiones, cuando 409 solo indica conflicto de estado; la c afirma que PUT no admite cuerpo, cuando sí lo lleva.
10. **a)** `HttpOnly` oculta la cookie a `document.cookie`, así que un script inyectado mediante XSS no puede leerla. La b describe `Secure`, que limita el envío a HTTPS (error: atribuir a HttpOnly lo que hace Secure); la c describe `SameSite`, que controla el envío desde otros sitios (error: confundir la protección frente a CSRF con la lectura desde JavaScript); la d confunde la caducidad, que fijan `Expires` o `Max-Age`, con un atributo de seguridad.
11. **b)** HTTP/2 multiplexa varias peticiones sobre una misma conexión TCP y comprime las cabeceras con HPACK (compresión de cabeceras de HTTP/2). La a atribuye a HTTP/2 el transporte de HTTP/3, que usa QUIC sobre UDP (error: asignar a una versión el transporte de otra); la c cambia la codificación por la semántica, cuando HTTP/2 mantiene los mismos métodos, estados y cabeceras (error: confundir formato con significado); la d supone que cambian los métodos, cuando GET y POST siguen existiendo.
12. **d)** La copia se guarda, pero se revalida antes de usarla: el navegador envía `If-None-Match` con la ETag y, si nada cambió, recibe 304 sin cuerpo. La a supone que `no-cache` fija una vida útil, que es lo que hace `max-age` (error: confundir ambas directivas); la b describe `no-store`, que sí prohíbe guardar (error: confundir `no-cache` con `no-store`); la c descarga el cuerpo completo sin usar la ETag, que es justo lo que evita la validación (error: ignorar el mecanismo de revalidación).
13. **c)** Con PRG, el POST responde con 303 y el navegador pide la confirmación con GET, así que la recarga no repite el envío. La a cambia el verbo, cuando el problema es la recarga y no el método (error: atribuir al verbo lo que es de la navegación); la b convierte un fallo del servidor en comportamiento normal (error: usar un código de error como control de flujo); la d desactiva la caché, cuando la caché no provoca reenvíos de POST (error: buscar la causa en el lugar equivocado).
14. **a)** Con `-rw-r-----`, el propietario `www-data` tiene lectura y escritura, el grupo `adm` solo lectura y el resto nada. La b da lectura a todos, cuando la última tripleta está vacía (error: confundir el grupo con los demás); la c niega al propietario una lectura que sí tiene (error: ignorar la primera tripleta); la d confunde ejecución con lectura, cuando cada permiso es independiente (error: suponer que un permiso implica otro).
15. **c)** El registro dice que otro proceso ya ocupa el puerto 80, así que hay que localizarlo con `ss` y liberarlo o cambiar el puerto. La a atribuye el fallo al certificado, que no interviene en el bind (error: mezclar la capa de red con la de TLS); la b supone un problema de disco, cuando el mensaje habla de dirección en uso (error: buscar la causa en un síntoma que no aparece); la d pide reinstalar, cuando la unidad existe y ya arrancó (error: reinstalar sin diagnosticar).
16. **d)** `journalctl` filtra por unidad, tiempo y prioridad, que es lo que hace falta para ver solo los errores recientes. La a abre la configuración en lugar del registro (error: confundir configurar con observar); la b habilita el arranque automático y no muestra nada (error: confundir habilitar con diagnosticar); la c lista procesos y no errores (error: confundir estado con historia).
17. **b)** Un timer de systemd activa el servicio a la hora indicada y deja el resultado en el journal, con dependencias y control de estado. La a reinventa un planificador que no deja historial ni sobrevive bien a reinicios (error: improvisar un cron casero); la c depende de una persona, que es justo lo que hay que evitar (error: confiar en la memoria humana); la d usa `/etc/passwd`, que guarda cuentas y no tareas (error: confundir la base de cuentas con la de planificación).
18. **c)** Un proceso sin privilegios y sin acceso de inicio de sesión hereda poco poder si alguien logra entrar. La a ejecuta como root, así que el compromiso hereda todo el sistema (error: sacrificar la seguridad por comodidad); la b da permisos 777, que permiten escribir y ejecutar a cualquiera (error: resolver un problema de permisos abriéndolos); la d apaga los registros, que son la forma de detectar el ataque (error: eliminar la visibilidad para ahorrar espacio).
19. **a)** Con `location /api/` y `proxy_pass`, nginx reenvía la petición al proceso de `127.0.0.1:3000` y devuelve su respuesta. La b supone que lee del disco, cuando `proxy_pass` no toca el sistema de ficheros (error: confundir proxy inverso con servidor estático); la c aplica `root` a una ruta que ya tiene proxy (error: ignorar que la directiva `location` decide primero); la d supone una redirección, cuando el cliente nunca ve la IP interna (error: confundir proxy con redirección).
20. **d)** El límite por defecto del cuerpo de una petición en nginx es 1 MB, y `client_max_body_size` lo ajusta. La a toca `keepalive_timeout`, que solo controla conexiones inactivas (error: confundir tiempo de conexión con tamaño de carga); la b cambia `worker_processes`, que es concurrencia (error: atribuir a la capacidad un límite de tamaño); la c activa la compresión, que no limita lo que se sube (error: confundir comprimir la respuesta con aceptar la subida).
21. **b)** El navegador acepta el certificado si la cadena llega a una autoridad de confianza, el nombre coincide y la fecha es válida. La a supone que el cifrado con la clave pública basta, cuando la confianza viene de la cadena de firma (error: confundir cifrar con identificar); la c acepta un certificado autofirmado sin cadena de confianza (error: confiar en uno mismo); la d usa el tamaño de la clave como prueba de identidad, que no dice nada sobre el nombre (error: confundir robustez con identidad).
22. **d)** La fecha de fin ya pasó, así que el navegador muestra un error de fecha (en Chrome, `ERR_CERT_DATE_INVALID`) y hay que renovar y revisar el temporizador. La a supone que el cifrado compensa, cuando una identidad caducada no es verificable (error: confundir cifrado con autenticación); la b supone que reiniciar basta, pero el fichero sigue caducado (error: tratar la recarga como renovación); la c atribuye el problema a las cookies (error: confundir el certificado con el almacenamiento del cliente).
23. **a)** HSTS (seguridad estricta de transporte HTTP) indica al navegador que use HTTPS con el dominio y sus subdominios durante un año. La b supone que HSTS ordena una redirección, cuando eso es una configuración del servidor (error: atribuir al cliente una redirección del servidor); la c confunde HSTS con el atributo `Secure` de las cookies (error: mezclar dos mecanismos distintos); la d atribuye a HSTS la renovación de certificados (error: confundir la política de transporte con la gestión del certificado).
24. **c)** Con `script-src 'self'`, el navegador no ejecuta scripts en línea y lo notifica en la consola como violación de CSP (política de seguridad de contenidos). La a supone que `'self'` permite cualquier código, cuando el script en línea no tiene URL de origen (error: confundir origen con contenido); la b supone que `script-src` solo afecta a estilos (error: confundir directivas); la d supone que el servidor responde 403, cuando la política la aplica el navegador (error: confundir una política de cliente con control de acceso).
25. **b)** `nosniff` impide que el navegador adivine el tipo de un recurso y le obliga a respetar `Content-Type`. La a usa `X-Frame-Options`, que controla la incrustación en marcos (error: confundir clickjacking con tipos MIME); la c usa `Referrer-Policy`, que controla qué origen se envía (error: confundir privacidad con tipos de contenido); la d usa `Permissions-Policy`, que restringe APIs como la cámara (error: asignar a esta cabecera el control de tipos).
26. **d)** Desactivar TLSv1 y TLSv1.1 y dejar solo TLS 1.2 y 1.3 es el cambio que corrige el protocolo. La a cambia el puerto, cuando el puerto no determina la versión (error: resolver un problema de protocolo con un cambio de transporte); la b añade cifrados antiguos, que amplían la superficie de ataque (error: confundir compatibilidad con seguridad); la c quita la redirección, que rompe HTTP a HTTPS sin tocar el protocolo (error: arreglar un fallo con otro).
27. **a)** Certbot instala un timer o una tarea que ejecuta `certbot renew`, y solo renueva los certificados cerca de caducar. La b espera al aviso del navegador, que llega cuando el sitio ya falla (error: usar el síntoma como alarma); la c supone certificados de diez años, cuando Let's Encrypt emite de noventa días (error: confundir validez con renovación); la d atribuye a nginx una validez que fija la autoridad certificadora (error: buscar en el servidor web lo que decide la CA).
28. **c)** La imagen es una plantilla inmutable por capas, y el contenedor es una instancia en ejecución creada a partir de ella. La a invierte el par, porque lo comprimido en disco es la imagen (error: confundir el contenedor con su plantilla); la b trata dos conceptos distintos como sinónimos (error: confundir motores con conceptos); la d invierte los papeles, porque los datos persistentes van en volúmenes (error: asignar a la imagen lo que pertenece al contenedor).
29. **b)** Al copiar todo el código antes de `npm ci`, cualquier cambio invalida la capa de dependencias y la instalación se repite en cada build; conviene copiar antes `package.json` y `package-lock.json`. La a afirma que `USER node` da root, cuando reduce privilegios (error: confundir el usuario de ejecución con root); la c afirma que la forma JSON de `CMD` impide el arranque, cuando es la forma recomendada (error: confundir sintaxis con fallo); la d rechaza la base `alpine` por su nombre, cuando sí ejecuta Node (error: juzgar una imagen por su nombre).
30. **d)** Un volumen con nombre montado en el directorio de datos conserva la información aunque el contenedor se recree. La a aumenta la memoria, que no persiste nada (error: confundir rendimiento con almacenamiento); la b añade un puerto, que afecta a la conexión y no al disco (error: atribuir al acceso lo que es del almacenamiento); la c cambia la versión por variable, que no decide dónde se guardan los datos (error: confundir configuración con persistencia).
31. **a)** Si cada versión es un artefacto inmutable, volver atrás es apuntar el tráfico a la anterior, que sigue intacta. La b sobrescribe la carpeta, lo que destruye la versión anterior (error: suponer que la copia está en la papelera); la c edita en producción, con cambios que no quedan en ningún artefacto (error: confiar en un historial que no corresponde al despliegue); la d espera al usuario, que no es una estrategia de reversión (error: usar el aviso como plan).
32. **c)** Primero se expande el esquema sin romper nada, después se migran los datos y, en una versión posterior, se retira la columna antigua. La a borra la columna antes del despliegue, y la versión vieja de la aplicación la sigue leyendo (error: olvidar que conviven dos versiones); la b despliega una aplicación que depende de una columna que aún no existe (error: depender de un esquema inexistente); la d ejecuta la migración en cada instancia sin control, lo que crea carreras entre instancias (error: confundir migrar con ejecutar en cada arranque).
33. **b)** El secreto entra por una variable de entorno o un fichero montado, inyectado por el despliegue y fuera de la imagen y del repositorio. La a la fija con `ENV` en el Dockerfile, que queda registrada en las capas de la imagen (error: confundir configuración con secreto); la c la publica en un `.env` versionado, que queda en el historial de Git (error: publicar el secreto con el código); la d la deja en el código, que cualquiera que lea el repositorio puede ver (error: confundir disponibilidad con confidencialidad).
34. **a)** Un fallo de disco se lleva datos y copia a la vez, y la regla 3-2-1 pide al menos una copia fuera del equipo. La b habla de velocidad, que no es el riesgo principal (error: tratar la conveniencia como riesgo); la c habla de espacio, que se gestiona aparte (error: confundir coste con fallo de diseño); la d asocia el cifrado a la ubicación, cuando no depende del disco (error: vincular dos propiedades independientes).
35. **d)** RTO (objetivo de tiempo de recuperación) es el tiempo máximo aceptable para volver a dar servicio tras un fallo. La a describe el RPO (objetivo de punto de recuperación), los datos que se pueden perder (error: confundir RTO con RPO); la b describe la frecuencia de copia, que determina el RPO y no el tiempo de recuperación (error: confundir frecuencia con tiempo de recuperación); la c describe un timeout técnico, que no es un objetivo de negocio (error: confundir un parámetro de conexión con un objetivo).
36. **b)** Una copia no restaurada no está verificada: hay que restaurarla en un entorno aparte, medir el tiempo y comprobar los datos. La a supone que acabar sin error basta, cuando el proceso de copia no prueba que los datos se restauren (error: confundir ejecutar con restaurar); la c valida por tamaño, que no demuestra consistencia (error: medir lo fácil en lugar de lo que importa); la d limita la utilidad de la copia a un tipo de fallo, cuando también sirve para fallos de hardware (error: sobrerrestringir el alcance).
37. **c)** Un umbral que salta por picos de un minuto genera ruido; conviene alertar por duración sostenida y por impacto en latencia o errores. La a sube el umbral a 99, lo que anula la alerta (error: silenciar en lugar de diagnosticar); la b desactiva la alerta, y con ella el riesgo que vigilaba (error: eliminar la señal junto con el ruido); la d cambia el canal sin cambiar el criterio, así que el ruido sigue igual (error: mover el problema en lugar de resolverlo).
38. **a)** La media esconde las peticiones lentas, mientras que el percentil 95 o 99 muestra cómo vive la cola de usuarios. La b elige la media por sencillez, aunque la mayoría la arrastra y oculta la cola (error: sacrificar el dato por la comodidad); la c mide volumen de peticiones, que no es latencia (error: confundir carga con rapidez); la d mide disco, que es un recurso y no una experiencia (error: confundir causa con efecto).
39. **d)** Con campos separados se puede filtrar y agrupar por `route` o `status` sin expresiones regulares. La a supone que siempre ocupa menos, cuando suele ocupar más (error: suponer ventajas de tamaño sin medir); la b dice que sustituye al identificador, cuando `req_id` precisamente permite correlacionar (error: confundir formato con correlación); la c supone que evita registrar errores, cuando el JSON también los registra (error: atribuir al formato lo que depende del contenido).
40. **c)** `Cache-Control` con `max-age` largo e `immutable` permite reutilizar el recurso sin revalidar durante ese tiempo. La a elige `Content-Type`, que describe el formato y no la caché (error: confundir tipo con política); la b elige `Accept-Language`, que negocia el idioma (error: confundir negociación con almacenamiento); la d elige `Set-Cookie`, que gestiona cookies (error: asignar a las cookies una tarea de caché).
41. **b)** Servir la imagen en el tamaño que se muestra, en formato moderno y con `srcset` o `picture`, reduce los bytes que descarga el móvil. La a sube la resolución, que aumenta el peso (error: confundir nitidez con eficiencia); la c añade una hoja de estilos, que no reduce bytes (error: resolver un problema de peso con más recursos); la d cambia a GIF, que suele pesar más en fotografías (error: elegir formato sin medir).
42. **d)** `font-display: swap` muestra el texto con una fuente de respaldo mientras llega la fuente, en lugar de ocultarlo. La a suma fuentes, que añaden peticiones y peso (error: sumar recursos para ganar velocidad); la b encadena descargas que podían ir en paralelo (error: crear una cadena secuencial de recursos); la c quita la compresión, que aumenta los bytes (error: eliminar la optimización que más pesa).
43. **a)** Una CDN sirve el contenido desde nodos cercanos, así que baja la latencia y el origen recibe menos peticiones. La b la trata como una base de datos, cuando no almacena datos del negocio (error: atribuir a la red funciones de almacenamiento); la c dice que sustituye al certificado, cuando el borde también necesita TLS (error: eliminar la capa de seguridad); la d dice que elimina la caché del origen, cuando la CDN depende de las cabeceras de caché (error: creer que la red compensa un origen sin cabeceras).
44. **c)** `Vary: Accept-Encoding` indica que la respuesta cambia según la codificación pedida, así que cada caché debe guardar la variante que corresponde. La a lee la cabecera como si fuera una petición (error: invertir el sentido de la cabecera); la b confunde `Content-Encoding`, que dice qué codificación lleva el cuerpo, con `Vary`, que dice de qué depende la respuesta (error: mezclar dos cabeceras); la d confunde `Vary` con `no-store` (error: tratar la variación de la respuesta como prohibición de caché).
45. **b)** La mayoría va bien, pero el p99 de 2400 ms revela que una fracción de peticiones se degrada y hay que investigarla antes de afirmar que el sistema aguanta. La a concluye por la mediana, que oculta la cola (error: quedarse con el dato más cómodo); la c desecha el p99, que es justo la métrica que delata la cola (error: descalificar el indicador que muestra el problema); la d recomienda duplicar servidores sin diagnóstico, cuando la cola puede venir de una consulta lenta (error: confundir correlación con causa).
46. **a)** Rebase reescribe commits, así que en una rama ya compartida obliga a forzar el push y deja a otros con historias divergentes. La b confunde rebase con una limpieza de ramas (error: atribuir a un comando una tarea que no hace); la c describe un commit de fusión, que es lo que crea `merge` y no `rebase` (error: confundir los dos comandos); la d supone que cambia el autor, cuando rebase reaplica los commits con su autoría original (error: confundir reaplicar con reescribir la autoría).
47. **d)** Tras un conflicto se editan las marcas, se añade el fichero al índice y se confirma el resultado. La a aborta y fuerza el push, lo que descarta la fusión y puede borrar trabajo ajeno (error: forzar en lugar de resolver); la b acepta una versión entera sin revisar, lo que pierde cambios sin decidirlo (error: resolver a ciegas); la c usa `stash`, que guarda cambios locales y no resuelve el conflicto de la fusión (error: confundir guardar con resolver).
48. **b)** Un buen mensaje es breve, dice qué cambia y en qué parte del sistema. La a no dice qué cambió (error: escribir para uno mismo en lugar de para el historial); la c mezcla temas en un solo commit, que impide revertir por separado (error: agrupar cambios no relacionados); la d no describe el cambio y apela a una máquina concreta (error: justificar sin contexto).
49. **c)** Un ADR (registro de decisión de arquitectura) guarda el contexto y la razón de una elección técnica. La a explica cómo arrancar el proyecto y no por qué se eligió una tecnología (error: confundir instrucciones con justificación); la b describe interfaces y no decisiones (error: confundir referencia con historia); la d va dirigido a quien usa la aplicación, no a quien la mantiene (error: dirigir una decisión técnica al usuario final).
50. **d)** La documentación debe ir con la versión del software que describe; si no, deja de ser fiable. La a pide más extensión, cuando el problema es la correspondencia (error: confundir extensión con exactitud); la b propone PDF, que no resuelve el desfase de versiones (error: tratar un problema de versión como de formato); la c pide el historial de commits en el README, que no sustituye a la versión documentada (error: confundir trazabilidad con versión documentada).

## Cómo puntuarte

| Aciertos | Proporción | Tramo | Qué hacer |
| --- | --- | --- | --- |
| 45 a 50 | 90 por ciento o más | Dominio sólido | Sigue con la práctica de laboratorio y con la unidad siguiente. Repasa solo las preguntas que fallaste, leyendo el apartado del técnico que las cubre. |
| 38 a 44 | 75 por ciento o más | Base firme con huecos | Repasa los bloques con más fallos en el técnico y rehaz la práctica de laboratorio correspondiente. Vuelve a responder esas preguntas tres días después, sin mirar las claves. |
| 0 a 37 | menos del 75 por ciento | Base insuficiente | No avances todavía. Vuelve al conceptual de la unidad, lee completo el técnico de los bloques fallados, ejecuta las prácticas de DNS, HTTP y HTTPS del laboratorio y repite la autoevaluación entera en una semana. |

[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
