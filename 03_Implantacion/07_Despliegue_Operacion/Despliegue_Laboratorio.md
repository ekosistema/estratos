---
title: "Despliegue y operación · Guía de laboratorio"
description: "Esta guía propone seis prácticas para comprobar DNS y HTTP, servir un sitio con nginx, activar HTTPS, desplegar una aplicación con base de datos, restaurar una copia y medir la carga."
section: implantacion
unit: despliegue
unit_n: 7
kind: laboratorio
order: 80
revision: 2026-11
estado: borrador
ejecutado: si
entorno: "Ubuntu 26.04.1 LTS en contenedor, nginx 1.28.3 y 1.30.8, Node 26.13.1, PostgreSQL 19, Docker 29.9 y k6 2.4, noviembre de 2026"
tags:
  - dns
  - http
  - nginx
  - tls
  - docker
  - copias
  - laboratorio
---

# Despliegue y operación · Guía de laboratorio

> **Cómo usar esta guía.** Trabaja en Ubuntu 26.04 LTS (soporte a largo plazo), en máquina virtual o contenedor, como indica el [Entorno de referencia](../../00_Indice/Entorno_de_referencia.md). Crea una carpeta `~/desarrollo-web-lab/` fuera del escritorio y dentro, una carpeta por práctica. Los datos son inventados y no hace falta dominio ni pagar nada. Los puertos son 3000, 4000, 8080 y 8443 para los servicios, y 5432 solo dentro de Docker. Si uno está ocupado, cámbialo y anótalo en tu informe. La teoría está en el [Técnico, parte 1](Despliegue_Tecnico_Parte1.md) y en el [Técnico, parte 2](Despliegue_Tecnico_Parte2.md).

> **Estado de ejecución: ejecutada el 28 de noviembre de 2026.** Las seis prácticas se ejecutaron enteras. Las prácticas 1 a 3 se hicieron en un contenedor Ubuntu 26.04.1 LTS (Docker Desktop sobre Windows), con Node 26.13.1, nginx 1.28.3 (el paquete de Ubuntu) y OpenSSL 3.5.5. Como el contenedor no tiene `systemd`, `systemctl reload nginx` se sustituyó por `nginx -s reload`. La configuración de las prácticas 2 y 3 se comprobó también con la imagen `nginx:1.30` (1.30.8), con las mismas respuestas. Las prácticas 4 a 6 usaron Docker 29.9.3, Compose 5.7, `postgres:19`, `node:26-alpine` y k6 2.4.0 en contenedor. Las salidas son copias de esa ejecución, recortadas donde aparece `...`; las fechas y los identificadores cambian en cada ejecución. Si tu salida difiere en el texto exacto, importa el resultado que describe la práctica y anota la diferencia.

## Práctica 1. DNS y HTTP a mano con dig y curl

**Ejecutada con:** Ubuntu 26.04.1 LTS (contenedor), dig 9.20.24, curl 8.18.0 y Node 26.13.1, el 28 de noviembre de 2026.

### Objetivo

Consultar registros DNS (sistema de nombres de dominio) con `dig`, leer el TTL (tiempo de vida) y comprobar la caché de un resolutor, y ver la respuesta HTTP (protocolo de transferencia de hipertexto) completa con su código y sus cabeceras. Al terminar sabrás separar lo que decide el DNS (a qué dirección se llama) de lo que decide el servidor web (qué responde).

### Requisitos (software gratuito y versión)

- Ubuntu 26.04 LTS con acceso a Internet y permiso de `sudo`. Gratuito.
- `dig`, del paquete `dnsutils` (en Ubuntu 26.04 instala `dig` 9.20). Gratuito.
- `curl` 8.x (Ubuntu 26.04 trae la 8.18). Gratuito.
- Node 26 LTS, para el servidor de prueba del paso 9. Gratuito.

### Pasos

1. Instala las herramientas con `sudo apt update` y después `sudo apt install dnsutils curl`.
2. Comprueba las versiones con `dig -v` y `curl --version`.
3. Consulta el registro A de un dominio reservado para documentación: `dig +noall +answer example.com A`. La segunda columna es el TTL, en segundos.
4. Repite la consulta dos veces seguidas. Si el resolutor tiene caché, el TTL del segundo intento es igual o menor que el del primero.
5. Consulta otros registros: `dig +short example.com NS`, `dig +short gmail.com MX` (servidores de correo, con su prioridad) y `dig +short gmail.com TXT` (textos, por ejemplo SPF).
6. Traza la resolución desde la raíz con `dig +trace example.com A`. Lee cada salto: servidores raíz, servidores del dominio `com` y servidor autoritativo. Si no ves ningún salto, tu red o tu resolutor bloquea las consultas directas a los servidores raíz (pasa en Docker Desktop): está en «Si falla».
7. Pide la respuesta HTTP de una web pública: `curl -i https://example.com/`. Si tu red filtra ese dominio, usa `https://example.org/`. Lee la línea de estado, las cabeceras y el inicio del cuerpo.
8. Consulta el mismo nombre por el mecanismo del sistema con `getent hosts example.com`. Comprueba que la IP (protocolo de Internet) coincide con la de `dig`.
9. Crea `servidor.mjs` con el contenido siguiente y arráncalo con `node servidor.mjs`. Déjalo en marcha en una terminal.

```js
import { createServer } from "node:http";

createServer((req, res) => {
  if (req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end("<p>Inicio</p>");
  }
  if (req.url === "/nuevo") {
    res.writeHead(301, { Location: "/" });
    return res.end();
  }
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("No existe");
}).listen(8080, () => console.log("Escuchando en 8080"));
```

10. En otra terminal pide `curl -i http://localhost:8080/`, `curl -i http://localhost:8080/nuevo` y `curl -i http://localhost:8080/otra`. Compara el código de cada respuesta. Después repite `curl -iL http://localhost:8080/nuevo` y observa que `-L` sigue la redirección.

### Resultado esperado

La consulta del paso 3 devuelve una línea con esta forma. El TTL y la IP cambian con el tiempo; lo que debe cumplirse es la forma:

