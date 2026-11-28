---
title: "Acceso a datos · Casos prácticos resueltos"
description: "Ocho casos resueltos de acceso a datos: modelado, normalización, consultas, plan de ejecución, transacciones, inyección SQL, migraciones y una decisión. Cada uno con rúbrica de diez puntos."
section: servidor
unit: datos
unit_n: 5
kind: casos
order: 50
revision: 2026-11
estado: borrador
ejecutado: si
entorno: "PostgreSQL 19.0 (imagen oficial en Docker 29.9 sobre Windows), Node 26.13, pg 8.23.1, Express 5.3.0, noviembre de 2026"
tags:
  - sql
  - modelo-relacional
  - transacciones
  - casos
---

# Acceso a datos · Casos prácticos resueltos

> **Cómo usar esto.** Resuelve cada caso sin mirar la solución y puntúate con la rúbrica. Lo que más enseña
> es **justificar** cada decisión: una sentencia que funciona sin razón explicada no sirve en un proyecto real.

> **Ejecución.** El 28 de noviembre de 2026 se ejecutaron los ocho casos sobre PostgreSQL 19.0 y, los de
> código, con Node 26.13, `pg` 8.23.1 y Express 5.3.0. Las salidas son las reales de esa ejecución, salvo los
> tiempos y los recuentos que dependen del juego de datos (se indica cuando es así). Si tu salida no coincide,
> revisa primero la versión, el juego de datos y el orden de los `INSERT`.

Los casos 5, 6 y 7 son de depuración: el código defectuoso va completo, el error va literal y la solución
empieza por el diagnóstico. El caso 8 es de decisión e integra varios apartados del técnico.

---

## Caso 1. Del enunciado al modelo

**Nivel: 1**

**Enunciado.** Una clínica veterinaria guarda clientes, mascotas, veterinarios y visitas. Un cliente puede
tener varias mascotas, pero cada mascota tiene un único dueño. El correo del cliente es opcional. Cada visita
es de una mascota, la atiende un veterinario y tiene fecha y motivo.

**Se pide.**

1. Describe el modelo conceptual: entidades, atributos y cardinalidades.
2. Identifica las claves primarias, candidatas y foráneas.
3. Escribe el DDL (lenguaje de definición de datos) de PostgreSQL 19 de las cuatro tablas.
4. Justifica la acción de borrado que eliges para `visita` hacia `mascota`.
5. Demuestra la integridad con un `INSERT` que falle, y explica el error.

**Solución.**

Paso 1. Entidades: `cliente`, `mascota`, `veterinario` y `visita`. El correo es un atributo opcional, así que
no lleva `NOT NULL`. Un cliente tiene de cero a muchas mascotas (relación uno a muchos, con la clave en
`mascota`), y lo mismo ocurre entre veterinario y visita, y entre mascota y visita.

Paso 2. Claves. En `cliente`, la primaria es el identificador sustituto `id`. El correo es clave candidata,
pero no puede ser primaria: es opcional (una clave primaria no admite `NULL`) y puede cambiar. En
`veterinario` pasa igual con el número de colegiado.

Paso 3. DDL:

```sql
CREATE TABLE cliente (
  id        integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre    text NOT NULL CHECK (char_length(trim(nombre)) > 0),
  telefono  text NOT NULL,
  correo    text UNIQUE            -- opcional; varios NULL son válidos
);

CREATE TABLE mascota (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id  integer NOT NULL REFERENCES cliente (id) ON DELETE RESTRICT,
  nombre      text NOT NULL,
  especie     text NOT NULL CHECK (especie IN ('perro', 'gato', 'otra'))
);

CREATE TABLE veterinario (
  id         smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre     text NOT NULL,
  colegiado  text NOT NULL UNIQUE
);

CREATE TABLE visita (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  mascota_id      integer NOT NULL REFERENCES mascota (id) ON DELETE RESTRICT,
  veterinario_id  smallint NOT NULL REFERENCES veterinario (id) ON DELETE RESTRICT,
  fecha           timestamptz NOT NULL DEFAULT now(),
  motivo          text NOT NULL
);
```

Paso 4. Borrado. `ON DELETE RESTRICT` impide borrar una mascota con visitas. La historia clínica no se borra
en cascada: si una mascota deja la clínica, se marca con una columna de baja. Un `CASCADE` borraría años de
visitas con un solo `DELETE`.

Paso 5. Prueba. Una visita para la mascota 99, que no existe:

```sql
INSERT INTO visita (mascota_id, veterinario_id, motivo) VALUES (99, 1, 'Revisión anual');
```

Salida esperada:

```text
ERROR:  insert or update on table "visita" violates foreign key constraint "visita_mascota_id_fkey"
DETAIL:  Key (mascota_id)=(99) is not present in table "mascota".
```

La base de datos rechaza la fila antes de que exista una visita huérfana. La aplicación no tiene que acordarse
de comprobarlo.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (entidades, atributos y cardinalidades correctas, con el correo como atributo opcional).
- Apartado 2: 2 puntos (claves sustitutas y candidatas distinguidas, con la razón de no usar el correo como primaria).
- Apartado 3: 2 puntos (DDL ejecutable con `NOT NULL`, `UNIQUE`, `CHECK` y claves foráneas).
- Apartado 4: 2 puntos (justificación de `RESTRICT` frente a `CASCADE` con el caso de la historia clínica).
- Apartado 5: 2 puntos (prueba de integridad con el error literal interpretado).

**Comentario.** El error más frecuente es usar el correo como clave primaria porque parece único. Cuando un
cliente cambie de correo, la clave se propagará a todas las tablas que lo referencian.

---

## Caso 2. Una tabla que lo guarda todo

