---
title: "Acceso a datos · Resumen conceptual"
description: "El dato sobrevive a la aplicación. Este resumen explica el modelo, las claves, la normalización, las transacciones, los índices y el acceso seguro desde el código."
section: servidor
unit: datos
unit_n: 5
kind: conceptual
order: 20
revision: 2026-11
estado: borrador
tags:
  - sql
  - modelo-relacional
  - transacciones
  - indices
  - normalizacion
  - postgresql
---

# Acceso a datos · Resumen conceptual

> **En una frase.** Los datos son lo único de la aplicación que tiene que sobrevivir a todo lo demás: al reinicio, a los cambios de código y a los errores de quien la usa. Diseñarlos bien consiste en decidir qué es verdad, quién la garantiza y cuánto cuesta consultarla.

## Por qué existe este tema

En la unidad 4 se escribe el servidor: rutas, validación y lógica. Casi todo lo que ese servidor hace acaba en una pregunta: ¿dónde queda esto? Una tienda guarda pedidos. Si los pedidos viven en una variable de Node, desaparecen al reiniciar el proceso. Si viven en un fichero que cada petición reescribe entero, dos peticiones simultáneas se pisan y uno de los pedidos se pierde sin ningún error visible.

Y si viven en una base de datos sin modelo claro, el mismo cliente aparece con tres grafías de su dirección y nadie sabe cuál es la buena. Ninguno de esos fallos es de sintaxis SQL (lenguaje de consulta estructurado). Son de modelo, de garantías y de concurrencia. Por eso este tema empieza por los conceptos y deja el DDL (lenguaje de definición de datos) y los planes de ejecución para el técnico.

## El mapa

```text
   +---------------------+     +---------------------+     +---------------------+
   | 1. DISENO           |     | 2. GARANTIAS        |     | 3. RENDIMIENTO      |
   | modelo, claves,     | --> | normalizacion,      | --> | indices, coste,     |
   | integridad          |     | transacciones       |     | plan de ejecucion   |
   +---------------------+     +---------------------+     +---------------------+
                                                                      |
                                                                      v
                                                         +---------------------+
                                                         | 4. ACCESO           |
                                                         | consulta, conexion, |
                                                         | transaccion         |
                                                         +---------------------+
```

Se recorre en ese orden porque es el orden en que las decisiones se heredan. El modelo fija qué filas pueden existir; las garantías dicen cómo se escriben sin corromperlas; el rendimiento decide cuánto cuesta leerlas; y el acceso desde el código es el único camino por el que la aplicación toca todo lo anterior. Los comportamientos que se describen (valores nulos, `WHERE` frente a `HAVING`, `UNIQUE` con varios nulos, claves foráneas y transacciones) se comprobaron el 28 de noviembre de 2026 en PostgreSQL 19.0; el detalle está en el [técnico, parte 1](Datos_Tecnico_Parte1.md) y la [parte 2](Datos_Tecnico_Parte2.md).

## Los conceptos, uno a uno

### 1. El dato como lo que sobrevive

**Intuición.** La aplicación se reinicia, se reescribe y se despliega muchas veces. Los datos tienen que seguir ahí cuando todo lo demás cambie, así que no pueden vivir dentro del proceso que cambia.

**Lo formal.** Un sistema gestor de bases de datos (SGBD) guarda los datos en disco, los protege con transacciones y los comparte entre programas. La aplicación es un cliente más: pide y escribe, pero no es la dueña de la verdad. Dos procesos de Node conectados a la misma base ven los mismos pedidos.

**Ejemplo.** Un pedido en `let pedidos = []` desaparece en el siguiente reinicio. El mismo pedido insertado en una tabla sobrevive al reinicio, al despliegue de una versión nueva y a la caída del proceso, porque nunca vivió dentro de él.

### 2. El modelo es una decisión, no un dibujo

**Intuición.** Un diagrama bonito no garantiza nada. El modelo decide qué filas pueden existir y qué preguntas son fáciles de responder y cuáles casi imposibles.

**Lo formal.** El modelo conceptual describe entidades y relaciones del problema; el lógico añade tablas, columnas y claves; el físico fija tipos concretos, índices y almacenamiento. La cardinalidad de una relación se convierte en una clave foránea, y esa clave limita lo que la aplicación puede guardar.

**Ejemplo.** En el enunciado «un pedido tiene varias líneas y cada línea pertenece a un solo pedido», la relación es uno a muchos. Guardar las líneas como columna JSON (notación de objetos de JavaScript) es posible, pero impide garantizar que el producto exista y complica sumar ventas por producto. Una tabla de líneas con clave foránea lo permite.

### 3. La clave como contrato

**Intuición.** La clave primaria dice «esta fila es esta y no otra» para siempre. Si cambia, todo lo que la apunta cambia con ella o se rompe.

**Lo formal.** Una clave candidata identifica cada fila de forma única y sin nulos; la clave primaria es la candidata elegida. Una clave foránea obliga a que el valor exista en la tabla referenciada. Una clave sustituta, un número generado por la base, es estable; una clave natural, como un email o un código de producto, tiene significado pero puede cambiar.

