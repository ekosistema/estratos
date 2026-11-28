---
title: "Acceso a datos · Guía de laboratorio"
description: "Seis prácticas para crear un esquema en PostgreSQL, consultarlo, normalizarlo, probar transacciones con dos sesiones, leer un plan de ejecución y corregir una inyección SQL desde Node."
section: servidor
unit: datos
unit_n: 5
kind: laboratorio
order: 80
revision: 2026-11
estado: borrador
ejecutado: si
entorno: "PostgreSQL 19.0, Node 26.13, Express 5.3.0, pg 8.23.1 y Docker 29.9, noviembre de 2026"
tags:
  - sql
  - postgresql
  - node
  - laboratorio
---

# Acceso a datos · Guía de laboratorio

> **Cómo usar esta guía.** Cada práctica se hace en su propia base de datos o carpeta de trabajo, con los datos inventados que propone el enunciado. Las versiones son las de [Entorno de referencia](../../00_Indice/Entorno_de_referencia.md). La teoría está en el [resumen técnico, parte 1](Datos_Tecnico_Parte1.md) y en la [parte 2](Datos_Tecnico_Parte2.md).

> **Sobre las salidas.** Las seis prácticas se ejecutaron enteras el 28 de noviembre de 2026 con PostgreSQL 19.0 en la imagen `postgres:19`, Docker 29.9.3 (Docker Desktop sobre Windows), Node 26.13 en el equipo, Express 5.3.0 y `pg` 8.23.1. Las dos sesiones de la práctica 4 fueron dos `psql` reales con las pausas escritas en un guion. Las salidas son copias de esa ejecución, recortadas cuando se indica. Los tiempos y las estimaciones de las prácticas 5 cambian de un equipo a otro. Si tu resultado difiere en el texto exacto, manda el que describe la práctica.

> **Datos y contraseñas.** Las contraseñas son de laboratorio y solo sirven en tu equipo. Los correos usan el dominio `.test`, reservado para pruebas. Nunca uses datos personales reales.

Las seis prácticas, en orden: 1) contenedor de PostgreSQL y primer esquema; 2) consultas sobre un dominio real; 3) normalizar una tabla y migrar los datos; 4) transacciones y concurrencia con dos sesiones; 5) plan de ejecución e índice; 6) romper y arreglar una inyección SQL (lenguaje de consulta estructurado) desde Node.

## Práctica 1. Contenedor de PostgreSQL y primer esquema

### Objetivo

Levantar PostgreSQL 19 en un contenedor, crear el esquema de una academia de idiomas con sus claves y restricciones, y comprobar que la base rechaza los datos que no cumplen las reglas. Al terminar sabrás qué restricción impide cada error.

### Requisitos (software gratuito y versión)

- Docker Engine 29.9. Gratuito en Linux. En Windows y macOS, Docker Desktop tiene condiciones de licencia propias `[comprobar]`.
- Imagen oficial `postgres:19` (19.0 en esta ejecución), desde Docker Hub. Gratuita.
- VS Code, última estable. Gratuito.
- Una terminal: PowerShell en Windows, Terminal en macOS, la de tu escritorio en Linux.

### Pasos

1. Comprueba que Docker responde con `docker --version` y después `docker info`. Si `docker info` da un error de conexión con el demonio, Docker no está arrancado.
2. Crea una carpeta de trabajo fuera del escritorio, por ejemplo `datos-lab/practica-1`, y ábrela en VS Code.
3. Arranca PostgreSQL con esta orden, escrita en una sola línea. La base `academia` se crea al arrancar. La ruta del volumen (`/var/lib/postgresql`) es la que usa la imagen desde PostgreSQL 18.

```text
docker run --name pg-datos -e POSTGRES_PASSWORD=lab_local -e POSTGRES_DB=academia -p 5432:5432 -v pg-datos-vol:/var/lib/postgresql -d postgres:19
```

4. Espera unos segundos y comprueba que acepta conexiones con `docker exec pg-datos pg_isready -U postgres`.
5. Abre `psql`, el cliente de línea de órdenes, dentro del contenedor: `docker exec -it pg-datos psql -U postgres -d academia`. El indicador cambia a `academia=#`.
6. Escribe `SELECT version();` para ver la versión del servidor.
7. Crea `esquema.sql` en VS Code con el contenido siguiente. Cada regla tiene nombre, y lo vas a buscar después.

```sql
CREATE TABLE alumno (
  alumno_id  integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre     text NOT NULL,
  correo     text NOT NULL UNIQUE,
  fecha_alta date NOT NULL DEFAULT current_date
);

CREATE TABLE curso (
  curso_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titulo   text NOT NULL,
  nivel    text NOT NULL CHECK (nivel IN ('A1', 'A2', 'B1', 'B2', 'C1')),
  precio   numeric(8,2) NOT NULL CHECK (precio >= 0)
);

CREATE TABLE matricula (
  matricula_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  alumno_id    integer NOT NULL REFERENCES alumno (alumno_id) ON DELETE RESTRICT,
  curso_id     integer NOT NULL REFERENCES curso (curso_id) ON DELETE RESTRICT,
  fecha        date NOT NULL DEFAULT current_date,
  UNIQUE (alumno_id, curso_id)
);
```

8. Aplica el esquema desde tu equipo. En Linux y macOS: `docker exec -i pg-datos psql -U postgres -d academia < esquema.sql`. En PowerShell: `Get-Content esquema.sql | docker exec -i pg-datos psql -U postgres -d academia`.
9. Dentro de psql, lista las tablas con `\dt` y mira la definición de matrícula con `\d matricula`.
10. Prueba las reglas con estas tres órdenes, una tras otra:

```sql
INSERT INTO alumno (nombre, correo) VALUES ('Prueba', 'prueba@ejemplo.test');
INSERT INTO alumno (nombre, correo) VALUES ('Repetida', 'prueba@ejemplo.test');
INSERT INTO matricula (alumno_id, curso_id) VALUES (999, 999);
```

