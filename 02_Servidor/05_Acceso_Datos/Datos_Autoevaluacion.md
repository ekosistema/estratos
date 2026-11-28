---
title: "Acceso a datos · Autoevaluación"
description: "Cincuenta preguntas de cuatro opciones sobre modelo relacional, SQL, transacciones, índices y acceso desde Node, con claves que explican los errores típicos."
section: servidor
unit: datos
unit_n: 5
kind: autoevaluacion
order: 60
revision: 2026-11
estado: borrador
ejecutado: si
entorno: "PostgreSQL 19.0 (imagen oficial en Docker) y Node 26.13 con pg 8.23.1, noviembre de 2026"
tags:
  - sql
  - modelo-relacional
  - transacciones
  - autoevaluacion
---

# Acceso a datos · Autoevaluación

Cincuenta preguntas de cuatro opciones, con una sola respuesta correcta, agrupadas por tema. Contéstalas sin mirar las claves, apunta los aciertos y lee después la explicación de todas, también de las acertadas, porque a veces se acierta por intuición y la explicación lo confirma o lo corrige.

Las preguntas con SQL (lenguaje de consulta estructurado) o con código se comprobaron el 28 de noviembre de 2026 contra PostgreSQL 19.0 y Node 26.13 (14, 15, 16, 17, 18, 19, 20, 21, 23, 27, 28, 29, 41, 43 y 45). El plan de la pregunta 38 es un ejemplo construido para enseñar a leerlo: sus cifras no salen de una ejecución.

## Modelo y claves

**1.** ¿Qué describe el modelo conceptual de una base de datos?

- a) Tablas, columnas y tipos concretos del sistema gestor.
- b) Procedimientos, permisos y roles de acceso.
- c) Entidades, atributos y relaciones del problema, sin decidir tipos ni tablas.
- d) Tipos de dato, índices y ubicación física de los ficheros.

**2.** ¿Qué es una clave candidata?

- a) Un conjunto mínimo de columnas que identifica cada fila de forma única.
- b) La columna `id` autonumérica, que siempre es la única posible.
- c) La columna que referencia a otra tabla.
- d) Cualquier columna que no admite nulos.

**3.** En el siguiente DDL (lenguaje de definición de datos), ¿qué tipo de clave es `cliente_id`?

```sql
CREATE TABLE pedido (
  id          integer PRIMARY KEY,
  cliente_id  integer REFERENCES cliente (id)
);
```

- a) Clave primaria.
- b) Clave candidata.
- c) Clave sustituta.
- d) Clave foránea.

**4.** Una tabla `socio` usa el DNI (documento nacional de identidad) como clave primaria, y `prestamo` lo copia como clave foránea. Un socio cambia de documento y hay que actualizar sus préstamos. ¿Qué decisión de diseño evita el problema, y por qué?

- a) Quitar la clave primaria, porque una clave que cambia no sirve para nada.
- b) Usar el DNI y el nombre juntos como clave compuesta, porque dos columnas cambian con menos frecuencia que una.
- c) Añadir un identificador artificial como clave primaria y dejar el DNI como `UNIQUE`, porque la clave deja de depender de un dato que puede cambiar.
- d) Mantener el DNI y desactivar la clave foránea de `prestamo`, para que no haga falta actualizar nada.

**5.** ¿Por qué una clave primaria no admite `NULL`?

- a) Porque `NULL` significa «desconocido» y `NULL = NULL` no es verdadero, así que una fila sin valor de clave no se puede identificar ni referenciar.
- b) Porque el gestor no puede guardar `NULL` en columnas de tipo entero.
- c) Porque un índice no puede contener valores `NULL`.
- d) Porque lo exige la atomicidad de la transacción que inserta la fila.

**6.** En una relación 1:N entre `cliente` y `pedido`, ¿dónde se guarda la clave foránea?

- a) En la tabla `cliente`, en una columna `pedido_id`.
- b) En una tabla intermedia obligatoria.
- c) En la tabla `pedido`, apuntando a `cliente`.
- d) No se guarda: la relación se deduce del nombre de las tablas.

**7.** ¿Cómo se implementa una relación N:M entre alumnos y asignaturas?

- a) Con una clave foránea en `alumno` que apunte a `asignatura`.
- b) Con una columna de tipo array en `asignatura`, siempre.
- c) Con un índice GIN (índice invertido generalizado) sobre la relación.
- d) Con una tabla intermedia que tiene dos claves foráneas, normalmente con clave primaria compuesta.

## Normalización

**8.** En una tabla de pedidos, una celda de la columna `productos` contiene «lápiz, goma, regla». ¿Qué forma normal se incumple?

- a) 3FN, porque hay una dependencia transitiva.
- b) BCNF (forma normal de Boyce-Codd), porque hay más de una clave candidata.
- c) 1FN, porque una celda no guarda un valor atómico.
- d) 2FN, porque la clave es compuesta.

**9.** La tabla `linea_pedido(pedido_id, producto_id, cantidad, nombre_producto)` tiene clave `(pedido_id, producto_id)`. ¿Qué problema tiene?

