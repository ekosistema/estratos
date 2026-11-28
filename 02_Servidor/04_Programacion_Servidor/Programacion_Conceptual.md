---
title: "Programación web en el servidor · Resumen conceptual"
description: "El servidor decide lo que el cliente no puede decidir: identidad, permisos, reglas de negocio y estado. Siete conceptos explican por qué y cómo se programa."
section: servidor
unit: programacion
unit_n: 4
kind: conceptual
order: 20
revision: 2026-11
estado: borrador
tags:
  - servidor
  - http
  - seguridad
  - sesiones
  - mvc
---

# Programación web en el servidor · Resumen conceptual

> **En una frase.** El navegador pide y el servidor decide. Quién eres, qué puedes hacer, qué se cobra y qué
> queda guardado se resuelve en un sitio que quien usa la página no controla.

## Por qué existe este tema

En la unidad 2 el código corría en el navegador. Allí todo estaba al alcance de quien usa la página: se podía
cambiar una variable desde la consola o enviar a mano una petición que el formulario nunca habría enviado.

Imagina una tienda. El navegador muestra «Pagar 40 euros». Si el servidor acepta el importe tal como llega en la
petición, cualquiera puede enviar «Pagar 1 euro» y el servidor lo tramitará sin protestar. El fallo no está en
el botón. Está en haber dejado la decisión en el lugar equivocado.

## El mapa

```text
   +-----------------+     +-----------------+     +-----------------+
   | 1. CONTRATO     |     | 2. ESTADO       |     | 3. CONFIANZA    |
   | HTTP: peticion  | --> | cliente, sesion |     | quien eres y    |
   | y respuesta     |     | y base de datos |     | que puedes hacer|
   +-----------------+     +-----------------+     +-----------------+
                                                           |
                                                           v
                                               +---------------------+
                                               | 4. EJECUCION        |
                                               | capas, fallos y     |
                                               | configuracion       |
                                               +---------------------+
```

Se recorre en ese orden porque así llega a tener efecto una petición. Primero existe un contrato, después un
estado que sobrevive entre peticiones y luego hay que decidir quién pide y si puede hacerlo. Por último, el
servidor ejecuta todo en capas, con fallos previstos y configuración por entorno.

## Los conceptos, uno a uno

### 1. El servidor como guardián

**Intuición.** El servidor es el único que puede decir que sí de verdad. El resto solo pide.

**Lo formal.** El servidor ejecuta las reglas que no pueden delegarse al cliente: autenticación, autorización,
validación, cálculo de precios y escritura en la base de datos. El cliente puede mostrarlas, pero no las
garantiza.

**Ejemplo.** Un botón deshabilitado no impide nada: `curl` envía la petición igualmente. La comprobación de que
el usuario puede borrar un pedido debe estar en la ruta del servidor que lo borra.

### 2. HTTP como contrato

**Intuición.** Cliente y servidor no comparten memoria ni código. Solo comparten un formato de petición y de
respuesta.

**Lo formal.** HTTP (protocolo de transferencia de hipertexto) no guarda memoria entre peticiones: cada una se entiende por sí misma. El método expresa la
intención (`GET` para leer, `POST` para crear), el código de estado resume el resultado (200, 404, 500) y las
cabeceras transportan metadatos. Ese conjunto de reglas es el contrato.

**Ejemplo.** Si el mismo `DELETE` devuelve a veces 200 y a veces 500, el cliente no puede distinguir un borrado
correcto de un fallo. Un contrato claro da siempre una respuesta que significa lo mismo.

### 3. El estado y sus tres sitios

**Intuición.** Lo que el usuario hizo hace cinco minutos tiene que estar en algún sitio. Cada sitio muere de
forma distinta.

**Lo formal.** El cliente guarda lo que solo afecta a la pantalla y puede perderse. La sesión identifica a quien
pide. La base de datos guarda lo que debe sobrevivir y compartirse. Una cookie es el transporte de la sesión,
no la sesión.

**Ejemplo.** Si guardas la sesión solo en la memoria del proceso, un reinicio la borra. Si guardas el pedido
solo en la sesión, desaparece cuando caduca.

### 4. La frontera de confianza

**Intuición.** Hay una línea a partir de la cual nada se da por bueno. Todo lo que la cruza se trata como
sospechoso hasta que se comprueba.

**Lo formal.** Identificar es decir quién eres («soy Ana»). Autenticar es demostrarlo (contraseña, token).
Autorizar es decidir qué puede hacer esa identidad ya demostrada. Son tres pasos distintos.

