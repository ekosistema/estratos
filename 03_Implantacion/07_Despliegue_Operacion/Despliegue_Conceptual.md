---
title: "Despliegue y operación · Resumen conceptual"
description: "Publicar una aplicación es asumir que algo fallará. Aquí se ven el nombre, la frontera, el certificado, el entorno, las copias y la medida que deciden si se recupera."
section: implantacion
unit: despliegue
unit_n: 7
kind: conceptual
order: 20
revision: 2026-11
estado: borrador
tags:
  - dns
  - tls
  - entornos
  - copias
  - monitorizacion
  - redes
---

# Despliegue y operación · Resumen conceptual

> **En una frase.** Desplegar no es copiar ficheros a un servidor. Es poner un nombre, una frontera, una identidad verificable y una forma de recuperarse, todo ello delante de usuarios que no van a esperar.

## Por qué existe este tema

Un equipo de tres personas publica un viernes por la tarde la tienda en línea de un taller de cerámica. En el portátil todo funciona. En el servidor, el navegador de los clientes muestra un aviso de seguridad porque el certificado no incluye la cadena completa; el dominio todavía apunta a la máquina antigua; la aplicación lee la contraseña de desarrollo de la base de datos; y la copia nocturna nunca se ha restaurado. A las ocho de la tarde llegan las primeras llamadas. Ninguno de esos fallos está en la lógica de la aplicación, y los cuatro se habrían visto con un poco de método.

## El mapa

```text
  1. PUBLICAR ES ASUMIR EL FALLO: todo lo de abajo es para cuando falle

  +----------------+     +----------------+     +----------------+
  | 2. NOMBRE      | --> | 3. FRONTERA    | --> | 4. IDENTIDAD   |
  | dns, dominio,  |     | red interna,   |     | certificado,   |
  | ruta           |     | y cortafuegos  |     | cadena, TLS    |
  +----------------+     +----------------+     +----------------+
                                                        |
                                                        v
  +----------------+     +----------------+     +----------------+
  | 7. MEDIDA      | <-- | 6. COPIA       | <-- | 5. ENTORNO     |
  | metricas,      |     | copia y        |     | dev, pre y     |
  | alertas        |     | restauracion   |     | produccion     |
  +----------------+     +----------------+     +----------------+
```

Se lee en el orden en que se decide: primero el nombre y la frontera, después la identidad y el entorno, y al final lo que permite volver atrás y saber que algo se ha roto.

## Los conceptos, uno a uno

### 1. Publicar es asumir el fallo

**Intuición.** Cada publicación es una apuesta sobre algo que se va a romper. La pregunta útil no es si fallará, sino cuándo, cómo se nota y cuánto tarda en volver.

**Lo formal.** Un servicio en producción tiene una disponibilidad que se mide, no una que se supone. Se diseña con un plan de reversión, con un procedimiento de reinicio y con alguien que se entere antes que el usuario.

**Ejemplo.** Un certificado caduca un domingo a las 03:00. Si nadie lo vigila, el sitio entero muestra un aviso de seguridad hasta que llega el primer correo de un cliente, que es la forma más lenta de enterarse.

### 2. El nombre y la ruta

**Intuición.** La persona no escribe una dirección IP (protocolo de Internet); escribe un nombre que tiene que llevarla a tu sitio. Si el nombre apunta a la máquina equivocada, todo lo demás funciona y nadie llega.

**Lo formal.** El DNS (sistema de nombres de dominio) traduce nombres a registros: A para IPv4, AAAA para IPv6, CNAME (nombre canónico) para alias, MX (intercambio de correo) para correo, TXT para verificaciones y NS (servidor de nombres) para la delegación. Cada registro lleva un TTL (tiempo de vida) que indica cuánto tiempo pueden guardarlo los demás servidores, así que un cambio no llega a todos a la vez.

**Ejemplo.** Se cambia la IP del registro A con un TTL de un día. Durante veinticuatro horas, parte de los usuarios sigue llegando a la máquina antigua, que ya está apagada.

### 3. La frontera: intranet, extranet e internet

**Intuición.** Que algo esté conectado no quiere decir que esté expuesto a todo el mundo. La frontera decide quién puede llegar a qué, y desde dónde.

**Lo formal.** La intranet es la red de la organización; la extranet abre una parte a socios identificados, normalmente con VPN (red privada virtual) o acceso controlado; internet es lo que cualquiera puede alcanzar salvo lo que se filtra. El cortafuegos aplica reglas por origen, destino y puerto, y la zona desmilitarizada aloja lo que debe ser alcanzable desde fuera sin dar acceso a la red interna.