- a) `nombre_producto` depende solo de `producto_id`, que es parte de la clave: viola la 2FN.
- b) Viola la 1FN porque tiene cuatro columnas.
- c) Viola la 3FN por una dependencia transitiva.
- d) No viola nada, porque la clave es compuesta.

**10.** En `empleado(id, departamento_id, nombre_departamento)`, `id` determina `departamento_id` y este determina `nombre_departamento`. ¿Cuál es la corrección para llegar a 3FN?

- a) Añadir un índice sobre `nombre_departamento`.
- b) Declarar `nombre_departamento` como `UNIQUE` y dejar la tabla igual.
- c) Convertir `nombre_departamento` en clave primaria de `empleado`.
- d) Crear `departamento(departamento_id, nombre_departamento)` y dejar en `empleado` solo la clave foránea.

**11.** ¿En qué se diferencia BCNF de la 3FN?

- a) BCNF permite dependencias transitivas.
- b) BCNF elimina la necesidad de claves foráneas.
- c) BCNF exige que todo determinante sea superclave; la 3FN admite excepciones cuando el atributo dependiente forma parte de una clave.
- d) BCNF solo se aplica a tablas sin clave primaria.

**12.** Un informe mensual tarda 40 segundos porque suma millones de filas cada vez. ¿Cuál es una desnormalización consciente razonable?

- a) Duplicar los datos del cliente en cada línea de pedido sin ningún control.
- b) Eliminar todas las claves primarias para ganar velocidad.
- c) Pasar las tablas a ficheros CSV (valores separados por comas) para leerlas más rápido.
- d) Guardar un total precalculado en una tabla resumen, con un proceso que lo mantiene y el coste de mantenerlo documentado.

**13.** Una tabla de empleados guarda el nombre del departamento en cada fila. Al cambiar el nombre de un departamento, se olvida actualizar una de sus filas. ¿Qué anomalía aparece?

- a) De actualización: el mismo dato está en varias filas y solo algunas se cambian.
- b) De inserción: la base de datos rechaza cualquier `INSERT` de empleados.
- c) De borrado: el sistema no permite borrar departamentos.
- d) De bloqueo: dos transacciones esperan una a la otra.

## DDL y DML

**14.** Se ejecuta `ALTER TABLE producto ADD COLUMN stock integer NOT NULL DEFAULT 0;` sobre una tabla con filas. ¿Qué pasa con las filas existentes?

- a) La orden falla, porque `NOT NULL` no admite filas existentes.
- b) Quedan con `stock` a `NULL` y la orden avisa de ello.
- c) Se borran las filas que no tienen valor en `stock`.
- d) Reciben el valor 0, porque `DEFAULT` se aplica también a las filas que ya había.

**15.** ¿Qué diferencia hay entre `DELETE FROM pedido;` y `TRUNCATE pedido;`?

- a) `DELETE` recorre fila a fila y dispara los disparadores de borrado; `TRUNCATE` vacía la tabla de una vez y no dispara los de `ON DELETE`.
- b) Son equivalentes; solo cambia la sintaxis.
- c) `TRUNCATE` borra la definición de la tabla del esquema.
- d) `DELETE` borra la tabla entera y `TRUNCATE` solo sus filas.

**16.** Se crea la tabla siguiente y después se borra un cliente. ¿Qué ocurre con sus pedidos?

```sql
CREATE TABLE pedido (
  id          integer PRIMARY KEY,
  cliente_id  integer REFERENCES cliente (id) ON DELETE CASCADE
);
```

- a) El borrado se impide mientras el cliente tenga pedidos.
- b) Su `cliente_id` pasa a `NULL`.
- c) Los pedidos se borran automáticamente.
- d) Los pedidos quedan intactos con un `cliente_id` que no apunta a nada.

**17.** Al insertar un cliente necesitas su `id` generado para crear su primer pedido en la misma operación. ¿Cuál es la forma más segura de obtenerlo?

- a) Añadir `RETURNING id` al `INSERT`, que devuelve el valor generado para esa fila.
- b) Ejecutar `SELECT max(id) FROM cliente` justo después, porque el último `id` siempre es el nuestro.
- c) Calcular el `id` en la aplicación y pasarlo en el `INSERT`, aunque la columna sea `GENERATED ALWAYS`.
- d) Ejecutar `SELECT * FROM cliente ORDER BY nombre LIMIT 1`.

**18.** La sentencia `UPDATE producto SET precio = precio * 1.1 WHERE categoria = 'libros';` modifica 12 filas. ¿Qué muestra psql?

- a) `UPDATE 1`, porque es una sola sentencia.
- b) `SELECT 12`, porque hay una cláusula `WHERE`.
- c) Nada, porque no hay `RETURNING`.
- d) `UPDATE 12`, con el número de filas modificadas.

**19.** ¿Por qué conviene declarar `CHECK (precio >= 0)` en la tabla aunque la aplicación ya valide el precio?