11. Borra la fila de prueba con `DELETE FROM alumno WHERE correo = 'prueba@ejemplo.test';`. La práctica 2 vacía las tablas antes de sembrar datos.
12. Sal con `\q`, para el contenedor con `docker stop pg-datos` y arráncalo otra vez con `docker start pg-datos`. Vuelve a entrar en psql y comprueba con `\dt` que las tablas siguen ahí.

### Resultado esperado

- `docker info` muestra los datos del servidor, sin error de conexión.
- `pg_isready` responde `/var/run/postgresql:5432 - accepting connections`.
- `SELECT version();` devuelve una fila que empieza por `PostgreSQL 19`.
- Al aplicar el esquema, psql imprime `CREATE TABLE` tres veces, una por tabla, y ningún error.
- `\dt` lista tres tablas en el esquema `public`: `alumno`, `curso` y `matricula`, todas de tipo `table`.
- En el paso 10, la primera orden se acepta. Las otras dos fallan. La segunda, con esta salida:

```text
ERROR:  duplicate key value violates unique constraint "alumno_correo_key"
DETAIL:  Key (correo)=(prueba@ejemplo.test) already exists.
```

La tercera falla con un error de clave foránea:

```text
ERROR:  insert or update on table "matricula" violates foreign key constraint "matricula_alumno_id_fkey"
DETAIL:  Key (alumno_id)=(999) is not present in table "alumno".
```

Y un `INSERT` en `curso` con nivel `'D1'` falla con `new row for relation "curso" violates check constraint "curso_nivel_check"`. Fíjate en que el `INSERT` fallido de `curso` ya consumió un número de la identidad: el siguiente `curso_id` no será 1. La práctica 2 reinicia los contadores por eso.

### Comprobación

- `\d curso` muestra las restricciones `CHECK` de `nivel` y de `precio`.
- Un `INSERT` en `curso` con `nivel` igual a `'D1'` falla por la restricción `CHECK`.
- `matricula` no admite dos filas con el mismo alumno y el mismo curso.
- Tras reiniciar el contenedor, las tablas siguen existiendo: el volumen conserva los datos.

### Si falla

- **Otro PostgreSQL de tu equipo usa el 5432 y Docker no avisa.** En Docker Desktop sobre Windows, `docker run -p 5432:5432` arrancó sin error aunque el puerto tenía otro servicio, y las herramientas del equipo habrían hablado con el servicio equivocado. Comprueba antes qué escucha en el 5432 y, si hay algo, usa `5433:5432`.
- **`psql` dice `the database system is in recovery mode` o `rejecting connections`.** Borraste el contenedor mientras PostgreSQL inicializaba el volumen, y el volumen quedó a medias. Diagnóstico: `docker logs pg-datos`. Arreglo: borra el contenedor y el volumen de prueba (`docker rm -f pg-datos` y `docker volume rm pg-datos-vol`) y arranca de nuevo sin interrumpir el primer arranque.
- **`port is already allocated` al arrancar.** Otro PostgreSQL de tu equipo usa el 5432. Diagnóstico: el mensaje nombra el puerto. Arreglo: cambia la parte izquierda de `-p` por `5433:5432` y anótalo en el informe. Las órdenes con `docker exec` no cambian; las herramientas externas sí.
- **El contenedor se detiene nada más arrancar.** Falta `POSTGRES_PASSWORD` o el volumen contiene datos de otra versión. Diagnóstico: `docker logs pg-datos` muestra el motivo `[comprobar mensaje exacto]`. Arreglo: si el volumen es de otra versión, borra el contenedor con `docker rm -f pg-datos` y el volumen con `docker volume rm pg-datos-vol`, y arranca de nuevo. Borrar el volumen borra los datos, que aquí son de prueba.
- **`permission denied` al usar `docker` en Linux.** Tu usuario no está en el grupo `docker`. Diagnóstico: el mensaje cita el socket del demonio. Arreglo: añade tu usuario al grupo según la documentación de tu distribución, o usa `sudo` y anótalo `[comprobar]`.

### Variantes

- Usa el `psql` de tu equipo en lugar del del contenedor: `psql -h localhost -p 5432 -U postgres -d academia`. Pedirá la contraseña `lab_local`.
- Haz el esquema en SQLite. Cambia `GENERATED ALWAYS AS IDENTITY` por `INTEGER PRIMARY KEY AUTOINCREMENT`, `numeric(8,2)` por `REAL`, y activa las claves foráneas con `PRAGMA foreign_keys = ON;`, que SQLite deja desactivadas por defecto. SQLite no fuerza la precisión decimal y no tiene el mismo catálogo de tipos. Anótalo en el informe.

## Práctica 2. Consultas sobre un dominio real

### Objetivo

Sembrar la base de la academia con datos inventados y escribir consultas con filtro, orden, uniones, agregación, subconsultas y `NULL`. Al terminar sabrás predecir el número de filas antes de ejecutar cada consulta, y sabrás cuál de los errores frecuentes produce cada síntoma.

### Requisitos (software gratuito y versión)

- El contenedor `pg-datos` de la práctica 1, en marcha, con PostgreSQL 19.
- VS Code, última estable. Gratuito.
- Opcional: SQLite 3.54, si haces la variante. Gratuito.

### Pasos

1. Abre psql con `docker exec -it pg-datos psql -U postgres -d academia`.
2. Vacía las tablas de la práctica 1 y reinicia los contadores. Son datos de prueba:

```sql
TRUNCATE matricula, alumno, curso RESTART IDENTITY;
```

3. Siembra los datos. Son cuatro cursos, cuatro alumnos y cinco matrículas. Pablo no tiene ninguna.

