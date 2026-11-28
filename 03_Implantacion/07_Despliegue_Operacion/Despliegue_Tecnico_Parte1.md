---
title: "Despliegue y operación · Resumen técnico, parte 1"
description: "Resumen técnico de la parte 1 de despliegue: DNS, HTTP, intranet y extranet, servicios de apoyo, Linux para servidores, nginx como servidor web y arquitecturas de despliegue."
section: implantacion
unit: despliegue
unit_n: 7
kind: tecnico
order: 30
parte: 1
revision: 2026-11
estado: borrador
ejecutado: parcial
entorno: "Ubuntu 26.04 en contenedor con systemd, nginx 1.28.3 del repositorio de Ubuntu, Node 26.13 y dig 9.20, noviembre de 2026"
tags:
  - redes
  - dns
  - http
  - linux
  - nginx
  - intranet
  - despliegue
---

# Despliegue y operación · Resumen técnico, parte 1

Bloque: Implantación · unidad 7 de 7 · 90 horas de referencia. Esta parte es la primera de dos. Cubre cómo llega una petición a tu servidor (nombres, puertos, protocolos), qué separa intranet, extranet e internet, los servicios que sostienen un despliegue y las herramientas de Linux y de nginx que usarás a diario. La parte 2 cubre TLS (seguridad de la capa de transporte), endurecimiento, despliegue sin caída, contenedores, integración continua, copias, monitorización, carga, rendimiento, Git avanzado, documentación y la lista de entrega. Cuando una idea depende de la parte 2, se enlaza y se dice.

**Estado de ejecución: ejecutado en parte el 28 de noviembre de 2026.** Los procedimientos 3.1 a 3.7 se corrieron en un contenedor Ubuntu 26.04 con systemd (sin máquina virtual ni segundo equipo), con el nginx 1.28.3 que trae Ubuntu, Node 26.13 y dig 9.20. Las salidas son reales, con `...` donde se recortan; los pasos que piden «otro equipo de la red» (`nc` hacia `192.0.2.10`) no se ejecutaron. PID (identificador de proceso), fechas e IP (protocolo de Internet) cambiarán en tu equipo, y un contenedor muestra los meses en inglés y un solo grupo de usuario. El resto del documento (apartados 2, 4, 5 y 6) no se ejecutó. Las direcciones de ejemplo son las reservadas para documentación (`192.0.2.0/24` y `2001:db8::/32`), y el dominio `mi-sitio.example` no existe en internet a propósito.

## Mapa del documento

