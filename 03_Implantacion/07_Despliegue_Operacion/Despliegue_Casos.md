---
title: "Despliegue y operación · Casos prácticos resueltos"
description: "Ocho casos resueltos de despliegue: dominio y TLS, un 502 de nginx, un certificado mal encadenado, migraciones, copias con tiempo medido, percentiles y entrega documentada."
section: implantacion
unit: despliegue
unit_n: 7
kind: casos
order: 50
revision: 2026-11
estado: borrador
ejecutado: parcial
entorno: "Ubuntu 26.04 en contenedor con systemd, nginx 1.28.3, Node 26.13, Express 5.3.0, Docker 29.9, PostgreSQL 19 y k6, noviembre de 2026"
tags:
  - casos
  - linux
  - nginx
  - tls
  - copias
  - git
  - rendimiento
---

# Despliegue y operación · Casos prácticos resueltos

> **Cómo usar esto.** Cada caso trae enunciado, lo que se pide, solución y una rúbrica de diez puntos.
> Resuélvelo primero sin mirar la solución y puntúate. Lo que más enseña es **justificar** cada decisión:
> una orden que funciona sin razón no sirve cuando el servidor lo mantiene otra persona.
>
> **Qué se ha ejecutado.** El 28 de noviembre de 2026 se reprodujeron el caso 2 (el 502 y su arreglo, con
> la unidad de systemd, nginx y Express reales), el caso 4 (el Compose validado, la base sana, la
> migración de expansión, el relleno por lotes y la contracción, con los errores que da PostgreSQL 19) y el
> cálculo del caso 6. El caso 7 se apoya en el conflicto que Git produce de verdad (procedimiento 9 del
> técnico, parte 2). Los casos 1, 3, 5 y 8 usan dominios y servicios que no existen o dependen de un
> proveedor, y sus salidas son ilustrativas, escritas a partir de la documentación oficial. Tu salida puede
> diferir en fechas, identificadores de proceso o versiones. Las prácticas ejecutadas están en el
> [laboratorio](Despliegue_Laboratorio.md).

Los ocho casos siguen el recorrido de la unidad: publicar un sitio, depurar el servidor web, depurar un
certificado, diseñar un despliegue con base de datos, copiar y restaurar, medir, resolver un conflicto de
Git y entregar. Los casos 2 y 3 son de depuración: hay un síntoma y hay que llegar a la causa. Los casos 1
y 4 tienen una decisión con dos opciones defendibles. El caso 8 integra apartados de los dos ficheros
técnicos, [parte 1](Despliegue_Tecnico_Parte1.md) y [parte 2](Despliegue_Tecnico_Parte2.md), y es el que
cierra la unidad.

Se da un caso por superado con 7 o más de 10. Por debajo, vuelve al apartado del técnico que indica la
tabla de autocorrección antes de seguir.

---

## Caso 1. Un sitio estático con dominio y TLS

**Nivel: 2. Decisión**

**Enunciado.** Una asociación de vecinos quiere publicar su web en `vecinos-norte.example`. Son cuatro
páginas HTML (lenguaje de marcado de hipertexto) con CSS (hojas de estilo en cascada) e imágenes, sin base de datos ni formularios. Ya tienen el dominio registrado y acceso
al panel DNS (sistema de nombres de dominio) del registrador. Hay dos opciones de alojamiento. La primera es un servidor virtual de 2 vCPU
y 2 GB de memoria, con Linux, que la asociación ya paga para otro uso y que tiene abiertos los puertos 80 y
443. La segunda es una plataforma gestionada de sitios estáticos, con TLS (seguridad de la capa de transporte) incluido y un plan gratuito con
límite de tráfico.

**Se pide.**

1. Elige una de las dos opciones y justifícala con dos criterios de coste y dos de riesgo. Di qué
   cambiaría tu elección.
2. Escribe los registros DNS del dominio raíz y de `www`, con su TTL (tiempo de vida). Explica por qué el dominio raíz no
   puede ser un CNAME (nombre canónico).
3. Describe, en orden, los pasos para que el certificado se emita y se renueve sin intervención, para la
   opción que hayas elegido.

**Solución.**

**Paso 1. La decisión.** Con el servidor propio, el coste marginal es casi cero porque ya se paga. El
riesgo es que la asociación lo mantiene: actualizaciones del sistema, cortafuegos, renovación del
certificado y copia de la web. Si el servidor cae, cae la web. Con la plataforma gestionada, el coste es
cero dentro del plan, y el TLS y las actualizaciones los lleva el proveedor. Sus riesgos son la dependencia,
los límites de tráfico, los cambios de condiciones y, posiblemente, menos control sobre las cabeceras de
respuesta [comprobar en la documentación del proveedor].

Ambas opciones son defendibles. Yo elegiría el servidor propio si ya aloja otros servicios de la
asociación, porque el coste de mantenerlo se reparte. Elegiría la plataforma si nadie de la asociación va a
mantener un servidor, porque el coste real es el tiempo de mantenimiento, no la factura. El criterio
decisivo es quién se ocupa del servidor una vez publicada la web.

**Paso 2. Los registros.** Son registros de la zona del dominio:

```text
vecinos-norte.example.      3600  IN  A      203.0.113.20
vecinos-norte.example.      3600  IN  AAAA   2001:db8:20::20
www.vecinos-norte.example.  3600  IN  CNAME  vecinos-norte.example.
```

El dominio raíz necesita A o AAAA. Un CNAME no puede coexistir con otros registros en el mismo nombre, y el
dominio raíz ya tiene registros SOA (registro de inicio de autoridad) y NS (servidor de nombres). Si el proveedor de la plataforma ofrece un registro propio para el
raíz (ALIAS o similar), se usa ese, siguiendo su documentación [comprobar].

El TTL de 3600 segundos indica que los resolutores pueden guardar la respuesta una hora. Antes de cambiar de
servidor se baja el TTL a 300 con un día de antelación, y se sube de nuevo cuando el cambio está estable.

Comprobación de la resolución, antes de pedir ningún certificado:

```text
$ dig +short A vecinos-norte.example
203.0.113.20
$ dig +short CNAME www.vecinos-norte.example
vecinos-norte.example.
```

Salida ilustrativa, escrita a partir de los registros anteriores.

**Paso 3. Los pasos con servidor propio.**

1. Instalar el servidor web y el cliente de certificados:
   `sudo apt install nginx certbot python3-certbot-nginx`.
2. Crear la raíz de la web y copiar los ficheros del sitio en `/var/www/vecinos-norte/html`. El dueño es
   root y el servidor web tiene lectura.
3. Crear el bloque del sitio en `/etc/nginx/sites-available/vecinos-norte.conf`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name vecinos-norte.example www.vecinos-norte.example;

    root /var/www/vecinos-norte/html;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

