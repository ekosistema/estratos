---
title: "Programación web en el entorno servidor"
description: "La lógica que el cliente no puede decidir vive en el servidor: aquí se aprende a construir una aplicación web con Node y Express, desde HTTP hasta MVC y la seguridad."
section: servidor
unit: programacion
unit_n: 4
kind: portada
order: 10
revision: 2026-11
estado: borrador
tags:
  - node
  - express
  - http
  - seguridad
---

# Programación web en el entorno servidor

> **Bloque servidor · unidad 4 de 7 · 90 horas de referencia**

**En una frase.** Un cliente puede pedir lo que quiera; el servidor decide qué se le da, a quién y con qué garantías, y esta unidad enseña a construirlo con Node y Express sin confiar en nada que venga del navegador.

## Qué te llevas de aquí

- Explicar qué decisiones corresponden al servidor y por qué una comprobación hecha solo en el navegador no protege nada.
- Crear con Express 5 un servidor con rutas, middleware y una capa MVC (modelo, vista y controlador) que renderiza una plantilla y procesa un formulario.
- Distinguir identificación, autenticación y autorización, y aplicar una sesión con cookie y permisos por ruta.
- Demostrar un XSS (secuencias de comandos entre sitios), un CSRF (falsificación de petición en sitios cruzados) y una inyección SQL (lenguaje de consulta estructurado) contra código vulnerable, y corregirlos con una prueba que falla antes y pasa después.
- Validar la entrada en el servidor, subir ficheros con tipo, tamaño y nombre controlados, y publicar una API (interfaz de programación de aplicaciones) con errores consistentes, probada con curl.

## Cómo se comprueba cada objetivo

| Objetivo | Práctica | Caso | Preguntas de la autoevaluación |
| --- | --- | --- | --- |
| 1. Qué decide el servidor | Prácticas 5 y 6 | Casos 5 y 7 | 27, 37 y 47 |
| 2. Servidor con rutas, middleware y MVC | Prácticas 1 y 2 | Casos 1 y 2 | 19 a 24 |
| 3. Identificación, autenticación y autorización | Práctica 3 | Caso 6 | 25 a 30 |
| 4. XSS, CSRF e inyección demostrados y corregidos | Práctica 4 | Casos 4 y 5 | 31 a 36 |
| 5. Validación, ficheros y API | Prácticas 5 y 6 | Casos 3 y 7 | 37 a 50 |

## Antes de empezar

Necesitas las [unidad 1](../../01_Cliente/01_Documentos_Web/README.md) y [unidad 2](../../01_Cliente/02_Componentes_Guion/README.md): la petición y la respuesta de la apertura de la unidad 1, y `fetch`, JSON y CORS de la unidad 2. Hay ideas que se usan antes de explicarse: los ejemplos de seguridad muestran consultas SQL (lenguaje de consulta estructurado) y las explica la [unidad 5](../05_Acceso_Datos/Datos_Tecnico_Parte1.md); los JWT (tokens web de JSON) los explica la unidad 6; y el proxy inverso y TLS (seguridad de la capa de transporte) los explica la unidad 7. Las prácticas de esta unidad no arrancan ninguna base de datos. Para leer los ejemplos basta con saber que una consulta pide filas a una tabla con `SELECT ... WHERE`.

## El recorrido

```text
   +-------------------+      +-------------------+      +-------------------+
   | 1. LA PETICION    |      | 2. LA DECISION    |      | 3. LA RESPUESTA   |
   | HTTP, rutas,      | -->  | middleware, MVC,  | -->  | estado, errores,  |
   | cabeceras, cuerpo |      | sesion, permisos  |      | plantilla o JSON  |
   +-------------------+      +-------------------+      +-------------------+
```

Se recorre en ese orden porque es el orden en que llega una petición: primero se lee, después se decide y solo al final se responde.

## Los materiales

| Documento | Para qué sirve | Tiempo |
| --- | --- | --- |
| [Resumen conceptual](Programacion_Conceptual.md) | Entender las ideas sin fricción | 15 min |
| [Resumen técnico, parte uno](Programacion_Tecnico_Parte1.md) | Ciclo de vida, HTTP (protocolo de transferencia de hipertexto), Express, MVC, sesiones y registro | 2 h |
| [Resumen técnico, parte dos](Programacion_Tecnico_Parte2.md) | Seguridad demostrada, ficheros, correo, API y equivalencias | 2 h |
| [Audioapuntes, parte uno](../../05_Audioapuntes/04_Programacion_Audioapuntes.md) | Repasar escuchando: el servidor, el protocolo y la arquitectura | 10 min |
| [Audioapuntes, parte dos](../../05_Audioapuntes/04_Programacion_Audioapuntes_Parte2.md) | Repasar escuchando: la seguridad, los ficheros y la API | 11 min |
| [Casos prácticos resueltos](Programacion_Casos.md) | 8 casos con solución y rúbrica de diez puntos | 240 min |
| [Autoevaluación](Programacion_Autoevaluacion.md) | 50 preguntas con la explicación de cada error | 60 min |
| [Tarjetas de repaso](Programacion_Tarjetas.md) | 72 tarjetas para repaso espaciado | 20 min por pasada |
| [Guía de laboratorio](Programacion_Laboratorio.md) | 6 prácticas, una de ellas de romper y arreglar | 6 tardes |

## Por dónde empiezo

1. Lee el conceptual de una tirada, sin apuntar nada, y fíjate sobre todo en la frontera de confianza.
2. Abre el técnico parte uno por el apartado de HTTP y arranca el servidor mínimo de la práctica 1 mientras lees.
3. Escucha los audioapuntes al día siguiente, antes de abrir la parte dos del técnico.

## Antes de pasar a la siguiente unidad

- [ ] Explicas sin mirar la diferencia entre identificación, autenticación y autorización, con un ejemplo de cada una.
- [ ] Has demostrado con curl un XSS y un CSRF en tu laboratorio y sabes cuál es la corrección de cada uno.
- [ ] Tu API devuelve los errores con el mismo formato en todas las rutas, y lo has comprobado con curl -i.

---
[Volver al bloque](../README.md) · [Índice general](../../00_Indice/README.md)