```text
example.com.    245    IN    A    104.20.23.154
example.com.    245    IN    A    172.66.147.243
```

Hay dos líneas porque el dominio tiene dos direcciones. Dos consultas con dos segundos de diferencia dieron TTL 245 y 243: bajó, como debe. Tu TTL y tus IP serán otros.

La respuesta del paso 7 empieza por la línea de estado, con código 200, seguida de cabeceras como `content-type`. La versión HTTP la elige el servidor: con `example.org` y curl 8.18 la línea de estado es `HTTP/2 200` y los nombres de las cabeceras salen en minúsculas.

Las tres respuestas del paso 10 son estas. Node añade cabeceras como `Date`, así que no hace falta que coincidan línea a línea:

```text
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
...

<p>Inicio</p>
```

```text
HTTP/1.1 301 Moved Permanently
Location: /
...
```

```text
HTTP/1.1 404 Not Found
Content-Type: text/plain; charset=utf-8
...

No existe
```

### Comprobación

- `dig` devuelve un TTL numérico en cada consulta.
- Entre dos consultas seguidas, el TTL no sube.
- `/nuevo` responde 301 con `Location: /`, y con `-L` la petición termina en 200.
- Sabes decir qué respondió el DNS (la dirección) y qué respondió el servidor (el código y las cabeceras).

### Si falla

- **`dig: command not found`.** El paquete no está instalado o tiene otro nombre. Diagnóstico: `which dig` no devuelve nada. Arreglo: instala `dnsutils` o `bind9-dnsutils`.
- **`connection timed out; no servers could be reached`.** No hay red o el resolutor no contesta. Diagnóstico: `cat /etc/resolv.conf` y `ping -c 1 1.1.1.1`. Si el ping funciona y `dig` no, el problema es el DNS. Arreglo: prueba `dig @1.1.1.1 example.com A` y revisa la configuración de red.
- **`EADDRINUSE` al arrancar `servidor.mjs`.** Otro proceso usa el 8080. Diagnóstico: `sudo ss -ltnp | grep 8080` muestra el proceso. Arreglo: para ese proceso o cambia el puerto y anótalo.
- **`dig +trace` termina sin mostrar ningún salto.** Solo aparece `;; Received 17 bytes from ...` del resolutor local. La red o el resolutor no deja pasar consultas directas a los servidores raíz. Diagnóstico: `dig @1.1.1.1 example.com A` sí responde. Arreglo: haz el paso 6 desde una red sin filtros, o salta el paso y lee una traza de ejemplo de la documentación de `dig`.
- **`curl: (35) TLS connect error ... unexpected eof while reading` con `https://example.com/`.** La conexión TCP (protocolo de control de transmisión) se abre y el servidor, o algo en medio, corta la negociación TLS (seguridad de la capa de transporte). Pasó en esta ejecución solo con ese dominio, mientras `https://example.org/` respondía con normalidad. Diagnóstico: `curl -v` muestra el corte justo después del `Client hello`. Arreglo: usa otro dominio reservado para documentación y anota el fallo en tu informe.

### Variantes

- Usa `curl -v https://example.com/` y lee las líneas que empiezan por `*`: conexión, negociación TLS y certificado. Esa salida prepara la práctica 3.
- Consulta el registro TXT de un dominio que uses en tu trabajo y compara lo que ves con lo que dice la documentación de su proveedor de correo `[comprobar]`.

## Práctica 2. Nginx sirviendo un sitio y proxy inverso

**Ejecutada con:** Ubuntu 26.04.1 LTS (contenedor), nginx 1.28.3 del paquete de Ubuntu y Node 26.13.1. La misma configuración se comprobó con nginx 1.30.8 (imagen `nginx:1.30`) y respondió igual.

### Objetivo

Instalar nginx, servir una carpeta estática y reenviar `/api/` a la aplicación de Node. Verás que nginx recibe la petición y decide a quién se la pasa. Después romperás el reenvío para ver un 502 y leer el registro de error.

### Requisitos (software gratuito y versión)

- Ubuntu 26.04 LTS con permiso de `sudo`. Gratuito.
- nginx, de los repositorios de Ubuntu (Ubuntu 26.04 trae la 1.28.3) o de nginx.org (rama estable 1.30). Las prácticas dan el mismo resultado con las dos. Gratuito.
- Node 26 LTS y el archivo `servidor.mjs` de la práctica 1. Gratuito.
- curl.

### Pasos

1. Instala nginx con `sudo apt install nginx` y comprueba `nginx -v`.
2. Crea la carpeta del sitio con `sudo mkdir -p /srv/practica2` y, con `sudo nano /srv/practica2/index.html`, escribe una página mínima: `<!DOCTYPE html>`, `<html lang="es">`, `<meta charset="utf-8">`, un `<title>` y un `<h1>` que diga «Sitio estático servido por nginx». Da permiso de lectura con `sudo chmod -R a+rX /srv/practica2`. No lo pongas en tu carpeta personal: el usuario de nginx no puede leer dentro de ella en muchos sistemas.
3. Crea `/etc/nginx/sites-available/practica2` con el bloque siguiente y activa el sitio con `sudo ln -s /etc/nginx/sites-available/practica2 /etc/nginx/sites-enabled/`.

```nginx
server {
    listen 8080;
    server_name localhost;

    root /srv/practica2;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

4. Comprueba la sintaxis con `sudo nginx -t` y recarga con `sudo systemctl reload nginx`. En un contenedor sin `systemd`, recarga con `sudo nginx -s reload`. Si la instalación creó el sitio por defecto, quita su enlace de `sites-enabled`.
5. Cambia el `listen` de `servidor.mjs` de la práctica 1 de 8080 a 3000 y arráncalo en una terminal. El 8080 lo usa nginx.
6. Prueba las tres rutas: `curl -i http://localhost:8080/`, `curl -i http://localhost:8080/api/` y `curl -i http://localhost:8080/no-existe`.
7. Mira el registro de acceso con `sudo tail -n 3 /var/log/nginx/access.log`. Cada petición aparece con su código.
8. Romper: para Node con Ctrl+C y repite `curl -i http://localhost:8080/api/`. Después lee el registro de error con `sudo tail -n 2 /var/log/nginx/error.log`.
9. Arreglar: arranca Node de nuevo en el puerto 3000 y repite el paso 8. Debe volver a responder 200.

