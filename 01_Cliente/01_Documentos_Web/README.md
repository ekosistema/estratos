---
title: "Documentos web y lenguajes de marcas"
description: "La unidad que construye la base de todo lo demás: un documento bien marcado, con estilos que escalan y con una publicación que no se rompe al cambiar de pantalla."
section: cliente
unit: documentos
unit_n: 1
kind: portada
order: 10
revision: 2026-11
tags:
  - html
  - css
  - xml
  - maquetacion
---

# Documentos web y lenguajes de marcas

> **Bloque cliente · unidad 1 de 7 · 60 horas de referencia**

**En una frase.** Un documento web no es una imagen: es una estructura con significado que el navegador
interpreta, el buscador indexa y un lector de pantalla recorre; esta unidad enseña a escribirla y a
vestirla sin romperla.

## Qué te llevas de aquí

- Escribir un documento HTML (lenguaje de marcado de hipertexto) completo, semántico y accesible, con metadatos correctos y sin etiquetas de
  presentación.
- Construir formularios que se puedan usar con teclado y con lector de pantalla, y saber validarlos en el
  cliente sin olvidar que la validación que cuenta es la del servidor.
- Leer y escribir XML (lenguaje de marcado extensible) bien formado, distinguirlo de un documento válido y reconocer dónde sigue vigente.
- Explicar y usar la cascada con criterio: calcular especificidad, resolver conflictos sin `!important` y
  organizar las hojas por capas.
- Maquetar con flujo normal, Flexbox y Grid, y adaptar el resultado a cualquier pantalla con puntos de
  ruptura elegidos por contenido.
- Publicar un sitio estático con rutas, tipos MIME (tipos de medios de Internet), `robots.txt` y metadatos que no se rompan al cambiar de
  servidor.

## Cómo se comprueba cada objetivo

| Objetivo | Práctica | Caso | Preguntas de la autoevaluación |
| --- | --- | --- | --- |
| 1. Documento completo, semántico y accesible | Práctica 1 | Caso 1 | 1 a 12 |
| 2. Formularios con teclado y validación | Práctica 2 | Caso 4 | 13 a 19 |
| 3. XML bien formado y válido | Entrega 1 del proyecto | Caso 7 | 20 a 24 |
| 4. Cascada y especificidad | Práctica 3 | Caso 2 | 25 a 30 |
| 5. Maquetación y diseño adaptable | Práctica 4 | Casos 3 y 5 | 31 a 37 |
| 6. Publicación de un sitio estático | Práctica 5 | Caso 6 | 38 a 40 |

## Antes de empezar

Esta unidad no exige conocimientos previos. Necesitas el entorno de la guía ([entorno de referencia](../../00_Indice/Entorno_de_referencia.md)): un editor de texto, un navegador reciente y una terminal. Si nunca has usado la terminal ni Git, empieza por la [sección 10.6 del técnico](Documentos_Tecnico.md#106-terminal-y-git-básicos). Algunas ideas se mencionan antes de explicarse del todo y no hace falta dominarlas aquí: los atributos `aria-*` aparecen en los formularios y se desarrollan en la unidad 3, y las cabeceras HTTP (protocolo de transferencia de hipertexto) y los tipos MIME se ven de pasada y se explican en las unidades 4 y 7.

## El recorrido

```text
   +-------------------+      +-------------------+      +-------------------+
   | 1. EL DOCUMENTO   |      | 2. LA PRESENTACION|      | 3. LA PUBLICACION |
   | estructura, texto,| -->  | cascada, caja,    | -->  | validar, medir,   |
   | formularios, XML  |      | flex, grid        |      | servir, indexar   |
   +-------------------+      +-------------------+      +-------------------+
```

Se recorre en ese orden porque es el orden en que se depura: primero el árbol, después el estilo, y solo
al final la entrega.

## Los materiales

| Documento | Para qué sirve | Tiempo |
| --- | --- | --- |
| [Resumen conceptual](Documentos_Conceptual.md) | Entender las ideas sin fricción | 15 min |
| [Resumen técnico](Documentos_Tecnico.md) | Etiquetas, cascada, maquetación y procedimientos, con decisiones | 120 min |
| [Audioapuntes, parte uno](../../05_Audioapuntes/01_Documentos_Audioapuntes.md) | Repasar escuchando: el documento, la semántica y la cascada | 10 min |
| [Audioapuntes, parte dos](../../05_Audioapuntes/01_Documentos_Audioapuntes_Parte2.md) | Repasar escuchando: la caja, la maquetación y la publicación | 11 min |
| [Casos prácticos resueltos](Documentos_Casos.md) | Casos con solución y rúbrica de diez puntos | 150 min |
| [Autoevaluación](Documentos_Autoevaluacion.md) | 40 preguntas con la explicación de cada error | 45 min |
| [Tarjetas de repaso](Documentos_Tarjetas.md) | 60 tarjetas para repaso espaciado | 15 min por pasada |
| [Guía de laboratorio](Documentos_Laboratorio.md) | Cinco prácticas, una de ellas de romper y arreglar | 5 tardes |

## Por dónde empiezo

1. Lee el conceptual de una tirada, sin apuntar nada.
2. Abre el técnico por el bloque 2 y escribe el esqueleto de una página real mientras lo lees.
3. Escucha los audioapuntes al día siguiente, antes de volver al técnico.

## Antes de pasar a la siguiente unidad

- [ ] Escribes de memoria el esqueleto de un documento y explicas cada línea.
- [ ] Calculas la especificidad de una regla compuesta sin dudar y sabes qué regla gana en un conflicto.
- [ ] Maquetas una página con cabecera, contenido y pie usando Grid, y la reordenas en móvil.
- [ ] Justificas por qué un formulario tuyo se puede completar solo con teclado.

---
[Volver al bloque](../README.md) · [Índice general](../../00_Indice/README.md)
