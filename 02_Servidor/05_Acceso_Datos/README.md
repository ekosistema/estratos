---
title: "Acceso a datos en aplicaciones web"
description: "Lo que sobrevive a la aplicación vive en la base de datos: modelas, normalizas y consultas PostgreSQL, controlas las transacciones y llamas a la base desde Node sin inyección SQL."
section: servidor
unit: datos
unit_n: 5
kind: portada
order: 10
revision: 2026-11
estado: borrador
tags:
  - sql
  - postgresql
  - modelado-datos
  - transacciones
  - nodejs
---

# Acceso a datos en aplicaciones web

> **Bloque servidor · unidad 5 de 7 · 90 horas de referencia**

**En una frase.** Una aplicación cambia de versión cada semana, pero sus datos tienen que sobrevivir a todas esas versiones; esta unidad enseña a diseñarlos, consultarlos y protegerlos desde el código.

## Qué te llevas de aquí

- Diseñar un modelo relacional a partir de un enunciado sencillo, con sus claves, sus relaciones y su cardinalidad, y pasarlo a tablas con DDL (lenguaje de definición de datos).
- Normalizar una tabla mal diseñada hasta 3FN y BCNF (forma normal de Boyce-Codd), y explicar qué dependencia incumple cada forma normal.
- Escribir consultas con uniones, subconsultas y agregación, y predecir su resultado antes de ejecutarlas.
- Explicar qué garantiza una transacción, qué anomalía evita cada nivel de aislamiento y qué dice un `EXPLAIN ANALYZE` sobre un índice.
- Acceder a PostgreSQL desde Node con consultas parametrizadas y transacciones, sin concatenar valores en el SQL (lenguaje de consulta estructurado).

## Cómo se comprueba cada objetivo

| Objetivo | Práctica | Caso | Preguntas de la autoevaluación |
| --- | --- | --- | --- |
| 1. Modelo relacional con claves y relaciones | Práctica 1 | Caso 1 | 1 a 7 |
| 2. Normalización hasta 3FN y BCNF | Práctica 3 | Caso 2 | 8 a 13 |
| 3. Consultas con uniones, subconsultas y agregación | Práctica 2 | Caso 3 | 20 a 32 |
| 4. Transacciones, aislamiento y plan de ejecución | Prácticas 4 y 5 | Casos 4, 5 y 8 | 33 a 38 |
| 5. Acceso desde Node con consultas parametrizadas | Práctica 6 | Caso 6 | 39 a 44 |

## Antes de empezar

Necesitas las unidades 1 a 4, sobre todo la [unidad 4](../04_Programacion_Servidor/README.md): Node, Express y la idea de que el servidor valida. Hay una idea que se usa antes de explicarse: las prácticas arrancan PostgreSQL con Docker. No hace falta saber Docker, porque se usan cuatro órdenes (`docker run`, `docker exec`, `docker stop` y `docker start`) que la práctica 1 copia enteras. Un contenedor es un proceso aislado con su propio sistema de ficheros, y un volumen es una carpeta que sobrevive al contenedor. La [unidad 7](../../03_Implantacion/07_Despliegue_Operacion/README.md) lo explica a fondo.

## El recorrido

```text
   +-------------------+      +-------------------+      +-------------------+
   | 1. EL MODELO      |      | 2. LA CONSULTA    |      | 3. LA APLICACION  |
   | entidades, claves,| -->  | transacciones,    | -->  | pg en Node, con   |
   | normalizacion, DDL|      | indices, plan     |      | consultas seguras |
   +-------------------+      +-------------------+      +-------------------+
```

Se recorre en ese orden porque es el orden en que falla: un modelo mal hecho se paga en cada consulta,
una consulta mal escrita se paga en cada petición, y una aplicación que concatena texto se paga con sus datos.

## Los materiales

| Documento | Para qué sirve | Tiempo |
| --- | --- | --- |
| [Resumen conceptual](Datos_Conceptual.md) | Entender las ideas antes de tocar SQL | 15 min |
| [Resumen técnico, parte uno](Datos_Tecnico_Parte1.md) | Modelo, normalización, DDL, DML (lenguaje de manipulación de datos) y consultas, con decisiones | 2 h |
| [Resumen técnico, parte dos](Datos_Tecnico_Parte2.md) | Transacciones, índices, planes, procedimientos y acceso desde Node | 2 h |
| [Audioapuntes, parte uno](../../05_Audioapuntes/05_Datos_Audioapuntes.md) | Repasar escuchando: el modelo, las claves y la normalización | 8 min |
| [Audioapuntes, parte dos](../../05_Audioapuntes/05_Datos_Audioapuntes_Parte2.md) | Repasar escuchando: transacciones, índices y acceso desde el código | 10 min |
| [Casos prácticos resueltos](Datos_Casos.md) | 8 casos con solución y rúbrica de diez puntos | [orientativo] 3 h |
| [Autoevaluación](Datos_Autoevaluacion.md) | 50 preguntas con la explicación de cada error | [orientativo] 1 h |
| [Tarjetas de repaso](Datos_Tarjetas.md) | 72 tarjetas para repaso espaciado | 15 min por pasada |
| [Guía de laboratorio](Datos_Laboratorio.md) | 6 prácticas con PostgreSQL y SQLite | [orientativo] 6 tardes |

Los tiempos marcados como orientativos son estimaciones, no medidas.

## Por dónde empiezo

1. Lee el conceptual de una tirada, sin apuntar nada. Si una idea no encaja, sigue leyendo: volverás a ella en el técnico.
2. Abre la parte uno del técnico y escribe el esquema de un enunciado pequeño mientras lo lees, en tu propia base de datos.
3. Escucha los audioapuntes al día siguiente y resuelve el primer caso sin mirar su solución.

## Antes de pasar a la siguiente unidad

- [ ] Modelas un enunciado sencillo, escribes su DDL con claves y restricciones, y lo normalizas hasta 3FN sin mirar.
- [ ] Explicas qué anomalía evita cada nivel de aislamiento y lees un plan de `EXPLAIN ANALYZE` para decir si usa índice.
- [ ] Llamas a PostgreSQL desde Node con una consulta parametrizada y demuestras que una entrada maliciosa no se ejecuta como SQL.

---
[Volver al bloque](../README.md) · [Índice general](../../00_Indice/README.md)
