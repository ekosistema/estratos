---
title: "Acceso a datos · Audioapuntes, parte 1"
description: "Guion de audio de la unidad cinco, parte uno: el dato que sobrevive, el modelo como decisión, las claves como contrato y la normalización como defensa."
section: audio
unit: datos
unit_n: 5
kind: audioapuntes
parte: 1
order: 10
duration: "8 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - datos
---

Estamos en la unidad cinco, la dedicada al acceso a datos, y este repaso trata de la idea que sostiene todo lo demás, que es pensar en los datos antes de escribir una sola línea de código. Es una idea sencilla de enunciar y muy difícil de respetar cuando hay prisa.

Cuando alguien empieza a programar una aplicación web, casi siempre piensa primero en las pantallas. Piensa en el botón, en el formulario, en la página que responde al usuario. Los datos aparecen después, casi como un detalle, y ahí empieza el problema real, porque lo que se decide sin pensar en ellos acaba condicionando todo el proyecto.

La idea central es esta: el dato sobrevive a la aplicación. Las pantallas cambian, los frameworks pasan de moda y el código se reescribe cada pocos años. Lo que guardas, en cambio, suele seguir ahí durante décadas, y a menudo lo va a leer otra aplicación que todavía no existe cuando tomas la decisión.

Por eso el modelo de datos es una decisión y no un trámite. Diseñar el modelo significa decidir qué cosas existen en el sistema, qué propiedades tienen y cómo se relacionan entre sí. Es parecido a diseñar el plano de una casa antes de levantar las paredes, porque una vez hormigonado, mover una columna cuesta mucho dinero y mucho tiempo.

Una entidad es una cosa de la que quieres guardar información, como un usuario, un pedido o un libro. Cada entidad se convierte en una tabla, que puedes imaginar como una hoja de cálculo con columnas fijas y filas que van creciendo. Cada fila es un caso concreto, como el pedido que alguien hizo ayer por la tarde.

Las relaciones describen cómo se conectan esas cosas. Un pedido pertenece a un usuario, y un usuario puede tener muchos pedidos. Esa conexión no vive en la pantalla, vive en los datos. Si no la defines con claridad, la aplicación acabará adivinándola con condiciones frágiles repartidas por todo el código.

Ahora llegan las claves, que son el contrato más importante del modelo. Una clave primaria es el identificador que distingue sin ambigüedad a cada fila de su tabla. Dos usuarios pueden llamarse igual, pero no pueden compartir identificador, porque el sistema depende de esa unicidad para encontrar exactamente lo que busca.

Una clave foránea es una columna que apunta a la clave primaria de otra tabla. Funciona como el número de expediente que aparece en un pedido y remite a la ficha del cliente. Su valor fuerza una promesa, que es no poder referirte a un cliente que no existe. En las bases relacionales, que se consultan con un lenguaje que se pronuncia ese ky ele, el propio motor vigila esa promesa en cada escritura.

Por eso una clave es un contrato. Declara qué es único, qué puede referirse a qué, y obliga a todo el código, presente y futuro, a respetarlo. Si la regla vive solo en un formulario, la primera herramienta que escriba datos sin pasar por ese formulario la romperá, y nadie sabrá cuándo ni por qué ocurrió.

Hablemos ahora de la normalización, que es la lucha contra la redundancia. Redundancia significa guardar el mismo dato en más de un sitio. Si el nombre de una editorial aparece escrito dentro de cada uno de los libros, al cambiarlo tendrás que acordarte de todas las copias, y tarde o temprano alguna quedará con un valor distinto al resto.

Normalizar consiste en que cada dato viva en un único lugar y el resto de tablas lo referencie. La editorial se guarda una sola vez, en su tabla, y cada libro apunta a ella. Se habla de formas normales, que son reglas progresivas para eliminar dependencias raras entre columnas. No hace falta memorizarlas todas, basta con entender el principio que las inspira.

Conviene saber que normalizar no es siempre gratis. Cada consulta que junta datos de varias tablas cuesta un poco más, y en sistemas de lectura masiva a veces se acepta cierta redundancia a propósito, para ganar velocidad. Esa decisión se toma con medidas reales de uso, y nunca por costumbre ni por moda.

La integridad es la garantía de que los datos siguen siendo coherentes aunque muchas cosas ocurran a la vez. Las restricciones son las herramientas para conseguirlo. Una restricción de no nulo impide dejar vacío un campo que nunca debería estarlo, y una restricción de unicidad impide dos registros idénticos donde solo debe caber uno.

Hay un caso especial que merece atención, que es el de las operaciones formadas por varios pasos. Piensa en una transferencia, que resta dinero de una cuenta y lo suma en otra. O se completan los dos pasos, o no se completa ninguno. A esa propiedad se le llama atomicidad, y la base de datos la ofrece mediante transacciones, que agrupan las operaciones en una unidad indivisible.

Sobre los tipos conviene pensar con calma. Un tipo define qué clase de valor puede contener una columna: un número entero, un texto, una fecha o un valor verdadero o falso. Elegir bien el tipo es una forma barata de integridad, porque el motor rechaza lo que no encaja antes de que llegue a guardarse.

Un error muy común es guardar fechas como texto libre o dinero como número con decimales de coma flotante. El texto permite escribir cualquier cosa, y los decimales binarios pueden redondear mal los céntimos. Para el dinero conviene un tipo decimal exacto, y para las fechas, un tipo de fecha real, que se puede ordenar y comparar sin trucos.

Por último, el diseño de tablas reúne todo lo anterior. Una buena tabla tiene un propósito claro, una clave primaria explícita, nombres coherentes y solo las columnas que describen de verdad a su entidad. Si una misma tabla mezcla usuarios con direcciones de envío y facturas, probablemente le falta separar algo que merece vida propia.

El error más caro de esta parte, y el que más se paga después, es no pensar el modelo antes de programar. La aplicación crece sobre una estructura improvisada, cada función añade su parche y, cuando por fin hay que cambiar una tabla, decenas de consultas dependen de ella. Un cambio que parecía pequeño se convierte en una migración de semanas.

Así que la idea que hay que llevarse es sencilla. Los datos sobreviven a la aplicación, y por eso el modelo es una decisión seria. Las claves son contratos que la base de datos hace cumplir. La normalización evita copias que se desincronizan, y los tipos y las restricciones protegen la integridad desde el primer día. En la segunda parte veremos cómo se practica todo esto en el oficio.
