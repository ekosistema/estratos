---
title: "Cuaderno de prácticas"
description: "El diario que convierte el proyecto en evidencia: qué hiciste, qué decidiste, qué falló y cuánto tardaste, con la plantilla de la memoria final."
section: empleabilidad
kind: plantilla
order: 20
revision: 2026-11
tags:
  - cuaderno
  - practicas
  - documentacion
---

# Cuaderno de prácticas

> **Para qué sirve.** Dos personas con el mismo proyecto no valen lo mismo: una sabe por qué tomó cada
> decisión y la otra no. El cuaderno es lo que marca la diferencia en una entrevista y lo que te salva
> cuando vuelves a un proyecto tres meses después.

## Cómo se lleva

Una entrada por sesión de trabajo, escrita al terminar, en cinco minutos. Si la escribes al día siguiente,
se pierde la mitad.

```text
Fecha:
Entrega en curso:
Objetivo de la sesion:
Que he hecho:
Que he decidido y por que:
Que ha fallado y como lo he encontrado:
Que he aprendido:
Siguiente paso:
Tiempo real:
```

## Registro de decisiones

Las decisiones importantes van a un fichero propio (`docs/decisiones.md`) con este formato. Es lo primero
que se lee en una revisión técnica.

| Campo | Contenido |
| --- | --- |
| Fecha | Cuándo se decidió |
| Contexto | Qué problema había que resolver |
| Opciones | Las dos o tres alternativas reales |
| Decisión | La elegida, en una frase |
| Motivo | El criterio: coste, riesgo, plazo, mantenimiento |
| Consecuencias | Qué se gana y qué se acepta perder |

## Seguimiento de la accesibilidad

Una tabla por pantalla, con el criterio, el resultado y la corrección. No vale «lo he revisado»: vale el
ratio de contraste, el criterio de WCAG (pautas de accesibilidad para el contenido web) y la herramienta.

| Pantalla | Criterio | Estado | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| Catálogo | 1.4.3 contraste | falla | 3,9 a 1 en el precio | Color del precio a 4,6 a 1 |
| Ficha | 2.1.1 teclado | pasa | Recorrido completo con Tab | |
| Alta de libro | 3.3.1 errores identificados | falla | Error solo con borde rojo | Mensaje asociado con aria-describedby |

## Memoria final

Diez páginas como máximo, con esta estructura:

1. **Qué es el proyecto** y a quién sirve, en un párrafo.
2. **Alcance**: lo que entra y lo que se deja fuera, con motivo.
3. **Arquitectura**: capas, decisiones y por qué.
4. **Datos**: modelo, normalización y consultas relevantes.
5. **API**: recursos, autenticación y errores.
6. **Accesibilidad y usabilidad**: método, hallazgos y correcciones.
7. **Despliegue y operación**: proceso, copias, monitorización.
8. **Pruebas**: qué se prueba, cómo y qué queda sin cubrir.
9. **Deuda técnica y siguiente paso**: honestidad, no catálogo de deseos.
10. **Qué haría distinto**: la pregunta que separa a quien aprendió de quien solo terminó.

## Errores que se pagan en la entrevista

- Escribir el cuaderno al final, de memoria, con todo en verde.
- Anotar solo lo que salió bien: las decisiones difíciles son la prueba de criterio.
- Confundir horas con progreso.
- No anotar el motivo de una decisión y descubrir en la revisión que no sabes defenderla.

---
[Volver a la portada del bloque](README.md) · [Índice general](../00_Indice/README.md)