- a) Porque `CHECK` acelera las búsquedas por precio igual que un índice.
- b) Porque la base rechaza el dato incorrecto venga de donde venga (otra aplicación, un script, una importación), aunque una fila con `precio` nulo sí pasaría.
- c) Porque convierte los precios negativos en cero en lugar de fallar.
- d) Porque así deja de hacer falta validar en la aplicación.

## Consultas y uniones

**20.** ¿Cuánto devuelve `SELECT NULL = NULL;`?

- a) `true`, porque dos nulos son iguales.
- b) `false`, porque no son iguales.
- c) `NULL`.
- d) Un error de sintaxis.

**21.** Sobre una tabla `t` con las filas 1, 2 y 3 en la columna `x`, ¿cuántas filas devuelve `SELECT x FROM t WHERE x NOT IN (1, NULL);`?

- a) Cero filas.
- b) Una fila: la que vale 3.
- c) Dos filas: las que no valen 1.
- d) Tres filas, porque `NOT IN` no filtra nada.

**22.** ¿Qué efecto tiene el `WHERE` en esta consulta?

```sql
SELECT c.nombre, p.id
FROM cliente c
LEFT JOIN pedido p ON p.cliente_id = c.id
WHERE p.estado = 'pendiente';
```

- a) Convierte la consulta en un `CROSS JOIN`, con todas las combinaciones.
- b) Quita los clientes sin pedidos, porque su `estado` es `NULL` y no cumple el filtro.
- c) Da error, porque no se puede combinar `LEFT JOIN` con `WHERE`.
- d) Mantiene todos los clientes, porque `LEFT JOIN` conserva la tabla izquierda.

**23.** ¿Cuántas filas devuelve `SELECT * FROM talla CROSS JOIN color;` si `talla` tiene 4 filas y `color` tiene 3?

- a) 3 filas.
- b) 4 filas.
- c) 7 filas, la suma de las dos tablas.
- d) 12 filas, el producto de las dos tablas.

**24.** En `empleado(id, nombre, jefe_id)`, ¿cómo se obtiene el nombre de cada empleado junto al de su jefe?

- a) Con un `JOIN` de `empleado` consigo misma, con dos alias, uniendo `jefe_id` con `id`.
- b) Con `UNION` de `empleado` con `empleado`, porque `UNION` cruza las filas.
- c) No es posible sin una subconsulta correlacionada obligatoria.
- d) Con `GROUP BY jefe_id`, que devuelve el nombre de cada jefe.

**25.** ¿Cuál de estas consultas devuelve los clientes con al menos un pedido, sin repetir ninguno?

- a) `SELECT c.* FROM cliente c JOIN pedido p ON p.cliente_id = c.id;`
- b) `SELECT c.* FROM cliente c CROSS JOIN pedido p;`
- c) `SELECT c.* FROM cliente c WHERE EXISTS (SELECT 1 FROM pedido p WHERE p.cliente_id = c.id);`
- d) `SELECT c.* FROM cliente c LEFT JOIN pedido p ON true;`

**26.** ¿Qué devuelve esta consulta?

```sql
SELECT nombre FROM producto
WHERE precio > (SELECT avg(precio) FROM producto);
```

- a) Un error, porque la subconsulta devuelve varias filas.
- b) Todos los productos, porque `avg` se ignora dentro de `WHERE`.
- c) El precio medio de todos los productos.
- d) Los productos cuyo precio supera la media.

## Agregación y vistas

**27.** ¿Qué diferencia hay entre filtrar con `HAVING count(*) > 2` y con `WHERE count(*) > 2`?

```sql
SELECT categoria, count(*) AS n
FROM producto
GROUP BY categoria
HAVING count(*) > 2;
```

- a) Son equivalentes: `WHERE` también puede filtrar grupos agregados.
- b) `HAVING` filtra los grupos ya agregados; `WHERE` filtra filas antes de agrupar y no admite funciones de agregado.
- c) `WHERE` es siempre más lento que `HAVING`.
- d) `HAVING` filtra filas antes de agrupar.

**28.** En una tabla de 5 clientes, 2 tienen el `email` a `NULL`. ¿Qué devuelven `count(email)` y `count(*)`?

- a) 3 y 5.
- b) 5 y 5.
- c) 3 y 3.
- d) 2 y 5.

**29.** ¿Qué pasa al ejecutar esta consulta?

```sql
SELECT categoria, nombre, sum(stock)
FROM producto
GROUP BY categoria;
```

- a) Devuelve una fila por producto, porque `GROUP BY` no afecta al resultado.
- b) Da un error de sintaxis por la palabra `GROUP BY`.
- c) Da un error: `nombre` debe estar en `GROUP BY` o dentro de una función de agregado.
- d) Devuelve una fila por categoría, con el nombre de un producto cualquiera.

**30.** ¿Qué hace una vista normal (`CREATE VIEW`) cuando se consulta?

