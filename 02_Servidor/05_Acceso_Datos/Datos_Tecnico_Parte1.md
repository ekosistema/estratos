---
title: "Acceso a datos · Resumen técnico, parte 1"
description: "Resumen técnico de la parte 1 de acceso a datos: modelos conceptual, lógico y físico, claves, normalización hasta BCNF y el SQL de definición, manipulación y consulta en PostgreSQL 19."
section: servidor
unit: datos
unit_n: 5
kind: tecnico
order: 30
parte: 1
revision: 2026-11
estado: borrador
ejecutado: si
entorno: "PostgreSQL 19.0 (imagen oficial postgres:19, Debian, en Docker 29.9 sobre Windows), psql 19.0, 28 de noviembre de 2026"
tags:
  - sql
  - postgresql
  - modelado-de-datos
  - normalizacion
  - consultas
---

# Acceso a datos · Resumen técnico, parte 1

Bloque: Servidor · unidad 5 de 7 · 90 horas de referencia. Esta parte es la primera de dos. La parte 2 cubre transacciones, índices, planes de ejecución, programación en la base y acceso desde Node.

**Estado de ejecución: ejecutado.** Todo el SQL (lenguaje de consulta estructurado) de este documento (secciones 2, 3 y 5) se ejecutó el 28 de noviembre de 2026 contra PostgreSQL 19.0 (imagen oficial `postgres:19` en Docker, `psql` 19.0). Las salidas «esperadas» son las reales de esa ejecución, salvo el identificador del contenedor y los tiempos. Los mensajes del servidor aparecen en inglés porque es el idioma de la imagen por defecto. Lo que no se probó: otras versiones de PostgreSQL y SQLite.

## Mapa del documento

