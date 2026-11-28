---
title: "Implantación, verificación y documentación"
description: "Cómo llega una aplicación a internet y se mantiene allí: dominio, HTTPS, servidor reforzado, despliegue sin caídas, copias probadas, monitorización y documentación que otro pueda seguir."
section: implantacion
unit: despliegue
unit_n: 7
kind: portada
order: 10
revision: 2026-11
estado: borrador
tags:
  - linux
  - tls
  - nginx
  - docker
  - git
---

# Implantación, verificación y documentación

> **Bloque implantación · unidad 7 de 7 · 90 horas de referencia**

**En una frase.** Una aplicación no está terminada hasta que alguien la usa desde fuera, con HTTPS (HTTP sobre seguridad de la capa de transporte o TLS), sin caídas al actualizarla y con una copia de seguridad que se ha probado a restaurar; esta unidad enseña a dejarla así y a poder demostrarlo.

## Qué te llevas de aquí

- Publicar un sitio con dominio propio y HTTPS, comprobar el certificado y las cabeceras de seguridad con `curl -I` y dejar la renovación del certificado automatizada.
- Configurar nginx para servir ficheros estáticos y como proxy inverso, y diagnosticar un 502 leyendo el registro de errores en lugar de adivinar.
- Desplegar una aplicación con base de datos y migraciones, con una versión anterior lista para volver atrás.
- Medir cuánto tarda en restaurarse una copia de seguridad, y saber que una copia que nunca se ha restaurado no cuenta como copia.
- Leer un informe de prueba de carga en percentiles y decir qué conclusión se puede sacar y cuál no.

## Cómo se comprueba cada objetivo

| Objetivo | Práctica | Caso | Preguntas de la autoevaluación |
| --- | --- | --- | --- |
| 1. Dominio, HTTPS y cabeceras de seguridad | Prácticas 1 y 3 | Casos 1 y 3 | 1 a 7 y 21 a 27 |
| 2. nginx como servidor y proxy inverso | Práctica 2 | Caso 2 | 14 a 20 |
| 3. Despliegue con base de datos y vuelta atrás | Práctica 4 | Caso 4 | 28 a 33 |
| 4. Restauración de una copia medida | Práctica 5 | Caso 5 | 34 a 36 |
| 5. Informe de carga en percentiles | Práctica 6 | Caso 6 | 38 y 45 |

## Antes de empezar

Necesitas todas las unidades anteriores. Es la que más usa de las otras: HTTP y cookies de la [unidad 4](../../02_Servidor/04_Programacion_Servidor/README.md), PostgreSQL y migraciones de la [unidad 5](../../02_Servidor/05_Acceso_Datos/README.md), y API y firma de la [unidad 6](../../02_Servidor/06_Aplicaciones_Distribuidas/README.md). Aquí se explican Docker, nginx, TLS, DNS y CI/CD, que las unidades anteriores solo mencionan.

## El recorrido

```text
   +-------------------+      +-------------------+      +-------------------+
   | 1. LA FRONTERA    |      | 2. EL ENTORNO     |      | 3. LA OPERACION   |
   | red, DNS, TLS     |      | servidor, nginx   |      | copias, pruebas   |
   | certificados      | -->  | despliegue, BD    | -->  | registros, carga  |
   | intranet, DMZ     |      | secretos, SSH     |      | documentacion     |
   +-------------------+      +-------------------+      +-------------------+
```

Se recorre en ese orden porque es el orden en que las cosas fallan: primero llega la petición, después
la aplicación la atiende y, con el tiempo, lo que falla es lo que nadie copió, midió o documentó.

## Los materiales

| Documento | Para qué sirve | Tiempo |
| --- | --- | --- |
| [Resumen conceptual](Despliegue_Conceptual.md) | Entender por qué se publica como se publica | 15 min |
| [Resumen técnico, parte uno](Despliegue_Tecnico_Parte1.md) | Internet, Linux, servidores web y arquitecturas de despliegue | 2 h |
| [Resumen técnico, parte dos](Despliegue_Tecnico_Parte2.md) | TLS, refuerzo, despliegue, contenedores, copias, carga, Git y documentación | 2 h |
| [Audioapuntes, parte uno](../../05_Audioapuntes/07_Despliegue_Audioapuntes.md) | Repasar escuchando: los nombres, la red y el sistema operativo | 11 min |
| [Audioapuntes, parte dos](../../05_Audioapuntes/07_Despliegue_Audioapuntes_Parte2.md) | Repasar escuchando: certificados, despliegue, copias y monitorización | 11 min |
| [Casos prácticos resueltos](Despliegue_Casos.md) | 8 casos con solución y rúbrica de diez puntos | unas 4 h [orientativo] |
| [Autoevaluación](Despliegue_Autoevaluacion.md) | 50 preguntas con la explicación de cada error | 1 h [orientativo] |
| [Tarjetas de repaso](Despliegue_Tarjetas.md) | 72 tarjetas para repaso espaciado | 15 min por pasada |
| [Guía de laboratorio](Despliegue_Laboratorio.md) | 6 prácticas con herramientas gratuitas, en un Linux de contenedor o máquina virtual | 6 tardes [orientativo] |

Las 90 horas oficiales no son horas de este material: la guía cubre en torno al 40 por ciento de ellas
con texto guiado. El resto es práctica propia, que la guía propone en el laboratorio y en el proyecto
integrador.

## Por dónde empiezo

1. Lee el conceptual de una tirada, sin apuntar nada.
2. Levanta un servidor de prueba, una máquina virtual o un contenedor Linux con nginx sirviendo una página
   estática, y abre la parte uno del técnico mientras la configuras. No sigas hasta que `curl -i` te
   devuelva la respuesta que esperas.
3. Al día siguiente, haz el laboratorio 1 (sistema de nombres de dominio o DNS y HTTP a mano con `dig`) antes de volver al técnico
   y `curl -i`.

## Antes de pasar a la siguiente unidad

Esta es la última unidad. Lo que sigue es el [proyecto integrador](../../04_Empleabilidad/Proyecto_Integrador.md),
que recorre las siete unidades de punta a punta.

- [ ] Publicas una página estática con dominio y HTTPS, y puedes enseñar la salida de `curl -I` con sus cabeceras de seguridad.
- [ ] Restauras una copia de tu base de datos en otro sitio y anotas cuánto tardó.
- [ ] Explicas qué despliegue elegirías para tu aplicación, con su coste aproximado y su riesgo principal.

---
[Volver al bloque](../README.md) · [Índice general](../../00_Indice/README.md)
