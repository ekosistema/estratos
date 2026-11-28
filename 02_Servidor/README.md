---
title: "Bloque servidor"
description: "Las tres unidades de la lógica que no puede vivir en el cliente: programación en servidor, acceso a datos y aplicaciones distribuidas, con 240 horas de referencia."
section: servidor
kind: bloque
order: 1
revision: 2026-11
tags:
  - servidor
  - http
  - sql
---

# Bloque servidor

```text
==============================================================
   BLOQUE 2  ·  SERVIDOR
   240 horas de referencia  ·  tres unidades
==============================================================
```

> **En una frase.** Aquí vive lo que el cliente no puede decidir: la lógica de negocio, los datos y los
> contratos con otros sistemas.

## Ficha

| Dato | Valor |
| --- | --- |
| Unidades | 4 Programación en servidor (90 h), 5 Acceso a datos (90 h), 6 Aplicaciones distribuidas (60 h) |
| Horas de referencia | 240 |
| Dueño de | HTTP, sesiones, seguridad de aplicación, SQL, transacciones, REST y OAuth |
| Depende de | Bloque cliente: el formulario que aquí se valida se escribe allí |

## Qué se aprende aquí

- Construir una aplicación con arquitectura en capas, rutas, plantillas, sesiones y permisos.
- Defenderse de XSS, CSRF, inyección y subida de ficheros, entendiendo el ataque antes que el remedio.
- Modelar una base de datos, escribir SQL que no se arrastre y leer un plan de ejecución.
- Publicar y consumir una API con contrato, errores consistentes y autenticación.

## El recorrido del bloque

```text
   4 Programacion        5 Datos                6 Distribuidas
   --------------        --------               --------------
   logica y HTTP    -->  modelo y SQL     -->   contrato y seguridad
   sesiones, permisos    transacciones          REST, OAuth, colas
        |                     |                       |
        v                     v                       v
   "esto decide"         "esto recuerda"         "esto habla con otros"
```

## Las unidades

| Unidad | Título | Horas | Materiales |
| --- | --- | --- | --- |
| 4 | Programación en servidor | 90 | [Portada](04_Programacion_Servidor/README.md) · [Conceptual](04_Programacion_Servidor/Programacion_Conceptual.md) · [Técnico 1](04_Programacion_Servidor/Programacion_Tecnico_Parte1.md) |
| 5 | Acceso a datos | 90 | [Portada](05_Acceso_Datos/README.md) · [Conceptual](05_Acceso_Datos/Datos_Conceptual.md) · [Técnico 1](05_Acceso_Datos/Datos_Tecnico_Parte1.md) |
| 6 | Aplicaciones distribuidas | 60 | [Portada](06_Aplicaciones_Distribuidas/README.md) · [Conceptual](06_Aplicaciones_Distribuidas/Distribuidas_Conceptual.md) · [Técnico](06_Aplicaciones_Distribuidas/Distribuidas_Tecnico.md) |

## Los tres errores típicos del bloque

**Confiar en el cliente.** Validar en el navegador y no en el servidor es dejar la puerta abierta con un cartel
de «no pasar».

**Modelar a ojo.** Añadir columnas sin normalizar y descubrir en el tercer mes que el mismo dato vive en cuatro
sitios y no coinciden.

**Añadir una API sin contrato.** Cambiar un campo y romper a tres consumidores que nadie sabía que existían.

## Antes de pasar al bloque implantación

- [ ] Levantas una aplicación con rutas, sesión y permisos desde cero.
- [ ] Explicas y demuestras un XSS y un CSRF, y su corrección.
- [ ] Modelas y consultas un dominio con uniones y agregación, y lees el plan de ejecución.
- [ ] Describes una API en OpenAPI y la proteges con tokens de corta vida.

---
[Volver a la portada del proyecto](../README.md) · [Índice general](../00_Indice/README.md)
