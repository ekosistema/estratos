---
title: "Programacion en servidor · Audioapuntes, parte 1"
description: "Guion de audio de la unidad cuatro, parte uno: el servidor como guardián, el protocolo como contrato, el ciclo de vida, los requisitos y la arquitectura en capas."
section: audio
unit: programacion
unit_n: 4
kind: audioapuntes
parte: 1
order: 10
duration: "10 min"
revision: 2026-11
estado: borrador
tags:
  - audio
  - programacion
---

Esta es la primera parte del audioapunte sobre programación en servidor, correspondiente a la unidad cuatro de la guía. Hoy escucharás la idea general, el modelo mental que la sostiene y los conceptos que vas a necesitar después para entender cualquier aplicación web real. La práctica del oficio, los errores típicos y el criterio llegarán en la segunda parte. Así que no hace falta memorizar nada todavía, basta con seguir el razonamiento y dejar que las ideas se asienten.

Empecemos por una cuestión de confianza. El navegador del usuario, al que en esta materia llamamos cliente, es un lugar cómodo para mostrar cosas, pero no es un lugar fiable para decidir nada importante. Cualquiera con un poco de paciencia puede modificar lo que el navegador envía, cambiar un precio que estaba escondido en la página o saltarse un botón que parecía bloqueado. Por eso el servidor actúa como guardián de todo lo que el cliente no puede decidir por sí mismo. Pagos, permisos, existencias e identidades pertenecen a ese guardián, aunque la pantalla los muestre al usuario.

Cliente y servidor se hablan mediante un protocolo, que es un contrato escrito sobre cómo se forma cada mensaje. En la web, el protocolo principal se llama hache te te pe, sigla de protocolo de transferencia de hipertexto. El cliente envía una petición que dice qué quiere, con qué método y con qué datos. El servidor responde con un código de estado, unas cabeceras y un cuerpo, y ese código resume el resultado. Un error cuatrocientos cuatro significa que lo pedido no existe, mientras que el código doscientos significa que todo salió bien.

Piensa en un envío postal certificado. Hay casillas fijas, un orden que nadie puede saltarse y un sello de resultado al final, y eso es exactamente lo que hace un protocolo. La gracia del contrato es que cualquiera que lo respete puede hablar con el servidor, sea un navegador, una aplicación del móvil o un programa de otra empresa. Además, el protocolo no guarda memoria por sí mismo. Cada petición llega como si fuera la primera, y todo lo que deba durar tiene que guardarse aparte.

Conviene quitarse de la cabeza la imagen de una máquina mágica. Un servidor es, en esencia, un programa que se ejecuta de forma continua en un ordenador, y se queda esperando peticiones como un recepcionista junto a la puerta. Ese ordenador puede estar en una oficina, en un centro de datos lejano o en una nube alquilada por horas. Para el navegador da igual dónde esté, siempre que responda a tiempo y respete el contrato. Por eso hablar de servidor es hablar de una responsabilidad, no de un lugar.

Ahora, el ciclo de vida del software. Un programa no nace terminado y tampoco se queda quieto. Pasa por etapas que se repiten. Se descubre qué hace falta, se diseña, se construye, se prueba, se publica y se mantiene. La etapa que más se olvida es la última, porque una aplicación del servidor suele vivir mucho más tiempo que el que costó escribirla.

Probar no es un trámite final. Cada etapa del ciclo produce algo que se puede comprobar, y comprobarlo pronto ahorra mucho esfuerzo. Un requisito mal entendido, descubierto en la fase de diseño, cuesta una conversación. El mismo error, encontrado después de publicar, cuesta una reparación urgente y usuarios enfadados. Por eso el ciclo no es una cascada que se recorre una sola vez, sino una espiral que se vuelve a pasar.

El primer paso serio de ese ciclo son los requisitos. Un requisito es una afirmación comprobable sobre lo que el sistema debe hacer o cumplir. Los funcionales describen acciones, como permitir que un usuario cambie su contraseña. Los no funcionales describen cualidades, como que la página responda en menos de un segundo o que los datos de los pacientes se guarden dentro del propio país. Estos últimos son los que más proyectos tumban, porque nadie los escribió y aparecen tarde, cuando cambiarlos cuesta mucho.

Con los requisitos claros, toca decidir la arquitectura, que es la forma general de organizar las piezas. La más habitual es la arquitectura en capas, y se entiende bien con un restaurante. Hay una sala donde el comensal pide y recibe el plato, una cocina donde se prepara todo y un almacén donde se guardan los ingredientes. Cada zona solo habla con la vecina, y nadie cocina en la sala. En una aplicación, la capa de presentación recibe la petición, la capa de lógica aplica las reglas del negocio y la capa de datos guarda y recupera la información.

Dentro de la capa que atiende la petición aparece a menudo el patrón modelo vista controlador, una solución probada a un problema que se repite. El modelo guarda los datos y las reglas que los gobiernan. La vista es lo que se muestra, ya sea una página o una respuesta en formato de datos. El controlador recibe la petición, pide al modelo lo que necesita y decide qué vista devolver. Es como un camarero, que toma el pedido, lo lleva a cocina y trae el plato sin cocinar ni decidir el menú.

La ventaja de separar así las cosas es que cada pieza tiene un único motivo para cambiar. Si cambia el diseño, no hace falta tocar el modelo. Si cambia una regla del negocio, la pantalla puede seguir igual. Eso ahorra disgustos cuando el proyecto crece y cambian a la vez las personas que lo mantienen. Antes de mezclarlo todo en un mismo sitio, conviene recordar esta separación.

Llegamos al estado, que es todo lo que el sistema recuerda entre una petición y la siguiente. Como el protocolo no recuerda nada, el estado tiene que vivir en algún sitio concreto. En una aplicación real puede estar en tres lugares distintos. Son el navegador, el servidor y la base de datos. Cada uno tiene su función y sus riesgos, y elegir mal entre ellos es una fuente clásica de problemas.

El primer sitio es el propio navegador, mediante cookies, que son pequeños fragmentos de datos que el servidor deja guardados en el cliente, o mediante almacenamiento local. Sirve para preferencias como el idioma o el modo oscuro, pero el usuario puede borrarlo o editarlo a su antojo. El segundo es la memoria del servidor, o una sesión, que recuerda quién ha entrado y en qué punto del proceso va. Es rápida, pero se pierde si el servidor se reinicia o si hay varios servidores que no comparten esa memoria. El tercero es la base de datos, donde vive lo que debe sobrevivir a todo: pedidos, usuarios y mensajes.

El error más caro en este terreno es confundir esos sitios. Ocurre cuando alguien guarda el precio final en el navegador y confía en él al cobrar. Ocurre también cuando el servidor guarda en memoria algo que debía estar en la base de datos, y se pierde en el primer reinicio. El resultado es una aplicación que parece funcionar hasta que alguien la usa de verdad. Antes de escribir una sola línea conviene preguntarse, para cada dato, dónde vive y quién tiene la última palabra sobre él.

Para cerrar, llévate esta idea. El servidor es el guardián de lo que el cliente no puede decidir, el protocolo es el contrato que permite hablar con él, y el estado debe vivir en un sitio pensado de antemano. Todo lo demás, desde las capas hasta el modelo vista controlador, sirve para que esas decisiones sigan siendo claras cuando el proyecto crezca y cambie durante años. En la segunda parte veremos cómo se traducen a la práctica del día a día, con sus errores y sus criterios.