```sql
INSERT INTO curso (titulo, nivel, precio) VALUES
  ('Inglés general', 'B1', 240.00),
  ('Inglés de viaje', 'A2', 180.00),
  ('Francés inicial', 'A1', 150.00),
  ('Alemán conversación', 'B2', 210.00);

INSERT INTO alumno (nombre, correo) VALUES
  ('Ana Ruiz', 'ana@ejemplo.test'),
  ('Luis Molina', 'luis@ejemplo.test'),
  ('Marta Sosa', 'marta@ejemplo.test'),
  ('Pablo Vidal', 'pablo@ejemplo.test');

INSERT INTO matricula (alumno_id, curso_id, fecha) VALUES
  (1, 1, '2026-09-14'), (1, 2, '2026-10-02'), (2, 1, '2026-09-15'),
  (3, 3, '2026-10-20'), (3, 1, '2026-10-21');
```

4. Escribe cada consulta de la lista siguiente, ejecútala y compara el resultado con lo que habías predicho. Anota la predicción antes de pulsar Enter.

   a) Cursos caros, ordenados de más a menos caro:

```sql
SELECT titulo, precio
FROM curso
WHERE precio > 160
ORDER BY precio DESC;
```

   b) Matrículas con nombres, con una unión interna:

```sql
SELECT a.nombre, c.titulo
FROM matricula m
JOIN alumno a ON a.alumno_id = m.alumno_id
JOIN curso c ON c.curso_id = m.curso_id
ORDER BY a.nombre, c.titulo;
```

   c) Alumnos sin matrícula, con una unión externa izquierda y un filtro por `NULL`:

```sql
SELECT a.nombre
FROM alumno a
LEFT JOIN matricula m ON m.alumno_id = a.alumno_id
WHERE m.matricula_id IS NULL;
```

   d) Cursos con al menos dos matrículas, con agregación:

```sql
SELECT c.titulo, count(*) AS matriculas, sum(c.precio) AS ingresos
FROM matricula m
JOIN curso c ON c.curso_id = m.curso_id
GROUP BY c.titulo
HAVING count(*) >= 2
ORDER BY ingresos DESC;
```

   e) La lógica de tres valores, con `NULL`:

```sql
SELECT NULL = NULL AS igual, NULL IS NULL AS es_nulo;
```

   f) Cursos que tienen al menos una matrícula, con una subconsulta `EXISTS`:

```sql
SELECT c.titulo
FROM curso c
WHERE EXISTS (SELECT 1 FROM matricula m WHERE m.curso_id = c.curso_id)
ORDER BY c.titulo;
```

### Resultado esperado

Cada resultado se obtuvo en la ejecución. El espaciado de psql puede variar.

Consulta a): tres filas.

```text
       titulo        | precio 
---------------------+--------
 Inglés general      | 240.00
 Alemán conversación | 210.00
 Inglés de viaje     | 180.00
(3 rows)
```

Consulta b): cinco filas, en este orden: Ana Ruiz con Inglés de viaje, Ana Ruiz con Inglés general, Luis Molina con Inglés general, Marta Sosa con Francés inicial, Marta Sosa con Inglés general. El orden alfabético depende de la configuración de collation de tu base: la imagen oficial usa `en_US.utf8`.

Consulta c): una fila, `Pablo Vidal`.

Consulta d): una fila, `Inglés general | 3 | 720.00`. Son tres matrículas de 240 euros cada una.

Consulta e): una fila. La columna `igual` aparece vacía, porque su valor es `NULL`, y `es_nulo` vale `t`.

Consulta f): tres filas: Francés inicial, Inglés de viaje e Inglés general. Alemán conversación no aparece porque no tiene matrículas.

### Comprobación

- La consulta b) devuelve cinco filas. Si devuelve veinte, falta la condición `ON`.
- La consulta c) devuelve solo a Pablo.
- En la consulta e), `NULL = NULL` no es verdadero ni falso: es `NULL`, y por eso `WHERE` no lo acepta.
- Sabes explicar por qué la consulta d) necesita `GROUP BY` y la c) necesita `LEFT JOIN`.

### Si falla

- **`ERROR:  relation "curso" does not exist`.** Estás en otra base o no has sembrado la práctica 1. Diagnóstico: `\c` muestra la base conectada. Arreglo: conéctate a `academia` con `\c academia` y repite el paso 3 de la práctica 1 si hace falta.
- **`column "c.precio" must appear in the GROUP BY clause or be used in an aggregate function`.** Has añadido `c.precio` al `SELECT` de la consulta d) sin agruparla. Arreglo: agrúpala con `GROUP BY c.titulo, c.precio`, o quítala del `SELECT`. Es la razón por la que una columna de agrupación tiene que estar en el `GROUP BY`.
- **La consulta b) devuelve veinte filas.** Falta la condición `ON` de una de las uniones, o has puesto las tablas separadas por comas. Diagnóstico: `SELECT count(*)` de la unión debe dar cinco. Arreglo: escribe la condición de unión en cada `JOIN`.

### Variantes

- Repite el ejercicio en SQLite. Cambia `TRUNCATE ... RESTART IDENTITY` por `DELETE FROM` de cada tabla, `SELECT NULL = NULL` funciona igual, y las fechas se guardan como texto. Para reiniciar los contadores usa `DELETE FROM sqlite_sequence;`. Cambia `current_date` por `date('now')`. Anota en el informe que `numeric(8,2)` no redondea a dos decimales en SQLite.
- Añade una consulta con `RIGHT JOIN` y otra con `FULL JOIN` sobre las mismas tablas. PostgreSQL las admite. SQLite las admite desde una versión concreta `[comprobar]`.

## Práctica 3. Normalizar una tabla y migrar los datos

### Objetivo

Partir de una tabla plana con datos repetidos, identificar qué dependencias violan la 2FN y la 3FN, crear el esquema normalizado y migrar los datos sin perder filas. Al terminar sabrás escribir la migración como una transacción que puedes deshacer.