- a) Muestra las filas que guardó en disco en el momento de crearla.
- b) Tiene índices propios que se mantienen solos.
- c) Solo puede apuntar a una tabla.
- d) Vuelve a ejecutar la consulta que la define cada vez que se usa.

**31.** ¿Cómo se actualiza una vista materializada en PostgreSQL?

- a) Automáticamente en cada `INSERT` de las tablas base.
- b) Con `REFRESH MATERIALIZED VIEW`, que vuelve a ejecutar la consulta y sustituye su contenido.
- c) Nunca: hay que borrarla y crearla de nuevo.
- d) Con `ALTER VIEW ... SET UPDATE`.

**32.** ¿Para qué sirve una vista en términos de seguridad?

- a) Para dar a un rol acceso a algunas columnas o filas, sin darle acceso a la tabla base.
- b) Para cifrar los datos en disco.
- c) Para acelerar el arranque del servidor.
- d) Para sustituir las claves foráneas.

## Transacciones e índices

**33.** ¿Qué propiedad ACID (atomicidad, consistencia, aislamiento y durabilidad) garantiza que una transferencia de 100 euros se hace entera o no se hace?

- a) Consistencia.
- b) Aislamiento.
- c) Atomicidad.
- d) Durabilidad.

**34.** Una transacción lee un saldo. Otra lo modifica y confirma. La primera vuelve a leer y ve un valor distinto. ¿Qué anomalía es?

- a) Lectura sucia.
- b) Lectura no repetible.
- c) Lectura fantasma.
- d) Pérdida de actualización.

**35.** Un informe lee dos veces el mismo total dentro de una transacción y necesita ver el mismo valor las dos veces, aunque otra sesión confirme un cambio entre medias. El nivel por defecto de PostgreSQL no lo garantiza. ¿Qué cambio lo resuelve?

- a) Bajar a `READ UNCOMMITTED`, que lee los datos antes de que se confirmen.
- b) Quitar el `BEGIN`, porque sin transacción las lecturas son estables.
- c) Añadir un índice sobre la columna del total.
- d) Subir a `REPEATABLE READ`, que trabaja con la instantánea del primer acceso; el nivel por defecto es `READ COMMITTED`.

**36.** Dos sesiones ejecutan lo siguiente. La sesión A modifica la cuenta 1 y la sesión B modifica la cuenta 2. Después, A pide la cuenta 2 y B pide la cuenta 1, sin haber confirmado. ¿Qué ocurre?

- a) Ambas confirman sin problema, porque cada una toca filas distintas.
- b) PostgreSQL detecta un interbloqueo y aborta una de las dos transacciones.
- c) Se pierde la actualización de la primera transacción.
- d) La base de datos queda bloqueada para siempre.

**37.** Existe un índice B-tree sobre `cliente(email)`. ¿Cuál de estas consultas puede usarlo?

- a) `WHERE email = 'ana@x.es'`
- b) `WHERE upper(email) = 'ANA@X.ES'`, sin índice de expresión.
- c) `WHERE email LIKE '%x.es'`
- d) `WHERE nombre = 'Ana'`

**38.** ¿Qué indica este plan de ejecución?

```text
Seq Scan on pedido  (cost=0.00..18334.00 rows=5 width=24)
                    (actual time=0.031..210.400 rows=48000 loops=1)
  Filter: (estado = 'pendiente'::text)
  Rows Removed by Filter: 952000
```

- a) Usa un índice, así que la lectura es rápida.
- b) Lee la tabla entera, y la estimación de filas (5) se aleja mucho de las reales (48 000), lo que suele indicar estadísticas desactualizadas.
- c) El coste de 18334 equivale a milisegundos de espera.
- d) Hay un error de sintaxis en el plan.

## Acceso desde el código

**39.** ¿Qué problema tiene este código de Node?

```js
const sql = `SELECT * FROM usuario WHERE email = '${email}'`;
const res = await pool.query(sql);
```

- a) Es lento, pero no tiene riesgo de seguridad.
- b) Solo falla cuando el valor es numérico.
- c) Es una inyección SQL: la entrada puede cambiar la consulta.
- d) Es seguro, porque usa plantillas de texto.

**40.** ¿Qué hace `$1` en esta consulta?

```js
await pool.query('SELECT * FROM usuario WHERE email = $1', [email]);
```

- a) Concatena el valor en la cadena antes de enviarla.
- b) Es un marcador: la sentencia y el valor viajan por separado.
- c) Es una variable de entorno del servidor.
- d) Es sintaxis propia de MySQL.

**41.** ¿Por qué esta transacción usa `pool.connect()` y no `pool.query()` para cada sentencia?

```js
const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query('UPDATE cuenta SET saldo = saldo - 10 WHERE id = 1');
  await client.query('UPDATE cuenta SET saldo = saldo + 10 WHERE id = 2');
  await client.query('COMMIT');
} catch (e) {
  await client.query('ROLLBACK');
  throw e;
} finally {
  client.release();
}
```