- [1. Fundamentos y modelo mental](#1-fundamentos-y-modelo-mental): qué es una base de datos, los tres niveles del modelo, claves, integridad y normalización con un caso completo.
- [2. Sintaxis, tablas y API (interfaz de programación de aplicaciones)](#2-sintaxis-tablas-y-api): tipos, DDL (lenguaje de definición de datos), DML (lenguaje de manipulación de datos), consultas, uniones, subconsultas, agregación y vistas. Cada grupo termina con su decisión.
- [3. Procedimientos paso a paso](#3-procedimientos-paso-a-paso): seis procedimientos numerados sobre una tienda de ejemplo, con comandos y salida esperada.
- [4. Decisiones técnicas](#4-decisiones-técnicas): cuatro decisiones con problema, opciones, criterio y coste de equivocarse.
- [5. Errores frecuentes y diagnóstico](#5-errores-frecuentes-y-diagnóstico): síntoma, causa, comprobación y arreglo.
- [6. Perspectiva profesional](#6-perspectiva-profesional): coste, mantenimiento, seguridad y cumplimiento.
- [7. Para profundizar](#7-para-profundizar): enlaces oficiales y una referencia de teoría.

---

## 1. Fundamentos y modelo mental

**Qué problema resuelve.** Una tienda guarda pedidos. Si los guarda en variables de la aplicación, los pierde al reiniciarla. Si los guarda en ficheros, no los puede compartir entre dos servidores ni impedir que dos usuarios compren a la vez el último monitor. La base de datos es el lugar donde el dato sobrevive a la aplicación. El SGBD (sistema gestor de bases de datos) es el programa que lo guarda, lo protege y lo sirve bajo reglas. En PostgreSQL ese programa es el proceso `postgres`, y tu aplicación Node es solo uno de sus clientes.

**Modelo de datos.** Un modelo describe qué datos hay, cómo se relacionan y qué reglas deben cumplir. Se construye en tres niveles, cada uno más cerca del motor que el anterior:

```text
+-------------------+    +-------------------+    +-------------------+
| CONCEPTUAL        |    | LOGICO            |    | FISICO            |
| entidades,        | -> | tablas, columnas, | -> | tipos exactos,    |
| atributos y       |    | claves primarias  |    | indices, nombres, |
| relaciones        |    | y foraneas        |    | ajustes del motor |
+-------------------+    +-------------------+    +-------------------+
```

El conceptual responde a «qué necesita saber el negocio». El lógico responde a «qué tablas y claves lo representan» sin pensar en un motor concreto. El físico responde a «qué tipo exacto, qué índice y qué nombre usa PostgreSQL». Un error de nivel conceptual se paga en todos los niveles siguientes. Un error de físico se corrige con un `ALTER`.

**Modelo conceptual.** Tiene cuatro piezas:

- **Entidades**: cosas del negocio sobre las que se guarda información (cliente, producto, pedido).
- **Atributos**: datos de cada entidad (nombre, ciudad, precio). Hay atributos simples, compuestos (una dirección es calle, número y ciudad), multivaluados (varios teléfonos) y derivados (la edad sale de la fecha de nacimiento).
- **Relaciones**: cómo se conectan las entidades («un cliente hace pedidos»).
- **Cardinalidad**: cuántas cosas de un lado se conectan con cuántas del otro. En «un cliente hace muchos pedidos» la relación es 1:N: cada pedido pertenece a un solo cliente. Un pedido tiene muchos productos y un producto aparece en muchos pedidos: eso es N:M.

La participación completa el cuadro: es obligatoria si toda fila de un lado necesita una del otro (todo pedido tiene cliente) y opcional si no (un cliente puede no tener pedidos).

Regla práctica: los atributos derivados no se guardan salvo que haya una razón medida, y los multivaluados van a una tabla propia.

**Modelo lógico.** Es la traducción del conceptual al modelo relacional. Las reglas son pocas:

- Cada entidad es una tabla. Cada atributo, una columna.
- Una relación 1:N pasa la clave primaria del lado «uno» como clave foránea al lado «muchos». En la tienda, `pedido.cliente_id`.
- Una relación N:M necesita una tabla intermedia cuya clave primaria compuesta son las claves de ambos lados. En la tienda, `linea_pedido (pedido_id, producto_id)`.
- Una relación 1:1 lleva la clave foránea en uno de los dos lados y una restricción `UNIQUE` sobre ella.

**Modelo físico.** Es el mismo esquema lógico con las decisiones del motor: tipos exactos, índices, nombres de restricciones y, en sistemas grandes, particiones. Mismo modelo lógico, distinto físico: `precio` pasa a `numeric(10,2)` en PostgreSQL y a un `REAL` poco fiable para dinero si no se piensa.

```text
CLIENTE 1 -------- N PEDIDO 1 -------- N LINEA_PEDIDO N -------- 1 PRODUCTO
```

**Modelo relacional, relación, tupla y atributo.** En el modelo relacional, una tabla es una relación, una fila es una tupla y una columna es un atributo. El orden de las filas no tiene significado. Dos filas idénticas no deberían existir: para eso están las claves.

**Claves.** Una clave es el contrato que dice qué identifica una fila. Hay cinco tipos que conviene separar:

- **Clave candidata**: conjunto mínimo de columnas que identifica cada fila sin repetirse. Puede haber varias (DNI, documento nacional de identidad, y email de un cliente).
- **Clave primaria (PK)**: la candidata elegida. No admite nulos ni repetidos. Cada tabla tiene una.
- **Clave foránea (FK)**: columna que referencia la clave primaria de otra tabla. Su valor debe existir allí o ser nulo.
- **Clave natural**: tiene significado fuera de la base (DNI, número internacional normalizado del libro o ISBN, código postal).
- **Clave sustituta**: columna artificial sin significado de negocio, normalmente un número generado por la base. Se usa como PK cuando la natural cambia o es compuesta.

**Integridad.** La base debe impedir datos imposibles, no solo la aplicación. Se distinguen cuatro tipos:

- **De entidad**: la PK no es nula ni se repite.
- **Referencial**: toda FK apunta a una fila existente.
- **De dominio**: cada columna admite solo valores de su tipo y su regla (`NOT NULL`, `CHECK`).
- **Semántica**: reglas del negocio («un pedido no puede tener fecha futura»). Se expresan con `CHECK` si son locales a una fila; si dependen de varias tablas, con disparadores (parte 2) o en la aplicación, y eso hay que decirlo.

**Normalización: un caso completo.** Normalizar es reorganizar las tablas para que cada hecho se guarde en un solo sitio. La redundancia es un error esperando a pasar: cuando el mismo dato está en dos sitios, algún día tendrán valores distintos. Las formas normales que siguen son criterios de esa reorganización. Para que no sean teoría, aplicamos todas al mismo caso.

Abreviaturas que aparecen abajo: 1FN, 2FN y 3FN son la primera, segunda y tercera forma normal. BCNF (forma normal de Boyce-Codd) es la forma normal de Boyce-Codd.

### Punto de partida: una tabla sin normalizar

| num_pedido | fecha      | cliente_cod | cliente_nombre | cliente_ciudad | lineas                                   |
| ---------- | ---------- | ----------- | -------------- | -------------- | ---------------------------------------- |
| 1001       | 2026-10-01 | C01         | Ana Ruiz       | Zaragoza       | P01 Teclado 25 x1; P02 Raton 12.50 x2    |
| 1002       | 2026-10-03 | C02         | Luis Gomez     | Huesca         | P03 Monitor 150 x1                       |

### 1FN: un valor por celda

**Forma normal.** Cada celda contiene un único valor atómico, y no hay grupos repetidos.

**Violación.** La columna `lineas` guarda varios productos en un texto. No puedes contar productos sin trocear el texto, ni buscar «pedidos que contienen el ratón» sin un `LIKE` frágil, ni sumar importes con una consulta normal.

**Corrección.** Una fila por línea de pedido. La clave pasa a ser la pareja `(num_pedido, prod_cod)`:

| num_pedido | prod_cod | prod_nombre | prod_precio | cantidad | fecha      | cliente_cod | cliente_nombre | cliente_ciudad |
| ---------- | -------- | ----------- | ----------- | -------- | ---------- | ----------- | -------------- | -------------- |
| 1001       | P01      | Teclado     | 25.00       | 1        | 2026-10-01 | C01         | Ana Ruiz       | Zaragoza       |
| 1001       | P02      | Raton       | 12.50       | 2        | 2026-10-01 | C01         | Ana Ruiz       | Zaragoza       |
| 1002       | P03      | Monitor     | 150.00      | 1        | 2026-10-03 | C02         | Luis Gomez     | Huesca         |

Ahora la tabla cumple 1FN, pero repite fecha, cliente y ciudad en cada línea. Eso lleva a 2FN.

### 2FN: nada depende de una parte de la clave

**Forma normal.** Está en 1FN y todo atributo que no es clave depende de la clave completa, no de una parte de ella. Solo aplica cuando la clave es compuesta.

**Violación.** La clave es `(num_pedido, prod_cod)`. El nombre y el precio del producto dependen solo de `prod_cod`. La fecha y los datos del cliente dependen solo de `num_pedido`. Consecuencia real: si el monitor pasa a llamarse «Monitor 27», hay que cambiarlo en todas las líneas que lo contienen, y si se olvida una, la base tiene dos nombres para el mismo producto.

**Corrección.** Se separa cada dependencia parcial en su tabla:

```text
PEDIDO   (num_pedido, fecha, cliente_cod, cliente_nombre, cliente_ciudad)
PRODUCTO (prod_cod, prod_nombre, prod_precio)
LINEA    (num_pedido, prod_cod, cantidad)
```

La clave de LINEA es la pareja, y `cantidad` depende de las dos columnas a la vez, así que se queda ahí.

### 3FN: nada depende de algo que no sea la clave

**Forma normal.** Está en 2FN y ningún atributo que no es clave depende de otro atributo que tampoco es clave (dependencia transitiva).

**Violación.** En PEDIDO, `num_pedido` determina `cliente_cod`, y `cliente_cod` determina `cliente_nombre` y `cliente_ciudad`. Así que los datos del cliente dependen del pedido de forma indirecta. Si Luis Gómez se muda a Teruel, hay que cambiar la ciudad en todos sus pedidos. Si se cambia en unos y no en otros, Luis vive en dos ciudades a la vez.

**Corrección.** Se crea la tabla CLIENTE y PEDIDO solo conserva la clave del cliente:

```text
CLIENTE  (cliente_cod PK, cliente_nombre, cliente_ciudad)
PEDIDO   (num_pedido PK, fecha, cliente_cod FK)
PRODUCTO (prod_cod PK, prod_nombre, prod_precio)
LINEA    (num_pedido FK, prod_cod FK, cantidad)  PK (num_pedido, prod_cod)
```

Dato importante: `prod_precio` en PRODUCTO es el precio de catálogo de hoy. El precio con el que se vendió una línea es otro hecho, que tiene que guardarse en LINEA como `precio_unitario`. No es una violación de 3FN, porque cambia en el tiempo y no depende del producto. Si no se guarda, una subida de precio cambia el importe de pedidos pasados.

### BCNF: un determinante que no es clave

**Forma normal.** Para toda dependencia funcional, el determinante (lo que está a la izquierda) es una superclave. Es más estricta que 3FN, y a veces no se puede cumplir sin perder una dependencia.

**Caso.** Tabla ASIGNACION `(alumno, modulo, profesor)`. Reglas del centro: cada alumno tiene un profesor por módulo, `(alumno, modulo) → profesor`, y cada profesor imparte un solo módulo, `profesor → modulo`. Las claves candidatas son `(alumno, modulo)` y `(alumno, profesor)`.

Esta tabla cumple 3FN, porque `modulo` es parte de una clave y por eso no es «no primo». Pero falla BCNF: el determinante `profesor` no es superclave, porque no identifica una fila.

**Violación.** No puedes registrar que una profesora nueva imparte «Bases de datos» hasta que tenga un alumno matriculado. Si la profesora cambia de módulo, hay que cambiarlo en todas sus filas.

**Corrección.** Se descompone en dos tablas:

```text
PROFESOR  (profesor PK, modulo)
MATRICULA (alumno, profesor FK)   PK (alumno, profesor)
```

Coste: la dependencia `(alumno, modulo) → profesor` ya no cabe en una sola tabla. Para comprobarla hay que añadir una regla fuera de la tabla (un disparador o una comprobación en la aplicación). Esa es la decisión de BCNF: se gana no repetir el módulo y se pierde poder comprobar una regla en una sola tabla.

### Desnormalización consciente

Hay casos en los que repetir un dato es la decisión correcta. Por ejemplo, un informe de facturación que se lee cientos de veces al día y necesita el total del pedido sin sumar líneas cada vez. Se guarda `total` en PEDIDO. Pero eso crea una copia, y una copia necesita un mecanismo que la mantenga: una transacción que actualice ambas cosas, un disparador o un proceso que recalcule. Sin ese mecanismo, la copia se desincroniza sin avisar.

Regla: normaliza por defecto. Desnormaliza con un motivo medido (una consulta lenta, un informe frecuente) y con un mecanismo escrito para mantener la copia.

---

## 2. Sintaxis, tablas y API

Toda la sintaxis es SQL estándar tal como la implementa PostgreSQL. Cuando SQLite cambia algo, se dice en el grupo correspondiente. Las siglas DDL (lenguaje de definición de datos) y DML (lenguaje de manipulación de datos) organizan los grupos: definir estructuras y manipular filas.

### 2.1 Tipos de datos

| Tipo | Úsalo para | Evítalo cuando |
| --- | --- | --- |
| `integer`, `bigint` | identificadores y contadores. `integer` llega a 2 147 483 647; `bigint` si puede superarlo | haya ids que se generen fuera de la base con formato propio |
| `numeric(p,s)` | dinero y cualquier cantidad que debe ser exacta | nunca es una mala elección para dinero |
| `real`, `double precision` | medidas aproximadas (sensores, científico) | dinero o comparar igualdades: `0.1 + 0.2` no da exactamente `0.3` |
| `text` | texto sin límite de longitud fijo | casi siempre es la elección correcta |
| `varchar(n)` | texto con límite de negocio (un código postal de 5) | el límite no es una regla real, porque cambiarlo luego cuesta |
| `char(n)` | códigos de longitud fija siempre completa | casi siempre: rellena con espacios y compara mal |
| `boolean` | sí o no | hay tres estados posibles: usa un `enum` o una tabla |
| `date` | un día del calendario, sin hora | necesitas el instante exacto |
| `timestamptz` | un instante exacto (alta de un cliente, pago) | nunca es mala elección para un instante |
| `timestamp` | fecha y hora sin zona, cuando el dato es local y no cambia | cualquier dato que viaje entre zonas horarias |
| `interval` | una duración (30 días, 2 horas) | un importe de dinero |
| `uuid` | identificador global generado fuera de la base | tablas grandes con índice aleatorio: más espacio y más fallos de caché `[orientativo]` |
| `jsonb` | documento semiestructurado que no se consulta relacionalmente | datos que se buscan y relacionan a menudo: van a columnas |
| `bytea` | binarios pequeños | ficheros grandes: guárdalos en almacenamiento de objetos y guarda la ruta |
| `enum` | conjunto cerrado y estable de valores | el conjunto cambia a menudo: usa una tabla de referencia |
| `integer[]` | lista pequeña sin búsqueda relacional | valores que se buscan o se relacionan: tabla propia |

Creación de un tipo enumerado, usado en el ejemplo de la sección 2.2:

```sql
-- Estados posibles de un pedido: conjunto cerrado y estable
CREATE TYPE estado_pedido AS ENUM ('pendiente', 'pagado', 'enviado', 'cancelado');
-- Salida esperada: CREATE TYPE
```

En SQLite no existe `numeric(p,s)` con control de precisión, ni `timestamptz`, ni `GENERATED ALWAYS AS IDENTITY`. Su afinidad de tipos es flexible: guarda un texto en una columna `INTEGER` sin quejarse, lo que PostgreSQL no hace. Para las prácticas ligeras de SQLite, la clave autoincremental es `INTEGER PRIMARY KEY`.

**Decisión.** Usa `numeric` para dinero, `timestamptz` para instantes, `text` por defecto y `varchar(n)` solo con un límite de negocio. Si eliges `double precision` para dinero, los céntimos empiezan a desviarse en sumas grandes sin que ninguna consulta dé error. En SQLite no hay control de tipos estricto: el fallo no aparece al insertar, aparece al consultar.

### 2.2 CREATE TABLE y restricciones de columna

Sintaxis:

```text
CREATE TABLE [IF NOT EXISTS] nombre (
    columna tipo [NULL | NOT NULL] [DEFAULT expresion]
        [PRIMARY KEY | UNIQUE | CHECK (condicion)
         | GENERATED ALWAYS AS IDENTITY],
    ...
    [restriccion_de_tabla, ...]
);
```

Esquema de la tienda de ejemplo. Es el que se crea en el procedimiento 2:

```sql
-- Clientes: datos personales, por eso ni el email ni el nombre se dejan sin control
CREATE TABLE cliente (
    cliente_id  integer      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre      varchar(80)  NOT NULL,
    ciudad      varchar(60)  NOT NULL,
    email       varchar(120) UNIQUE,              -- opcional, pero si existe es único
    alta        timestamptz  NOT NULL DEFAULT now()
);

-- Productos: el precio nunca puede ser negativo
CREATE TABLE producto (
    producto_id  integer        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre       varchar(80)    NOT NULL,
    precio       numeric(10,2)  NOT NULL CHECK (precio >= 0),
    stock        integer        NOT NULL DEFAULT 0 CHECK (stock >= 0)
);

-- Pedidos: cada pedido pertenece a un cliente existente
CREATE TABLE pedido (
    pedido_id   integer  GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cliente_id  integer  NOT NULL REFERENCES cliente (cliente_id) ON DELETE RESTRICT,
    fecha       date     NOT NULL DEFAULT current_date
);

-- Líneas: clave primaria compuesta, la pareja pedido-producto no se repite
CREATE TABLE linea_pedido (
    pedido_id        integer        NOT NULL,
    producto_id      integer        NOT NULL,
    cantidad         integer        NOT NULL CHECK (cantidad > 0),
    precio_unitario  numeric(10,2)  NOT NULL CHECK (precio_unitario >= 0),
    PRIMARY KEY (pedido_id, producto_id),
    CONSTRAINT fk_linea_pedido FOREIGN KEY (pedido_id)
        REFERENCES pedido (pedido_id) ON DELETE CASCADE,
    CONSTRAINT fk_linea_producto FOREIGN KEY (producto_id)
        REFERENCES producto (producto_id) ON DELETE RESTRICT
);
```

Salida esperada al ejecutarlo: cuatro líneas `CREATE TABLE`.

Puntos que conviene fijar:

- `GENERATED ALWAYS AS IDENTITY` es la forma estándar de generar una clave numérica. Con `ALWAYS`, la base rechaza valores escritos a mano en la columna (ver errores E4).
- `UNIQUE` admite varios nulos, porque dos nulos no son iguales entre sí. Si quieres que solo haya un nulo, PostgreSQL 15 y posteriores ofrecen `UNIQUE NULLS NOT DISTINCT`. Comprobado en la versión 19: dos filas con `NULL` fallan con `duplicate key value violates unique constraint`.
- `CHECK` se evalúa en la base. Si lo pones solo en la aplicación, la primera importación o el primer script que escriba en la tabla lo salta.
- Los nombres de restricciones por defecto siguen un patrón: `tabla_columna_key` para `UNIQUE`, `tabla_columna_check` para `CHECK` y `tabla_columna_fkey` para `FOREIGN KEY`. Ponerles nombre (como `fk_linea_pedido`) hace que los errores sean legibles.

**Decisión.** Declara `NOT NULL`, `UNIQUE`, `CHECK` y las claves en la base, no solo en la aplicación, porque la aplicación no es la única que escribe. Si la regla vive solo en el código, una segunda aplicación, un script o una corrección manual la rompen sin error visible. Usa `GENERATED ALWAYS AS IDENTITY` en vez de `serial` en PostgreSQL nuevo: es la forma estándar y evita que se escriban ids a mano por accidente.

### 2.3 Claves foráneas y acciones ON DELETE y ON UPDATE

Sintaxis:

```text
FOREIGN KEY (columna) REFERENCES tabla (columna)
    [ON DELETE accion] [ON UPDATE accion]

accion: NO ACTION | RESTRICT | CASCADE | SET NULL | SET DEFAULT
```

Qué hace cada acción cuando se borra o cambia la fila padre:

| Acción | Efecto en las filas hijas | Cuándo comprueba |
| --- | --- | --- |
| `NO ACTION` (por defecto) | impide el cambio si queda alguna referencia | al final de la sentencia |
| `RESTRICT` | impide el cambio | de inmediato |
| `CASCADE` | borra o actualiza las filas hijas | no aplica: actúa |
| `SET NULL` | pone `NULL` en la columna de la clave foránea | no aplica: actúa |
| `SET DEFAULT` | pone el valor por defecto de la columna | no aplica: actúa |

Con el esquema de la sección 2.2: `pedido.cliente_id` usa `ON DELETE RESTRICT`, así que no puedes borrar un cliente con pedidos. `linea_pedido.pedido_id` usa `ON DELETE CASCADE`, porque una línea sin pedido no tiene sentido. La diferencia entre `NO ACTION` y `RESTRICT` solo se nota con restricciones diferibles, que aquí no usamos.

`ON UPDATE CASCADE` casi nunca hace falta con claves sustitutas, porque la PK no cambia. Con claves naturales, sí, y es el motivo principal para no usarlas como PK (ver sección 4, decisión D1).

**Decisión.** Usa `CASCADE` solo cuando el hijo no tiene sentido sin el padre (las líneas de un pedido). En los demás casos usa `RESTRICT`: borrar un cliente con pedidos debe ser una decisión explícita, no un efecto colateral. Si pones `CASCADE` donde no toca, un `DELETE` sobre un cliente borra también su historial de facturación, sin aviso y sin posibilidad de recuperarlo si no hay copia.

### 2.4 ALTER TABLE y DROP

Sintaxis general y ejemplos sobre la tienda:

```sql
-- Columna nueva con valor por defecto: las filas existentes reciben 'true'
ALTER TABLE producto ADD COLUMN activo boolean NOT NULL DEFAULT true;
-- Salida esperada: ALTER TABLE

-- Ampliar un tipo: seguro. Reducirlo falla si algún dato no cabe, y también
-- falla si una vista usa la columna (cannot alter type of a column used by a view or rule)
ALTER TABLE cliente ALTER COLUMN nombre TYPE varchar(120);
-- Salida esperada: ALTER TABLE

-- Restricción añadida después: falla si las filas actuales la incumplen
ALTER TABLE producto
    ADD CONSTRAINT ck_nombre_no_vacio CHECK (btrim(nombre) <> '');
-- Salida esperada: ALTER TABLE

-- Quitar una restricción por su nombre (el de UNIQUE sobre email es este)
ALTER TABLE cliente DROP CONSTRAINT cliente_email_key;
-- Salida esperada: ALTER TABLE

-- Borrar una tabla. Sin CASCADE, PostgreSQL se niega si otro objeto depende de ella
DROP TABLE IF EXISTS linea_pedido;
-- Salida esperada: DROP TABLE (o NOTICE si no existía)
```

Comprobado: `DROP TABLE pedido` falla con `cannot drop table pedido because other objects depend on it` y lista la clave foránea, la vista y la vista materializada que dependen. `DROP TABLE nombre CASCADE` borra también las vistas y las claves foráneas que dependen de la tabla. No es un error de sintaxis: es una decisión que tiene efectos en otros objetos.

**Decisión.** Cuando la tabla tiene datos, añade la columna con `DEFAULT` o como nula, rellénala y luego pon `NOT NULL` en un paso aparte. Así cada paso puede fallar y reintentarse. Usa `DROP` sin `CASCADE`: la negativa de PostgreSQL es la protección. Si añades `CASCADE` sin mirar antes qué depende de la tabla, pierdes en silencio vistas que usan los informes.

### 2.5 DML: INSERT, UPDATE, DELETE y RETURNING

Sintaxis:

```text
INSERT INTO tabla (columnas) VALUES (valores) [, (valores) ...]
    [RETURNING columnas | *];

UPDATE tabla SET columna = expresion [, ...] WHERE condicion
    [RETURNING columnas | *];

DELETE FROM tabla WHERE condicion [RETURNING columnas | *];
```

Los ejemplos van dentro de `BEGIN` y `ROLLBACK`, para que no cambien los datos del laboratorio. Así puedes ver la salida real sin destruir nada.

```sql
BEGIN;

-- Varias filas en una sentencia. RETURNING devuelve lo generado (el id)
INSERT INTO cliente (nombre, ciudad, email) VALUES
    ('Ana Ruiz',    'Zaragoza', 'ana@example.com'),
    ('Luis Gomez',  'Huesca',   NULL),
    ('Marta Perez', 'Zaragoza', 'marta@example.com'),
    ('Sofia Lopez', 'Teruel',   NULL)
RETURNING cliente_id, nombre;
```

Salida esperada, sobre una tabla vacía:

```text
 cliente_id |    nombre
------------+-------------
          1 | Ana Ruiz
          2 | Luis Gomez
          3 | Marta Perez
          4 | Sofia Lopez
(4 rows)
```

`RETURNING` en un `INSERT` de varias filas no garantiza el orden de las filas devueltas. Si necesitas emparejar cada fila con su origen, inserta una a una o usa una consulta posterior.

```sql
-- Actualizar con WHERE. Sin WHERE afectaría a todas las filas
UPDATE producto
   SET stock = stock - 1
 WHERE producto_id = 1
RETURNING producto_id, stock;
```

Salida esperada, con el teclado en stock 10: `producto_id 1`, `stock 9`, y `UPDATE 1` al terminar.

```sql
-- Borrar la fila padre: las líneas hijas se borran por ON DELETE CASCADE
DELETE FROM pedido
 WHERE pedido_id = 2
RETURNING *;

ROLLBACK;
```

Salida esperada: una fila con `pedido_id 2`, `cliente_id 2`, `fecha 2026-10-03`. Se borra también la línea del monitor de ese pedido, aunque no aparece en el `RETURNING` porque no es la tabla de la sentencia. `ROLLBACK` deshace todo.

**Decisión.** `UPDATE` y `DELETE` sin `WHERE` afectan a toda la tabla. Escribe primero un `SELECT` con el mismo `WHERE`, mira las filas que saldrían, y solo entonces cambia el `SELECT` por el `DELETE`. Dentro de una transacción (parte 2), un `ROLLBACK` deshace el error. Fuera de ella, el error es definitivo. Para insertar o actualizar sin fallar si ya existe, PostgreSQL ofrece `ON CONFLICT`; se usa con intención y no como parche.

### 2.6 SELECT, WHERE, ORDER BY y LIMIT

Sintaxis:

```text
SELECT [DISTINCT] expresiones
  FROM tabla [alias]
 [WHERE condicion]
 [ORDER BY expresion [ASC | DESC] [NULLS FIRST | NULLS LAST], ...]
 [LIMIT n] [OFFSET m];
```

Los operadores que más se usan en `WHERE`: `=`, `<>` (distinto), `<`, `<=`, `>`, `>=`, `AND`, `OR`, `NOT`, `BETWEEN a AND b` (incluye los extremos), `IN (lista)`, `LIKE` (distingue mayúsculas), `ILIKE` (no distingue) y `IS NULL`.

```sql
-- Productos entre 10 y 50 euros, del más caro al más barato
SELECT nombre, precio
  FROM producto
 WHERE precio BETWEEN 10 AND 50
 ORDER BY precio DESC;
-- Salida esperada (con los datos del procedimiento 3):
--   nombre  | precio
-- ----------+--------
--  Teclado  |  25.00
--  Raton    |  12.50
```

```sql
-- ILIKE busca sin distinguir mayúsculas; LIKE 'T%' empezaría por T mayúscula
SELECT nombre
  FROM producto
 WHERE nombre ILIKE 'te%';
-- Salida esperada: Teclado
```

```sql
-- Primeros dos clientes por nombre
SELECT nombre
  FROM cliente
 ORDER BY nombre
 LIMIT 2;
-- Salida esperada: Ana Ruiz, Luis Gomez
```

`LIMIT` sin `ORDER BY` devuelve filas en un orden que la base no garantiza. Ese fallo no se ve en pruebas pequeñas y aparece en producción.

**Decisión.** Filtra con `WHERE` antes de agrupar y ordena con `ORDER BY` siempre que uses `LIMIT`. Para paginar listas largas, `OFFSET` obliga a leer y descartar las filas anteriores, así que la página 500 cuesta más que la 1. Si la lista crece, usa paginación por clave (`WHERE id > último_id ORDER BY id LIMIT n`). Si usas `ILIKE` sobre una columna sin índice adecuado, la consulta lee toda la tabla: el coste se ve en el plan de la parte 2.

### 2.7 Funciones de cadena, número y fecha

Sintaxis: las funciones se llaman por nombre, `funcion(argumentos)`, y pueden ir en la lista de columnas, en `WHERE` o en `ORDER BY`.

```sql
-- Cadenas: en mayúsculas, longitud, segunda palabra y reemplazo
SELECT upper(nombre)               AS en_mayusculas,
       char_length(nombre)         AS longitud,
       split_part(nombre, ' ', 2)  AS apellido,
       replace(email, '@', ' en ') AS email_legible
  FROM cliente
 WHERE email IS NOT NULL;
-- Salida esperada:
--  en_mayusculas | longitud | apellido | email_legible
-- ---------------+----------+----------+------------------
--  ANA RUIZ      |        8 | Ruiz     | ana en example.com
--  MARTA PEREZ   |       11 | Perez    | marta en example.com
```

El operador `||` concatena cadenas: `nombre || ' (' || ciudad || ')'`. Con un `NULL` en medio, el resultado completo es `NULL`, no la cadena sin ese trozo. Eso es la lógica de tres valores (ver más abajo).

```sql
-- Números: redondeo, techo y resto. Sin FROM porque no dependen de ninguna tabla
SELECT round(25.00 * 1.21, 2) AS con_iva,
       ceil(4.90)             AS techo,
       mod(10, 3)             AS resto;
-- Salida esperada:
--  con_iva | techo | resto
-- ---------+--------+-------
--    30.25 |      5 |     1
```

```sql
-- Fechas: sumar días, sumar meses, extraer el mes y dar formato
SELECT date '2026-10-15' + 30                    AS vence,
       date '2026-10-15' + interval '1 month'    AS mes_siguiente,
       extract(month FROM date '2026-10-15')     AS mes,
       to_char(date '2026-10-15', 'DD/MM/YYYY')  AS formato;
-- Salida esperada:
--       vence       |    mes_siguiente    | mes | formato
-- ------------------+---------------------+-----+------------
--  2026-11-14       | 2026-11-15 00:00:00 |  10 | 15/10/2026
```

`date + integer` suma días. `date + interval` suma unidades de calendario, así que el resultado es un `timestamp`. `current_date` cambia cada día: no lo uses en pruebas que esperan una salida fija.

**Decisión.** Usa funciones de cadena, número y fecha en la base cuando filtran, ordenan o agrupan filas. Para formatear lo que ve el usuario (fechas en español, importes con coma decimal), hazlo en la capa de presentación, porque `to_char` y `replace` mezclan la presentación con los datos. Si envuelves una columna en una función dentro de `WHERE` (por ejemplo `upper(email) = ...`), un índice normal sobre esa columna deja de servir: lo verás en la parte 2.

### 2.8 NULL y lógica de tres valores

`NULL` significa «valor desconocido o ausente». No es cero, no es cadena vacía y no es igual a nada, ni siquiera a otro `NULL`. Por eso las comparaciones con `NULL` producen un tercer resultado, desconocido, además de verdadero y falso. Un `WHERE` deja pasar solo las filas cuya condición es verdadera.

```sql
-- Qué devuelve cada expresión con NULL
SELECT NULL = NULL                 AS igualdad,
       NULL IS NULL                AS es_nulo,
       NULL IS DISTINCT FROM NULL  AS distintos,
       NULL OR TRUE                AS or_verdad,
       NULL AND FALSE              AS and_falso,
       coalesce(NULL, 'sin dato')  AS con_respaldo;
-- Salida esperada:
--  igualdad | es_nulo | distintos | or_verdad | and_falso | con_respaldo
-- ----------+---------+-----------+-----------+-----------+--------------
--           | t       | f         | t         | f         | sin dato
```

La primera columna sale vacía porque `psql` muestra `NULL` como vacío. Léelo así: `NULL = NULL` es desconocido, no verdadero.

Tabla de verdad resumida para `AND` y `OR` cuando hay un `NULL`:

| Expresión | Resultado | Motivo |
| --- | --- | --- |
| `TRUE AND NULL` | `NULL` | depende del valor que falta |
| `FALSE AND NULL` | `FALSE` | con un `FALSE` en un `AND`, basta |
| `TRUE OR NULL` | `TRUE` | con un `TRUE` en un `OR`, basta |
| `FALSE OR NULL` | `NULL` | depende del valor que falta |

```sql
-- Trampa clásica: = NULL nunca es verdadero, así que devuelve cero filas
SELECT nombre FROM cliente WHERE email = NULL;
-- Salida esperada: (0 rows)

-- La forma correcta
SELECT nombre FROM cliente WHERE email IS NULL;
-- Salida esperada: Luis Gomez, Sofia Lopez
```

`coalesce(a, b, ...)` devuelve el primer valor no nulo. `nullif(a, b)` devuelve `NULL` si `a` es igual a `b`, útil para convertir `''` en `NULL`.

**Decisión.** Compara siempre con `IS NULL` o `IS NOT NULL`. Usa `coalesce` al presentar un valor, no para tapar un dato que falta al filtrar: si lo haces dentro de un `WHERE`, cambias el resultado sin que se note. Si escribes `= NULL` por error, la consulta devuelve cero filas sin ningún mensaje de error, y el síntoma es un informe vacío que parece correcto. Recuerda también que `UNIQUE` admite varios nulos (ver 2.2).

### 2.9 Uniones

Sintaxis:

```text
FROM tabla_a a
  [INNER | LEFT [OUTER] | RIGHT [OUTER] | FULL [OUTER] | CROSS]
  JOIN tabla_b b ON condicion
```

`INNER` devuelve solo las parejas que cumplen la condición. `LEFT` devuelve todas las filas de la izquierda y, si no hay pareja, rellena la derecha con `NULL`. `RIGHT` hace lo contrario. `FULL` devuelve todas las filas de ambos lados. `CROSS` devuelve todas las combinaciones posibles, sin condición.

```sql
-- INNER: pedidos con su cliente. Sofía no tiene pedidos, así que no sale
SELECT c.nombre, p.pedido_id, p.fecha
  FROM cliente c
  INNER JOIN pedido p ON p.cliente_id = c.cliente_id
 ORDER BY p.pedido_id;
-- Salida esperada: 4 filas (una por pedido), Ana, Luis, Ana, Marta
```

```sql
-- LEFT: todos los clientes con sus pedidos. Sofía aparece con NULL
SELECT c.nombre, p.pedido_id
  FROM cliente c
  LEFT JOIN pedido p ON p.cliente_id = c.cliente_id
 ORDER BY c.nombre, p.pedido_id;
-- Salida esperada: 5 filas. La de Sofía López tiene pedido_id vacío (NULL)
```

`RIGHT` y `FULL` son útiles, pero se leen mejor si se escriben como `LEFT` con las tablas en el otro orden. `CROSS JOIN` solo tiene sentido cuando quieres el producto cartesiano de dos listas, por ejemplo todas las combinaciones de talla y color.

```sql
-- Autojoin: empleados y su jefe, la misma tabla dos veces con alias distintos
WITH empleado(id, nombre, jefe_id) AS (
    VALUES (1, 'Direccion', NULL),
           (2, 'Ventas',    1),
           (3, 'Luis',      2)
)
SELECT e.nombre AS empleado, j.nombre AS jefe
  FROM empleado e
  LEFT JOIN empleado j ON j.id = e.jefe_id
 ORDER BY e.id;
-- Salida esperada:
--  empleado  |   jefe
-- -----------+-----------
--  Direccion |
--  Ventas    | Direccion
--  Luis      | Ventas
```

La trampa del `LEFT JOIN` aparece cuando filtras la tabla derecha en `WHERE` en vez de en `ON`:

```sql
-- Con el filtro en WHERE, Sofía desaparece: NULL >= fecha no es verdadero
SELECT c.nombre, p.pedido_id
  FROM cliente c
  LEFT JOIN pedido p ON p.cliente_id = c.cliente_id
 WHERE p.fecha >= '2026-10-01';
-- Salida esperada: 4 filas, sin Sofía

-- Con el filtro en ON, la unión externa se mantiene y Sofía sale con NULL
SELECT c.nombre, p.pedido_id
  FROM cliente c
  LEFT JOIN pedido p ON p.cliente_id = c.cliente_id
                    AND p.fecha >= '2026-10-01'
 ORDER BY c.nombre;
-- Salida esperada: 5 filas, Sofía con pedido_id NULL
```

**Decisión.** Usa `INNER` cuando la relación es obligatoria y no te interesan las filas sin pareja. Usa `LEFT` cuando también quieres las filas sin pareja (clientes sin pedidos). Si eliges `INNER` donde necesitabas `LEFT`, el informe de «clientes sin pedidos» sale vacío sin error. Si pones un filtro de la tabla derecha en `WHERE` dentro de un `LEFT`, lo conviertes en `INNER` sin avisar. `CROSS` solo cuando quieres el producto cartesiano: un `JOIN` sin `ON` por error multiplica filas.

### 2.10 Subconsultas y EXISTS

Una subconsulta es un `SELECT` dentro de otro. Puede devolver un valor (escalar), una columna (para `IN`) o existencia (para `EXISTS`).

```sql
-- Subconsulta escalar: el pedido más reciente
SELECT max(fecha) AS ultimo_pedido
  FROM pedido;
-- Salida esperada: 2026-11-02 (con los datos del procedimiento 3)
```

```sql
-- IN con subconsulta: clientes que han comprado desde octubre
SELECT nombre
  FROM cliente
 WHERE cliente_id IN (SELECT cliente_id
                        FROM pedido
                       WHERE fecha >= '2026-10-01');
-- Salida esperada: Ana Ruiz, Luis Gomez, Marta Perez
```

```sql
-- EXISTS: clientes que no tienen ningún pedido
SELECT c.nombre
  FROM cliente c
 WHERE NOT EXISTS (SELECT 1
                     FROM pedido p
                    WHERE p.cliente_id = c.cliente_id);
-- Salida esperada: Sofia Lopez
```

`EXISTS` se detiene en cuanto encuentra una fila. Su subconsulta suele estar correlacionada: usa `c.cliente_id` de la consulta externa. `SELECT 1` basta porque solo importa si hay filas.

La trampa es `NOT IN` con `NULL` en la lista:

```sql
-- Si la lista contiene un NULL, NOT IN no puede decidir y devuelve desconocido
SELECT 5 NOT IN (1, NULL) AS resultado;
-- Salida esperada:
--  resultado
-- -----------
--
-- (una fila vacía, que es NULL)
```

Un `WHERE` con ese resultado no deja pasar ninguna fila. Un `NOT IN` sobre una subconsulta que puede devolver `NULL` (un `cliente_id` opcional, por ejemplo) vacía el resultado sin error.

**Decisión.** Usa `EXISTS` y `NOT EXISTS` para «existe al menos uno» y «no existe ninguno». Usa `IN` para listas cortas o literales. Usa `NOT IN` solo si la lista o la subconsulta nunca puede contener `NULL`; si no estás seguro, usa `NOT EXISTS`. Si eliges `NOT IN` con una subconsulta que puede tener nulos, la consulta devuelve cero filas en silencio.

### 2.11 Agregación

Sintaxis:

```text
SELECT columnas_agrupadas, funcion(expresion) [FILTER (WHERE condicion)]
  FROM ...
 [WHERE condicion_sobre_filas]
 GROUP BY columnas
 [HAVING condicion_sobre_agregados]
 [ORDER BY ...];
```

Funciones de agregación básicas: `count(*)` cuenta filas; `count(columna)` cuenta filas donde la columna no es nula; `count(DISTINCT columna)` cuenta valores distintos; `sum`, `avg` (promedio), `min`, `max` y `string_agg(texto, separador)`.

```sql
-- Facturación por cliente: pedidos y total. coalesce evita NULL para quien no compró
SELECT c.nombre,
       count(DISTINCT p.pedido_id)                         AS pedidos,
       coalesce(sum(lp.cantidad * lp.precio_unitario), 0)  AS total
  FROM cliente c
  LEFT JOIN pedido p        ON p.cliente_id = c.cliente_id
  LEFT JOIN linea_pedido lp ON lp.pedido_id = p.pedido_id
 GROUP BY c.nombre
 ORDER BY total DESC;
-- Salida esperada, con los datos del procedimiento 3:
--     nombre    | pedidos | total
-- --------------+---------+--------
--  Marta Perez  |       1 | 175.00
--  Luis Gomez   |       1 | 150.00
--  Ana Ruiz     |       2 |  64.70
--  Sofia Lopez  |       0 |   0
```

`HAVING` filtra después de agrupar, sobre resultados de agregados. Repetimos la expresión de `coalesce` porque `HAVING` opera sobre agregados, no sobre alias:

```sql
-- Solo clientes con más de 100 euros de compra
SELECT c.nombre,
       sum(lp.cantidad * lp.precio_unitario) AS total
  FROM cliente c
  JOIN pedido p        ON p.cliente_id = c.cliente_id
  JOIN linea_pedido lp ON lp.pedido_id = p.pedido_id
 GROUP BY c.nombre
HAVING sum(lp.cantidad * lp.precio_unitario) >= 100
 ORDER BY total DESC;
-- Salida esperada: Marta Perez 175.00, Luis Gomez 150.00
```

Agrupación por varias columnas: cada combinación distinta de las columnas del `GROUP BY` forma un grupo.

```sql
-- Pedidos por ciudad y mes: la combinación (ciudad, mes) es el grupo
SELECT c.ciudad,
       date_trunc('month', p.fecha)::date AS mes,
       count(*)                     AS pedidos
  FROM pedido p
  JOIN cliente c ON c.cliente_id = p.cliente_id
 GROUP BY c.ciudad, date_trunc('month', p.fecha)::date
 ORDER BY c.ciudad, mes;
-- Salida esperada:
--   ciudad  |    mes     | pedidos
-- ----------+------------+---------
--  Huesca   | 2026-10-01 |       1
--  Zaragoza | 2026-10-01 |       2
--  Zaragoza | 2026-11-01 |       1
```

Un agregado sobre una tabla unida a otra con relación 1:N multiplica las filas. Si sumas el importe de un pedido después de unirlo con sus líneas, cada pedido cuenta tantas veces como líneas tiene. La parte 2 explica cómo verlo con un plan. Aquí basta con saber que `count(*)` después de un `JOIN` puede no ser el número de pedidos. Para contar pedidos, usa `count(DISTINCT p.pedido_id)`.

**Decisión.** Filtra las filas con `WHERE` antes de agrupar y usa `HAVING` solo para condiciones sobre agregados. Usa `count(col)` si quieres excluir nulos y `count(*)` si quieres contar filas. Si eliges mal el `JOIN` antes de agregar (por ejemplo, sumar un importe de pedido tras unirlo con sus líneas), los totales se inflan sin error. La comprobación es comparar `count(DISTINCT id)` con `count(*)`.

### 2.12 Vistas y vistas materializadas

Sintaxis:

```text
CREATE [OR REPLACE] VIEW nombre [(columnas)] AS consulta
    [WITH CHECK OPTION];

CREATE MATERIALIZED VIEW nombre AS consulta [WITH [NO] DATA];

REFRESH MATERIALIZED VIEW [CONCURRENTLY] nombre;
```

Una vista es una consulta guardada con nombre. Cada vez que la lees, PostgreSQL ejecuta la consulta de nuevo. Siempre está al día, pero cuesta lo mismo que la consulta.

```sql
-- Vista normal: resumen de cada pedido con su importe
CREATE VIEW v_pedidos_resumen AS
SELECT p.pedido_id,
       c.nombre AS cliente,
       p.fecha,
       sum(lp.cantidad * lp.precio_unitario) AS importe
  FROM pedido p
  JOIN cliente c       ON c.cliente_id = p.cliente_id
  JOIN linea_pedido lp ON lp.pedido_id = p.pedido_id
 GROUP BY p.pedido_id, c.nombre, p.fecha;
-- Salida esperada: CREATE VIEW

SELECT * FROM v_pedidos_resumen WHERE importe > 100 ORDER BY pedido_id;
-- Salida esperada: pedidos 2 (150.00) y 4 (175.00); el 1 (50.00) y el 3 (14.70) no pasan el filtro
```

Una vista materializada guarda el resultado. Se lee rápido, pero queda desactualizada hasta que se refresca.

```sql
-- Vista materializada: ventas por ciudad, guardadas en disco
CREATE MATERIALIZED VIEW mv_ventas_ciudad AS
SELECT c.ciudad,
       sum(lp.cantidad * lp.precio_unitario) AS total
  FROM cliente c
  JOIN pedido p        ON p.cliente_id = c.cliente_id
  JOIN linea_pedido lp ON lp.pedido_id = p.pedido_id
 GROUP BY c.ciudad
WITH DATA;
-- Salida esperada: SELECT 2

-- REFRESH CONCURRENTLY necesita un índice único sobre la vista
CREATE UNIQUE INDEX ux_mv_ventas_ciudad ON mv_ventas_ciudad (ciudad);
-- Salida esperada: CREATE INDEX
```

`REFRESH CONCURRENTLY` deja leer la vista mientras se recalcula. Sin `CONCURRENTLY`, el refresco bloquea las lecturas durante el recálculo. Ambas variantes recalculan la consulta entera.

**Decisión.** Usa una vista normal para simplificar una consulta que se usa mucho o para dar acceso a un subconjunto de columnas y filas. Usa una vista materializada cuando el informe es pesado, se lee muchas veces y tolera un retraso conocido. No la uses si el dato debe ser exacto en el momento de la lectura (un stock disponible, un saldo). Si eliges una materializada para un dato de ese tipo, el usuario ve cifras de ayer como si fueran de ahora.

---

## 3. Procedimientos paso a paso

Todos los procedimientos usan la misma tienda de ejemplo. Requisitos: Docker instalado o un PostgreSQL 19 local, y el cliente `psql`. Las salidas de cada paso son las reales de la ejecución descrita en la cabecera. Si tu salida difiere en espacios o en el orden de filas sin `ORDER BY`, no es un error del procedimiento.

### Procedimiento 1: levantar PostgreSQL y crear la base

1. Arranca un contenedor con PostgreSQL. La contraseña de ejemplo solo vale para un equipo de prueba:

```bash
docker run --name tienda-pg \
  -e POSTGRES_PASSWORD=cambia-esta-clave \
  -p 5432:5432 \
  -d postgres:19
```

Salida esperada: una cadena hexadecimal de 64 caracteres, que es el identificador del contenedor. La etiqueta `postgres:19` existe y descarga PostgreSQL 19.0.

2. Espera hasta que el servidor acepte conexiones:

```bash
docker exec tienda-pg pg_isready -U postgres
```

Salida esperada: `/var/run/postgresql:5432 - accepting connections`. Si ves `no response`, espera unos segundos y repite.

3. Crea la base de datos de la tienda:

```bash
docker exec tienda-pg psql -U postgres -c "CREATE DATABASE tienda;"
```

Salida esperada: `CREATE DATABASE`.

4. Comprueba la versión del servidor dentro de la base:

```bash
docker exec tienda-pg psql -U postgres -d tienda -c "SELECT version();"
```

Salida real: `PostgreSQL 19.0 (Debian 19.0-2.pgdg13+1) on x86_64-pc-linux-gnu, compiled by gcc (Debian 14.2.0-19) 14.2.0, 64-bit`. El texto exacto depende de la imagen.

### Procedimiento 2: crear el esquema

1. Guarda el bloque `CREATE TABLE` de la sección 2.2 (las cuatro tablas, sin el tipo `estado_pedido`) en un fichero llamado `tienda_ddl.sql`.

2. Ejecútalo contra la base. La opción `-i` deja pasar el contenido del fichero por la entrada estándar:

```bash
docker exec -i tienda-pg psql -U postgres -d tienda < tienda_ddl.sql
```

Salida esperada: cuatro líneas `CREATE TABLE`. Si aparece `ERROR: relation "cliente" already exists`, el esquema ya estaba creado: borra la base y repite el procedimiento 1, paso 3.

3. Lista las tablas:

```bash
docker exec tienda-pg psql -U postgres -d tienda -c "\dt"
```

Salida esperada:

```text
              List of tables
 Schema |     Name     | Type  |  Owner
--------+--------------+-------+----------
 public | cliente      | table | postgres
 public | linea_pedido | table | postgres
 public | pedido       | table | postgres
 public | producto     | table | postgres
(4 rows)
```

4. Describe la tabla de líneas para ver sus restricciones:

```bash
docker exec tienda-pg psql -U postgres -d tienda -c "\d linea_pedido"
```

Salida esperada, resumida: columnas `pedido_id`, `producto_id`, `cantidad`, `precio_unitario` con `not null` donde corresponde; y en «Indexes» y «Foreign-key constraints» aparecen `linea_pedido_pkey`, `fk_linea_pedido` y `fk_linea_producto`.

### Procedimiento 3: cargar datos y provocar errores de integridad

1. Crea un fichero `tienda_datos.sql` con el contenido siguiente. El orden importa: primero los padres, luego los hijos.

```sql
INSERT INTO cliente (nombre, ciudad, email) VALUES
    ('Ana Ruiz',    'Zaragoza', 'ana@example.com'),
    ('Luis Gomez',  'Huesca',   NULL),
    ('Marta Perez', 'Zaragoza', 'marta@example.com'),
    ('Sofia Lopez', 'Teruel',   NULL);

INSERT INTO producto (nombre, precio, stock) VALUES
    ('Teclado',   25.00, 10),
    ('Raton',     12.50, 20),
    ('Monitor',  150.00,  4),
    ('Cable USB',  4.90, 50);

INSERT INTO pedido (cliente_id, fecha) VALUES
    (1, '2026-10-01'),
    (2, '2026-10-03'),
    (1, '2026-10-15'),
    (3, '2026-11-02');

-- precio_unitario es el precio de venta de ese momento
INSERT INTO linea_pedido (pedido_id, producto_id, cantidad, precio_unitario) VALUES
    (1, 1, 1,  25.00),
    (1, 2, 2,  12.50),
    (2, 3, 1, 150.00),
    (3, 4, 3,   4.90),
    (4, 1, 1,  25.00),
    (4, 3, 1, 150.00);
```

2. Ejecútalo:

```bash
docker exec -i tienda-pg psql -U postgres -d tienda < tienda_datos.sql
```

Salida esperada: `INSERT 0 4`, `INSERT 0 4`, `INSERT 0 4` e `INSERT 0 6`, una por sentencia.

3. Provoca un error de clave foránea. Un pedido para un cliente que no existe:

```bash
docker exec tienda-pg psql -U postgres -d tienda \
  -c "INSERT INTO pedido (cliente_id, fecha) VALUES (99, '2026-11-20');"
```

Salida esperada:

```text
ERROR:  insert or update on table "pedido" violates foreign key constraint "pedido_cliente_id_fkey"
DETAIL:  Key (cliente_id)=(99) is not present in table "cliente".
```

4. Provoca un error de `CHECK`. Un precio negativo:

```bash
docker exec tienda-pg psql -U postgres -d tienda \
  -c "INSERT INTO producto (nombre, precio) VALUES ('Error', -5);"
```

Salida esperada:

```text
ERROR:  new row for relation "producto" violates check constraint "producto_precio_check"
DETAIL:  Failing row contains (5, Error, -5.00, 0).
```

El identificador 5 se consume aunque la fila no se guarde. Las secuencias de identidad no se rebobinan con un error: habrá huecos en los ids. Es normal.

5. Provoca un error de `UNIQUE` sobre el email. Otra cliente con el mismo correo:

```bash
docker exec tienda-pg psql -U postgres -d tienda \
  -c "INSERT INTO cliente (nombre, ciudad, email) VALUES ('Otra Ana', 'Madrid', 'ana@example.com');"
```

Salida esperada:

```text
ERROR:  duplicate key value violates unique constraint "cliente_email_key"
DETAIL:  Key (email)=(ana@example.com) already exists.
```

### Procedimiento 4: consultas básicas y NULL

1. Consulta los productos caros, con el filtro de la sección 2.6:

```bash
docker exec tienda-pg psql -U postgres -d tienda -c \
  "SELECT nombre, precio FROM producto WHERE precio BETWEEN 10 AND 50 ORDER BY precio DESC;"
```

Salida esperada: Teclado 25.00 y Raton 12.50, en ese orden, y `(2 rows)`.

2. Compara la trampa del `= NULL` con la forma correcta:

```bash
docker exec tienda-pg psql -U postgres -d tienda \
  -c "SELECT nombre FROM cliente WHERE email = NULL;"
docker exec tienda-pg psql -U postgres -d tienda \
  -c "SELECT nombre FROM cliente WHERE email IS NULL ORDER BY nombre;"
```

Salida esperada: la primera, `(0 rows)`. La segunda, Luis Gomez y Sofia Lopez.

### Procedimiento 5: uniones y agregación

1. Ejecuta la consulta de facturación por cliente de la sección 2.11 y compara su salida con la esperada. Si Sofía no sale con `0`, has usado `INNER JOIN` en vez de `LEFT JOIN`.

2. Ejecuta la comparación del filtro en `WHERE` frente a `ON` de la sección 2.9. La primera debe devolver cuatro filas y la segunda cinco.

3. Comprueba el fan-out de la sección 2.11: cuenta pedidos con y sin `DISTINCT`:

```bash
docker exec tienda-pg psql -U postgres -d tienda -c "
SELECT count(*)                  AS filas_unidas,
       count(DISTINCT p.pedido_id) AS pedidos_reales
  FROM pedido p
  JOIN linea_pedido lp ON lp.pedido_id = p.pedido_id;"
```

Salida esperada: `filas_unidas` 6 y `pedidos_reales` 4. Las seis líneas de la tabla son las seis filas que une el `JOIN`, pero solo hay cuatro pedidos. Si contaras pedidos con `count(*)` después de este `JOIN`, te saldrían 6.

### Procedimiento 6: vista materializada y refresco

1. Crea la vista materializada de la sección 2.12 y su índice único. Luego consulta el estado inicial:

```bash
docker exec -i tienda-pg psql -U postgres -d tienda < mv_ventas.sql
docker exec tienda-pg psql -U postgres -d tienda \
  -c "SELECT * FROM mv_ventas_ciudad ORDER BY ciudad;"
```

Salida esperada (con `mv_ventas.sql` conteniendo la vista y el índice de la sección 2.12):

```text
  ciudad  |  total
----------+--------
 Huesca   | 150.00
 Zaragoza | 239.70
(2 rows)
```

2. Añade una línea nueva al pedido de Luis (pedido 2): dos cables a 4.90.

```bash
docker exec tienda-pg psql -U postgres -d tienda \
  -c "INSERT INTO linea_pedido (pedido_id, producto_id, cantidad, precio_unitario) VALUES (2, 4, 2, 4.90);"
```

Salida esperada: `INSERT 0 1`. Este paso modifica la base. Si repites el laboratorio, borra la base y vuelve al procedimiento 1.

3. Consulta la vista materializada sin refrescarla:

```bash
docker exec tienda-pg psql -U postgres -d tienda \
  -c "SELECT * FROM mv_ventas_ciudad ORDER BY ciudad;"
```

Salida esperada: Huesca sigue en `150.00`, aunque el pedido ya tiene 9.80 más. La vista muestra el estado del último refresco.

4. Refresca y vuelve a consultar:

```bash
docker exec tienda-pg psql -U postgres -d tienda \
  -c "REFRESH MATERIALIZED VIEW CONCURRENTLY mv_ventas_ciudad;"
docker exec tienda-pg psql -U postgres -d tienda \
  -c "SELECT * FROM mv_ventas_ciudad ORDER BY ciudad;"
```

Salida esperada: `REFRESH MATERIALIZED VIEW`, y después Huesca con `159.80`.

---

## 4. Decisiones técnicas

Las cuatro decisiones siguen el mismo formato: problema, opciones, criterio y coste de equivocarse.

**D1. ¿Qué identifica a un cliente: una clave natural o una sustituta?**

- **Problema.** La tabla `cliente` necesita una PK. Candidatos: el DNI, el email o un número generado.
- **Opciones.** (a) Clave natural: el DNI. (b) Clave natural: el email. (c) Clave sustituta: `cliente_id` generado, y el DNI o el email como `UNIQUE`.
- **Criterio.** Una clave natural cambia en la vida real: alguien corrige su DNI o cambia de correo. Ese cambio tiene que propagarse por todas las FK. La clave sustituta no cambia nunca. Recomendación: clave sustituta como PK y `UNIQUE` sobre la natural cuando exista.
- **Coste de equivocarse.** Con (a) o (b), cambiar la clave obliga a `ON UPDATE CASCADE` en cada FK o a reescribir tablas grandes, con bloqueos. Con (c), si olvidas el `UNIQUE`, la base admite dos clientes con el mismo email y nadie lo nota hasta que llega un correo duplicado.

**D2. ¿Normalizar hasta 3FN o BCNF, o desnormalizar para informes?**

- **Problema.** Un informe mensual de facturación tarda demasiado porque suma líneas en cada lectura.
- **Opciones.** (a) Mantener 3FN y optimizar la consulta (índices, vistas). (b) Desnormalizar: guardar el total en PEDIDO. (c) Vista materializada: el resultado guardado, refrescado a intervalos.
- **Criterio.** Lecturas frente a escrituras, y cuánta frescura necesita el dato. Si el informe tolera horas de retraso, (c). Si el total debe estar siempre al día y se escribe con frecuencia, (a) o (b) con un mecanismo de mantenimiento. Mide antes de desnormalizar: el plan de la parte 2 es la prueba.
- **Coste de equivocarse.** Normalizar en exceso obliga a encadenar `JOIN` en cada consulta, lo que cuesta en cada lectura. Desnormalizar sin mecanismo produce dos totales distintos para el mismo pedido, y nadie sabe cuál es el bueno.

**D3. ¿Qué acción usar al borrar una fila padre?**

- **Problema.** Alguien quiere borrar un cliente que tiene pedidos.
- **Opciones.** (a) `ON DELETE CASCADE`: borra también los pedidos. (b) `ON DELETE SET NULL`: deja los pedidos sin cliente. (c) `ON DELETE RESTRICT`: no permite el borrado.
- **Criterio.** ¿El hijo tiene sentido sin el padre? Las líneas de un pedido no, así que `CASCADE`. Un pedido sin cliente tampoco tiene sentido para la contabilidad, así que `SET NULL` rara vez es correcto para pedidos. Para pedidos de un cliente, `RESTRICT`: la baja es un proceso con reglas (facturas que hay que conservar, ver sección 6).
- **Coste de equivocarse.** `CASCADE` donde no toca borra historial sin aviso. `RESTRICT` donde tocaba obliga a limpiar a mano con un script y deja la base en un estado parcial si el script falla a medias.

**D4. ¿Vista normal, vista materializada o tabla resumen?**

- **Problema.** El informe de ventas por ciudad tarda varios segundos.
- **Opciones.** (a) Vista normal. (b) Vista materializada con refresco periódico. (c) Tabla resumen mantenida por disparador o por la aplicación. (d) Caché en la aplicación.
- **Criterio.** La frescura que necesita el dato, el coste de refrescarlo y la frecuencia de lectura. (a) no mejora la velocidad, solo la organización. (b) es buena si el retraso es aceptable y el refresco es barato. (c) da frescura casi inmediata a cambio de lógica de mantenimiento que vive en un sitio que hay que documentar. (d) se sale de la base y no garantiza coherencia con otras lecturas.
- **Coste de equivocarse.** Elegir (a) y esperar mejora produce una consulta igual de lenta. Elegir (b) para un saldo produce cifras antiguas que parecen actuales. Elegir (c) sin tests produce una tabla resumen que se desincroniza tras el primer error de la aplicación.

---

## 5. Errores frecuentes y diagnóstico

Cada error sigue el mismo formato: síntoma, causa, comprobación y arreglo. Los mensajes son los que devuelve PostgreSQL 19.0 con la imagen por defecto; la redacción exacta puede variar entre versiones.

**E1. La consulta no devuelve nada y no da error.**

- **Síntoma.** Un informe de «clientes sin email» sale vacío.
- **Causa.** `WHERE email = NULL`. La comparación con `NULL` nunca es verdadera.
- **Comprobación.** Ejecuta la misma consulta con `WHERE email IS NULL`. Si devuelve filas, el problema era la comparación.
- **Arreglo.** Usa `IS NULL` o `IS NOT NULL`.

**E2. Error de `GROUP BY` al agregar.**

- **Síntoma.** Mensaje literal:

```text
ERROR:  column "c.nombre" must appear in the GROUP BY clause or be used in an aggregate function
```

- **Causa.** Se pide una columna que no está en `GROUP BY` ni dentro de una función de agregación. Con el grupo de ciudades, cada ciudad tiene varios nombres: la base no sabe cuál mostrar.
- **Comprobación.** Lee la lista del `SELECT` y compárala con la del `GROUP BY`. Toda columna que no es agregada tiene que estar en el `GROUP BY`.
- **Arreglo.** Añade la columna al `GROUP BY` o envuélvela en una función de agregación (`min`, `string_agg`) si lo que quieres es un único valor representativo.

**E3. No puedes borrar una fila por una clave foránea.**

- **Síntoma.** Mensaje literal:

```text
ERROR:  update or delete on table "cliente" violates RESTRICT setting of foreign key constraint "pedido_cliente_id_fkey" on table "pedido"
DETAIL:  Key (cliente_id)=(1) is referenced from table "pedido".
```

- **Causa.** `pedido.cliente_id` usa `ON DELETE RESTRICT` y el cliente tiene pedidos. Es el comportamiento correcto.
- **Comprobación.** Cuenta los hijos con `SELECT count(*) FROM pedido WHERE cliente_id = 1;`.
- **Arreglo.** No fuerces el borrado. Decide si la baja debe conservar el historial (sección 6) y aplica esa regla, en vez de cambiar la acción a `CASCADE` para que el error desaparezca.

**E4. Clave duplicada.**

- **Síntoma.** Mensaje literal:

```text
ERROR:  duplicate key value violates unique constraint "cliente_email_key"
DETAIL:  Key (email)=(ana@example.com) already exists.
```

- **Causa.** El `UNIQUE` sobre el email funciona: alguien intenta registrar un correo ya usado.
- **Comprobación.** `SELECT * FROM cliente WHERE email = 'ana@example.com';`
- **Arreglo.** En la aplicación, recuperar el cliente existente. Usar `INSERT ... ON CONFLICT (email) DO NOTHING` solo si el cliente duplicado es el mismo, no un homónimo.

Si además escribes un valor a mano en una columna `GENERATED ALWAYS AS IDENTITY`, verás `cannot insert a non-DEFAULT value into column "cliente_id"` con la pista `Use OVERRIDING SYSTEM VALUE to override.`. Tampoco es un bug: la base no quiere que escribas ids a mano.

**E5. Valor demasiado largo para la columna.**

- **Síntoma.** Mensaje literal: `ERROR:  value too long for type character varying(10)`.
- **Causa.** El dato tiene más caracteres que el límite de `varchar(n)`.
- **Comprobación.** `SELECT max(char_length(columna)) FROM tabla;` compara con el límite.
- **Arreglo.** Si el límite es una regla de negocio, valida en la aplicación antes de insertar. Si no lo es, amplía con `ALTER COLUMN ... TYPE varchar(mayor)` o cambia a `text`.

**E6. Una división devuelve un número sin decimales.**

- **Síntoma.** `SELECT 7 / 2;` devuelve `3`.
- **Causa.** La división entre dos enteros es entera.
- **Comprobación.** `SELECT 7 / 2.0;` devuelve `3.5000000000000000` (muchos ceros, porque es `numeric`).
- **Arreglo.** Usa al menos un operando decimal, o convierte con `::numeric`: `7::numeric / 2`.

**E7. Totales inflados por un `JOIN` a más de una tabla 1:N.**

- **Síntoma.** El total de ventas es mayor que la suma real de pedidos.
- **Causa.** Se suma el importe del pedido después de unirlo con sus líneas y con otra tabla 1:N, por ejemplo pagos: cada pedido aparece una vez por cada línea y cada pago. El importe se cuenta varias veces.
- **Comprobación.** Compara `count(*)` con `count(DISTINCT pedido_id)` sobre el mismo `JOIN`, como en el procedimiento 5, paso 3.
- **Arreglo.** Agrega en dos niveles: primero calcula el importe por pedido en una subconsulta o CTE (expresión de tabla común), y después suma sobre esos resultados. Así cada pedido aparece una vez.

**E8. Faltan filas en un informe con `LEFT JOIN`.**

- **Síntoma.** El informe de «todos los clientes» no muestra a Sofía López.
- **Causa.** Un filtro sobre la tabla derecha en `WHERE` convierte el `LEFT JOIN` en `INNER JOIN` (sección 2.9).
- **Comprobación.** Mira si la condición sobre la tabla de la derecha está en `WHERE`.
- **Arreglo.** Mueve la condición a `ON`, junto con la condición de unión.

**E9. Una subconsulta devuelve más de una fila donde se esperaba una.**

- **Síntoma.** Mensaje literal: `ERROR:  more than one row returned by a subquery used as an expression`.
- **Causa.** Una subconsulta usada como valor escalar (por ejemplo, en un `=` o en la lista de columnas) devuelve varias filas.
- **Comprobación.** Ejecuta la subconsulta sola y cuenta filas.
- **Arreglo.** Si necesitas una lista, usa `IN` o `EXISTS`. Si necesitas un solo valor, añade una agregación (`max`, `min`) o un `LIMIT 1` con `ORDER BY` que justifique cuál.

**E10. `REFRESH CONCURRENTLY` falla.**

- **Síntoma.** Mensaje real: `ERROR:  cannot refresh materialized view "public.mv_ventas_ciudad" concurrently`, con la pista `Create a unique index with no WHERE clause on one or more columns of the materialized view.`.
- **Causa.** La vista materializada no tiene un índice único sin condición `WHERE`. `CONCURRENTLY` necesita identificar cada fila para compararla con la nueva.
- **Comprobación.** `\d mv_ventas_ciudad` en `psql` muestra los índices.
- **Arreglo.** Crea un índice `UNIQUE` sobre una columna que identifique cada fila (sección 2.12) o usa `REFRESH MATERIALIZED VIEW` sin `CONCURRENTLY`, aceptando que bloquea las lecturas durante el refresco.

---

## 6. Perspectiva profesional

**Coste.** Un modelo bien hecho cuesta menos en todas las fases posteriores. Cambiar un tipo de columna en una tabla de millones de filas puede reescribirla entera y bloquearla mientras tanto. Por eso el modelo físico se revisa antes de llenar la tabla, no después. Las consultas caras suelen ser consecuencia de un modelo que obliga a unir muchas tablas, o de un modelo que no tiene la clave que la consulta necesita.

**Riesgo.** El riesgo principal de una base de datos no es que se caiga: es que se corrompa en silencio. Las reglas en la base (`NOT NULL`, `UNIQUE`, `CHECK`, FK) son la última línea de defensa cuando la aplicación falla, una importación sale mal o alguien ejecuta un `UPDATE` sin `WHERE`. Lo que no está en la base puede romperse sin aviso.

**Mantenimiento.** Cada restricción y cada vista materializada es algo que alguien tiene que entender dentro de cinco años. Documenta por qué existe una desnormalización, qué la mantiene y cuándo se refresca. Un esquema con nombres de restricciones claros (`fk_linea_pedido`) y comentarios en el DDL (`COMMENT ON`) se mantiene mucho mejor que uno con nombres generados.

**Seguridad.** En esta parte no se han tratado permisos ni roles: es el contenido de la parte 2. Pero el esquema también tiene implicaciones de seguridad. Un `varchar` sin límite es una puerta para escrituras enormes; un `CHECK` ausente es una regla que cualquier cliente puede romper; y una base con la contraseña de ejemplo de este documento en un servidor expuesto es un incidente. El procedimiento 1 usa esa contraseña solo en un equipo de prueba.

**Cumplimiento.** La tabla `cliente` contiene datos personales (nombre, ciudad, email). El Reglamento General de Protección de Datos (RGPD) obliga a recoger solo lo necesario, a conservarlo solo el tiempo preciso y a poder borrarlo cuando proceda. Eso choca con la regla de «no borrar un cliente con pedidos». La salida habitual es anonimizar en vez de borrar: se sustituyen nombre y email, y se conservan las facturas que la normativa fiscal obliga a guardar. Los plazos de conservación dependen de cada tipo de dato y de cada país y no los fija este documento: consulta con quien lleve el asunto legal `[comprobar]`.

---

## 7. Para profundizar

1. PostgreSQL Global Development Group, documentación de tipos de datos. Consultada el 28 de noviembre de 2026 (versión 19): https://www.postgresql.org/docs/19/datatype.html
2. PostgreSQL Global Development Group, `CREATE TABLE` (restricciones y acciones de clave foránea). Consultada el 28 de noviembre de 2026 (versión 19): https://www.postgresql.org/docs/19/sql-createtable.html
3. PostgreSQL Global Development Group, funciones de agregación. Consultada el 28 de noviembre de 2026 (versión 19): https://www.postgresql.org/docs/19/functions-aggregate.html
4. PostgreSQL Global Development Group, `CREATE MATERIALIZED VIEW` y `REFRESH MATERIALIZED VIEW`. Consultada el 28 de noviembre de 2026 (versión 19): https://www.postgresql.org/docs/19/sql-creatematerializedview.html
5. SQLite, «Foreign Key Support» (para la diferencia en las prácticas ligeras, que exigen `PRAGMA foreign_keys = ON`). Consultada el 28 de noviembre de 2026: https://www.sqlite.org/foreignkeys.html
6. C. J. Date, *An Introduction to Database Systems* (libro de referencia sobre normalización y teoría relacional). Edición y año `[comprobar]`; no hay enlace oficial fiable que citar desde aquí.

[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
