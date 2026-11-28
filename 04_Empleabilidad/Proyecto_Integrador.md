---
title: "Proyecto integrador"
description: "El recorrido completo de las siete unidades en un solo proyecto: una aplicación real, accesible, con datos, API, pruebas y despliegue con HTTPS."
section: empleabilidad
kind: guia
order: 10
revision: 2026-11
tags:
  - proyecto
  - integrador
  - empleabilidad
---

# Proyecto integrador

> **En una frase.** Un proyecto, siete entregas, un despliegue: es la única forma de comprobar que sabes
> unir las piezas, porque en un trabajo real nadie te pide una unidad suelta.

Las 80 horas de prácticas de referencia se cubren aquí con un proyecto propio. No hace falta un cliente: el
enunciado sirve para cualquier dominio con usuarios, datos y permisos. Elige uno que conozcas (una
biblioteca de barrio, un club deportivo, un taller) y no lo cambies a mitad.

## El enunciado

**Una aplicación web para gestionar las reservas de una biblioteca pequeña.** Tiene un catálogo de libros,
socios con carné, préstamos con fecha de devolución y un panel de administración. Los socios consultan y
reservan desde el móvil; el personal gestiona desde el ordenador. Nada de pagos ni de correo real: se simula.

### Alcance mínimo

| Pieza | Qué debe hacer |
| --- | --- |
| Catálogo público | Buscar por título o autor, ver disponibilidad, paginar resultados |
| Ficha de libro | Datos, portada, estado de los ejemplares, botón de reserva |
| Cuenta de socio | Registro, acceso, mis préstamos, renovación si no hay lista de espera |
| Panel de personal | Alta y baja de libros, gestión de préstamos, listado con filtros |
| API (interfaz de programación de aplicaciones) | Catálogo y préstamos en JSON (notación de objetos de JavaScript), con documentación y autenticación |
| Accesibilidad | Nivel AA en las pantallas principales, navegación completa con teclado |
| Despliegue | Dominio con HTTPS (HTTP sobre seguridad de la capa de transporte o TLS), copias automáticas y registro de errores |

### Lo que se queda fuera, a propósito

Pagos, correo transaccional real, aplicación móvil nativa, recomendaciones con inteligencia artificial y
multisede. Se anotan en el alcance como «futuro» para demostrar que sabes decir que no.

## Las siete entregas

Cada entrega cierra una unidad y produce algo que se puede enseñar. No se avanza sin la anterior.

### Entrega 1 · El documento (unidad 1)

- Maqueta del catálogo y de la ficha, en HTML (lenguaje de marcado de hipertexto) y CSS (hojas de estilo en cascada), con datos inventados.
- Formulario de búsqueda y de alta de libro, accesible con teclado.
- Exportación del catálogo en XML (lenguaje de marcado extensible) bien formado, con una nota que explique qué esquema lo haría válido y qué error rompería cada cosa.
- Validación del marcado, contraste comprobado y publicación estática provisional.

**Se evalúa:** semántica correcta, cascada sin `!important`, rejilla adaptable, formulario usable y
metadatos de publicación.

### Entrega 2 · El comportamiento (unidad 2)

- Búsqueda y filtros en el cliente sobre el catálogo estático.
- Reserva con estado que sobrevive a la recarga.
- Carga de datos con `fetch` desde un JSON propio y estados de carga, vacío y error.
- Nota de una página que justifique dónde se guarda cada dato del cliente (cookie, `localStorage`, `sessionStorage` o IndexedDB) según su vida útil y su cuota.

**Se evalúa:** DOM (modelo de objetos del documento) sin reconstrucciones innecesarias, delegación de eventos, asincronía con errores
gestionados, almacenamiento elegido con criterio.

### Entrega 3 · La auditoría (unidad 3)

- Informe de accesibilidad de las pantallas hechas: hallazgos, criterio incumplido, corrección.
- Prueba de usabilidad con tres personas y cálculo de SUS (escala de usabilidad de sistemas).
- Correcciones aplicadas y verificadas con teclado y lector de pantalla.
- Borrador de declaración de accesibilidad y nota sobre qué norma obligaría al proyecto si fuera real, con lo que habría que comprobar en el texto vigente.

**Se evalúa:** auditoría con método (no solo herramienta automática), correcciones reales y plan de pruebas
con métricas.

### Entrega 4 · El servidor (unidad 4)

