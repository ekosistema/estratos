---
title: "Acceso a datos · Resumen técnico, parte 2"
description: "Transacciones y aislamiento, índices y plan de ejecución con EXPLAIN ANALYZE, procedimientos, copias y permisos, y acceso seguro desde Node con pg, ORM, migraciones, JSON y NoSQL."
section: servidor
unit: datos
unit_n: 5
kind: tecnico
order: 40
revision: 2026-11
estado: borrador
parte: 2
ejecutado: parcial
entorno: "PostgreSQL 19.0 (imagen oficial postgres:19 en Docker 29.9 sobre Windows), psql 19.0, Node 26.13, pg 8.23.1, 28 de noviembre de 2026"
tags:
  - sql
  - modelo-relacional
  - transacciones
  - resumen-tecnico
---

# Acceso a datos · Resumen técnico, parte 2

**Estado de ejecución: parcial.** El 28 de noviembre de 2026 se ejecutaron contra PostgreSQL 19.0 (imagen oficial en Docker) y Node 26.13 los seis procedimientos, los siete errores y los ejemplos de SQL (lenguaje de consulta estructurado) de las secciones de sintaxis. Las salidas que aparecen son las reales de esa ejecución; las cifras de tiempo y de coste cambian en tu máquina. No se ejecutaron: un ORM (mapeo objeto-relacional), una herramienta de migraciones, la copia física con archivado de WAL (registro de escritura anticipada) ni ningún sistema NoSQL. Cuando un dato no está verificado, lleva `[comprobar]`. La parte 1 (modelo, normalización, DDL, DML y consultas) no se repite aquí: se da por leída.

## Mapa del documento