**Nivel: 2**

**Enunciado.** Una tienda guarda los pedidos en una sola tabla con esta forma:

```text
pedido_linea (pedido_id, cliente_id, cliente_nombre, cliente_ciudad,
              producto_id, producto_nombre, precio_unitario, cantidad)
```

La clave es `(pedido_id, producto_id)`. El precio es el vigente del producto. Filas de ejemplo:

| pedido_id | cliente_id | cliente_nombre | cliente_ciudad | producto_id | producto_nombre | precio_unitario | cantidad |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 7 | Ana Ruiz | Oviedo | 101 | Cuaderno A5 | 2.50 | 3 |
| 1 | 7 | Ana Ruiz | Oviedo | 205 | Bolígrafo azul | 0.90 | 10 |
| 2 | 7 | Ana Ruiz | Oviedo | 101 | Cuaderno A5 | 2.50 | 1 |
| 3 | 9 | Luis Mena | Gijón | 205 | Bolígrafo azul | 0.90 | 4 |

**Se pide.**

1. Identifica las dependencias funcionales que cumplen los datos.
2. Di en qué forma normal está la tabla y en cuál falla, con un ejemplo de cada fallo.
3. Describe las anomalías de actualización, inserción y borrado.
4. Descompón la tabla hasta BCNF (forma normal de Boyce-Codd) y da la clave de cada tabla.
5. Escribe el DDL y la consulta que reconstruye la tabla original.

**Solución.**

Paso 1. Dependencias: `pedido_id` determina `cliente_id`; `cliente_id` determina `cliente_nombre` y
`cliente_ciudad`; `producto_id` determina `producto_nombre` y `precio_unitario`; y `(pedido_id, producto_id)`
determina `cantidad`.

Paso 2. Está en 1FN: los valores son atómicos. Falla en 2FN: `cliente_nombre` depende solo de `pedido_id`,
que es parte de la clave compuesta, y `producto_nombre` solo de `producto_id`. Falla en 3FN: `pedido_id`
determina `cliente_id`, y este determina `cliente_ciudad`. Es una dependencia transitiva: la ciudad de Ana
aparece en tres filas.

Paso 3. Anomalías. **Actualización:** si Ana se muda a Gijón, hay que cambiarla en tres filas, y si se
olvida una, la base de datos dice que vive en dos ciudades. **Inserción:** no se puede guardar un producto
que todavía no está en ningún pedido. **Borrado:** si se borra la última línea de Luis (pedido 3), se pierden
sus datos de cliente.

Paso 4. Descomposición:

- `cliente (id, nombre, ciudad)`, clave `id`.
- `pedido (id, cliente_id)`, clave `id`.
- `producto (id, nombre, precio_unitario)`, clave `id`.
- `pedido_linea (pedido_id, producto_id, cantidad)`, clave `(pedido_id, producto_id)`.

El único determinante de cada tabla es una clave candidata, así que todas están en BCNF.

Paso 5. DDL y datos:

```sql
CREATE TABLE cliente (id integer PRIMARY KEY, nombre text NOT NULL, ciudad text NOT NULL);
CREATE TABLE pedido (id integer PRIMARY KEY, cliente_id integer NOT NULL REFERENCES cliente (id));
CREATE TABLE producto (
  id               integer PRIMARY KEY,
  nombre           text NOT NULL,
  precio_unitario  numeric(10,2) NOT NULL CHECK (precio_unitario >= 0)
);
CREATE TABLE pedido_linea (
  pedido_id    integer NOT NULL REFERENCES pedido (id),
  producto_id  integer NOT NULL REFERENCES producto (id),
  cantidad     integer NOT NULL CHECK (cantidad > 0),
  PRIMARY KEY (pedido_id, producto_id)
);

INSERT INTO cliente VALUES (7, 'Ana Ruiz', 'Oviedo'), (9, 'Luis Mena', 'Gijón');
INSERT INTO pedido VALUES (1, 7), (2, 7), (3, 9);
INSERT INTO producto VALUES (101, 'Cuaderno A5', 2.50), (205, 'Bolígrafo azul', 0.90);
INSERT INTO pedido_linea VALUES (1, 101, 3), (1, 205, 10), (2, 101, 1), (3, 205, 4);
```

Reconstrucción. Salida esperada: las cuatro filas de la tabla original.

```sql
SELECT pl.pedido_id, c.id AS cliente_id, c.nombre AS cliente_nombre, c.ciudad AS cliente_ciudad,
       p.id AS producto_id, p.nombre AS producto_nombre, p.precio_unitario, pl.cantidad
FROM pedido_linea pl
JOIN pedido pe  ON pe.id = pl.pedido_id
JOIN cliente c  ON c.id = pe.cliente_id
JOIN producto p ON p.id = pl.producto_id
ORDER BY pl.pedido_id, pl.producto_id;
```

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (clave compuesta y dependencias funcionales correctas).
- Apartado 2: 2 puntos (fallo de 2FN y de 3FN, cada uno con su ejemplo sobre la tabla dada).
- Apartado 3: 2 puntos (anomalías de actualización, inserción y borrado, con ejemplo).
- Apartado 4: 2 puntos (descomposición final con claves y justificación de BCNF).
- Apartado 5: 2 puntos (DDL con claves foráneas y reconstrucción con las cuatro filas).

**Comentario.** Si la tienda necesitara el precio con el que se vendió cada línea, `precio_unitario` pasaría
a `pedido_linea`. Ese cambio es una desnormalización consciente, y debe quedar escrita en el modelo.

---

## Caso 3. Ventas por categoría y clientes sin pedidos

**Nivel: 2**