**Ejemplo.** Un usuario entra con credenciales correctas y pide la factura 318, que es de otra persona. Si el
servidor se la entrega, ha fallado la autorización aunque el inicio de sesión fuera válido. Es uno de los fallos
más comunes en aplicaciones reales.

### 5. El ciclo petición-respuesta en capas

**Intuición.** Cada petición entra por una ruta, pasa por comprobaciones, habla con los datos y vuelve con una
respuesta. Separar esos pasos decide dónde buscar cuando algo falla.

**Lo formal.** En MVC (modelo, vista y controlador), el controlador recibe la petición y decide; el modelo contiene las reglas y el acceso a
datos; la vista da forma a la respuesta, sea HTML (lenguaje de marcado de hipertexto) o JSON (notación de objetos de JavaScript). Los middleware son pasos previos al controlador, como
registrar la petición o comprobar la sesión. MVC es una convención: lo que importa es que la regla de negocio no
quede mezclada con el HTML.

**Ejemplo.** Si el descuento está escrito dentro de la plantilla, un cambio visual puede romperlo y la API (interfaz de programación de aplicaciones) no
puede reutilizarlo. En el modelo, la página y la API usan la misma regla escrita una vez.

### 6. El fallo como estado normal

**Intuición.** La red se corta, la base de datos tarda, el disco se llena. El fallo no es una excepción rara: hay
que preverlo en cada llamada que sale del proceso.

**Lo formal.** Cada operación que depende de algo externo puede fallar o tardar. Diseñar significa decidir qué ve
el usuario, qué se registra y qué queda consistente. Un error capturado sin criterio puede devolver un 200 con
datos falsos.

**Ejemplo.** Un pago cobrado que no puede guardar el pedido deja al cliente pagado y sin pedido. Ocultar el error
no lo arregla: hay que registrarlo, marcar el pago para revisión y devolver un estado que el cliente entienda.

### 7. La configuración por entorno

**Intuición.** El mismo código corre en tu portátil, en pruebas y en producción. Lo que cambia son las
credenciales y el nivel de detalle de los registros, y eso no se escribe dentro del código.

**Lo formal.** La configuración llega por variables de entorno o ficheros que no se publican. Un secreto, como la
clave que firma las sesiones o la contraseña de la base de datos, no va en el repositorio, porque el repositorio
se copia, se clona y a veces se hace público.

**Ejemplo.** Si la clave de firma está escrita en el código de un repositorio público, cualquiera puede fabricar
sesiones válidas. Si llega por una variable de entorno, puede cambiarse sin tocar el código.

## Las confusiones que cuestan horas

**Identificación, autenticación y autorización:** la primera dice quién dices ser, la segunda lo demuestra y la
tercera decide qué puedes hacer. Síntoma: la aplicación comprueba que hay sesión, pero no de quién son los datos.

**401 frente a 403:** el 401 indica que falta identificarse o que la identificación no vale; el 403, que la
identidad es válida pero no tienes permiso. Síntoma: un usuario ya identificado vuelve al inicio de sesión una y
otra vez.

**Validación en cliente frente a validación en servidor:** la primera mejora la experiencia y la segunda protege.
Síntoma: el formulario rechaza un valor, pero una petición directa con ese valor se guarda.

**Cookie frente a sesión:** la cookie viaja con cada petición; la sesión es lo que el servidor asocia a ella.
Síntoma: la cookie está en el navegador, pero el servidor responde como si no hubiera sesión.

**Cifrado frente a hash:** el cifrado se revierte con una clave; el hash no se revierte, solo se compara. Síntoma:
si las contraseñas están cifradas y la clave se filtra, todas las cuentas quedan expuestas a la vez.

**Error de la aplicación frente a fallo de la infraestructura:** el primero se corrige en el código; el segundo se
gestiona con reintentos y alertas. Síntoma: errores intermitentes que aparecen y desaparecen sin cambios en el
código.

## Tres ideas que completan el cuadro

**Seguridad.** La defensa va en el punto por el que pasa todo: la entrada de datos y la ruta que escribe.
Protegerlo solo en la plantilla o en el botón deja caminos alternativos. Cada medida se verá en la parte 2 del
técnico con su ataque antes de la corrección.

**Rendimiento.** Cada petición cuesta tiempo y CPU (unidad central de procesamiento). Una consulta que hace mil lecturas para mostrar cien
elementos se nota primero en el servidor y después en la paciencia del usuario. Antes de optimizar, hay que medir.