### Resultado esperado

Tras el paso 4:

```text
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
```

En el paso 6, la raíz devuelve la página de `/srv/practica2`, la ruta `/api/` devuelve el `<p>Inicio</p>` que genera Node y la ruta inexistente devuelve el 404 de nginx. Fíjate en dos detalles: la cabecera `Server` dice `nginx/1.28.3 (Ubuntu)`, y solo la respuesta de Node lleva `charset=utf-8`:

```text
HTTP/1.1 200 OK
Server: nginx/1.28.3 (Ubuntu)
Content-Type: text/html
Content-Length: 163
...

<!DOCTYPE html>
<html lang="es">
```

```text
HTTP/1.1 200 OK
Server: nginx/1.28.3 (Ubuntu)
Content-Type: text/html; charset=utf-8
Transfer-Encoding: chunked
...

<p>Inicio</p>
```

```text
HTTP/1.1 404 Not Found
Server: nginx/1.28.3 (Ubuntu)
Content-Type: text/html
...
<center><h1>404 Not Found</h1></center>
```

Con Node parado (paso 8), la respuesta de `/api/` es un 502 y el registro de error dice que la conexión con el servidor de destino se rechazó. El texto exacto varía según la versión; este es el de nginx 1.28.3:

```text
HTTP/1.1 502 Bad Gateway
Server: nginx/1.28.3 (Ubuntu)
...
<title>502 Bad Gateway</title>
```

```text
connect() failed (111: Connection refused) while connecting to upstream, client: 127.0.0.1, server: localhost, request: "GET /api/ HTTP/1.1", upstream: "http://127.0.0.1:3000/", host: "localhost:8080"
```

### Comprobación

- `nginx -t` indica que la sintaxis es correcta.
- La raíz se sirve desde el disco y `/api/` desde Node. Puedes distinguirlas por el contenido.
- Con Node parado, `/api/` devuelve 502 y el registro dice `Connection refused`. Con Node arriba, vuelve a 200.
- Sabes explicar qué hace la barra final de `proxy_pass` (lo vemos en Si falla).

### Si falla

- **`nginx: [emerg] bind() to 0.0.0.0:8080 failed (98: Address already in use)`.** Otro proceso ocupa el 8080, a menudo el servidor de la práctica 1. Diagnóstico: `sudo ss -ltnp | grep 8080`. Arreglo: para ese proceso y recarga nginx.
- **La raíz devuelve 403 Forbidden.** El usuario de nginx no puede leer la carpeta. En `error.log` aparece `Permission denied`. Arreglo: `sudo chmod -R a+rX /srv/practica2` y comprueba que existe `index.html`.
- **`/api/` devuelve 404 de Node, no 200.** Falta la barra final en `proxy_pass`. Sin ella, nginx envía `/api/` tal cual y Node no tiene esa ruta. Con ella, la barra sustituye al prefijo `/api/`. Arreglo: añade la barra, valida con `sudo nginx -t` y recarga.

### Variantes

- Quita la barra final de `proxy_pass`, recarga y repite el paso 6. Ese es el fallo más común de un proxy inverso, y ahora sabes reconocerlo.
- Cambia el `listen` a 4000 en el sitio y en las pruebas. El puerto es una decisión de configuración, no una propiedad del servicio.
- Activa `gzip on;` en el bloque `server` y pide `curl -i -H "Accept-Encoding: gzip" http://localhost:8080/`. Busca la cabecera `Content-Encoding`: con la configuración por defecto aparece (`gzip`) incluso con esta página de 163 bytes, y el `ETag` pasa a ser débil (`W/`).

## Práctica 3. HTTPS con certificado y cabeceras de seguridad (romper y arreglar)

**Ejecutada con:** Ubuntu 26.04.1 LTS (contenedor), OpenSSL 3.5.5, curl 8.18.0 y nginx 1.28.3 de la práctica 2. Probada también con nginx 1.30.8.

### Objetivo

Crear un certificado autofirmado, servir la página de la práctica 2 por HTTPS (HTTP sobre TLS) y añadir cabeceras de seguridad. Antes, provocarás un error de nombre en el certificado para leer el fallo. Al final, verás cómo una cabecera desaparece cuando un bloque `location` declara sus propias cabeceras.

### Requisitos (software gratuito y versión)

- Ubuntu 26.04 LTS con permiso de `sudo`. Gratuito.
- OpenSSL 3.x, del paquete `openssl`. Gratuito.
- nginx 1.30 y el sitio de la práctica 2 en `/srv/practica2`.
- curl.
- Opcional: Chromium 159 para ver el aviso del navegador ante un certificado autofirmado. Gratuito.

### Pasos

1. Comprueba la versión con `openssl version`.
2. Genera un certificado que solo cubre `localhost`, a propósito. Los certificados se identifican por nombres (el campo `subjectAltName`), no por el campo antiguo `CN`:

```bash
sudo mkdir -p /etc/ssl/practica3
sudo openssl req -x509 -newkey rsa:2048 -sha256 -days 30 -nodes \
  -keyout /etc/ssl/practica3/clave.key \
  -out /etc/ssl/practica3/certificado.crt \
  -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost"
sudo chmod 600 /etc/ssl/practica3/clave.key
```

3. Crea `/etc/nginx/sites-available/practica3` con el bloque siguiente, sin cabeceras por ahora, y actívalo con un enlace en `sites-enabled`:

```nginx
server {
    listen 8443 ssl;
    server_name localhost;

    ssl_certificate     /etc/ssl/practica3/certificado.crt;
    ssl_certificate_key /etc/ssl/practica3/clave.key;
    ssl_protocols       TLSv1.2 TLSv1.3;

    root /srv/practica2;
    index index.html;
}
```

