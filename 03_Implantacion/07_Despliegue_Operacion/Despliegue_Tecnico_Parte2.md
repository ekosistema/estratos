---
title: "Despliegue y operación · Resumen técnico, parte 2"
description: "Segunda parte del resumen técnico de despliegue: TLS con Let's Encrypt y cabeceras, refuerzo del servidor, contenedores, despliegue y reversión, copias, monitorización, carga y documentación."
section: implantacion
unit: despliegue
unit_n: 7
kind: tecnico
order: 40
revision: 2026-11
estado: borrador
ejecutado: parcial
entorno: "Ubuntu 26.04 en contenedor con systemd, nginx 1.28.3, Node 26.13, Docker 29.9 con Compose, PostgreSQL 19, k6 en contenedor y OpenSSH 10.2, noviembre de 2026"
parte: 2
tags:
  - tls
  - seguridad
  - docker
  - despliegue
  - git
  - copias
  - monitorizacion
  - rendimiento
---

# Despliegue y operación · Resumen técnico, parte 2

> **Estado de ejecución: ejecutado en parte el 28 de noviembre de 2026.** Se ejecutaron los fragmentos y
> los procedimientos 2 (con un certificado autofirmado y `--resolve`, sin dominio público), 4, 5 (con una
> aplicación mínima de dos versiones), 6, 7 (en el contenedor de PostgreSQL 19), 8 (con duraciones
> reducidas) y 9, además del refuerzo de SSH (`sshd -t`), la unidad de systemd, las cabeceras, la caché, el
> registro JSON (notación de objetos de JavaScript), el Dockerfile y Compose. Las salidas de esos pasos son reales. **No se ejecutó** lo que
> necesita un dominio público, otro equipo o el sistema real: `certbot` (procedimiento 1 y pasos de
> renovación), `ufw` (el contenedor no tiene cortafuegos), `ssh-keygen` y `ssh-copy-id` hacia un servidor,
> la migración SQL (lenguaje de consulta estructurado) del procedimiento 5 y el flujo de integración continua (necesita una plataforma). Esas
> salidas se marcan «de referencia, no ejecutada». El resto del documento no se ejecutó. Si tu versión
> difiere, la salida también puede diferir, y eso no es un error tuyo.

La parte 1 explica la red, Linux, los servidores web y las arquitecturas de despliegue. Aquí no se repite
nada de eso: se usa. Esta parte trata lo que pasa cuando la aplicación ya tiene sitio y hay que
cifrarla, endurecerla, cambiarla sin cortarla, copiarla, medirla y explicarla a otras personas.

## Mapa del documento