1. [Fundamentos y modelo mental](#fundamentos-y-modelo-mental): cómo decide el motor y qué es una transacción.
2. [Sintaxis, tablas y API (interfaz de programación de aplicaciones)](#sintaxis-tablas-y-api): el cuerpo denso, con una línea de decisión por grupo.
   - [Transacciones y aislamiento](#transacciones-y-aislamiento)
   - [Bloqueos](#bloqueos)
   - [Índices](#índices)
   - [Plan de ejecución con EXPLAIN ANALYZE](#plan-de-ejecución-con-explain-analyze)
   - [Optimización: consulta o modelo](#optimización-consulta-o-modelo)
   - [Procedimientos, funciones, disparadores y cursores](#procedimientos-funciones-disparadores-y-cursores)
   - [Permisos y roles](#permisos-y-roles)
   - [Copias y restauración](#copias-y-restauración)
   - [Acceso desde Node con pg](#acceso-desde-node-con-pg)
   - [ORM y sus límites](#orm-y-sus-límites)
   - [Migraciones](#migraciones)
   - [Ficheros planos y CSV (valores separados por comas)](#ficheros-planos-y-csv)
   - [JSON (notación de objetos de JavaScript) en la base](#json-en-la-base)
   - [XML (lenguaje de marcado extensible) y XPath como legado](#xml-y-xpath-como-legado)
   - [Panorama NoSQL y almacenes de datos](#panorama-nosql-y-almacenes-de-datos)
3. [Procedimientos paso a paso](#procedimientos-paso-a-paso): seis prácticas numeradas con comandos y salida esperada.
4. [Decisiones técnicas](#decisiones-técnicas): cuatro decisiones con problema, opciones, criterio y coste.
5. [Errores frecuentes y diagnóstico](#errores-frecuentes-y-diagnóstico): síntoma, causa, comprobación y arreglo.
6. [Perspectiva profesional](#perspectiva-profesional)
7. [Para profundizar](#para-profundizar)

## Fundamentos y modelo mental

Cuando la aplicación envía una sentencia, el motor hace tres cosas en orden. Primero analiza la sintaxis y comprueba que los nombres existen. Después planifica: decide cómo leer los datos (si usa un índice, en qué orden une las tablas, si ordena en memoria o usa un índice que ya tiene el orden). Por último ejecuta el plan elegido. La segunda etapa es la que casi nunca ves y la que explica casi todos los problemas de rendimiento.

El planificador no conoce la respuesta. Trabaja con estadísticas sobre cuántas filas hay y cuántos valores distintos tiene cada columna, y esas estadísticas las recoge `ANALYZE`. Si las estadísticas están viejas, o si la consulta filtra por algo que el planificador no puede estimar bien, el plan es malo aunque el SQL sea correcto. Por eso en este documento se mide con `EXPLAIN ANALYZE` antes de decidir nada.

Una transacción es un bloque con garantías. PostgreSQL guarda varias versiones de cada fila (a esto se le llama control de concurrencia multiversión, MVCC). Gracias a eso, un `SELECT` ve una foto coherente de la base sin esperar a los escritores, y los escritores tampoco esperan a los lectores. Lo que sí se bloquea son dos escrituras sobre la misma fila. Esa diferencia, que los lectores no bloquean, es la base de casi todas las decisiones de este documento.

Cuatro reglas que se usan a lo largo del texto:

1. Una transacción es una unidad: o se aplica entera o no se aplica. Lo que otra sesión ve mientras tanto depende del nivel de aislamiento.
2. Un índice se usa solo si el planificador estima que leer por el índice cuesta menos que leer la tabla entera. Con pocas filas que cumplan el filtro gana el índice; con muchas, gana la lectura secuencial.
3. Un plan de ejecución se lee desde los nodos más internos (los más sangrados) hacia fuera. Cada nodo recibe filas de los de abajo y las pasa hacia arriba.
4. El valor que escribe un usuario nunca debe formar parte del texto SQL. Viaja aparte, como dato, y así no puede cambiar la sentencia.

## Sintaxis, tablas y API

Cada grupo de sintaxis termina con una línea **Decisión.** que dice cuándo usar cada opción y qué se rompe al elegir mal.

### Transacciones y aislamiento

La forma básica es la misma en cualquier SQL:

```sql
BEGIN;                                  -- abre la transacción
UPDATE cuentas SET saldo = saldo - 100 WHERE id = 1;
UPDATE cuentas SET saldo = saldo + 100 WHERE id = 2;
COMMIT;                                 -- confirma las dos a la vez
-- ROLLBACK;                            -- o deshace las dos
```

Dentro de una transacción puedes crear puntos de guardado para deshacer solo una parte:

```sql
BEGIN;
INSERT INTO clientes (email, nombre) VALUES ('ana@ejemplo.com', 'Ana');
SAVEPOINT antes_del_pedido;
INSERT INTO pedidos (cliente_id) VALUES (999);   -- falla si no existe el cliente 999 (tabla vacía)
ROLLBACK TO SAVEPOINT antes_del_pedido;          -- deshace solo el pedido
COMMIT;                                          -- el cliente sí queda guardado
```

El nivel de aislamiento se elige por transacción:

```sql
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT saldo FROM cuentas WHERE id = 1;
COMMIT;
```

Lo que cada nivel permite, según el estándar SQL, y lo que hace PostgreSQL:

| Nivel | Anomalías que el estándar permite | Comportamiento en PostgreSQL |
| --- | --- | --- |
| READ UNCOMMITTED | Lectura sucia, no repetible y fantasma | Se comporta como READ COMMITTED: nunca lees datos no confirmados |
| READ COMMITTED | No repetible y fantasma | Es el valor por defecto. Cada sentencia ve lo confirmado al empezar esa sentencia |
| REPEATABLE READ | Fantasma | Toda la transacción ve la foto tomada en su primera sentencia. Puede lanzar error 40001 |
| SERIALIZABLE | Ninguna | Detecta dependencias peligrosas entre transacciones. Puede lanzar 40001, y hay que reintentar |

Una lectura sucia es leer un valor que otra transacción escribió y luego deshizo. Una lectura no repetible es leer la misma fila dos veces y obtener valores distintos porque otra transacción la cambió y confirmó entre medias. Un fantasma es repetir una consulta con filtro y encontrar filas nuevas que otra transacción insertó y confirmó. PostgreSQL no permite lecturas sucias en ningún nivel.

Cuando dos transacciones leen un saldo, calculan un nuevo valor en la aplicación y lo escriben, el resultado puede perder una de las dos actualizaciones. Ese fallo es silencioso: no hay error, solo un saldo equivocado. El procedimiento 2 lo reproduce.

**Decisión.** Usa READ COMMITTED, que es el valor por defecto, para operaciones que se resuelven en una sola sentencia o que bloquean lo que leen antes de decidir. Usa REPEATABLE READ o SERIALIZABLE cuando una transacción lee mucho, calcula algo complejo y escribe después, y acepta reintentar la transacción entera si PostgreSQL devuelve 40001. Si eliges un nivel alto sin reintentar, el usuario verá un error intermitente que no reproduce nadie. Si eliges READ COMMITTED para una lectura seguida de escritura, perderás actualizaciones sin ningún aviso.

### Bloqueos

Un bloqueo explícito dice «esta fila es mía hasta que termine». Las variantes más usadas:

```sql
SELECT saldo FROM cuentas WHERE id = 1 FOR UPDATE;                 -- bloquea para escribir
SELECT saldo FROM cuentas WHERE id = 1 FOR SHARE;                  -- otros leen, nadie actualiza
SELECT id FROM tareas WHERE estado = 'pendiente'
  ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;                      -- salta filas ya bloqueadas
SELECT saldo FROM cuentas WHERE id = 1 FOR UPDATE NOWAIT;          -- error inmediato si está bloqueada
SET lock_timeout = '2s';                                           -- falla tras 2 segundos de espera
```

`FOR UPDATE` evita que otra transacción cambie la fila entre tu lectura y tu escritura. `SKIP LOCKED` es la base de una cola de trabajo: varios procesos toman tareas distintas sin esperarse. `NOWAIT` sirve cuando una pantalla no puede quedarse esperando. `lock_timeout` pone un límite a la espera, y es la forma más sencilla de convertir un bloqueo colgado en un error que la aplicación pueda gestionar.

**Decisión.** Usa `FOR UPDATE` cuando lees para decidir y escribes después en la misma transacción. Usa `SKIP LOCKED` para colas de trabajo, `NOWAIT` o `lock_timeout` cuando una petición de usuario no debe esperar sin límite. Evita `LOCK TABLE` salvo en migraciones controladas: bloquea a todos. Si bloqueas filas en orden distinto en dos transacciones, obtendrás un interbloqueo (deadlock), y si no pones límite de espera, una petición se quedará colgada sin error.

### Índices

Un índice se crea con `CREATE INDEX`. Por defecto es de tipo B-tree:

```sql
CREATE INDEX idx_pedidos_cliente ON pedidos (cliente_id);
CREATE UNIQUE INDEX idx_clientes_email ON clientes (lower(email));  -- índice de expresión
CREATE INDEX idx_pedidos_pendientes ON pedidos (cliente_id)
  WHERE pagado = false;                                             -- índice parcial
CREATE INDEX idx_pedidos_cubierto ON pedidos (cliente_id) INCLUDE (creado);  -- columnas extra
CREATE INDEX CONCURRENTLY idx_pedidos_creado ON pedidos (creado);   -- no bloquea escrituras
```

Los tipos y para qué sirven:

| Tipo | Sirve para | No sirve para |
| --- | --- | --- |
| B-tree (por defecto) | Igualdad, rangos, orden y `LIKE 'abc%'` (con `text_pattern_ops` si la collation no es C) | Buscar una cadena en medio del texto |
| hash | Igualdad (`=`) | Rangos, orden |
| GIN (índice invertido generalizado) | Contención y claves de `jsonb` (`@>`, `?`), arrays y búsqueda de texto | Rangos y orden |

Un índice parcial solo contiene las filas que cumplen su condición, así que es más pequeño y más barato de mantener. Un índice de expresión sirve solo si la consulta usa exactamente la misma expresión: un índice sobre `lower(email)` no ayuda a `WHERE email = 'x'`. `INCLUDE` añade columnas que no se buscan, pero que permiten responder la consulta solo con el índice. `CREATE INDEX CONCURRENTLY` no bloquea las escrituras, pero tarda más, no puede ir dentro de un bloque `BEGIN ... COMMIT` y puede dejar un índice inválido si falla, que hay que borrar a mano.

**Decisión.** Crea un índice para una consulta concreta que lo use y que hayas visto en un plan lento; no por intuición. Usa B-tree por defecto, GIN para `jsonb` y búsqueda de texto, y un índice parcial cuando casi todas las consultas filtran la misma condición. Si creas un índice que ninguna consulta usa, pagas su coste en cada `INSERT`, `UPDATE` y `DELETE` sin recibir nada a cambio. Si eliges mal el tipo, el planificador lo ignora y la consulta sigue leyendo toda la tabla.

### Plan de ejecución con EXPLAIN ANALYZE

Tres formas, con diferencias que importan:

```sql
EXPLAIN SELECT * FROM pedidos WHERE cliente_id = 42;                  -- estima, no ejecuta
EXPLAIN ANALYZE SELECT * FROM pedidos WHERE cliente_id = 42;          -- ejecuta y mide
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM pedidos WHERE cliente_id = 42;  -- además cuenta páginas
```

`EXPLAIN` solo estima. `EXPLAIN ANALYZE` ejecuta la sentencia de verdad, así que si es un `UPDATE` o un `DELETE` cambia datos. Para probar sentencias que escriben, envuélvelas en una transacción que termine en `ROLLBACK`:

```sql
BEGIN;
EXPLAIN ANALYZE DELETE FROM pedidos WHERE pagado = false;
ROLLBACK;
```

Cada nodo del plan muestra estos campos:

- `cost=inicio..total`: coste estimado en unidades internas del planificador. No son milisegundos. Sirve para comparar planes entre sí, no para medir tiempo.
- `rows`: filas que el planificador estima que devolverá ese nodo.
- `actual time=inicio..total`: tiempo real en milisegundos, con la primera fila y con la última.
- `rows` dentro de `actual`: filas que devolvió de verdad.
- `loops`: cuántas veces se ejecutó el nodo. Si es 5000, el tiempo que aparece es por ejecución y hay que multiplicar.

La señal más útil es la distancia entre `rows` estimadas y `rows` reales. Si el planificador estima 1 fila y llegan 50 000, elegirá un bucle anidado donde convenía un hash join, y la consulta tardará minutos. Esa diferencia casi siempre se corrige con `ANALYZE` o con un índice que dé mejor información.

**Decisión.** Usa `EXPLAIN` cuando quieras ver el plan sin coste, por ejemplo sobre una tabla de producción grande. Usa `EXPLAIN ANALYZE` en entornos de prueba o dentro de una transacción con `ROLLBACK`, y `BUFFERS` cuando sospeches que el problema es leer demasiadas páginas. Si lees solo el coste y no miras las filas estimadas frente a las reales, optimizarás el plan equivocado.

### Optimización: consulta o modelo

Antes de crear un índice o de reescribir una consulta, conviene saber dónde está el problema. Algunos se arreglan en la consulta y otros solo en el modelo o en la aplicación:

| Síntoma en el plan o en la aplicación | Dónde se arregla | Qué hacer |
| --- | --- | --- |
| Un filtro envuelve la columna en una función (`lower(email)`) | Consulta o índice | Índice de expresión con la misma función |
| `SELECT *` trae columnas anchas que no se usan | Consulta | Listar solo las columnas necesarias |
| Borrar un cliente tarda porque recorre todos sus pedidos (línea `Trigger for constraint` con tiempo alto) | Modelo | Índice sobre la columna que referencia la clave foránea |
| La aplicación hace una consulta por cada pedido de una lista | Aplicación | Una sola consulta con `IN` o con `JOIN` |
| Fechas guardadas como `text` que se comparan como texto | Modelo | Tipo `date` o `timestamptz` |
| Estadísticas viejas tras una carga masiva | Mantenimiento | `ANALYZE` sobre la tabla |
| Tabla que crece sin límite y casi todas las consultas filtran por año | Modelo | Particionado por rango (valorar, no aplicar por defecto) |

Un detalle que sorprende a casi todo el mundo: PostgreSQL no crea un índice en la columna que referencia una clave foránea. La clave foránea comprueba el padre al insertar, pero al borrar el padre tiene que buscar en la tabla hija, y sin índice esa búsqueda lee la tabla entera. El procedimiento 3 muestra el índice en una consulta y el error 6 muestra el coste en el borrado.

**Decisión.** Arregla primero en la consulta si el problema es de forma (una función, un `SELECT *`, una consulta por fila). Arregla en el modelo si el problema es de tipos, de claves o de volumen, porque ningún índice compensa una columna que guarda fechas como texto. Arregla en la aplicación si el problema es el número de viajes a la base. Si intentas arreglar un modelo malo con índices, cada cambio de requisitos añadirá otro índice y las escrituras se volverán lentas.

### Procedimientos, funciones, disparadores y cursores

Una función devuelve un valor y se puede usar dentro de una consulta:

```sql
CREATE FUNCTION total_pedido(p_pedido integer)
RETURNS numeric
LANGUAGE sql
STABLE                      -- no modifica datos y da el mismo resultado en la misma sentencia
AS $$
  SELECT COALESCE(sum(cantidad * precio), 0)
  FROM lineas_pedido
  WHERE pedido_id = p_pedido;
$$;

SELECT id, total_pedido(id) AS total FROM pedidos WHERE id = 1;
```

Un procedimiento no devuelve valor, se invoca con `CALL` y, en PL/pgSQL, puede controlar transacciones (confirmar o deshacer dentro del propio cuerpo). Un disparador ejecuta una función automáticamente antes o después de una escritura:

```sql
CREATE PROCEDURE transferir(origen integer, destino integer, importe numeric)
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE cuentas SET saldo = saldo - importe WHERE id = origen;
  UPDATE cuentas SET saldo = saldo + importe WHERE id = destino;
END;
$$;

CALL transferir(1, 2, 50);

CREATE TABLE auditoria (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cuenta_id      integer NOT NULL,
  saldo_anterior numeric(12,2),
  saldo_nuevo    numeric(12,2),
  cuando         timestamptz NOT NULL DEFAULT now()
);

CREATE FUNCTION registrar_saldo() RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- NEW es la fila nueva y OLD la anterior
  IF NEW.saldo IS DISTINCT FROM OLD.saldo THEN
    INSERT INTO auditoria (cuenta_id, saldo_anterior, saldo_nuevo)
    VALUES (NEW.id, OLD.saldo, NEW.saldo);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER cuentas_auditoria
  AFTER UPDATE ON cuentas
  FOR EACH ROW EXECUTE FUNCTION registrar_saldo();
```

Un cursor recorre un resultado por bloques sin cargarlo entero en memoria. Solo existe dentro de una transacción:

```sql
BEGIN;
DECLARE c_pedidos CURSOR FOR SELECT id, cliente_id FROM pedidos ORDER BY id;
FETCH 2 FROM c_pedidos;
CLOSE c_pedidos;
COMMIT;
```

**Decisión.** Pon la lógica en la base cuando debe cumplirse siempre, sea cual sea la aplicación que escribe (una restricción `CHECK`, una clave foránea, un disparador de auditoría) o cuando una operación de varios pasos debe ser atómica para varias aplicaciones. Déjala en la aplicación cuando cambia con frecuencia, depende de servicios externos o necesita pruebas unitarias cómodas. Los disparadores hacen trabajo invisible: quien lee el `UPDATE` no sabe que se escribe una auditoría, y se depura peor. Si pones en la base una regla que luego cambia, tendrás que migrar la función y coordinar despliegues.

### Permisos y roles

En PostgreSQL un rol puede ser un usuario o un grupo. Una aplicación debe conectarse con un rol que solo tenga los permisos que necesita:

```sql
CREATE ROLE app_pedidos LOGIN PASSWORD 'sustituir-por-secreto-del-gestor';
GRANT CONNECT ON DATABASE tienda_p2 TO app_pedidos;
GRANT SELECT, INSERT, UPDATE ON clientes, pedidos, lineas_pedido TO app_pedidos;
GRANT USAGE, SELECT ON SEQUENCE pedidos_id_seq TO app_pedidos;
-- Sin DELETE: la aplicación no puede borrar pedidos.
```

Los permisos por defecto de tablas nuevas no se heredan solos. Si vas a crear tablas después, hay que decirlo:

```sql
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT ON TABLES TO informes;
```

**Decisión.** Crea un rol por aplicación o por servicio, con `SELECT`, `INSERT` y `UPDATE` solo en las tablas que toca, y nunca con permisos de superusuario. Los informes van en un rol de solo lectura. Si la aplicación se conecta como propietario de las tablas o como superusuario, cualquier fallo de inyección SQL tiene acceso a todo: borrar tablas, leer otros esquemas o cambiar roles. Si el rol tiene más permisos de los necesarios, el coste aparece cuando alguien compromete la aplicación, no antes.

### Copias y restauración

`pg_dump` genera una copia lógica de una base. Tiene tres formatos útiles: `custom` (binario comprimido, se restaura con `pg_restore` y permite elegir objetos), `plain` (SQL legible) y `directory` (una carpeta con un fichero por tabla, útil para paralelizar):

```bash
pg_dump --format=custom --file=tienda_p2.dump tienda_p2
pg_restore --list tienda_p2.dump
pg_restore --dbname=tienda_prueba --no-owner --no-privileges --clean --if-exists tienda_p2.dump
```

`--no-owner` evita que la restauración falle si los roles dueños no existen en la máquina destino; si la copia además contiene permisos (`GRANT`) a roles que no existen, hace falta `--no-privileges` (probado, procedimiento 5). `--clean --if-exists` borra los objetos antes de recrearlos. Para copias con recuperación a un punto en el tiempo (las que permiten volver a las 10:37 de un martes), la herramienta es otra: copia base física y archivado continuo de WAL. Eso queda fuera de esta parte y se marca `[comprobar]` en la documentación oficial de la versión que uses.

**Decisión.** Usa `--format=custom` para copias diarias de una base lógica, porque permite restaurar tablas sueltas. Usa `plain` solo para revisar o migrar a mano. Usa copia física con archivado cuando necesites recuperar cualquier momento, no solo el de la última copia. En los tres casos, la copia no existe hasta que has restaurado una en un entorno de prueba: si no lo has hecho, no tienes copia, tienes un fichero.

### Acceso desde Node con pg

El paquete `pg` es el cliente de PostgreSQL más directo para Node. Trabaja con un pool, que es un conjunto de conexiones abiertas que se reutilizan:

```js
import pg from 'pg';

const pool = new pg.Pool({
  host: process.env.PGHOST ?? 'localhost',
  port: Number(process.env.PGPORT ?? 5432),
  database: process.env.PGDATABASE ?? 'tienda_p2',
  user: process.env.PGUSER,          // rol de aplicación, nunca el superusuario
  password: process.env.PGPASSWORD,  // viene del entorno o de un gestor de secretos
  max: 10,                           // conexiones simultáneas como máximo
  idleTimeoutMillis: 30000,          // cierra conexiones sin uso tras 30 segundos
  connectionTimeoutMillis: 5000,     // error si no hay conexión libre en 5 segundos
});

// Una conexión ociosa puede caerse (reinicio de la base, corte de red).
// Sin este manejador, el proceso de Node se cierra.
pool.on('error', (err) => {
  console.error('error en una conexión ociosa del pool:', err.message);
});
```

Hay tres formas de usar el pool, y elegir mal es el origen de los errores más difíciles de ver:

- `pool.query(texto, valores)`: una sola sentencia, sin transacción. Cada llamada puede usar una conexión distinta.
- `pool.connect()`: pide una conexión concreta que debes devolver con `client.release()`. Es la única forma de hacer una transacción.
- Consulta parametrizada: el texto lleva `$1`, `$2`, y los valores van en el array. Así el motor nunca interpreta el valor como SQL.

```js
// Consulta parametrizada: el email viaja como dato, no como parte del SQL.
const { rows } = await pool.query(
  'SELECT id, nombre FROM clientes WHERE email = $1',
  [emailRecibido],
);
```

Dos detalles de tipos que muerden en la práctica: `numeric` llega a Node como cadena de texto, para no perder precisión, así que `Number(...)` puede redondear importes grandes. Para dinero real, guarda céntimos como entero o usa una librería decimal. Y `timestamptz` llega como objeto `Date`, pero `date` (sin hora) también llega como `Date` con zona horaria del proceso: fija la zona de Node o convierte en la consulta con `to_char`.

**Decisión.** Usa `pool.query` para lecturas y escrituras de una sola sentencia. Usa `pool.connect()` y `BEGIN`/`COMMIT`/`ROLLBACK` en la misma conexión cuando varias sentencias deben ir juntas, y libera la conexión en un `finally`. Si mezclas `BEGIN` con `pool.query`, cada sentencia puede ir por una conexión distinta y la transacción no existe. El tamaño del pool se elige según la capacidad de la base, no según el número de peticiones: diez conexiones atendiendo bien valen más que cien esperando.

### ORM y sus límites

Un ORM (mapeo objeto-relacional) convierte filas en objetos y genera el SQL. Para el CRUD (crear, leer, actualizar y borrar) de un modelo con relaciones sencillas ahorra mucho código. Sus límites son concretos:

| Situación | Lo que pasa con un ORM | Lo que conviene |
| --- | --- | --- |
| Listar pedidos con su cliente | A menudo una consulta por pedido (problema N+1) | Un `JOIN` o una carga por lotes explícita |
| Informe con agregación y ventanas | El SQL generado es difícil de leer y de optimizar | SQL escrito a mano, probado con `EXPLAIN` |
| Transacción con bloqueo `FOR UPDATE` | Depende de que el ORM exponga la opción | SQL directo en esa operación |
| Migraciones | Generadas por diferencias de modelo: revisar siempre | Migraciones SQL versionadas y revisadas |
| Consulta que no entiendes | El ORM la genera, pero no tú | Registrar el SQL generado en desarrollo |

**Decisión.** Usa un ORM para el CRUD de la mayoría de entidades y SQL escrito a mano para informes, bloqueos y operaciones de varias tablas que deben ser exactas. Si el ORM te impide escribir el SQL que necesitas, la herramienta te está limitando y conviene salirse en ese punto. Si usas el ORM sin mirar el SQL que genera, los problemas de rendimiento aparecen en producción y nadie sabe de dónde vienen.

### Migraciones

Una migración es un fichero SQL numerado que cambia el esquema. Se aplica una vez, queda registrada y no se edita después. Un ejemplo de segunda migración:

```sql
-- migraciones/002_telefono_clientes.sql
-- Se aplica una sola vez. El número 002 indica el orden.
BEGIN;
ALTER TABLE clientes ADD COLUMN telefono text;   -- sin DEFAULT: no reescribe la tabla
COMMIT;

-- El índice va en una migración aparte, con CONCURRENTLY (no cabe en BEGIN).
-- migraciones/003_indice_telefono.sql
CREATE INDEX CONCURRENTLY idx_clientes_telefono ON clientes (telefono);
```

Una herramienta de migraciones (la que uses en el proyecto) guarda una tabla con las migraciones aplicadas y se niega a volver a aplicar una. Lo que hay que vigilar: una migración que bloquea la tabla mientras reescribe todas sus filas deja colgada la aplicación en producción. `ADD COLUMN` sin valor por defecto es rápido; con un valor por defecto constante también lo es en versiones recientes de PostgreSQL, pero un valor por defecto volátil, como `random()`, sí reescribe la tabla entera (comprobado en la versión 19: cambia el fichero de la tabla, su `relfilenode`). Una migración de borrado debe tener su plan de restauración antes de ejecutarse.

**Decisión.** Usa migraciones SQL versionadas y revisadas por una persona para cada cambio de esquema. Separa los cambios de datos de los cambios de estructura cuando la tabla es grande. Si editas una migración que ya se aplicó en algún entorno, cada entorno tendrá un esquema distinto y el error aparecerá días después, en un lugar que no es el de la edición.

### Ficheros planos y CSV

PostgreSQL importa y exporta CSV con `COPY`. Es mucho más rápido que un `INSERT` por fila:

```sql
CREATE TABLE productos (
  nombre text PRIMARY KEY,
  stock  integer NOT NULL CHECK (stock >= 0)
);
```

```text
nombre,stock
Teclado,12
Ratón,0
Monitor,4
```

```sql
\copy productos (nombre, stock) FROM 'productos.csv' WITH (FORMAT csv, HEADER true)
```

Salida esperada: `CREATE TABLE` para la tabla y `COPY 3` para la importación.

Hay dos variantes con permisos distintos. `\copy` es un comando de `psql` que lee el fichero del equipo cliente, así que funciona con cualquier rol que pueda insertar. `COPY ... FROM 'ruta'` lee el fichero del servidor y exige un rol con permiso para leer ficheros del servidor. Para exportar, `\copy pedidos TO 'pedidos.csv' WITH (FORMAT csv, HEADER true)`.

Un CSV real tiene problemas que el `COPY` no resuelve: comas dentro de campos sin comillas, codificación distinta de UTF-8 (una exportación desde una hoja de cálculo en Windows suele ser `windows-1252`) y separadores decimales con coma. Esas filas fallan con un mensaje del tipo `ERROR:  invalid input syntax for type integer`, y el `COPY` se detiene en la primera fila mala salvo que la importación se haga por lotes con una tabla intermedia.

**Decisión.** Usa `\copy` cuando importas desde tu equipo y `COPY` desde el servidor cuando el fichero ya está allí y el rol lo permite. Importa siempre a una tabla de paso sin restricciones, valida en SQL y luego inserta en la tabla definitiva. Si importas directamente a la tabla definitiva, un fichero sucio deja la importación a medias o la llena de filas que incumplen el modelo.

### JSON en la base

`jsonb` guarda JSON en un formato binario que se puede consultar y indexar. Los operadores principales:

```sql
CREATE TABLE eventos (
  id    integer PRIMARY KEY,
  datos jsonb NOT NULL
);

INSERT INTO eventos VALUES
  (1, '{"tipo": "pago", "importe": 25.5, "etiquetas": ["web", "tarjeta"]}'),
  (2, '{"tipo": "devolucion", "importe": 10}'),
  (3, '{"tipo": "pago", "importe": 7, "etiquetas": ["tienda"]}');

SELECT id, datos->>'tipo' AS tipo
FROM eventos
WHERE datos @> '{"tipo": "pago"}';

CREATE INDEX idx_eventos_datos ON eventos USING gin (datos jsonb_path_ops);
```

Salida esperada del `SELECT`:

```text
 id | tipo
----+------
  1 | pago
  3 | pago
(2 rows)
```

`->` devuelve un `jsonb` y `->>` devuelve texto. `@>` pregunta si el documento contiene el fragmento indicado, y es lo que usa el índice GIN. `?` pregunta si existe una clave. `jsonb_path_ops` es una clase de operador más pequeña que sirve solo para `@>`; el índice GIN por defecto también sirve para `?`.

**Decisión.** Usa columnas normales para todo lo que consultas, filtras, sumas o relacionas. Usa `jsonb` para datos variables que se guardan tal cual y se muestran, como la carga de un evento recibido de un tercero o atributos opcionales de un producto. Si necesitas sumar importes por una clave dentro del JSON, es señal de que ese dato debería ser una columna. Un `jsonb` sin `CHECK` ni validación en la aplicación deja pasar cualquier forma, y el fallo aparece cuando un informe encuentra una clave que nadie esperaba.

### XML y XPath como legado

XML sigue en intercambios con organismos, bancos y sistemas antiguos. PostgreSQL tiene un tipo `xml` y la función `xpath`:

```sql
SELECT xpath('//linea/@sku',
             '<pedido><linea sku="A1"/><linea sku="B2"/></pedido>'::xml);
```

Salida esperada: `{A1,B2}`, un array de valores XML. El tipo `xml` valida que el documento esté bien formado al insertarlo, pero no comprueba un esquema salvo que lo añadas con reglas propias.

**Decisión.** Si el dato llega en XML desde un sistema externo, conviértelo a columnas y `jsonb` al entrar, y guarda el XML original solo si una norma o un contrato lo exige. Para un sistema nuevo que solo habla con tu propia aplicación, JSON es casi siempre la opción más simple. Si usas XML y la base no tiene el esquema validado, cada consulta XPath depende de que el documento tenga la forma que esperas, y el fallo llega cuando el documento cambia.

### Panorama NoSQL y almacenes de datos

El término NoSQL agrupa familias de bases de datos con modelos distintos del relacional. Ninguna sustituye a PostgreSQL en el caso general, pero cada una resuelve un problema concreto:

| Familia | Ejemplos (sin versiones) | Modelo | Úsala cuando |
| --- | --- | --- | --- |
| Documento | MongoDB | Documentos JSON por colección | El acceso es siempre al documento completo y la forma varía mucho |
| Clave-valor | Redis | Clave y valor opaco | Caché, sesiones, contadores de alta frecuencia |
| Columna ancha | Cassandra | Filas con columnas dinámicas, particionadas | Escrituras masivas con distribución por clave conocida |
| Grafos | Neo4j | Nodos y aristas | Consultas de caminos o relaciones de muchos saltos |
| Almacén analítico | Servicios de data warehouse | Tablas columnares para agregar | Informes sobre volúmenes grandes, lejos de la aplicación |

**Decisión.** Empieza con PostgreSQL: cubre documentos con `jsonb`, colas con `SKIP LOCKED` y búsqueda de texto con índices GIN. Cambia a otra familia cuando un requisito medido no se cumple (por ejemplo, un caché de baja latencia o un informe que no cabe en la base de operaciones), no por moda. Elegir NoSQL para datos relacionales lleva a repetir datos en cada documento, perder integridad referencial y escribir en la aplicación lo que la base hacía sola.

## Procedimientos paso a paso

Todos los procedimientos usan el mismo esquema de la tienda. Las salidas que aparecen son las reales de la ejecución descrita en la cabecera. Cuando las ejecutes, compara: la forma debe coincidir, las cifras de tiempo y de coste no.

### Procedimiento 1: esquema común y primera consulta

1. Crea la base de prueba. Si la base ya existe, el comando falla con `createdb: error: database creation failed: ERROR:  database "tienda_p2" already exists`:

```bash
createdb tienda_p2
```

Salida esperada: ninguna. `createdb` no escribe nada si va bien.

2. Entra con `psql` y crea el esquema:

```bash
psql -d tienda_p2
```

```sql
CREATE TABLE clientes (
  id     integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email  text NOT NULL UNIQUE,
  nombre text NOT NULL
);

CREATE TABLE pedidos (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id integer NOT NULL REFERENCES clientes (id),
  creado     timestamptz NOT NULL DEFAULT now(),
  pagado     boolean NOT NULL DEFAULT false
);

CREATE TABLE lineas_pedido (
  pedido_id integer NOT NULL REFERENCES pedidos (id) ON DELETE CASCADE,
  producto  text NOT NULL,
  cantidad  integer NOT NULL CHECK (cantidad > 0),
  precio    numeric(10,2) NOT NULL CHECK (precio >= 0),
  PRIMARY KEY (pedido_id, producto)
);

CREATE TABLE cuentas (
  id      integer PRIMARY KEY,
  titular text NOT NULL,
  saldo   numeric(12,2) NOT NULL CHECK (saldo >= 0)
);

INSERT INTO cuentas (id, titular, saldo) VALUES (1, 'Ana', 500.00), (2, 'Luis', 200.00);
```

Salida esperada: `CREATE TABLE` cuatro veces e `INSERT 0 2`.

3. Comprueba que la restricción de saldo funciona. Este `UPDATE` debe fallar:

```sql
UPDATE cuentas SET saldo = saldo - 1000 WHERE id = 2;
```

Salida esperada:

```text
ERROR:  new row for relation "cuentas" violates check constraint "cuentas_saldo_check"
DETAIL:  Failing row contains (2, Luis, -800.00).
```

La base rechaza el saldo negativo aunque la aplicación no lo hubiera comprobado. Esa es la idea de la última barrera de la parte conceptual, vista en acción.

### Procedimiento 2: dos sesiones, bloqueo y ROLLBACK

Abre dos ventanas de `psql` conectadas a `tienda_p2`. Las llamaremos A y B. Sigue el orden exacto.

1. En A, abre una transacción y resta 100 a Ana:

```sql
-- sesión A
BEGIN;
UPDATE cuentas SET saldo = saldo - 100 WHERE id = 1;
```

Salida esperada: `BEGIN` y `UPDATE 1`.

2. En B, lee el saldo sin esperar:

```sql
-- sesión B
SELECT titular, saldo FROM cuentas WHERE id = 1;
```

Salida esperada, con el saldo de antes de la resta porque A no ha confirmado:

```text
 titular | saldo
---------+--------
 Ana     | 500.00
(1 row)
```

3. En A, confirma y vuelve a leer en B:

```sql
-- sesión A
COMMIT;
```

```sql
-- sesión B
SELECT titular, saldo FROM cuentas WHERE id = 1;
```

Salida esperada del `COMMIT`: `COMMIT`. La segunda lectura de B ya muestra `400.00`, porque en READ COMMITTED cada sentencia ve lo confirmado al empezar.

4. Ahora provoca un bloqueo. En A, bloquea la fila para escribir y no termines:

```sql
-- sesión A
BEGIN;
SELECT saldo FROM cuentas WHERE id = 1 FOR UPDATE;
```

Salida esperada: la fila con `400.00`.

5. En B, intenta sumar 50. La sentencia se queda esperando y no muestra nada:

```sql
-- sesión B
UPDATE cuentas SET saldo = saldo + 50 WHERE id = 1;
```

6. En A, deshaz y observa que B se desbloquea:

```sql
-- sesión A
ROLLBACK;
```

Salida esperada en A: `ROLLBACK`. En B, la sentencia que esperaba termina con `UPDATE 1`, y el saldo final es `450.00`. Si A hubiera hecho `COMMIT` en vez de `ROLLBACK`, el resultado habría sido el mismo: la fila estaba bloqueada por A, no cambiada.

7. Para ver el fallo silencioso de la lectura seguida de escritura, haz lo que haría una aplicación mal escrita. En A y en B, lee el saldo y escribe el resultado calculado en la aplicación:

```sql
-- sesión A y sesión B, ambas a la vez
SELECT saldo FROM cuentas WHERE id = 1;     -- las dos leen 450.00
UPDATE cuentas SET saldo = 450.00 + 100 WHERE id = 1;   -- A escribe 550.00
UPDATE cuentas SET saldo = 450.00 + 30 WHERE id = 1;    -- B escribe 480.00, pisa a A
```

El saldo final es el de la última sesión que confirma: `480.00` si es B, `550.00` si es A, cuando debía ser `580.00`. La actualización de A se pierde sin error. La versión correcta usa una sola sentencia que calcula en la base: `UPDATE cuentas SET saldo = saldo + 100 WHERE id = 1;`, o un `SELECT ... FOR UPDATE` previo dentro de la misma transacción.

### Procedimiento 3: índice y plan de ejecución

1. Genera datos de prueba. Los números son de la prueba, no de la tienda real:

```sql
INSERT INTO clientes (email, nombre)
SELECT 'cliente' || g || '@ejemplo.com', 'Cliente ' || g
FROM generate_series(1, 5000) AS g;

INSERT INTO pedidos (cliente_id, pagado)
SELECT (g % 5000) + 1, g % 3 = 0
FROM generate_series(1, 200000) AS g;

ANALYZE clientes;
ANALYZE pedidos;
```

Salida esperada: `INSERT 0 5000`, `INSERT 0 200000` y dos veces `ANALYZE`.

2. Pide el plan sin índice en la columna que filtras. Como `pedidos` no tiene índice en `cliente_id`, aunque tenga clave foránea:

```sql
EXPLAIN ANALYZE SELECT id, creado FROM pedidos WHERE cliente_id = 42;
```

Salida real (PostgreSQL 19.0; las cifras de tiempo cambian en cada máquina):

```text
                                                QUERY PLAN
----------------------------------------------------------------------------------------------------------
 Seq Scan on pedidos  (cost=0.00..3774.00 rows=40 width=12) (actual time=0.086..7.648 rows=40.00 loops=1)
   Filter: (cliente_id = 42)
   Rows Removed by Filter: 199960
   Buffers: shared hit=2547 dirtied=1 written=1
 Planning:
   Buffers: shared hit=26
 Planning Time: 0.089 ms
 Execution Time: 7.659 ms
```

PostgreSQL 19 añade `Buffers` por defecto en `EXPLAIN ANALYZE` y escribe `rows=40.00` con decimales en las filas reales.

Lectura del plan: `Seq Scan` significa que lee la tabla entera. La estimación (`rows=40`) coincide con la realidad (`rows=40.00`), así que el planificador tiene buena información. El coste está en leer 199 960 filas para quedarse con 40, unos 2547 bloques. Ese es el problema.

3. Crea el índice y vuelve a medir:

```sql
CREATE INDEX idx_pedidos_cliente_id ON pedidos (cliente_id);
ANALYZE pedidos;
EXPLAIN ANALYZE SELECT id, creado FROM pedidos WHERE cliente_id = 42;
```

Salida esperada del `CREATE INDEX`: `CREATE INDEX`. Plan real:

```text
 Bitmap Heap Scan on pedidos  (cost=4.60..143.84 rows=40 width=12) (actual time=0.032..0.055 rows=40.00 loops=1)
   Recheck Cond: (cliente_id = 42)
   Heap Blocks: exact=40
   Buffers: shared hit=40 read=2
   ->  Bitmap Index Scan on idx_pedidos_cliente_id  (cost=0.00..4.59 rows=40 width=0) (actual time=0.023..0.023 rows=40.00 loops=1)
         Index Cond: (cliente_id = 42)
         Index Searches: 1
         Buffers: shared read=2
 Planning Time: 0.091 ms
 Execution Time: 0.065 ms
```

El plan no es un `Index Scan` sino un `Bitmap Heap Scan`: las 40 filas del cliente están repartidas por toda la tabla (los pedidos se insertaron alternando clientes), y el planificador prefiere reunir primero las posiciones con el índice y leer cada bloque una vez. Es normal. Lo que hay que anotar: el coste estimado baja de 3774 a 144, los bloques leídos de 2547 a 42 y el tiempo de unos 7,6 ms a 0,07 ms.

4. Comprueba la trampa del índice de expresión. Esta consulta no usa el índice, aunque sea «la misma» búsqueda:

```sql
EXPLAIN SELECT id FROM clientes WHERE lower(email) = 'cliente42@ejemplo.com';
```

Salida real: `Seq Scan on clientes` con `Filter: (lower(email) = 'cliente42@ejemplo.com'::text)`, porque el índice que existe (`clientes_email_key`) está sobre `email` sin `lower`. La consulta `WHERE email = ...` sí usa ese índice (`Index Scan using clientes_email_key`). Tras crear el índice de expresión, el plan pasa a `Bitmap Index Scan on idx_clientes_email_lower`. Para que la consulta lo use, la sentencia `CREATE INDEX idx_clientes_email_lower ON clientes (lower(email));` tiene que existir, y la consulta debe escribir exactamente `lower(email)`.

### Procedimiento 4: rol con mínimos permisos

1. Crea el rol como superusuario, sustituyendo la contraseña de ejemplo por un secreto real guardado fuera del repositorio:

```sql
CREATE ROLE app_pedidos LOGIN PASSWORD 'sustituir-por-secreto-del-gestor';
GRANT CONNECT ON DATABASE tienda_p2 TO app_pedidos;
GRANT SELECT, INSERT, UPDATE ON clientes, pedidos, lineas_pedido TO app_pedidos;
GRANT USAGE, SELECT ON SEQUENCE pedidos_id_seq TO app_pedidos;
GRANT SELECT, UPDATE ON cuentas TO app_pedidos;
```

Salida esperada: `CREATE ROLE` y `GRANT` cuatro veces.

2. Cambia al rol y prueba que no puede borrar:

```sql
SET ROLE app_pedidos;
DELETE FROM pedidos WHERE id = 1;
RESET ROLE;
```

Salida esperada del `DELETE`:

```text
ERROR:  permission denied for table pedidos
```

El rol no tiene `DELETE`, así que la base lo rechaza aunque la aplicación lo intentara. Si el rol hubiera sido el propietario de las tablas, el `DELETE` habría pasado sin protesta.

Nota: `SET ROLE` funciona porque la sesión inicial es superusuario.

### Procedimiento 5: copia y restauración

1. Genera la copia en formato personalizado:

```bash
pg_dump --format=custom --file=tienda_p2.dump tienda_p2
```

Salida esperada: ninguna. Comprueba que existe el fichero y que no está vacío:

```bash
ls -lh tienda_p2.dump
```

Salida real: una línea con permisos, propietario, un tamaño de 944 179 bytes (con los 200 000 pedidos del procedimiento 3; sin ellos serían unos pocos kilobytes) y el nombre `tienda_p2.dump`.

2. Lista el contenido sin restaurar nada. `pg_restore --list` es la forma de saber qué hay dentro antes de tocar nada:

```bash
pg_restore --list tienda_p2.dump
```

Salida real, en forma: una cabecera con `; Archive created at`, la compresión `gzip` y las versiones de origen, seguida de una línea numerada por función, tabla, secuencia, permiso (`ACL`), índice y restricción (`TABLE public clientes postgres`, `ACL public TABLE clientes postgres`).

3. Restaura en una base distinta. Crea primero la base de destino:

```bash
createdb tienda_prueba
pg_restore --dbname=tienda_prueba --no-owner --no-privileges --exit-on-error tienda_p2.dump
```

Salida esperada: ninguna si todo va bien. Probado en un servidor nuevo donde el rol `app_pedidos` no existe: con `--no-owner` solo, la restauración carga las tablas pero se detiene al final, en los permisos, con esta salida y código de salida 1:

```text
pg_restore: error: could not execute query: ERROR:  role "app_pedidos" does not exist
Command was: GRANT SELECT,INSERT,UPDATE ON TABLE public.clientes TO app_pedidos;
```

`--no-owner` quita los propietarios, pero los permisos (`GRANT`) siguen en la copia: hace falta `--no-privileges`, o crear antes el rol.

4. Verifica que los datos llegaron. Este es el paso que convierte el fichero en copia fiable:

```bash
psql -d tienda_prueba -c "SELECT count(*) FROM clientes;"
```

Salida esperada, si no has hecho otras inserciones en `clientes`:

```text
 count
-------
  5000
(1 row)
```

### Procedimiento 6: transferencia desde Node

Requisitos: Node 26 LTS (soporte a largo plazo), un proyecto con `npm`, PostgreSQL 19 y el rol `app_pedidos` del procedimiento 4. Esta práctica usa la tabla `cuentas`, que la aplicación de la tienda no necesita; lo que importa aquí es el patrón de transacción.

1. Crea el proyecto e instala el cliente:

```bash
mkdir transferencias && cd transferencias
npm init -y
npm install pg
```

Salida real: `added 14 packages`, con `pg` 8.23.1. El número depende de la versión instalada.

2. Crea `transferencia.mjs` con el código del apartado de acceso desde Node, más la función de transferencia:

```js
// transferencia.mjs
import pg from 'pg';

const pool = new pg.Pool({
  host: process.env.PGHOST ?? 'localhost',
  port: Number(process.env.PGPORT ?? 5432),
  database: process.env.PGDATABASE ?? 'tienda_p2',
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  max: 10,
});

pool.on('error', (err) => {
  console.error('error en una conexión ociosa:', err.message);
});

// Transfiere importe de origen a destino dentro de UNA transacción.
async function transferir(origen, destino, importe) {
  // pool.connect() reserva una conexión: toda la transacción va por ella.
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // FOR UPDATE bloquea la fila de origen hasta el COMMIT.
    const { rows } = await client.query(
      'SELECT saldo FROM cuentas WHERE id = $1 FOR UPDATE',
      [origen],
    );
    if (rows.length === 0) throw new Error('cuenta origen no existe');

    // numeric llega como texto: Number() sirve para la prueba, no para dinero real.
    if (Number(rows[0].saldo) < importe) throw new Error('saldo insuficiente');

    await client.query(
      'UPDATE cuentas SET saldo = saldo - $1 WHERE id = $2',
      [importe, origen],
    );
    await client.query(
      'UPDATE cuentas SET saldo = saldo + $1 WHERE id = $2',
      [importe, destino],
    );

    await client.query('COMMIT');
    return { ok: true };
  } catch (err) {
    // Si algo falla a mitad, se deshace todo lo hecho en esta transacción.
    await client.query('ROLLBACK');
    throw err;
  } finally {
    // Devuelve la conexión al pool pase lo que pase.
    client.release();
  }
}

try {
  await transferir(1, 2, 100);
  console.log('transferencia correcta');
  await transferir(1, 2, 1000);   // Ana tiene 400 tras la primera: debe fallar
} catch (err) {
  console.error('error controlado:', err.message);
} finally {
  await pool.end();
}
```

3. Reinicia los saldos como superusuario para que el resultado sea predecible:

```sql
UPDATE cuentas SET saldo = 500.00 WHERE id = 1;
UPDATE cuentas SET saldo = 200.00 WHERE id = 2;
```

Salida esperada: `UPDATE 1` dos veces. Después ejecuta el programa con el rol de aplicación, nunca con el superusuario:

```bash
PGUSER=app_pedidos PGPASSWORD='sustituir-por-secreto-del-gestor' node transferencia.mjs
```

Salida esperada:

```text
transferencia correcta
error controlado: saldo insuficiente
```

4. Comprueba en la base que el saldo quedó bien y que la segunda transferencia no dejó restos:

```sql
SELECT id, titular, saldo FROM cuentas ORDER BY id;
```

Salida esperada, si `cuentas` partía de Ana 500 y Luis 200:

```text
 id | titular | saldo
----+---------+--------
  1 | Ana     | 400.00
  2 | Luis    | 300.00
(2 rows)
```

Si antes creaste el disparador `cuentas_auditoria` del apartado de procedimientos, bórralo (`DROP TRIGGER cuentas_auditoria ON cuentas;`): el rol `app_pedidos` no tiene `INSERT` sobre `auditoria` y la transferencia falla con `permission denied for table auditoria`. La segunda transferencia lanzó el error antes de cualquier `UPDATE`, así que no cambió nada. Si el error hubiera salido después de restar a Ana, el `ROLLBACK` del `catch` lo habría deshecho.

## Decisiones técnicas

Cada decisión sigue el mismo formato: problema, opciones, criterio y coste de equivocarse.

### Decisión 1: nivel de aislamiento para descontar stock y transferir

**Problema.** Dos clientes compran a la vez el último producto que queda en stock. Si la aplicación lee el stock, comprueba que es mayor que cero y escribe el resultado, los dos pueden leer 1 y los dos pueden vender.

**Opciones.**

- A. READ COMMITTED con una sola sentencia atómica: `UPDATE productos SET stock = stock - 1 WHERE nombre = $1 AND stock > 0`. Si el resultado es cero filas, no hay stock.
- B. READ COMMITTED con `SELECT ... FOR UPDATE` antes de decidir y escribir dentro de la misma transacción.
- C. REPEATABLE READ o SERIALIZABLE, con reintento de la transacción completa ante el error 40001.

**Criterio.** Si la decisión cabe en una sentencia, usa A: es la más simple y la que menos bloquea. Si hay que leer, decidir con lógica de aplicación y luego escribir, usa B. Usa C cuando la transacción lee muchas filas y el coste de bloquear todas sería alto, y acepta reintentos.

**Coste de equivocarse.** Con A mal implementada (leer en la aplicación y luego escribir), o con B sin transacción, se venden unidades que no existen y el stock sale negativo o incorrecto sin error. Con C sin reintentos, el cliente ve un fallo que aparece a veces y no se reproduce en pruebas.

**Comprobación.** Sustituye el `UPDATE` por uno mal escrito y repite el procedimiento 2 con el paso 7: si el resultado final pierde una de las dos operaciones, el patrón está mal.

### Decisión 2: lógica en la base o en la aplicación

**Problema.** Hay que impedir que una línea de pedido tenga cantidad cero o negativa, que un pedido pague dos veces y que un saldo quede en negativo. Las tres reglas pueden vivir en la base o en la aplicación.

**Opciones.**

- A. Restricciones en la base: `CHECK`, `UNIQUE`, claves foráneas.
- B. Disparadores para reglas que dependen de otras filas o para auditoría.
- C. Procedimientos o funciones llamados desde la aplicación para operaciones de varios pasos.
- D. Solo en la aplicación, en el servicio de Node.

**Criterio.** Lo que debe cumplirse siempre, sea cual sea la aplicación que escribe, va en A (es lo que hace `cuentas_saldo_check`). La auditoría transversal va en B. Una operación atómica usada por varios clientes va en C. Las reglas de negocio que cambian cada trimestre y dependen de servicios externos van en D, con una restricción en A como red de seguridad.

**Coste de equivocarse.** Todo en D permite que una herramienta de administración o una migración mal hecha escriba datos inválidos. Todo en B hace que el comportamiento sea invisible para quien lee el código, y cualquier cambio de un disparador afecta a todas las escrituras. Todo en A deja a la aplicación sin mensajes claros, porque el usuario ve un error de restricción en vez de un mensaje de negocio.

### Decisión 3: ORM o `pg` con SQL

**Problema.** El equipo debe elegir cómo escribir el acceso a datos de la tienda: 40 entidades con CRUD casi idéntico, y dos informes con agregaciones complejas que tienen que ser rápidos.

**Opciones.**

- A. ORM para todo.
- B. `pg` con SQL escrito a mano para todo.
- C. ORM para el CRUD y SQL escrito a mano para los informes y las operaciones críticas.

**Criterio.** C cubre la mayoría de casos con el menor coste. A es razonable si no hay informes complejos ni bloqueos explícitos. B tiene sentido si el equipo domina SQL y el número de entidades es pequeño.

**Coste de equivocarse.** Con A, los informes salen lentos y el problema N+1 aparece en producción sin que nadie lo haya visto en desarrollo. Con B, el equipo escribe mucho código repetido y el riesgo está en olvidar parametrizar una consulta; la inyección SQL vuelve por esa vía. Con C mal dividido, el mismo tipo de operación se escribe de dos maneras y nadie sabe cuál es la buena.

### Decisión 4: columna `jsonb` o tabla

**Problema.** Cada producto tiene atributos que varían: una camiseta tiene talla y color, un monitor tiene pulgadas y resolución. Hay que decidir cómo guardarlos.

**Opciones.**

- A. Tabla de atributos (clave, valor) separada de productos.
- B. Columnas específicas por tipo de producto en una tabla grande con muchos nulos.
- C. Una columna `jsonb` en `productos`, indexada con GIN si se filtra por atributos.

**Criterio.** Si la aplicación filtra, ordena o suma por un atributo concreto, ese atributo debe ser una columna normal con tipo y restricción. Si los atributos son variables y se muestran tal cual, C es la solución más simple. A se justifica cuando los atributos se consultan mucho y son muchos; es más pesada de escribir, pero es consultable y validable.

**Coste de equivocarse.** Con C, el atributo que debía ser columna se vuelve difícil de sumar y de validar, y el primer informe que lo necesita requiere reescribir el modelo. Con B, la tabla tiene cientos de columnas casi vacías. Con A sin índice, cada filtro es un `JOIN` costoso.

## Errores frecuentes y diagnóstico

Cada error sigue el mismo orden: síntoma, causa, comprobación y arreglo.

### Error 1: el pool se queda sin conexiones

**Síntoma.** La aplicación responde con `timeout exceeded when trying to connect` (el error de `connectionTimeoutMillis`) y, en el servidor de PostgreSQL, aparece `FATAL:  sorry, too many clients already` en el log.

**Causa.** Una petición reserva conexión con `pool.connect()` y no la libera en un `finally`, o una transacción queda abierta mucho tiempo. Las conexiones quedan ocupadas y el pool se agota.

**Comprobación.** Mira qué hacen las sesiones activas:

```sql
SELECT pid, state, now() - xact_start AS duracion, left(query, 60) AS sentencia
FROM pg_stat_activity
WHERE datname = 'tienda_p2'
ORDER BY duracion DESC NULLS LAST;
```

Si ves muchas filas con `state` igual a `idle in transaction` y una duración de minutos, hay transacciones sin confirmar ni deshacer.

**Arreglo.** Libera siempre en `finally`, reduce los tiempos de las transacciones y añade `lock_timeout` para que una espera no sea infinita.

### Error 2: la transacción no es una transacción

**Síntoma.** Un `BEGIN` ejecutado con `pool.query` seguido de `UPDATE` y `COMMIT` con `pool.query` no deja los cambios como esperas: un fallo en medio deja la mitad aplicada, o aparece `idle in transaction` sin que la aplicación lo espere.

**Causa.** Cada `pool.query` puede tomar una conexión distinta del pool. El `BEGIN` vive en una conexión, el `UPDATE` en otra y el `COMMIT` en una tercera.

**Comprobación.** Con la consulta del error 1, busca sesiones en `idle in transaction` cuyo `query` sea `BEGIN` o `UPDATE` sin `COMMIT` posterior en la misma conexión.

**Arreglo.** Usa `pool.connect()`, ejecuta todas las sentencias de la transacción con ese `client` y libéralo en `finally`.

### Error 3: el índice existe y el plan lo ignora

**Síntoma.** `EXPLAIN` muestra `Seq Scan` sobre una columna que tiene índice, y la consulta tarda mucho.

**Causa.** Hay tres causas habituales: la consulta aplica una función a la columna (`lower(email)`) y el índice es sobre la columna sin función; la comparación mezcla tipos y fuerza una conversión (`WHERE cliente_id::text = '42'`); o las estadísticas están viejas tras una carga grande y el planificador cree que la tabla es pequeña.

**Comprobación.** Ejecuta `EXPLAIN` sobre la consulta exacta, no sobre una versión simplificada. Compara la fila estimada con la real: si la diferencia es enorme, la causa es de estadísticas.

**Arreglo.** Crea un índice de expresión con la misma función, reescribe la consulta para comparar tipos iguales o ejecuta `ANALYZE` sobre la tabla y vuelve a medir.

### Error 4: el interbloqueo (deadlock)

**Síntoma.** Una de las dos transacciones falla con un mensaje como este, y la otra sigue:

```text
ERROR:  deadlock detected
DETAIL:  Process 4121 waits for ShareLock on transaction 829; blocked by process 4187.
         Process 4187 waits for ShareLock on transaction 828; blocked by process 4121.
HINT:  See server log for query details.
CONTEXT:  while updating tuple (0,8) in relation "cuentas"
```

Reproducido con dos sesiones que actualizan las cuentas 1 y 2 en orden inverso. Los números de proceso y de transacción son los de tu sistema y no coinciden con este ejemplo: el formato es el que importa.

**Causa.** Dos transacciones bloquean las mismas filas en orden inverso. La transacción A bloquea la cuenta 1 y espera la 2, mientras B bloquea la 2 y espera la 1.

**Comprobación.** Busca en el log del servidor la línea `deadlock detected` y las consultas que la acompañan. Si el patrón se repite, tienes dos rutas de código que bloquean en distinto orden.

**Arreglo.** Bloquea siempre en el mismo orden (por ejemplo, por `id` ascendente) y mantén las transacciones cortas. Reintenta la transacción entera ante `40P01`, con un límite de intentos.

### Error 5: fallo de serialización

**Síntoma.** Aparece `ERROR:  could not serialize access due to concurrent update`, con código `40001`, y la operación funciona al repetirla. Reproducido con una transacción en `REPEATABLE READ` que lee una fila y la actualiza después de que otra sesión la haya cambiado.

**Causa.** La transacción usa REPEATABLE READ o SERIALIZABLE y otra transacción modificó una fila que la primera necesitaba. PostgreSQL aborta una de las dos para mantener la coherencia.

**Comprobación.** Busca el código `40001` en el log y en los errores de la aplicación. Si aparece solo bajo carga, es de concurrencia; si aparece siempre, la transacción puede estar leyendo lo que no necesita.

**Arreglo.** Reintenta la transacción completa, nunca solo la última sentencia, con un número máximo de intentos y una pausa corta. Si la transacción lee demasiado, redúcela.

### Error 6: borrar un cliente tarda minutos

**Síntoma.** `DELETE FROM clientes WHERE id = 42` tarda mucho más que el resto de borrados, aunque el cliente no tenga pedidos.

**Causa.** La clave foránea de `pedidos` referencia a `clientes`, pero PostgreSQL no crea índice sobre `pedidos.cliente_id`. Para comprobar que no quedan pedidos, la base recorre la tabla entera. Esa búsqueda no sale como un nodo `Seq Scan` en el plan: la hace un disparador interno de la restricción y aparece como una línea `Trigger for constraint`.

**Comprobación.** Mide el borrado de un cliente sin pedidos dentro de una transacción que se deshace (con un cliente que sí tiene pedidos, el borrado falla por la clave foránea):

```sql
BEGIN;
EXPLAIN (ANALYZE, BUFFERS OFF) DELETE FROM clientes WHERE email = 'sinpedidos@ejemplo.com';
ROLLBACK;
```

Salida real con 200 000 pedidos y sin el índice: `Trigger for constraint pedidos_cliente_id_fkey: time=5.615 calls=1`. Con el índice `idx_pedidos_cliente_id`: `time=0.394 calls=1`. Si el tiempo del disparador domina el total y no hay índice sobre la columna de la clave foránea, la causa es esa.

**Arreglo.** Crea el índice: `CREATE INDEX idx_pedidos_cliente_id ON pedidos (cliente_id);`. Es el mismo arreglo del procedimiento 3.

### Error 7: la restauración falla por roles

**Síntoma.** `pg_restore` aborta con `role "app_pedidos" does not exist` o con un error parecido sobre el propietario de un objeto.

**Causa.** La copia guarda el propietario de cada objeto y sus permisos (`GRANT`). Si un rol no existe en la base de destino, la sentencia que lo nombra falla.

**Comprobación.** `pg_restore --list` muestra los propietarios. Compara con los roles existentes con `\du` en `psql` sobre la base de destino.

**Arreglo.** Restaura con `--no-owner`, que asigna los objetos al usuario que ejecuta la restauración, y con `--no-privileges` si los permisos nombran roles que no existen. Probado: `--no-owner` solo no basta cuando falta un rol con `GRANT`. Si necesitas conservar los roles, crea antes los de la copia (`pg_dumpall --roles-only` los exporta).

## Perspectiva profesional

**Coste.** Cada índice cobra en escritura y en espacio. En una base con muchas escrituras, un índice innecesario puede costar más que la consulta que quería acelerar. Revisa los índices que ninguna consulta usa con las estadísticas del propio motor antes de añadir otros.

**Riesgo.** La copia que nadie ha restaurado es el riesgo más frecuente en proyectos pequeños. Programa una restauración de prueba con periodicidad, en una máquina distinta, y mide cuánto tarda.

**Mantenimiento.** Las migraciones, los procedimientos y los disparadores forman parte del código. Guárdalos en el repositorio, revísalos como cualquier cambio y prueba cada uno en un entorno que no sea producción. Un disparador olvidado en la base es la deuda técnica que menos se ve.

**Seguridad.** La aplicación debe usar un rol con mínimos permisos, sin superusuario. Las contraseñas no van en el código ni en el repositorio: se leen del entorno o de un gestor de secretos. La consulta parametrizada no basta por sí sola si el rol tiene permisos de sobra: las dos defensas se complementan.

**Cumplimiento.** En una tienda hay datos personales: nombre, email, dirección, historial de compras. El reglamento europeo de protección de datos (RGPD) exige saber dónde están, poder borrarlos a petición y no conservarlos más de lo necesario. Eso alcanza también a las copias: si un cliente pide la supresión de sus datos, la copia de hace tres meses sigue teniéndolos, así que hay que tener una política de retención de copias y saberla explicar. Qué exige exactamente la norma en cada caso se verifica con la asesoría jurídica `[comprobar]`.

**Coste de la portabilidad.** Usar funciones y tipos propios de PostgreSQL (`jsonb`, `FOR UPDATE SKIP LOCKED`, disparadores en PL/pgSQL) hace que migrar a otra base sea caro. Para la mayoría de proyectos es una buena decisión, porque PostgreSQL resuelve más problemas que cualquier alternativa. Hay que saber que se toma, y medir el coste antes de que haga falta cambiar.

## Para profundizar

Los enlaces siguientes son documentación oficial. Las seis direcciones respondieron correctamente el 28 de noviembre de 2026; su contenido no se ha vuelto a contrastar línea a línea.

1. [Niveles de aislamiento de transacciones en PostgreSQL 19, documentación oficial (2026)](https://www.postgresql.org/docs/19/transaction-iso.html)
2. [Uso de EXPLAIN en PostgreSQL 19, documentación oficial (2026)](https://www.postgresql.org/docs/19/using-explain.html)
3. [Tipos de índice en PostgreSQL 19, documentación oficial (2026)](https://www.postgresql.org/docs/19/indexes-types.html)
4. [Copias de seguridad con pg_dump y pg_restore en PostgreSQL 19, documentación oficial (2026)](https://www.postgresql.org/docs/19/backup-dump.html)
5. [Tipos JSON en PostgreSQL 19, documentación oficial (2026)](https://www.postgresql.org/docs/19/datatype-json.html)
6. [Documentación de node-postgres (`pg`), guía de uso y pool de conexiones (2026)](https://node-postgres.com/)

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
