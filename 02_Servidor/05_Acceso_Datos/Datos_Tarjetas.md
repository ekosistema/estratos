---
title: "Acceso a datos · Tarjetas de repaso"
description: "Setenta y dos tarjetas de repaso sobre modelado, SQL, transacciones, índices, acceso desde Node y formatos. Úsalas para repasar los conceptos clave antes de la autoevaluación."
section: servidor
unit: datos
unit_n: 5
kind: tarjetas
order: 70
revision: 2026-11
estado: borrador
tags:
  - sql
  - modelo-relacional
  - transacciones
  - tarjetas
---

# Acceso a datos · Tarjetas de repaso

Tapa la columna de respuesta, contesta en voz alta y compara después.

**Calendario.** Marca como fallada toda tarjeta en la que dudes, aunque reconozcas la respuesta al leerla. Repasa las falladas de cada sesión a 1, 3, 7 y 14 días, según el [calendario de repaso](../../00_Indice/Ruta_de_aprendizaje.md), y si fallas una, vuelve a empezar por el día 1.

## Modelo y claves

| Pregunta | Respuesta |
| --- | --- |
| ¿Cuándo se convierte algo en una entidad? | Cuando es un objeto del dominio sobre el que quieres guardar datos, como cliente, pedido o producto. |
| ¿Por qué conviene nombrar las relaciones con verbos? | Porque la relación describe una acción entre entidades y el diagrama se lee como una frase, como «cliente realiza pedido». |
| ¿Cuándo usar una clave primaria compuesta? | Cuando ninguna columna identifica sola la fila y sí la combinación de dos o más, como en las líneas de un pedido. |
| ¿Qué es una clave candidata? | Cada conjunto mínimo de columnas que identifica una fila sin repetirse; de las candidatas se elige una como clave primaria. |
| ¿Cuándo conviene una clave sustituta? | Cuando la clave natural es larga, cambia con el tiempo o no existe de forma fiable, como un número generado por secuencia. |
| ¿Por qué una clave foránea protege la integridad referencial? | Porque impide guardar un valor que apunta a una fila que no existe en la tabla padre. |
| ¿Qué es la cardinalidad uno a muchos? | Una fila de la tabla padre se relaciona con varias filas de la tabla hija, y la clave foránea va en la hija. |
| ¿Cuándo hace falta una tabla intermedia? | Cuando la relación es de muchos a muchos, porque las dos claves foráneas juntas forman su clave primaria. |
| ¿Por qué el modelo lógico no depende todavía del motor? | Porque define tablas, columnas y claves sin fijar tipos concretos ni índices, y así se puede discutir antes de elegir tecnología. |

## Normalización

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué normalizar una tabla? | Para que cada dato viva en un único sitio y una actualización no deje copias contradictorias. |
| ¿Qué exige la primera forma normal? | Que cada columna guarde un único valor y que no haya grupos repetidos, como varias etiquetas dentro de una misma celda. |
| ¿Cuándo aparece una dependencia parcial? | Cuando parte de una clave compuesta determina un atributo, y eso impide cumplir la segunda forma normal. |
| ¿Qué viola la tercera forma normal? | Una dependencia transitiva: un atributo que no es clave depende de otro atributo que tampoco lo es, como código postal y ciudad. |
| ¿Cuándo basta la tercera forma normal y cuándo hace falta BCNF (forma normal de Boyce-Codd)? | Hace falta BCNF, la forma normal de Boyce-Codd, cuando un determinante de una dependencia funcional no es clave candidata. |
| ¿Por qué puede ser correcta la desnormalización? | Porque reduce uniones en una consulta crítica, siempre que la copia redundante tenga reglas explícitas para mantenerla. |
| ¿Qué es una anomalía de actualización? | Un cambio que debía aplicarse en varias filas y se aplica solo en algunas, dejando datos contradictorios. |
| ¿Qué es una anomalía de borrado? | Eliminar una fila arrastra datos que no debían perderse, como borrar el último pedido de un cliente y perder también sus datos. |
| ¿Por qué no basta comprobar una dependencia con unos cuantos datos? | Porque una muestra puede cumplir una regla por casualidad; la dependencia la fija el significado del negocio y hay que confirmarla con quien conoce el dominio. |

## DDL y DML