1. [Fundamentos y modelo mental](#fundamentos-y-modelo-mental)
2. [Sintaxis, tablas y API (interfaz de programación de aplicaciones)](#sintaxis-tablas-y-api)
   - [TLS (seguridad de la capa de transporte) y certificados en nginx](#tls-y-certificados-en-nginx)
   - [Cabeceras de seguridad](#cabeceras-de-seguridad)
   - [Refuerzo: SSH, cortafuegos y servicio de sistema](#refuerzo-ssh-cortafuegos-y-servicio-de-sistema)
   - [Dockerfile](#dockerfile)
   - [Compose](#compose)
   - [Flujo de integración continua](#flujo-de-integración-continua)
   - [Git: ramas, fusiones, etiquetas y ganchos](#git-ramas-fusiones-etiquetas-y-ganchos)
   - [Cabeceras de caché y compresión](#cabeceras-de-caché-y-compresión)
   - [Copias con pg_dump y pg_restore](#copias-con-pg_dump-y-pg_restore)
   - [Registro estructurado y métricas](#registro-estructurado-y-métricas)
   - [Prueba de carga con k6](#prueba-de-carga-con-k6)
   - [Documentación: tipos y registro de decisiones](#documentación-tipos-y-registro-de-decisiones)
3. [Procedimientos paso a paso](#procedimientos-paso-a-paso)
4. [Decisiones técnicas](#decisiones-técnicas)
5. [Errores frecuentes y diagnóstico](#errores-frecuentes-y-diagnóstico)
6. [Perspectiva profesional](#perspectiva-profesional)
7. [Para profundizar](#para-profundizar)

Los ejemplos usan un dominio de documentación, `notas.example.org`, y una aplicación ficticia de notas:
Node 26 con Express 5, PostgreSQL 19 y nginx 1.30 delante. La dirección `203.0.113.10` es de un rango
reservado para documentación. Sustituye dominio, IP (protocolo de Internet) y usuarios por los tuyos.

---

## Fundamentos y modelo mental

Desplegar es cambiar un sistema que ya tiene usuarios. Antes de tocar nada hay que poder responder
tres preguntas: qué versión está viva, cómo se vuelve a la anterior y quién se entera si el cambio sale
mal. Si no hay respuesta para alguna de las tres, el cambio no está listo, aunque funcione en la
máquina de quien lo hizo.

Cinco ideas sostienen el resto de la parte:

**Cadena de confianza.** Un navegador confía en unas autoridades raíz que ya tiene instaladas. Una
autoridad intermedia firma el certificado de tu sitio, y el servidor tiene que enviar ese certificado
junto con la intermedia. Si falta la intermedia, el navegador no puede reconstruir la cadena y falla,
aunque el certificado sea válido. El error aparece en el cliente, no en el servidor: por eso se
comprueba desde fuera.

**Mínimo privilegio.** Cada proceso se ejecuta con el usuario que necesita y con los permisos mínimos
para su trabajo. Un servicio web no es root, no escribe en el código fuente y no lee la clave privada de
la base de datos. Si la aplicación se ve comprometida, el atacante hereda solo lo que tenía el proceso.

**Artefacto único.** Se construye una vez (un paquete, una imagen de contenedor o un directorio con
versión) y ese mismo artefacto llega a preproducción y a producción. No se reconstruye en el servidor
de producción, porque cada reconstrucción puede traer dependencias distintas.

**Reversibilidad.** Todo cambio debe tener un camino de vuelta. Lo que no se puede deshacer, como un
dato borrado o una columna eliminada, se trata como riesgo mayor y se separa en pasos reversibles.

**Medida antes que intuición.** Una reversión decidida sin datos llega tarde o se hace por el motivo
equivocado. Lo que no se mide no se puede operar, y en esta parte eso significa registros, métricas y
pruebas de carga con percentiles.

---

## Sintaxis, tablas y API

Cada grupo termina con una línea **Decisión.** que dice cuándo usar cada opción y qué se rompe si la
eliges mal.

### TLS y certificados en nginx

Un bloque `server` que sirve HTTPS (HTTP sobre TLS) necesita tres cosas: el certificado (con la cadena), la clave
privada y los protocolos permitidos. Let's Encrypt emite certificados de 90 días y `certbot` los
renueva. Los ficheros viven en `/etc/letsencrypt/live/<dominio>/`.

```nginx
# /etc/nginx/sites-available/notas: fragmento TLS del bloque server.
server {
    listen 443 ssl;                 # HTTP/1.1 y 2 sobre TLS
    listen [::]:443 ssl;            # la misma escucha para IPv6
    http2 on;                       # HTTP/2 (sintaxis desde nginx 1.25.1)
    server_name notas.example.org;

    # fullchain.pem = certificado del sitio + intermedia. NUNCA cert.pem solo.
    ssl_certificate     /etc/letsencrypt/live/notas.example.org/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/notas.example.org/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;  # TLS 1.0 y 1.1 están retirados
    ssl_session_timeout 1d;         # reanudar sesiones sin repetir el handshake completo
    ssl_session_cache shared:TLS:10m;

    location / {
        proxy_pass http://notas;            # upstream "notas" en conf.d/notas-upstream.conf (ver procedimiento 5)
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto https;
    }
}
```

Los comandos básicos de `certbot` con el plugin de nginx son:

```bash
# Emite el certificado, modifica la configuración de nginx y activa la redirección de HTTP a HTTPS.
sudo certbot --nginx -d notas.example.org --redirect

# Simula la renovación sin tocar nada. Es la prueba que hay que pasar antes de confiar en ella.
sudo certbot renew --dry-run

# Muestra cuándo se ejecutará el temporizador de renovación.
systemctl list-timers certbot.timer --no-pager
```

**Decisión.** Usa `fullchain.pem` siempre, y `ssl_protocols` con TLS 1.2 y 1.3 como mínimo. Cambia de
`--nginx` a `--standalone` o a `certonly` cuando el servidor no tenga nginx o cuando nginx lo gestiona
otro sistema, como un balanceador. Si eliges `cert.pem` por error, el sitio carga en tu navegador (que
ya conoce la intermedia) y falla en el de un usuario que no la tiene en caché: el síntoma es intermitente
y por eso cuesta tanto diagnosticarlo.

### Cabeceras de seguridad

Las cabeceras de respuesta son instrucciones que el navegador cumple. Se declaran en nginx con
`add_header`, con el parámetro `always` para que aparezcan también en las respuestas de error.

```nginx
# Dentro del bloque server, una sola vez. "always" incluye también las respuestas 4xx y 5xx.
add_header Strict-Transport-Security "max-age=300; includeSubDomains" always;   # HSTS (ver decisión)
add_header X-Content-Type-Options "nosniff" always;     # el navegador no adivina el tipo MIME
add_header Referrer-Policy "strict-origin-when-cross-origin" always;  # qué URL viaja como referencia
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;  # desactiva APIs
add_header Content-Security-Policy "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'" always;
```

| Cabecera | Qué limita | Valor de partida seguro | Riesgo al ponerla mal |
| --- | --- | --- | --- |
| `Strict-Transport-Security` | Obliga a HTTPS en visitas futuras | `max-age=300` al principio | Un subdominio sin HTTPS queda inaccesible durante `max-age` |
| `X-Content-Type-Options` | Interpretación de tipos MIME (tipos de medios de Internet) | `nosniff` | Ninguno práctico |
| `Referrer-Policy` | Información de origen en las peticiones | `strict-origin-when-cross-origin` | Rompe analítica que dependía de la URL (localizador uniforme de recursos) completa |
| `Permissions-Policy` | Cámara, micrófono, ubicación y otras APIs | Lista vacía `()` para lo que no usas | Desactiva una función que sí usas |
| `Content-Security-Policy` | Orígenes de scripts, estilos, imágenes | `default-src 'self'` más lo que necesites | Bloquea scripts en línea y deja la página sin funcionar |

**Decisión.** Empieza con `max-age=300` en HSTS (seguridad estricta de transporte HTTP) y súbelo a `31536000` solo cuando hayas verificado que
todos los subdominios sirven HTTPS. Empieza la CSP (política de seguridad de contenidos) en modo de informe si la aplicación tiene muchos
scripts de terceros: `Content-Security-Policy-Report-Only` no bloquea, solo registra. Usar la CSP
estricta de golpe sobre una aplicación con scripts en línea la deja en blanco. Usar HSTS con un
`max-age` largo antes de tiempo deja a los usuarios sin acceso a un subdominio durante meses.

### Refuerzo: SSH, cortafuegos y servicio de sistema

Tres ficheros controlan la superficie de ataque de un servidor Linux: la configuración del demonio SSH,
las reglas del cortafuegos y la unidad de systemd que ejecuta la aplicación.

```text
# /etc/ssh/sshd_config.d/10-refuerzo.conf
# sshd lee los ficheros de sshd_config.d en orden alfabético. Este fragmento gana al resto.
PermitRootLogin no              # nadie entra como root por SSH
PasswordAuthentication no       # solo claves, sin contraseñas que adivinar
PubkeyAuthentication yes        # la vía que queda activa
KbdInteractiveAuthentication no # evita un segundo camino de contraseña por teclado
AllowUsers admin                # lista explícita de usuarios que pueden entrar
```

```ini
# /etc/systemd/system/notas.service
[Unit]
Description=Aplicación de notas
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
Type=simple
# Usuario de sistema sin login, creado para este servicio.
User=notas
Group=notas
WorkingDirectory=/srv/notas/current
# Secretos fuera del código; permisos 0640 root:notas.
EnvironmentFile=/etc/notas/notas.env
ExecStart=/usr/bin/node src/server.js
# Reinicia si el proceso falla, no si se para a propósito.
Restart=on-failure
RestartSec=3

# Endurecimiento del proceso. Cada línea limita algo que la aplicación no necesita.
# El proceso no puede ganar privilegios con setuid.
NoNewPrivileges=yes
# El sistema de ficheros es de solo lectura...
ProtectSystem=strict
# ...salvo el directorio de datos que sí escribe.
ReadWritePaths=/var/lib/notas
# /tmp propio, no compartido con otros servicios.
PrivateTmp=yes
# Sin acceso a /home de nadie.
ProtectHome=yes

[Install]
WantedBy=multi-user.target
```

En los ficheros de unidad el comentario va en su propia línea: systemd no admite un `#` detrás de un
valor. Con comentarios en la misma línea, `journalctl` mostró `Failed to parse Restart=on-failure   # ...,
ignoring` y el servicio no arrancó. En `sshd_config` y en nginx, en cambio, el comentario al final de la
línea sí vale (`sshd -t` y `nginx -t` lo aceptaron).

```bash
# Cortafuegos del host con ufw. El orden importa: primero la política y luego las excepciones.
sudo ufw default deny incoming   # todo lo entrante se bloquea salvo lo que se permita
sudo ufw default allow outgoing  # el servidor puede salir a Internet (actualizaciones, correo)
sudo ufw allow OpenSSH           # perfil de aplicación: puerto 22/tcp
sudo ufw allow 'Nginx Full'      # perfiles de aplicación: 80/tcp y 443/tcp
sudo ufw enable                  # activa las reglas; antes, comprueba que OpenSSH está permitido
```

**Decisión.** Deshabilita la contraseña de SSH solo cuando la clave esté instalada y probada desde
otra sesión abierta. Si cierras la sesión antes de comprobarlo, te quedas fuera del servidor: la
recuperación pasa por la consola del proveedor o por el hipervisor. Usa `ufw` para el host y un
cortafuegos externo cuando el proveedor lo ofrezca: el de fuera protege aunque el host se configure
mal. Un servicio de sistema con endurecimiento está pensado para aplicaciones que solo escriben en
rutas conocidas; si la aplicación necesita escribir en más sitios, ajusta `ReadWritePaths` en lugar de
quitar `ProtectSystem`.

### Dockerfile

Un Dockerfile describe una imagen en pasos. Cada instrucción que cambia el sistema de ficheros crea una
capa, y las capas se reutilizan entre construcciones. El orden de las instrucciones decide cuánto se
repite en cada construcción.

```dockerfile
# Dockerfile de la aplicación de notas. Construcción en dos etapas.

# Etapa 1: dependencias de producción. Aquí cabe todo lo necesario para instalar.
FROM node:26-slim AS deps
WORKDIR /app
# Primero los manifiestos: si no cambian, la capa de npm ci se reutiliza entera.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Etapa 2: la imagen final. Solo lo que la aplicación necesita para ejecutarse.
FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
# La imagen oficial trae el usuario "node" (uid 1000). No se ejecuta como root.
USER node
EXPOSE 3000
# Comprobación de salud. Node 26 trae fetch global; no hace falta instalar curl.
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/salud').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "src/server.js"]
```

La aplicación debe tener al menos una dependencia en `package.json`: sin ninguna, `npm ci` no crea
`node_modules` y el `COPY --from=deps /app/node_modules` falla con «"/app/node_modules": not found».

El fichero `.dockerignore` evita que `node_modules` local, `.git` y los secretos entren en el contexto
de construcción:

```text
# .dockerignore
node_modules
.git
.env
secrets/
*.log
```

**Decisión.** Usa instrucciones `COPY` con rutas concretas y un `USER` no root. Una imagen que copia
todo el directorio (`COPY . .`) antes de instalar dependencias repite la instalación en cada cambio de
una línea de código, y una imagen sin `USER` se ejecuta como root dentro del contenedor. Si la imagen
necesita escribir, crea el directorio con `chown` en la misma etapa. Un error de orden convierte una
construcción de segundos en una de minutos; uno de usuario no se nota hasta que alguien explota una
vulnerabilidad de la aplicación y el atacante tiene root dentro del contenedor.

### Compose

Compose describe varios servicios que trabajan juntos: aplicación, base de datos y, a veces, una caché.
El fichero `compose.yaml` es la especificación del entorno; `docker compose up` la aplica.

```yaml
# compose.yaml: aplicación y base de datos para un entorno de preproducción.
services:
  app:
    build: .                      # construye la imagen desde el Dockerfile de este directorio
    image: notas:1.4.2            # etiqueta explícita: la versión queda escrita en el fichero
    ports:
      - "127.0.0.1:3000:3000"     # publica solo en local; nginx del host hace de puerta pública
    env_file: .env                # variables no secretas; los secretos van en "secrets"
    depends_on:
      db:
        condition: service_healthy  # no arranca hasta que PostgreSQL responde
    read_only: true               # el sistema de ficheros del contenedor es de solo lectura
    tmpfs:
      - /tmp                      # escritura temporal en memoria

  db:
    image: postgres:19            # etiqueta disponible en el registro oficial (comprobado el 28 de noviembre de 2026)
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password   # la imagen lee la contraseña de un fichero
    secrets:
      - db_password
    volumes:
      - datos_pg:/var/lib/postgresql   # volumen con nombre: sobrevive a "docker compose down"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 10

volumes:
  datos_pg:

secrets:
  db_password:
    file: ./secrets/db_password.txt   # fuera del control de versiones (ver .gitignore)
```

**Decisión.** Usa volúmenes con nombre para datos que deben sobrevivir y montajes (`./src:/app/src`) solo
para desarrollo. Un volumen con nombre lo gestiona Docker y no depende de la ruta del host. Un montaje
de directorio del host en producción ata el contenedor a un árbol de ficheros concreto y expone su
propietario y sus permisos al contenedor. La aplicación debe escuchar en `0.0.0.0` dentro del contenedor: con `listen(3000, '127.0.0.1')` el puerto publicado cierra la conexión (`curl` terminó con el código 56). Publica los puertos con la IP explícita (`127.0.0.1:3000`)
cuando un proxy de fuera va a atender las peticiones: sin ella, el puerto queda abierto a todas las
interfaces, y el cortafuegos de `ufw` no lo bloquea (ver errores frecuentes).

### Flujo de integración continua

La integración continua ejecuta siempre las mismas etapas, en el mismo orden, sobre cada cambio. El
despliegue continuo añade la última etapa, la que llega a producción. El ejemplo usa la sintaxis de
flujos de trabajo tipo GitHub Actions. Los servidores Git compatibles la leen, pero conviene confirmar
la compatibilidad de tu plataforma antes de depender de ella [comprobar].

```yaml
# .github/workflows/entrega.yml: etapas del pipeline de la aplicación de notas.
name: entrega
on:
  push:
    branches: [main]            # cada cambio que entra en main pasa por el pipeline
    tags: ['v*']                # y cada etiqueta de versión, que es lo que va a producción

jobs:
  pruebas:
    runs-on: ubuntu-26.04       # entorno de ejecución fijado, igual que en la guía
    steps:
      - uses: actions/checkout@v5          # descarga el código (versión de la acción [comprobar])
      - run: npm ci                        # instala exactamente lo que dice package-lock.json
      - run: npm test                      # si una prueba falla, el pipeline se para aquí

  artefacto:
    needs: pruebas                         # solo se construye si las pruebas pasan
    runs-on: ubuntu-26.04
    steps:
      - uses: actions/checkout@v5
      - run: docker build -t notas:${{ github.sha }} .   # etiqueta con el hash del commit
      - run: docker save notas:${{ github.sha }} | gzip > notas.tar.gz
      - uses: actions/upload-artifact@v4   # el mismo artefacto viaja a todos los entornos
        with:
          name: notas-imagen
          path: notas.tar.gz

  preproduccion:
    needs: artefacto
    runs-on: ubuntu-26.04
    environment: preproduccion            # entorno con sus propios secretos y reglas
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: notas-imagen
      - run: ./scripts/desplegar.sh preproduccion
        env:
          CLAVE_DESPLIEGUE: ${{ secrets.CLAVE_DESPLIEGUE_PRE }}   # secreto del entorno, no del código

  produccion:
    needs: preproduccion
    runs-on: ubuntu-26.04
    environment: produccion               # las reglas de este entorno exigen aprobación humana
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: notas-imagen
      - run: ./scripts/desplegar.sh produccion
        env:
          CLAVE_DESPLIEGUE: ${{ secrets.CLAVE_DESPLIEGUE_PRO }}
```

**Decisión.** Construye el artefacto una sola vez y pásalo entre etapas; no lo reconstruyas en cada
entorno. Los secretos van en el almacén de secretos de la plataforma, asociados a un entorno, y nunca
en el YAML ni en el repositorio. Una aprobación manual en el entorno de producción sirve para tener un
humano que mira antes de llegar a clientes, y no sustituye a las pruebas. Si reconstruyes en producción,
pruebas una cosa y despliegas otra: una dependencia que cambió entre dos construcciones se cuela sin que
nadie lo vea.

### Git: ramas, fusiones, etiquetas y ganchos

La parte 1 trata el Git básico. Aquí están las órdenes que aparecen al trabajar en equipo y al publicar
versiones.

```bash
git switch -c feature/etiquetas      # crea la rama y se cambia a ella
git switch main                      # vuelve a main
git merge --no-ff feature/etiquetas  # fusiona conservando un commit de fusión visible
git rebase main                      # reaplica los commits propios sobre la punta de main
git tag -a v1.4.2 -m "Versión 1.4.2: etiquetas en notas"   # etiqueta anotada, con autor y mensaje
git push origin v1.4.2               # las etiquetas no se suben solas con git push
git log --oneline --graph -n 8       # historia compacta con las ramas dibujadas
git config core.hooksPath .githooks  # usa los ganchos versionados del repositorio
```

Un gancho (`hook`) es un script que Git ejecuta en un momento concreto. Por defecto viven en
`.git/hooks`, que no se versiona. Si quieres que todo el equipo use las mismas reglas, guárdalos en un
directorio del repositorio y apunta `core.hooksPath` a él:

```bash
#!/bin/bash
# .githooks/commit-msg: rechaza un mensaje cuyo asunto (primera línea) supere 72 caracteres.
# Git pasa la ruta del fichero con el mensaje como primer argumento ($1).
asunto=$(head -n 1 "$1")
if [ "${#asunto}" -gt 72 ]; then
  echo "El asunto tiene ${#asunto} caracteres; el máximo es 72." >&2
  exit 1                          # código distinto de cero: Git cancela el commit
fi
```

Comprobado: con el gancho activo, un asunto de 94 caracteres se rechazó con «El asunto tiene 94 caracteres; el máximo es 72.» (código 1) y uno corto pasó.

Convención de mensajes del proyecto: asunto en imperativo, en español, de hasta 72 caracteres, sin
punto final, y un cuerpo opcional que explica el porqué. Es la misma convención que ya siguen los commits
del repositorio.

**Decisión.** Usa `git switch` y `git restore` en lugar de `git checkout` cuando quieras cambiar de rama
o recuperar ficheros: `checkout` hace las dos cosas y es fácil equivocarse. Usa `merge --no-ff` para
integrar una rama de funcionalidad en `main`, porque la historia muestra cuándo entró el trabajo. Usa
`rebase` solo sobre ramas que tú solo estás usando. Reescribir la historia de una rama compartida obliga
a los demás a reconciliar sus copias, y el síntoma es un `push` rechazado con `non-fast-forward` que
nadie entiende.

### Cabeceras de caché y compresión

La caché HTTP es un contrato entre el servidor y el navegador. El servidor declara cuánto tiempo puede
reutilizar el navegador una respuesta sin preguntar de nuevo, y cómo validarla cuando caduque.

```nginx
# Ficheros con nombre versionado (app.3f9c1a.js): se pueden cachear durante un mes sin riesgo.
location /static/ {
    add_header Cache-Control "public, max-age=2592000, immutable" always;
    try_files $uri =404;
}

# El HTML no se cachea sin validar: apunta a los ficheros con hash y tiene que cambiar en cada despliegue.
location = /index.html {
    add_header Cache-Control "no-cache" always;   # el navegador valida con el servidor antes de usar su copia
}

# Compresión de texto. El nginx.conf de Ubuntu ya trae "gzip on;" en el bloque http: ponlo aquí dentro de un
# server, o edita esa línea, porque repetirlo en http da «"gzip" directive is duplicate». Brotli requiere un módulo adicional [comprobar].
gzip on;
gzip_comp_level 5;                        # equilibrio entre tamaño y CPU
gzip_min_length 1024;                     # por debajo de 1 KB, comprimir cuesta más de lo que ahorra
gzip_types text/css application/javascript application/json image/svg+xml;
```

Las cabeceras de validación (`ETag`, `Last-Modified`) las genera nginx para ficheros estáticos. Con
`If-None-Match`, el navegador pregunta si su copia sigue vigente y el servidor responde `304 Not Modified`
sin cuerpo. Comprobado: `/static/app.3f9c1a.css` devolvió `Cache-Control: public, max-age=2592000, immutable`, `index.html` devolvió `no-cache` y un `If-None-Match` con su `ETag` recibió `304`; un CSS (hojas de estilo en cascada) de 3 KB salió con `Content-Encoding: gzip` y uno de 16 bytes, sin comprimir.

**Decisión.** Usa `max-age` largo con `immutable` solo para ficheros cuyo nombre cambia al cambiar el
contenido. Para el resto, `no-cache` (que valida) o `max-age` corto. Un `max-age` largo sobre un fichero
sin hash deja a los usuarios con una versión vieja hasta que caduque la caché, aunque hayas desplegado
la nueva. Comprimir imágenes JPEG (grupo conjunto de expertos en fotografía) o PNG (gráficos de red portátiles) con gzip no ahorra nada: esos formatos ya están comprimidos, y
el coste de CPU (unidad central de procesamiento) no compensa.

### Copias con pg_dump y pg_restore

Una copia sirve si se puede restaurar en el tiempo que dice el plan. `pg_dump` exporta la base en un
formato lógico: tablas, datos y definiciones. El formato personalizado (`-Fc`) permite restaurar parte
de la base y lo comprime.

```bash
# Copia lógica en formato personalizado. -Fc comprime y permite restauración selectiva.
pg_dump --format=custom --file=/var/backups/notas/notas-2026-11-28.dump notas

# Comprobación de integridad: el hash se guarda junto a la copia y se verifica antes de cada restauración.
sha256sum /var/backups/notas/notas-2026-11-28.dump > /var/backups/notas/notas-2026-11-28.sha256

# Lista el contenido de la copia sin restaurarla. Confirma que el fichero se puede leer.
pg_restore --list /var/backups/notas/notas-2026-11-28.dump | head -n 5

# Restauración en una base de prueba, nunca sobre la de producción.
pg_restore --no-owner --dbname=notas_prueba /var/backups/notas/notas-2026-11-28.dump
```

La regla de copias que sigue la guía: al menos tres copias, en dos soportes distintos y una fuera del
servidor (3-2-1). Una copia que no se ha restaurado nunca es una hipótesis. Cada copia se prueba con una
restauración completa, cronometrada, al menos una vez al mes, y el tiempo medido es el que se compara con
el objetivo de recuperación.

**Decisión.** Usa `pg_dump` cuando la base es pequeña o mediana, cabe en el tiempo de ventana y quieres
restaurar tablas concretas. Usa copia física con archivado de WAL (la base sigue siendo consistente
entre copias y permite recuperar a un momento concreto) cuando la base es grande o cuando perder una
hora de datos es inaceptable. Si usas solo `pg_dump`, tu pérdida máxima aceptable es el intervalo entre
copias: con una copia diaria, hasta un día de datos. Eso debe estar escrito y aceptado por quien
decide, no decidido por quien instaló la copia.

### Registro estructurado y métricas

Un registro estructurado escribe cada evento como un objeto JSON con campos fijos. Se busca y se agrega
con herramientas, y no hace falta leerlo a ojo.

```javascript
// src/registro.js: una línea JSON por evento, sin formato libre.
export function registrar(nivel, mensaje, campos = {}) {
  // La marca temporal va en ISO 8601 para que ordene bien en cualquier herramienta.
  const linea = { fecha: new Date().toISOString(), nivel, mensaje, ...campos };
  process.stdout.write(JSON.stringify(linea) + '\n');
}

registrar('info', 'pedido atendido', { ruta: '/notas', estado: 200, ms: 12 });
// Salida (ejecutada, con otra fecha): {"fecha":"2026-11-28T11:27:32.912Z","nivel":"info","mensaje":"pedido atendido","ruta":"/notas","estado":200,"ms":12}
// El fichero usa `export`: necesita "type": "module" en package.json (o la extensión .mjs).
```

nginx puede escribir su propio registro en formato JSON con `escape=json`, lo que evita que una URL con
comillas rompa la línea (una petición con `?q="x"` produjo una línea que `JSON.parse` leyó sin error):

```nginx
# Formato del registro de acceso. escape=json (nginx 1.11.8 o superior) protege el JSON de comillas en la URL.
log_format json_corto escape=json
  '{"fecha":"$time_iso8601","ip":"$remote_addr","ruta":"$request_uri",'
  '"estado":$status,"bytes":$body_bytes_sent,"tiempo":$request_time}';
access_log /var/log/nginx/notas.access.json json_corto;
```

Las métricas son números agregados en el tiempo: peticiones por segundo, errores por minuto, latencia
p95. Una alerta debe basarse en métricas, con un umbral y una duración. Un umbral sin duración dispara
con cualquier pico breve y acostumbra al equipo a ignorar las alertas.

```text
Regla de alerta (escrita en lenguaje natural, la sintaxis depende de la herramienta):
  SI   el porcentaje de respuestas 5xx supera el 2 por ciento
  DURANTE 5 minutos seguidos
  ENTONCES avisar al responsable de guardia.

Disponibilidad: 99,9 por ciento al mes equivale a unos 43 minutos de caída permitidos
(30 días x 24 horas x 60 minutos x 0,001) [orientativo].
```

La latencia se mide en percentiles, no en medias. Una media de 100 milisegundos puede esconder que el 5
por ciento de los usuarios espera más de 2 segundos.

**Decisión.** Usa registro estructurado siempre que alguien vaya a buscar en él por campos (usuario,
ruta, estado, duración). Usa texto libre solo para mensajes de arranque y para salidas de herramientas.
Una alerta con duración mínima y umbral sobre percentiles produce pocas notificaciones y cada una exige
acción. Una alerta sin duración ni percentil produce ruido: el equipo deja de mirarla y la primera caída
real pasa sin aviso. Si el registro contiene datos personales (correos, direcciones), aplica la
minimización de la sección de normativa antes de guardarlo.

### Prueba de carga con k6

Una prueba de carga responde a una pregunta concreta: cuántas peticiones simultáneas aguanta el
sistema antes de que la latencia o los errores superen un límite acordado. `k6` escribe el escenario en
JavaScript y evalúa umbrales al final.

```javascript
// carga.js: escenario de lectura de la página principal con umbrales de aceptación.
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 20 },    // subida: de 0 a 20 usuarios virtuales en un minuto
    { duration: '3m', target: 20 },    // meseta: 20 usuarios durante tres minutos
    { duration: '30s', target: 0 },    // bajada
  ],
  thresholds: {
    http_req_duration: ['p(95)<300', 'p(99)<800'],  // el 95 por ciento bajo 300 ms; el 99, bajo 800 ms
    http_req_failed: ['rate<0.01'],                  // menos del 1 por ciento de errores
  },
};

export default function () {
  const res = http.get('https://staging.notas.example.org/');  // nunca contra producción sin permiso
  check(res, { 'respuesta 200': (r) => r.status === 200 });
  sleep(1);                                         // pausa de un segundo: cada usuario pide una vez por segundo
}
```

**Decisión.** Usa `stages` con subida, meseta y bajada cuando quieras medir estabilidad. Usa un escenario
de llegada constante (`constant-arrival-rate`) cuando quieras medir cuántas peticiones por segundo aguanta
el sistema, porque así el número de usuarios no se ajusta a la respuesta del servidor. Si mides con
usuarios virtuales en bucle, un servidor lento recibe menos carga y el resultado parece mejor de lo que es
(este efecto se llama omisión coordinada). Apunta siempre a preproducción con datos que se parezcan a los
reales y con la misma configuración: una prueba contra un entorno distinto solo mide ese entorno.

### Documentación: tipos y registro de decisiones

La documentación de un sistema responde a preguntas distintas según quién pregunta. Cada tipo tiene su
lector y su momento.

| Tipo | Responde a | Lector | Dónde vive | Caduca si |
| --- | --- | --- | --- | --- |
| README | Qué es esto y cómo se arranca | Quien llega al repositorio | Raíz del repositorio | Cambia el comando de arranque |
| Manual de uso | Cómo se usa cada función | Usuario final o soporte | Sitio o carpeta `docs` | Cambia una pantalla o un flujo |
| Referencia de API | Qué parámetros acepta cada endpoint | Desarrollador que consume la API | Generada desde OpenAPI [comprobar herramienta] | Cambia un contrato |
| Runbook | Qué hacer cuando falla algo | Persona de guardia | Repositorio de operaciones | Cambia la arquitectura o un servicio |
| ADR (registro de decisión) | Por qué se eligió esto y no lo otro | Quien hereda el sistema | Carpeta `docs/decisiones` | Nunca se edita: se sustituye por otra |
| Registro de cambios | Qué cambió en cada versión | Quien actualiza | Raíz, `CHANGELOG.md` | Nunca: se añade una entrada por versión |

Un ADR es un fichero corto con un formato fijo. Su valor está en la fecha y en las alternativas que se
descartaron:

```markdown
# ADR 0004: Despliegue por cambio de upstream en nginx

Fecha: 2026-11-20
Estado: aceptada. Sustituye a ninguna decisión anterior.

## Contexto
La aplicación cae 20 segundos en cada despliegue con reinicio directo.
El negocio no acepta caídas en horario de uso.

## Decisión
Dos instancias (puertos 3000 y 4000) y un cambio de destino en nginx con recarga graciosa.

## Alternativas descartadas
- Reinicio directo: caída medible en cada despliegue.
- Balanceador externo: coste mensual adicional [orientativo] sin necesidad demostrada.

## Consecuencias
Hay que mantener dos servicios y dos directorios de versión. Cuesta el doble de memoria durante el cambio.
```

**Decisión.** Escribe un ADR cuando una decisión sea cara de revertir o cuando alguien vaya a preguntar
por qué existe. Un README que explica el porqué se queda desactualizado; un ADR sí puede quedar como
registro de lo que se pensó entonces, siempre que no se edite después. Para la documentación de la API,
la fuente debe ser una especificación (OpenAPI) y no un documento escrito a mano: la especificación se
puede validar y probar, el texto libre no.

---

## Procedimientos paso a paso

Cada procedimiento usa comandos reales. Las salidas son de referencia y no se han ejecutado al redactar
esta parte. Antes de cada procedimiento se indica qué debe comprobarse para seguir.

### Procedimiento 1. Emitir y renovar el certificado

1. Comprueba que el dominio apunta a este servidor. Si la IP no coincide, la validación HTTP falla y
   `certbot` no emite nada.

   ```bash
   dig +short notas.example.org A
   ```

   Salida de referencia (no ejecutada):

   ```text
   203.0.113.10
   ```

2. Instala `certbot` y su plugin para nginx. Los nombres de paquete son de Ubuntu 26.04 [comprobar] (no ejecutado: el procedimiento 1 necesita un dominio público).

   ```bash
   sudo apt update
   sudo apt install certbot python3-certbot-nginx
   certbot --version
   ```

   Salida de referencia (no ejecutada, versión orientativa):

   ```text
   certbot 5.x [comprobar versión exacta]
   ```

3. Emite el certificado y deja que `certbot` active la redirección de HTTP a HTTPS.

   ```bash
   sudo certbot --nginx -d notas.example.org --redirect
   ```

   Salida de referencia (no ejecutada):

   ```text
   Successfully received certificate.
   Certificate is saved at: /etc/letsencrypt/live/notas.example.org/fullchain.pem
   Key is saved at:         /etc/letsencrypt/live/notas.example.org/privkey.pem
   Successfully deployed certificate for notas.example.org to /etc/nginx/sites-enabled/notas
   Congratulations! You have successfully enabled HTTPS on https://notas.example.org
   ```

4. Simula la renovación. Si esta prueba falla, la renovación real también fallará dentro de 60 días.

   ```bash
   sudo certbot renew --dry-run
   ```

   Salida de referencia (no ejecutada):

   ```text
   Simulating renewal of an existing certificate for notas.example.org
   Congratulations, all simulated renewals succeeded:
     /etc/letsencrypt/live/notas.example.org/fullchain.pem (success)
   ```

5. Confirma que el temporizador de renovación está programado.

   ```bash
   systemctl list-timers certbot.timer --no-pager
   ```

   Salida de referencia (no ejecutada, fecha de ejemplo):

   ```text
   NEXT                        LEFT          LAST                        PASSED  UNIT           ACTIVATES
   Sat 2026-11-28 12:00:00 UTC 9h left      Fri 2026-11-27 12:00:00 UTC 14h ago certbot.timer   certbot.service
   ```

**Comprobación.** El paso 4 debe terminar con `all simulated renewals succeeded`. Si no, no sigas: el
fallo más probable es que el puerto 80 esté cerrado en el cortafuegos.

### Procedimiento 2. Verificar TLS y cabeceras desde fuera

Esta comprobación se hace desde otra máquina o con una herramienta externa, porque el servidor siempre
ve bien su propio certificado. En la prueba se ejecutó con un certificado autofirmado y `curl --resolve`
(`-k` ignora la verificación: solo para esa prueba), así que las salidas del paso 1 siguen siendo de referencia.

1. Comprueba la fecha de caducidad y el emisor del certificado que el servidor presenta.

   ```bash
   openssl s_client -connect notas.example.org:443 -servername notas.example.org </dev/null 2>/dev/null \
     | openssl x509 -noout -subject -issuer -enddate
   ```

   Salida de referencia (no ejecutada):

   ```text
   subject=CN = notas.example.org
   issuer=C = US, O = Let's Encrypt, CN = E7 [comprobar emisor vigente]
   notAfter=Feb 26 09:14:11 2027 GMT
   ```

2. Pide solo las cabeceras y busca las de seguridad.

   ```bash
   curl -sI https://notas.example.org/ | grep -iE 'strict-transport|x-content|referrer|permissions|content-security'
   ```

   Salida (ejecutada contra el certificado autofirmado, con `HTTP/2 200` como primera línea):

   ```text
   strict-transport-security: max-age=300; includeSubDomains
   x-content-type-options: nosniff
   referrer-policy: strict-origin-when-cross-origin
   permissions-policy: camera=(), microphone=(), geolocation=()
   content-security-policy: default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
   ```

3. Comprueba que HTTP redirige a HTTPS con el código correcto.

   ```bash
   curl -I http://notas.example.org/
   ```

   Salida (ejecutada):

   ```text
   HTTP/1.1 301 Moved Permanently
   Server: nginx/1.28.3 (Ubuntu)
   Date: Sat, 28 Nov 2026 11:30:50 GMT
   ```

   La cabecera `Location` va después; con `curl -sI ... | head -3` no se ve. Con `return 301 https://$host$request_uri;` apunta a `https://notas.example.org/`.

**Comprobación.** La redirección debe ser 301 o 308 y apuntar a `https`. Si devuelve 200 sobre HTTP, el
sitio carga sin cifrar.

### Procedimiento 3. Endurecer SSH y el cortafuegos

Este procedimiento te puede dejar fuera del servidor. Sigue el orden: primero la clave, luego la
comprobación en otra sesión, después el cambio.

1. En tu equipo, crea un par de claves. El comentario identifica la clave sin incluir datos personales.

   ```bash
   ssh-keygen -t ed25519 -C "equipo-admin-notas" -f ~/.ssh/notas_admin
   ```

   Salida de referencia (no ejecutada):

   ```text
   Your identification has been saved in /home/admin/.ssh/notas_admin
   Your public key has been saved in /home/admin/.ssh/notas_admin.pub
   ```

2. Copia la clave pública al servidor. Hasta aquí la contraseña sigue funcionando.

   ```bash
   ssh-copy-id -i ~/.ssh/notas_admin.pub admin@203.0.113.10
   ```

3. Abre una segunda terminal y entra con la clave, sin contraseña. Mantén la sesión anterior abierta.

   ```bash
   ssh -i ~/.ssh/notas_admin admin@203.0.113.10 'echo acceso_por_clave_correcto'
   ```

   Salida de referencia (no ejecutada):

   ```text
   acceso_por_clave_correcto
   ```

4. En el servidor, crea el fragmento de configuración (el contenido está en la sección de sintaxis),
   valídalo y recarga el servicio. La validación no recarga nada si hay errores. En la prueba, `sshd -t` aceptó el fragmento con sus comentarios al final de línea, y `sshd -T` mostró `permitrootlogin no`, `passwordauthentication no` y `allowusers admin`. El nombre del servicio es `ssh` en Ubuntu (no se ejecutó el `reload` ni el resto del procedimiento).

   ```bash
   sudo sshd -t && echo "configuración válida"
   sudo systemctl reload ssh
   ```

   Salida de referencia (no ejecutada):

   ```text
   configuración válida
   ```

5. Comprueba que la contraseña ya no funciona. Debe fallar.

   ```bash
   ssh -o PreferredAuthentications=password -o PubkeyAuthentication=no admin@203.0.113.10
   ```

   Salida de referencia (no ejecutada):

   ```text
   admin@203.0.113.10: Permission denied (publickey).
   ```

6. Activa el cortafuegos con la política por defecto y las excepciones mínimas.

   ```bash
   sudo ufw default deny incoming
   sudo ufw default allow outgoing
   sudo ufw allow OpenSSH
   sudo ufw allow 'Nginx Full'
   sudo ufw enable
   sudo ufw status verbose
   ```

   Salida de referencia (no ejecutada):

   ```text
   Status: active
   Default: deny (incoming), allow (outgoing), disabled (routed)

   To                         Action      From
   --                         ------      ----
   22/tcp (OpenSSH)           ALLOW IN    Anywhere
   Nginx Full                 ALLOW IN    Anywhere
   ```

**Comprobación.** Antes de cerrar la sesión original, la segunda terminal debe seguir entrando. Si no
entra, revierte el paso 4 desde la sesión original con `sudo rm /etc/ssh/sshd_config.d/10-refuerzo.conf`
y `sudo systemctl reload ssh`.

### Procedimiento 4. Crear el usuario de servicio y arrancar la aplicación

1. Crea un usuario de sistema, sin directorio personal y sin intérprete de órdenes.

   ```bash
   sudo useradd --system --no-create-home --shell /usr/sbin/nologin notas
   id notas
   ```

   Salida (ejecutada; el número de usuario cambia):

   ```text
   uid=995(notas) gid=995(notas) groups=995(notas)
   ```

2. Crea los directorios de la aplicación y de datos. Los datos son del usuario del servicio; el código no.

   ```bash
   sudo mkdir -p /srv/notas/releases /var/lib/notas /etc/notas
   sudo chown -R notas:notas /var/lib/notas
   sudo chown root:notas /etc/notas
   # Aquí se instala la versión 1.4.1 con el mismo método del procedimiento 5, pasos 1 y 2.
   # "current" apunta a la versión viva; el servicio la lee desde esa ruta.
   sudo ln -sfn /srv/notas/releases/1.4.1 /srv/notas/current
   ```

3. Crea el fichero de entorno con permisos que solo permiten leer a root y al grupo del servicio.

   ```bash
   sudo install -m 0640 -o root -g notas /dev/null /etc/notas/notas.env
   sudo tee /etc/notas/notas.env >/dev/null <<'EOF'
   PORT=3000
   DATABASE_URL=postgresql://notas:CAMBIAR@127.0.0.1:5432/notas
   EOF
   sudo ls -l /etc/notas/notas.env
   ```

   Salida (ejecutada):

   ```text
   -rw-r----- 1 root notas 71 Nov 28 11:30 /etc/notas/notas.env
   ```

   La contraseña `CAMBIAR` es un marcador: sustitúyela por un secreto real y no la subas a ningún
   repositorio.

4. Instala la unidad de systemd del fragmento de sintaxis (con los comentarios en su propia línea), recarga la configuración y arranca. Antes, comprueba que ningún otro servicio ocupa el puerto 3000: si lo hay, `notas` falla con `EADDRINUSE`.

   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now notas.service
   systemctl status notas.service --no-pager
   ```

   Salida (ejecutada, recortada):

   ```text
   ● notas.service - Aplicación de notas
        Loaded: loaded (/etc/systemd/system/notas.service; enabled; preset: enabled)
        Active: active (running) since Sat 2026-11-28 11:31:00 UTC; 2s ago
      Main PID: 2882 (node-MainThread)
   ```

   Con `ProtectSystem=strict`, `touch` dentro del proceso falló con «Read-only file system» en el código y escribió en `/var/lib/notas`; `ProtectHome=yes` dejó `/home` vacío.

**Comprobación.** `Active: active (running)` y el proceso se ejecuta como `notas`: `ps -o user=,pid=,cmd= -p 2882`
debe mostrar `notas`, no `root` (salió `notas 2882 /usr/bin/node src/server.js`).

### Procedimiento 5. Desplegar sin caída con cambio de destino en nginx

El esquema tiene dos servicios. El azul es `notas.service` en el puerto 3000, con
`WorkingDirectory=/srv/notas/current`. El verde es `notas-green.service`, copia de la unidad anterior
con `WorkingDirectory=/srv/notas/green` y un segundo `EnvironmentFile=/etc/notas/verde.env` que contiene
`PORT=4000` (systemd aplica los ficheros en orden y el último gana: comprobado, el servicio verde escuchó en el 4000). En cada despliegue se actualiza el inactivo, se comprueba y se cambia el
tráfico. Esta es la ruta que la decisión 5.1 justifica.

1. Crea el artefacto a partir de una etiqueta y calcula su hash.

   ```bash
   git -C ~/notas tag -a v1.4.2 -m "Versión 1.4.2"
   git -C ~/notas archive --format=tar.gz --prefix=notas-1.4.2/ -o notas-1.4.2.tar.gz v1.4.2
   sha256sum notas-1.4.2.tar.gz
   ```

   Salida (ejecutada en un repositorio de prueba, hash recortado):

   ```text
   2c0c2449f696...  notas-1.4.2.tar.gz
   ```

2. Copia el artefacto al servidor, verifica el hash y extrae en el directorio de versiones.

   ```bash
   scp notas-1.4.2.tar.gz admin@203.0.113.10:/tmp/
   ssh admin@203.0.113.10 'cd /tmp && echo "9b2e4c...a71f  notas-1.4.2.tar.gz" | sha256sum -c - && sudo mkdir -p /srv/notas/releases/1.4.2 && sudo tar -xzf notas-1.4.2.tar.gz -C /srv/notas/releases/1.4.2 --strip-components=1'
   ```

   Salida de referencia (no ejecutada):

   ```text
   notas-1.4.2.tar.gz: OK
   ```

   El `sha256sum -c` lee el hash de la entrada estándar. Si no coincide, sale con error y el encadenamiento
   con `&&` impide extraer nada.

3. Instala las dependencias de producción en la versión nueva, sin tocar la vieja.

   ```bash
   cd /srv/notas/releases/1.4.2 && sudo npm ci --omit=dev
   ```

4. Aplica la fase «expandir» de la migración. Es compatible con la versión 1.4.1, que sigue viva.

   ```bash
   # Carga las variables del entorno del servicio y ejecuta el fichero de migración con psql.
   sudo -u notas bash -c 'set -a; . /etc/notas/notas.env; set +a; psql "$DATABASE_URL" -f /srv/notas/releases/1.4.2/migraciones/0007_expandir_etiqueta.sql'
   ```

   Salida de referencia (no ejecutada):

   ```text
   ALTER TABLE
   ```

5. Arranca la versión nueva en el puerto de reserva (verde) y comprueba que responde.

   ```bash
   sudo ln -sfn /srv/notas/releases/1.4.2 /srv/notas/green
   sudo systemctl start notas-green.service
   curl -fsS http://127.0.0.1:4000/salud
   ```

   Salida (ejecutada con una aplicación mínima):

   ```text
   {"estado":"ok","version":"1.4.2"}
   ```

6. Cambia el destino de nginx al puerto verde. El fichero `notas-upstream.conf` contiene solo el bloque
   `upstream`.

   ```nginx
   # /etc/nginx/conf.d/notas-upstream.conf
   upstream notas {
      server 127.0.0.1:4000;   # antes: 127.0.0.1:3000
   }
   ```

   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```

   Salida (ejecutada):

   ```text
   nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
   nginx: configuration file /etc/nginx/nginx.conf test is successful
   ```

   Tras el cambio, `/salud` pasó de devolver la versión 1.4.1 a la 1.4.2, y la vuelta atrás del paso 8 la devolvió a 1.4.1.

   `reload` es una recarga graciosa: nginx arranca los procesos nuevos con la configuración nueva y deja
   terminar las conexiones abiertas con los antiguos.

7. Comprueba el resultado desde fuera y mira el registro de errores durante un par de minutos.

   ```bash
   curl -fsS https://notas.example.org/salud
   sudo tail -n 5 /var/log/nginx/error.log
   ```

8. Si algo falla, vuelve al azul en menos de un minuto. El cambio es solo de configuración.

   ```bash
   sudo sed -i 's/127.0.0.1:4000/127.0.0.1:3000/' /etc/nginx/conf.d/notas-upstream.conf
   sudo nginx -t && sudo systemctl reload nginx
   ```

9. La fase «contraer» de la migración (eliminar la columna vieja) va en una versión posterior, cuando
   ninguna instancia use ya la columna.

**Comprobación.** El paso 7 no devuelve errores 5xx y `/salud` responde con la versión nueva. Si el
paso 8 no restaura el servicio, el problema no es el despliegue: es el estado de la base de datos, y eso
se trata en el caso de migraciones.

### Procedimiento 6. Construir la imagen y comprobar tamaño y usuario

1. Construye la imagen con una etiqueta que coincida con la versión del `compose.yaml`.

   ```bash
   docker build -t notas:1.4.2 .
   ```

   Salida (ejecutada, con la aplicación mínima y sin caché fría: 3 segundos; la tuya tardará más con muchas dependencias):

   ```text
   #12 unpacking to docker.io/library/notas:1.4.2
   #12 DONE 1.4s
   ```

2. Mira el tamaño y el identificador de la imagen.

   ```bash
   docker images notas
   ```

   Salida (ejecutada; Docker 29 separa el uso de disco, 353 MB, del tamaño del contenido, 85,8 MB, y la aplicación mínima apenas añade nada a la imagen base):

   ```text
   IMAGE         ID             DISK USAGE   CONTENT SIZE   EXTRA
   notas:1.4.2   25273307315e        353MB         85.8MB
   ```

3. Comprueba qué usuario ejecuta el proceso. Debe ser `node`, no `root`.

   ```bash
   docker run --rm notas:1.4.2 id
   ```

   Salida (ejecutada):

   ```text
   uid=1000(node) gid=1000(node) groups=1000(node)
   ```

4. Levanta el conjunto con Compose y revisa el estado de salud.

   ```bash
   docker compose up -d
   docker compose ps
   ```

   Salida (ejecutada, columnas recortadas; la columna `PORTS` muestra `127.0.0.1:3000->3000/tcp`):

   ```text
   NAME                IMAGE         SERVICE   STATUS
   notasprueba-app-1   notas:1.4.2   app       Up 40 seconds (healthy)
   notasprueba-db-1    postgres:19   db        Up 46 seconds (healthy)
   ```

   El sistema de ficheros de `app` quedó de solo lectura (`touch /app/x` dio «Read-only file system»).

**Comprobación.** La columna `STATUS` muestra `(healthy)` para los dos servicios. Un servicio
`(unhealthy)` tiene el registro en `docker compose logs app`.

### Procedimiento 7. Copia y restauración con el tiempo medido

Una restauración sobre una base de prueba mide el tiempo real que tardarías en recuperarte. Ese número
es el objetivo de recuperación (RTO) que se compara con el acuerdo de servicio.

1. Crea la copia en formato personalizado y calcula su hash.

   ```bash
   mkdir -p /var/backups/notas
   time pg_dump --format=custom --file=/var/backups/notas/notas-2026-11-28.dump notas
   sha256sum /var/backups/notas/notas-2026-11-28.dump | tee /var/backups/notas/notas-2026-11-28.sha256
   ```

   Salida (ejecutada dentro del contenedor de PostgreSQL 19, con una tabla de 412 filas; los tiempos son los de una base minúscula):

   ```text
   real    0m0.060s
   user    0m0.024s
   sys     0m0.005s
   164a80ac77...a0f  /var/backups/notas/notas-2026-11-28.dump
   ```

2. Crea una base de prueba vacía. Nunca restaures sobre la base de producción para hacer esta prueba.

   ```bash
   createdb -h localhost -U postgres notas_prueba
   ```

3. Restaura y mide el tiempo. Esa es la cifra que se anota.

   ```bash
   time pg_restore --no-owner --dbname=notas_prueba /var/backups/notas/notas-2026-11-28.dump
   ```

   Salida (ejecutada, base minúscula):

   ```text
   real    0m0.030s
   user    0m0.015s
   sys     0m0.004s
   ```

4. Compara los datos. Los recuentos deben coincidir con los de producción en el mismo instante.

   ```bash
   psql -h localhost -U postgres -d notas_prueba -c "SELECT count(*) AS notas FROM notas;"
   psql -h localhost -U postgres -d notas -c "SELECT count(*) AS notas FROM notas;"
   ```

   Salida (ejecutada; con el idioma del sistema en inglés sale `(1 row)`; las dos bases dieron 412, y `sha256sum -c` dio `OK`):

   ```text
    notas
   -------
      412
   (1 row)
   ```

5. Borra la base de prueba y anota el resultado en el registro de copias.

   ```bash
   dropdb -h localhost -U postgres notas_prueba
   ```

**Comprobación.** El tiempo del paso 3 más el de transferir la copia desde el lugar donde está guardada
es el tiempo real de recuperación. Si la copia tarda más que el objetivo, el problema es el plan (copias
más pequeñas, copia física), no la prueba.

### Procedimiento 8. Prueba de carga y lectura de percentiles

1. Ejecuta la prueba contra preproducción. Guarda la salida en un fichero para compararla después.

   ```bash
   k6 run carga.js | tee resultados-carga-2026-11-28.txt
   ```

   Salida (ejecutada con k6 en contenedor, contra la aplicación mínima local y con etapas de 5, 10 y 5 segundos en lugar de 1, 3 y 0,5 minutos; resumida, sin las líneas de progreso):

   ```text
   █ THRESHOLDS
     http_req_duration
     ✓ 'p(95)<300' p(95)=1.44ms
     ✓ 'p(99)<800' p(99)=1.53ms
     http_req_failed
     ✓ 'rate<0.01' rate=0.00%

   ✓ respuesta 200

   http_req_duration..............: avg=1.15ms min=848.11µs med=1.12ms max=1.67ms p(90)=1.39ms p(95)=1.44ms
   http_req_failed................: 0.00% 0 out of 310
   ```

   Contra una aplicación en la misma máquina las cifras no dicen nada sobre tu entorno: sirven para comprobar el formato y que el script y los umbrales funcionan.

2. Lee los resultados en este orden: primero los errores, después los percentiles, después la media.
   Los errores invalidan el resto. El p95 dice lo que espera el 95 por ciento de los usuarios; la media
   puede ocultar colas largas.

3. Concluye con la frase completa: «Con 20 usuarios virtuales durante tres minutos, el 95 por ciento de
   las peticiones tarda menos de X ms y no hay errores. El límite acordado era 300 ms.», con la X de tu propia medición Sin la carga
   concreta, el escenario y el límite, la frase no vale.

4. Si un umbral falla, repite la prueba con más carga hasta encontrar el punto de rotura, y busca el
   cuello de botella en el registro de la base, en la CPU y en las conexiones antes de tocar código.

**Comprobación.** Las líneas de `THRESHOLDS` deben aparecer con ✓. Un ✗ en cualquiera indica que la
prueba no ha pasado, aunque la media sea buena.

### Procedimiento 9. Resolver un conflicto de fusión

1. Actualiza `main` y fusiona la rama de funcionalidad.

   ```bash
   git switch main
   git merge feature/etiquetas
   ```

   Salida (ejecutada en un repositorio de prueba):

   ```text
   Auto-merging src/rutas.js
   CONFLICT (content): Merge conflict in src/rutas.js
   Automatic merge failed; fix conflicts and then commit the result.
   ```

2. Mira qué ficheros tienen conflicto.

   ```bash
   git status --short
   ```

   Salida (ejecutada):

   ```text
   UU src/rutas.js
   ```

3. Abre el fichero. Git marca las dos versiones entre marcadores. Elige la correcta o combina ambas, y
   borra los marcadores.

   ```javascript
   // src/rutas.js: después de resolver. Los marcadores <<<<<<<, =======, >>>>>>> ya no existen.
   // Aquí se conservan las dos rutas: la de main (export) y la de la rama (etiquetas).
   app.get('/notas', listarNotas);
   app.get('/notas/export', exportar);
   app.get('/notas/:id/etiquetas', listarEtiquetas);  // añadida en la rama de funcionalidad
   ```

4. Marca el fichero como resuelto, completa la fusión y revisa la historia.

   ```bash
   git add src/rutas.js
   git commit --no-edit
   git log --oneline --graph -n 4
   ```

   Salida (ejecutada; los hashes cambian):

   ```text
   *   a9bac71 Merge branch 'feature/etiquetas'
   |\
   | * 9ec04b0 Añade listado de etiquetas por nota
   * | d96ce72 Corrige el orden de las notas
   |/
   * 76aefc2 Primera versión
   ```

5. Ejecuta las pruebas antes de subir nada. Un conflicto resuelto puede compilar y aun así romper el
   comportamiento.

   ```bash
   npm test
   ```

**Comprobación.** `git status` debe mostrar el árbol limpio y las pruebas deben pasar antes del `push`.
Un conflicto no se resuelve aceptando siempre «lo mío» o «lo tuyo»: cada bloque se lee.

---

## Decisiones técnicas

Cada decisión sigue el mismo formato: el problema, las opciones, el criterio para elegir y el coste de
equivocarse.

### 5.1 Cómo cambiar una versión en producción

**Problema.** Hay que pasar de la versión 1.4.1 a la 1.4.2 sin que los usuarios vean una caída y sin
perder la posibilidad de volver atrás en menos de un minuto.

**Opciones.**

- **Recreate** (parar, cambiar, arrancar). Es lo más simple y deja un hueco de caída igual al tiempo de
  arranque. Con un proceso Node que tarda 3 segundos en estar listo, son 3 segundos sin servicio más el
  tiempo de la migración.
- **Rolling** (cambiar las instancias una a una). Necesita al menos dos instancias. Durante el cambio
  conviven dos versiones, así que las migraciones deben ser compatibles con ambas.
- **Azul-verde** (dos entornos completos, el tráfico se cambia de uno a otro). Es lo que describe el
  procedimiento 5. Requiere el doble de capacidad durante el cambio.

**Criterio.** Si el servicio tolera unos segundos de caída y no hay migración de datos, usa recreate. Si
hay usuarios en horario de uso y el sistema admite dos versiones a la vez, usa rolling. Si la reversión
tiene que ser inmediata y el coste de tener el doble de capacidad es asumible, usa azul-verde. El coste
del azul-verde es, de forma orientativa, el de una segunda instancia durante el tiempo del cambio
[orientativo]: pocas horas al mes en una aplicación pequeña.

**Coste de equivocarse.** Elegir recreate en un sistema con clientes en horario de uso produce caídas
visibles en cada despliegue, y los usuarios las notan. Elegir azul-verde para un sistema que no lo
necesita gasta capacidad sin beneficio. En ambos casos, lo grave es no haber decidido: sin criterio
escrito, cada despliegue se hace de una manera distinta.

### 5.2 Cómo demostrar el dominio para el certificado

**Problema.** Let's Encrypt necesita comprobar que controlas el dominio antes de emitir. Hay que elegir
el método de validación.

**Opciones.**

- **HTTP-01**. El servidor sirve un fichero con un token en `/.well-known/acme-challenge/`. Es lo que
  hace `certbot --nginx`. Requiere que el puerto 80 sea accesible desde Internet.
- **DNS-01**. Se crea un registro TXT con un valor que Let's Encrypt comprueba. No necesita puerto 80 y
  permite certificados comodín (`*.example.org`). Requiere un plugin o una integración con el proveedor
  de DNS.

**Criterio.** Usa HTTP-01 cuando el servidor es accesible desde Internet y el certificado cubre dominios
concretos. Usa DNS-01 cuando el servidor está en una intranet o detrás de un cortafuegos que no abre el
puerto 80, o cuando necesitas un comodín. El caso de intranet está en la parte 1, en la sección de
acceso y redes.

**Coste de equivocarse.** Con HTTP-01 en un servidor sin puerto 80 abierto, la emisión falla y la
renovación también, con un mensaje de tiempo de espera. Con DNS-01 mal configurado, la emisión falla con
un error de registro TXT que no coincide. En ambos casos el sitio se queda con el certificado viejo hasta
que caduca, y la caducidad es el fallo más visible que puede tener un sitio cifrado.

### 5.3 Qué tipo de copia de la base de datos

**Problema.** Hay que proteger la base de datos contra borrados accidentales y fallos de disco, con una
pérdida máxima de datos acordada y un tiempo de restauración que quepa en la ventana de servicio.

**Opciones.**

- **Copia lógica** con `pg_dump`. Es portable entre versiones, permite restaurar tablas concretas y se
  entiende a simple vista. Su punto de recuperación es el momento de la copia, y restaurar una base
  grande lleva tiempo.
- **Copia física con archivado de WAL**. Copia completa de los ficheros de la base más los registros de
  escritura. Permite recuperar a un instante concreto y es más rápida para bases grandes. Es más compleja
  de operar y de probar, y ata la restauración a la misma versión mayor de PostgreSQL.

**Criterio.** Si la base cabe en la ventana de restauración y se acepta perder hasta el intervalo entre
copias, la lógica basta. Si la pérdida aceptable es de minutos, o si la base tarda demasiado en
restaurarse, la física con WAL es la elección. En ambos casos hay que probar la restauración y medir el
tiempo, porque el procedimiento 7 es la única prueba que demuestra que la copia sirve.

**Coste de equivocarse.** Con copia lógica diaria, el peor caso es perder un día de datos. Con copia
física mal configurada, el peor caso es descubrir en el día de la emergencia que los registros de
escritura no se archivaron y que la copia no se puede llevar a un punto concreto. Las dos elecciones
fallan igual de caro cuando nadie ha probado la restauración.

### 5.4 Cómo integrar una rama de funcionalidad

**Problema.** Una rama con varios commits debe entrar en `main`. Hay que decidir si la historia muestra
la integración o si queda lineal.

**Opciones.**

- **Fusión con `--no-ff`**. Crea un commit de fusión. La historia muestra la rama y su momento de
  entrada, como en el procedimiento 9.
- **Rebase y fusión rápida**. Reaplica los commits sobre la punta de `main` y avanza el puntero sin
  commit de fusión. La historia es lineal, pero reescribe los commits de la rama.

**Criterio.** Usa fusión cuando la rama la ha usado más de una persona o cuando quieres ver en la historia
qué funcionalidad entró y cuándo. Usa rebase cuando la rama es solo tuya y quieres una historia fácil de
leer antes de integrar. Nunca reescribas una rama compartida: si otra persona tiene commits encima, el
rebase le obliga a reconciliar su copia.

**Coste de equivocarse.** Un rebase sobre una rama compartida produce un `push` rechazado y, si alguien
fuerza el envío con `--force`, pérdida de commits ajenos. Una fusión innecesaria no rompe nada, pero
ensucia la historia. El primer error es caro y el segundo solo molesta, así que la regla de no reescribir
ramas compartidas es la prioridad.

---

## Errores frecuentes y diagnóstico

Cada error sigue el mismo orden: síntoma, causa, comprobación y arreglo. Los que afectan a la seguridad se
muestran primero roto y después corregido.

### Error 1. El navegador dice que el certificado ha caducado

**Síntoma.** La página muestra «Tu conexión no es privada» o, desde la línea de órdenes:

```text
curl: (60) SSL certificate problem: certificate has expired
```

**Causa.** La renovación no se ejecutó. El temporizador de `certbot` no está activo, o la renovación
falla por el puerto 80 y nadie lo miró.

**Comprobación.**

```bash
sudo certbot certificates
systemctl list-timers certbot.timer --no-pager
sudo journalctl -u certbot.service -n 20 --no-pager
```

**Arreglo.** Renueva a mano con `sudo certbot renew`, corrige la causa que aparece en el registro
(normalmente el cortafuegos o un bloque de nginx que bloquea `/.well-known/acme-challenge/`) y ejecuta
`certbot renew --dry-run` para confirmar. Después, deja una alerta que avise con 14 días de antelación.

### Error 2. Funciona en tu equipo y falla en el de un usuario

**Síntoma.** El sitio carga sin aviso en el navegador de quien lo montó, pero otro navegador o un
teléfono muestra un error de cadena:

```text
unable to get local issuer certificate
```

**Causa.** nginx sirve `cert.pem` (solo el certificado del sitio) en lugar de `fullchain.pem`. El
navegador que ya tiene la intermedia en caché la usa, y el que no, no puede construir la cadena.

**Comprobación.**

```bash
openssl s_client -connect notas.example.org:443 -servername notas.example.org </dev/null 2>/dev/null \
  | grep -E "depth|verify"
```

Salida de referencia (no ejecutada) del caso roto:

```text
verify error:num=20:unable to get local issuer certificate
```

**Arreglo.** Cambia la línea `ssl_certificate` a `fullchain.pem` y recarga nginx. La comprobación debe
mostrar `verify return:1` sin errores.

### Error 3. Las cabeceras de seguridad desaparecen en una sección

**Síntoma.** `curl -sI` muestra las cabeceras en `/`, pero no en `/static/app.js` ni en `/api/notas`.

**Causa.** En nginx, `add_header` de un bloque `location` sustituye a todos los `add_header` heredados de
bloques superiores. Si la sección `/api/` define su propio `add_header` para `Cache-Control`, pierde las
cabeceras de seguridad del `server`.

**Comprobación.**

```bash
curl -sI https://notas.example.org/api/notas | grep -ci 'x-content-type-options'
```

Salida de referencia del caso roto (no ejecutada):

```text
0
```

**Arreglo.** Repite las cabeceras de seguridad en cada `location` que defina las suyas, o mueve esas
cabeceras a un fragmento común con `include` y úsalo en todos los bloques:

```nginx
# /etc/nginx/snippets/cabeceras-seguridad.conf
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;

# En cada location que defina cabeceras propias:
location /api/ {
    include snippets/cabeceras-seguridad.conf;
    add_header Cache-Control "no-store" always;
}
```

Salida de referencia tras el arreglo (no ejecutada): `2`. La comprobación debe contar las dos cabeceras.

### Error 4. La CSP deja la página en blanco

**Síntoma.** La página carga, pero el botón no responde y la consola del navegador muestra:

```text
Refused to execute inline script because it violates the following Content Security Policy directive:
"default-src 'self'". Either the 'unsafe-inline' keyword, a hash, or a nonce is required.
```

**Causa.** La aplicación tiene un `<script>` con código en línea o un atributo `onclick`. La política
`default-src 'self'` no permite ejecutarlos.

**Comprobación.** Abre las herramientas de desarrollo del navegador, pestaña de consola, y busca los
mensajes de CSP. Después, busca en el código las ocurrencias de `<script>` sin `src` y de `onclick=`.

**Arreglo.** Mueve el código a un fichero `.js` propio y referenciado con `src`, que sí cumple `'self'`.
Si no puedes moverlo, usa un `nonce` o un hash; el `unsafe-inline` hay que evitarlo porque anula la
protección. Mientras migras, usa `Content-Security-Policy-Report-Only` para ver qué se bloquearía sin
bloquearlo.

### Error 5. El puerto cerrado en ufw sigue abierto

**Síntoma.** Hiciste `sudo ufw deny 3000` y, desde fuera, el puerto 3000 sigue respondiendo.

**Causa.** Docker publica los puertos mediante reglas de `iptables` que se evalúan antes que las de
`ufw`. Un contenedor con `ports: "3000:3000"` queda expuesto a todas las interfaces aunque `ufw` lo
bloquee.

**Comprobación.**

```bash
docker compose ps
sudo ss -tlnp | grep 3000
```

Salida de referencia (no ejecutada) del caso roto:

```text
LISTEN 0 4096 0.0.0.0:3000 0.0.0.0:* users:(("docker-proxy",pid=5210,fd=4))
```

El `0.0.0.0` indica que escucha en todas las interfaces.

**Arreglo.** Publica el puerto solo en local, `"127.0.0.1:3000:3000"`, como en el `compose.yaml` de la
sección de sintaxis, y deja que nginx sea la única puerta pública. Vuelve a comprobar con `ss`: la
columna debe mostrar `127.0.0.1:3000`.

### Error 6. El contenedor no puede escribir en su volumen

**Síntoma.** La aplicación arranca y cae al primer intento de guardar:

```text
Error: EACCES: permission denied, open '/app/data/notas.db'
```

**Causa.** El directorio montado pertenece a root del host, o a otro uid, y el contenedor se ejecuta como
`node` (uid 1000). El proceso no tiene permiso de escritura.

**Comprobación.**

```bash
docker compose exec app id
docker compose exec app ls -ld /app/data
```

Salida de referencia (no ejecutada):

```text
uid=1000(node) gid=1000(node) groups=1000(node)
drwxr-xr-x 2 root root 4096 nov 28 09:02 /app/data
```

**Arreglo.** Usa un volumen con nombre, que Docker crea con los permisos de la imagen, o cambia el
propietario del directorio del host al uid del contenedor (`sudo chown -R 1000:1000 ./data`). No ejecutes
el contenedor como root para resolverlo: lo que parece un atajo deja el proceso con más privilegios de
los que necesita.

### Error 7. La migración rompe la versión anterior

**Síntoma.** Durante el despliegue, la versión 1.4.1, todavía viva, empieza a devolver errores 500 con:

```text
error: column "titulo" does not exist
```

**Causa.** La migración renombró o eliminó la columna `titulo` en una sola fase, y la versión vieja la
sigue usando. Durante el cambio de destino, las dos versiones conviven.

**Comprobación.**

```bash
sudo tail -n 20 /var/lib/notas/registro-aplicacion.log
sudo -u notas psql "$DATABASE_URL" -c "\d notas"
```

**Arreglo.** Vuelve al destino anterior (procedimiento 5, paso 8) mientras la base sigue en su estado
actual. Después, separa la migración en dos fases. La primera (expandir) añade la columna nueva sin
quitar la vieja, y la aplicación escribe en las dos. La segunda (contraer), en una versión posterior,
elimina la vieja cuando ninguna instancia la lea. Una migración que elimina una columna en la misma
entrega que el código nuevo no es reversible.

### Error 8. Te quedas fuera del servidor tras endurecer SSH

**Síntoma.** Cierras la sesión, abres una nueva y recibes:

```text
admin@203.0.113.10: Permission denied (publickey).
```

**Causa.** Desactivaste la contraseña antes de instalar la clave del usuario, o la clave no está en
`~/.ssh/authorized_keys` del usuario que intentas.

**Comprobación.** Desde la consola del proveedor o del hipervisor, con permiso de administrador:

```bash
sudo sshd -T | grep -E 'passwordauthentication|pubkeyauthentication|permitrootlogin'
sudo cat /home/admin/.ssh/authorized_keys
```

**Arreglo.** Añade la clave pública a `authorized_keys` desde la consola, comprueba la conexión en una
segunda sesión y solo después restablece `PasswordAuthentication yes` en el fragmento de configuración
si necesitas volver a entrar con contraseña. El procedimiento 3 existe para que esto no ocurra: nunca
cierres la sesión original antes de probar la nueva.

### Error 9. El push se rechaza tras reescribir la historia

**Síntoma.**

```text
! [rejected]        feature/etiquetas -> feature/etiquetas (non-fast-forward)
error: failed to push some refs to 'origin'
```

**Causa.** Hiciste `rebase` sobre una rama que ya estaba publicada. El historial local ya no es un
descendiente del remoto, y Git no lo acepta sin forzar.

**Comprobación.**

```bash
git fetch origin
git log --oneline --graph origin/feature/etiquetas feature/etiquetas -n 6
```

**Arreglo.** Si la rama es tuya y nadie más la usa, `git push --force-with-lease` es la forma segura de
forzar: falla si el remoto cambió desde tu última lectura. Si alguien más tiene commits encima, no
fuerces: integra con `git merge origin/feature/etiquetas`, resuelve los conflictos (procedimiento 9) y
publica sin reescribir.

---

## Perspectiva profesional

**Coste.** El certificado de Let's Encrypt no tiene coste. El coste real está en el tiempo de operación:
renovaciones que fallan, cabeceras que se rompen en un despliegue, copias que nadie prueba. Una
instancia pequeña en un proveedor de nube cuesta del orden de unos pocos euros al mes [orientativo]; el
precio exacto depende del proveedor y de la región, y debe comprobarse en su tarifa vigente. El coste
que más se olvida es el de la restauración: una copia que tarda seis horas en restaurarse cuesta seis
horas de servicio caído en el peor día.

**Riesgo.** Los tres riesgos que más se materializan en un despliegue pequeño son el certificado que
caduca sin que nadie lo vea, la base de datos sin copia verificada y el servidor con un puerto abierto
que nadie recuerda. Los tres tienen la misma solución: comprobarlo de forma automática, con alerta y
con una prueba que se repita.

**Mantenimiento.** Las actualizaciones de seguridad del sistema operativo deben aplicarse de forma
regular. En Ubuntu, `unattended-upgrades` aplica las de seguridad sin intervención; comprueba que está
activo y que reinicia cuando hace falta [comprobar configuración por defecto de tu versión]. Las imágenes
de contenedor se reconstruyen periódicamente para recoger parches del sistema base, aunque la aplicación
no haya cambiado.

**Seguridad.** Los controles de esta parte forman una cadena: el certificado protege el tráfico, las
cabeceras reducen lo que el navegador hace con ese tráfico, el usuario de servicio limita lo que puede
hacer un proceso comprometido, el cortafuegos limita lo que llega, y los secretos viven fuera del código
y de la imagen. Ninguno de ellos basta por sí solo, y ninguno debe presentarse como la solución completa.

**Cumplimiento al publicar.** Antes de publicar, el sitio debe cumplir la normativa que le aplica:

- **Protección de datos.** El Reglamento (Unión Europea o UE) 2016/679 (Reglamento General de Protección de Datos o RGPD) y la Ley Orgánica 3/2018 (Ley Orgánica de Protección de Datos y garantía de los derechos digitales o LOPDGDD) obligan
  a informar sobre el tratamiento de datos personales, a tener base legal para tratarlos y a limitar lo
  que se recoge. Un formulario de contacto, un registro de acceso con direcciones IP o un correo de
  confirmación son tratamientos de datos.
- **Cookies.** La Ley 34/2002 (LSSI-CE (Ley de Servicios de la Sociedad de la Información y de Comercio Electrónico)), en su artículo 22.2, exige información y, para las cookies que no
  son técnicas o necesarias, consentimiento previo [comprobar criterios vigentes de la autoridad de
  control]. Una cookie de analítica no es técnica por defecto.
- **Aviso legal.** La LSSI-CE, en su artículo 10, obliga al prestador a identificarse en el sitio. Sin
  esa identificación, el sitio incumple la ley aunque sea una página personal sin ánimo de lucro
  [comprobar alcance según la actividad].
- **Licencias.** El código y los contenidos necesitan una licencia explícita. Sin licencia, la ley de
  propiedad intelectual reserva todos los derechos a su autor. MIT, Apache 2.0 y GPL (licencia pública general de GNU)-3.0 son licencias de
  uso frecuente, y cada una impone condiciones distintas sobre redistribución y derivados.

El texto de estas normas y sus versiones vigentes se centraliza en la Vigencia normativa de la guía, y
conviene releerlo al publicar. Lo que aquí figura es una orientación, no asesoramiento jurídico.

**Construir o configurar con un gestor de contenidos.** Un gestor de contenidos (WordPress, por ejemplo)
resuelve la edición y la administración de páginas sin programar. Un sitio estático generado a partir de
Markdown se despliega en cualquier servidor de ficheros y no tiene base de datos que parchear. La
decisión depende del tipo de contenido y de quién lo edita:

- **Configurar un gestor** cuando los editores no programan, cuando hay muchos usuarios que escriben y
  aprueban contenido, y cuando el coste de mantener el gestor es menor que el de programar lo que ofrece.
  El riesgo es mantenerlo: las extensiones y el núcleo tienen vulnerabilidades que hay que parchear.
- **Construir** cuando la lógica es propia, cuando el contenido cambia poco y cuando la superficie de
  ataque debe ser mínima. El riesgo es que cada función nueva es código tuyo que mantener.

Ninguna opción es mejor en general. La regla práctica es que el mantenimiento anual, en tiempo de persona,
es el criterio que pesa más, y que casi siempre se subestima en la primera estimación.

**Lista de verificación de entrega.** Antes de declarar un sitio o una aplicación publicados, comprueba
cada punto. Cada uno corresponde a un error o a un procedimiento de este documento, y no se marca como
hecho sin haberlo comprobado desde fuera:

- [ ] El certificado es de cadena completa y `curl -sI` no muestra errores de TLS (error 2).
- [ ] La renovación pasa con `certbot renew --dry-run` y hay alerta de caducidad (error 1).
- [ ] HTTP redirige a HTTPS con 301 o 308 (procedimiento 2, paso 3).
- [ ] Las cabeceras de seguridad aparecen en todas las secciones, no solo en la portada (error 3).
- [ ] La CSP no bloquea ningún script de la página, comprobado en la consola (error 4).
- [ ] Los puertos de la aplicación están publicados solo en local y `ss` lo confirma (error 5).
- [ ] La aplicación corre con un usuario sin privilegios y el proceso no es root (procedimiento 4).
- [ ] SSH solo acepta claves, y la entrada por clave se probó en una segunda sesión (procedimiento 3).
- [ ] La última copia tiene hash verificado y se restauró en una base de prueba en el último mes (procedimiento 7).
- [ ] La versión desplegada coincide con una etiqueta de Git y con el artefacto que pasó las pruebas.
- [ ] Hay registro estructurado y alerta con umbral y duración sobre la tasa de errores 5xx.
- [ ] La cookie y el aviso legal cumplen la normativa del apartado anterior.
- [ ] El README explica cómo se arranca y el runbook explica qué hacer cuando falla.

---

## Para profundizar

Los enlaces siguientes son documentación oficial o de referencia. No se han comprobado en línea al
redactar esta parte: cada uno lleva `[comprobar]` hasta que alguien lo abra y confirme que la página
existe y está vigente.

1. Let's Encrypt, documentación de certificados, ciclo de vida y límites (consulta 2026) [comprobar]:
   https://letsencrypt.org/docs/
2. Mozilla Developer Network, referencia de cabeceras HTTP, incluidas las de seguridad (consulta 2026)
   [comprobar]: https://developer.mozilla.org/es/docs/Web/HTTP/Headers
3. OWASP, proyecto Secure Headers, con valores recomendados por cabecera (consulta 2026) [comprobar]:
   https://owasp.org/www-project-secure-headers/
4. Docker, documentación de Dockerfile, Compose y volúmenes (consulta 2026) [comprobar]:
   https://docs.docker.com/
5. PostgreSQL 19, documentación de `pg_dump` y `pg_restore` (consulta 2026) [comprobar]:
   https://www.postgresql.org/docs/current/app-pgdump.html
6. Grafana Labs, documentación de k6, escenarios y umbrales (consulta 2026) [comprobar]:
   https://grafana.com/docs/k6/latest/

[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