- [1. Fundamentos y modelo mental](#1-fundamentos-y-modelo-mental): capas de red, el camino de una petición, DNS (sistema de nombres de dominio), HTTP (protocolo de transferencia de hipertexto) y las tres zonas de red.
- [2. Sintaxis, tablas y API (interfaz de programación de aplicaciones)](#2-sintaxis-tablas-y-api): registros DNS, puertos, versiones de HTTP, direcciones, intranet y extranet, servicios de apoyo, Linux, nginx y Apache, arquitecturas y recursos. Cada grupo termina con su decisión.
- [3. Procedimientos paso a paso](#3-procedimientos-paso-a-paso): siete procedimientos numerados con comandos y salida esperada.
- [4. Decisiones técnicas](#4-decisiones-técnicas): cuatro decisiones con problema, opciones, criterio y coste de equivocarse.
- [5. Errores frecuentes y diagnóstico](#5-errores-frecuentes-y-diagnóstico): nueve síntomas con causa, comprobación y arreglo.
- [6. Perspectiva profesional](#6-perspectiva-profesional): coste, riesgo, mantenimiento, seguridad y cumplimiento.
- [7. Para profundizar](#7-para-profundizar): RFC (petición de comentarios) y documentación oficial.

---

## 1. Fundamentos y modelo mental

**Qué problema resuelve.** Una aplicación que corre en tu portátil tiene que llegar a una persona en otra ciudad. Para eso se encadenan cuatro cosas: un nombre se traduce a una dirección, la dirección responde en un puerto, el servidor habla un protocolo que el navegador entiende y el tráfico cruza la red sin estropearse. Cuando algo falla, el síntoma suele parecerse en todos los casos, así que el diagnóstico empieza por saber en cuál de las cuatro estás.

**Las capas.** Internet es una pila de capas. Cada una usa la de abajo sin necesitar saber cómo funciona, y el diagnóstico sube desde la más baja que no funciona.

```text
 Capa         Que hace                        Ejemplo
 ----         --------                        -------
 HTTP         peticion y respuesta            aplicacion
 TLS          cifrado (parte 2)               seguridad del canal
 TCP o UDP    puertos, orden, reenvio         transporte
 IP           direcciones y rutas             red
 Enlace       Ethernet, Wi-Fi                 equipo a equipo
```

**El camino de una petición.** Al escribir una URL (localizador uniforme de recursos), el navegador sigue una secuencia fija. Casi todos los errores de despliegue aparecen en uno de estos pasos.

```text
 Navegador                                     Servidor
 ---------                                     --------
 1. DNS: nombre -> direccion    (resolvedor)
 2. TCP: SYN ------------------------------->  escucha en el puerto 443
 3. TLS: certificado y claves  (parte 2)
 4. HTTP: GET / HTTP/1.1 ------------------->  nginx
 5. HTTP: 200 OK, cabeceras y cuerpo <-------
```

**Puertos y sockets.** La dirección IP identifica un equipo y el puerto identifica el servicio dentro de él. Si no hay proceso escuchando, el cliente recibe un rechazo inmediato. Si un cortafuegos descarta paquetes, el cliente espera hasta agotar el tiempo. Esa diferencia es la primera herramienta de diagnóstico que usarás.

**DNS.** El DNS (sistema de nombres de dominio) es una base de datos distribuida y jerárquica. La raíz sabe qué servidores gestionan cada dominio de primer nivel, como `.es` o `.com`, y el servidor autoritativo de tu dominio tiene la respuesta definitiva. Un resolvedor recursivo, el de tu operador o uno público, hace el recorrido por ti y guarda las respuestas en caché durante el TTL (tiempo de vida en segundos). Tú hablas con el resolvedor, y el resolvedor habla con la raíz.

**Registros.** El DNS no guarda «la IP de la web». Guarda registros de tipos distintos: A para IPv4, AAAA para IPv6, CNAME (nombre canónico) para alias, MX (intercambio de correo) para correo, TXT para textos (verificación y políticas de correo) y NS (servidor de nombres) para los servidores autoritativos de una zona.

**HTTP.** Es una conversación de petición y respuesta: el cliente pide un recurso con un método y el servidor contesta con un código de estado (200, 404, 502) y cabeceras. La versión 1.1 es texto. La versión 2 multiplexa varias peticiones en una conexión TCP (protocolo de control de transmisión) con TLS. La versión 3 usa QUIC sobre UDP (protocolo de datagramas de usuario), para que la pérdida de un paquete no frene a todas las peticiones (el llamado bloqueo de cabecera de línea). Los navegadores usan HTTP/2 sobre TLS, y anuncian HTTP/3 con la cabecera `Alt-Svc`.

**IPv4 e IPv6.** IPv4 usa direcciones de 32 bits, escasas, que se reparten con NAT (traducción de direcciones). IPv6 usa direcciones de 128 bits y no necesita NAT. Un servidor público debería tener registros A y AAAA y escuchar en los dos. Si el AAAA apunta a una máquina que no escucha en IPv6, fallará solo a los clientes que prefieren IPv6, un fallo que algunos usuarios ven y otros no.

**Intranet, extranet e internet.** Son tres zonas de confianza, no tres tecnologías. Internet es la zona abierta, donde cualquiera puede llegar. La extranet es la zona donde entran socios o clientes concretos, por una frontera controlada. La intranet es la red interna de la organización. Una misma aplicación puede estar en las tres con reglas distintas, y lo que marca la diferencia son el control de acceso y la segmentación. La sección 2.6 lo desarrolla.

**Servicios de apoyo y Linux.** Un despliegue necesita acceso remoto (shell seguro o SSH), transferencia de ficheros (protocolo seguro de transferencia de ficheros o SFTP), correo (protocolo simple de transferencia de correo o SMTP, protocolo de acceso a mensajes de Internet o IMAP), resolución de nombres interna (DNS propio) y un directorio para autenticar personas (protocolo ligero de acceso a directorios o LDAP). Son servicios pequeños y antiguos, cada uno con puertos y permisos propios. La mayoría de los servidores corren Linux, y para operarlos hay que saber quién es cada usuario, qué puede leer cada proceso, cómo arranca un servicio y dónde se guarda su registro. El endurecimiento (usuario de servicio, acceso por clave, prohibición de root) está en la parte 2.

**Servidores web y arquitecturas.** nginx sirve ficheros estáticos y actúa como proxy inverso: recibe las peticiones de internet y las reenvía a una aplicación que escucha solo en la propia máquina. Apache hace lo mismo con otra sintaxis. Para poner una aplicación en marcha hay cinco arquitecturas (máquina virtual, contenedor, plataforma gestionada, funciones sin servidor y estático con red de distribución de contenidos o CDN), y cada una reparte el trabajo de operar de forma distinta entre tú y el proveedor. La sección 2.10 compara coste y riesgo. La guía usa nginx 1.30 como referencia, según el [entorno de referencia](../../00_Indice/Entorno_de_referencia.md).

---

## 2. Sintaxis, tablas y API

Cada grupo de sintaxis termina con una línea **Decisión.** que dice cuándo usar cada opción y qué se rompe si eliges mal.

### 2.1 Registros DNS

Un registro tiene nombre, TTL (cuánto puede guardarse en caché), clase (`IN`, casi siempre) y tipo con su dato.

| Tipo  | Qué guarda                                        | Ejemplo de dato               | Error típico al escribirlo |
| ----- | ------------------------------------------------- | ----------------------------- | -------------------------- |
| A     | Dirección IPv4                                    | `192.0.2.10`                  | Poner un nombre en lugar de una IP |
| AAAA  | Dirección IPv6                                    | `2001:db8::10`                | Olvidarlo y que los clientes IPv6 fallen |
| CNAME | Alias de otro nombre                              | `mi-sitio.example.`           | Ponerlo en el ápice (`@`) de la zona |
| MX    | Servidor de correo, con prioridad                 | `10 correo.mi-sitio.example.` | Apuntar a un CNAME (no permitido) |
| TXT   | Texto libre: verificaciones y políticas de correo | `"v=spf1 mx -all"`            | Olvidar las comillas con espacios |
| NS    | Servidor autoritativo de la zona                  | `ns1.mi-sitio.example.`       | Delegar sin tener el servidor en marcha |

Un nombre sin punto final se completa con el origen de la zona. Por eso `correo` escrito sin punto da `correo.mi-sitio.example.mi-sitio.example.`, un registro que no sirve y que no da error.

**Decisión.** Usa A y AAAA para servicios con dirección propia, y CNAME para alias que siguen a un destino que puede cambiar. No pongas un CNAME en el ápice de la zona. Un MX mal escrito hace rebotar el correo sin ningún error visible en la web. Un A que cambia sin preparación deja el sitio caído hasta que caduque la caché de cada resolvedor.

### 2.2 Fichero de zona y TTL

Un fichero de zona en formato BIND describe todos los registros de un dominio. Los nombres son de ejemplo.

```text
; zona de ejemplo: mi-sitio.example (formato BIND)
$ORIGIN mi-sitio.example.
$TTL 3600                          ; caché por defecto: una hora

@      IN SOA ns1 hostmaster (
           2026112801   ; número de serie: súbelo en cada cambio
           7200         ; refresco
           3600         ; reintento
           1209600      ; caducidad
           300 )        ; TTL negativo (respuestas «no existe»)

@      IN NS   ns1                   ; servidor autoritativo
ns1    IN A    192.0.2.53            ; el propio servidor DNS
@      IN A    192.0.2.10            ; el dominio raíz apunta al servidor web
@      IN AAAA 2001:db8::10          ; el mismo servidor, en IPv6
www    IN CNAME mi-sitio.example.    ; www sigue al dominio raíz
@      IN MX   10 correo             ; correo: prioridad 10
correo IN A    192.0.2.25            ; el servidor de correo
@      IN TXT  "v=spf1 mx -all"      ; qué servidores pueden enviar correo
```

El TTL es lo que tarda en caducar la caché: si cambias la IP de `@` hoy, algunos usuarios seguirán llegando a la IP vieja durante el TTL. El número de serie del SOA (registro de inicio de autoridad) indica a los secundarios que la zona cambió. Si no lo subes, los secundarios siguen con los datos viejos mientras el primario responde bien.

**Decisión.** Antes de migrar un servicio, baja el TTL de su registro a 300 segundos con un TTL antiguo de antelación, haz el cambio y vuelve a subirlo cuando funcione. Con TTL alto, el usuario ve la versión vieja durante horas. Con TTL muy bajo en un registro que nunca cambia, el servidor autoritativo recibe consultas innecesarias.

### 2.3 Puertos bien conocidos

Un puerto es un número de 16 bits. Los servicios estándar usan los puertos bajos y las aplicaciones suelen usar puertos altos.

| Puerto | Protocolo | Servicio                          | ¿Abrir en internet? |
| ------ | --------- | --------------------------------- | ------------------- |
| 22     | TCP       | SSH y SFTP                        | Mejor con VPN (red privada virtual) de por medio |
| 25     | TCP       | SMTP entre servidores de correo   | Solo en el servidor de correo |
| 53     | UDP y TCP | DNS                               | Solo en servidores DNS autoritativos |
| 80     | TCP       | HTTP                              | Sí, para redirigir a HTTPS (HTTP sobre TLS) |
| 143    | TCP       | IMAP con STARTTLS                 | Solo en el servidor de correo |
| 389    | TCP       | LDAP sin cifrar                   | No |
| 443    | TCP y UDP | HTTPS (TCP) y HTTP/3 (UDP)        | Sí |
| 465    | TCP       | SMTP con TLS implícito            | Solo en el servidor de correo |
| 587    | TCP       | Envío de correo con autenticación | Solo en el servidor de correo |
| 636    | TCP       | LDAP con TLS                      | Solo en la red interna |
| 993    | TCP       | IMAP con TLS implícito            | Solo en el servidor de correo |
| 3000   | TCP       | Aplicación Node de las prácticas  | No: va detrás de nginx |
| 5432   | TCP       | PostgreSQL                        | Nunca en internet |

**Decisión.** Publica en internet solo 80 y 443 (y 443 UDP si usas HTTP/3). La aplicación escucha en 3000 solo en la máquina, detrás de nginx. Si abres 5432 a internet, el primer escáner que pase empezará a probar contraseñas: un fallo así rara vez se detecta a tiempo.

### 2.4 Versiones de HTTP

Las tres versiones comparten métodos, códigos de estado y cabeceras. Cambia cómo se transporta la conversación.

| Versión  | Transporte     | Qué mejora                                  | Qué configuras                     |
| -------- | -------------- | ------------------------------------------- | ---------------------------------- |
| HTTP/1.1 | TCP, texto     | Conexiones persistentes                     | Nada: es el valor por defecto      |
| HTTP/2   | TCP con TLS    | Varias peticiones por conexión, cabeceras comprimidas | Activarlo en el servidor sobre TLS |
| HTTP/3   | QUIC sobre UDP | Sin bloqueo entre peticiones en redes con pérdidas | Abrir UDP 443 y anunciarlo con `Alt-Svc` |

Una petición HTTP/1.1 es texto y así la ve `curl` al enviarla. La línea vacía final es obligatoria: marca el fin de las cabeceras, y sin ella el servidor espera más datos. La cabecera `Host` identifica el sitio cuando una misma IP aloja muchos dominios, y por eso los virtual hosts de nginx dependen del nombre pedido.

```text
GET / HTTP/1.1
Host: mi-sitio.example
Accept: */*

```

Un servidor que habla HTTP/3 lo anuncia en sus respuestas así:

```text
Alt-Svc: h3=":443"; ma=86400
```

**Decisión.** Usa HTTP/1.1 para probar con `curl` sin TLS, porque es lo único que se ve completo en texto. En producción, activa HTTP/2 sobre TLS, que es lo que esperan los navegadores, y HTTP/3 cuando el servidor lo soporte. HTTP/3 necesita UDP abierto, y algunas redes corporativas lo bloquean: el navegador vuelve a HTTP/2, pero si fuerzas HTTP/3 sin fallback, esos usuarios no llegan.

### 2.5 Direcciones IPv4 e IPv6

Una red se escribe con una dirección y una longitud de prefijo (notación CIDR). `192.0.2.0/24` tiene 256 direcciones, de las que 254 sirven para equipos porque la primera es la red y la última la difusión.

| Prefijo | Direcciones totales | Uso típico                          |
| ------- | ------------------- | ----------------------------------- |
| /16     | 65 536              | Red de organización mediana         |
| /24     | 256                 | Subred de servidores o de oficina   |
| /26     | 64                  | Zona pequeña de servicios           |
| /30     | 4                   | Enlace entre dos routers            |

Las redes privadas de IPv4 son las del RFC 1918 (`10.0.0.0/8`, `172.16.0.0/12` y `192.168.0.0/16`), que no se enrutan en internet y forman la base de la intranet. Su equivalente en IPv6 son las ULA (`fc00::/7`). Los ejemplos de la guía usan los rangos de documentación.

**Decisión.** Usa `/24` para subredes de servicios pequeños. Un `/16` concentra el tráfico de difusión y amplía lo que ve un equipo comprometido, así que solo se justifica si de verdad necesitas esas máquinas en el mismo segmento. Si el rango de tu intranet se solapa con el de la VPN de otra red, las rutas se rompen sin mensaje de error: el paquete sale por la puerta equivocada y no vuelve. Documenta cada rango en el registro de recursos (sección 2.11).

### 2.6 Intranet, extranet e internet

Cada zona se define por tres cosas: quién puede llegar, cómo se acredita y qué hay entre ella y el servicio.

| Aspecto          | Internet                       | Extranet                                  | Intranet                              |
| ---------------- | ------------------------------ | ----------------------------------------- | ------------------------------------- |
| Quién entra      | Cualquiera                     | Socios o clientes concretos               | Personal de la organización           |
| Dirección        | Pública                        | Pública o privada, con puerta controlada  | Privada (RFC 1918 o ULA)              |
| Cómo se acredita | Cuenta de la aplicación        | Cuenta por organización, VPN o certificado | Cuenta del directorio                 |
| Qué se expone    | Solo 80 y 443                  | Puertos concretos para socios concretos   | Servicios internos, casi sin publicar |
| Riesgo principal | Todo el mundo lo prueba a diario | Un socio comprometido entra con su acceso | Un equipo infectado se mueve por la red |

**Control de acceso.** Hay tres capas y conviene separarlas. La red decide quién llega a un puerto, la identidad decide quién es el que llega (cuenta, contraseña, certificado) y la autorización decide qué puede hacer dentro. Un cortafuegos resuelve la primera, el directorio la segunda y la aplicación la tercera. Si confías solo en una, las otras dos quedan abiertas: un servicio interno con acceso restringido por IP, pero sin contraseña, falla cuando alguien conecta su portátil a la red de invitados.

**VPN.** Una VPN crea un túnel cifrado entre un equipo remoto y la red interna, y el equipo remoto ve los servicios como si estuviera en la oficina. WireGuard es ligero y usa UDP (por defecto 51820). OpenVPN es maduro y usa TCP o UDP (por defecto 1194). IPsec con IKEv2 es el habitual en equipos de red corporativos. Una VPN no sustituye al control de acceso: quien entra sigue necesitando una identidad válida para cada servicio.

**Segmentación y zona desmilitarizada (DMZ).** Segmentar es dividir la red en zonas con reglas explícitas entre ellas. La DMZ aloja los servicios que reciben tráfico de internet (el proxy, el servidor web) y está separada de la red interna por un segundo cortafuegos. Si alguien compromete el servidor web, no llega directo a la base de datos.

```text
 Internet
    |
    v
 [Cortafuegos 1]    entrada: solo 80 y 443 hacia la DMZ
    |
    v
 DMZ: nginx (proxy) y servidor web
    |
    v
 [Cortafuegos 2]    entrada: solo 5432 desde la aplicacion
    |
    v
 Red interna: PostgreSQL, LDAP, ficheros
```

La regla es que la base de datos no está nunca en la DMZ y que la red interna no acepta conexiones iniciadas desde internet. La política entre zonas se escribe en el punto donde las zonas se tocan, no en el servidor de la aplicación. Un ejemplo de la regla, que no se ejecuta aquí:

```text
# Politica entre zonas (ejemplo, no se ejecuta en esta guia)
# Origen: la subred de la aplicacion. Destino: la base de datos.
# Solo PostgreSQL. Lo demas, denegado por defecto.
ip saddr 10.20.0.0/24 ip daddr 10.30.0.5 tcp dport 5432 accept
```

**Decisión.** Lo que debe ser público va en internet, lo que solo ven socios concretos va en extranet con cuenta y VPN, y lo que no debe verse fuera va en intranet. Si una aplicación interna se publica «para comodidad», la superficie de ataque cambia de un día para otro. Si la base de datos se pone en la DMZ, un fallo del servidor web da acceso a todos los datos. Si la extranet se abre por IP en lugar de por cuenta, el acceso depende de un dato que cambia y que nadie vigila.

### 2.7 Servicios de apoyo

#### 2.7.1 SSH y SFTP

SSH da acceso de terminal cifrado por el puerto 22. SFTP transfiere ficheros sobre ese mismo canal, y no tiene nada que ver con FTP (protocolo de transferencia de ficheros) en claro.

```bash
ssh alumno@192.0.2.10     # terminal remota: usuario@equipo
sftp alumno@192.0.2.10    # transferencia de ficheros por el mismo canal cifrado
```

La primera conexión muestra la huella del equipo y pide confirmación. Si la huella cambia después, SSH avisa de una posible suplantación y se niega a continuar. No aceptes una huella nueva sin entender por qué cambió.

**Decisión.** Usa SSH para administrar y SFTP para subir estáticos cuando no hay despliegue automatizado. No uses FTP: transmite contraseñas y ficheros sin cifrar. Un SSH expuesto a internet recibe intentos de acceso desde el primer día, y por eso la parte 2 pone por delante la clave y la VPN.

#### 2.7.2 Correo: SMTP e IMAP

SMTP envía correo entre servidores (25) o desde un cliente al servidor (587, con autenticación). IMAP lee el buzón que guarda el servidor (143 con STARTTLS o 993 con TLS implícito). En el DNS, el MX dice quién recibe el correo del dominio, y los TXT (marco de políticas del remitente o SPF, correo identificado con claves de dominio o DKIM, autenticación de mensajes basada en el dominio o DMARC) dicen quién puede enviarlo en su nombre. STARTTLS empieza en claro y negocia el cifrado, mientras que el TLS implícito empieza cifrado (465 y 993).

**Decisión.** Usa 587 con STARTTLS para enviar y 993 para leer, salvo que tu proveedor exija otra cosa. Sin SPF y DMARC, los correos a clientes se marcan como sospechosos o no llegan, y nadie recibe un aviso que lo explique. Un SMTP con relay abierto lo usarán otros para enviar spam desde tu dominio.

#### 2.7.3 DNS propio y directorio LDAP

Un DNS propio sirve para nombres internos (`base.intra.mi-empresa.example`) que no deben resolverse desde internet. Separa los dos papeles: el autoritativo responde por tus zonas y el recursivo atiende a tus equipos. Mezclarlos y dejarlos abiertos a cualquiera es una fuente de amplificación de ataques. LDAP guarda usuarios y grupos en un árbol, y cada entrada tiene un nombre distinguido (DN) que describe su posición.

```text
uid=ana,ou=personas,dc=mi-empresa,dc=example
   |       |              +-- dominio raiz
   |       +-- unidad organizativa
   +-- identificador de la entrada
```

```bash
# Busca la entrada de ana en el directorio local, sin autenticación (-x).
ldapsearch -x -H ldap://localhost -b "dc=mi-empresa,dc=example" "(uid=ana)"
```

**Decisión.** Monta un DNS propio solo si tienes nombres internos que no quieres publicar; si no, el DNS del operador basta. Usa LDAP con TLS (636) o StartTLS en la red interna, nunca el 389 con contraseñas en claro. Si el directorio está mal replicado, una persona entra con la contraseña antigua en un servicio y con la nueva en otro: un fallo que solo algunos usuarios ven.

### 2.8 Linux: usuarios, procesos, servicios y registros

#### 2.8.1 Usuarios, grupos y permisos

Cada fichero tiene un propietario, un grupo y tres bloques de permisos (propietario, grupo y otros) con lectura (4), escritura (2) y ejecución (1). En un directorio, ejecución significa «puedo entrar», y esa diferencia causa la mayoría de los errores de permisos.

| Octal | Simbólico | Uso habitual                                    |
| ----- | --------- | ----------------------------------------------- |
| 755   | rwxr-xr-x | Directorio que todos recorren; solo el dueño escribe |
| 644   | rw-r--r-- | Fichero público de solo lectura, como el HTML (lenguaje de marcado de hipertexto) de una web |
| 640   | rw-r-----  | Fichero que leen el dueño y el grupo             |
| 600   | rw-------  | Fichero privado, como una clave                  |
| 700   | rwx------  | Directorio privado de un usuario                 |

Un proceso lee y escribe con el usuario con el que corre, no con el de quien lo lanzó. Por eso un servicio puede fallar aunque tú sí tengas acceso al fichero.

**Decisión.** Usa 644 para lo que sirve un servidor web, 755 para los directorios que deben recorrerse y 600 o 640 para cualquier secreto. Un 777 «para que funcione» deja modificar el sitio a cualquier usuario del equipo. Un 700 en un directorio que nginx debe servir produce «Permission denied» aunque el fichero sea 644.

#### 2.8.2 Procesos y señales

Cada proceso tiene un PID. Las señales que más usarás son SIGTERM (15), que pide terminar ordenadamente; SIGKILL (9), que termina sin limpiar nada, y SIGHUP (1), que en nginx significa «recarga la configuración». Por eso `systemctl reload nginx` no corta las conexiones activas.

```bash
ps -o pid,user,stat,etime,cmd -C nginx   # procesos de nginx con su estado
kill -TERM 2210                          # pide al proceso 2210 que termine
kill -HUP 1500                           # recarga la configuración (ejemplo con nginx)
```

**Decisión.** Usa SIGTERM antes que SIGKILL: el proceso puede cerrar conexiones y escribir sus ficheros. SIGKILL sobre una base de datos en escritura puede dejar datos a medias. Reiniciar un servidor web en lugar de recargarlo corta a todos los usuarios para cambiar una línea.

#### 2.8.3 Servicios con systemd

Cada servicio es una unidad con un fichero de texto. `[Unit]` describe dependencias y orden, `[Service]` cómo arrancar y reiniciar, y `[Install]` cuándo se activa al iniciar el sistema.

```ini
# /etc/systemd/system/miapp.service
# Sustituye alumno por tu usuario (el que devuelve whoami).
[Unit]
Description=Aplicacion de practica
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
# Usuario con el que corre (ver parte 2).
User=alumno
WorkingDirectory=/home/alumno/miapp
ExecStart=/usr/bin/node /home/alumno/miapp/servidor.mjs
# Variable que lee la aplicación.
Environment=PORT=3000
# Reinicia si sale con error, tras esperar 3 segundos.
Restart=on-failure
RestartSec=3

[Install]
# Se activa al arrancar el sistema.
WantedBy=multi-user.target
```

Los comentarios van siempre en su propia línea: systemd no admite un `#` detrás de un valor y lo lee como parte de él. Con `WantedBy=multi-user.target   # texto`, `enable` falla con «Invalid unit name #», y con `User=alumno   # texto` el servicio no arranca.

Las rutas de `ExecStart` deben ser absolutas. Con `node` a secas, el servicio falla al arrancar, aunque en tu terminal funcione, porque el `PATH` de systemd no es el tuyo. `which node` da la ruta exacta.

**Decisión.** Usa `Restart=on-failure` para servicios que deben seguir vivos. No lo pongas en un servicio que falla por configuración: cada reinicio llena el registro y oculta el error real. Un `enable` sin `start` deja el servicio arrancado solo tras el siguiente reinicio, y el síntoma es que funciona al reiniciar la máquina y no antes.

#### 2.8.4 Registros con journalctl

Los servicios de systemd escriben en el diario (journal), que se consulta con `journalctl`.

```bash
journalctl -u miapp -n 20 --no-pager     # las últimas 20 líneas de miapp
journalctl -u nginx --since "10 min ago" # nginx en los últimos 10 minutos
journalctl -p err -b                     # solo errores desde el último arranque
```

**Decisión.** Usa `-u` para un servicio y `-p err` para ver qué falló en el arranque. Mirar solo el fichero de registro de la aplicación te deja ciego a los errores que se producen antes de que la aplicación escriba nada. Si el diario crece sin control, el disco se llena y el servicio muere sin decir por qué.

#### 2.8.5 Paquetes y tareas programadas

`apt` instala paquetes de los repositorios oficiales de Ubuntu. Las actualizaciones de seguridad y su orden se tratan en la parte 2.

```bash
sudo apt update                       # refresca la lista de paquetes
sudo apt install -y nginx             # instala nginx
apt list --installed | grep nginx     # qué versión quedó instalada
crontab -e                            # tareas de tu usuario
# Formato: minuto hora día mes díaSemana comando
# 15 3 * * * /home/alumno/scripts/limpia-logs.sh   (cada día a las 03:15)
```

**Decisión.** Usa `apt` con los repositorios oficiales para el software del sistema, y un contenedor para software que necesitas fijar en una versión concreta. Un script descargado de internet no se actualiza ni sabes qué instaló. Usa cron para tareas simples y temporizadores de systemd cuando necesitas registros, dependencias o reintentos. El coste de equivocarse es una tarea que deja de correr sin que nadie lo vea.

### 2.9 Servidores web: nginx y Apache

#### 2.9.1 nginx: bloques y sitios

nginx anida bloques: `http` contiene `server`, y `server` contiene `location`. Un `server` responde a los nombres de `server_name` en los puertos de `listen`. En Ubuntu, los sitios viven en `sites-available/` y se activan con un enlace en `sites-enabled/`.

```nginx
# /etc/nginx/sites-available/mi-sitio
# Sitio estático: sirve /var/www/mi-sitio por el puerto 80.
server {
    listen 80;                        # IPv4
    listen [::]:80;                   # IPv6: sin esta línea, los clientes IPv6 no llegan
    server_name mi-sitio.example;     # nombres que responde este bloque

    root /var/www/mi-sitio;           # carpeta de la que salen los ficheros
    index index.html;                 # fichero por defecto de un directorio

    location / {
        # Busca el fichero; si no existe como fichero ni como carpeta, 404.
        try_files $uri $uri/ =404;
    }
}
```

nginx elige el `server` por la cabecera `Host`. Si ninguno coincide, responde el primero que escucha en ese puerto, y por eso una petición a la IP directa puede mostrar el sitio equivocado.

**Decisión.** Usa un `server` por dominio con `server_name` explícito y un `server` por defecto que devuelva 404 para nombres desconocidos. Sin `server_name`, el primer bloque responde a cualquier nombre y el otro sitio queda inaccesible sin error. Sin `listen [::]:80`, los clientes con IPv6 no llegan.

#### 2.9.2 location y proxy inverso

Un `location` decide qué hacer con una ruta: servir un fichero o reenviarla con `proxy_pass`. Con un proxy inverso, la aplicación escucha solo en `127.0.0.1` y nginx se encarga del cifrado, los límites, los estáticos y los registros.

```nginx
# /etc/nginx/sites-available/app
upstream app_node {
    server 127.0.0.1:3000;            # la aplicación solo escucha en la propia máquina
}

server {
    listen 80;
    listen [::]:80;
    server_name app.mi-sitio.example;

    location / {
        proxy_pass http://app_node;               # reenvía la petición
        proxy_http_version 1.1;                   # conexiones persistentes hacia la app
        proxy_set_header Host $host;              # conserva el nombre pedido
        proxy_set_header X-Real-IP $remote_addr;  # IP del cliente original
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;  # http o https, el original
    }
}
```

La barra final de `proxy_pass` cambia el resultado. Con barra, nginx sustituye la parte de la ruta que casó con el `location`. Sin barra, la ruta completa llega tal cual.

```nginx
location /api/ { proxy_pass http://app_node/; }   # /api/x llega a la app como /x
location /api/ { proxy_pass http://app_node; }    # /api/x llega a la app como /api/x
```

**Decisión.** Usa `proxy_pass` a `127.0.0.1` para cualquier aplicación que no deba tener puerto público. Si pones la barra final cuando la app espera `/api/...`, todas las rutas llegan sin prefijo y la app responde 404 aunque nginx esté bien. Si la aplicación escucha en `0.0.0.0` y su puerto también está expuesto, alguien puede saltarse todo lo que configuraste en nginx.

#### 2.9.3 Estáticos, MIME, compresión, caché y límites

nginx asigna el `Content-Type` de cada fichero según `mime.types`. Si falta esa inclusión, usa `application/octet-stream` y el navegador no aplica un CSS (hojas de estilo en cascada) con tipo binario.

```nginx
# Dentro del bloque http de /etc/nginx/nginx.conf
http {
    include       mime.types;                   # asigna Content-Type por extensión
    default_type application/octet-stream;

    gzip on;                                    # comprime respuestas de texto
    gzip_types text/css application/javascript application/json image/svg+xml;
    gzip_min_length 1024;                       # no comprime lo que ocupa menos de 1 KB

    client_max_body_size 10m;                   # tamaño máximo de una petición (por defecto 1m)

    server {
        location ~* \.(css|js|svg|woff2)$ {
            expires 30d;                        # Cache-Control: max-age de 30 días
        }
    }
}
```

`expires` fija la cabecera `Cache-Control` del recurso. Un año de caché solo es seguro para ficheros con nombre versionado (`estilo.3f2a.css`). Un fichero que cambia con el mismo nombre seguirá viéndose viejo durante todo ese tiempo.

**Decisión.** Usa `include mime.types` siempre y comprime solo texto, porque comprimir imágenes ya comprimidas gasta CPU (unidad central de procesamiento) sin ganancia. La caché larga va solo con nombres versionados; el HTML, con caché corta. Si el límite de subida es bajo, la aplicación recibe un 413 que parece un error suyo, cuando el límite es de nginx.

#### 2.9.4 Apache: el mismo trabajo con otra sintaxis

Apache usa virtual hosts en `/etc/apache2/sites-available/`, activados con `a2ensite`, y necesita los módulos `proxy` y `proxy_http` para reenviar peticiones.

```apache
# /etc/apache2/sites-available/app.conf
<VirtualHost *:80>
    ServerName app.mi-sitio.example
    ProxyPass        / http://127.0.0.1:3000/
    ProxyPassReverse / http://127.0.0.1:3000/
</VirtualHost>
```

Antes de recargar, `apache2ctl configtest` responde `Syntax OK` si la sintaxis es válida.

**Decisión.** Elige nginx cuando el proxy y los estáticos mandan y la configuración por sitio debe ser corta. Elige Apache cuando el equipo ya lo usa o el alojamiento exige `.htaccess` por carpeta. Si los dos atienden el mismo puerto sin decidir cuál, la IP pública muestra la página por defecto de uno de ellos.

### 2.10 Arquitecturas de despliegue

Cuanto más trabajo asume el proveedor, menos control tienes y más dependencia compras. Las cifras son orientativas y no están verificadas: las tarifas cambian, así que hay que comprobarlas `[comprobar]` antes de decidir.

| Arquitectura                 | Qué es                                      | Factura orientativa `[orientativo]`              | Riesgo principal                         |
| ---------------------------- | ------------------------------------------- | ------------------------------------------------ | ---------------------------------------- |
| Máquina virtual              | Un servidor completo que administras       | Entre 5 y 20 euros al mes, VM (máquina virtual) pequeña `[comprobar]` | Tú parcheas, vigilas y recuperas todo |
| Contenedor                   | Imagen de la app ejecutada en un host       | Lo que cuesta el host, más tu tiempo             | Imagen desactualizada y datos dentro del contenedor |
| Plataforma gestionada (PaaS) | El proveedor ejecuta y escala la app        | Entre 10 y 50 euros al mes en planes básicos `[comprobar]` | Dependencia del proveedor y límites del plan |
| Sin servidor                 | Funciones que se pagan por invocación       | Céntimos con poco tráfico; sube con picos `[comprobar]` | Arranques en frío y depuración difícil |
| Estático con CDN             | HTML, CSS y JS en almacenamiento y red de distribución | Muy bajo con tráfico modesto `[comprobar]` | No ejecuta código en el servidor |

La máquina virtual es la que más se parece a lo que aprendes aquí, y su coste oculto es el tiempo: cada parche y cada incidente son tuyos. El contenedor se ejecuta igual en cualquier host (la parte 2 lo desarrolla). La plataforma gestionada ahorra mantenimiento a cambio de atar la app a su forma de desplegar. Las funciones son baratas con poco tráfico y caras cuando una petición se repite en bucle. El estático con CDN es lo más barato y lo que menos piezas hay que operar, pero no sirve para nada que necesite lógica en el servidor.

**Decisión.** Elige la VM cuando necesitas control total y tienes tiempo para operarla; el contenedor cuando la misma app corre en varios entornos; la plataforma gestionada cuando el equipo es pequeño y no quiere operar servidores; las funciones cuando el tráfico es irregular y la lógica corta; y el estático cuando no hay lógica en el servidor. Una VM sin tiempo para parchearla acumula meses sin actualizaciones. Funciones para una app con muchas consultas a base de datos hacen subir la factura con cada petición.

### 2.11 Organización de recursos y entornos

Sin convención de nombres, cada máquina tiene un nombre distinto, nadie sabe cuál es producción y la misma app acaba con tres dominios. La convención de la guía es esta:

| Entorno       | Propósito                                 | Dominio de ejemplo                 | Quién despliega                |
| ------------- | ----------------------------------------- | ---------------------------------- | ------------------------------ |
| Desarrollo    | Probar cambios en local, con datos inventados | `localhost` o `dev.mi-sitio.example` | Cada persona                  |
| Preproducción | Ensayar el despliegue igual que producción | `staging.mi-sitio.example`         | El pipeline, al aprobar cambios |
| Producción    | Lo que ven los usuarios reales            | `mi-sitio.example`                 | El pipeline, con aprobación    |

Cada entorno tiene su máquina o espacio, su base de datos y sus secretos. Lo que cambia entre entornos es la configuración, no el artefacto: el mismo build pasa de preproducción a producción. Las rutas siguen una regla: la aplicación en `/srv/<app>` o en el directorio de su usuario de servicio, los estáticos en `/var/www/<sitio>`, la configuración en `/etc/nginx/sites-available/` y los registros en `journalctl` o `/var/log/nginx/`.

**Decisión.** Usa un nombre por función y entorno (`mi-sitio-prod-01`, `mi-sitio-stg-01`) y una ruta fija por tipo de cosa. Si producción y pruebas comparten máquina y base de datos, un ensayo borra datos reales. Si cambias una ruta sin actualizar nginx, el sitio devuelve 404 o 500 y nadie sabe por qué. Anota el registro de recursos (nombre, IP, dominio, entorno y responsable) en el repositorio: es la base de la documentación de la parte 2.

---

## 3. Procedimientos paso a paso

Los comandos de esta sección se ejecutaron el 28 de noviembre de 2026 (ver el estado de ejecución al principio). Las salidas son reales. Cuando los ejecutes, compara línea a línea y anota lo que no coincida.

### 3.1 Diagnosticar un nombre con dig

**Objetivo.** Averiguar qué registros devuelve el DNS para un nombre y desde qué servidor.

1. Instala la herramienta. En Ubuntu, `dig` viene en el paquete `dnsutils`.

```bash
sudo apt install -y dnsutils
```

2. Pide el registro A de un dominio público, solo la sección de respuesta.

```bash
dig +noall +answer example.com A    # registros IPv4 del dominio
```

Salida (las IP, su orden y el TTL restante cambian):

```text
example.com.		300	IN	A	104.20.23.154
example.com.		300	IN	A	172.66.147.243
```

Cada línea es un registro: nombre, TTL restante en segundos, clase, tipo y dato. Un nombre puede tener varios registros A, y el resolvedor reparte las consultas entre ellos.

3. Pide el AAAA, el equivalente IPv6. Si el dominio no tiene IPv6, la respuesta sale vacía, y eso no es un error. Pero una respuesta vacía tampoco prueba que no exista: el resolvedor de Docker Desktop devolvió el AAAA vacío para `example.com`, que sí lo tiene, y `dig @8.8.8.8 +noall +answer example.com AAAA` devolvió los dos registros. Compara siempre con un segundo resolvedor.

```bash
dig +noall +answer example.com AAAA
```

4. Pide el recorrido completo desde la raíz para ver qué servidor responde en cada paso.

```bash
dig +trace example.com A
```

Salida esperada: un bloque por nivel (raíz, dominio de primer nivel y servidor autoritativo). Si tu resolvedor no contesta la consulta de la raíz, `dig +trace` falla con `status: NXDOMAIN` para `.`, como pasó dentro de Docker Desktop. Añade un resolvedor que sí la conteste: `dig +trace @8.8.8.8 example.com A` mostró las raíces, los servidores de `com` y la respuesta final.

5. Pregunta a un resolvedor público concreto y compara con el tuyo. Si coinciden, la diferencia no es de caché.

```bash
dig @8.8.8.8 example.com A +short    # +short: solo los datos
```

6. Pregunta por un nombre reservado para documentación y lee el código de estado.

```bash
dig +noall +comments mi-sitio.example A
```

Salida en la cabecera: `status: NXDOMAIN` (comprobado). El dominio `.example` está reservado y no se delega, así que «no existe» es la respuesta correcta. Si devuelve otra cosa, tu resolvedor redirige nombres inexistentes, algo que conviene saber antes de depurar.

**Comprobación.** Los pasos 2 y 4 devuelven el mismo dato y el paso 6 devuelve `NXDOMAIN`.

### 3.2 Leer una respuesta HTTP con curl

**Objetivo.** Ver cabeceras, código y tiempos sin abrir un navegador. Este procedimiento usa el sitio de la sección 3.6, así que se hace después de ese.

1. Pide la respuesta completa. Lleva la cabecera `Host` del sitio: sin ella, nginx responde con el primer bloque que escucha en el puerto 80, que tras el procedimiento 3.7 es `app`, y verías la respuesta de Node.

```bash
curl -i -H 'Host: mi-sitio.example' http://127.0.0.1/
```

Salida (la fecha, el `ETag` y `Last-Modified` cambian):

```text
HTTP/1.1 200 OK
Server: nginx/1.28.3 (Ubuntu)
Date: Sat, 28 Nov 2026 11:24:51 GMT
Content-Type: text/html
Content-Length: 99
Last-Modified: Sat, 28 Nov 2026 11:24:51 GMT
Connection: keep-alive
ETag: "6b0aba03-63"
Accept-Ranges: bytes

<!doctype html><html lang="es"><meta charset="utf-8"><title>Prueba</title><h1>Mi sitio</h1></html>
```

Si una página HTML llega con `Content-Type: text/plain`, el navegador mostrará el código fuente en vez de la página.

2. Pide solo las cabeceras con HEAD.

```bash
curl -I -H 'Host: mi-sitio.example' http://127.0.0.1/
```

3. Mide cada fase: resolución, conexión, primer byte y total.

```bash
curl -sS -o /dev/null -w 'DNS %{time_namelookup} s, conexion %{time_connect} s, primer byte %{time_starttransfer} s, total %{time_total} s\n' -H 'Host: mi-sitio.example' http://127.0.0.1/
```

Salida (la forma es esta; los valores dependen de tu máquina):

```text
DNS 0.000013 s, conexion 0.000121 s, primer byte 0.000309 s, total 0.000343 s
```

Si `primer byte` es mucho mayor que `conexion`, el tiempo se pierde en la aplicación. Si `conexion` es alto, la red o el cortafuegos están retrasando el establecimiento.

4. Pide una ruta inexistente.

```bash
curl -i -H 'Host: mi-sitio.example' http://127.0.0.1/no-existe
```

Salida:

```text
HTTP/1.1 404 Not Found
Server: nginx/1.28.3 (Ubuntu)
Date: Sat, 28 Nov 2026 11:24:51 GMT
Content-Type: text/html
Content-Length: 162
Connection: keep-alive

<html>
<head><title>404 Not Found</title></head>
<body>
<center><h1>404 Not Found</h1></center>
<hr><center>nginx/1.28.3 (Ubuntu)</center>
</body>
</html>
```

**Comprobación.** El paso 1 devuelve 200 y el paso 4 devuelve 404. Si ambos devuelven lo mismo, el `try_files` de la sección 2.9.1 no está actuando.

**Nota.** HTTP/2 y HTTP/3 se prueban con TLS, porque los navegadores solo los usan así. Ese procedimiento está en la parte 2.

### 3.3 Qué escucha tu máquina y quién llega desde fuera

**Objetivo.** Distinguir un servicio que no escucha de un puerto filtrado. Para el usuario parecen el mismo fallo, pero se diagnostican distinto.

1. Lista los puertos en escucha con su proceso.

```bash
sudo ss -tlnp
```

Salida (los PID cambian; en el contenedor no hay `sshd`, así que no sale el puerto 22, y la columna `Process` va recortada):

```text
State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process
LISTEN 0      511        127.0.0.1:3000      0.0.0.0:*    users:(("node-MainThread",pid=476,fd=21))
LISTEN 0      511          0.0.0.0:80        0.0.0.0:*    users:(("nginx",pid=603,fd=5),("nginx",pid=602,fd=5),...)
LISTEN 0      511             [::]:80           [::]:*    users:(("nginx",pid=603,fd=6),("nginx",pid=602,fd=6),...)
```

El proceso de Node aparece como `node-MainThread` porque Node 26 nombra su hilo principal. En `:80` salen todos los procesos de nginx (el principal y los trabajadores), porque comparten el socket.

`0.0.0.0:80` escucha en todas las IPv4 y `[::]:80` en todas las IPv6. `127.0.0.1:3000` solo acepta conexiones desde la propia máquina, que es lo que queremos para la aplicación detrás del proxy.

2. Comprueba que el puerto responde desde la propia máquina.

```bash
nc -vz 127.0.0.1 80
nc -vz 127.0.0.1 5432
```

Salida del primero (netcat OpenBSD, que trae Ubuntu):

```text
Connection to 127.0.0.1 80 port [tcp/*] succeeded!
```

Salida del segundo, si PostgreSQL no está instalado:

```text
nc: connect to 127.0.0.1 port 5432 (tcp) failed: Connection refused
```

«Connection refused» significa que el equipo respondió y no hay nadie escuchando. Un tiempo agotado significa que el paquete no volvió, y casi siempre es un cortafuegos que descarta.

3. Repite la prueba desde otro equipo de la red, con la IP del servidor.

```bash
nc -vz 192.0.2.10 80    # desde otro equipo
```

Si da «timed out», el problema está en la red y no en la aplicación.

**Comprobación.** El paso 1 muestra `:80` y `:3000` con el proceso correcto, y el paso 2 responde con éxito en `80`.

### 3.4 Usuarios, permisos y procesos en Linux

**Objetivo.** Comprobar quién eres, crear un fichero con permisos concretos, cambiarlos y ver qué proceso lo lee.

1. Comprueba tu usuario y tus grupos.

```bash
whoami
id
```

Salida (tu usuario, su número y sus grupos serán otros; el contenedor está en inglés y el usuario no está en `sudo`, por eso `groups=` y no `grupos=`):

```text
alumno
uid=1001(alumno) gid=1001(alumno) groups=1001(alumno)
```

2. Crea una carpeta de trabajo con un fichero de prueba.

```bash
mkdir -p ~/practica/web
echo "<h1>Hola</h1>" > ~/practica/web/index.html
ls -l ~/practica/web/index.html
```

Salida:

```text
-rw-r--r-- 1 alumno alumno 14 Nov 28 11:23 /home/alumno/practica/web/index.html
```

Las diez primeras letras son el tipo y los permisos de propietario, grupo y otros. Tu `umask` puede dar `rw-rw-r--` en lugar de `rw-r--r--`; la diferencia es de configuración (un usuario creado con el instalador de Ubuntu suele tener grupo propio y permiso de escritura para el grupo).

3. Limita el acceso al grupo, usando la forma octal, y comprueba el resultado en número.

```bash
chmod 640 ~/practica/web/index.html
stat -c '%a %U:%G %n' ~/practica/web/index.html
```

Salida:

```text
640 alumno:alumno /home/alumno/practica/web/index.html
```

4. Comprueba que un usuario sin privilegios no puede leer el fichero.

```bash
sudo -u nobody cat ~/practica/web/index.html
```

Salida (la carpeta personal de este usuario no deja entrar a `nobody`):

```text
cat: /home/alumno/practica/web/index.html: Permission denied
```

Es el mismo error que nginx escribe en su registro cuando no puede leer un fichero (sección 5, E4).

5. Mira el proceso de tu shell: PID, usuario, estado y tiempo en marcha.

```bash
ps -o pid,user,stat,etime,cmd -p $$
```

Salida (en el contenedor `$$` es el de un script, así que el comando es `bash /opt/p1.sh`; en tu terminal será `-bash`):

```text
    PID USER     STAT     ELAPSED CMD
    173 alumno   Ss         00:00 bash /opt/p1.sh
```

`S` es dormido esperando algo, `R` es ejecutándose y `Z` es un zombi que su padre no ha recogido.

**Comprobación.** El paso 3 muestra `640` y el paso 4 falla con «Permission denied». Si el paso 4 lee el contenido, anótalo como diferencia de tu sistema.

### 3.5 Un servicio con systemd

**Objetivo.** Poner la aplicación de prueba como servicio que arranca con la máquina, se reinicia si falla y deja registro en el diario.

1. Crea la aplicación de prueba. Usa solo `node:http`, sin dependencias.

```bash
mkdir -p ~/miapp
cat > ~/miapp/servidor.mjs <<'EOF'
// servidor.mjs: servidor mínimo sin dependencias, para probar el servicio.
import http from 'node:http';

// El servicio define PORT en su unidad; si no existe, usa 3000.
const puerto = Number(process.env.PORT ?? 3000);

const servidor = http.createServer((peticion, respuesta) => {
  respuesta.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  respuesta.end('Hola desde Node\n');
});

// Escucha solo en 127.0.0.1: nadie desde fuera puede llegar directo.
servidor.listen(puerto, '127.0.0.1', () => {
  console.log(`Escuchando en ${puerto}`);
});
EOF
node --version
which node
```

Salida (la versión puede variar; el requisito es Node 26 LTS, según el [entorno de referencia](../../00_Indice/Entorno_de_referencia.md)):

```text
v26.13.1
/usr/bin/node
```

Anota la ruta de `which node`: va en `ExecStart`.

2. Crea el fichero de unidad con el contenido de la sección 2.8.3.

```bash
sudo nano /etc/systemd/system/miapp.service
```

3. Recarga systemd, activa el servicio para el arranque y arráncalo.

```bash
sudo systemctl daemon-reload              # systemd relee los ficheros de unidad
sudo systemctl enable --now miapp         # arranque automático y arranque inmediato
```

Salida: una línea `Created symlink` que confirma la activación, o ninguna. Si sale `Invalid unit name #`, hay un comentario detrás de un valor en el fichero de unidad (ver 2.8.3).

4. Comprueba el estado.

```bash
systemctl status miapp --no-pager
```

Salida (fechas, PID e identificadores cambian; se recortan las líneas de memoria y CPU):

```text
● miapp.service - Aplicacion de practica
     Loaded: loaded (/etc/systemd/system/miapp.service; enabled; preset: enabled)
     Active: active (running) since Sat 2026-11-28 11:24:13 UTC; 2s ago
 Invocation: 57935ccf6ea343ffbfedbbf2aa038694
   Main PID: 458 (node-MainThread)
     CGroup: /system.slice/miapp.service
             └─458 /usr/bin/node /home/alumno/miapp/servidor.mjs

Nov 28 11:24:13 97399f618b1b node[458]: Escuchando en 3000
```

`enabled` dice que arrancará con la máquina y `active (running)` que corre ahora. Son independientes: un servicio puede estar activo y no habilitado, y al revés.

5. Comprueba la respuesta.

```bash
curl -i http://127.0.0.1:3000/
```

Salida (sin `Content-Length`: `writeHead` envía las cabeceras antes de conocer el tamaño y Node usa `Transfer-Encoding: chunked`):

```text
HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8
Date: Sat, 28 Nov 2026 11:24:15 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

Hola desde Node
```

6. Provoca un fallo controlado. Mata el proceso con SIGKILL y observa si systemd lo levanta.

```bash
sudo kill -9 2210           # sustituye 2210 por el PID del paso 4
sleep 5
systemctl status miapp --no-pager | head -n 4
```

Salida: `Active: active (running)` con una hora de arranque nueva y otro PID (de 458 a 476 en la prueba). `Restart=on-failure` reinicia tras una salida con error, y un SIGKILL cuenta como tal.

**Comprobación.** El paso 4 muestra `enabled` y `active (running)`, el paso 5 devuelve 200 con el texto esperado y el paso 6 muestra un PID nuevo.

### 3.6 Servir un sitio estático con nginx

**Objetivo.** Instalar nginx, servir `/var/www/mi-sitio` y comprobarlo sin tocar otros sitios.

1. Instala nginx y comprueba la versión.

```bash
sudo apt update
sudo apt install -y nginx
nginx -v
```

Salida en Ubuntu 26.04:

```text
nginx version: nginx/1.28.3 (Ubuntu)
```

El entorno de referencia usa la rama estable 1.30 y el paquete de Ubuntu 26.04 es la 1.28.3. La diferencia de versión se declara en tu entrega, no se corrige en silencio: para estas prácticas da igual, y para tener la 1.30 hay que añadir el repositorio de nginx.org.

2. Crea la carpeta del sitio y su página.

```bash
sudo mkdir -p /var/www/mi-sitio
echo '<!doctype html><html lang="es"><meta charset="utf-8"><title>Prueba</title><h1>Mi sitio</h1></html>' | sudo tee /var/www/mi-sitio/index.html > /dev/null
ls -l /var/www/mi-sitio
```

Salida:

```text
-rw-r--r-- 1 root root 99 Nov 28 11:24 index.html
```

El fichero es de `root` con `644`: nginx puede leerlo pero no modificarlo.

3. Escribe el sitio en `sites-available` (contenido de la sección 2.9.1), actívalo con un enlace y desactiva el sitio por defecto. Desactivarlo es borrar un enlace, no el fichero.

```bash
sudo nano /etc/nginx/sites-available/mi-sitio
sudo ln -s /etc/nginx/sites-available/mi-sitio /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default        # quita el enlace; el original queda en sites-available
```

4. Comprueba la sintaxis antes de recargar. Un error de sintaxis con recarga deja la configuración previa, pero un reinicio sin comprobar puede tumbar el sitio.

```bash
sudo nginx -t
```

Salida:

```text
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
```

5. Recarga la configuración. No corta las conexiones activas.

```bash
sudo systemctl reload nginx
```

`reload` vuelve antes de que los procesos nuevos atiendan. Si el `curl` del paso siguiente, lanzado en el mismo segundo, devuelve la página «Welcome to nginx!», es la configuración anterior: espera un segundo y repite.

6. Pide el sitio con el nombre de dominio en la cabecera `Host`.

```bash
curl -i -H 'Host: mi-sitio.example' http://127.0.0.1/
```

Salida:

```text
HTTP/1.1 200 OK
Server: nginx/1.28.3 (Ubuntu)
Content-Type: text/html
Content-Length: 99
...

<!doctype html><html lang="es"><meta charset="utf-8"><title>Prueba</title><h1>Mi sitio</h1></html>
```

**Comprobación.** El paso 4 dice «test is successful» y el paso 6 devuelve el HTML que escribiste. Si devuelve la página por defecto de nginx, el enlace de `sites-enabled` no existe o el sitio por defecto sigue activo.

### 3.7 Proxy inverso hacia la aplicación Node

**Objetivo.** Dejar la aplicación escuchando solo en la máquina y que nginx reciba en el puerto 80 y reenvíe.

1. Comprueba que la aplicación del procedimiento 3.5 escucha en 127.0.0.1.

```bash
systemctl is-active miapp
sudo ss -tlnp | grep 3000
```

Salida:

```text
active
LISTEN 0      511        127.0.0.1:3000      0.0.0.0:*    users:(("node-MainThread",pid=476,fd=21))
```

2. Escribe el sitio de proxy (sección 2.9.2) y actívalo.

```bash
sudo nano /etc/nginx/sites-available/app
sudo ln -s /etc/nginx/sites-available/app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

Salida de `nginx -t`: las dos líneas de «syntax is ok» y «test is successful», como en el procedimiento 3.6.

3. Pide la aplicación a través de nginx.

```bash
curl -i -H 'Host: app.mi-sitio.example' http://127.0.0.1/
```

Salida (el `reload` tiene el mismo retraso que en 3.6):

```text
HTTP/1.1 200 OK
Server: nginx/1.28.3 (Ubuntu)
Content-Type: text/plain; charset=utf-8
Transfer-Encoding: chunked
Connection: keep-alive

Hola desde Node
```

Con los dos sitios activos, una petición sin `Host` válido (por ejemplo, `curl http://127.0.0.1/`) la atiende `app`: nginx elige el primer bloque que escucha en el puerto, y `app` va antes que `mi-sitio` en orden alfabético. Por eso el procedimiento 3.2 lleva la cabecera `Host`. Un `default_server` explícito evita la sorpresa.

4. Desde otro equipo de la red, comprueba que el puerto 3000 no está expuesto.

```bash
nc -vz 192.0.2.10 3000    # desde otro equipo: debe fallar
```

Salida esperada (no se ejecutó: requiere otro equipo): «Connection refused» o un tiempo agotado. Si conecta con éxito, la aplicación escucha en todas las interfaces y hay que corregir su `listen` o el `Environment`.

**Comprobación.** El paso 3 devuelve 200 con el texto de Node a través de nginx, y el paso 4 falla desde fuera. Si el paso 3 da 502, consulta E2 en la sección 5.

---

## 4. Decisiones técnicas

Cada decisión sigue el mismo formato: problema, opciones, criterio y coste de equivocarse. No tienen una única respuesta correcta; lo que importa es saber qué cambia al elegir.

### 4.1 Dónde ejecutar la aplicación: VM, contenedor o plataforma gestionada

**Problema.** Un equipo de tres personas tiene una app Node con PostgreSQL y necesita publicarla con HTTPS y copias. Nadie se dedica a operar servidores.

**Opciones.** Una VM con nginx, systemd y PostgreSQL instalados a mano, que es lo que aprendes en esta parte. Un contenedor por componente con Docker Compose en un host, que desarrolla la parte 2. Una plataforma gestionada que ejecuta la app y la base por ti.

**Criterio.** Pregunta primero quién parchea el sistema, quién restaura la base cuando falle y cuánto tráfico hay. Si nadie tiene esa responsabilidad, gana la plataforma gestionada aunque cueste más. Si el equipo quiere controlar cada capa, gana la VM. El contenedor es el término medio cuando el mismo artefacto corre en varios entornos.

**Coste de equivocarse.** Una VM sin tiempo para operarla queda meses sin actualizar, y nadie lo nota hasta que alguien de fuera lo encuentra. Una plataforma gestionada de la que luego quieres salir obliga a reescribir el despliegue, los secretos y a veces el acceso a la base: la decisión se puede revertir, pero la migración tarda días o semanas.

**Decisión.** Elige lo que tu equipo puede operar con el tiempo que tiene, y deja escrito por qué. Si la respuesta a «quién parchea» es «nadie», no elijas VM.

### 4.2 Exponer Node directamente o detrás de nginx

**Problema.** Express puede escuchar en el 80 o el 443 por sí mismo. Hay que decidir si se publica directamente o detrás de nginx.

**Opciones.** Publicar Node directamente en el 80 o el 443. O nginx delante, con la app en `127.0.0.1:3000`, que gestiona puertos, certificados, estáticos, límites y registros.

**Criterio.** Un proceso Node que además cifra, sirve estáticos, redirige y limita tamaños tiene responsabilidades que no le corresponden. nginx las resuelve con menos código propio. El argumento en contra es un servicio más que configurar y actualizar. En una app sola sin estáticos la diferencia es pequeña; en cuanto hay varios sitios o rutas con procesos distintos, nginx se justifica.

**Coste de equivocarse.** Sin nginx, una petición de varios gigabytes consume memoria del proceso si no pusiste límites en la app. Con nginx y sin `trust proxy`, la app cree que todas las peticiones vienen de `127.0.0.1`, y los registros de IP y los límites por cliente dejan de servir. Ese segundo fallo es silencioso.

**Decisión.** Usa nginx como proxy inverso en cualquier despliegue con más de una aplicación, certificado o estático. Si lo usas, configura la app para confiar en un solo salto: `app.set('trust proxy', 1)` en Express.

### 4.3 Dónde colocar la base de datos: DMZ o red interna

**Problema.** La app se publica en internet y necesita PostgreSQL. Hay que decidir en qué zona vive la base y qué conexión se permite.

**Opciones.** La base en la DMZ, junto al servidor web, para que la conexión sea corta. La base en la red interna, tras un segundo cortafuegos, con solo el 5432 abierto desde la app. Un servicio gestionado en otra red, con conexión cifrada.

**Criterio.** La base contiene el dato que más importa, y lo que protege la DMZ es el servidor web. Por eso la base no va en la DMZ. Entre las otras dos, la red interna da control total y el servicio gestionado da menos trabajo a cambio de que el dato salga de tu red. La elección depende también de la normativa que te afecte.

**Coste de equivocarse.** Una base en la DMZ convierte un fallo del servidor web en acceso a todos los datos, con su notificación de incidente y la pérdida de confianza. Una base en la red interna con reglas demasiado abiertas (por ejemplo, todo permitido desde la zona de la app) tiene el mismo problema en menor escala. La configuración correcta cuesta un segundo cortafuegos y una regla.

**Decisión.** La base nunca va en la DMZ ni se expone a internet. Si eliges un servicio gestionado, revisa dónde se guardan los datos antes de contratar, porque la normativa de protección de datos afecta a esa elección (la parte 2 trata la normativa al publicar).

### 4.4 Cuánto dura la caché DNS: TTL alto o bajo

**Problema.** Un registro A cambiará de IP la próxima semana, en una migración. Hay que decidir con qué TTL se publica.

**Opciones.** TTL alto, de 86400 segundos o más, para reducir consultas al autoritativo. TTL bajo, de 300 segundos o menos, para que el cambio llegue en minutos. Bajar el TTL con antelación y luego cambiar la IP, que combina las dos cosas.

**Criterio.** Un registro que casi nunca cambia no gana nada con TTL bajo. Uno que va a moverse necesita TTL bajo durante la ventana de cambio, y ese TTL solo afecta a las cachés que se refrescan después de bajarlo. Por eso el cambio se hace en dos tiempos: primero el TTL, esperando el TTL antiguo, y después la IP.

**Coste de equivocarse.** Con TTL alto y cambio sin preparación, parte de los usuarios llega durante horas al servidor viejo, que quizá ya no existe. Con TTL muy bajo sin motivo, el autoritativo recibe consultas de más. Ninguno de los dos produce un error visible en el servidor nuevo: solo algunos usuarios ven el sitio.

**Decisión.** TTL alto para registros estables, bajo solo en la ventana de cambio y siempre con antelación. Si ya cambiaste la IP sin bajar el TTL, mantén el servidor viejo activo durante el TTL antiguo: no hay arreglo instantáneo.

---

## 5. Errores frecuentes y diagnóstico

Cada error tiene síntoma, causa, comprobación y arreglo. Los mensajes están en el formato que produce cada herramienta; los valores concretos cambian en tu máquina.

### E1. El dominio sigue apuntando a la IP vieja

**Síntoma.** Cambiaste el registro A y algunos usuarios llegan al servidor anterior.

**Causa.** La caché de los resolvedores conserva la respuesta hasta que caduca el TTL antiguo. Con TTL alto, la espera son horas.

**Comprobación.** Compara el autoritativo con un resolvedor público.

```bash
dig +short mi-sitio.example A @ns1.mi-sitio.example   # autoritativo: debe dar la IP nueva
dig +short mi-sitio.example A @8.8.8.8                # público: puede dar la vieja
```

**Arreglo.** Si el autoritativo ya da la IP nueva, es caché: espera el TTL manteniendo el servidor viejo. Si el autoritativo da la vieja, el error está en tu zona: sube el número de serie (sección 2.2) y comprueba que los secundarios lo recogieron.

### E2. 502 Bad Gateway en nginx

**Síntoma.** El proxy responde 502 con la página de error de nginx en vez de la aplicación.

**Causa.** nginx no puede conectar con el `upstream`: la app no corre o escucha en otro puerto. El registro lo dice así:

```text
2026/11/28 10:40:02 [error] 3110#3110: *7 connect() failed (111: Connection refused)
while connecting to upstream, client: 192.0.2.50, server: app.mi-sitio.example,
request: "GET / HTTP/1.1", upstream: "http://127.0.0.1:3000/", host: "app.mi-sitio.example"
```

**Comprobación.**

```bash
sudo tail -n 20 /var/log/nginx/error.log
sudo ss -tlnp | grep 3000          # ¿escucha algo en 3000?
systemctl status miapp --no-pager  # ¿está activo el servicio?
```

Si nada escucha en 3000 y el servicio está en `failed`, el problema es la aplicación. Si el servicio está activo en otro puerto, el `upstream` apunta mal.

**Arreglo.** Arranca la app (`sudo systemctl start miapp`) o corrige el puerto del `upstream` y recarga nginx. Si la app no arranca, mira `journalctl -u miapp` (sección 2.8.4).

### E3. 404 en un fichero que existe

**Síntoma.** Pides `/practicas/index.html` y recibes 404, aunque el fichero está en disco.

**Causa.** Tres causas habituales: el `root` no es la carpeta que crees, el `location` añade una parte de ruta que no esperabas, o el nombre no coincide exactamente (distingue mayúsculas). El registro muestra la ruta que nginx buscó:

```text
2026/11/28 10:45:11 [error] 3110#3110: *9 open() "/var/www/mi-sitio/practicas/index.html"
failed (2: No such file or directory), client: 192.0.2.50, server: mi-sitio.example
```

**Comprobación.**

```bash
sudo tail -n 5 /var/log/nginx/error.log
ls -l /var/www/mi-sitio/practicas/   # ¿existe el fichero con ese nombre exacto?
```

**Arreglo.** Si la ruta del registro es la que quieres y el fichero falta, créalo. Si la ruta tiene un segmento que no esperabas, revisa `root` frente a `alias`: con `root`, nginx añade la ruta de la petición a la carpeta; con `alias`, la sustituye. Confundirlos produce exactamente este 404.

### E4. 403 y «Permission denied» aunque el fichero es 644

**Síntoma.** El sitio devuelve 403. El fichero es `644` y su propietario eres tú.

**Causa.** El proceso de nginx necesita permiso para entrar en cada directorio del camino. Si tu carpeta personal es `700`, nginx no la atraviesa, aunque el fichero esté bien.

```text
2026/11/28 10:50:37 [error] 3110#3110: *12 open() "/home/alumno/web/index.html"
failed (13: Permission denied), client: 192.0.2.50, server: mi-sitio.example
```

**Comprobación.** `namei -l` muestra los permisos de cada componente del camino.

```bash
namei -l /home/alumno/web/index.html
```

Salida esperada (el bloque con `drwx------` es el culpable):

```text
f: /home/alumno/web/index.html
dr-xr-xr-x root root /
drwxr-xr-x root root home
drwx------ alumno alumno alumno
drwxr-xr-x alumno alumno web
-rw-r--r-- alumno alumno index.html
```

**Arreglo.** Lo limpio es mover el sitio a `/var/www/<sitio>`, que existe para servirse. Dar entrada a la carpeta personal (`chmod o+x /home/alumno`) funciona, pero expone tu carpeta personal a todos los usuarios del sistema en ese aspecto. Es un compromiso que se decide a propósito, no en silencio.

### E5. El CSS no se aplica: tipo MIME no permitido

**Síntoma.** La página sale sin estilos. La consola del navegador dice que la hoja se bloquea porque su tipo MIME (tipos de medios de Internet) no es `text/css`.

**Causa.** `mime.types` no se incluye en el bloque `http`, o un `location` fuerza un `default_type` que pisa el tipo correcto.

**Comprobación.**

```bash
curl -sI http://127.0.0.1/estilo.css | grep -i content-type
```

Salida mala: `Content-Type: text/plain`. Salida correcta: `Content-Type: text/css`.

**Arreglo.** Incluye `mime.types` en el bloque `http` (sección 2.9.3), quita el tipo forzado y repite la comprobación tras recargar.

### E6. El servicio no arranca tras reiniciar: «address already in use»

**Síntoma.** Tras reiniciar la máquina, la aplicación aparece en `failed`.

**Causa.** Otro proceso ya usa el puerto 3000, por ejemplo una ejecución manual olvidada o un segundo servicio con el mismo `PORT`. Node informa así:

```text
Error: listen EADDRINUSE: address already in use 127.0.0.1:3000
```

**Comprobación.**

```bash
sudo ss -tlnp | grep 3000          # quién escucha en 3000
systemctl status miapp --no-pager # estado y código de salida
```

Salida esperada si hay conflicto:

```text
Active: failed (Result: exit-code) since Sat 2026-11-28 10:55:01 CET
Process: 2210 ExecStart=/usr/bin/node /home/alumno/miapp/servidor.mjs (code=exited, status=1/FAILURE)
```

**Arreglo.** Para el proceso que ocupa el puerto (`kill -TERM <PID>`) o cambia el `PORT` de una de las dos apps, y después `sudo systemctl restart miapp`. Una ejecución manual no debe quedar viva en una sesión que se cerrará.

### E7. El AAAA apunta a un servidor que no escucha en IPv6

**Síntoma.** El sitio funciona desde unas redes y no desde otras. Desde las que fallan, el navegador tarda y luego da error de conexión.

**Causa.** El DNS publica un AAAA, y los clientes con IPv6 lo prefieren. El servidor solo tiene `listen 80;` sin `listen [::]:80;`.

**Comprobación.**

```bash
curl -6 -sS -o /dev/null -w '%{http_code}\n' http://[2001:db8::10]/
sudo ss -tlnp | grep ':80 '
```

Salida del `curl`: `curl: (7) Failed to connect to 2001:db8::10 port 80 after 0 ms: Connection refused`. En `ss`, falta la línea `[::]:80`: solo aparece `0.0.0.0:80`.

**Arreglo.** Añade `listen [::]:80;` (y `listen [::]:443 ssl;`, cuyo certificado se trata en la parte 2) en cada `server`, recarga nginx y repite `curl -6`.

### E8. La aplicación ve siempre la IP 127.0.0.1

**Síntoma.** Los registros de la app muestran `127.0.0.1` para todas las peticiones. Un límite de intentos por IP bloquea a todos a la vez.

**Causa.** nginx reenvía desde su propia dirección local. La IP real viaja en `X-Forwarded-For`, pero la app no la lee salvo que se lo indiques.

**Comprobación.** El servidor de la sección 3.5 no tiene ruta `/ip` ni registra la IP, así que esta prueba necesita tu aplicación Express con una ruta que devuelva `req.ip`.

```bash
curl -s -H 'X-Forwarded-For: 203.0.113.7' http://127.0.0.1/ip
```

Salida si la app no confía en el proxy: `127.0.0.1`. Salida si confía en un salto: `203.0.113.7`.

**Arreglo.** En Express, `app.set('trust proxy', 1)`. Solo es seguro si nginx es el único que llega a la app: si la app es accesible directamente, cualquiera puede falsificar la cabecera. Por eso la sección 4.2 pide que la app no escuche en interfaces públicas.

### E9. «Connection refused» frente a «timed out»

**Síntoma.** Un usuario dice que el sitio no carga y no sabes si el servicio está caído o hay un filtro.

**Causa.** «Connection refused» significa que el paquete llegó y nadie escucha, o algo rechaza de inmediato. «Timed out» significa que el paquete no volvió, lo habitual con un cortafuegos que descarta sin responder.

**Comprobación.** Prueba desde dentro y desde fuera.

```bash
nc -vz 127.0.0.1 443           # desde dentro
nc -vz -w 5 192.0.2.10 443     # desde fuera, 5 segundos de espera
```

Si dentro da `refused` y fuera da `timed out`, el servicio no escucha y además hay un filtro, o el filtro es el primer problema. Si dentro conecta y fuera da `timed out`, el problema es el filtro, no el servicio:

```text
nc: connect to 192.0.2.10 port 443 (tcp) timed out: Operation now in progress
```

**Arreglo.** Si dentro no escucha, el servicio no está arrancado: mira `ss` y `systemctl status`. Si dentro escucha y fuera hay tiempo agotado, revisa las reglas del cortafuegos entre tú y el servidor (sección 2.6). No cambies el servicio para arreglar un filtro, ni al revés.

---

## 6. Perspectiva profesional

**Coste.** Un despliegue tiene dos costes: la infraestructura, que se ve en la factura (sección 2.10), y operarla, que no aparece en ninguna factura y es el que más se subestima. Parchear, vigilar, restaurar y atender incidentes ocupa tiempo cada semana. Antes de elegir arquitectura, calcula cuántas horas al mes puede dedicar alguien a operarla.

**Riesgo.** El riesgo no está en el día que sale bien, sino en el día que sale mal y nadie sabe a qué servidor pertenece. Las defensas son la convención de nombres y rutas (sección 2.11) y un registro de recursos actualizado. Cuando hay un incidente, la primera pregunta es qué hay en esa máquina y quién responde por ella.

**Mantenimiento.** Un servicio sin dueño se convierte en deuda: nadie sabe qué versión corre ni cómo se reconstruye. Cada servicio de esta parte (DNS, correo, SSH, nginx, la aplicación) necesita una persona responsable y una nota de recuperación. Los servicios de apoyo son los más olvidados: un serial de zona sin subir, un certificado que caduca sin aviso o un usuario de directorio que ya no trabaja en la organización. La parte 2 trata la monitorización, que avisa antes que el usuario.

**Seguridad.** Cada puerto abierto es una puerta, y cada servicio de apoyo es otra. La superficie se reduce con tres decisiones: solo 80 y 443 en internet, la base de datos fuera de la DMZ y la administración por VPN o zona restringida. El endurecimiento de cada servicio (claves SSH, usuario de servicio, cabeceras, actualizaciones) está en la parte 2 y se suma a estas decisiones de red, no las sustituye.

**Cumplimiento.** Dónde están los datos importa. Si la app guarda datos personales, la elección de proveedor, región y servicio gestionado tiene implicaciones de protección de datos, y se decide antes de desplegar. El correo también tiene obligaciones: SPF, DKIM y DMARC son registros DNS que dicen a quien recibe tu correo que tu dominio lo autoriza. La parte 2 trata la normativa al publicar: cookies, aviso legal y licencias.

---

## 7. Para profundizar

- RFC 1034, «Domain Names: Concepts and Facilities» (1987): zonas, delegación y resolución recursiva, la base del DNS actual. [comprobar enlace]
- RFC 9110, «HTTP Semantics» (2022): métodos, códigos de estado y cabeceras comunes a todas las versiones de HTTP. [comprobar enlace]
- RFC 9000, «QUIC» (2021), y RFC 9114, «HTTP/3» (2022): cómo HTTP/3 sustituye TCP por QUIC sobre UDP. [comprobar enlace]
- RFC 1918, «Address Allocation for Private Internets» (1996): los rangos privados de IPv4 de la intranet. [comprobar enlace]
- Documentación oficial de nginx en nginx.org (versión estable de 2026): directivas `server`, `location`, `proxy_pass` y `try_files`. [comprobar enlace]
- Páginas de manual de systemd en freedesktop.org (2026): sintaxis de unidades y opciones de `journalctl`. [comprobar enlace]

[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