**Ejemplo.** Si el email del cliente es la clave primaria, cambiarlo obliga a tocar cada pedido que lo referencia, y una clave foránea sin acción de actualización lo impide. Con una clave sustituta, el cambio ocurre en una sola fila y el resto apunta al mismo identificador.

### 4. La normalización como lucha contra la redundancia

**Intuición.** Cada hecho debería vivir en un único sitio. Cuando el mismo dato está copiado en diez filas, la base tiene diez opiniones sobre él.

**Lo formal.** Las formas normales (de 1FN a 3FN y BCNF) son reglas que eliminan dependencias indeseadas entre columnas. La redundancia produce anomalías: de inserción (no puedes guardar un cliente sin pedido), de actualización (cambias la dirección en una fila y no en las demás) y de borrado (al borrar el último pedido se pierde el cliente).

**Ejemplo.** Una tabla de pedidos con `nombre_cliente` y `direccion_cliente` repetidos en cada línea convierte un cambio de dirección en una actualización masiva. Si una fila se queda sin tocar, el albarán sale con dos direcciones. Separar los clientes en su propia tabla hace que el cambio sea una sola fila.

### 5. La transacción como promesa

**Intuición.** Algunas operaciones son varias escrituras que solo tienen sentido juntas. La transacción promete que el conjunto ocurre entero o no ocurre.

**Lo formal.** Una transacción agrupa sentencias entre `BEGIN` y `COMMIT`, o las deshace con `ROLLBACK`. ACID (atomicidad, consistencia, aislamiento y durabilidad) resume la promesa: atomicidad (todo o nada), consistencia (las restricciones se cumplen al terminar), aislamiento (lo que hace una transacción no se ve a medias desde otra) y durabilidad (tras `COMMIT`, el cambio sobrevive a un corte de corriente). El aislamiento tiene niveles, porque garantizarlo del todo cuesta esperas.

**Ejemplo.** Una transferencia resta 100 de una cuenta y suma 100 a otra. Si el proceso cae entre las dos sentencias sin transacción, el dinero desaparece. Dentro de una transacción, la caída deshace la resta.

### 6. El índice como atajo con precio

**Intuición.** Un índice funciona como el índice de un libro: encontrar algo es rápido, pero el índice ocupa sitio y hay que actualizarlo cada vez que cambia el contenido.

**Lo formal.** Sin índice, el motor lee la tabla entera para cumplir un filtro. Un índice B-tree mantiene las claves ordenadas y lleva directo a un rango. Cada `INSERT`, `UPDATE` o `DELETE` debe actualizar también los índices afectados, así que más índices significan lecturas más rápidas y escrituras más lentas. El planificador decide si lo usa según la selectividad, es decir, la fracción de filas que cumple el filtro.

**Ejemplo.** Buscar un cliente por email en una tabla de un millón de filas sin índice obliga a leerla entera. Con un índice sobre `email`, la búsqueda llega en unas pocas lecturas. Un índice sobre `activo`, con dos valores casi repartidos al cincuenta por ciento, apenas ayuda: el motor prefiere leer la tabla.

### 7. El acceso desde el código

**Intuición.** La aplicación habla con la base mediante una conexión, pide con una consulta y, si varias escrituras van juntas, las envuelve en una transacción. Cada pieza tiene su error típico.

**Lo formal.** La consulta parametrizada envía la sentencia con marcadores (`$1`, `$2` en `pg`) y los valores por separado, así que el motor nunca los interpreta como SQL. La conexión es un recurso caro: se agrupa en un pool y se reutiliza en lugar de abrir una por petición. La transacción debe confirmarse o deshacerse en la misma conexión; si no, cada sentencia va por su cuenta.

**Ejemplo.** Concatenar `"... WHERE email = '" + email + "'"` permite que un email como `' OR '1'='1` devuelva todas las filas. Con `$1` y el valor en el segundo argumento, ese mismo texto se busca literalmente. Sin pool, el síntoma aparece bajo carga: PostgreSQL rechaza conexiones nuevas con «sorry, too many clients already».

## Las confusiones que cuestan horas

**Clave primaria frente a `UNIQUE`:** la primaria no admite nulos y la restricción `UNIQUE` sí admite varios; confundirlas produce un error de `NOT NULL` al insertar sin valor en la clave.

**`WHERE` frente a `HAVING`:** `WHERE` filtra filas antes de agrupar; `HAVING` filtra grupos ya agregados. Poner `sum(total) > 100` en `WHERE` da el error de que las funciones de agregación no se permiten ahí.

**`NULL` frente a cadena vacía:** `NULL` significa desconocido y `''` es un valor. `WHERE telefono = NULL` nunca es verdadero, así que la consulta devuelve cero filas aunque sepas que hay huecos.

**Vista frente a vista materializada:** la vista se recalcula en cada consulta; la materializada guarda el resultado y hay que refrescarla. El síntoma es un informe con cifras de ayer aunque los datos cambiaron hoy.

