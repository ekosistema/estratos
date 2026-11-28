---
title: "Bloque cliente"
description: "Las tres unidades que ocurren en el navegador: el documento, su comportamiento y la comprobación de que cualquiera puede usarlo, suman 180 horas de referencia."
section: cliente
kind: bloque
order: 0
revision: 2026-11
tags:
  - cliente
  - html
  - javascript
---

# Bloque cliente

```text
==============================================================
   BLOQUE 1  ·  CLIENTE
   180 horas de referencia  ·  tres unidades
==============================================================
```

> **En una frase.** Todo lo que el usuario ve y toca ocurre aquí: un documento que se descarga, un programa
> que lo hace reaccionar y una interfaz que tiene que poder usar cualquiera.

## Ficha

| Dato | Valor |
| --- | --- |
| Unidades | 1 Documentos web (60 h), 2 Componentes y multimedia (90 h), 3 Usabilidad y accesibilidad (30 h) |
| Horas de referencia | 180 |
| Dueño de | HTML y CSS, JavaScript del navegador, WCAG y usabilidad |
| Depende de | Nada: es el punto de partida |

## Qué se aprende aquí

- Escribir documentos semánticos, accesibles y adaptables, con estilos que se mantienen.
- Programar en el navegador: DOM, eventos, asincronía, almacenamiento y multimedia.
- Auditar accesibilidad y usabilidad, y corregir con criterio en lugar de a ojo.

## El recorrido del bloque

```text
   1 Documentos          2 Componentes          3 Usabilidad
   ------------          -------------          ------------
   estructura      -->   comportamiento   -->   comprobacion
   semantica             DOM, eventos           WCAG, ARIA
   CSS, maquetacion      fetch, multimedia      pruebas y metricas
        |                     |                       |
        v                     v                       v
   "esto significa"      "esto reacciona"       "esto se puede usar"
```

La unidad 3 no va al final por casualidad: audita lo que producen las otras dos. Se puede leer en paralelo,
pero sus prácticas necesitan documentos reales de la 1 y la 2.

## Las unidades

| Unidad | Título | Horas | Materiales |
| --- | --- | --- | --- |
| 1 | Documentos web y lenguajes de marcas | 60 | [Portada](01_Documentos_Web/README.md) · [Conceptual](01_Documentos_Web/Documentos_Conceptual.md) · [Técnico](01_Documentos_Web/Documentos_Tecnico.md) |
| 2 | Componentes y multimedia | 90 | [Portada](02_Componentes_Guion/README.md) · [Conceptual](02_Componentes_Guion/Guion_Conceptual.md) · [Técnico 1](02_Componentes_Guion/Guion_Tecnico_Parte1.md) |
| 3 | Usabilidad y accesibilidad | 30 | [Portada](03_Usabilidad_Accesibilidad/README.md) · [Conceptual](03_Usabilidad_Accesibilidad/Usabilidad_Conceptual.md) · [Técnico](03_Usabilidad_Accesibilidad/Usabilidad_Tecnico.md) |

## Los tres errores típicos del bloque

**Maquetar con `div` para todo.** Se ve igual y no se puede usar con teclado ni con lector de pantalla. Arreglarlo
después cuesta más que hacerlo bien la primera vez.

**Aprender sintaxis sin modelo.** Saber escribir un `addEventListener` no sirve de nada si no se entiende qué
es el burbujeo, cuándo se pierde el estado o por qué una respuesta llega tarde.

**Tratar la accesibilidad como una auditoría final.** Si el marcado está mal, la auditoría se convierte en una
reescritura. La mitad del cumplimiento viene del documento, no del parche.

## Antes de pasar al bloque servidor

- [ ] Escribes una página completa y la defiendes con el validador y con el teclado.
- [ ] Programas una lista interactiva con delegación de eventos y sin fugas de listeners.
- [ ] Explicas qué es CORS y por qué el navegador bloquea una petición que `curl` sí hace.
- [ ] Auditas un sitio real y entregas un informe con tres hallazgos y su corrección.

---
[Volver a la portada del proyecto](../README.md) · [Índice general](../00_Indice/README.md)
