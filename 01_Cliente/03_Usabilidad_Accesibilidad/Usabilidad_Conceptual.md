---
title: "Usabilidad · Resumen conceptual"
description: "Accesibilidad y usabilidad no son una capa final de pintura: son propiedades del diseño que se miden y se prueban. Aquí se entiende por qué importan desde el principio."
section: cliente
unit: usabilidad
unit_n: 3
kind: conceptual
order: 20
revision: 2026-11
estado: borrador
tags:
  - accesibilidad
  - usabilidad
  - wcag
  - aria
  - html
  - evaluacion
---

# Usabilidad · Resumen conceptual

> **En una frase.** Una página que no puede usar toda la gente no está terminada, aunque funcione en
> la demostración. La accesibilidad nace en el marcado y se comprueba con método, no con intuición.

## Por qué existe este tema

Una persona llega al final de un trámite en línea, escribe su NIF (número de identificación fiscal) y pulsa enviar. Aparece un error en
rojo, pero el mensaje está solo en el color y en un icono sin texto, y el campo que falla no recibe el
foco. Quien navega con teclado no sabe dónde está. Quien usa un lector de pantalla oye «campo de
edición» sin etiqueta y no sabe qué pedir. Quien tiene un temblor pulsa dos veces el botón sin querer.

Ninguno de esos fallos es culpa de la persona. Son fallos del diseño, y cada uno tiene una solución
pequeña si se detecta pronto. La accesibilidad pregunta si cualquiera puede usar el resultado y tiene
norma. La usabilidad pregunta si lo puede usar bien y sin esfuerzo, y tiene método. Las dos se rompen
igual: cuando se dejan para el final.

## El mapa

```text
+-------------------+     +-------------------+     +-------------------+
| 1. BARRERA        | --> | 2. PRINCIPIOS     | --> | 3. MARCADO Y      |
| el diseno la crea,|     | POUR: cuatro      |     | FOCO: lo que el   |
| no la persona     |     | preguntas         |     | navegador ya da   |
+-------------------+     +-------------------+     +-------------------+
                                                            |
                                                            v
                                                  +-------------------+
                                                  | 4. MEDICION       |
                                                  | auditoria, teclado|
                                                  | y personas reales |
                                                  +-------------------+
```

## Los conceptos, uno a uno

### 1. La barrera está en el diseño, no en la persona

**Intuición.** Una escalera sin rampa no tiene un problema con quien va en silla de ruedas: tiene un
problema de escalera. En la web, el entorno lo escribe el equipo de desarrollo, línea a línea.

**Lo formal.** La dificultad depende de la interacción entre la persona y el producto. Una barrera se
puede localizar, medir y quitar, y por eso se habla de barreras y no de «usuarios con necesidades
especiales».

**Ejemplo.** Un campo sin etiqueta asociada se ve bien, porque el texto queda encima, pero es mudo para
el lector. Añadir `<label for="nif">NIF</label>` con el mismo `id` en el campo cuesta una línea y no
cambia el aspecto.

### 2. POUR son cuatro preguntas, no una lista de criterios

**Intuición.** Cada elemento responde a cuatro preguntas: ¿puedo percibirlo?, ¿puedo manejarlo?, ¿puedo
entenderlo?, ¿lo interpreta una tecnología de apoyo? Si la respuesta es no en cualquiera, hay barrera,
aunque el criterio concreto no esté en la lista.

**Lo formal.** WCAG (pautas de accesibilidad para el contenido web) 2.2 (W3C, 2023) agrupa sus criterios en perceptible, operable, comprensible y
robusto. Cada criterio tiene un nivel, A, AA o AAA. La conformidad que piden las normas europeas y
españolas suele ser AA, y el principio robusto exige que el marcado funcione con las tecnologías de
apoyo actuales.

**Ejemplo.** Una cifra que solo está dentro de una imagen falla perceptible. Un menú que solo se abre con
el ratón falla operable. Un error que dice «código 17» falla comprensible. Un componente propio que no
anuncia si está abierto falla robusto.

### 3. La usabilidad se mide con efectividad, eficiencia y satisfacción