4. Comprueba con `sudo nginx -t`, recarga con `sudo systemctl reload nginx` y verifica el puerto con `sudo ss -ltnp | grep 8443`.
5. Pide la página usando el certificado como ancla de confianza: `curl -i --cacert /etc/ssl/practica3/certificado.crt https://localhost:8443/`.
6. Pide la misma página por la IP: `curl -i --cacert /etc/ssl/practica3/certificado.crt https://127.0.0.1:8443/`. Lee el error. Es el fallo que buscamos.
7. Arregla el certificado. Vuelve a ejecutar el comando del paso 2 con `-addext "subjectAltName=DNS:localhost,IP:127.0.0.1"`, recarga nginx y repite el paso 6.
8. Añade las cabeceras de seguridad. Crea `/etc/nginx/snippets/cabeceras-seguridad.conf` con este contenido. Después, en el bloque de `practica3`, añade la línea `include snippets/cabeceras-seguridad.conf;` justo después de `ssl_protocols`:

```nginx
add_header Strict-Transport-Security "max-age=300" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; frame-ancestors 'none'" always;
```

   Usa `max-age=300` a propósito: con un certificado autofirmado, un navegador que recuerde la política HSTS (seguridad estricta de transporte HTTP) bloqueará `localhost:8443` durante 5 minutos. Con curl no ocurre. Si lo pruebas en Chromium, usa una ventana de incógnito.

9. Recarga y comprueba: `curl -sI --cacert /etc/ssl/practica3/certificado.crt https://localhost:8443/`.
10. Romper: añade al mismo bloque un `location` que sirva el index con caché propia:

```nginx
    location = /index.html {
        add_header Cache-Control "public, max-age=3600";
        try_files /index.html =404;
    }
```

    Recarga y pide `curl -sI --cacert ... https://localhost:8443/index.html`. Después pide `/` con el mismo comando. Compara las cabeceras de las dos respuestas.

11. Arreglar: dentro del `location` del paso 10, después de `add_header Cache-Control`, añade `include snippets/cabeceras-seguridad.conf;`. Recarga y repite el paso 10. Las dos rutas deben llevar las cinco cabeceras.

### Resultado esperado

Tras el paso 6, con el certificado sin IP, curl no termina la conexión y muestra un error de nombre. El texto exacto depende de la versión de curl; este es el de curl 8.18.0:

```text
curl: (60) SSL: no alternative certificate subject name matches target ipv4 address '127.0.0.1'
```

Tras el paso 7, la misma petición devuelve `HTTP/1.1 200 OK`.

Tras el paso 9, la respuesta de `/` contiene las cinco cabeceras, entre otras:

```text
HTTP/1.1 200 OK
Server: nginx/1.28.3 (Ubuntu)
Content-Type: text/html
...
Strict-Transport-Security: max-age=300
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; frame-ancestors 'none'
```

Tras el paso 10, `/index.html` devuelve `Cache-Control: public, max-age=3600` y ninguna de las cinco cabeceras de seguridad. La ruta `/` devuelve exactamente lo mismo: nginx la atiende con una redirección interna a `/index.html`, así que responde ese `location` y no el del bloque `server`. Lo que pides no siempre es lo que responde, y por eso conviene probar las rutas reales. Tras el paso 11, aparecen las cinco de nuevo en las dos.

### Comprobación

- `openssl x509 -in /etc/ssl/practica3/certificado.crt -noout -text | grep -A1 "Subject Alternative Name"` muestra `DNS:localhost` y `IP Address:127.0.0.1` después del paso 7.
- La respuesta de `/` lleva las cinco cabeceras. La de `/index.html` las lleva después del paso 11.
- Sabes explicar por qué un `add_header` dentro de `location` sustituye al del bloque `server`, y no lo suma.

### Si falla

- **`curl: (60) SSL certificate OpenSSL verify result: self-signed certificate (18)`.** (Otras versiones de curl dicen `SSL certificate problem: self-signed certificate`.) Curl no confía en el certificado porque no usaste `--cacert`. Arreglo: añade `--cacert` con la ruta del certificado. El flag `-k` sirve para ver la respuesta, pero no es una solución.
- **`nginx: [emerg] SSL_CTX_use_PrivateKey_file` o `cannot load certificate`.** La clave y el certificado no coinciden, o una ruta no existe. Arreglo: revisa las rutas y regenera los dos ficheros juntos con el mismo comando.
- **Las cabeceras no aparecen aunque están en el fichero.** Falta la recarga, o la ruta pedida la atiende un `location` con sus propias cabeceras (paso 10). Arreglo: `sudo nginx -t && sudo systemctl reload nginx`, y pide con `curl -sI` la ruta que te interesa, no solo `/`.

### Variantes

- Con un dominio de prueba gratuito y público, Let's Encrypt emite certificados válidos para navegadores. Necesita que el servidor sea accesible desde Internet y tiene límites de emisión `[comprobar requisitos y límites vigentes]`.
- Ejecuta `openssl s_client -connect localhost:8443 -servername localhost` y lee la cadena de certificados y la versión de TLS negociada.
- Abre `/srv/practica2` con un formulario que tenga un script en línea y pásalo por esta práctica. La consola de Chromium mostrará un aviso de CSP (política de seguridad de contenidos) que bloquea ese script. Es lo esperado: la solución es mover el script a un fichero propio y enlazarlo.

## Práctica 4. Contenedor de la aplicación con base de datos y migración (romper y arreglar)

**Ejecutada con:** Docker 29.9.3 con Compose 5.7.0 (Docker Desktop sobre Windows), imágenes `node:26-alpine` y `postgres:19` (ambas etiquetas existen) y Express 5.3.0, el 28 de noviembre de 2026.

### Objetivo

Empaquetar una API (interfaz de programación de aplicaciones) pequeña en un contenedor, levantar PostgreSQL junto a ella, aplicar una migración antes de arrancar la aplicación y comprobar que la base no queda expuesta al exterior. Después romperás la migración para leer por qué la aplicación no arranca, y la corregirás.

### Requisitos (software gratuito y versión)

