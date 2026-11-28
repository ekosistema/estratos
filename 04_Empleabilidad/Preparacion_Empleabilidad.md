---
title: "Preparación y empleabilidad"
description: "Cómo presentar el trabajo: portfolio, CV técnico, entrevistas, prueba práctica, inglés técnico y las convenciones que se esperan en un equipo."
section: empleabilidad
kind: guia
order: 40
revision: 2026-11
tags:
  - empleabilidad
  - entrevistas
  - portfolio
---

# Preparación y empleabilidad

> **En una frase.** El trabajo no se consigue por saber más, sino por demostrar lo que sabes con algo que
> se puede abrir, ejecutar y explicar.

## El portfolio mínimo

Tres piezas bastan, si están bien:

1. **El proyecto integrador desplegado**, con HTTPS (protocolo de transferencia de hipertexto o HTTP sobre TLS) y un README que permita levantarlo.
2. **Un caso de depuración** contado como historia: síntoma, hipótesis, prueba, causa, corrección.
3. **Un informe de accesibilidad** con hallazgos reales y correcciones medidas.

Lo que resta puntos: veinte repositorios a medio hacer, un clon de un tutorial y capturas sin enlace.

## CV técnico

| Sección | Qué va | Qué no va |
| --- | --- | --- |
| Perfil | Dos líneas: qué haces y con qué | «Apasionado por la tecnología» |
| Proyectos | Nombre, problema, tecnologías, enlace, tu papel | Lista de tecnologías sin contexto |
| Experiencia | Resultados medibles («reduje el tiempo de carga de 4 a 1,2 segundos») | Tareas genéricas |
| Formación | La que sea verificable | Cursos sin fecha ni entidad |
| Extras | Inglés, accesibilidad, docencia | Nivel de una herramienta que no usarías |

## La entrevista técnica

Suele tener cuatro partes. Prepáralas por separado.

**1. Conversación sobre el proyecto.** Te piden que expliques uno. Estructura: problema, decisión, resultado.
Si no puedes decir por qué elegiste una base de datos, no lo elegiste tú.

**2. Preguntas de fundamentos.** HTTP, estado, sesiones, índices, transacciones, cascada, eventos,
accesibilidad. Respuestas cortas y con ejemplo. Si no lo sabes, dilo y explica cómo lo averiguarías.

**3. Prueba práctica.** Suele ser un ejercicio pequeño con navegador y editor. Lo que miran: si lees el
enunciado entero, si preguntas lo que falta, si pruebas antes de decir que está, si el código se entiende.

**4. Cierre.** Pregunta por el equipo, el proceso de revisión, cómo se despliega y cómo se mide el éxito.
Son las preguntas que separan a quien quiere un trabajo de quien quiere ese trabajo.

## La prueba práctica

- Repite el enunciado en voz alta con tus palabras antes de empezar.
- Pregunta por los casos límite: vacío, error, dato enorme, permiso denegado.
- Escribe primero la versión simple que funciona y luego mejora.
- Deja un comentario donde sepas que hay una carencia y por qué no la resuelves ahora.
- Al terminar, di qué probarías si tuvieras veinte minutos más.

## Inglés técnico

No hace falta hablar con fluidez para trabajar: hace falta leer documentación y escribir mensajes claros.

| Situación | Fórmula útil |
| --- | --- |
| Leer una especificación | Ve directamente a «Syntax», «Examples» y «Exceptions» |
| Preguntar en un foro | Versión, qué esperabas, qué obtuviste, qué probaste, código mínimo |
| Mensaje de commit | Verbo en imperativo y en inglés si el equipo lo usa: «Fix null check in session guard» |
| Documentación que escribes | Frases cortas, ejemplos ejecutables, sin adjetivos |

## Convenciones de equipo que se esperan

- Ramas cortas, commits pequeños, mensajes en imperativo.
- Revisión de código antes de fusionar, con comentarios sobre el código, no sobre la persona.
- Nunca secretos en el repositorio; variables de entorno y un fichero de ejemplo.
- Un README que se pueda seguir sin preguntar.
- Pruebas para lo que puede romperse en silencio.
- Registro de decisiones para lo que no se deduce leyendo el código.

## Negociación básica

Antes de hablar de cifras: investiga el rango del mercado para tu perfil y tu ciudad, y llega con un número
y un motivo. Pregunta por el rango del puesto antes de dar el tuyo. Negocia el conjunto (salario, formación,
flexibilidad, revisión a los seis meses), no solo la cifra.

---
[Volver a la portada del bloque](README.md) · [Índice general](../00_Indice/README.md)
