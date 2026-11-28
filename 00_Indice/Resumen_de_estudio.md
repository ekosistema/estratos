---
title: "Resumen de estudio"
description: "La idea, los conceptos y las confusiones de las siete unidades en una sola lectura, construida a partir de los resúmenes conceptuales de cada una."
section: indice
kind: guia
order: 30
revision: 2026-11
tags:
  - resumen
  - repaso
---

# Resumen de estudio

> **Cómo usarlo.** Es la versión de una hora de todo el material: la idea de cada unidad, los conceptos que
> la sostienen y las confusiones que cuestan horas. No sustituye a nada: sirve para repasar antes de una
> sesión y para comprobar qué unidades dominas y cuáles no. Está construido a partir de los conceptuales,
> así que si algo no aparece aquí, está allí.

## Las siete unidades, de un vistazo

| Unidad | Idea | Material |
| --- | --- | --- |
| 1 | **Documentos web**<br><sub>Antes de que exista una aplicación hay un documento: una estructura con significado que el navegador interpreta y que un lector de pantalla puede...</sub> | [Portada](../01_Cliente/01_Documentos_Web/README.md) |
| 2 | **Componentes y multimedia**<br><sub>El código de una página no corre en el vacío: corre dentro de un entorno que ya tiene documento, red, almacenamiento y reglas de seguridad</sub> | [Portada](../01_Cliente/02_Componentes_Guion/README.md) |
| 3 | **Usabilidad y accesibilidad**<br><sub>Una página que no puede usar toda la gente no está terminada, aunque funcione en la demostración</sub> | [Portada](../01_Cliente/03_Usabilidad_Accesibilidad/README.md) |
| 4 | **Programación en servidor**<br><sub>El navegador pide y el servidor decide</sub> | [Portada](../02_Servidor/04_Programacion_Servidor/README.md) |
| 5 | **Acceso a datos**<br><sub>Los datos son lo único de la aplicación que tiene que sobrevivir a todo lo demás: al reinicio, a los cambios de código y a los errores de quien la usa</sub> | [Portada](../02_Servidor/05_Acceso_Datos/README.md) |
| 6 | **Aplicaciones distribuidas**<br><sub>Cuando tu aplicación habla con otros sistemas, hereda sus retrasos, sus caídas y su falta de memoria</sub> | [Portada](../02_Servidor/06_Aplicaciones_Distribuidas/README.md) |
| 7 | **Despliegue y operación**<br><sub>Desplegar no es copiar ficheros a un servidor</sub> | [Portada](../03_Implantacion/07_Despliegue_Operacion/README.md) |

## 1. Documentos web · 60 h de referencia

**La idea.** Antes de que exista una aplicación hay un documento: una estructura con significado que el navegador interpreta y que un lector de pantalla puede recorrer. Si esa base está mal, ninguna capa posterior lo arregla.

**Los conceptos que la sostienen.**

1. Un documento es un árbol, no una lista de líneas
2. La semántica es la interfaz de los demás
3. HTML (lenguaje de marcado de hipertexto) estructura, CSS (hojas de estilo en cascada) presenta, y no se mezclan
4. La cascada es un algoritmo, no una intuición
5. Todo es una caja, y la caja tiene cuatro capas
6. Del flujo normal a Flexbox y Grid
7. Adaptable no es «móvil y escritorio»
8. Un documento se publica, y publicar tiene reglas

**Confusiones que cuestan horas.** Etiqueta frente a elemento.; Clase frente a identificador.; `display: none` frente a `visibility: hidden`.; Ancho frente a tamaño real.; `alt` frente a `title`.; Diseño adaptable frente a versión móvil.; Validar frente a comprobar..

## 2. Componentes y multimedia · 90 h de referencia

**La idea.** El código de una página no corre en el vacío: corre dentro de un entorno que ya tiene documento, red, almacenamiento y reglas de seguridad. Entender ese entorno antes que la sintaxis es lo que separa un script que funciona en tu ordenador de una interfaz que funciona en el móvil de cualquiera.

**Los conceptos que la sostienen.**

1. El navegador como entorno de programación
2. El DOM (modelo de objetos del documento) como estructura viva
3. El evento como contrato
4. La asincronía como norma
5. El estado y dónde vive
6. El componente como unidad reutilizable
7. El rendimiento del cliente: lo que bajas y lo que ejecutas

**Confusiones que cuestan horas.** `==` frente a `===`.; `let` y `const` frente a `var`.; `map` frente a `forEach`.; `target` frente a `currentTarget`.; `fetch` que falla frente a respuesta con error.; Promesa frente a temporizador.; `localStorage` frente a `sessionStorage`..