- Docker Engine con Compose v2. Gratuito. Tu usuario debe poder ejecutar `docker` (grupo `docker`) o usarás `sudo docker`.
- Node 26 LTS y npm 11, para crear el proyecto y el `package-lock.json` que necesita `npm ci`. Gratuito.
- curl.

### Pasos

1. Comprueba las herramientas: `docker --version` y `docker compose version`.
2. Crea la carpeta `practica-4`, entra en ella y ejecuta `npm init -y`, `npm pkg set type=module` y `npm install express@5.3 pg`.
3. Crea `src/servidor.js`. Express 5 envía al manejador de errores las promesas rechazadas, así que no hace falta un `try` en cada ruta. El manejador `pool.on("error")` evita que Node termine cuando la base cierra una conexión inactiva; lo comprobarás en la práctica 6:

```js
import express from "express";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
// Sin este manejador, perder una conexión inactiva tumba el proceso.
pool.on("error", (error) => console.error("conexión inactiva perdida:", error.message));
const app = express();
app.use(express.json());

app.get("/salud", async (_req, res) => {
  const { rows } = await pool.query("SELECT 1 AS ok");
  res.json({ estado: "correcto", bd: rows[0].ok === 1 });
});

app.get("/tareas", async (_req, res) => {
  const { rows } = await pool.query("SELECT id, titulo, hecha FROM tareas ORDER BY id");
  res.json(rows);
});

app.post("/tareas", async (req, res) => {
  const titulo = String(req.body?.titulo ?? "").trim();
  if (titulo.length < 2) return res.status(400).json({ error: "titulo demasiado corto" });
  const { rows } = await pool.query(
    "INSERT INTO tareas (titulo) VALUES ($1) RETURNING id, titulo, hecha",
    [titulo]
  );
  res.status(201).json(rows[0]);
});

app.listen(Number(process.env.PUERTO ?? 3000), () => console.log("Escuchando"));
```

4. Crea `src/migrar.js`. Aplica en orden los ficheros de `migraciones/`, cada uno en su transacción, y guarda en la tabla `migraciones` cuáles están aplicados:

```js
import pg from "pg";
import { readdir, readFile } from "node:fs/promises";

const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL });
await cliente.connect();
await cliente.query(
  "CREATE TABLE IF NOT EXISTS migraciones (nombre TEXT PRIMARY KEY, aplicada_en TIMESTAMPTZ NOT NULL DEFAULT now())"
);

const ficheros = (await readdir("migraciones")).filter((f) => f.endsWith(".sql")).sort();
for (const f of ficheros) {
  const { rowCount } = await cliente.query("SELECT 1 FROM migraciones WHERE nombre = $1", [f]);
  if (rowCount > 0) {
    console.log(`ya aplicada: ${f}`);
    continue;
  }
  const sql = await readFile(`migraciones/${f}`, "utf8");
  await cliente.query("BEGIN");
  try {
    await cliente.query(sql);
    await cliente.query("INSERT INTO migraciones (nombre) VALUES ($1)", [f]);
    await cliente.query("COMMIT");
    console.log(`aplicada: ${f}`);
  } catch (error) {
    await cliente.query("ROLLBACK");
    console.error(`fallo en ${f}: ${error.message}`);
    process.exit(1);
  }
}
await cliente.end();
```

5. Crea `migraciones/001_crear_tareas.sql`:

```sql
CREATE TABLE IF NOT EXISTS tareas (
  id SERIAL PRIMARY KEY,
  titulo TEXT NOT NULL,
  hecha BOOLEAN NOT NULL DEFAULT false,
  creada_en TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

6. Crea el `Dockerfile`. La imagen no ejecuta como administrador y copia solo lo necesario:

```dockerfile
FROM node:26-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY migraciones ./migraciones
USER node
EXPOSE 3000
CMD ["node", "src/servidor.js"]
```

7. Crea `.dockerignore` con `node_modules`, `.env` y `copias`, para que no entren en la imagen.
8. Crea `.env` con una línea, `BD_CLAVE=cambia-esta-clave-de-prueba`. Si usas Git, añade `.env` a `.gitignore`: la clave no debe subir al repositorio.
9. Crea `compose.yaml`. La base no publica ningún puerto; la aplicación publica el 4000 y escucha en el 3000 dentro de la red de Compose:

```yaml
services:
  db:
    image: postgres:19
    environment:
      POSTGRES_DB: tareas
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${BD_CLAVE}
    volumes:
      - datos_bd:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d tareas"]
      interval: 5s
      timeout: 3s
      retries: 10

  migrar:
    build: .
    command: ["node", "src/migrar.js"]
    environment:
      DATABASE_URL: postgres://app:${BD_CLAVE}@db:5432/tareas
    depends_on:
      db:
        condition: service_healthy

  app:
    build: .
    environment:
      DATABASE_URL: postgres://app:${BD_CLAVE}@db:5432/tareas
      PUERTO: "3000"
    ports:
      - "4000:3000"
    depends_on:
      migrar:
        condition: service_completed_successfully

volumes:
  datos_bd:
```

   El volumen se monta en `/var/lib/postgresql`, no en `/var/lib/postgresql/data`: desde PostgreSQL 18 la imagen guarda los datos en una subcarpeta por versión y se niega a arrancar si el volumen está en la ruta antigua (está en «Si falla»).

10. Levanta todo con `docker compose up --build -d` y mira el estado con `docker compose ps -a`. Lee el registro de la migración con `docker compose logs migrar`.
11. Prueba la API: `curl -i http://localhost:4000/salud`, después `curl -i -X POST -H "Content-Type: application/json" -d '{"titulo":"Probar la copia"}' http://localhost:4000/tareas` y por último `curl -s http://localhost:4000/tareas`.
12. Comprueba el aislamiento: `timeout 3 bash -c '</dev/tcp/127.0.0.1/5432' && echo abierto || echo cerrado`. Debe decir `cerrado`. Si dice `abierto`, comprueba antes si otro programa de tu equipo (por ejemplo, un PostgreSQL local) ya usa el 5432: esta prueba no distingue quién responde. Confírmalo con `docker compose port db 5432`, que imprime `:0` si la base no publica ningún puerto, o con la columna `PORTS` de `docker compose ps`.
13. Vuelve a aplicar migraciones con `docker compose run --rm migrar`. La salida debe decir `ya aplicada`.
14. Romper: crea `migraciones/002_prioridad.sql` con la línea `ALTER TABLE tareas ADD COLUMN prioridad INTEGER NOT NULL DEFAUL 1;`. Vuelve a ejecutar `docker compose up --build -d` y lee `docker compose logs migrar`.
15. Arreglar: cambia `DEFAUL` por `DEFAULT`, repite el paso 10 y comprueba con `docker compose exec db psql -U app -d tareas -c "SELECT nombre FROM migraciones;"` que aparecen los dos ficheros.