| Pregunta | Respuesta |
| --- | --- |
| ¿Qué hace CREATE TABLE? | Crea una tabla con sus columnas, tipos y restricciones; falla si ya existe, salvo que se use IF NOT EXISTS. |
| ¿Cuándo usar ALTER TABLE en vez de recrear la tabla? | Cuando ya hay datos, porque ALTER cambia la estructura sin perder las filas existentes. |
| ¿Qué hace DROP TABLE con las claves foráneas que la referencian? | Falla si existen dependencias; con CASCADE elimina también esas restricciones y las vistas que dependen de ella, pero no las filas de las otras tablas. |
| ¿Por qué CHECK protege mejor que validar solo en la aplicación? | Porque la base de datos rechaza el dato aunque llegue por otra vía, como una migración o un script manual. |
| ¿Cuándo usar UNIQUE en lugar de PRIMARY KEY? | Cuando el valor debe ser único pero no identifica la fila principal, como un correo electrónico; cada tabla tiene una sola clave primaria. |
| ¿Qué hace ON DELETE CASCADE? | Borra las filas hijas cuando se borra la fila padre a la que referencian. |
| ¿Cuándo conviene impedir el borrado del padre? | Cuando borrar el padre no debe llevarse a sus hijos en silencio, como un cliente que tiene pedidos. |
| ¿Por qué RETURNING ahorra una consulta extra? | Porque devuelve las filas afectadas o generadas por INSERT, UPDATE o DELETE en la misma sentencia, por ejemplo el id asignado. |
| ¿Por qué es peligroso un UPDATE sin WHERE? | Porque modifica todas las filas de la tabla sin avisar, aunque solo se quisiera cambiar una parte. |

## Consultas y uniones

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué WHERE no devuelve filas con NULL en una comparación con igualdad? | Porque comparar con NULL da desconocido, no verdadero, y WHERE solo conserva las filas que dan verdadero. |
| ¿Qué es la lógica de tres valores? | Cada comparación puede dar verdadero, falso o desconocido, y AND, OR y NOT trabajan con esos tres valores. |
| ¿Cuándo usar IS NULL en vez de = NULL? | Siempre que quieras comprobar si falta un valor, porque = NULL nunca da verdadero. |
| ¿Por qué hace falta ORDER BY al usar LIMIT? | Porque sin orden explícito no hay garantía de qué filas salen primero, y LIMIT devolvería filas arbitrarias. |
| ¿Qué hace INNER JOIN? | Devuelve solo las combinaciones de filas que cumplen la condición en las dos tablas. |
| ¿Cuándo usar LEFT JOIN? | Cuando quieres todas las filas de la tabla izquierda aunque no tengan pareja, como clientes sin pedidos. |
| ¿Por qué un filtro sobre la tabla derecha en WHERE rompe un LEFT JOIN? | Porque las filas sin pareja tienen NULL en esas columnas y el filtro las descarta, convirtiendo la unión en interna; la condición debe ir en ON. |
| ¿Cuándo usar EXISTS en lugar de IN? | Cuando solo interesa saber si existe al menos una coincidencia y la subconsulta puede devolver muchas filas o NULL. |
| ¿Qué es un self join? | Una tabla unida consigo misma con alias distintos, por ejemplo para relacionar cada empleado con su jefe. |

## Agregación y vistas

| Pregunta | Respuesta |
| --- | --- |
| ¿Qué hace GROUP BY? | Agrupa las filas que comparten valor en las columnas indicadas, para que las funciones de agregado calculen un resultado por grupo. |
| ¿Por qué WHERE no puede filtrar por SUM? | Porque WHERE se evalúa antes de agrupar; para filtrar grupos según un agregado se usa HAVING. |
| ¿Cuándo usar HAVING? | Cuando la condición depende de un resultado agregado, como pedidos con más de tres líneas. |
| ¿Qué pasa con COUNT(*) y COUNT(columna)? | COUNT(*) cuenta filas, mientras COUNT(columna) no cuenta los valores NULL de esa columna. |
| ¿Por qué cada columna del SELECT debe estar en GROUP BY o dentro de un agregado? | Porque cada grupo produce una sola fila y el motor no sabría qué valor mostrar si la columna varía dentro del grupo. |
| ¿Cuándo conviene una vista? | Cuando una consulta compleja se repite o hay que ocultar columnas sensibles a cierto rol. |
| ¿Qué es una vista materializada? | Una consulta cuyo resultado se guarda físicamente y se actualiza con REFRESH, a costa de datos algo antiguos entre refrescos. |
| ¿Por qué una vista no siempre acelera la consulta? | Porque una vista normal es solo una consulta guardada que se ejecuta entera cada vez que se usa. |
| ¿Cuándo usar agrupación por varias columnas? | Cuando el resultado debe desglosarse por dos dimensiones a la vez, como ventas por año y por región. |

## Transacciones e índices