4. Activar el sitio, comprobar la sintaxis y recargar:
   `sudo ln -s /etc/nginx/sites-available/vecinos-norte.conf /etc/nginx/sites-enabled/`, luego
   `sudo nginx -t` y `sudo systemctl reload nginx`. La salida correcta es:

```text
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
```

5. Emitir el certificado para los dos nombres:
   `sudo certbot --nginx -d vecinos-norte.example -d www.vecinos-norte.example`. Este paso solo funciona si
   el DNS ya apunta al servidor, porque Let's Encrypt valida el dominio contactando con él. Certbot añade el
   bloque de 443 y la redirección desde el 80.
6. Comprobar que la renovación funcionará, sin emitir nada nuevo:

```text
$ sudo certbot renew --dry-run
...
Congratulations, all simulated renewals succeeded:
  /etc/letsencrypt/live/vecinos-norte.example/fullchain.pem (success)
$ systemctl list-timers | grep certbot
```

Salida ilustrativa. El temporizador de certbot debe aparecer en la segunda línea de comandos.

**Rúbrica (10 puntos).**

- Apartado 1: 3 puntos (elección justificada con dos criterios de coste y dos de riesgo, y una condición que la cambiaría).
- Apartado 2: 3 puntos (registros A, AAAA y CNAME correctos, TTL explicado, razón del CNAME imposible en el raíz, y uso de `dig` para confirmar la resolución antes de emitir).
- Apartado 3: 4 puntos (pasos en orden: DNS antes que certbot y consecuencia de emitir antes, configuración validada con `nginx -t`, certificado para los dos nombres y renovación comprobada).

**Comentario.** El error más frecuente es poner un CNAME en el dominio raíz, porque algunos paneles de
registrador lo aceptan y luego no funciona. La segunda trampa es pedir el certificado antes de que el DNS
apunte al servidor: la validación falla y parece un problema de certbot. El puerto 80 tiene que seguir
abierto después de emitir, porque la renovación usa el mismo desafío. Para la parte de servidor, el técnico
desarrolla nginx en la parte 1 (2.9.1 y el procedimiento 3.6) y el TLS en la parte 2 («TLS y certificados en
nginx» y el procedimiento 1).

---

## Caso 2. Un 502 que no se arregla reiniciando nginx

**Nivel: 2. Depuración**

**Enunciado.** La web de cursos de la academia carga su parte estática sin problemas, pero la lista de
cursos, que viene de `/api/cursos`, muestra una página de error. El administrador ha reiniciado nginx tres
veces y sigue igual. Lo que tienes son los tres ficheros que intervienen y la línea que nginx escribió en su
registro de errores. El usuario ve esta respuesta:

```text
502 Bad Gateway
```

**Código defectuoso.** Fichero `/etc/nginx/sites-enabled/cursos.conf`:

```nginx
server {
    listen 80;
    server_name cursos.ejemplo.org;

    location / {
        root /var/www/cursos/publico;
        try_files $uri /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3001;
        proxy_set_header Host $host;
    }
}
```

Fichero `/etc/systemd/system/cursos.service`:

```ini
[Unit]
Description=Aplicación de cursos
After=network.target

[Service]
User=cursos
WorkingDirectory=/srv/cursos/app
Environment=NODE_ENV=production
Environment=PUERTO=3001
ExecStart=/usr/bin/node servidor.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Fichero `/srv/cursos/app/servidor.js`:

```js
import express from 'express';

const app = express();
const puerto = process.env.PORT || 3000;

app.get('/api/cursos', (req, res) => {
  res.json([{ id: 1, nombre: 'Introducción a la web' }]);
});

app.listen(puerto, '127.0.0.1', () => {
  console.log(`Servidor escuchando en 127.0.0.1:${puerto}`);
});
```

Mensaje literal en `/var/log/nginx/error.log`:

```text
2026/11/20 10:14:32 [error] 1187#1187: *42 connect() failed (111: Connection refused) while connecting to upstream, client: 192.0.2.15, server: cursos.ejemplo.org, request: "GET /api/cursos HTTP/1.1", upstream: "http://127.0.0.1:3001/api/cursos", host: "cursos.ejemplo.org"
```

**Se pide.**

1. Di en qué tramo de la cadena falla la petición: nginx, la aplicación o la conexión entre ambas.
2. Diagnostica con comandos, en orden, y di qué muestra cada uno.
3. Explica por qué reiniciar nginx no arregla nada.
4. Corrige y verifica de extremo a extremo.

**Solución.**

**Paso 1. Leer el error.** Un 502 significa que nginx recibió la petición, pero el destino (el upstream, aquí
la aplicación en `127.0.0.1:3001`) no contestó bien. El texto `connect() failed (111: Connection refused)`
indica que la conexión TCP (protocolo de control de transmisión) fue rechazada: nadie escucha en ese puerto. No es lo mismo que
`upstream prematurely closed connection` (la aplicación cortó a mitad de respuesta) ni que
`upstream timed out`, que daría un 504. Cada mensaje apunta a un tramo distinto.

**Paso 2. Diagnóstico, en este orden.**

a) Probar el destino saltándose nginx:

```text
$ curl -i http://127.0.0.1:3001/api/cursos
curl: (7) Failed to connect to 127.0.0.1 port 3001 after 0 ms: Could not connect to server
```

Salida real con curl 8.x. El texto cambia entre versiones (en otras sale «Connection refused»); el código 7 es el mismo.

Confirma que el fallo está entre nginx y la aplicación, no en el navegador ni en la red.

b) Ver quién escucha de verdad:

```text
$ sudo ss -ltnp | grep node
LISTEN 0 511 127.0.0.1:3000 0.0.0.0:* users:(("node-MainThread",pid=3323,fd=21))
```

El proceso aparece como `node-MainThread` porque Node 26 nombra así su hilo principal. La aplicación escucha en el 3000. nginx la busca en el 3001.

c) Leer lo que dice el servicio:

```text
$ journalctl -u cursos -n 3
node[3323]: To eliminate this warning, add "type": "module" to /srv/cursos/app/package.json.
node[3323]: (Use `node --trace-warnings ...` to show where the warning was created)
node[3323]: Servidor escuchando en 127.0.0.1:3000
```

Las dos primeras líneas son un aviso de Node (el código usa `import` y `package.json` no declara `"type": "module"`): no es la causa del fallo, y se arregla añadiendo esa clave.

d) Buscar por qué el 3000. La unidad define `PUERTO=3001`, pero el código lee `process.env.PORT`. Como
`PORT` no existe, la aplicación usa su valor por defecto, 3000. El nombre de la variable está mal escrito.

e) Comprobar que nginx no tiene nada raro: `sudo nginx -t` responde con la sintaxis correcta. La
configuración es válida, así que el fallo es de sentido, no de sintaxis.

**Paso 3. Por qué reiniciar no sirve.** Reiniciar nginx no cambia el destino de `proxy_pass`, que sigue en
3001. Reiniciar la aplicación no cambia el puerto mientras la variable tenga ese nombre. Los tres reinicios
repitieron el mismo error.

**Paso 4. Corrección y verificación.** Se cambia el nombre en la unidad, que es el único sitio del error:

```ini
Environment=PORT=3001
```

```text
$ sudo systemctl daemon-reload
$ sudo systemctl restart cursos
$ sudo ss -ltnp | grep 3001
LISTEN 0 511 127.0.0.1:3001 0.0.0.0:* users:(("node-MainThread",pid=3410,fd=21))
$ curl -i http://127.0.0.1:3001/api/cursos
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
```

Salida real, recortada. La verificación de extremo a extremo es la petición a través del dominio:
`curl -i http://cursos.ejemplo.org/api/cursos`, que debe devolver 200. No hace falta tocar nginx.