- a) Porque `pool.query()` no admite `BEGIN`.
- b) Porque `pool.connect()` es más rápido que `pool.query()`.
- c) Porque `ROLLBACK` no funciona dentro de un pool.
- d) Porque cada `pool.query()` puede usar una conexión distinta, y `BEGIN` y `COMMIT` deben ir en la misma.

**42.** ¿Para qué sirve la agrupación de conexiones (pool)?

- a) Para guardar en memoria los resultados de las consultas.
- b) Para reutilizar conexiones abiertas y limitar cuántas se abren a la vez.
- c) Para cifrar la conexión con el servidor.
- d) Para crear las tablas que falten al arrancar.

**43.** Al ejecutar una consulta, PostgreSQL devuelve el código de error `23505`. ¿Qué significa?

- a) Violación de una restricción de clave única.
- b) Error de sintaxis SQL.
- c) Conexión cerrada por el servidor.
- d) Permiso denegado sobre la tabla.

**44.** ¿Cuándo conviene escribir SQL directo en lugar de usar un ORM (mapeo objeto-relacional)?

- a) Nunca: un ORM siempre genera SQL eficiente.
- b) Cuando la consulta es compleja, con ventanas o agregados anidados, y el ORM genera SQL difícil de optimizar.
- c) Cuando el proyecto solo tiene una tabla.
- d) Nunca: el ORM elimina por completo el riesgo de inyección.

## Formatos y NoSQL

**45.** ¿Qué devuelve `SELECT datos->>'ciudad' FROM cliente;`?

```sql
-- datos es de tipo jsonb, con el documento {"ciudad": "Sevilla"}
```

- a) Un `jsonb` con el valor.
- b) Un array con todas las claves del documento.
- c) Un `text` con el valor, o `NULL` si la clave no existe.
- d) Un error, si la clave no existe.

**46.** ¿Qué diferencia hay entre un documento XML (lenguaje de marcado extensible) bien formado y uno válido?

- a) Un documento bien formado necesita siempre un esquema.
- b) Un documento válido no puede tener atributos.
- c) Son lo mismo: bien formado y válido son sinónimos.
- d) Un documento bien formado cumple la sintaxis; uno válido cumple además un esquema o una DTD (definición de tipo de documento).

**47.** Para buscar los clientes cuyo `jsonb` contiene `{"vip": true}`, con la condición `WHERE datos @> '{"vip": true}'`, ¿qué índice conviene?

- a) Un índice B-tree sobre `datos`.
- b) Un índice GIN sobre `datos`.
- c) Un índice hash sobre la clave `vip`.
- d) No se puede indexar un `jsonb`.

**48.** Al importar un fichero CSV con `COPY`, ¿qué problema es habitual?

- a) Separadores, comillas o tipos de columna que no casan con la tabla.
- b) Los CSV no tienen filas.
- c) PostgreSQL no puede leer ficheros del disco.
- d) Solo se pueden importar ficheros XML.

**49.** ¿Cuándo es buena elección un almacén clave-valor?

- a) Cuando hay que unir muchas entidades con integridad referencial y transacciones complejas.
- b) Cuando el acceso es siempre por clave y no hace falta relacionar datos entre sí.
- c) Cuando la integridad referencial es el requisito principal.
- d) Cuando los datos están siempre normalizados en tablas.

**50.** ¿Qué diferencia un sistema transaccional (OLTP, procesamiento de transacciones en línea) de un almacén de datos (OLAP, procesamiento analítico en línea)?

- a) OLTP sirve para el análisis histórico y OLAP registra las transacciones.
- b) Son lo mismo con distinto nombre.
- c) OLAP no usa SQL.
- d) OLTP gestiona muchas transacciones pequeñas y concurrentes; OLAP consulta grandes volúmenes de datos históricos para analizarlos.

## Claves y explicaciones

**1. c.** Es el modelo de negocio sin decidir tablas ni tipos. La a describe el modelo lógico y la d el físico, así que confunde niveles; la b mezcla el modelo con la seguridad.

**2. a.** Es la definición: el conjunto mínimo que identifica cada fila sin repetir. La b toma una clave sustituta por la definición de clave candidata, y la d confunde la ausencia de nulos con la unicidad.

**3. d.** La cláusula `REFERENCES` convierte `cliente_id` en clave foránea que apunta a `cliente`. La a confunde la clave primaria de `pedido` (`id`) con la columna referenciada, y la c supone que hay una clave generada, cuando aquí no hay ninguna.

**4. c.** Una clave sustituta es artificial y no tiene significado de negocio, así que no cambia por motivos ajenos a la base; el DNI sigue protegido con `UNIQUE`. Quitar la clave primaria (a) pierde la identidad de la fila, la clave compuesta (b) añade más columnas que pueden cambiar y que se copian en cada clave foránea, y desactivar la clave foránea (d) deja préstamos huérfanos.

**5. a.** La integridad de entidad exige clave primaria única y no nula: `NULL` significa «desconocido» y `NULL = NULL` no es verdadero, así que una fila sin clave no se puede identificar ni referenciar. La b es falsa, porque una columna entera acepta `NULL` si no se declara `NOT NULL`; la c es falsa, porque PostgreSQL indexa valores nulos; la d confunde la integridad de entidad con la atomicidad.