**Intuición.** «Es intuitiva» no sirve de nada, porque lo intuitivo depende de quien mira. La
usabilidad se define con tres medidas observables: si la persona consigue el objetivo, cuánto le cuesta
y cómo se siente al hacerlo.

**Lo formal.** ISO (Organización Internacional de Normalización) 9241-11 (2018) la define como el grado en que usuarios concretos alcanzan objetivos
concretos con efectividad, eficiencia y satisfacción en un contexto de uso determinado. El contexto
forma parte de la definición.

**Ejemplo.** Un trámite que nueve de cada diez personas completan, pero que tarda once minutos, tiene
buena efectividad y mala eficiencia. Una pantalla que muchos abandonan por miedo a equivocarse tiene
mala satisfacción, aunque los errores registrados sean pocos.

### 4. El marcado es la primera tecnología de apoyo

**Intuición.** Antes de que llegue un lector de pantalla, un zoom o un teclado, el navegador ya ha
construido un árbol con el papel de cada parte. Esas tecnologías leen ese árbol. Lo que el marcado no
declara, para ellas no existe.

**Lo formal.** Los elementos nativos (`button`, `a`, `input`, `select`) traen papel, estado y, casi
siempre, comportamiento con teclado. Por eso la regla es usar primero el elemento nativo y añadir ARIA (aplicaciones de Internet enriquecidas accesibles)
solo si no existe equivalente.

**Ejemplo.** Un `div` con clase de botón y un `onclick` se ve como un botón, pero el lector lo anuncia
como texto. Un `button` recibe el foco, responde a Intro y Espacio y aparece en la lista de controles.
ARIA puede reconstruir eso, pero cada atributo que falta es un fallo nuevo.

### 5. El foco es un contrato con el teclado

**Intuición.** Quien navega con teclado no ve un cursor: ve el foco. Si el foco se pierde o salta a un
sitio sin sentido, para esa persona la página ha dejado de funcionar.

**Lo formal.** El orden de tabulación sigue el orden del documento, así que el orden visual y el del
marcado deben coincidir. Todo elemento interactivo recibe el foco, muestra un indicador visible y deja
salir de cualquier componente con el teclado. Quitar el contorno con `outline: none` sin sustituirlo
rompe el contrato.

**Ejemplo.** Un menú que se despliega al pasar el ratón y no al recibir foco es invisible para el teclado.
Un `outline: none` global «para que quede limpio» convierte la página en un lugar sin cursor.

### 6. La evaluación es un método, no una opinión

**Intuición.** «A mí me parece accesible» es la frase más cara de un proyecto. Quien diseñó la página
sabe lo que quiso decir, y por eso no ve lo que falla.

**Lo formal.** Una evaluación tiene protocolo: qué se mide, sobre qué muestra, con qué herramientas y
qué cuenta como fallo. Las herramientas automáticas detectan solo una parte de los problemas; el resto
exige revisión manual con teclado, con el árbol de accesibilidad y con personas reales [comprobar].

**Ejemplo.** Una herramienta no marca un enlace que dice «clic aquí», porque el código es válido. Una
persona que lo revisa con lector oye «enlace, clic aquí» cuatro veces seguidas en una lista y lo anota
como fallo de contexto, con su criterio.

## Las confusiones que cuestan horas

Accesible frente a usable: accesible es que cualquiera pueda usarlo, usable es que lo use bien; el
síntoma es una página que pasa la auditoría y falla la prueba con personas.

Cumplir WCAG frente a ser accesible: cumplir es superar los criterios comprobables, ser accesible es que
la persona lo consiga; el síntoma es una declaración de conformidad con fallos que la auditoría no vio.

ARIA frente a HTML (lenguaje de marcado de hipertexto) nativo: ARIA añade información, no comportamiento; un `role="button"` sin foco ni
teclado sigue siendo un botón roto, que se anuncia bien y no responde a Intro.

Etiqueta visible frente a `aria-label`: la etiqueta la ven todos y `aria-label` solo la oye el lector;
si dicen cosas distintas, el síntoma es un botón que dice «Buscar» en pantalla y «Enviar» al lector.

Placeholder frente a etiqueta: el placeholder desaparece al escribir y suele tener poco contraste; el
síntoma es un campo al que la persona no recuerda qué le pedía a mitad de rellenarlo.

