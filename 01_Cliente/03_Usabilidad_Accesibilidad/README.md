---
title: "Usabilidad y accesibilidad en el entorno cliente"
description: "La unidad que fija la norma de accesibilidad vigente, mide la usabilidad con personas reales y enseña a auditar con teclado antes de dar nada por bueno."
section: cliente
unit: usabilidad
unit_n: 3
kind: portada
order: 10
revision: 2026-11
estado: borrador
tags:
  - accesibilidad
  - usabilidad
  - wcag
  - aria
---

# Usabilidad y accesibilidad en el entorno cliente

> **Bloque cliente · unidad 3 de 7 · 30 horas de referencia**

**En una frase.** Una página que no se puede usar con teclado, con lector de pantalla o con poca vista no está terminada; esta unidad enseña a medir ese fallo, a corregirlo y a demostrar que el arreglo funciona.

## Qué te llevas de aquí

- Auditar una página con una herramienta automática y con el teclado, y explicar qué fallos no puede ver la herramienta.
- Corregir un contraste insuficiente, un foco invisible y un formulario sin etiquetas, y comprobar cada arreglo con una prueba concreta.
- Decidir cuándo basta un elemento HTML (lenguaje de marcado de hipertexto) nativo y cuándo hace falta ARIA (aplicaciones de Internet enriquecidas accesibles), sabiendo que un ARIA mal puesto empeora la lectura.
- Situar qué norma obliga a tu proyecto (pautas WCAG de accesibilidad para el contenido web 2.2 de 2023, EN 301 549 y el Real Decreto 1112/2018 en el sector público) [comprobar] y qué debe contener una declaración de accesibilidad.
- Planear una prueba de usabilidad con cinco personas, elegir sus métricas (tarea completada, tiempo, errores, SUS) y calcular la puntuación SUS a mano.

## Cómo se comprueba cada objetivo

| Objetivo | Práctica | Caso | Preguntas de la autoevaluación |
| --- | --- | --- | --- |
| 1. Auditoría con herramienta y con teclado | Práctica 1 | Caso 3 | 25 a 30 |
| 2. Contraste, foco y formularios corregidos | Prácticas 2 y 3 | Casos 1 y 2 | 7 a 18 |
| 3. HTML nativo o ARIA | Práctica 3 | Caso 4 | 19 a 24 |
| 4. Qué norma obliga al proyecto | Entrega 3 del proyecto | Caso 7 | 1 a 6 |
| 5. Prueba de usabilidad y SUS | Práctica 4 | Casos 5 y 6 | 31 a 36 |

## Antes de empezar

Necesitas las [unidad 1](../01_Documentos_Web/README.md) y [unidad 2](../02_Componentes_Guion/README.md): esta unidad audita lo que producen, es decir, marcado, formularios, estilos, eventos y foco. Se puede leer en paralelo con ellas. El apartado de normas no exige nada previo.

## El recorrido

```text
   +-------------------+      +-------------------+      +-------------------+
   | 1. EL CONTENIDO   |      | 2. EL USO         |      | 3. LA PRUEBA      |
   | norma, marcado,   | -->  | teclado, ARIA,    | -->  | auditar, medir,   |
   | pautas por tipo   |      | apoyos, foco      |      | probar con gente  |
   +-------------------+      +-------------------+      +-------------------+
```

Se recorre en ese orden: primero el contenido que se marca, después el uso que hace una persona con él y, al final, la prueba que demuestra que funciona.

## Los materiales

| Documento | Para qué sirve | Tiempo |
| --- | --- | --- |
| [Resumen conceptual](Usabilidad_Conceptual.md) | La barrera, POUR (perceptible, operable, comprensible y robusto) y la usabilidad como medida | 15 min |
| [Resumen técnico](Usabilidad_Tecnico.md) | Norma, pautas, ARIA, auditoría y métodos de usabilidad, con decisiones | 120 min |
| [Audioapuntes, parte uno](../../05_Audioapuntes/03_Usabilidad_Audioapuntes.md) | Repasar escuchando: la norma, los principios y las pautas | 11 min |
| [Audioapuntes, parte dos](../../05_Audioapuntes/03_Usabilidad_Audioapuntes_Parte2.md) | Repasar escuchando: la auditoría, ARIA y la usabilidad | 10 min |
| [Casos prácticos resueltos](Usabilidad_Casos.md) | 7 casos con solución y rúbrica de diez puntos | 150 min |
| [Autoevaluación](Usabilidad_Autoevaluacion.md) | 36 preguntas con la explicación de cada error | 45 min |
| [Tarjetas de repaso](Usabilidad_Tarjetas.md) | 48 tarjetas para repaso espaciado | 15 min por pasada |
| [Guía de laboratorio](Usabilidad_Laboratorio.md) | 4 prácticas, una de ellas de romper y arreglar | 4 tardes |

## Por dónde empiezo

1. Lee el conceptual de una tirada. Son seis ideas y ninguna exige memorizar una tabla.
2. Abre el técnico por el marco legal y, después, por las pautas de contenido. Ante cada pauta, reproduce el fallo antes de leer la corrección, y escucha los audioapuntes al día siguiente.
3. Haz la práctica 1 del laboratorio, la auditoría con teclado, sobre una página tuya antes de resolver los casos.

## Antes de pasar a la siguiente unidad

- [ ] Recorres una página solo con el teclado y dices en qué elemento se pierde el foco o no aparece.
- [ ] Explicas con un ejemplo por qué un `div` con `onclick` no sustituye a un botón y qué ARIA haría falta si lo usas igualmente.
- [ ] Calculas una puntuación SUS a partir de diez respuestas y sabes qué la hace subir o bajar.

---
[Volver al bloque](../README.md) · [Índice general](../../00_Indice/README.md)
