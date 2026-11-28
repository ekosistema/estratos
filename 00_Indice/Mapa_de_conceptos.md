---
title: "Mapa de conceptos"
description: "Los siete hilos que atraviesan toda la guía, cómo se conectan las unidades entre sí y por qué el orden propuesto no es arbitrario ni caprichoso."
section: indice
kind: guia
order: 20
revision: 2026-11
tags:
  - mapa
  - conceptos
  - indice
---

# Mapa de conceptos

> **Cómo usarlo.** Diez minutos de lectura antes de empezar, y una vuelta al cerrar cada bloque. No
> enseña nada nuevo: enseña dónde encaja lo que vas a aprender. Si un tema te parece suelto, aquí está
> el hilo al que pertenece.

## La idea de fondo

Una aplicación web es una conversación con memoria. Alguien pide algo desde un programa que no
controlas (el navegador), en una máquina que no es tuya (el servidor), con datos que cambian mientras
se miran. Todo lo demás son consecuencias de esas tres incomodidades: no controlas el cliente, no ves
el servidor y el estado se mueve.

De ahí salen los siete hilos. Cada uno responde a una pregunta y cada unidad los toca en distinta
proporción.

## Los siete hilos

### 1. Petición y respuesta

**La pregunta.** ¿Cómo viaja una petición desde el navegador hasta el servidor y vuelve convertida en
pantalla?

Todo empieza con una URL (localizador uniforme de recursos): un nombre que se resuelve en una dirección, una conexión, una petición con
método y cabeceras, una respuesta con código y cuerpo, y un motor que interpreta lo recibido. El modelo
se repite en cada nivel: el navegador pide al servidor, el servidor pide a la base de datos, tu código
pide a una API (interfaz de programación de aplicaciones) externa. Quien entiende ese ciclo entiende por qué falla casi todo.

Aparece en la unidad 1 (documento y petición), se profundiza en la 4 (protocolo de transferencia de hipertexto o HTTP a fondo) y vuelve en la 6
(servicios) y la 7 (sistema de nombres de dominio o DNS, seguridad de la capa de transporte o TLS, proxy).

### 2. Estado y persistencia

**La pregunta.** ¿Dónde vive lo que tiene que sobrevivir al siguiente clic?

HTTP no recuerda nada. Cada petición llega limpia. Para que un carrito, una sesión o un filtro existan
hay que decidir dónde guardarlos: en la memoria del navegador, en una cookie, en el servidor o en la
base de datos. Cada sitio tiene su coste: caducidad, tamaño, seguridad, coherencia.

Aparece en la 2 (almacenamiento del navegador), la 4 (sesiones) y la 5 (base de datos y transacciones).

### 3. Confianza

**La pregunta.** ¿Quién eres, qué puedes hacer y cómo lo demuestras?

Identificar no es autorizar. Autenticar es comprobar identidad; autorizar es decidir permisos. Casi
todas las brechas nacen de confundirlas o de dar por hecho que el cliente dirá la verdad. Y debajo hay
una capa física de confianza: cifrado, certificados, firmas.

Aparece en la 3 (confianza en el contenido y en la interfaz), la 4 (contraseñas, sesiones, permisos), la
6 (tokens, OAuth) y la 7 (TLS y certificados).

### 4. Validación

**La pregunta.** ¿De quién me fío?

De nadie. La validación en el navegador es comodidad para el usuario; la que cuenta es la del servidor.
Todo lo que entra (formulario, parámetro de URL, cabecera, respuesta de otra API, fichero subido) se
valida, se convierte y, si se va a mostrar, se escapa.

Aparece en la 1 (marcado de formularios), la 2 (validación en cliente), la 4 (validación en servidor,
la que vale) y la 5 (restricciones de la base de datos).

### 5. Accesibilidad

**La pregunta.** ¿Puede usarlo cualquiera, con cualquier dispositivo y cualquier capacidad?

No es un extra al final: es una restricción de diseño, como el peso o el ancho de pantalla. Si el
marcado es semántico, la mitad del trabajo está hecho. El resto se comprueba con teclado, con lector de
pantalla y con herramientas, y se corrige.

Aparece en la 1 (marcado), la 2 (multimedia y foco) y sobre todo en la 3, que es su dueña.