**6. c.** En 1:N la clave foránea va en el lado «muchos», que es `pedido`. La a invierte el sentido, y un cliente no puede guardar varios pedidos en una sola columna; la b es propia de las relaciones N:M, y la d deja la relación sin ninguna clave que la garantice.

**7. d.** Una relación N:M se resuelve con una tabla intermedia con dos claves foráneas, normalmente con clave primaria compuesta. La a solo admite una asignatura por alumno, y la b rompe la atomicidad al guardar una lista; la c confunde un índice con el modelo.

**8. c.** La celda guarda tres valores, y la 1FN exige un valor atómico por celda, así que hay que corregirlo antes de mirar otras formas normales. La a y la d hablan de dependencias y dan por cumplida la 1FN, que aquí falla; la b menciona claves candidatas, que en este enunciado ni siquiera están definidas.

**9. a.** `nombre_producto` depende solo de `producto_id`, que es una parte de la clave compuesta: eso es una dependencia parcial, la violación de la 2FN. La b asocia el número de columnas con una forma normal, y la c describe una dependencia transitiva, que es otro caso; la d supone que una clave compuesta protege de las dependencias parciales.

**10. d.** Se extrae la dependencia a su propia tabla, y `empleado` conserva solo la clave foránea. La a mejora la velocidad de las consultas, pero no cambia la dependencia; la b hace único el nombre sin quitar la redundancia, y la c cambia la clave de la tabla sin resolver nada.

**11. c.** La BCNF exige que todo determinante sea superclave, mientras que la 3FN tolera que el atributo determinado sea parte de una clave. La a es falsa en ambas formas, porque la transitividad se prohíbe en 3FN y BCNF; la b confunde la normalización con el modelo físico, y la d inventa una restricción sobre las tablas sin clave.

**12. d.** Un total precalculado con un proceso de mantenimiento documentado es una desnormalización consciente: se paga con coste de escritura a cambio de velocidad de lectura. La a es la duplicación sin control, que es justo la anomalía que la normalización evita; la b elimina la identidad de las filas, y la c pierde la integridad y las transacciones.

**13. a.** El nombre existe en varias filas y solo algunas se actualizan, así que quedan dos versiones: es una anomalía de actualización. La b y la c describen anomalías de inserción y de borrado, que no encajan con lo que pasa aquí, y la d es un problema de concurrencia, no de diseño.

**14. d.** Con `DEFAULT`, PostgreSQL rellena la columna nueva en las filas existentes con el valor indicado, así que `NOT NULL` no provoca ningún error. La a ignora el `DEFAULT`; la b supone valores `NULL` que no se generan, y la c confunde `ALTER` con un borrado de filas.

**15. a.** `DELETE` procesa fila a fila y dispara los disparadores de borrado; `TRUNCATE` vacía la tabla de una vez y no dispara los de `ON DELETE`. La b confunde la sintaxis con el comportamiento; la c describe `DROP TABLE`, que quita la definición, y la d invierte las dos órdenes.

**16. c.** Con `ON DELETE CASCADE`, borrar el cliente borra también sus pedidos. La a describe el comportamiento por defecto, que se ha cambiado aquí; la b corresponde a `ON DELETE SET NULL`, y la d es imposible, porque la clave foránea impide dejar referencias huérfanas.

**17. a.** `RETURNING` devuelve en la misma sentencia las columnas que pides de la fila insertada, aquí el `id` generado, sin carreras con otras sesiones. `max(id)` (b) falla si otra sesión inserta entre las dos sentencias y devuelve el `id` de otra persona; con `GENERATED ALWAYS` (c) PostgreSQL rechaza un valor explícito sin `OVERRIDING SYSTEM VALUE`, y ordenar por nombre (d) no tiene relación con la fila insertada.

**18. d.** psql muestra la orden y el número de filas afectadas, `UPDATE 12`, incluso sin `RETURNING`. La a confunde sentencias con filas; la b asigna el nombre de `SELECT` a una orden que modifica datos, y la c supone que no se muestra nada, cuando el recuento aparece siempre.

**19. b.** `CHECK` protege los datos sea cual sea el origen de la escritura y rechaza la fila solo cuando la condición es falsa; un `NULL` no se considera falso, así que esa fila pasa salvo que la columna sea `NOT NULL`. La a atribuye a `CHECK` lo que hacen los índices; la c supone que la restricción transforma los datos en lugar de rechazarlos, y la d la presenta como sustituto de la validación de la aplicación, cuando solo es la última barrera.

**20. c.** La comparación de dos nulos no es verdadera ni falsa, sino desconocida, y SQL la representa como `NULL`. La a confunde el nulo con una igualdad lógica, y la b confunde el resultado desconocido con falso; la d es un error de razonamiento, porque la sintaxis es válida.