**Ejemplo.** La base de datos vive en la red interna y solo acepta conexiones desde la aplicación. Si alguien compromete la aplicación pública, no puede hablar con la base directamente, salvo que una regla del cortafuegos lo permita.

### 4. El certificado como identidad verificable

**Intuición.** El candado no dice que el sitio sea bueno. Dice que quien responde es quien dice ser y que nadie ha leído ni cambiado lo que viaja por el camino.

**Lo formal.** TLS (seguridad de la capa de transporte) cifra el canal, y el certificado vincula un nombre con una clave pública firmada por una autoridad en la que confía el navegador. Para que la comprobación funcione, el nombre debe coincidir, la fecha debe ser válida y la cadena de intermedios debe llegar completa desde el servidor.

**Ejemplo.** Un servidor que envía solo su certificado, sin el intermedio, funciona en el portátil del desarrollador, que lo tiene guardado. En algunos navegadores y dispositivos del cliente falla con un error de certificado, porque no sabe completar la cadena.

### 5. El entorno como contrato

**Intuición.** Desarrollo, preproducción y producción son tres promesas distintas, y solo la última tiene clientes. Confundirlas es la forma más barata de romper algo en público.

**Lo formal.** Cada entorno declara sus versiones, su configuración, sus datos y quién tiene acceso. Lo que cambia entre entornos son los secretos y las direcciones, nunca el código: preproducción sirve para probar exactamente lo que se va a publicar, en condiciones parecidas.

**Ejemplo.** La aplicación lee la contraseña de la base de datos desde un fichero que solo existe en el portátil. En local funciona; en producción arranca y falla en la primera consulta, porque esa configuración nunca formó parte del contrato.

### 6. Lo que no se puede reconstruir: copias y restauración

**Intuición.** Una copia que nunca se ha restaurado es una esperanza con formato de fichero. Hasta que se restaura, no se sabe si sirve.

**Lo formal.** La copia fija cuánto dato se puede perder (el punto de recuperación), y la restauración fija cuánto se tarda en volver (el tiempo de recuperación). Ambos se miden con una restauración real, en un entorno aparte y con cronómetro. Una réplica no sustituye a la copia, porque replica también los borrados.

**Ejemplo.** Una copia nocturna lleva años haciéndose sin errores. Al restaurar tras un borrado accidental, el volcado no carga porque el formato cambió con la versión del motor. El equipo descubre el fallo cuatro horas después de la caída.

### 7. Lo que no se mide no se opera

**Intuición.** Sin números, la aplicación está lenta o rápida según quién pregunte. Y quien pregunta suele ser el último en enterarse.

**Lo formal.** Operar exige registros estructurados, métricas de tasa, errores y latencia, y alertas con un umbral que avisen de un problema real sin despertar a nadie por ruido. La latencia se lee por percentiles, porque la media esconde la cola, que es donde están los usuarios que se quejan.

**Ejemplo.** La media de respuesta es de 120 milisegundos y parece sana. El percentil 95 es de dos segundos, porque un cinco por ciento de las peticiones espera a la base de datos. Solo la segunda cifra muestra lo que vive ese cinco por ciento.

## Las confusiones que cuestan horas

**Registro A frente a CNAME:** el primero apunta a una dirección IP; el segundo apunta a otro nombre. Ponerle un CNAME a la raíz del dominio hace que deje de funcionar el resto de registros, y la web o el correo fallan sin aviso.

**Copia frente a replicación:** la copia guarda versiones pasadas; la réplica copia al instante también el borrado y el dato corrupto. El síntoma es tener dos servidores idénticos y perder los datos en los dos a la vez.

**Cortafuegos frente a VPN:** el cortafuegos decide qué tráfico pasa; la VPN cifra el túnel y da identidad a quien entra. El síntoma es una red «protegida por VPN» donde cualquiera con la dirección interna llega a todo.

**Monitorizar frente a alertar:** monitorizar registra y mide; alertar avisa cuando algo cruza un umbral. El síntoma es un panel lleno de gráficas que nadie mira mientras el sitio lleva dos horas caído.

**Entorno frente a configuración:** el entorno es el conjunto de promesas; la configuración es lo que cambia para cumplirlas. Confundirlos lleva a subir la contraseña de producción al repositorio «porque era un entorno de prueba».

## Tres ideas que completan el cuadro