**Consulta parametrizada frente a concatenada:** la primera envía los valores aparte del SQL; la segunda los mete dentro. El síntoma de confundirlas es una consulta que se rompe con una comilla o, peor, que hace lo que el usuario escribió.

## Tres ideas que completan el cuadro

**La base es la última barrera.** Las restricciones (`NOT NULL`, `CHECK`, claves foráneas) se cumplen aunque el código tenga un fallo o alguien escriba con otra herramienta. La validación del servidor de la unidad 4 es la primera barrera; la base es la que no se salta.

**Cada índice cobra en escritura.** Rendimiento y coste se pagan en el mismo sitio: más índices, más almacenamiento y más trabajo por cada escritura. Antes de crear uno, se mide con el plan de ejecución y se pregunta qué consulta concreta lo justifica.

**Las copias y los permisos también son diseño.** Lo que se guarda necesita copias que se puedan restaurar, y quien consulta necesita solo lo que su rol permite. Una copia que nunca se ha restaurado en prueba no es una copia fiable, aunque exista el fichero.

## Conexiones

La [unidad 4](../04_Programacion_Servidor/README.md) deja al servidor con rutas, validación y lógica; este tema decide dónde termina cada dato que esa lógica produce. El hilo que comparten es el de **estado y persistencia**: lo que debe sobrevivir se guarda en un sitio con garantías, no en la memoria del proceso. La validación de la unidad 4 y las restricciones de la base son el hilo de **validación** visto desde dos capas.

La [unidad 6](../06_Aplicaciones_Distribuidas/README.md) expone esos datos a otros sistemas mediante APIs. El hilo es el de **confianza**: una API (interfaz de programación de aplicaciones) que reintenta una escritura necesita una transacción y una clave que impidan duplicar el pedido.

## Autoevaluación

1. ¿Por qué un pedido guardado en una variable de Node no cumple la función de un dato?
2. ¿Qué diferencia hay entre el modelo conceptual, el lógico y el físico?
3. ¿Por qué una clave sustituta suele ser más estable que una natural?
4. ¿Qué anomalía aparece si la dirección de un cliente está repetida en diez líneas de pedido y solo se cambia una?
5. ¿Qué garantiza la atomicidad en una transferencia entre dos cuentas?
6. ¿Por qué un índice sobre una columna con dos valores casi repartidos ayuda poco?
7. ¿Qué coste tiene añadir otro índice a una tabla con muchas escrituras?
8. ¿Qué impide que un valor escrito por un usuario se interprete como SQL en una consulta parametrizada?
9. ¿Qué pasa si las sentencias de una misma transacción se ejecutan en conexiones distintas del pool?
10. ¿Por qué `WHERE telefono = NULL` no devuelve las filas sin teléfono?
11. ¿Qué diferencia hay entre filtrar con `WHERE` y filtrar con `HAVING`?
12. ¿Qué muestra un informe construido sobre una vista materializada que no se ha refrescado?
13. ¿Por qué las restricciones de la base siguen siendo necesarias si la aplicación ya valida los datos?

## Claves

1. Porque vive en la memoria del proceso y desaparece al reiniciarlo. Un dato necesita un lugar que sobreviva al proceso, y en este material ese lugar es la base de datos.
2. El conceptual describe entidades y relaciones del problema; el lógico añade tablas y claves; el físico fija tipos, índices y almacenamiento del motor.
3. Porque no depende de un valor que el negocio puede cambiar. Un email o un código pueden cambiar; un número generado por la base no, y las claves foráneas apuntan a algo que no se mueve.
4. Es una anomalía de actualización: si una de las diez filas queda sin cambiar, la base tiene dos direcciones para el mismo cliente. La solución es una tabla de clientes.
5. Que las sentencias se confirman juntas o ninguna se aplica. Si el proceso cae a mitad, el `ROLLBACK` deshace la resta; sin transacción, el dinero queda a medias.
6. La selectividad es baja: casi todas las filas cumplen el filtro, así que leer la tabla entera es más barato que recorrer el índice y saltar de fila en fila.
7. Cada `INSERT`, `UPDATE` o `DELETE` debe actualizar ese índice, con más trabajo y más espacio. Hay que justificarlo con una consulta concreta que lo use.
8. Los valores viajan separados del texto SQL. El motor los trata como datos, aunque contengan comillas o palabras clave.
9. Cada sentencia va por su cuenta y el `COMMIT` no cubre lo hecho en otra conexión. Un fallo a mitad deja cambios a medias, que es exactamente lo que la transacción debía impedir.
10. En SQL, `NULL` no es igual a nada, ni siquiera a sí mismo. La comparación da desconocido, el filtro descarta la fila y hay que usar `IS NULL`.
11. `WHERE` filtra filas antes de agrupar y no admite funciones de agregación; `HAVING` filtra los grupos ya agregados. Un filtro sobre una suma va en `HAVING`.
12. Refleja los datos del momento del último refresco, no los actuales. Es peligroso porque el informe muestra cifras antiguas sin ningún error visible.
13. La validación de la aplicación se puede saltar: otra herramienta, una migración o un fallo del código pueden escribir filas. La base comprueba cada escritura con independencia de quien la pide.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
