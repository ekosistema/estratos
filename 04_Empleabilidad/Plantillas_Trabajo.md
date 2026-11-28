---
title: "Plantillas de trabajo"
description: "Documentos listos para copiar y adaptar: alcance, requisitos, contrato de API, registro de incidencias, lista de entrega y README de proyecto."
section: empleabilidad
kind: plantilla
order: 30
revision: 2026-11
tags:
  - plantillas
  - documentacion
---

# Plantillas de trabajo

> **Cómo usarlas.** Cópialas a tu proyecto y rellénalas. Su valor no está en el formato sino en las
> preguntas que obligan a contestar: si una sección no aplica, escribe por qué, no la borres.

## 1. Alcance del proyecto

```text
Proyecto:
Problema que resuelve:
Usuarios (quienes son y que necesitan):
Alcance incluido (maximo 6 puntos):
Fuera de alcance (con motivo):
Criterio de exito (medible):
Riesgos principales:
Supuestos:
```

## 2. Requisitos

| ID | Requisito | Tipo | Prioridad | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| R-01 | El socio puede reservar un ejemplar disponible | Funcional | Alta | La reserva aparece en su cuenta y el ejemplar pasa a reservado |
| R-02 | El catálogo se puede usar solo con teclado | No funcional | Alta | Recorrido completo con Tab, sin trampas de foco |
| R-03 | La búsqueda responde en menos de un segundo con cien registros | No funcional | Media | Medido en el entorno de referencia |

## 3. Contrato de API

```text
Recurso: /api/libros
GET    /api/libros?q=&pagina=1&tamano=20   lista paginada
GET    /api/libros/{id}                     detalle
POST   /api/libros                          alta (rol personal)
PATCH  /api/libros/{id}                     modificación parcial
DELETE /api/libros/{id}                     baja lógica

Errores: 400 validación, 401 sin token, 403 sin permiso, 404 no existe,
         409 conflicto de estado, 429 límite de tasa.
Formato de error: { "tipo": "...", "titulo": "...", "detalle": "...", "campo": "..." }
```

## 4. Registro de incidencias

| ID | Fecha | Síntoma | Impacto | Causa | Corrección | Prevención |
| --- | --- | --- | --- | --- | --- | --- |
| I-01 | | | | | | |

En «prevención» se escribe qué prueba o alerta evita que vuelva. Sin esa columna, la incidencia vuelve.

## 5. Lista de entrega

| Comprobación | Hecho |
| --- | --- |
| El README explica qué es, cómo se ejecuta y qué falta | |
| Las variables de entorno están documentadas y no hay secretos en el repositorio | |
| Hay copia de la base de datos y se ha restaurado una vez | |
| HTTPS (protocolo de transferencia de hipertexto o HTTP sobre TLS) activo, redirección desde HTTP y cabeceras de seguridad comprobadas | |
| Accesibilidad revisada con teclado, contraste y árbol de accesibilidad | |
| Pruebas automatizadas en verde y pipeline reproducible | |
| Logs y alertas configurados con un destinatario real | |
| Documentación de operación: levantar, actualizar, revertir | |

## 6. README de proyecto

```text
# Nombre

Que es y para quien, en dos frases.

## Requisitos
Versiones exactas y como comprobarlas.

## Puesta en marcha
Tres comandos como maximo. Si hacen falta mas, hay un script.

## Estructura
Arbol de carpetas con una linea por carpeta.

## Decisiones
Enlace a docs/decisiones.md.

## Estado
Que funciona, que no y que es lo siguiente.
```

---
[Volver a la portada del bloque](README.md) · [Índice general](../00_Indice/README.md)