**Rúbrica (10 puntos).**

- Apartado 1: 3 puntos (lectura del mensaje: distingue `connection refused` de otros errores de upstream y sitúa el fallo en el tramo).
- Apartado 2: 3 puntos (diagnóstico en orden: `curl` directo, `ss`, registro del servicio, con qué muestra cada uno).
- Apartado 3: 2 puntos (causa exacta: `PUERTO` frente a `PORT` y el valor por defecto; el reinicio no cambia nada).
- Apartado 4: 2 puntos (corrección en un solo sitio y verificación de extremo a extremo con `curl`).

**Comentario.** Reiniciar hasta que funcione es la respuesta de quien no lee el registro. Un 502 con
`Connection refused` dice que nginx está sano y que el otro extremo no escucha. Conviene fijar el puerto en
un solo sitio, por ejemplo un fichero de entorno que lean la unidad y el proxy, y añadir una comprobación de
salud que avise cuando la aplicación no responde. Para el técnico: los apartados 2.9.2 «location y proxy inverso» y 2.8.3 «Servicios con systemd» de la parte 1, y su error E2.

---

## Caso 3. Un certificado que funciona en el escritorio y falla en todo lo demás

**Nivel: 2. Depuración**

**Enunciado.** Hace un mes se renovó el certificado de `cursos.ejemplo.org`. Desde entonces, la web abre en
el navegador de escritorio, pero una aplicación móvil que consume la API (interfaz de programación de aplicaciones) y un script de monitorización
fallan con los certificados. Un compañero propone usar `curl -k` para que el script siga funcionando.

Tienes la configuración de nginx, las notas de la renovación y la salida que da el script.

**Código defectuoso.** Fichero `/etc/nginx/sites-enabled/cursos-tls.conf`:

```nginx
server {
    listen 443 ssl;
    server_name cursos.ejemplo.org;

    ssl_certificate     /etc/nginx/tls/cursos.ejemplo.org.crt;
    ssl_certificate_key /etc/nginx/tls/cursos.ejemplo.org.key;
    ssl_protocols TLSv1.2 TLSv1.3;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
    }
}
```

Notas en el cuaderno de operaciones:

```text
# Renovación hecha a mano, 2026-10-28
sudo cp /etc/letsencrypt/live/cursos.ejemplo.org/cert.pem /etc/nginx/tls/cursos.ejemplo.org.crt
sudo cp /etc/letsencrypt/live/cursos.ejemplo.org/privkey.pem /etc/nginx/tls/cursos.ejemplo.org.key
```

Salida del script de monitorización:

```text
$ curl -I https://cursos.ejemplo.org/
curl: (60) SSL certificate problem: unable to get local issuer certificate
More details here: https://curl.se/docs/sslcerts.html
```

**Se pide.**

1. Di qué significa `unable to get local issuer certificate` y qué lo distingue de un certificado caducado.
2. Diagnostica con `openssl`, e interpreta cada salida.
3. Explica por qué `curl -k` no es una solución.
4. Corrige, verifica y explica qué impide que vuelva a pasar.

**Solución.**

**Paso 1. Qué dice el error.** El certificado del servidor es válido para ese nombre y lo emitió una
autoridad, pero el cliente no consigue construir la cadena hasta una autoridad de confianza: falta el
certificado intermedio. Si el certificado hubiera caducado, curl diría
`SSL certificate problem: certificate has expired`. Es el mismo mecanismo de comprobación con otro motivo:
el primero es un problema de cadena, el segundo de fechas.

**Paso 2. Diagnóstico con openssl.**

```text
$ openssl s_client -connect cursos.ejemplo.org:443 -servername cursos.ejemplo.org </dev/null
...
Certificate chain
 0 s:CN = cursos.ejemplo.org
...
verify error:num=20:unable to get local issuer certificate
...
Verify return code: 21 (unable to verify the first certificate)
```

Salida ilustrativa, recortada. La cadena que sirve el servidor tiene un solo certificado. Ahora se cuenta lo
que contiene el fichero que nginx lee, frente al que certbot deja preparado:

```text
$ grep -c "BEGIN CERTIFICATE" /etc/nginx/tls/cursos.ejemplo.org.crt
1
$ grep -c "BEGIN CERTIFICATE" /etc/letsencrypt/live/cursos.ejemplo.org/fullchain.pem
2
```

Ya está la causa. `cert.pem` es solo la hoja, y `fullchain.pem` es la hoja más el intermedio. La copia a mano
tomó el fichero equivocado.

Para descartar la caducidad, se mira la fecha del certificado que sirve nginx:

```text
$ openssl x509 -in /etc/nginx/tls/cursos.ejemplo.org.crt -noout -enddate
```

Si la fecha ya pasó, el error sería de caducidad. Aquí la fecha es futura, pero la copia a mano es un riesgo
en sí mismo: la próxima renovación actualiza `/etc/letsencrypt` y nadie actualiza `/etc/nginx/tls`, así que
el certificado copiado caducará sin aviso. Es la segunda mitad del caso.

**Paso 3. Por qué `curl -k` no sirve.** La opción `-k` acepta cualquier certificado, también el de un
atacante que se interpone en la conexión. Oculta el problema para curl y deja la conexión sin protección.
No se usa ni en el script ni en la aplicación móvil, ni como solución provisional.

**Paso 4. Corrección.** Se apunta nginx a la cadena completa, sin copias:

```nginx
ssl_certificate     /etc/letsencrypt/live/cursos.ejemplo.org/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/cursos.ejemplo.org/privkey.pem;
```