### Resultado esperado

Tras el paso 10, la migración y el estado de los servicios se leen así:

```text
migrar-1  | aplicada: 001_crear_tareas.sql
```

```text
NAME                  SERVICE   STATUS                    PORTS
practica-4-app-1      app       Up                        0.0.0.0:4000->3000/tcp, [::]:4000->3000/tcp
practica-4-db-1       db        Up (healthy)              5432/tcp
practica-4-migrar-1   migrar    Exited (0)
```

El nombre de los contenedores empieza por el de la carpeta. `migrar` aparece terminado con código 0 porque `docker compose ps -a` también lista los contenedores parados. La base muestra `5432/tcp` sin `0.0.0.0`, es decir, sin puerto publicado.

El paso 11 responde así. La respuesta de `/salud` incluye `"bd":true`:

```text
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
...
{"estado":"correcto","bd":true}
```

```text
HTTP/1.1 201 Created
...
{"id":1,"titulo":"Probar la copia","hecha":false}
```

En el paso 12 la salida es `cerrado`. En el paso 13, `ya aplicada: 001_crear_tareas.sql`.

Con la migración rota (paso 14), el registro muestra el fallo y el código de salida 1. La aplicación no llega a arrancar:

```text
migrar-1  | ya aplicada: 001_crear_tareas.sql
migrar-1  | fallo en 002_prioridad.sql: syntax error at or near "DEFAUL"
```

`docker compose up` termina con el aviso `service "migrar" didn't complete successfully: exit 1`, el contenedor `app` queda creado pero sin arrancar y `002_prioridad.sql` no aparece en la tabla `migraciones`. Mientras la migración esté rota, la aplicación no sirve nada.

### Comprobación

- `docker compose ps -a` muestra la base sin puerto publicado al host y la aplicación en el 4000.
- `/salud` responde `"bd":true` y `/tareas` devuelve la tarea creada.
- La segunda ejecución de la migración dice `ya aplicada`.
- Con la migración rota, la transacción se deshace y `002_prioridad.sql` no aparece en la tabla `migraciones`.

### Si falla

- **`db` sale con código 1 y el registro dice `in 18+, these Docker images are configured to store database data in a format which is compatible with "pg_ctlcluster"`.** El volumen está montado en `/var/lib/postgresql/data`. Diagnóstico: `docker compose logs db`. Arreglo: móntalo en `/var/lib/postgresql`, borra los datos de prueba con `docker compose down -v` y vuelve a levantar.
- **`migrar` sale con `password authentication failed for user "app"`.** PostgreSQL guarda la clave en el primer arranque del volumen. Si cambiaste `BD_CLAVE` después, no coincide. Diagnóstico: compara `.env` con el volumen. Arreglo: `docker compose down -v` borra los datos de prueba (dilo en tu informe) y vuelve a levantar.
- **`localhost:4000` responde `connection refused`.** La aplicación no arrancó, o el puerto 4000 está ocupado. Diagnóstico: `docker compose ps -a` muestra `app` sin ejecutar, y `ss -ltnp | grep 4000` muestra quién ocupa el puerto. Arreglo: corrige la migración que haya fallado y vuelve a levantar.
- **`migrar` falla con `the database system is starting up` o `ECONNREFUSED`.** La base no estaba lista. El `healthcheck` debería impedirlo. Diagnóstico: `docker compose ps` debe decir `healthy` en `db`. Arreglo: revisa que el `healthcheck` esté en el servicio `db` y aumenta `retries`.

### Variantes

- Entra en la base con `docker compose exec db psql -U app -d tareas` y ejecuta `\dt` para listar las tablas. Sal con `\q`.
- Añade `GET /tareas/:id`, que devuelva 404 si la fila no existe. Pruébalo con un id inexistente.
- Compara el tamaño de la imagen con `docker image ls` si cambias `node:26-alpine` por `node:26`. Anota la diferencia y pregúntate qué necesita la imagen en ejecución. La imagen de esta práctica, con `node:26-alpine`, ocupa 264 MB en disco.

## Práctica 5. Copia y restauración cronometrada

**Ejecutada con:** la base de la práctica 4, con `pg_dump` y `pg_restore` de la imagen `postgres:19`, en Docker 29.9.3 sobre un portátil, el 28 de noviembre de 2026.

### Objetivo

Crear una copia lógica de la base de la práctica 4, restaurarla en otra base, comparar los datos y medir cuánto tarda cada paso. Al terminar sabrás que una copia no existe hasta que se restaura, y que el tiempo de restauración se mide, no se supone.

### Requisitos (software gratuito y versión)

- La práctica 4 levantada. Gratuito.
- `pg_dump` y `pg_restore`, incluidos en la imagen `postgres:19`. Gratuito.
- `time`, del propio bash. Gratuito.
- Unos 100 MB libres de disco son de sobra: la copia de 100 001 filas ocupó medio megabyte.

### Pasos

1. Comprueba que la práctica 4 está en marcha con `docker compose ps`.
2. Carga datos de prueba. Son 100 000 filas, que en el comando se escriben sin separador:

```bash
docker compose exec db psql -U app -d tareas -c "INSERT INTO tareas (titulo) SELECT 'tarea de prueba ' || g FROM generate_series(1, 100000) AS g;"
```

3. Cuenta las filas y anota el número, al que llamamos N:

```bash
docker compose exec db psql -U app -d tareas -c "SELECT count(*), max(id) FROM tareas;"
```