**Enunciado.** Parte del esquema del caso 2, con `producto.categoria` (texto) y `pedido.fecha` (fecha) como
columnas nuevas. Hay una cliente sin pedidos (Marta Gil, de León) y un producto de la categoría «mochilas».

**Se pide.**

1. Importe y unidades por categoría, solo para categorías con más de 10 unidades, de mayor a menor importe.
2. Todos los clientes con su número de pedidos, incluidos los que tienen 0.
3. Explica cuándo usar `WHERE` y cuándo `HAVING` en la primera consulta.
4. Filtra los pedidos desde el 5 de noviembre de 2026 en la segunda consulta, explica qué pasa con Marta si el
   filtro va en `WHERE`, y corrígelo.

**Solución.**

Paso 1. Preparación:

```sql
ALTER TABLE producto ADD COLUMN categoria text;
ALTER TABLE pedido ADD COLUMN fecha date;
UPDATE producto SET categoria = 'papelería' WHERE id IN (101, 205);
INSERT INTO producto (id, nombre, precio_unitario, categoria) VALUES (310, 'Mochila', 24.00, 'mochilas');
UPDATE pedido SET fecha = DATE '2026-11-03' WHERE id = 1;
UPDATE pedido SET fecha = DATE '2026-11-10' WHERE id = 2;
UPDATE pedido SET fecha = DATE '2026-11-20' WHERE id = 3;
INSERT INTO cliente VALUES (12, 'Marta Gil', 'León');
INSERT INTO pedido_linea VALUES (3, 310, 2);
```

Paso 2. Primera consulta:

```sql
SELECT p.categoria,
       SUM(pl.cantidad * p.precio_unitario) AS importe_total,
       SUM(pl.cantidad)                     AS unidades
FROM pedido_linea pl
JOIN producto p ON p.id = pl.producto_id
GROUP BY p.categoria
HAVING SUM(pl.cantidad) > 10
ORDER BY importe_total DESC;
```

Salida esperada: una fila, `papelería | 22.60 | 18`. El importe es 3 × 2.50 + 10 × 0.90 + 1 × 2.50 + 4 × 0.90.
«Mochilas» tiene 48.00 de importe, más que papelería, pero solo dos unidades: el `HAVING` la descarta.

Paso 3. `WHERE` filtra filas antes de agrupar y no admite agregados. `HAVING` filtra grupos después de agrupar.
Escribir `WHERE SUM(...) > 10` da `ERROR:  aggregate functions are not allowed in WHERE`, porque en ese punto no hay grupos.

Paso 4. Segunda consulta:

```sql
SELECT c.id, c.nombre, COUNT(pe.id) AS num_pedidos
FROM cliente c
LEFT JOIN pedido pe ON pe.cliente_id = c.id
GROUP BY c.id, c.nombre
ORDER BY num_pedidos DESC, c.nombre;
```

Salida esperada: Ana con 2, Luis con 1 y Marta con 0. `COUNT(pe.id)` cuenta valores no nulos; `COUNT(*)`
daría 1 para Marta, que es el error clásico de los informes.

Paso 5. La trampa. Con `WHERE pe.fecha >= DATE '2026-11-05'` después del `LEFT JOIN`, Marta desaparece:
`NULL >= fecha` no es verdadero, el `WHERE` descarta su fila y el `LEFT JOIN` se comporta como `INNER`. La
corrección es mover la condición a `ON`, que decide qué emparejar y no qué fila conservar:

```sql
LEFT JOIN pedido pe
       ON pe.cliente_id = c.id
      AND pe.fecha >= DATE '2026-11-05'
```

Salida esperada: Ana con 1, Luis con 1 y Marta con 0.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (primera consulta correcta con `JOIN`, `GROUP BY`, `HAVING` y `ORDER BY`, con su salida).
- Apartado 2: 2 puntos (segunda consulta con `LEFT JOIN` y `COUNT` sobre columna de la tabla derecha, con Marta incluida).
- Apartado 3: 3 puntos (`HAVING` frente a `WHERE` justificado, con el error literal que daría el otro).
- Apartado 4: 3 puntos (trampa del `WHERE` con `NULL` y corrección con la condición en `ON`, con la salida de las dos versiones).

**Comentario.** Un `LEFT JOIN` con filtro en `WHERE` no da error: el resultado parece razonable y faltan
filas. Cuando un informe no cuadra, mira primero el `WHERE` de las columnas de la tabla unida con `LEFT`.

---

## Caso 4. Un historial que tarda ocho segundos

**Nivel: 2**

**Enunciado.** El historial de un cliente tarda unos ocho segundos. La tabla `pedido` tiene 2 000 000 de
filas, con índice en la clave primaria y sin índice en `cliente_id` ni en `fecha`:

```sql
SELECT p.id, p.fecha, p.total
FROM pedido p
WHERE p.cliente_id = 7
  AND to_char(p.fecha, 'YYYY-MM') = '2026-11'
ORDER BY p.fecha DESC
LIMIT 20;
```

Los ocho segundos son los del servidor de producción del enunciado. Para reproducir la forma del plan se
generaron en PostgreSQL 19.0 dos millones de pedidos (el cliente 7 tiene 312 en noviembre de 2026) en un
portátil con la tabla en caché y el paralelismo desactivado (`SET max_parallel_workers_per_gather = 0`). Ahí
tarda 54 ms, no ocho segundos: cambian los tiempos, no la forma. Salida real de `EXPLAIN ANALYZE`:

```text
 Limit  (cost=49714.27..49714.28 rows=4 width=22) (actual time=54.331..54.332 rows=20.00 loops=1)
   ->  Sort  (cost=49714.27..49714.28 rows=4 width=22) (actual time=54.330..54.331 rows=20.00 loops=1)
         Sort Key: fecha DESC
         Sort Method: top-N heapsort  Memory: 27kB
         ->  Seq Scan on pedido p  (cost=0.00..49714.23 rows=4 width=22) (actual time=49.510..54.301 rows=312.00 loops=1)
               Filter: ((cliente_id = 7) AND (to_char(fecha, 'YYYY-MM'::text) = '2026-11'::text))
               Rows Removed by Filter: 1999987
 Planning Time: 0.047 ms
 Execution Time: 54.339 ms
```

**Se pide.**

1. Lee el plan: qué domina el tiempo, cuántas filas se leen y se conservan, y qué significa la diferencia
   entre filas estimadas y reales.
2. Explica por qué el índice de la clave primaria no sirve aquí.
3. Reescribe la consulta para que pueda usar un índice sobre `fecha`.
4. Propón el índice y explica el orden de sus columnas.
5. Indica cómo medirías antes y después, y qué coste tiene el índice.

**Solución.**

Paso 1. Domina un `Seq Scan`: se leen 2 000 000 filas para conservar 312. El trabajo depende de lo que se
lee, no de lo que se devuelve. El planificador estimó 4 filas y encontró 312: se equivocó por casi 80, porque
no tiene estadísticas de lo que devuelve `to_char` sobre una columna y usa una estimación fija. El sentido del
error depende de los datos: aquí subestima, y con otros datos puede sobrestimar. Lo que importa es la distancia.

Paso 2. El índice de la clave primaria ordena por `id`, no por `cliente_id` ni por fecha.

Paso 3. El problema es la forma del filtro. `to_char(fecha, ...)` aplica una función a la columna, y eso impide
usar un índice sobre ella. Un rango sobre la columna sí lo permite:

```sql
SELECT p.id, p.fecha, p.total
FROM pedido p
WHERE p.cliente_id = 7
  AND p.fecha >= DATE '2026-11-01'
  AND p.fecha <  DATE '2026-12-01'
ORDER BY p.fecha DESC
LIMIT 20;
```

Paso 4. Con igualdad sobre `cliente_id` y rango sobre `fecha`, la igualdad va primero y la columna de orden
después:

```sql
CREATE INDEX pedido_cliente_fecha_idx ON pedido (cliente_id, fecha DESC);
```

Con este índice el motor entra en las filas del cliente 7, ya ordenadas, y se detiene en veinte. Desaparece
el `Sort`. Salida real, con los mismos datos:

```text
 Limit  (cost=0.43..83.38 rows=20 width=22) (actual time=0.027..0.031 rows=20.00 loops=1)
   ->  Index Scan using pedido_cliente_fecha_idx on pedido p  (cost=0.43..133.15 rows=32 width=22) (actual time=0.026..0.030 rows=20.00 loops=1)
         Index Cond: ((cliente_id = 7) AND (fecha >= '2026-11-01'::date) AND (fecha < '2026-12-01'::date))
         Index Searches: 1
 Planning Time: 0.091 ms
 Execution Time: 0.038 ms
```

Con el filtro original (`to_char`) y el mismo índice, el plan sigue sin ser bueno: usa un `Bitmap Heap Scan`
sobre las 607 filas del cliente (312 en noviembre, 295 que descarta) y ordena. El índice solo se aprovecha del
todo tras reescribir el filtro.

Un índice solo sobre `cliente_id` habría ayudado, pero el motor tendría que leer y ordenar todos los pedidos
del cliente.

Paso 5. Se mide con `EXPLAIN (ANALYZE, BUFFERS)` antes y después, repitiendo cada prueba para descartar la
caché. El índice tiene coste: cada `INSERT` y cada cambio de `fecha` o `cliente_id` lo mantiene. Después hay
que comprobar con `pg_stat_user_indexes` que se usa.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (lectura del plan: `Seq Scan`, filas leídas y descartadas, estimado frente a real).
- Apartado 2: 2 puntos (la función sobre la columna como causa de que el índice no se use).
- Apartado 3: 2 puntos (filtro reescrito como rango, con el mismo resultado).
- Apartado 4: 2 puntos (índice compuesto con el orden correcto y explicación de por qué desaparece el `Sort`).
- Apartado 5: 2 puntos (medición antes y después y coste de escritura del índice).

**Comentario.** No todo se arregla con un índice. Aquí el índice solo sirve después de reescribir la consulta.
Antes de crear índices, lee el plan.

---

## Caso 5. La transferencia que pierde dinero

**Nivel: 3. Depuración**

**Enunciado.** Un servicio con `pg` hace transferencias entre cuentas. Esquema:

```sql
CREATE TABLE cuentas (
  id       integer PRIMARY KEY,
  titular  text NOT NULL,
  saldo    numeric(12,2) NOT NULL CHECK (saldo >= 0)
);
CREATE TABLE movimientos (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cuenta_origen   integer NOT NULL REFERENCES cuentas (id),
  cuenta_destino  integer NOT NULL REFERENCES cuentas (id),
  importe         numeric(12,2) NOT NULL CHECK (importe > 0)
);
```

Código defectuoso completo:

```js
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

export async function transferir(origenId, destinoId, importe) {
  const origen = await pool.query('SELECT saldo FROM cuentas WHERE id = $1', [origenId]);
  if (origen.rows[0].saldo < importe) {
    throw new Error('Saldo insuficiente');
  }
  await pool.query('UPDATE cuentas SET saldo = saldo - $1 WHERE id = $2', [importe, origenId]);
  await pool.query('UPDATE cuentas SET saldo = saldo + $1 WHERE id = $2', [importe, destinoId]);
  await pool.query(
    'INSERT INTO movimientos (cuenta_origen, cuenta_destino, importe) VALUES ($1, $2, $3)',
    [origenId, destinoId, importe]
  );
}
```