### Requisitos (software gratuito y versión)

- El contenedor `pg-datos`, con PostgreSQL 19.
- VS Code, última estable. Gratuito.
- Papel o un bloc de texto para escribir las dependencias funcionales antes de tocar la base.

### Pasos

1. Crea una base nueva, para no mezclar tablas con la práctica 2, y cámbiate a ella:

```sql
CREATE DATABASE academia_3;
\c academia_3
```

2. Crea la tabla plana y cárgala con seis filas. Cada fila repite el nombre del alumno, el correo, el profesor y el teléfono del profesor.

```sql
CREATE TABLE matricula_plana (
  alumno_correo  text NOT NULL,
  alumno_nombre  text NOT NULL,
  curso_titulo   text NOT NULL,
  curso_profesor text NOT NULL,
  profesor_tel   text NOT NULL,
  fecha          date NOT NULL,
  PRIMARY KEY (alumno_correo, curso_titulo)
);

INSERT INTO matricula_plana VALUES
  ('ana@ejemplo.test',   'Ana Ruiz',    'Inglés general',  'Lucía Ortega', '600000001', '2026-09-14'),
  ('ana@ejemplo.test',   'Ana Ruiz',    'Inglés de viaje', 'Jorge Peña',   '600000002', '2026-10-02'),
  ('luis@ejemplo.test',  'Luis Molina', 'Inglés general',  'Lucía Ortega', '600000001', '2026-09-15'),
  ('marta@ejemplo.test', 'Marta Sosa',  'Francés inicial', 'Irene Blanco', '600000003', '2026-10-20'),
  ('marta@ejemplo.test', 'Marta Sosa',  'Inglés general',  'Lucía Ortega', '600000001', '2026-10-21'),
  ('pablo@ejemplo.test', 'Pablo Vidal', 'Francés inicial', 'Irene Blanco', '600000003', '2026-11-03');
```

3. Escribe, en papel, las dependencias que ves. La clave es `(alumno_correo, curso_titulo)`. Responde dos preguntas: qué columnas dependen solo de una parte de la clave, y qué columna depende de otra que no es clave. Hazlo antes de seguir.
4. Crea el esquema normalizado. Cada dependencia tiene su tabla, y las claves sustitutas sustituyen a los textos:

```sql
CREATE TABLE profesor (
  profesor_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre      text NOT NULL UNIQUE,
  telefono    text NOT NULL
);

CREATE TABLE curso (
  curso_id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titulo      text NOT NULL UNIQUE,
  profesor_id integer NOT NULL REFERENCES profesor (profesor_id)
);

CREATE TABLE alumno (
  alumno_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  correo    text NOT NULL UNIQUE,
  nombre    text NOT NULL
);

CREATE TABLE matricula (
  alumno_id integer NOT NULL REFERENCES alumno (alumno_id),
  curso_id  integer NOT NULL REFERENCES curso (curso_id),
  fecha     date NOT NULL,
  PRIMARY KEY (alumno_id, curso_id)
);
```

5. Migra dentro de una transacción. Si algo falla, nada queda a medias.

```sql
BEGIN;

INSERT INTO profesor (nombre, telefono)
SELECT DISTINCT curso_profesor, profesor_tel FROM matricula_plana;

INSERT INTO curso (titulo, profesor_id)
SELECT DISTINCT p.curso_titulo, pr.profesor_id
FROM matricula_plana p
JOIN profesor pr ON pr.nombre = p.curso_profesor;

INSERT INTO alumno (correo, nombre)
SELECT DISTINCT alumno_correo, alumno_nombre FROM matricula_plana;

INSERT INTO matricula (alumno_id, curso_id, fecha)
SELECT a.alumno_id, c.curso_id, p.fecha
FROM matricula_plana p
JOIN alumno a ON a.correo = p.alumno_correo
JOIN curso c ON c.titulo = p.curso_titulo;

COMMIT;
```

6. Compara recuentos. La tabla plana tiene seis filas, y la matrícula nueva también debe tener seis. Ejecuta:

```sql
SELECT (SELECT count(*) FROM matricula_plana) AS plana,
       (SELECT count(*) FROM matricula) AS matriculas,
       (SELECT count(*) FROM alumno) AS alumnos,
       (SELECT count(*) FROM curso) AS cursos,
       (SELECT count(*) FROM profesor) AS profesores;
```

7. Rompe la migración a propósito. Abre una transacción, quita `DISTINCT` del primer `INSERT` y ejecútala. Verás el error de la sección de resultados. Después escribe `ROLLBACK;` y corrige el `INSERT`.

### Resultado esperado

Tras el paso 6, la consulta devuelve una fila: `plana = 6`, `matriculas = 6`, `alumnos = 4`, `cursos = 3` y `profesores = 3`.

Si quitas `DISTINCT` en el primer `INSERT` (paso 7), la segunda fila de Lucía Ortega provoca un error de clave única. El mensaje tiene esta forma, y la base deja la transacción abortada:

```text
ERROR:  duplicate key value violates unique constraint "profesor_nombre_key"
DETAIL:  Key (nombre)=(Lucía Ortega) already exists.
ERROR:  current transaction is aborted, commands ignored until end of transaction block
```

Esa es la salida literal de PostgreSQL 19.0.

### Comprobación

- Los recuentos del paso 6 coinciden: seis filas en la tabla plana y seis en matrícula.
- Ningún profesor aparece dos veces, y ningún alumno aparece dos veces.
- Tu lista de dependencias en papel dice qué columnas dependen de qué, y lo ves en las tablas nuevas.
- Sabes explicar qué forma normal viola cada columna: `alumno_nombre` y `curso_profesor` dependen de una parte de la clave (2FN); `profesor_tel` depende de `curso_profesor`, que no es clave (3FN).

### Si falla