4. Crea la carpeta de copias y haz la copia con cronómetro. `-T` evita la pseudoterminal, para que el fichero no se corrompa, y `-Fc` usa el formato comprimido de PostgreSQL:

```bash
mkdir -p copias
time docker compose exec -T db pg_dump -U app -d tareas -Fc > copias/tareas.dump
```

5. Mira el tamaño con `ls -lh copias/`.
6. Crea una base de destino vacía: `docker compose exec db createdb -U app tareas_restaurada`.
7. Copia el fichero al contenedor con `docker compose cp copias/tareas.dump db:/tmp/tareas.dump`.
8. Restaura con cronómetro:

```bash
time docker compose exec db pg_restore -U app -d tareas_restaurada /tmp/tareas.dump
```

9. Compara el número de filas y el máximo de `id` en las dos bases. Deben coincidir con los del paso 3:

```bash
docker compose exec db psql -U app -d tareas_restaurada -c "SELECT count(*), max(id) FROM tareas;"
```

10. Anota en tu informe una tabla con estas columnas: filas de origen, tamaño del fichero, tiempo real de la copia, tiempo real de la restauración, filas de destino y resultado (igual o distinto).
11. Repite los pasos 4, 6, 8 y 9 con otro nombre de base y de fichero. Compara los dos tiempos. Si difieren mucho, la medida de una sola vez no te sirve para planificar.
12. Romper: restaura el mismo fichero sobre la base `tareas`, que ya tiene las tablas:

```bash
docker compose exec db pg_restore -U app -d tareas /tmp/tareas.dump
```

Lee los errores. Después, arregla el procedimiento: nunca restaures sobre la base en uso para probar. Restaura siempre en una base vacía, como en el paso 6.

### Resultado esperado

El paso 2 responde con la inserción de 100 000 filas:

```text
INSERT 0 100000
```

El paso 3 devuelve el recuento. Con una tarea creada en la práctica 4, N sería 100 001. La imagen `postgres:19` muestra el pie en inglés, `(1 row)`; con otro idioma del sistema puede salir `(1 fila)`:

```text
 count  |  max
--------+--------
 100001 | 100001
(1 row)
```

El paso 4 muestra el cronómetro de bash. El tiempo depende del equipo. En esta ejecución, con 100 001 filas y un fichero de 528 457 bytes, la copia tardó 0,58 s y la restauración 0,60 s; una segunda ronda dio 0,56 s y 1,1 s (esa incluye copiar el fichero al contenedor). Lo que importa es el orden de magnitud y la dispersión, no la cifra:

```text
real    0m0.582s
user    0m0.030s
sys     0m0.091s
```

El paso 9 debe devolver exactamente los mismos valores de origen y destino.

Con la restauración sobre la base en uso (paso 12), `pg_restore` muestra errores de relación ya existente. El primero que aparece es `pg_restore: error: could not execute query: ERROR:  relation "migraciones" already exists`, seguido del de `tareas`, y `pg_restore` termina con código 1.

### Comprobación

- El recuento y el máximo de `id` coinciden entre origen y destino.
- Tienes dos tiempos medidos, uno de copia y otro de restauración, y sabes con qué equipo los mediste.
- El informe dice que el tiempo medido es el de restauración del fichero, no el RTO (objetivo de tiempo de recuperación) completo. El RTO incluye decidir, apuntar la aplicación a la base restaurada y comprobar que responde.
- La copia está fuera del contenedor, en `copias/`.

### Si falla

- **`pg_dump: error: connection to server ... failed`.** La base no está levantada o el usuario no existe. Diagnóstico: `docker compose ps` muestra `db` sin `healthy`. Arreglo: levanta la práctica 4 y espera al `healthcheck`.
- **`database "tareas_restaurada" already exists`.** Quedó de una prueba anterior. Arreglo: `docker compose exec db dropdb -U app tareas_restaurada` borra solo la copia de prueba, y repite el paso 6.
- **`docker compose cp` no encuentra `copias/tareas.dump`.** Estás en otra carpeta. Arreglo: sitúate en la carpeta `practica-4` y repite el paso 7.

### Variantes

- Programa la copia con cron. En `crontab -e`, una línea como `30 2 * * * cd /ruta/practica-4 && docker compose exec -T db pg_dump -U app -d tareas -Fc > copias/tareas-$(date +\%F).dump` (el `%` se escribe como `\%` en crontab). Escribe también cuándo vas a restaurar la última copia `[comprobar la ruta y la zona horaria del equipo]`.
- Compara `-Fc` con `-Fp` (lenguaje de consulta estructurado o SQL en texto plano): tamaño del fichero y tiempo de restauración. El formato plano se restaura con `psql`.
- Una copia que nadie restaura no es copia. Anota en tu informe con qué frecuencia deberías repetir el paso 8 en un sistema real.

## Práctica 6. Prueba de carga con percentiles y conclusiones

**Ejecutada con:** k6 2.4.0 (imagen `grafana/k6`, en contenedor) contra la aplicación de la práctica 4 en el puerto 4000, Docker 29.9.3, el 28 de noviembre de 2026. Cliente, aplicación y base compartían un portátil.

### Objetivo

Medir la latencia de la API con 10 usuarios virtuales, leer el p50, el p95 y el p99 (no la media), definir un umbral, provocar un fallo y escribir una conclusión que diga también lo que la prueba no mide. Solo pruebas contra tu propio entorno local. Nunca contra servicios ajenos.

### Requisitos (software gratuito y versión)

- k6, de código abierto. Instálalo siguiendo la documentación oficial de k6, o ejecútalo sin instalar con `docker run --rm -v "$PWD/carga:/carga" grafana/k6 run -q /carga/lectura.js`. Desde un contenedor, la aplicación no está en `localhost`, sino en `host.docker.internal:4000`: pasa `-e URL=http://host.docker.internal:4000/salud`. Gratuito.
- La práctica 4 levantada, con `/salud` y `/tareas` respondiendo.
- Opcional: `autocannon` con `npx`, como alternativa `[comprobar]`. Gratuito.

