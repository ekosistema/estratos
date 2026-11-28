---
title: "Bloque implantación"
description: "La unidad que pone el resto en internet y lo mantiene vivo: DNS, TLS, servidores, contenedores, despliegue continuo, copias, monitorización y documentación."
section: implantacion
kind: bloque
order: 2
revision: 2026-11
tags:
  - despliegue
  - linux
  - tls
---

# Bloque implantación

```text
==============================================================
   BLOQUE 3  ·  IMPLANTACION
   90 horas de referencia  ·  una unidad
==============================================================
```

> **En una frase.** Publicar no es copiar ficheros: es decidir dónde vive la aplicación, cómo se demuestra
> que es quien dice ser, cómo se actualiza sin caerse y cómo se levanta cuando falla.

## Ficha

| Dato | Valor |
| --- | --- |
| Unidad | 7 Despliegue y operación (90 h) |
| Horas de referencia | 90 |
| Dueño de | TLS, Linux, servidores web, copias, monitorización, Git avanzado y documentación |
| Depende de | Los dos bloques anteriores: aquí se publica lo que allí se construyó |

## Qué se aprende aquí

- Explicar el camino de una petición desde el dominio hasta el proceso que responde.
- Configurar nginx con TLS, cabeceras de seguridad y proxy inverso.
- Desplegar con contenedores y un pipeline, con migraciones y reversión.
- Copiar, restaurar y medir: cuánto se tarda en volver de un fallo.
- Documentar lo suficiente para que otra persona pueda operarlo sin llamarte.

## El recorrido del bloque

```text
   RED Y NOMBRE           SERVIDOR Y TLS          OPERACION
   ------------           --------------          ---------
   DNS, HTTP/2 y 3   -->  nginx, Linux,      -->  CI/CD, copias,
   intranet/extranet      certificados            monitorizacion, docs
        |                     |                        |
        v                     v                        v
   "esto se encuentra"   "esto responde"          "esto se mantiene"
```

## La unidad

| Unidad | Título | Horas | Materiales |
| --- | --- | --- | --- |
| 7 | Implantación, verificación y documentación | 90 | [Portada](07_Despliegue_Operacion/README.md) · [Conceptual](07_Despliegue_Operacion/Despliegue_Conceptual.md) · [Técnico 1](07_Despliegue_Operacion/Despliegue_Tecnico_Parte1.md) · [Técnico 2](07_Despliegue_Operacion/Despliegue_Tecnico_Parte2.md) |

## Los tres errores típicos del bloque

**Desplegar a mano.** Funciona una vez y no se puede repetir: la segunda vez nadie recuerda qué se tocó.

**No probar la restauración.** Una copia que nunca se ha restaurado no es una copia, es una esperanza.

**Confundir «está arriba» con «está bien».** Sin métricas ni alertas, el primer aviso de que algo falla es el
cliente enfadado.

## Al terminar el bloque

- [ ] Tienes un dominio con HTTPS, redirección y cabeceras de seguridad comprobadas.
- [ ] Despliegas con un comando y puedes revertir con otro.
- [ ] Has restaurado una copia y sabes cuánto tardaste.
- [ ] Otro puede seguir tus instrucciones sin preguntarte nada.

---
[Volver a la portada del proyecto](../README.md) · [Índice general](../00_Indice/README.md)