Datos: cuenta 1 (Ana Ruiz) con 500.00; cuenta 2 (Luis Mena) con 0.00. Al ejecutar `transferir(1, 99, 200)`,
con la cuenta 99 inexistente, el servicio responde:

```text
error: insert or update on table "movimientos" violates foreign key constraint "movimientos_cuenta_destino_fkey"
DETAIL:  Key (cuenta_destino)=(99) is not present in table "cuentas".
```

Y `SELECT saldo FROM cuentas WHERE id = 1;` devuelve 300.00.

**Se pide.**

1. Reproduce el fallo y diagnostica el estado de los saldos y el error, paso a paso.
2. Explica por qué este código puede dejar datos a medias, incluso con un solo proceso.
3. Escribe la corrección con una transacción explícita y la conexión bien tratada.
4. Explica qué pasa con dos transferencias a la vez sobre la misma cuenta, y qué error aparecía antes.
5. Indica qué anomalía de aislamiento evita la corrección y en qué nivel de aislamiento trabajas.

**Solución.**

Paso 1. El error nombra `movimientos`, la última sentencia, así que el débito y el crédito ya se ejecutaron.
Eso se confirma con `SELECT id, saldo FROM cuentas ORDER BY id;`: la cuenta 1 tiene 300.00. La cuenta 99 no
existe y `UPDATE ... WHERE id = 99` no falla: devuelve cero filas. Ese silencio es el segundo problema.

Paso 2. Cada `pool.query` pide una conexión, ejecuta una sentencia y la confirma sola. Son tres transacciones
distintas. Además, pueden ir por conexiones diferentes, así que un `BEGIN` enviado por una no protege a las
demás. La lectura del saldo tampoco está protegida: otra transferencia puede cambiarlo entre la lectura y la
escritura.

Paso 3. Corrección: una conexión, una transacción y la comprobación dentro del propio `UPDATE`:

```js
export async function transferir(origenId, destinoId, importe) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const retiro = await client.query(
      'UPDATE cuentas SET saldo = saldo - $1 WHERE id = $2 AND saldo >= $1',
      [importe, origenId]
    );
    if (retiro.rowCount !== 1) {
      throw new Error('Saldo insuficiente o cuenta origen inexistente');
    }
    const ingreso = await client.query(
      'UPDATE cuentas SET saldo = saldo + $1 WHERE id = $2',
      [importe, destinoId]
    );
    if (ingreso.rowCount !== 1) {
      throw new Error('Cuenta destino inexistente');
    }
    await client.query(
      'INSERT INTO movimientos (cuenta_origen, cuenta_destino, importe) VALUES ($1, $2, $3)',
      [origenId, destinoId, importe]
    );
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
```

Con este código, `transferir(1, 99, 200)` devuelve el error de cuenta destino inexistente, el `ROLLBACK` deshace
el débito y la cuenta 1 vuelve a 500.00.

Paso 4. Dos transferencias de 300 desde la cuenta 1 con 500.00. Con el código antiguo, las dos leen 500.00 y
pasan la comprobación. La segunda falla en la base de datos, no en el código:

```text
error: new row for relation "cuentas" violates check constraint "cuentas_saldo_check"
DETAIL:  Failing row contains (1, Ana Ruiz, -100.00).
```

El `CHECK` salva la integridad, pero el usuario ve un error interno y no «saldo insuficiente». Con el código
corregido, la segunda transferencia espera el bloqueo de la fila de la cuenta 1. Cuando la primera confirma,
reevalúa `saldo >= $1` sobre la fila ya actualizada, no encuentra ninguna (`rowCount` es 0) y lanza «Saldo
insuficiente».

Paso 5. Leer el saldo y escribirlo después produce una pérdida de actualización: dos transacciones leen el
mismo valor y gana la última escritura. El `UPDATE` con la condición evita esa anomalía porque comprueba la
fila bloqueada en el momento de escribir. PostgreSQL trabaja por defecto en `READ COMMITTED`, y con esta forma
de escribir no hace falta subir el aislamiento.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (reproducción y diagnóstico con el estado de las cuentas y el error interpretado).
- Apartado 2: 2 puntos (causa: transacciones independientes y conexiones distintas por `pool.query`).
- Apartado 3: 2 puntos (corrección con `BEGIN`, `COMMIT`, `ROLLBACK` y `release` en `finally`).
- Apartado 4: 2 puntos (dos transferencias a la vez, con el error antiguo y la reevaluación de la condición).
- Apartado 5: 2 puntos (pérdida de actualización evitada y nivel de aislamiento usado).

**Comentario.** El `pool` no es el culpable: el fallo está en tratar cada consulta como una unidad de trabajo.
Si dos transferencias cruzadas bloquean las filas en orden inverso, PostgreSQL aborta una con
`ERROR:  deadlock detected`. La defensa es bloquear siempre las cuentas en el mismo orden, por ejemplo de
menor a mayor `id`. Eso no está en la corrección y hace falta antes de producción.

---

## Caso 6. La búsqueda que devuelve todo

**Nivel: 2. Depuración**

**Enunciado.** Una API (interfaz de programación de aplicaciones) en Express 5 con `pg` tiene dos rutas. Código defectuoso completo:

```js
import express from 'express';
import pg from 'pg';

const app = express();
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

app.get('/usuarios/buscar', async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, nombre, email, rol FROM usuarios WHERE email = '" + req.query.email + "'"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/pedidos/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT * FROM pedidos WHERE id = ${req.params.id}`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000);
```

Con `GET /pedidos/abc`, la API responde:

```text
HTTP/1.1 500 Internal Server Error