```text
$ sudo nginx -t
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
$ sudo systemctl reload nginx
$ echo | openssl s_client -connect cursos.ejemplo.org:443 -servername cursos.ejemplo.org 2>/dev/null | grep "Verify return code"
Verify return code: 0 (ok)
$ curl -sI https://cursos.ejemplo.org/ | head -n 1
HTTP/1.1 200 OK
```

Salida ilustrativa. Ahora el código de verificación es 0.

Para que no vuelva a pasar, dos medidas. La primera, un gancho de renovación que recargue nginx en cada
renovación, en `/etc/letsencrypt/renewal-hooks/deploy/recargar-nginx.sh`, con permiso de ejecución:

```sh
#!/bin/sh
systemctl reload nginx
```

La segunda, un aviso de caducidad en el cron, que alerte cuando queden menos de catorce días:

```text
openssl x509 -checkend 1209600 -noout -in /etc/letsencrypt/live/cursos.ejemplo.org/fullchain.pem || echo "Certificado a menos de 14 dias"
```

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (distingue fallo de cadena de caducidad, con el código de error de curl).
- Apartado 2: 3 puntos (`openssl s_client` interpretado, con el código de verificación 21 relacionado con la cadena, y conteo de certificados en cada fichero).
- Apartado 3: 2 puntos (explica por qué `curl -k` oculta el problema y deja la conexión sin protección).
- Apartado 4: 3 puntos (`fullchain.pem` en la configuración, verificación con código 0, y un mecanismo que evite la copia a mano: gancho o aviso de caducidad).

**Comentario.** Un certificado sin la cadena completa a veces funciona en navegadores de escritorio, que
muchas veces completan la cadena por su cuenta, y falla en curl, en las aplicaciones y en los clientes de
API. Por eso «en mi navegador va» no prueba nada. El segundo problema del caso es la copia a mano: el sistema
renueva en `/etc/letsencrypt` y, si nadie lo sabe, el certificado copiado caduca un día sin aviso. Para el
técnico: «TLS y certificados en nginx», el procedimiento 2 y los errores 1 y 2 de la parte 2. El aviso de
caducidad se apoya en «Registro estructurado y métricas», de la misma parte.

---

## Caso 4. Desplegar una versión con cambio de base de datos sin cortar el servicio

**Nivel: 3**

**Enunciado.** La aplicación de cursos (Node 26 con Express 5) corre en un servidor con Docker Compose y
PostgreSQL 19. La versión 2 necesita dos cambios en la tabla `cursos`: añadir la columna `precio_eur` y
renombrar `titulo` a `nombre`. La tabla tiene unas decenas de miles de filas. La academia pide tres cosas:
que quien compra no vea un corte, que la reversión tarde menos de cinco minutos y que ninguna contraseña
viva dentro de una imagen.

**Se pide.**

1. Escribe el orden de las migraciones y del despliegue de la versión 2, en fases.
2. Escribe la migración de la primera fase y di qué pasa con el renombrado.
3. Escribe el fichero `docker-compose.yml`, con la base, la migración como servicio de un solo uso, la
   aplicación y los secretos.
4. Explica cómo se revierte si la versión 2 falla a los diez minutos, y qué impide revertir cuando ya se ha
   borrado la columna antigua.

**Solución.**

**Paso 1. Expansión y contracción.** Un cambio que rompe a la versión que está en marcha no se despliega de
golpe. Se reparte en tres fases:

- Expansión: la migración solo añade. Se crean `nombre` y `precio_eur`, y no se borra nada. La versión 1 no
  se entera, siempre que no use `SELECT *`, porque una columna nueva no le estorba si pide las suyas por
  nombre.
- Transición: se despliega la versión 2, que escribe en las dos columnas y lee `nombre` con respaldo en
  `titulo` (`COALESCE(nombre, titulo)`). Después se rellena `nombre` por lotes con las filas antiguas.
- Contracción: solo cuando la versión 1 ya no existe y ha pasado la ventana de reversión, se borra `titulo`.

El orden operativo es: copia previa a la migración (caso 5), migración de expansión, despliegue de la
versión 2, relleno por lotes y, semanas después, la contracción.

**Paso 2. La migración de la primera fase.** Fichero `001_anadir_nombre_y_precio.sql`:

```sql
ALTER TABLE cursos ADD COLUMN IF NOT EXISTS nombre text;
ALTER TABLE cursos ADD COLUMN IF NOT EXISTS precio_eur numeric(8,2);
```

Ninguna de las dos columnas lleva `DEFAULT`. Desde PostgreSQL 11, añadir una columna sin valor por defecto
no reescribe la tabla, así que la operación es casi instantánea. El relleno va aparte, por lotes, para no
bloquear la tabla con una sola sentencia gigante:

```sql
UPDATE cursos SET nombre = titulo
WHERE id IN (
  SELECT id FROM cursos WHERE nombre IS NULL ORDER BY id LIMIT 1000
);
```

El script de relleno repite esa sentencia hasta que afecte a cero filas. La contracción va en otro fichero,
que no se ejecuta con esta versión:

```sql
ALTER TABLE cursos DROP COLUMN titulo;
```

**Paso 3. El fichero de Compose.** Cuenta con tres servicios y los secretos fuera de la imagen:

```yaml
services:
  bd:
    image: postgres:19
    environment:
      POSTGRES_DB: cursos
      POSTGRES_USER: cursos
      POSTGRES_PASSWORD_FILE: /run/secrets/bd_password
    secrets:
      - bd_password
    volumes:
      - datos_bd:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U cursos -d cursos"]
      interval: 5s
      timeout: 3s
      retries: 10

  migrar:
    image: registro.ejemplo.org/cursos:${VERSION}
    command: ["node", "migrar.js"]
    environment:
      DATABASE_URL: postgres://cursos@bd:5432/cursos
      DATABASE_PASSWORD_FILE: /run/secrets/bd_password
    secrets:
      - bd_password
    depends_on:
      bd:
        condition: service_healthy
    restart: "no"

  app:
    image: registro.ejemplo.org/cursos:${VERSION}
    environment:
      PORT: 3000
      DATABASE_URL: postgres://cursos@bd:5432/cursos
      DATABASE_PASSWORD_FILE: /run/secrets/bd_password
    secrets:
      - bd_password
    depends_on:
      migrar:
        condition: service_completed_successfully
    ports:
      - "127.0.0.1:3000:3000"

volumes:
  datos_bd:

secrets:
  bd_password:
    file: ./secretos/bd_password.txt
```

Puntos de la configuración. `POSTGRES_PASSWORD_FILE` lee la contraseña de un fichero, así no aparece en el
entorno del contenedor ni en la imagen. `DATABASE_PASSWORD_FILE` es una convención de la aplicación, no de
Docker. La carpeta `secretos/` va en `.gitignore`. El servicio `migrar` ejecuta la migración una vez y
termina, y `app` no arranca hasta que ese servicio acaba con éxito. La etiqueta `postgres:19` existe
(comprobado el 28 de noviembre de 2026) y el entorno de referencia la lista. Sin la variable `VERSION`, `docker compose` avisa de que queda en blanco y la imagen no se resuelve.