- **Los recuentos no coinciden: hay más matrículas que filas en la tabla plana.** Diagnóstico: un `JOIN` duplica filas, porque la tabla de destino tiene dos filas para el mismo nombre. Arreglo: revisa que `profesor.nombre` y `alumno.correo` sean `UNIQUE` y que las migraciones usen `DISTINCT`.
- **`ERROR:  current transaction is aborted`.** Un error anterior dentro del `BEGIN` dejó la transacción en estado de error. Diagnóstico: el mensaje aparece en todas las órdenes siguientes. Arreglo: escribe `ROLLBACK;` y vuelve a empezar desde `BEGIN;`.
- **`violates foreign key constraint`.** Un `INSERT` de `matricula` apunta a un alumno o curso que aún no existe, porque el orden de las tablas no es el del paso 5. Arreglo: respeta el orden profesor, curso, alumno, matrícula.

### Variantes

- Cuando los recuentos coincidan, elimina la tabla plana con `DROP TABLE matricula_plana;`. Hazlo solo después de comprobar los recuentos, porque no hay vuelta atrás fuera de una copia de seguridad.
- Añade una restricción para que un profesor no pueda dar dos cursos con el mismo título. Pregúntate si esa regla está en la base o en la aplicación, y escribe una frase con tu decisión.

## Práctica 4. Transacciones y concurrencia con dos sesiones

### Objetivo

Ver con dos sesiones reales cómo una lectura seguida de una escritura deja pasar una doble inscripción, cómo una escritura atómica la evita, y qué hace PostgreSQL con los bloqueos y con los niveles de aislamiento. Al terminar sabrás explicar por qué un `UPDATE` puede quedarse esperando.

### Requisitos (software gratuito y versión)

- El contenedor `pg-datos`, con PostgreSQL 19.
- Dos ventanas de terminal, cada una con su `psql`. Gratuito.
- VS Code, última estable. Gratuito.

### Pasos

1. Crea la base de la práctica y la tabla de plazas:

```sql
CREATE DATABASE academia_4;
\c academia_4

CREATE TABLE plaza (
  curso_id      integer PRIMARY KEY,
  titulo        text NOT NULL,
  plazas_libres integer NOT NULL CHECK (plazas_libres >= 0)
);

CREATE TABLE inscripcion (
  inscripcion_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  curso_id       integer NOT NULL REFERENCES plaza (curso_id),
  alumno         text NOT NULL
);

INSERT INTO plaza VALUES (1, 'Taller de escritura', 1);
```

2. Abre dos ventanas. En cada una, entra en psql con `docker exec -it pg-datos psql -U postgres -d academia_4`. Llama a una ventana **Sesión A** y a la otra **Sesión B**. A partir de aquí, cada paso dice en qué sesión se escribe.
3. **Sesión A.** Comienza una transacción y lee la plaza:

```sql
BEGIN;
SELECT plazas_libres FROM plaza WHERE curso_id = 1;
```

4. **Sesión B.** Haz lo mismo. Lee la plaza sin escribir nada:

```sql
BEGIN;
SELECT plazas_libres FROM plaza WHERE curso_id = 1;
```

5. **Sesión A.** Como ha leído una plaza libre, descuenta una y matricula a Ana, sin hacer `COMMIT` todavía:

```sql
UPDATE plaza SET plazas_libres = 0 WHERE curso_id = 1;
INSERT INTO inscripcion (curso_id, alumno) VALUES (1, 'Ana');
```

6. **Sesión B.** Hace lo mismo con Luis. Su `UPDATE` se queda esperando, porque la fila está bloqueada por A. No pulses nada más en B hasta el paso 7.
7. **Sesión A.** Confirma con `COMMIT;`. La sesión B se desbloquea y termina su `UPDATE`. Después escribe `COMMIT;` en B.
8. Comprueba el daño. En cualquiera de las dos sesiones:

```sql
SELECT p.plazas_libres, i.alumno
FROM plaza p
JOIN inscripcion i ON i.curso_id = p.curso_id;
```

9. Repite todo el experimento con la escritura atómica. Antes, vacía la inscripción y restaura la plaza con `DELETE FROM inscripcion; UPDATE plaza SET plazas_libres = 1;`. En las dos sesiones, la inscripción es una sola orden, que solo descuenta si queda sitio:

```sql
UPDATE plaza SET plazas_libres = plazas_libres - 1
WHERE curso_id = 1 AND plazas_libres > 0
RETURNING plazas_libres;
```

Si el `UPDATE` devuelve cero filas, no hay plaza, y la aplicación no debe insertar. Hazlo en A, confirma, y repite en B. B devuelve cero filas, porque cuando se desbloquea vuelve a evaluar la condición sobre la fila ya cambiada.

10. Comprueba los dos experimentos de aislamiento. En A, empieza una transacción, cambia algo sin confirmar y lee desde B. B no ve el cambio. Después confirma en A. Antes de esto, `SHOW transaction_isolation;` te dirá el nivel de la sesión.
11. Rompe la restricción. En cualquier sesión, fuera de transacción, intenta `UPDATE plaza SET plazas_libres = -1 WHERE curso_id = 1;`.

### Resultado esperado

- En el paso 5, la Sesión A responde sin error. En el paso 6, la Sesión B no devuelve el control: se queda esperando. Eso es el bloqueo, y es lo esperado. En la ejecución, con `clock_timestamp()` antes y después del `UPDATE`, B esperó unos tres segundos: justo hasta el `COMMIT` de A.
- En el paso 7, al confirmar A, B termina con `UPDATE 1`.
- En el paso 8, la consulta devuelve dos filas: `0 | Ana` y `0 | Luis`. Hay dos alumnos en una plaza. La lectura y la escritura no eran atómicas.
- En el paso 9, con la orden atómica, la primera sesión devuelve `plazas_libres = 0` y la segunda devuelve `(0 rows)`.
- En el paso 10, la sesión B no ve el cambio no confirmado: PostgreSQL trata `READ UNCOMMITTED` como `READ COMMITTED`, así que no hay lecturas sucias. `SHOW transaction_isolation;` devuelve `read committed`. Con `BEGIN TRANSACTION ISOLATION LEVEL READ UNCOMMITTED`, `SHOW` dice `read uncommitted`, pero la lectura sigue sin ver el cambio ajeno.
- En el paso 11, el error es este:

```text
ERROR:  new row for relation "plaza" violates check constraint "plaza_plazas_libres_check"
DETAIL:  Failing row contains (1, Taller de escritura, -1).
```

### Comprobación

- Has visto con tus ojos que el `UPDATE` de B se queda esperando hasta el `COMMIT` de A.
- Sabes explicar por qué el resultado del paso 8 es una doble inscripción: dos transacciones leyeron el mismo valor antes de que cualquiera escribiera.
- La orden atómica del paso 9 se apoya en la base, no en la aplicación: la condición `plazas_libres > 0` se evalúa dentro del bloqueo.
- Sabes decir qué restricción impide un valor negativo y cómo se llama.

### Si falla

- **La Sesión B no responde y nunca se desbloquea.** Diagnóstico: la Sesión A se quedó sin `COMMIT` o `ROLLBACK`. Desde una tercera ventana, `SELECT pid, state, query FROM pg_stat_activity WHERE datname = 'academia_4';` muestra `idle in transaction` en A. Arreglo: escribe `COMMIT;` o `ROLLBACK;` en A.
- **`ERROR:  current transaction is aborted, commands ignored until end of transaction block`.** Una orden anterior falló dentro de la transacción. Arreglo: escribe `ROLLBACK;` y empieza de nuevo desde el paso 3.
- **En el paso 8 solo aparece un alumno.** La Sesión B no llegó a ejecutar su `UPDATE` o su `INSERT` antes de confirmar A. Diagnóstico: mira qué se ejecutó en cada ventana. Arreglo: repite el experimento respetando el orden de los pasos.

### Variantes

- Repite el experimento con `SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;` en la primera orden de cada transacción, y compara la lectura del paso 4 con una nueva lectura después de que A confirme.
- Sustituye la orden atómica por `SELECT ... FOR UPDATE` dentro de una transacción. Explica en el informe por qué bloquea la fila antes de leerla, y cuál de las dos soluciones prefieres y por qué.

## Práctica 5. Plan de ejecución y un índice

### Objetivo

Leer un plan de ejecución con `EXPLAIN ANALYZE`, medir la diferencia entre filas estimadas y reales, crear un índice y comprobar cuándo lo usa el planificador y cuándo no. Al terminar sabrás que un índice no siempre acelera una consulta.

### Requisitos (software gratuito y versión)

- El contenedor `pg-datos`, con PostgreSQL 19.
- Espacio en disco para unos cientos de miles de filas. Gratuito.
- VS Code, última estable. Gratuito.

### Pasos

1. Crea la base y una tabla de accesos con trescientas mil filas. Los datos son inventados y aleatorios, así que los tiempos y las estimaciones varían de un equipo a otro:

```sql
CREATE DATABASE academia_5;
\c academia_5

CREATE TABLE acceso (
  acceso_id  bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  alumno_id  integer NOT NULL,
  instante   timestamptz NOT NULL,
  seccion    text NOT NULL
);

INSERT INTO acceso (alumno_id, instante, seccion)
SELECT floor(random() * 10000)::int + 1,
       timestamptz '2026-01-01' + (random() * 300 * interval '1 day'),
       (ARRAY['temario', 'tareas', 'foro', 'notas'])[floor(random() * 4)::int + 1]
FROM generate_series(1, 300000);

ANALYZE acceso;
```

2. Mide la consulta sin índice. Busca los accesos de un alumno:

```sql
EXPLAIN ANALYZE SELECT count(*) FROM acceso WHERE alumno_id = 4321;
```

3. Lee la salida (ver la sección de resultados) y anota las tres cifras que importan: la estimación de filas, las filas reales y el tiempo.
4. Crea el índice y repite la consulta del paso 2:

```sql
CREATE INDEX acceso_alumno_idx ON acceso (alumno_id);
ANALYZE acceso;
EXPLAIN ANALYZE SELECT count(*) FROM acceso WHERE alumno_id = 4321;
```

5. Compara los dos planes. Anota el nodo que cambia y si el tiempo baja.
6. Prueba una consulta que no se beneficia del índice. La sección `foro` es una cuarta parte de la tabla:

```sql
EXPLAIN ANALYZE SELECT count(*) FROM acceso WHERE seccion = 'foro';
```

7. Rompe las estadísticas. Inserta doscientas mil filas de un solo alumno, sin ejecutar `ANALYZE`, y pide el plan de ese alumno justo después:

```sql
INSERT INTO acceso (alumno_id, instante, seccion)
SELECT 7, timestamptz '2026-06-01', 'notas'
FROM generate_series(1, 200000);

EXPLAIN ANALYZE SELECT count(*) FROM acceso WHERE alumno_id = 7;
```

8. Arregla el plan. Ejecuta `ANALYZE acceso;` y repite el `EXPLAIN ANALYZE` del paso 7.

### Resultado esperado

Los números exactos dependen de tu equipo. Lo que debe cumplirse es la forma del plan. En PostgreSQL 19, `EXPLAIN ANALYZE` incluye `Buffers` por defecto, las filas salen con decimales (`rows=1.00`) y los nodos de índice añaden `Index Searches`.

Paso 2, sin índice: un `Parallel Seq Scan` dentro de un `Gather` sobre `acceso`, con `Filter: (alumno_id = 4321)` y un número alto de `Rows Removed by Filter` (en la ejecución, 149 984 por cada uno de los dos procesos, es decir, casi todas las filas). La estimación fue de 18 filas por proceso y las reales, 15,5 por proceso: unas 31 en total, el reparto medio de trescientas mil filas entre diez mil alumnos. La diferencia entre estimado y real es pequeña, y por eso el planificador confía en su plan. Tiempo: 12,8 ms.