### 6. Rendimiento y coste

**La pregunta.** ¿Cuánto tarda y cuánto cuesta mantenerlo?

Bytes, peticiones, consultas y consultas mal hechas. El rendimiento se mide, no se intuye. Y el coste
incluye lo que se paga cada mes (servidor, servicios) y lo que se paga cada cambio (cuánto tarda alguien
en entender el código).

Aparece en la 1 (hojas de estilo en cascada o CSS y recursos), la 5 (índices y planes), la 6 (llamadas y caché) y la 7 (servidor,
compresión, red de distribución).

### 7. Diagnóstico y automatización

**La pregunta.** Cuando algo falla, ¿cómo lo encuentro y cómo evito que vuelva?

Diagnosticar es tener método: reproducir, aislar, observar, comprobar la hipótesis. Automatizar es
convertir lo aprendido en algo que se ejecuta solo: pruebas, integración continua, despliegue,
monitorización.

Aparece en todas, y tiene su casa en la 4 (pruebas), la 6 (pruebas de contrato) y la 7 (despliegue y
observabilidad).

## Cómo se conectan las unidades

```text
   CLIENTE (180 h)                SERVIDOR (240 h)              IMPLANTACION (90 h)
   ------------------             -------------------           --------------------
   1 Documentos                   4 Programacion                7 Despliegue
   HTML, CSS, XML, publicacion -> HTTP, MVC, sesiones,      ->  DNS, TLS, nginx,
   estatica                       seguridad, primera API         CI/CD, Git, docs
        |                              |                              ^
        v                              v                              |
   2 Componentes                  5 Acceso a datos                    |
   JavaScript, DOM, eventos,  ->  modelo relacional, SQL,      -----+
   asincronia, multimedia         transacciones, ORM
        |                              |
        v                              v
   3 Usabilidad y accesibilidad   6 Distribuidas
   WCAG, ARIA, auditoria,     ->  REST, OpenAPI, OAuth,
   pruebas con usuarios           colas, tiempo real
```

Las flechas no son capricho. La unidad 1 produce el documento que la 2 hace interactivo. La 2 llama a
la API que se construye en la 4, que lee la base de datos que se modela en la 5. La 6 convierte esa API
en un servicio que otros consumen. La 7 publica todo lo anterior en internet y lo mantiene vivo. La 3
atraviesa las tres primeras: no se puede auditar lo que no está bien marcado.

## El orden, en una frase por unidad

| Unidad | En una frase | Hilo dominante |
| --- | --- | --- |
| 1. Documentos web | Un documento bien marcado es la base de todo lo demás. | Petición, accesibilidad |
| 2. Componentes y multimedia | El navegador es un entorno de programación, no un visor. | Validación, estado |
| 3. Usabilidad y accesibilidad | Si no se puede usar, no está hecho. | Accesibilidad |
| 4. Programación en servidor | La lógica que no puede vivir en el cliente vive aquí. | Confianza, petición |
| 5. Acceso a datos | El dato sobrevive a la aplicación; el modelo decide cuánto duele. | Estado |
| 6. Aplicaciones distribuidas | Tu aplicación rara vez está sola. | Petición, confianza |
| 7. Despliegue y operación | Publicar no es copiar ficheros: es asumir que algo va a fallar. | Diagnóstico, coste |

## Si te pierdes

- **No entiendo por qué algo funciona.** Vuelve al hilo 1 y dibuja la petición y la respuesta completas.
- **No entiendo un error.** Es un problema del hilo 7: reproduce, aísla, observa.
- **No entiendo una decisión de diseño.** Es el hilo 6: qué cuesta en tiempo, bytes o dinero.
- **No entiendo por qué hay tantas capas.** Es el hilo 3: cada capa existe porque alguien no se fía de
  la anterior.

## Conexiones

- [Ruta de aprendizaje](Ruta_de_aprendizaje.md): el mismo mapa, convertido en calendario y sesiones.
- [Resumen de estudio](Resumen_de_estudio.md): la idea, los conceptos y los errores de cada unidad en
  una lectura.
- [Vigencia normativa](Vigencia_normativa.md): qué norma usar hoy, hilo por hilo.

---
[Volver a la portada del proyecto](../README.md) · [Índice general](README.md)
