---
title: "Aplicaciones web distribuidas y servicios"
description: "Cómo se comunican varias aplicaciones sin romperse: contratos REST, reintentos e idempotencia, OAuth con PKCE, webhooks firmados y tiempo real, con sus legados."
section: servidor
unit: distribuidas
unit_n: 6
kind: portada
order: 10
revision: 2026-11
estado: borrador
tags:
  - api
  - http
  - rest
  - portada
---

# Aplicaciones web distribuidas y servicios

> **Bloque servidor · unidad 6 de 7 · 60 horas de referencia**

**En una frase.** Tu aplicación ya no vive sola: habla con otros servicios por red, y la red falla, tarda y reintenta; esta unidad enseña a diseñar esa conversación para que no se rompa ni duplique una operación.

## Qué te llevas de aquí

- Diseñar los recursos y el contrato de una API (interfaz de programación de aplicaciones) a partir de un enunciado: nombres, verbos, códigos de estado, errores en formato problem details y versionado.
- Elegir entre recurso, mensaje, consulta, RPC (llamada a procedimiento remoto) y GraphQL nombrando el coste de la opción elegida y un caso donde sería mala elección.
- Explicar el flujo de código con PKCE (clave de prueba para el intercambio de código) de OAuth 2.0 y OIDC paso a paso, con los tokens que se intercambian, y decir qué no debe ir dentro de un JWT (token web de JSON).
- Diseñar un webhook con verificación de firma, reintentos con retroceso exponencial e idempotencia, de forma que un reenvío no duplique un cobro.
- Leer un WSDL (lenguaje de descripción de servicios web) y una descripción OpenAPI, y decidir cuándo basta WebSocket o los eventos enviados por el servidor.

## Cómo se comprueba cada objetivo

| Objetivo | Práctica | Caso | Preguntas de la autoevaluación |
| --- | --- | --- | --- |
| 1. Recursos y contrato de una API | Prácticas 1 y 2 | Casos 1, 2 y 3 | 1 a 10 |
| 2. Recurso, mensaje, consulta, RPC o GraphQL | Entrega 6 del proyecto | Caso 6 | 13, 22 y 27 |
| 3. Flujo de código con PKCE, OAuth y OIDC | Práctica 3 | Caso 4 | 14 a 19 |
| 4. Webhook con firma, reintentos e idempotencia | Práctica 4 | Caso 5 | 20, 23, 24 y 28 |
| 5. WSDL, OpenAPI y cuándo basta WebSocket | Prácticas 1 y 5 | Caso 7 | 11, 12 y 30 a 34 |

## Antes de empezar

Necesitas la [unidad 4](../04_Programacion_Servidor/README.md) (HTTP, cookies, sesiones y seguridad del servidor) y la [unidad 5](../05_Acceso_Datos/README.md) (transacciones: la idempotencia y las sagas dependen de ellas). Usa también `fetch` y CORS de la unidad 2. TLS (seguridad de la capa de transporte) se menciona como requisito de todo servicio y se explica en la [unidad 7](../../03_Implantacion/07_Despliegue_Operacion/README.md). Aquí basta con saber que cifra el canal y que identifica al servidor.

## El recorrido

```text
   +-------------------+      +-------------------+      +-------------------+
   | 1. EL CONTRATO    |      | 2. LA CONFIANZA   |      | 3. LA INTEGRACION |
   | recurso, mensaje  | -->  | OAuth, PKCE, JWT, | -->  | colas, webhooks,  |
   | o consulta, REST  |      | firma, tiempo     |      | reintentos,       |
   | OpenAPI           |      | real              |      | pruebas de        |
   |                   |      |                   |      | contrato          |
   +-------------------+      +-------------------+      +-------------------+
```

Se recorre en ese orden porque es el orden en que se decide: primero qué se ofrece y con qué forma, después quién puede pedirlo, y al final cómo se conectan los sistemas sin que una caída los arrastre.

## Los materiales

| Documento | Para qué sirve | Tiempo |
| --- | --- | --- |
| [Resumen conceptual](Distribuidas_Conceptual.md) | Entender las ideas sin fricción | 15 min |
| [Resumen técnico](Distribuidas_Tecnico.md) | Contratos, REST (transferencia de estado representacional), seguridad de servicios e integración, con decisiones | 120 min |
| [Audioapuntes, parte uno](../../05_Audioapuntes/06_Distribuidas_Audioapuntes.md) | Repasar escuchando: el contrato, la latencia y la idempotencia | 9 min |
| [Audioapuntes, parte dos](../../05_Audioapuntes/06_Distribuidas_Audioapuntes_Parte2.md) | Repasar escuchando: recursos, autorización, colas y tiempo real | 11 min |
| [Casos prácticos resueltos](Distribuidas_Casos.md) | Siete casos con solución y rúbrica de diez puntos | 120 min |
| [Autoevaluación](Distribuidas_Autoevaluacion.md) | 40 preguntas con la explicación de cada error | 45 min |
| [Tarjetas de repaso](Distribuidas_Tarjetas.md) | 60 tarjetas para repaso espaciado | 15 min por pasada |
| [Guía de laboratorio](Distribuidas_Laboratorio.md) | Cinco prácticas, una de ellas de romper y arreglar | 5 tardes |

## Por dónde empiezo

1. Lee el conceptual de una tirada, sin apuntar nada.
2. Abre el técnico por la parte de contratos REST y escribe la especificación OpenAPI de un recurso propio mientras lees.
3. Escucha los audioapuntes al día siguiente, antes de volver al técnico y a los casos.

## Antes de pasar a la siguiente unidad

- [ ] Describes el contrato de un recurso propio con OpenAPI y explicas por qué un caso pide recurso, mensaje o consulta.
- [ ] Recorres el flujo de código con PKCE indicando qué token se intercambia en cada paso y quién demuestra qué a quién.
- [ ] Diseñas un webhook con firma, reintentos e idempotencia, y dices qué ocurre si la misma entrega llega dos veces.

---
[Volver al bloque](../README.md) · [Índice general](../../00_Indice/README.md)