| Pregunta | Respuesta |
| --- | --- |
| ¿Qué garantiza la atomicidad? | Que todas las operaciones de una transacción se aplican o ninguna se aplica. |
| ¿Por qué una transacción necesita aislamiento? | Porque sin él dos transacciones concurrentes pueden ver estados intermedios una de la otra. |
| ¿Cuándo aparece una lectura no repetible? | Cuando una transacción lee dos veces la misma fila y otra la modifica y confirma entre ambas lecturas. |
| ¿Qué es una lectura fantasma? | Aparecen filas nuevas que cumplen la condición entre dos lecturas de la misma consulta. |
| ¿Por qué PostgreSQL no permite lectura sucia? | Porque su modelo de versiones nunca muestra cambios sin confirmar: pedir READ UNCOMMITTED da READ COMMITTED. |
| ¿Cuándo conviene un índice B-tree? | Para igualdades, rangos y ordenaciones sobre valores comparables, que es el caso habitual. |
| ¿Por qué GIN (índice invertido generalizado) sirve para jsonb y arrays? | Porque indexa cada elemento contenido en el valor, lo que permite buscar si un documento contiene una clave o un valor concreto. |
| ¿Cuándo un índice existente no se usa? | Cuando la tabla es pequeña, la consulta devuelve gran parte de las filas o la condición aplica una función sobre la columna sin índice de esa función. |
| ¿Por qué un índice acelera las lecturas y frena las escrituras? | Porque cada INSERT, UPDATE o DELETE debe mantener también la estructura del índice. |

## Acceso desde el código

| Pregunta | Respuesta |
| --- | --- |
| ¿Por qué usar consultas parametrizadas? | Porque el valor viaja separado del SQL (lenguaje de consulta estructurado), así que la entrada del usuario no puede cambiar la estructura de la consulta. |
| ¿Qué hace pg.Pool? | Mantiene un conjunto de conexiones reutilizables para no abrir una conexión nueva en cada petición. |
| ¿Cuándo hace falta un cliente dedicado del pool? | Cuando varias sentencias deben ir en la misma transacción, porque BEGIN y COMMIT tienen que ejecutarse en la misma conexión. |
| ¿Por qué hay que hacer ROLLBACK ante un error? | Porque una transacción abierta puede dejar datos a medias y mantener bloqueadas filas hasta que termine. |
| ¿Qué es una cadena de conexión? | Una URL (localizador uniforme de recursos) con usuario, contraseña, host, puerto y base de datos que el driver usa para conectar. |
| ¿Cuándo conviene un ORM (mapeo objeto-relacional)? | Cuando el modelo es sencillo y se gana productividad, pero hay que revisar las consultas que genera. |
| ¿Por qué un ORM puede provocar el problema de N+1 consultas? | Porque cargar relaciones de forma perezosa lanza una consulta por cada fila padre en lugar de una sola con unión. |
| ¿Qué es una migración? | Un script versionado que cambia el esquema de forma ordenada y repetible entre entornos. |
| ¿Cuándo escribir SQL a mano en vez de usar el ORM? | Cuando la consulta es compleja, crítica para el rendimiento o usa funciones que el ORM no expresa bien. |

## Formatos y NoSQL

| Pregunta | Respuesta |
| --- | --- |
| ¿Cuándo conviene CSV (valores separados por comas) frente a JSON (notación de objetos de JavaScript)? | Cuando los datos son tabulares y planos, porque CSV es más simple, aunque no guarda tipos ni anidamiento. |
| ¿Por qué validar un CSV antes de importarlo? | Porque una coma mal colocada o una codificación errónea desplaza columnas y corrompe datos sin avisar. |
| ¿Cuándo usar COPY en vez de INSERT fila a fila? | Cuando hay muchas filas, porque COPY carga el lote en una sola operación y suele ser mucho más rápido. |
| ¿Por qué jsonb es preferible a json para consultar? | Porque guarda el documento en binario ya analizado, admite índices GIN y sus operadores de búsqueda son más eficientes. |
| ¿Cuándo tiene sentido XML (lenguaje de marcado extensible) en el sistema? | Cuando un tercero lo exige o el dominio ya usa esquemas y transformaciones XSLT (lenguaje de transformación de XML), como en algunos intercambios oficiales. |
| ¿Para qué sirve XPath? | Para seleccionar nodos de un documento XML mediante una expresión de ruta. |
| ¿Cuándo elegir una base NoSQL? | Cuando el acceso es por clave o por documento, el esquema varía mucho y la escala horizontal pesa más que las transacciones complejas. |
| ¿Por qué un almacén de datos no sustituye a la base transaccional? | Porque está optimizado para leer grandes volúmenes históricos y analíticos, no para escrituras pequeñas y concurrentes del día a día. |
| ¿Cuándo conviene SQLite en lugar de PostgreSQL? | Cuando la aplicación es local o ligera, con un único escritor y sin servidor separado, como en las prácticas pequeñas. |

[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