El fichero se validó con `docker compose config -q`, la base llegó a `healthy` con el `pg_isready` del ejemplo y la contraseña no aparece en el entorno del contenedor (solo `POSTGRES_PASSWORD_FILE`). La migración de expansión, tres rellenos de 1000, 1000 y 500 filas sobre 2500 (y un cuarto con `UPDATE 0`) y la contracción se ejecutaron en PostgreSQL 19; tras la contracción, `SELECT titulo` falla con `column "titulo" does not exist`, que es lo que le pasaría a la versión 1. El servicio `migrar` y `app` no se ejecutaron: dependen de una imagen propia.

Con un solo servidor y Compose, el cambio de contenedor dura unos segundos. El cero tiempo de caída real
exige dos instancias detrás de un proxy inverso que las vaya cambiando. Es una decisión de coste: dos
instancias o unos segundos de parada en un servicio pequeño.

**Paso 4. La reversión.** La versión 2 se revierte desplegando de nuevo la imagen 1.x, que sigue en el
registro con su etiqueta. Funciona porque la migración de expansión solo añade: la versión 1 sigue leyendo
`titulo` y no le afecta `nombre`. Ese es el motivo de todo el diseño.

Lo que no se revierte es la contracción. Una vez borrada `titulo`, la versión 1 falla, y la única vuelta
atrás de la base es restaurar la copia previa, perdiendo lo escrito después. Por eso la contracción se separa
en el tiempo, después de la ventana de reversión.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (orden en fases: migración de expansión antes de la versión nueva, compatible con la versión en marcha, y advertencia sobre `SELECT *`).
- Apartado 2: 2 puntos (migración solo aditiva, relleno por lotes y contracción diferida con su razón).
- Apartado 3: 3 puntos (Compose con dependencia de salud, migración como servicio de un solo uso, secretos con `_FILE` y fichero fuera de git).
- Apartado 4: 3 puntos (reversión por imagen anterior, qué se puede revertir y qué no, y copia previa como única vía de vuelta).

**Comentario.** «Sin tiempo de caída» es una propiedad del proceso, no de la herramienta. El error caro es
meter en la misma entrega el código nuevo y la migración que borra la columna antigua: sin ventana de
reversión, un fallo a los diez minutos se convierte en una restauración. El segundo error habitual es un
`SELECT *` en la versión 1, que hace que la columna nueva llegue a un mapeo que no la espera. Para el técnico:
el procedimiento 5 de la parte 2 (despliegue sin caída), la decisión 5.1, el error 7 y los apartados «Dockerfile» y «Compose».

---

## Caso 5. Copia y restauración con tiempo medido

**Nivel: 2**

**Enunciado.** La base de datos de la academia es PostgreSQL 19. Su volcado comprimido pesa 1800 MB. Los
objetivos son dos. El RPO (objetivo de punto de recuperación), cuántos datos se pueden perder, es de 24 horas. El RTO (objetivo de tiempo de recuperación), cuánto tarda el servicio
en volver desde que se decide restaurar, es de 30 minutos. Antes se midió la transferencia al almacenamiento
de copias: 25 MB/s sostenidos. El servidor de restauración es del mismo tipo que el de producción.

**Se pide.**

1. Elige qué copia y con qué frecuencia cumplen el RPO, y dónde se guardan. Justifica por qué no basta una
   copia en el mismo disco.
2. Calcula el tiempo que tarda solo en transferir el volcado, y di qué otros tiempos forman parte del RTO.
3. Escribe el procedimiento de restauración en una base separada, con el tiempo medido y la verificación.
4. Di cómo decides si el RTO se cumple y qué harías si no.

**Solución.**

**Paso 1. La copia.** Con un RPO de 24 horas, una copia completa diaria basta, porque en el peor caso se
pierde un día de datos. Si el RPO fuera de una hora, la copia diaria no serviría y habría que archivar los
registros de escritura de PostgreSQL (WAL) para restaurar hasta un punto intermedio [comprobar la
configuración de archivado de la versión en uso].

La copia diaria se hace de noche, con un comando como este en cron:

```bash
pg_dump --format=custom --compress=9 --file=/copias/cursos_$(date +%F).dump cursos
```

Y se copia fuera del servidor, cada día, con un destino distinto. Es la regla 3-2-1: tres copias, en dos
soportes distintos y una fuera del servidor. Un disco en el mismo servidor no sobrevive a la pérdida del
servidor, ni a un cifrado malicioso que alcance el mismo disco.

**Paso 2. Los tiempos.** Transferir el volcado: 1800 MB entre 25 MB/s son 72 s. Ese es el tiempo de
transferencia, no el de restauración. El RTO incluye también:

- Traer la copia de vuelta al servidor de restauración. Si la bajada va a la misma velocidad que la subida,
  son otros 72 s. Esa igualdad es un supuesto y hay que medirla, porque las redes no son simétricas.
- Crear la base y restaurar. Es el tiempo que más pesa y no se conoce sin ejecutar la restauración.
- Arrancar la aplicación y verificar que responde.

Así, el RTO se cumple si `72 s + restauración medida + arranque y verificación` queda por debajo de 1800 s.

**Paso 3. El procedimiento, en una base separada.** Nunca se restaura encima de producción para «probar».

```bash
# 1. Traer la copia al servidor de restauración y medir la transferencia
time rsync -a copias@almacen.ejemplo.org:/copias-cursos/cursos_2026-11-27.dump /copias/

# 2. Comprobar que el fichero es un volcado válido: si falla, la copia no sirve
pg_restore --list /copias/cursos_2026-11-27.dump | head -n 5

# 3. Crear la base de prueba y restaurar, midiendo el tiempo
createdb cursos_prueba
time pg_restore --dbname=cursos_prueba --jobs=4 --no-owner /copias/cursos_2026-11-27.dump

# 4. Verificar con recuentos y una consulta de negocio
psql -d cursos_prueba -c "SELECT count(*) FROM cursos;"
```

El recuento se compara con el de producción tomado en el mismo momento del volcado. `time` muestra tres
valores: `real`, `user` y `sys`. Para el RTO importa `real`, el tiempo de reloj, no el de CPU (unidad central de procesamiento). Al terminar,
se anota la fecha, el fichero, los tiempos y los recuentos, y se borra la base de prueba.