**21. a.** La lista `NOT IN (1, NULL)` nunca da verdadero para ningún valor, porque la comparación con `NULL` es desconocida, así que no sale ninguna fila. La b ignora que la comparación con el `NULL` contamina todo el resultado; la c olvida ese mismo efecto, y la d supone que la condición no filtra nada.

**22. b.** El `WHERE` sobre la tabla derecha descarta los clientes sin pedido, porque su `estado` es `NULL` y no cumple la condición. La a supone que el `ON` no existe, y la c, que la combinación da error, cuando la consulta es válida; la d olvida que el filtro de la tabla derecha anula lo que el `LEFT JOIN` conserva.

**23. d.** `CROSS JOIN` produce todas las combinaciones, así que 4 por 3 da 12 filas. La a y la b toman el tamaño de una sola de las tablas, y la c suma en lugar de multiplicar.

**24. a.** Un autojoin une la tabla con ella misma usando dos alias: uno para el empleado y otro para el jefe. La b confunde `UNION`, que apila filas, con un cruce; la c asume que hace falta una subconsulta, y la d confunde agrupar con obtener nombres sin unirlos.

**25. c.** `EXISTS` comprueba si hay al menos un pedido y no repite al cliente. La a repite un cliente por cada uno de sus pedidos; la b produce el producto cartesiano de las dos tablas, y la d, `ON true`, une todo y duplica las filas.

**26. d.** La subconsulta con `avg` devuelve una sola fila, así que la comparación es válida y la consulta devuelve los productos que superan la media. La a supone que la subconsulta devuelve varias filas, la b ignora que la condición sí filtra, y la c confunde la subconsulta con la salida de la consulta.

**27. b.** `HAVING` filtra grupos ya calculados, y `WHERE` filtra filas antes de agrupar, así que no puede usar `count(*)`. La a confunde ambas cláusulas; la c atribuye a la sintaxis un coste que no tiene, y la d invierte el orden de evaluación.

**28. a.** `count(email)` no cuenta los nulos, así que da 3, y `count(*)` cuenta todas las filas, que son 5. La b ignora que `count` de una columna excluye los nulos; la c olvida contar todas las filas con `count(*)`, y la d cuenta los nulos en lugar de los valores.

**29. c.** `nombre` no está en el `GROUP BY` ni dentro de una función de agregado, así que PostgreSQL rechaza la consulta con un error explícito. La a supone que `GROUP BY` no cambia el resultado, cuando lo agrupa; la b considera válida una sintaxis correcta, y la d supone que el motor elige un nombre cualquiera, cuando lo rechaza.

**30. d.** Una vista normal es una consulta guardada: se ejecuta de nuevo en cada uso. La a describe la vista materializada, y la b atribuye índices a las vistas normales, que no los tienen; la c es falsa, porque una vista puede tener `JOIN`.

**31. b.** En PostgreSQL, la vista materializada se refresca a mano o con un proceso, con `REFRESH MATERIALIZED VIEW`, y no se actualiza sola. La a supone un mantenimiento automático que el motor no hace; la c confunde refrescar con recrear, y la d usa una sintaxis que no existe.

**32. a.** Una vista puede exponer solo algunas columnas o filas a un rol, sin darle acceso a la tabla base. La b describe el cifrado, que es otro mecanismo, y la c no tiene relación con el arranque del servidor; la d confunde la vista con la integridad referencial.

**33. c.** La atomicidad significa todo o nada: la transferencia entera o ninguna parte. La a valida que se respeten las reglas del esquema, no el todo o nada; la b gobierna la concurrencia entre transacciones, y la d garantiza que los cambios sobreviven a un fallo.

**34. b.** La misma fila se lee dos veces y cambia entre lecturas porque otra transacción la modificó y confirmó: es una lectura no repetible. La a supone leer datos no confirmados; la c describe filas nuevas que aparecen en una búsqueda, y la d, dos escrituras que se pisan.

**35. d.** El nivel por defecto es `READ COMMITTED`: cada sentencia ve lo confirmado hasta ese momento, y dos lecturas pueden dar valores distintos. `REPEATABLE READ` fija la instantánea en el primer acceso de la transacción. La a no existe como nivel real, porque PostgreSQL la trata como `READ COMMITTED` y no daría estabilidad; la b deja cada sentencia como transacción propia, que es aún menos estable, y la c no cambia lo que ve la transacción.

**36. b.** Cada transacción espera a la otra por una fila que ya tiene bloqueada, y eso forma un ciclo: PostgreSQL lo detecta y aborta una de las dos. La a ignora la espera cruzada; la c describe una pérdida de actualización, que aquí no ocurre, y la d supone un bloqueo eterno, cuando el motor detecta el ciclo.

**37. a.** La comparación con igualdad sobre la columna indexada permite usar el B-tree. La b aplica una función sobre la columna, lo que impide el índice normal salvo que exista uno de expresión; la c empieza con un comodín, lo que impide recorrer el árbol, y la d usa una columna sin índice.

