---
title: "Componentes y multimedia con lenguajes de guión"
description: "Del navegador como entorno de programación al DOM, los eventos, la asincronía y los componentes: JavaScript moderno para construir interfaces que responden y se depuran."
section: cliente
unit: guion
unit_n: 2
kind: portada
order: 10
revision: 2026-11
tags:
  - javascript
  - dom
  - multimedia
---

# Componentes y multimedia con lenguajes de guión

> **Bloque cliente · unidad 2 de 7 · 90 horas de referencia**

**En una frase.** El navegador es un entorno de programación: esta unidad enseña a leer y cambiar el DOM (modelo de objetos del documento) con JavaScript moderno, a reaccionar a eventos sin bloquear la página y a construir componentes reutilizables que se pueden depurar.

## Qué te llevas de aquí

- Escribir JavaScript moderno (módulos, `const` y `let`, funciones, closures, arrays y objetos) sin depender de jQuery ni de un marco.
- Seleccionar, crear y modificar elementos del DOM, y tratar los eventos como un contrato que delegas con criterio.
- Organizar código asíncrono con promesas y `async/await`, y pedir datos con `fetch` manejando estados de carga, errores y CORS (intercambio de recursos entre orígenes).
- Elegir dónde guardar cada dato del cliente (cookies, `localStorage`, `sessionStorage` o IndexedDB) según su vida útil y su cuota.
- Integrar imagen, vídeo, audio y animación de forma accesible, respetando `prefers-reduced-motion` y ofreciendo subtítulos.

## Cómo se comprueba cada objetivo

| Objetivo | Práctica | Caso | Preguntas de la autoevaluación |
| --- | --- | --- | --- |
| 1. JavaScript moderno | Práctica 1 | Caso 1 | 1 a 8 |
| 2. DOM y eventos | Prácticas 2 y 3 | Casos 2, 3 y 4 | 9 a 19 |
| 3. Asincronía, `fetch` y CORS | Prácticas 4 y 5 | Casos 5 y 6 | 20 a 31 |
| 4. Almacenamiento del cliente | Entrega 2 del proyecto | Caso 7 | 32 a 36 |
| 5. Multimedia accesible | Práctica 6 | Caso 8 | 37 a 42 |

## Antes de empezar

Necesitas la [unidad 1](../01_Documentos_Web/README.md): el árbol del documento y los formularios. Hay tres ideas que esta unidad usa y que se desarrollan después: el XSS (secuencias de comandos entre sitios) aparece en `innerHTML` y se explica en la unidad 4; las cookies y las sesiones aparecen al elegir dónde guardar datos y se explican en la unidad 4; y las transacciones aparecen solo en IndexedDB y se explican en la unidad 5. Para esta unidad basta con saber que un XSS es código ajeno que se ejecuta en tu página, que una sesión identifica a una persona entre peticiones y que una transacción agrupa operaciones que se hacen todas o ninguna.

## El recorrido

```text
   +-------------------+      +-------------------+      +-------------------+
   | 1. EL LENGUAJE    |      | 2. LA RED         |      | 3. LA INTERFAZ    |
   | DOM y eventos     | -->  | asincronia, fetch | -->  | multimedia        |
   | formularios       |      | CORS, estado      |      | componentes       |
   +-------------------+      +-------------------+      +-------------------+
```

Se recorre en ese orden porque es el orden en que se depura: primero el lenguaje y el árbol que
manipula, después lo que llega de la red y dónde se guarda, y al final lo que el usuario ve y toca.

Son ocho casos, cincuenta preguntas de autoevaluación, 72 tarjetas y seis prácticas de laboratorio. El
técnico va en dos partes para que puedas leerlo en dos bloques de trabajo.

## Los materiales

| Documento | Para qué sirve | Tiempo |
| --- | --- | --- |
| [Resumen conceptual](Guion_Conceptual.md) | Entender las siete ideas de fondo sin fricción | 20 min |
| [Resumen técnico, parte uno](Guion_Tecnico_Parte1.md) | Navegador, JavaScript, DOM, eventos y formularios | 240 min |
| [Resumen técnico, parte dos](Guion_Tecnico_Parte2.md) | Asincronía, red, almacenamiento, multimedia y componentes | 240 min |
| [Audioapuntes, parte uno](../../05_Audioapuntes/02_Guion_Audioapuntes.md) | Repasar escuchando: el navegador, el DOM y los eventos | 9 min |
| [Audioapuntes, parte dos](../../05_Audioapuntes/02_Guion_Audioapuntes_Parte2.md) | Repasar escuchando: la asincronía, la red y la multimedia | 10 min |
| [Casos prácticos resueltos](Guion_Casos.md) | Ocho casos con solución y depuración guiada | 300 min |
| [Autoevaluación](Guion_Autoevaluacion.md) | 50 preguntas con la explicación de cada error | 60 min |
| [Tarjetas de repaso](Guion_Tarjetas.md) | 72 tarjetas para repaso espaciado | 15 min por pasada |
| [Guía de laboratorio](Guion_Laboratorio.md) | Seis prácticas, una de ellas de romper CORS y arreglarlo | 6 tardes |

## Por dónde empiezo

1. Lee el conceptual de una tirada, sin apuntar nada.
2. Abre el técnico parte uno por el bloque de DOM y eventos, y escribe una lista interactiva mientras lees.
3. Escucha los audioapuntes al día siguiente, antes de seguir con el técnico parte dos.

## Antes de pasar a la siguiente unidad

- [ ] Explicas sin mirar en qué orden se ejecutan un `setTimeout`, una promesa y un clic, y por qué el bucle de eventos importa.
- [ ] Delegas un evento en una lista que cambia y justificas por qué un listener por elemento no escala.
- [ ] Depuras un fallo de CORS leyendo el preflight en la pestaña de red, sin cambiar cosas al azar.
- [ ] Escribes un formulario validado que anuncia sus errores a un lector de pantalla y sabes qué guardarías en `localStorage` y qué no.

---
[Volver al bloque](../README.md) · [Índice general](../../00_Indice/README.md)