**Paso 4. La decisión.** Si la suma de transferencia, restauración medida, arranque y verificación queda por
debajo de 1800 s, el RTO se cumple, y eso se anota con la fecha de la prueba. Si no se cumple, las opciones
defendibles son estas: más `--jobs` y más CPU en el servidor de restauración, un enlace con más ancho de
banda, una copia local además de la remota para no depender de la transferencia, o separar los datos antiguos
a un archivo para reducir la base. Lo que nunca se hace es declarar el RTO cumplido sin haberlo medido.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (copia diaria justificada frente al RPO y copia fuera del servidor, con la regla 3-2-1 o equivalente).
- Apartado 2: 3 puntos (cálculo de 72 s, suma de tramos del RTO y supuesto de velocidad simétrica señalado como tal).
- Apartado 3: 3 puntos (restauración en base separada, validación del fichero con `pg_restore --list`, tiempo medido con `time` y recuento de verificación).
- Apartado 4: 2 puntos (comparación con el RTO y al menos dos alternativas si no se cumple).

**Comentario.** El error caro es dar por buena una copia que nadie ha restaurado. El segundo es confundir el
tiempo de copia con el de restauración: la copia tarda lo que tarda, pero el RTO se mide en la restauración.
El tercero es restaurar sobre producción para «probar», que convierte una prueba en un incidente. Para el
técnico: «Copias con pg_dump y pg_restore», el procedimiento 7 y la decisión 5.3, en la parte 2. Que el
trabajo de copia terminó y tiene tamaño razonable se vigila con «Registro estructurado y métricas», de la misma parte.

---

## Caso 6. Leer percentiles en una prueba de carga

**Nivel: 2**

**Enunciado.** Se prueba la ruta `GET /api/cursos` con cinco usuarios virtuales durante 60 segundos, con una
pausa de un segundo entre peticiones. La prueba produjo unas 300 peticiones. La herramienta exporta una
muestra aleatoria de 20 tiempos de respuesta, en milisegundos, en el orden en que llegaron:

```text
112  98  105  121  94  260  101  99  110  118
96  104  890  103  97  115  102  108  2100  100
```

El objetivo del servicio es que el 95 por ciento de las peticiones tarde menos de 300 ms.

**Se pide.**

1. Di qué mide la prueba y qué no mide.
2. Calcula p50, p95 y p99 con el método del rango más próximo, y explícalo.
3. Compara con el objetivo y explica por qué la media no sirve para decidir.
4. Di qué concluyes y qué prueba harías antes de dar el servicio por bueno.

**Solución.**

**Paso 1. El escenario.** Mide el tiempo de respuesta de un solo endpoint, con cinco usuarios concurrentes y
unas cinco peticiones por segundo. No mide carga de escritura, ni el tiempo de una página completa, ni el
comportamiento con cien usuarios. La conclusión vale para esa carga y no para más.

**Paso 2. Los percentiles.** Primero se ordena la muestra:

```text
94  96  97  98  99  100  101  102  103  104  105  108  110  112  115  118  121  260  890  2100
```

Con el método del rango más próximo, la posición del percentil P es el techo de P por n entre 100, con
n igual a 20:

- p50: posición 10, que vale 104 ms.
- p95: posición 19, que vale 890 ms.
- p99: posición 20, que vale 2100 ms.

La media es la suma de los 20 valores, 5033 ms, dividida entre 20: 251,65 ms.

**Paso 3. La comparación.** El objetivo es p95 menor que 300 ms y el resultado es 890 ms. No se cumple. La
mediana, 104 ms, da una falsa tranquilidad: la mitad de las peticiones van bien, pero una de cada veinte tarda
2100 ms. La media, 252 ms, tampoco describe a nadie, porque ninguna petición tardó 252 ms. Está inflada por
dos valores atípicos y oculta la forma de la cola. Por eso se reporta la distribución y no solo el promedio.

**Paso 4. La conclusión.** Con esta carga, la aplicación responde bien a la mayoría de peticiones, pero tiene
una cola de latencia que incumple el objetivo. Con solo 20 muestras, sin embargo, el p99 es el máximo y no
se puede afirmar nada fiable sobre él: hacen falta miles de peticiones. La prueba siguiente debe durar más,
tener una muestra suficiente y cubrir el umbral del p95. También debe mirar la CPU, la memoria y las
conexiones a la base en los momentos de la cola. Un script de k6 que expresa el objetivo como umbral:

```js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 5,
  duration: '60s',
  thresholds: {
    http_req_duration: ['p(95)<300'],
  },
};

export default function () {
  const r = http.get('https://cursos.ejemplo.org/api/cursos');
  check(r, { 'estado 200': (x) => x.status === 200 });
  sleep(1);
}
```

Se ejecuta con `k6 run prueba_cursos.js`. El cálculo de la media (5033 ms entre 20, 251,65 ms) y la muestra ordenada se comprobaron con un script. Un script igual, con otra URL (localizador uniforme de recursos) y 20 segundos, se ejecutó con k6 y mostró el resultado de umbrales (`✓ 'p(95)<300'`). Si el p95 es de 300 ms o más, k6 marca la prueba como fallida, y
eso es lo que se puede llevar a la integración continua.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (escenario descrito: carga, duración, endpoint y lo que no cubre).
- Apartado 2: 3 puntos (p50, p95 y p99 correctos, con el método de cálculo explicado).
- Apartado 3: 3 puntos (comparación con el objetivo, y explicación de por qué la media engaña frente al percentil).
- Apartado 4: 2 puntos (conclusión acotada, y próxima prueba con muestra suficiente y umbral automatizado).

**Comentario.** El error habitual es reportar la media, decir que la prueba va bien y no mirar la cola. El
segundo es confundir la carga de la prueba con la de un día real: la prueba responde a una pregunta concreta
y solo a esa. Para el técnico: «Prueba de carga con k6» y el procedimiento 8 de la parte 2, y «Registro estructurado y métricas» para mirar los recursos mientras corre.

---

## Caso 7. Un conflicto de fusión y una política de ramas

**Nivel: 2**

**Enunciado.** Alicia trabaja en `feature/filtro-precio` y Bruno en `feature/orden-alfabetico`. Las dos ramas
llevan cuatro días sin integrarse con `main`. Alicia ya fusionó la suya en `main`. Bruno intenta integrar la
suya y Git se detiene:

```text
$ git merge feature/orden-alfabetico
Auto-merging src/rutas/cursos.js
CONFLICT (content): Merge conflict in src/rutas/cursos.js
Automatic merge failed; fix conflicts and then commit the result.
```

El fichero en conflicto queda así:

```js
router.get('/cursos', async (req, res) => {
<<<<<<< HEAD
  const { precioMax } = req.query;
  const cursos = await listar({ precioMax, orden: 'precio' });
=======
  const cursos = await listar({ orden: 'titulo' });
>>>>>>> feature/orden-alfabetico
  res.json(cursos);
});
```