**38. b.** Es un `Seq Scan`, una lectura completa de la tabla, y la estimación de 5 filas está muy por debajo de las 48 000 reales, lo que suele indicar estadísticas desactualizadas. La a confunde `Seq Scan` con un acceso por índice; la c toma el coste por milisegundos, cuando es una estimación en unidades relativas, y la d supone un error en un plan que es válido.

**39. c.** La plantilla de texto mete la entrada directamente en la sentencia, así que un valor como `' OR '1'='1` cambia la consulta: es inyección SQL. La a confunde el riesgo de seguridad con el de rendimiento; la b supone que el problema depende del tipo de dato, y la d confunde una plantilla de texto con una consulta parametrizada.

**40. b.** `$1` es un marcador: PostgreSQL recibe la sentencia y el valor por separado, y el valor nunca se interpreta como SQL. La a describe justo lo contrario, que es concatenar; la c confunde el marcador con una variable de entorno, y la d asigna a MySQL una sintaxis que es de PostgreSQL.

**41. d.** `pool.query()` puede tomar una conexión distinta en cada llamada, y `BEGIN` y `COMMIT` solo tienen sentido en la misma conexión. La a es falsa, porque `pool.query()` sí ejecuta `BEGIN`, solo que sin garantizar la conexión; la b atribuye la decisión a la velocidad, y la c es falsa, porque `ROLLBACK` funciona si va en la misma conexión.

**42. b.** El pool reutiliza conexiones ya abiertas y limita el número de conexiones simultáneas, lo que evita abrir una por petición. La a describe una caché de resultados, que es otra cosa; la c corresponde a TLS (seguridad de la capa de transporte), y la d, a la creación de esquema, que no es su función.

**43. a.** El código `23505` es `unique_violation`, es decir, una clave única repetida. La b confunde el código con `42601`, que es el de sintaxis; la c describe otra clase de error de conexión, y la d confunde con `42501`, el de permisos.

**44. b.** Cuando la consulta necesita ventanas, agregados anidados o un plan ajustado, el SQL directo permite controlar lo que el ORM genera. La a supone que el ORM siempre genera SQL eficiente, y la c usa el tamaño del proyecto como criterio, que no lo es; la d supone que el ORM elimina la inyección, cuando las consultas en bruto siguen siendo vulnerables.

**45. c.** El operador `->>` devuelve el valor como `text`, y una clave ausente da `NULL`. La a describe el operador `->`, que devuelve `jsonb`; la b confunde el operador con una función que lista claves, y la d supone un error en una clave que no existe, cuando da `NULL`.

**46. d.** Un documento bien formado cumple la sintaxis; uno válido cumple además un esquema o una DTD. La a confunde la sintaxis con la validez, que sí exige un esquema; la b es falsa, porque los atributos son válidos en XML, y la c trata la sintaxis como sinónimo de validez, cuando es un requisito previo.

**47. b.** Un índice GIN indexa las claves y valores internos de `jsonb` y soporta el operador de contención `@>`. La a no ayuda a buscar dentro del documento; la c no ve dentro del `jsonb`, y la d es falsa, porque `jsonb` admite GIN.

**48. a.** Los fallos típicos son un separador o unas comillas que no se interpretan bien, o un valor que no encaja con el tipo de la columna. La b es falsa, porque cada línea es una fila; la c es falsa, porque `COPY` lee ficheros del servidor, y la d confunde CSV, que es texto plano, con XML.

**49. b.** Un almacén clave-valor responde bien cuando todo el acceso es por clave y no hace falta relacionar datos. La a y la c describen lo que el modelo relacional hace mejor, y la d confunde el requisito de normalizar con una propiedad de estos almacenes, que no la exigen.

**50. d.** OLTP es la carga de muchas transacciones pequeñas y concurrentes, y OLAP es la de consultas analíticas sobre grandes volúmenes históricos. La a invierte los papeles; la b confunde dos tipos de carga distintos, y la c es falsa, porque muchos almacenes de datos usan SQL.

## Cómo puntuarte

Cuenta tus aciertos sobre 50 y ubícate en el tramo. Si fallas sobre todo en un bloque, ese bloque te dice dónde repasar.

| Aciertos | Proporción | Tramo | Qué hacer |
| --- | --- | --- | --- |
| 45 a 50 | 90 por ciento o más | Dominio sólido | Pasa a las [tarjetas](Datos_Tarjetas.md) y al [laboratorio](Datos_Laboratorio.md). Revisa solo las preguntas falladas. |
| 38 a 44 | Entre 75 y 89 por ciento | Base firme con huecos | Vuelve al técnico del bloque fallado: [parte 1](Datos_Tecnico_Parte1.md) para modelo, normalización, DDL y consultas; [parte 2](Datos_Tecnico_Parte2.md) para transacciones, índices y acceso desde el código. Repite el laboratorio antes de avanzar. |
| 37 o menos | Menos del 75 por ciento | Huecos de base | No avances. Relee el [conceptual](Datos_Conceptual.md), rehaz los casos de normalización y consultas, y repite esta autoevaluación en otro día, sin mirar las claves. |

[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