{"error":"column \"abc\" does not exist"}
```

Y con `GET /usuarios/buscar?email=x' OR '1'='1` devuelve todos los usuarios, incluidos los administradores.

**Se pide.**

1. Explica cómo se forma la consulta final en cada ruta.
2. Explica qué dice el mensaje `column "abc" does not exist` sobre el problema real.
3. Reescribe las dos consultas con parámetros.
4. Añade validación de la entrada, con el código HTTP (protocolo de transferencia de hipertexto) adecuado.
5. Demuestra con `curl` que la corrección funciona y que no se filtran detalles internos.

**Solución.**

Paso 1. En la primera ruta, el texto del usuario se pega dentro de la sentencia. Con `x' OR '1'='1`, PostgreSQL
recibe `... WHERE email = 'x' OR '1'='1'`, y la condición es siempre verdadera. En la segunda ruta, la
plantilla pone el valor sin comillas. Con `abc`, la sentencia es `... WHERE id = abc`, y `abc` se toma como
nombre de columna.

Paso 2. El mensaje no es de tipo, sino de nombre: PostgreSQL busca una columna `abc`. Es una pista de
inyección, porque demuestra que lo que llega del usuario se interpreta como SQL (lenguaje de consulta estructurado). Además, devolver `err.message`
filtra nombres de tablas y columnas, y eso ayuda a un atacante. Para diagnosticar, busca toda concatenación
o plantilla que contenga datos de `req`. Si necesitas ver la sentencia final, regístrala solo en local.

Paso 3. Consultas parametrizadas. El valor viaja aparte de la sentencia, y el motor nunca lo interpreta como SQL:

```js
app.get('/usuarios/buscar', async (req, res) => {
  const email = typeof req.query.email === 'string' ? req.query.email : '';
  try {
    const { rows } = await pool.query(
      'SELECT id, nombre, email, rol FROM usuarios WHERE email = $1', [email]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  }
});
```

Paso 4. Parametrizar protege la sentencia; validar comprueba que el dato tenga sentido. Hacen falta las dos.
Para `id` se exige un entero positivo:

```js
app.get('/pedidos/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'id no válido' });
  }
  try {
    const { rows } = await pool.query('SELECT * FROM pedidos WHERE id = $1', [id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  }
});
```

Escapar comillas a mano no vale: es frágil y depende del motor.

Paso 5. Con la API en `localhost`:

```text
curl -i -G --data-urlencode "email=x' OR '1'='1" http://localhost:3000/usuarios/buscar
HTTP/1.1 200 OK
[]

curl -i "http://localhost:3000/pedidos/0%20OR%201=1"
HTTP/1.1 400 Bad Request
{"error":"id no válido"}
```

Salidas esperadas. La práctica se ejecuta contra un servidor local de laboratorio, nunca contra un sistema real.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (concatenación identificada en las dos rutas, con la sentencia final escrita).
- Apartado 2: 2 puntos (el mensaje literal leído como señal de inyección y de filtración).
- Apartado 3: 2 puntos (consultas con `$1` y separación entre sentencia y valores explicada).
- Apartado 4: 2 puntos (validación de `id` y de `email`, con 400 y sin concatenar).
- Apartado 5: 2 puntos (prueba con `curl` antes y después, con error genérico).

**Comentario.** Validar no sustituye a parametrizar. Un `id` validado como entero es seguro, pero eso no es un
diseño: lo que protege de verdad es el parámetro, y la validación da buenos mensajes.

---

## Caso 7. La migración que se para a mitad

**Nivel: 2. Depuración**

**Enunciado.** La tabla `clientes` tiene 48 050 filas importadas de un CSV (valores separados por comas), 38 de ellas sin correo. La tabla `pedidos` referencia
`clientes.id` con una clave foránea. Quieres que el correo sea único y que el teléfono sea obligatorio. Script
defectuoso completo:

```sql
-- migracion_0007_clientes_email.sql
BEGIN;

ALTER TABLE clientes ADD CONSTRAINT clientes_email_key UNIQUE (email);
ALTER TABLE clientes ALTER COLUMN telefono SET NOT NULL;

COMMIT;
```

Lo ejecutas con `psql -v ON_ERROR_STOP=1 -f migracion_0007_clientes_email.sql` y aparece:

```text
psql:migracion_0007_clientes_email.sql:4: ERROR:  could not create unique index "clientes_email_key"
DETAIL:  Key (email)=(ana.ruiz@example.com) is duplicated.
```

**Se pide.**

1. Explica los dos errores que aparecerán, en orden, y qué hace PostgreSQL con el resto del script.
2. Escribe las consultas que cuantifican el problema antes de tocar nada.
3. Resuelve los duplicados sin perder pedidos.
4. Decide qué hacer con el teléfono nulo y justifica la decisión.
5. Escribe el script corregido y la salida esperada.

**Solución.**

Paso 1. El segundo error aparecerá al corregir el primero:

```text
psql:migracion_0007_clientes_email.sql:5: ERROR:  column "telefono" of relation "clientes" contains null values
```

Como el script va dentro de `BEGIN`, PostgreSQL deshace todo lo anterior: el `UNIQUE` no queda a medias. Eso es
lo bueno de las transacciones de DDL. Con `ON_ERROR_STOP=1`, `psql` se detiene en el primer error y los siguientes
no llegan a ejecutarse; sin esa opción, las sentencias que siguen fallan con `current transaction is aborted,
commands ignored until end of transaction block` y el `COMMIT` acaba en `ROLLBACK`. Los errores salen de uno en uno.

Paso 2. Diagnóstico de duplicados, con sus identificadores:

```sql
SELECT email, count(*) AS veces, array_agg(id ORDER BY id) AS ids
FROM clientes
WHERE email IS NOT NULL
GROUP BY email
HAVING count(*) > 1
ORDER BY veces DESC, email;
```

Salida esperada:

```text
email                   | veces |      ids
------------------------+-------+----------------
luis.mena@example.com   |     3 | {88,901,1204}
ana.ruiz@example.com    |     2 | {17,30412}
```

Nulos en teléfono: `SELECT count(*) FROM clientes WHERE telefono IS NULL;` devuelve `37`. Si el negocio considera iguales `Ana@example.com` y `ana@example.com`, el `UNIQUE` sobre `email` no los detecta: haría falta un índice único sobre `lower(email)`. Los nulos no son
duplicados en un `UNIQUE`, así que la consulta los excluye de forma explícita.

Paso 3. Se conserva el identificador más bajo de cada correo, se reasignan sus pedidos y se borran los demás.
El orden importa: si se borra antes, la clave foránea de `pedidos` lo impide.

```sql
CREATE TEMP TABLE dup_clientes AS
SELECT id, first_value(id) OVER (PARTITION BY email ORDER BY id) AS conservar
FROM clientes
WHERE email IS NOT NULL;

UPDATE pedidos p SET cliente_id = d.conservar
FROM dup_clientes d
WHERE p.cliente_id = d.id AND d.id <> d.conservar;

DELETE FROM clientes c
USING dup_clientes d
WHERE c.id = d.id AND d.id <> d.conservar;
```

Salidas reales: `SELECT 48012`, `UPDATE 8`, `DELETE 3` (dos de Luis y una de Ana). El 8 es el número de pedidos de los clientes que se eliminan; en tu base será otro.

Paso 4. Teléfono nulo. Hay dos opciones: rellenar los 37 nulos con un texto como «sin teléfono» para cumplir
el `NOT NULL`, o dejar ese cambio para una migración aparte cuando el negocio decida qué poner. Elijo la segunda.
Un texto que parece un número rompe la lógica de contacto, y la base de datos no puede saber que el valor es
falso.

Paso 5. Script corregido:

```sql
-- migracion_0007_clientes_email.sql (corregida)
BEGIN;

CREATE TEMP TABLE dup_clientes AS
SELECT id, first_value(id) OVER (PARTITION BY email ORDER BY id) AS conservar
FROM clientes
WHERE email IS NOT NULL;

UPDATE pedidos p SET cliente_id = d.conservar
FROM dup_clientes d
WHERE p.cliente_id = d.id AND d.id <> d.conservar;

DELETE FROM clientes c
USING dup_clientes d
WHERE c.id = d.id AND d.id <> d.conservar;

ALTER TABLE clientes ADD CONSTRAINT clientes_email_key UNIQUE (email);

COMMIT;
```

Salida real con `ON_ERROR_STOP=1`: `BEGIN`, `SELECT 48012`, `UPDATE 8`, `DELETE 3`, `ALTER TABLE`, `COMMIT`. Después, ningún pedido queda huérfano.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (los dos errores literales en orden y el efecto de `BEGIN` sobre el script).
- Apartado 2: 2 puntos (consultas de duplicados y de nulos, con salida esperada).
- Apartado 3: 2 puntos (duplicados resueltos reasignando pedidos antes de borrar).
- Apartado 4: 2 puntos (decisión sobre el teléfono nulo, en migración aparte y justificada).
- Apartado 5: 2 puntos (script corregido y salida esperada con `ON_ERROR_STOP`).

**Comentario.** Antes de una migración con datos existentes, haz una copia con `pg_dump` y cuenta lo que va a
cambiar. Las migraciones se escriben como preguntas sobre los datos: ¿hay duplicados?, ¿hay nulos?, ¿qué filas
dependen de las que voy a borrar?

---

## Caso 8. Índice o cambio de modelo

**Nivel: 3. Decisión**

**Enunciado.** La tienda tiene 2 000 000 de pedidos y 6 000 000 de líneas. El modelo es `pedido (id,
cliente_id, fecha)` y `pedido_linea (pedido_id, producto_id, cantidad, precio_unitario)`, donde el precio se
copia en la línea al vender. La pantalla del cliente va bien con el índice del caso 4. El panel de
administración muestra las ventas diarias de los últimos 30 días: tarda unos 2300 ms y debe bajar de 200 ms.
Hay dos propuestas defendibles:

- **Opción A.** Índice sobre `pedido (fecha)` y una vista materializada de ventas diarias, refrescada cada noche.
- **Opción B.** Columna `total` en `pedido`, mantenida por un disparador en cada cambio de `pedido_linea`.

**Se pide.**

1. Mide el panel y explica por qué es lento.
2. Compara las dos opciones con criterios explícitos: coste de escritura, frescura, riesgo y complejidad.
3. Escribe el código de la opción que elijas.
4. Elige una, di en qué condición cambiarías y explica por qué no decides por gusto.
5. Indica qué apartados del técnico integra tu solución y por qué.

**Solución.**

Paso 1. El panel suma las líneas de todos los pedidos del periodo:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT p.fecha::date AS dia, SUM(pl.cantidad * pl.precio_unitario) AS ventas
FROM pedido p
JOIN pedido_linea pl ON pl.pedido_id = p.id
WHERE p.fecha >= now() - interval '30 days'
GROUP BY p.fecha::date
ORDER BY 1;
```

El problema es el volumen: cada consulta lee cientos de miles de líneas. Un índice ayuda a encontrar los
pedidos, pero no evita leer sus líneas. Mide antes de decidir.

Medición real con 2 000 000 de pedidos y 6 000 000 de líneas generados en PostgreSQL 19.0 (portátil, caché
caliente, paralelismo activado): 759 ms sin índice, con `Parallel Seq Scan` sobre las líneas; 189 ms con el
índice sobre `fecha` (el plan sigue recorriendo las 6 000 000 de líneas); 0,06 ms leyendo la vista
materializada de 926 filas. El refresco completo tarda unos 3 s. Los 2300 ms del enunciado son el dato de partida
de un servidor más lento: con un índice solo, en esta máquina ya se cumpliría el objetivo de 200 ms, y por eso se
mide antes de añadir la vista.

Paso 2. Comparación:

| Criterio | Opción A: índice y vista materializada | Opción B: columna `total` con disparador |
| --- | --- | --- |
| Coste de escritura | Bajo: la venta no cambia | Medio: el disparador recalcula en cada línea |
| Frescura | La del último refresco, normalmente la de anoche | Inmediata, dentro de la transacción |
| Riesgo | Un dato de ayer parece de hoy si no se comunica | Total incompleto si el disparador no bloquea bien |
| Complejidad | Un refresco programado y un índice único | Función, disparador y relleno inicial |

Paso 3. Código de la opción A. La vista necesita un índice único para poder refrescarse sin bloquear las lecturas:

```sql
CREATE INDEX pedido_fecha_idx ON pedido (fecha);

CREATE MATERIALIZED VIEW ventas_diarias AS
SELECT p.fecha::date AS dia, SUM(pl.cantidad * pl.precio_unitario) AS ventas
FROM pedido p
JOIN pedido_linea pl ON pl.pedido_id = p.id
GROUP BY p.fecha::date;

CREATE UNIQUE INDEX ventas_diarias_dia_key ON ventas_diarias (dia);

REFRESH MATERIALIZED VIEW CONCURRENTLY ventas_diarias;

SELECT dia, ventas FROM ventas_diarias
WHERE dia >= current_date - 30
ORDER BY dia;
```

Sin el índice único, `REFRESH ... CONCURRENTLY` no se ejecuta. El panel lee treinta filas.

Paso 4. Elijo la opción A. El panel tolera el dato de anoche, y la tienda escribe muchas líneas que pagarían el
disparador. Además, la A no cambia el modelo que ya funciona. Cambiaría a la B si el negocio pide el panel en
tiempo real, o si el panel decide algo al segundo, como un límite de compra: entonces la frescura vale más que
el coste de escribir. No es una razón válida decir «desnormalizar es más rápido»: la copia acelera la lectura
y encarece y arriesga la escritura, y eso hay que decirlo.

Un ORM (mapeo objeto-relacional) no decide esto. Puede generar cualquiera de las dos consultas, pero la vista, el disparador y el refresco
viven en el esquema. Hay que dejar escrito quién es el dueño de cada cosa.

Paso 5. La solución integra apartados de las dos partes del técnico. De la parte 1: la vista materializada y la
desnormalización consciente del precio en la línea, que hace correcto el dato histórico. De la parte 2: los
índices (`pedido_fecha_idx` y la clave única de la vista) y las transacciones y disparadores que la opción B
necesitaría si se elige. Sin el precio en la línea, el panel sería rápido y daría importes que cambian al cambiar
el catálogo.

**Rúbrica (10 puntos).**

- Apartado 1: 2 puntos (medición con `EXPLAIN ANALYZE` y explicación de la agregación sobre todas las líneas).
- Apartado 2: 2 puntos (comparación con los cuatro criterios, sin sesgo hacia una opción).
- Apartado 3: 2 puntos (código de la opción elegida correcto, con el índice único para el refresco).
- Apartado 4: 2 puntos (decisión con criterio explícito y la condición que la cambiaría).
- Apartado 5: 2 puntos (integración de al menos dos apartados del técnico, con su razón).

**Comentario.** Antes de desnormalizar, mide. Una columna `total` es una copia, y toda copia exige actualizarla
dentro de la misma transacción. La pregunta no es cuál es más rápida, sino qué error acepta el negocio: un
dato de ayer o un total incompleto.

---

## Autocorrección

Escribe tu nota de cada caso. Si es inferior a 7, repasa el apartado del técnico de la tabla y vuelve a resolver
el caso sin mirar la solución.

| Caso | Nota de corte | Qué repasar | Apartado del técnico |
| --- | --- | --- | --- |
| 1 | 7 sobre 10 | Claves, cardinalidad y DDL con restricciones | Parte 1, apartado 1 «Fundamentos y modelo mental» y apartados 2.2 y 2.3 |
| 2 | 7 sobre 10 | Dependencias funcionales y descomposición | Parte 1, apartado 1 (normalización de 1FN a BCNF y desnormalización consciente) |
| 3 | 7 sobre 10 | Uniones, agregación y el `NULL` en `LEFT JOIN` | Parte 1, apartados 2.8, 2.9 y 2.11 |
| 4 | 7 sobre 10 | Plan de ejecución, filtros que usan el índice e índices compuestos | Parte 2, «Índices» y «Plan de ejecución con EXPLAIN ANALYZE» |
| 5 | 7 sobre 10 | Transacciones, anomalías y el pool de conexiones | Parte 2, «Transacciones y aislamiento», «Bloqueos» y «Acceso desde Node con pg» |
| 6 | 7 sobre 10 | Consultas parametrizadas y validación de entrada | Parte 2, «Acceso desde Node con pg» |
| 7 | 7 sobre 10 | Migraciones con datos existentes y orden de operaciones | Parte 2, «Migraciones» y «Transacciones y aislamiento» |
| 8 | 7 sobre 10 | Vistas materializadas, disparadores y decisión | Parte 1, apartado 2.12 «Vistas y vistas materializadas», y Parte 2, «Procedimientos, funciones, disparadores y cursores» |

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