Nivel A frente a AA: A es el mínimo y AA la conformidad habitual; el síntoma es un sitio que supera la
revisión interna con A y no supera la de conformidad [comprobar].

## Tres ideas que completan el cuadro

**Seguridad: una protección mal diseñada también es una barrera.** Un captcha que solo ofrece imágenes
excluye a quien no ve. Un temporizador de sesión que expira sin aviso expulsa a quien necesita más tiempo
para leer. La protección tiene que convivir con alternativas.

**Rendimiento: menos movimiento y menos script suelen ser más accesibles.** Una página sin animaciones
innecesarias carga antes y se comporta mejor con las tecnologías de apoyo. Respetar la preferencia de
movimiento reducido es una línea de CSS (hojas de estilo en cascada) para quien se marea con el desplazamiento.

**Coste: corregir tarde cuesta más.** Cambiar un `div` por un `button` la primera semana cuesta minutos.
Rehacer un flujo de compra entero porque el teclado no llega al final cuesta semanas, y puede acabar en
una reclamación formal.

## Conexiones

Esta unidad cierra el bloque cliente y es la dueña de la norma de accesibilidad del contenido. La
[unidad 1](../01_Documentos_Web/README.md) enseña el marcado que aquí se audita: el hilo que comparten es
la accesibilidad, el quinto de los siete. La [unidad 2](../02_Componentes_Guion/README.md) añade
componentes y formularios en el cliente, y todo eso tiene que conservar foco, nombres y estados.

Hacia delante, la validación de los formularios se repite en el servidor, y ese es el hilo de validación
que se engancha en la [unidad 4](../../02_Servidor/04_Programacion_Servidor/README.md).

## Autoevaluación

1. ¿Qué dice el modelo social de la discapacidad sobre el origen de una barrera en la web?
2. ¿Qué cuatro preguntas resumen los principios POUR (perceptible, operable, comprensible y robusto)?
3. ¿Qué tres medidas define ISO 9241-11 para la usabilidad?
4. ¿Por qué el marcado es lo primero que necesita una tecnología de apoyo?
5. Un `div` con `onclick` y clase de botón: ¿qué le falta respecto a un `button`?
6. ¿Qué pasa con el foco si se elimina `outline` sin poner nada en su lugar?
7. ¿Por qué una herramienta automática no basta para auditar una página?
8. ¿Cuándo está justificado añadir ARIA?
9. ¿Qué mide la eficiencia y en qué se diferencia de la efectividad?
10. ¿Por qué el orden de tabulación debe coincidir con el orden visual?
11. ¿Qué principio de POUR se incumple con un captcha que solo ofrece imágenes?
12. ¿Por qué el contexto de uso forma parte de la definición de usabilidad?
13. ¿Qué diferencia hay entre cumplir un nivel A y cumplir AA?

## Claves

1. Que el fallo está en el entorno que se diseña: la barrera se localiza y se quita.
2. Perceptible, operable, comprensible y robusto, cada uno como pregunta sobre el elemento.
3. Efectividad, eficiencia y satisfacción, medidas en un contexto de uso concreto.
4. Porque el navegador construye con él el árbol de accesibilidad, y los lectores leen ese árbol.
5. El papel de botón, el foco, la respuesta a Intro y Espacio y su presencia en la lista de controles.
6. El teclado pierde la pista del foco y nadie sabe qué va a activar.
7. Porque detecta solo una parte de los problemas y no juzga si una etiqueta tiene sentido.
8. Cuando no existe un elemento nativo equivalente; si el nativo sirve, ARIA añade una fuente que mantener.
9. La eficiencia mide el esfuerzo; la efectividad, si se logra. Una tarea puede lograrse con mucho esfuerzo.
10. Porque la tabulación recorre el documento, no la pantalla: si no coinciden, el foco salta sin sentido.
11. Perceptible: la información llega solo por la imagen y quien no la ve no tiene alternativa.
12. Porque la misma pantalla es usable o no según el dispositivo, la luz y quien la usa.
13. A es el mínimo y AA añade criterios de la conformidad habitual [comprobar].

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
