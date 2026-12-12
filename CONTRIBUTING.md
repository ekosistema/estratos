# Contribuir

Gracias por querer mejorar esta guía. Es material de estudio: la claridad manda sobre la exhaustividad.

## Antes de escribir

- Busca en el [índice general](00_Indice/README.md) si el tema ya está desarrollado en alguna unidad.
  Cada tema transversal (HTTP, cookies, TLS, XML, JSON, pruebas, Git, CORS) se desarrolla en una sola
  unidad; el resto enlaza.
- Comprueba la norma o la versión que vas a citar. Si no puedes verificarla, marca `[comprobar]`.
- Si el cambio es grande (una unidad nueva, un cambio de estructura), abre antes una incidencia y
  acuérdalo.

## Reglas de estilo

1. Español de España, con tildes y signos de apertura. Sin guiones largos ni medios: coma, dos puntos,
   paréntesis o «de X a Y».
2. Markdown puro. Sin HTML (salvo la portada del proyecto), sin imágenes, sin LaTeX.
3. Diagramas en ASCII dentro de bloques `text`, 78 caracteres por línea, sin tildes ni eñes.
4. Enlaces relativos a ficheros. Nunca wikilinks ni enlaces a carpetas.
5. Cifras sin separador hasta cuatro dígitos; con espacio desde cinco. Nunca en años, puertos, códigos
   de estado ni versiones.
6. Nada de «simplemente», «obviamente» ni «en la era digital». Se explica, no se adorna.
7. Cada bloque de código lleva lenguaje, comentarios en español y, si produce salida, la salida real.
8. Frontmatter completo: `title`, `description` (140 a 200 caracteres, frase completa), `section`,
   `kind`, `order`, y los campos propios del tipo de pieza.
9. Cierre con la línea de navegación: `[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)`.

## Comprobación obligatoria

```bash
node scripts/check-content.mjs --verbose
```

Revisa frontmatter, enlaces, guiones largos, términos prohibidos, reglas de los audioapuntes, coherencia
entre carpeta y unidad, recuentos de la portada y sumas de rúbricas. Si falla, no se envía.

## Formato que lee el sitio

El sitio web interpreta algunas piezas por su estructura, así que conviene respetarla:

- **Autoevaluación:** cada pregunta empieza por `**N.**`, seguida de sus opciones en una lista (`- a) ...`).
  Al final, la sección `## Claves y explicaciones` trae una clave por pregunta que empieza por la letra
  correcta (`1. **c)** ...`, `**1. C.** ...` o `**1.** c. ...`). El sitio reparte cada clave bajo su
  pregunta y falla la compilación si no hay el mismo número de preguntas y de claves. La tabla
  `## Cómo puntuarte` se usa para dar la nota.
- **Casos:** la solución empieza por `**Solución.**` y la rúbrica por `**Rúbrica (N puntos).**`; ambas
  quedan ocultas hasta que la persona las abre. `**Comentario.**` cierra el bloque.
- **Tarjetas:** tablas con las cabeceras `Pregunta | Respuesta`. De ellas salen también los mazos Anki,
  así que una pregunta nueva o cambiada actualiza el mazo en la siguiente compilación.

Para probar el sitio en local, `npm run build` dentro de `site/` debe terminar con «0 problema(s)».

## Cómo se propone un cambio

1. Un cambio por rama, con nombre corto (`arreglo-enlace-datos`, `caso-cors`).
2. Commit en español, en imperativo y en una línea: «Corrige el ejemplo de transacción en acceso a datos».
3. En la descripción, di qué comprobaste: comando ejecutado, versión usada, enlace consultado.
4. Si tocas una práctica, indica si la ejecutaste y con qué entorno.

## Licencia de las contribuciones

Al enviar un cambio aceptas que tu texto se publique bajo CC BY-SA 4.0 y tu código bajo licencia MIT, como
indica el [README](README.md#licencia).

## Lo que no se acepta

- Copiar texto del programa oficial o de otra guía.
- Cifras, fechas, versiones o resultados de pruebas sin verificar.
- Código que no compile o que dependa de un servicio de pago.
- Promesas comerciales o enlaces de afiliación.