En `src/datos/cursos.js`, la función `listar` acepta `precioMax` y un `orden` que puede valer `precio` o
`titulo`.

**Se pide.**

1. Explica qué quiere cada lado, sin elegir uno a ciegas.
2. Resuelve el conflicto y di cómo lo compruebas antes de cerrar la fusión.
3. Cierra la fusión y di qué comandos no debes usar ahora.
4. Propón una política de ramas para un equipo de tres personas, y di si Bruno debía haber hecho rebase antes
   de fusionar, con su justificación.

**Solución.**

**Paso 1. Las dos intenciones.** `HEAD`, que es `main` con el filtro de precio de Alicia, filtra por precio
máximo y ordena por precio. La rama de Bruno ordena por título y no filtra. Ninguna de las dos está mal. Lo
que hace falta es que la ruta haga las dos cosas.

**Paso 2. La resolución.** Se quitan los marcadores y se combinan ambas intenciones:

```js
router.get('/cursos', async (req, res) => {
  const { precioMax, orden = 'titulo' } = req.query;
  const cursos = await listar({ precioMax, orden });
  res.json(cursos);
});
```

El valor por defecto es una decisión de producto, no de Git. Antes de cerrar, hay que confirmarlo con Alicia y
con Bruno, porque cambia la respuesta de la ruta cuando no llega el parámetro `orden`. La comprobación tiene
tres partes:

```text
$ grep -n '^<<<<<<<\|^=======$\|^>>>>>>>' src/rutas/cursos.js
$ npm test
$ curl -i 'http://localhost:3000/api/cursos?orden=precio&precioMax=50'
```

La primera no debe devolver líneas. La segunda debe pasar. La tercera debe responder 200 con cursos de precio
menor o igual que 50, ordenados por precio.

**Paso 3. Cerrar la fusión.**

```text
$ git add src/rutas/cursos.js
$ git commit
$ git push origin main
```

Git propone un mensaje por defecto, `Merge branch 'feature/orden-alfabetico'`. Conviene cambiarlo por algo que
diga qué se integró y qué decisión se tomó, por ejemplo: `Fusiona feature/orden-alfabetico en main: orden
alfabético por defecto, filtro de precio conservado`.

No se deben usar ahora `git checkout --ours` ni `--theirs` sobre el fichero entero, porque descartan el trabajo
de uno de los dos lados sin que nadie lo vea. Tampoco `git push --force` sobre `main`. `git merge --abort`
existe para volver al punto anterior si la decisión es empezar de otra forma, pero no es el camino de este
caso.

**Paso 4. La política y el rebase.** Para un equipo de tres personas, una política sencilla:

- Ramas cortas, que se integren en `main` a diario o cada pocos días, para que los conflictos sean pequeños.
- `main` siempre desplegable, con los cambios integrados por pull request y revisión de al menos una persona.
- Antes de abrir un pull request, la rama se actualiza con `main`.
- Rebase solo en ramas propias que nadie más usa y que no se han publicado, o que solo usa quien las rebasa.
  Nunca en `main` ni en ramas compartidas.
- Mensajes de fusión y de commit en español, en imperativo, con el alcance y la decisión.

Sobre Bruno, hay dos opciones defendibles para actualizar su rama antes de fusionar: `git rebase main` dentro de su rama, que deja la historia lineal, o `git merge main` dentro de su rama, que no reescribe nada y deja rastro. Con una rama que solo usa Bruno, el rebase es correcto. Si la rama estaba publicada y la usaba alguien más, rebasarla obliga a reescribir commits ajenos y a forzar el envío.

En ese caso, la opción segura es la fusión. Lo que debía haber hecho Bruno, en cualquiera de las dos variantes, es actualizar su rama con `main` antes del intento final, porque así el conflicto se ve en su rama y no en `main`.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (lectura de la intención de cada lado, sin elegir uno a ciegas).
- Apartado 2: 3 puntos (resolución que conserva las dos intenciones y comprobación con marcadores, tests y una petición).
- Apartado 3: 2 puntos (cierre con `git add` y commit con mensaje explicativo, y comandos peligrosos evitados).
- Apartado 4: 3 puntos (política de ramas concreta, con el rebase permitido y prohibido según la rama, y justificación).

**Comentario.** Un conflicto grande rara vez es mala suerte. Casi siempre es una rama que vivió demasiado sin
integrarse. El coste no está en el conflicto, sino en leer dos intenciones y en decidir un valor por defecto
que nadie había discutido. Para el técnico: el apartado «Git: ramas, fusiones, etiquetas y ganchos», el procedimiento 9, la decisión 5.4 y el error 9 de la parte 2.

---

## Caso 8. Entregar la aplicación: documentación, normativa y lista de verificación

**Nivel: 3. Integra apartados del técnico**

**Enunciado.** La aplicación de cursos, con los casos 2 a 6 ya corregidos, se entrega a la academia para que
la mantenga otra persona. Hay que entregar tres cosas: el documento de operación, un registro de decisiones y
la lista de verificación de la entrega. La academia vende cursos online, con cuenta de usuario y cookies de
sesión. Tiene además una herramienta de analítica de terceros cuya continuidad aún no se ha decidido.

**Se pide.**

1. Escribe el documento de operación: qué es, cómo se arranca, dónde viven los secretos, cómo se restaura y
   quién responde.
2. Escribe un registro de decisiones (ADR) sobre el cambio en dos fases del caso 4.
3. Escribe la lista de verificación de la entrega. Cada ítem debe tener una prueba repetible y un caso que lo
   cubra.
4. Di qué normativa aplica al publicar, qué debe decidir la academia sobre la analítica y qué le falta hoy al
   sitio.

**Solución.**

**Paso 1. El documento de operación.** Cinco secciones, cortas y verificables:

```text
# Operación de la aplicación de cursos

## Qué es
Aplicación Node con Express 5 y PostgreSQL 19. Versión desplegada: 2.0.0.

## Cómo se arranca
docker compose up -d, con el fichero docker-compose.yml del caso 4.

## Dónde viven los secretos
secretos/bd_password.txt, solo en el servidor, fuera de git. Quien rota la contraseña
cambia el fichero y reinicia los servicios, en ese orden.

## Cómo se restaura
Procedimiento del caso 5: copia diaria fuera del servidor, restauración en base separada
y recuento de verificación. El tiempo medido en la última prueba se anota en el registro
de pruebas de restauración, con fecha.

## Quién responde
El equipo técnico de la academia, con un contacto de guardia que debe figurar en el
registro de incidencias.
```

No se pone ninguna contraseña en el documento. Un documento de operación que contiene un secreto es un
incidente en sí mismo.

**Paso 2. El registro de decisiones.**