- Aplicación con rutas, plantillas, sesión y permisos (socio y personal).
- Formularios validados en servidor, errores consistentes y registro de actividad.
- Subida de portadas con tipo y tamaño comprobados.

**Se evalúa:** separación de responsabilidades, sesión segura, validación en servidor, XSS (secuencias de comandos entre sitios) y CSRF (falsificación de petición en sitios cruzados)
demostrados y corregidos.

### Entrega 5 · Los datos (unidad 5)

- Modelo relacional del dominio, normalizado y con integridad declarada.
- Consultas del catálogo, de préstamos y de morosidad, con índices justificados.
- Transacción de préstamo que no permite dos reservas del mismo ejemplar.
- Migraciones versionadas y datos de prueba reproducibles.

**Se evalúa:** modelo correcto, consultas legibles, plan de ejecución revisado, transacción probada con dos
sesiones simultáneas.

### Entrega 6 · La API (unidad 6)

- API REST (transferencia de estado representacional) documentada en OpenAPI: catálogo, disponibilidad y préstamos.
- Autenticación con tokens de corta vida y permisos por rol.
- Webhook simulado que avisa de una devolución, con firma y reintentos.
- Pruebas de contrato contra el contrato publicado.
- Nota de decisión de una página: qué se resuelve como recurso, qué como mensaje (cola o webhook) y qué como consulta, y qué cuesta cada elección.

**Se evalúa:** recursos bien nombrados, códigos correctos, errores consistentes, idempotencia en las
operaciones que la necesitan.

### Entrega 7 · El despliegue (unidad 7)

- Dominio propio (o subdominio gratuito) con HTTPS, redirección y cabeceras de seguridad.
- nginx como proxy inverso delante de la aplicación.
- Pipeline que prueba, construye y despliega; reversión documentada.
- Copia automática y restauración cronometrada.
- Documentación de operación: cómo se levanta, cómo se actualiza, qué alerta y a quién.

**Se evalúa:** repetibilidad del despliegue, TLS correcto, copia restaurada de verdad, documentación
suficiente para que otra persona lo opere.

## Cómo se organiza el trabajo

| Entrega | Semana de la [ruta de aprendizaje](../00_Indice/Ruta_de_aprendizaje.md) | Horas estimadas |
| --- | --- | --- |
| 1 (con el enunciado y el alcance) | 5 | 12 |
| 2 | 11 | 12 |
| 3 | 14 | 8 |
| 4 | 21 y 22 | 16 |
| 5 | 28 | 12 |
| 6 | 33 | 10 |
| 7 (con la documentación final) | 39 | 10 |

Total: 80 horas, las mismas que el módulo de prácticas de referencia. Cada entrega se hace al cerrar su
unidad, no al final del curso. Si te lleva más, no pasa nada: el número importa menos que el orden.

## Reglas del proyecto

1. **Un repositorio desde el primer día**, con `README`, `.gitignore` y commits pequeños en español.
2. **Nada de datos personales reales**, ni siquiera en pruebas. Socios inventados.
3. **Cada entrega se etiqueta** (`v1-documento`, `v2-comportamiento`...) para poder enseñar el recorrido.
4. **La documentación se escribe mientras se construye**, no al final: decisiones, dudas y deuda anotadas.
5. **Si una entrega no cierra, no se empieza la siguiente.** Es la diferencia entre aprender y acumular.

## Qué enseñas al terminar

- Un repositorio con historia y etiquetas, no un ZIP.
- Siete entregas que muestran progresión: del HTML al despliegue.
- Un informe de accesibilidad con hallazgos corregidos.
- Una API documentada y probada.
- Un despliegue con HTTPS y una restauración de copia con tiempo medido.
- Un `README` que explica qué es, cómo se ejecuta y qué falta.

Eso es un portfolio. No hace falta más.

## Autoevaluación del proyecto

| Criterio | Sí | No |
| --- | --- | --- |
| Cualquiera puede levantar el proyecto siguiendo el README | | |
| El catálogo funciona con teclado y con lector de pantalla | | |
| La validación existe en servidor, no solo en el navegador | | |
| Hay una transacción que impide el doble préstamo | | |
| La API tiene contrato y errores consistentes | | |
| El despliegue se repite con un comando | | |
| He restaurado una copia y sé cuánto tardé | | |
| Sé explicar cada decisión del proyecto en cinco minutos | | |

Si falla la última, el proyecto no está terminado: está funcionando.

---
[Volver a la portada del bloque](README.md) · [Índice general](../00_Indice/README.md)