Paso 4, con índice: aparece un `Index Only Scan` sobre `acceso_alumno_idx`, con `Index Cond: (alumno_id = 4321)` y `Heap Fetches: 0`. Es un `Index Only Scan` y no un `Bitmap` porque la consulta solo cuenta filas y el índice ya contiene `alumno_id`. Estimó 30 filas y devolvió 31. Tiempo: 0,11 ms, unas cien veces menos. Si pides columnas que no están en el índice, verás un `Bitmap Index Scan` seguido de un `Bitmap Heap Scan`, o un `Index Scan`.

Paso 6: sigue saliendo un `Parallel Seq Scan`. Con el índice disponible, el planificador calcula que leer la cuarta parte de las filas por el índice sería más caro que leerlas todas en orden. Tiempo: 12,1 ms.

Paso 7: la estimación para el alumno 7 fue de 50 filas, y las reales, 200 021. Esa diferencia enorme es la señal de estadísticas viejas. El plan elegido sigue siendo un `Index Only Scan`, y aquí funciona bien. Si tu estimado ya coincide con el real, `autovacuum` analizó la tabla antes de tu consulta: anótalo en el informe y sigue con el paso 8.

Paso 8: tras `ANALYZE`, la estimación pasa a 200 600 filas, cerca de las reales, y el coste total del plan pasa de 89 a 4720. El plan no cambia de forma, porque el índice sigue siendo buena opción, pero el planificador ya sabe cuánto cuesta. Lo que cambia con la estimación es la decisión cuando hay alternativas; aquí lo que cambia es el número.

### Comprobación

- Sabes leer cada línea del plan: tipo de nodo, coste estimado, filas estimadas, filas reales, `loops` y tiempo.
- Sabes explicar por qué el paso 6 no usa el índice: la selectividad es baja, y leer muchas filas por índice sale más caro que leerlas en orden.
- Sabes explicar que el coste es una unidad interna del planificador, no milisegundos, y que lo que importa es comparar planes.
- En el paso 7 sabes decir qué número se desvió y por qué eso cambia el plan.

### Si falla

- **`EXPLAIN ANALYZE` tarda mucho.** La consulta del paso 2 cuenta trescientas mil filas, pero en un equipo pequeño puede tardar unos segundos. Si tarda minutos, comprueba que no has ejecutado el `INSERT` del paso 7 dos veces. Arreglo: vuelve a crear la base `academia_5` y repite desde el paso 1.
- **El plan del paso 4 sigue siendo `Seq Scan`.** Diagnóstico: el `ANALYZE` del paso 4 no se ejecutó, o el índice tiene otro nombre. Se ve con `\d acceso`. Arreglo: vuelve a ejecutar `ANALYZE acceso;` y repite la consulta.
- **Las filas estimadas son cero o muy pocas, y el plan sigue lento.** Diagnóstico: la tabla está vacía o el `INSERT` del paso 1 falló. Arreglo: `SELECT count(*) FROM acceso;` debe dar trescientas mil filas.

### Variantes

- Añade `BUFFERS` a la orden: `EXPLAIN (ANALYZE, BUFFERS) ...`. Compara las lecturas de páginas en los dos planes.
- En SQLite, la orden equivalente es `EXPLAIN QUERY PLAN`. Muestra líneas del tipo `SCAN acceso` o `SEARCH acceso USING INDEX`. No muestra filas estimadas ni tiempos, así que la comparación del paso 7 no se puede hacer igual. Anótalo en el informe.

## Práctica 6. Romper y arreglar: inyección SQL desde Node

### Objetivo

Escribir una ruta de Express que construye una consulta pegando texto del usuario, explotarla con una entrada que cambia el sentido de la consulta, y corregirla con una consulta parametrizada y una validación de la entrada. Al terminar sabrás por qué la consulta parametrizada separa el código del dato, y qué no protege.

### Requisitos (software gratuito y versión)