**Coste.** Un servidor cuesta dinero aunque nadie lo use: CPU, memoria, almacenamiento, correo y tiempo de
guardia. Un error de diseño suele aparecer cuando ya hay usuarios, y entonces corregirlo cuesta más.

## Conexiones

La [unidad 2](../../01_Cliente/02_Componentes_Guion/README.md) deja al cliente pidiendo y mostrando. Aquí se
completa el cuadro: el cliente no decide, y el servidor sí. Se engancha en el hilo 1 (petición y respuesta) y en
el hilo 3 (confianza).

La [unidad 3](../../01_Cliente/03_Usabilidad_Accesibilidad/README.md) revisa lo que el cliente muestra. La
[unidad 5](../05_Acceso_Datos/README.md) recoge el estado que esta unidad guarda en la base de datos y lo modela y
consulta. Ahí se engancha el hilo 2 (estado y persistencia).

## Autoevaluación

1. ¿Por qué un botón deshabilitado en pantalla no protege una operación en el servidor?
2. ¿Qué diferencia hay entre el código 401 y el 403, y qué síntoma tendría confundirlos?
3. ¿Qué es el estado de una aplicación web y en qué tres sitios puede vivir?
4. ¿Qué diferencia hay entre identificación, autenticación y autorización? Pon un ejemplo de cada una.
5. Un usuario inicia sesión bien y ve la factura de otra persona cambiando un número en la URL (localizador uniforme de recursos). ¿Qué ha fallado?
6. ¿Por qué se dice que HTTP no guarda memoria entre peticiones, y qué añade la sesión para compensarlo?
7. En MVC, ¿qué responsabilidad no debe tener la vista?
8. ¿Qué diferencia hay entre una cookie y una sesión?
9. ¿Por qué no basta con validar el formulario en el navegador?
10. Un pago se cobra pero el pedido no se guarda. ¿Qué principio del servidor se ha incumplido?
11. ¿Por qué la clave que firma las sesiones no debe estar en el repositorio?
12. ¿Qué diferencia hay entre cifrar y hashear una contraseña?
13. Los errores 500 aparecen y desaparecen sin cambios en el código. ¿Qué indica eso?

## Claves

1. La petición se puede enviar sin pasar por el botón. La comprobación de permisos debe estar en la ruta del
   servidor. Si solo la hace el cliente, no hay control real.
2. El 401 indica que falta la identificación o que no vale; el 403, que la identidad es válida pero no hay
   permiso. Confundirlos trata como fallo de login a quien ya está identificado.
3. Es todo lo que hay que recordar entre peticiones. Vive en el cliente (pantalla), en la sesión (quién pide) y
   en la base de datos (lo que debe sobrevivir).
4. Identificar es decir quién eres; autenticar es demostrarlo; autorizar es decidir qué puede hacer esa identidad.
   Son tres pasos distintos.
5. Ha fallado la autorización: el servidor comprueba la sesión, pero no que la factura sea de quien la pide. Es una
   referencia directa insegura a objetos (IDOR, por sus siglas en inglés).
6. El servidor no recuerda nada salvo lo que recibe. La sesión añade memoria: el cliente envía un identificador y
   el servidor busca el estado asociado.
7. La lógica de negocio y el acceso a datos. Si la vista calcula precios o consulta la base, la regla se duplica o
   se pierde al cambiar la presentación.
8. La cookie es un dato que el navegador envía; la sesión es el estado que el servidor asocia a ese dato. Puede
   haber cookie sin sesión (caducada) y sesión que el servidor no encuentra si la cookie no llega.
9. Cualquiera puede enviar una petición directa sin pasar por el formulario. La validación del navegador mejora la
   experiencia; la del servidor es la que protege los datos.
10. Un fallo de consistencia: una operación que debía completarse entera ha quedado a medias. El servidor debe
    decidir qué queda, registrarlo y devolver un estado comprensible. Es un problema de diseño.
11. El repositorio se copia, se clona y puede hacerse público. Quien tenga la clave puede fabricar sesiones válidas.
    La clave debe llegar por la configuración del entorno.
12. Cifrar es reversible con una clave; hashear no se revierte, solo se compara. Filtrar una clave de cifrado
    expone todas las contraseñas; un hash filtrado obliga a adivinarlas una a una.
13. Que el fallo depende de algo externo al código: la carga, una dependencia que responde a ratos o los recursos
    de red. Hay que mirar registros y trazas, no reescribir la función.

---
[Volver a la portada de la unidad](README.md) · [Índice general](../../00_Indice/README.md)