**Seguridad: lo expuesto es lo caro de defender.** Cada puerto abierto, cada subdominio olvidado y cada servicio de prueba que sigue vivo es una superficie de ataque. Reducirla con mínimo privilegio y una sola entrada por la frontera cuesta menos que vigilarla.

**Rendimiento: la distancia y el peso pesan más que el código.** Una página que tarda tres segundos suele hacerlo porque pide cuarenta ficheros a un servidor lejano, no porque su JavaScript sea lento. La caché HTTP (protocolo de transferencia de hipertexto), la compresión y una red de distribución atacan eso antes que cualquier refactorización.

**Coste: cada arquitectura tiene factura y riesgo.** Una máquina virtual te da control y te obliga a mantener el sistema. Un contenedor te da portabilidad y te obliga a mantener imágenes. Una plataforma gestionada o una arquitectura sin servidor cobran por uso y te atan a quien las presta. La elección se hace mirando las dos columnas, nunca una sola.

## Conexiones

La [unidad 6](../../02_Servidor/06_Aplicaciones_Distribuidas/README.md) entrega servicios que otros consumen por HTTP y por TLS. Esta unidad es la dueña del certificado y del canal, y la 6 la enlaza. Se engancha al hilo 1 (petición y respuesta) y al hilo 3 (confianza).

Hacia delante, el [Proyecto integrador](../../04_Empleabilidad/Proyecto_Integrador.md) pide poner la aplicación completa en un entorno publicado con HTTPS (HTTP sobre TLS), copias y medida. Ahí se cierra el hilo 7 (diagnóstico y automatización): lo que se repite se automatiza y lo que falla se mide.

## Autoevaluación

1. ¿Por qué un certificado caducado es un fallo de disponibilidad y no solo de seguridad?
2. ¿Qué diferencia hay entre un registro A y un CNAME, y por qué no conviene un CNAME en la raíz del dominio?
3. ¿Qué es el TTL y por qué un cambio de IP no llega a todos los usuarios a la vez?
4. ¿Qué debe alojar la zona desmilitarizada y qué no debería estar nunca en ella?
5. ¿En qué se diferencian la intranet y la extranet, según quién entra y cómo?
6. ¿Qué comprueba un navegador cuando recibe un certificado?
7. ¿Por qué un servidor puede funcionar en tu portátil y fallar en el teléfono de un cliente con el mismo certificado?
8. ¿Qué debe cambiar entre preproducción y producción, y qué no debe cambiar nunca?
9. ¿Qué mide el punto de recuperación y qué mide el tiempo de recuperación?
10. ¿Por qué una réplica no sustituye a una copia de seguridad?
11. ¿Qué diferencia hay entre monitorizar y alertar?
12. ¿Por qué la media de latencia engaña y qué se mira en su lugar?
13. ¿Qué debe demostrar una prueba de restauración antes de darte por cubierto?

## Claves

1. Porque el sitio deja de ser usable: el navegador lo bloquea o avisa, y el usuario no distingue entre «caído» e «inseguro».
2. El A apunta a una IP y el CNAME a otro nombre. En la raíz no puede convivir con los registros de inicio de zona, así que el dominio principal se rompe.
3. El TTL indica cuánto tiempo pueden guardar la respuesta los resolutores; hasta que caduca, algunos siguen usando la IP vieja.
4. Lo que debe ser alcanzable desde fuera, como el sitio público o el proxy inverso; nunca la base de datos ni los servicios internos.
5. La intranet es para la propia organización, desde dentro; la extranet deja entrar a socios identificados a una parte concreta, normalmente por VPN.
6. Que el nombre coincida, que la fecha sea válida, que la firma venga de una autoridad de confianza y que la cadena esté completa.
7. El portátil tiene guardado el intermedio que el servidor no envía; un dispositivo sin ese intermedio en caché no puede completar la cadena.
8. La configuración, los secretos y las direcciones; el código y el artefacto publicado no cambian entre entornos.
9. Cuánto dato puede perderse, medido hacia atrás desde la caída, y cuánto se tarda en volver a servir.
10. La réplica copia el borrado y la corrupción al instante; la copia conserva versiones pasadas que todavía se pueden recuperar.
11. Monitorizar registra y mide; alertar avisa cuando algo cruza un umbral. Monitorizar sin alertas produce un panel que nadie mira.
12. La media esconde la cola; el percentil 95 muestra lo que espera el cinco por ciento de las peticiones más lentas.
13. Que el volcado carga en un entorno aparte, dentro del tiempo medido, y que los datos restaurados son los que se esperan.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