- Node 26 LTS (soporte a largo plazo), con npm 11 incluido. Gratuito, desde [nodejs.org](https://nodejs.org).
- Express 5.3, instalado con `npm install express@5`. Gratuito.
- El paquete `pg` (node-postgres), 8.23.1 en esta ejecución. Gratuito.
- El contenedor `pg-datos` en marcha, con la base `academia` y las filas de la práctica 2 (`alumno` con cuatro filas).
- `curl`, incluido en Windows 10 y posteriores, macOS y Linux.
- VS Code, última estable. Gratuito.

### Pasos

1. Crea la carpeta `practica-6`, entra en ella y escribe `npm init -y`. Abre `package.json` y añade la línea `"type": "module",` debajo de `"main"`, para usar `import`.
2. Instala las dependencias: `npm install express@5 pg`.
3. Crea `servidor.js` con la versión defectuosa. Es la que vas a romper.

```js
import express from 'express';
import pg from 'pg';

const pool = new pg.Pool({
  connectionString: 'postgresql://postgres:lab_local@localhost:5432/academia',
});

const app = express();

// Versión defectuosa a propósito: la entrada del usuario entra en el texto de la consulta.
app.get('/alumnos', async (req, res) => {
  const nombre = req.query.nombre ?? '';
  const sql = `SELECT alumno_id, nombre, correo FROM alumno WHERE nombre = '${nombre}'`;
  const { rows } = await pool.query(sql);
  res.json(rows);
});

app.listen(3000, () => console.log('Escuchando en http://localhost:3000'));
```

4. Arranca el servidor con `node servidor.js`.
5. En otra terminal, pide un alumno que existe. `-i` muestra las cabeceras de respuesta:

```text
curl -i "http://localhost:3000/alumnos?nombre=Ana%20Ruiz"
```

6. Ahora la entrada maliciosa. Pide con este valor, que termina la cadena y añade una condición que siempre es verdadera:

```text
curl -i "http://localhost:3000/alumnos?nombre=x%27%20OR%20%271%27%3D%271"
```

Solo se usa la base de esta práctica, en tu equipo. No se prueba nunca contra un sistema que no es tuyo.

7. Pide un alumno cuyo nombre contenga una comilla simple, `O'Brien`, sin escapar, para ver qué ocurre con el error de la base:

```text
curl -i "http://localhost:3000/alumnos?nombre=O%27Brien"
```

8. Para el servidor con `Ctrl+C` y arréglalo. Sustituye la consulta por una consulta parametrizada, en la que el valor viaja aparte del texto. Añade también una validación del tipo y de la longitud, y un manejador de errores que no devuelve el texto de la base:

```js
import express from 'express';
import pg from 'pg';

const pool = new pg.Pool({
  connectionString: 'postgresql://postgres:lab_local@localhost:5432/academia',
});

const app = express();

app.get('/alumnos', async (req, res) => {
  const nombre = req.query.nombre ?? '';
  if (typeof nombre !== 'string' || nombre.length > 100) {
    return res.status(400).json({ error: 'Parámetro nombre no válido' });
  }
  const { rows } = await pool.query(
    'SELECT alumno_id, nombre, correo FROM alumno WHERE nombre = $1',
    [nombre],
  );
  res.json(rows);
});

// Express 5 pasa al manejador de errores las promesas rechazadas.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno' });
});

app.listen(3000, () => console.log('Escuchando en http://localhost:3000'));
```

9. Arranca de nuevo con `node servidor.js` y repite los tres `curl` de los pasos 5, 6 y 7.

### Resultado esperado

Versión defectuosa.

Paso 5: `HTTP/1.1 200 OK` y un cuerpo JSON (notación de objetos de JavaScript) con una fila: `[{"alumno_id":1,"nombre":"Ana Ruiz","correo":"ana@ejemplo.test"}]`. `[orientativo]` en el identificador.

Paso 6: `HTTP/1.1 200 OK` y el cuerpo contiene las cuatro filas de `alumno`. La consulta que ejecutó el servidor es esta:

```text
SELECT alumno_id, nombre, correo FROM alumno WHERE nombre = 'x' OR '1'='1'
```

La condición `'1'='1'` es siempre verdadera, así que la base devuelve todas las filas. Eso es la fuga.

Paso 7: `HTTP/1.1 500 Internal Server Error`. En la consola de Node aparece el error de PostgreSQL:

```text
error: syntax error at or near "Brien"
```

Y el cuerpo de la respuesta es la página de error por defecto de Express, que en desarrollo (sin `NODE_ENV=production`) incluye ese mismo mensaje y la pila con las rutas de tus ficheros. El error de la base llega al exterior: eso también es una fuga.

Versión corregida.

Paso 9, la petición normal: `HTTP/1.1 200 OK` y la misma fila del paso 5.

Paso 9, la entrada maliciosa: `HTTP/1.1 200 OK` con un cuerpo `[]`. El valor entero se trata como un nombre, y ningún alumno se llama así.

Paso 9, `O'Brien`: `HTTP/1.1 200 OK` con un cuerpo `[]`. La comilla ya no rompe nada, porque no forma parte del texto de la consulta. Si repites el parámetro (`?nombre=a&nombre=b`), Express lo entrega como una lista, y la validación del tipo responde `400 Bad Request` con `{"error":"Parámetro nombre no válido"}`.

### Comprobación

- La versión corregida devuelve la misma fila para el nombre normal que la versión defectuosa.
- Con la entrada maliciosa, la versión corregida no devuelve filas, y la defectuosa devuelve las cuatro.
- Con `O'Brien`, ninguna respuesta muestra texto de error de la base.
- Sabes explicar por qué `$1` no basta para proteger un nombre de tabla o de columna, ni un `ORDER BY` que viene del usuario. Esos casos se tratan en las variantes.

### Si falla

- **El servidor corregido arranca pero responde como el defectuoso.** Sigue en marcha el servidor del paso 4, que ocupa el puerto 3000: el segundo `node servidor.js` falla con `EADDRINUSE` y no te das cuenta. Diagnóstico: mira la salida del segundo arranque. Arreglo: para el primero con `Ctrl+C` antes de arrancar el segundo.
- **`curl` devuelve `Failed to connect` o `ECONNREFUSED 127.0.0.1:5432` en la consola de Node.** El contenedor está parado. Diagnóstico: `docker ps` no lista `pg-datos`. Arreglo: `docker start pg-datos` y vuelve a arrancar `node servidor.js`.
- **`password authentication failed for user "postgres"`.** La contraseña del `connectionString` no coincide con la del contenedor. Arreglo: usa `lab_local` o cambia la contraseña del contenedor, y no mezcles las dos.
- **`SyntaxError: Cannot use import statement outside a module`.** Falta `"type": "module"` en `package.json`. Diagnóstico: la línea del error apunta al primer `import`. Arreglo: añade el campo y vuelve a arrancar.

### Variantes

- Usa `ORDER BY` con un parámetro de usuario sin tocar el texto: no funciona con `$1`. Ponlo en una lista blanca: `const orden = { nombre: 'nombre', correo: 'correo' }[req.query.orden] ?? 'nombre';` y después interpola `orden`, que ya es un valor controlado por ti.
- Repite la práctica con SQLite y el módulo `node:sqlite` integrado en Node (funciona en Node 26.13 sin opciones). Cambia `$1` por `?`, y el resto de la lógica es igual. La inyección y la consulta parametrizada se comportan igual en ambos motores.
- Añade en el informe un análisis de qué otros datos puede ver el atacante con el mensaje de error del paso 7, y por qué el manejador de errores del paso 8 lo impide.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