### Pasos

1. Comprueba k6 con `k6 version` y la aplicación con `curl -s http://localhost:4000/salud`.
2. Crea la carpeta `carga` y dentro `lectura.js`. La URL (localizador uniforme de recursos) se pasa por variable de entorno, así que el mismo script sirve para dos endpoints. El umbral de p95 es de 200 ms, y de los errores, 1 por ciento:

```js
import http from "k6/http";
import { check, sleep } from "k6";

const URL = __ENV.URL || "http://localhost:4000/salud";

export const options = {
  vus: 10,
  duration: "30s",
  summaryTrendStats: ["avg", "med", "p(95)", "p(99)", "max"],
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<200"],
  },
};

export default function () {
  const res = http.get(URL);
  check(res, { "código 200": (r) => r.status === 200 });
  sleep(0.5);
}
```

3. Línea base sobre `/salud`: `k6 run carga/lectura.js | tee carga/resultado-base.txt`.
4. Escenario sobre `/tareas`: `k6 run -e URL=http://localhost:4000/tareas carga/lectura.js | tee carga/resultado-tareas.txt`. Si cargaste 100 000 filas en la práctica 5, la respuesta es enorme y la latencia mide el tamaño de la respuesta, no el servidor. Anótalo: es la conclusión más útil de la práctica.
5. Rellena una tabla con el p50 (`med`), el p95, el p99, el porcentaje de fallos (`http_req_failed`) y el número de iteraciones, para `/salud` y `/tareas`.
6. Sube la carga a 50 usuarios virtuales cambiando `vus: 10` por `vus: 50` en una copia del script. Repite y compara con la línea base.
7. Romper: detén la base con `docker compose stop db` desde la carpeta `practica-4`. Ejecuta de nuevo la prueba sobre `/tareas`. Comprueba el código de salida con `echo $?`.
8. Arreglar: arranca la base con `docker compose start db`, espera a que `db` esté `healthy`, repite la línea base y comprueba que el umbral vuelve a cumplirse.

### Resultado esperado

Tras el paso 3, el resumen final de k6 muestra las estadísticas pedidas. El formato exacto cambia entre versiones; este es el de k6 2.4.0 con `-q`, que oculta el progreso:

```text
    ✓ 'p(95)<200' p(95)=3.9ms
    ✓ 'rate<0.01' rate=0.00%
    ✓ código 200
    http_req_duration..............: avg=2.8ms    med=2.67ms   p(95)=3.9ms    p(99)=8.79ms   max=11.95ms
    http_req_failed................: 0.00%  0 out of 600
    iterations.....................: 600    19.860095/s
```

Los valores dependen de tu equipo, porque el cliente, la aplicación y la base comparten máquina. Lo que debe cumplirse es que el umbral se cumple y no hay fallos.

En el paso 4, con 100 001 filas, la misma prueba falla el umbral de p95 (837 ms), recibe 1,6 GB en 30 s y k6 sale con código 99. En el paso 6, con 50 usuarios virtuales sobre `/salud`, el p95 sigue por debajo de 6 ms. Conclusión: lo que hace lento a `/tareas` es el tamaño de la respuesta, no el servidor.

Tras el paso 7, `http_req_failed` supera el 1 por ciento y el resumen marca el umbral como fallido. k6 termina con el código de salida 99:

```text
    ✗ 'p(95)<200' p(95)=24.52s
    ✗ 'rate<0.01' rate=100.00%
    ✗ código 200
      ↳  0% — ✓ 0 / ✗ 22
level=error msg="thresholds on metrics 'http_req_duration, http_req_failed' have been crossed"
```

Con la base parada, cada petición tarda unos 25 s en fallar con un 500, porque el `pool` espera a que la conexión caduque. Por eso en 30 s solo caben 22 iteraciones y no 600. Sin el manejador `pool.on("error")` de la práctica 4, la aplicación se cae en cuanto la base se detiene, el proceso sale con código 1 y todas las peticiones fallan al instante. En ese caso, tras arrancar la base hay que levantar también la aplicación con `docker compose up -d`.

Tras el paso 8, el umbral vuelve a cumplirse y el código de salida es 0.

### Comprobación

- Usas p50, p95 y p99 para decidir, no la media.
- Cada informe guarda número de usuarios virtuales, duración, endpoint y características del equipo.
- Con la base parada, el umbral falla y k6 sale con código distinto de cero. Con la base arriba, sale con 0.
- Tu conclusión sigue esta plantilla: «Con 10 usuarios virtuales durante 30 s, el p95 de `/salud` es X ms y no hubo fallos. No mide la red real, ni la concurrencia de usuarios reales, ni datos de producción, y el cliente comparte equipo con el servicio.»

### Si falla

- **`k6: command not found`.** La instalación no terminó o el PATH no se ha actualizado. Arreglo: completa la instalación oficial y abre una terminal nueva.
- **`http_req_failed` del 100 por ciento desde el primer segundo.** La aplicación no está en el 4000. Diagnóstico: `curl -i http://localhost:4000/salud`. Arreglo: levanta la práctica 4 y repite la prueba.
- **p95 muy alto solo en la primera ejecución.** Es un arranque en frío: el pool de conexiones y la caché de la base se llenan en el primer minuto. Arreglo: haz una ejecución corta de calentamiento y repite la prueba tres veces. Compara la mediana de las tres, no una ejecución suelta.

### Variantes

- Con `autocannon`, `npx autocannon -c 10 -d 30 http://localhost:4000/salud` da el percentil 2.5, la mediana, el 97.5 y el 99, en lugar de p95. Compara qué percentiles cambian y por qué `[comprobar]`.
- Sustituye `vus` y `duration` por una rampa de `stages`: 10 usuarios durante 10 s, 50 durante 20 s y 0 durante 10 s. Observa dónde empieza a subir el p95.
- Escribe un escenario de escritura con `http.post` contra `/tareas`, con un cuerpo JSON (notación de objetos de JavaScript) válido, y compara su latencia con la de lectura. Escribir cuesta más que leer, y el informe debe decir por qué.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