## 3. Usabilidad y accesibilidad · 30 h de referencia

**La idea.** Una página que no puede usar toda la gente no está terminada, aunque funcione en la demostración. La accesibilidad nace en el marcado y se comprueba con método, no con intuición.

**Los conceptos que la sostienen.**

1. La barrera está en el diseño, no en la persona
2. POUR (perceptible, operable, comprensible y robusto) son cuatro preguntas, no una lista de criterios
3. La usabilidad se mide con efectividad, eficiencia y satisfacción
4. El marcado es la primera tecnología de apoyo
5. El foco es un contrato con el teclado
6. La evaluación es un método, no una opinión

## 4. Programación en servidor · 90 h de referencia

**La idea.** El navegador pide y el servidor decide. Quién eres, qué puedes hacer, qué se cobra y qué queda guardado se resuelve en un sitio que quien usa la página no controla.

**Los conceptos que la sostienen.**

1. El servidor como guardián
2. HTTP (protocolo de transferencia de hipertexto) como contrato
3. El estado y sus tres sitios
4. La frontera de confianza
5. El ciclo petición-respuesta en capas
6. El fallo como estado normal
7. La configuración por entorno

**Confusiones que cuestan horas.** Identificación, autenticación y autorización:; 401 frente a 403:; Validación en cliente frente a validación en servidor:; Cookie frente a sesión:; Cifrado frente a hash:; Error de la aplicación frente a fallo de la infraestructura:.

## 5. Acceso a datos · 90 h de referencia

**La idea.** Los datos son lo único de la aplicación que tiene que sobrevivir a todo lo demás: al reinicio, a los cambios de código y a los errores de quien la usa. Diseñarlos bien consiste en decidir qué es verdad, quién la garantiza y cuánto cuesta consultarla.

**Los conceptos que la sostienen.**

1. El dato como lo que sobrevive
2. El modelo es una decisión, no un dibujo
3. La clave como contrato
4. La normalización como lucha contra la redundancia
5. La transacción como promesa
6. El índice como atajo con precio
7. El acceso desde el código

**Confusiones que cuestan horas.** Clave primaria frente a `UNIQUE`:; `WHERE` frente a `HAVING`:; `NULL` frente a cadena vacía:; Vista frente a vista materializada:; Consulta parametrizada frente a concatenada:.

## 6. Aplicaciones distribuidas · 60 h de referencia

**La idea.** Cuando tu aplicación habla con otros sistemas, hereda sus retrasos, sus caídas y su falta de memoria. Diseñar el contrato, los reintentos y la idempotencia antes que el código es lo que impide que un fallo de red se convierta en un cobro duplicado.

**Los conceptos que la sostienen.**

1. Tu aplicación no está sola
2. El contrato antes que la tecnología
3. La red falla y hay que diseñar para el reintento
4. Quién llama y en nombre de quién
5. La latencia como presupuesto
6. Lo que no se puede deshacer: idempotencia

**Confusiones que cuestan horas.** Recurso frente a mensaje:; Tiempo de espera frente a fallo:; Error del cliente frente a error del servidor:; Autenticación frente a autorización:; Seguro frente a idempotente:; Síncrono frente a asíncrono:.

## 7. Despliegue y operación · 90 h de referencia

**La idea.** Desplegar no es copiar ficheros a un servidor. Es poner un nombre, una frontera, una identidad verificable y una forma de recuperarse, todo ello delante de usuarios que no van a esperar.

**Los conceptos que la sostienen.**

1. Publicar es asumir el fallo
2. El nombre y la ruta
3. La frontera: intranet, extranet e internet
4. El certificado como identidad verificable
5. El entorno como contrato
6. Lo que no se puede reconstruir: copias y restauración
7. Lo que no se mide no se opera

**Confusiones que cuestan horas.** Registro A frente a CNAME (nombre canónico):; Copia frente a replicación:; Cortafuegos frente a VPN (red privada virtual):; Monitorizar frente a alertar:; Entorno frente a configuración:.

## Cómo repasar con esto

1. Lee la idea de la unidad en voz alta y explica qué problema resuelve.
2. Recita los conceptos sin mirar. Los que no salgan son los que hay que releer.
3. Repasa las confusiones: son los distractores de cualquier conversación técnica.
4. Vuelve al conceptual de la unidad que falle y, si hace falta, a sus casos.

---
[Volver a la portada del proyecto](../README.md) · [Índice general](README.md)