```text
# ADR 004: Cambios de esquema en dos fases, expansión y contracción

Estado: aceptada, 2026-11-27.
Contexto: la versión 2 renombra titulo a nombre. Hacerlo de golpe rompe la versión 1
durante el despliegue y elimina la posibilidad de volver atrás.
Decisión: la migración de expansión solo añade columnas. La de contracción, que borra
la columna antigua, se ejecuta como mínimo dos semanas después, con aprobación explícita.
Consecuencias: durante ese tiempo hay columnas duplicadas. La versión 2 lee con COALESCE.
La contracción es un paso manual que alguien debe recordar.
Alternativa descartada: renombrado directo con ventana de mantenimiento. Implica un corte
visible y deja sin reversión limpia.
```

El ADR no solo cuenta lo que se hizo, también lo que se descartó y lo que cuesta. Sin la alternativa
descartada, dentro de un año nadie sabrá por qué el esquema tiene columnas duplicadas.

**Paso 3. La lista de verificación.** Cada ítem tiene una prueba que cualquiera puede repetir y un caso que lo
cubre:

| Ítem | Cómo se comprueba | Caso |
| --- | --- | --- |
| El certificado es válido y tiene la cadena completa | `openssl s_client` devuelve `Verify return code: 0 (ok)` | 3 |
| El sitio sirve HSTS (seguridad estricta de transporte HTTP) | `curl -sI https://cursos.ejemplo.org/` y se busca la cabecera `Strict-Transport-Security` | 1 y TLS, parte 2 |
| El servicio responde detrás del proxy | `curl -i` a `/api/cursos` devuelve 200 | 2 |
| El puerto de la aplicación coincide en unidad y proxy | `ss -ltnp` y la petición directa responden al mismo puerto | 2 |
| La migración termina antes de arrancar la aplicación | `docker compose` espera `service_completed_successfully` | 4 |
| Hay una restauración reciente con tiempo anotado | Registro de pruebas con fecha, menos de 30 días | 5 |
| El p95 cumple el objetivo | `k6 run` termina sin fallar el umbral | 6 |
| Hay aviso de caducidad del certificado | El cron de `openssl x509 -checkend` está instalado y se ha probado | 3 |
| La versión está etiquetada y fusionada en `main` | `git tag` lista la versión y `git branch --no-merged main` no devuelve ramas | 7 |

Si un ítem no tiene prueba, no entra en la lista. Eso es lo que la convierte en una lista de verificación y
no de deseos.

**Paso 4. La normativa y la analítica.** Al publicar, aplican tres normas:

- Aviso legal. Un sitio con actividad económica debe identificar al titular, con nombre o razón social,
  domicilio y correo de contacto. Es la obligación de información general de la LSSI-CE (Ley de Servicios de la Sociedad de la Información y de Comercio Electrónico), artículo 10.
- Información de protección de datos. Al recoger datos en el registro y en la compra, hay que informar del
  responsable, la finalidad y la base legal, en el momento de la recogida. Es el artículo 13 del RGPD (Reglamento General de Protección de Datos).
- Cookies. La cookie de sesión es técnica y necesaria, y no exige consentimiento según la guía de la Agencia
  Española de Protección de Datos [comprobar la versión vigente]. La analítica de terceros sí lo exige, antes
  de instalarla, con un panel para aceptar o rechazar.

Sobre la analítica, hay dos opciones defendibles. La primera es eliminarla. Entonces el problema desaparece y
la academia pierde esos datos. La segunda es mantenerla con un gestor de consentimiento y documentarlo. Ambas
sirven. La decisión depende de si la academia usa esos datos.

Hoy falta el aviso legal, la política de protección de datos y el panel de cookies. Las licencias del software
de terceros también deben revisarse antes de la entrega [comprobar con las herramientas de licencias del
gestor de paquetes].

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (documento de operación con las cinco secciones y sin ningún secreto en claro).
- Apartado 2: 2 puntos (ADR con estado, contexto, decisión, consecuencias y alternativa descartada).
- Apartado 3: 3 puntos (lista de verificación con prueba repetible y caso enlazado en cada ítem, sin ítems sin prueba).
- Apartado 4: 3 puntos (aviso legal por LSSI-CE, información por RGPD, analítica con dos opciones, y lo que falta reconocido).

**Comentario.** La lista de verificación no es una lista de deseos: si un ítem no tiene prueba, no entra. Lo que
más se olvida es la documentación de decisiones y la normativa. Nadie las rompe, así que nadie las mira hasta
la primera reclamación. Para el técnico, este caso integra «Documentación: tipos y registro de decisiones» y la sección «Perspectiva
profesional» (cumplimiento y entrega), de la parte 2, y también «TLS y certificados en nginx» y «Registro
estructurado y métricas», de la misma parte.

---

## Autocorrección

| Caso | Tema | Si has fallado | Qué repasar | Apartado del técnico |
| --- | --- | --- | --- | --- |
| 1 | Sitio estático, dominio y TLS | CNAME en el dominio raíz, o certificado pedido antes que el DNS | Registros, TTL, certbot y renovación | Parte 1, 2.1 «Registros DNS» y 2.2 «Fichero de zona y TTL»; parte 2, «TLS y certificados en nginx» y procedimiento 1 |
| 2 | 502 de nginx | Reinicios sin leer el registro, puerto distinto al del upstream | Upstream, `ss`, servicios con systemd | Parte 1, 2.9.2, 2.8.3 y error E2 |
| 3 | Cadena y caducidad | `curl -k` como arreglo, copia a mano del certificado | Cadena, `openssl`, ganchos de renovación | Parte 2, procedimiento 2, errores 1 y 2 y «Registro estructurado y métricas» |
| 4 | Migraciones y despliegue | Borrar la columna antigua en la misma entrega | Expansión y contracción, Compose, secretos | Parte 2, procedimiento 5, decisión 5.1, error 7, «Dockerfile» y «Compose» |
| 5 | Copia y restauración | Dar la copia por buena sin restaurarla | RPO y RTO, `pg_restore`, tiempo medido | Parte 2, «Copias con pg_dump y pg_restore», procedimiento 7 y decisión 5.3 |
| 6 | Percentiles | Reportar la media, muestra pequeña, p99 sin datos | Percentiles, umbrales, pruebas de carga | Parte 2, «Prueba de carga con k6» y procedimiento 8 |
| 7 | Conflicto y política de ramas | Elegir un lado con `--ours` o `--theirs` | Fusiones, rebase, convenciones de mensaje | Parte 2, «Git: ramas, fusiones, etiquetas y ganchos», procedimiento 9 y decisión 5.4 |
| 8 | Entrega | Ítems sin prueba, normativa olvidada | Documentación, normativa, lista de verificación | Parte 2, «Documentación: tipos y registro de decisiones» y «Perspectiva profesional» |

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
