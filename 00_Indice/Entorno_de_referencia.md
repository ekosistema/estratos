---
title: "Entorno de referencia"
description: "Las versiones fijas con las que se escriben y se prueban las prácticas de la guía, para que los resultados esperados coincidan con los que vas a obtener."
section: indice
kind: referencia
order: 70
revision: 2026-11
tags:
  - entorno
  - versiones
  - herramientas
---

# Entorno de referencia

> **Por qué existe este documento.** Una práctica que dice «ejecuta este comando y verás esto» solo es
> cierta en una versión concreta. Aquí están fijadas las versiones con las que se probó el material.
> Cada práctica declara además la suya. Si la tuya es distinta y el resultado no coincide, no es un
> error tuyo: es una diferencia de versión, y se dice.

## Las versiones

Verificado en noviembre de 2026. Lo que no se pudo comprobar lleva `[comprobar]`.

| Herramienta | Versión de referencia | Para qué se usa | Dónde |
| --- | --- | --- | --- |
| Node | 26 LTS (soporte a largo plazo) | Servidor y ejecución de JavaScript fuera del navegador | Unidades 2, 4, 6 y 7 |
| npm | 11 (el que trae Node 26; `latest` en el registro es la 12) | Dependencias y scripts | Unidades 2, 4 y 6 |
| Express | 5.3 | Servidor HTTP (protocolo de transferencia de hipertexto) de las prácticas | Unidad 4 |
| PostgreSQL | 19 | Base de datos principal | Unidades 5 y 7 |
| SQLite | 3.54 | Prácticas ligeras y consultas rápidas | Unidad 5 |
| nginx | 1.30 (rama estable; el paquete de Ubuntu 26.04 trae la 1.28 y las prácticas funcionan con ambas) | Servidor web y proxy inverso | Unidad 7 |
| Git | 2.56 | Control de versiones | Todas |
| VS Code | Última estable | Editor | Todas |
| Firefox y Chromium | Últimas estables (referencia en noviembre de 2026: Firefox 161 y Chromium 159) | Navegador, herramientas de desarrollo y auditoría | Todas |
| Ubuntu | 26.04 LTS | Sistema de las prácticas de servidor | Unidad 7 |
| Docker Engine | 29.9 con Compose 5.7 | Contenedores | Unidad 7 |
| Lighthouse | Integrado en Chromium | Rendimiento y accesibilidad | Unidades 1, 3 y 7 |
| axe DevTools | Extensión de navegador | Auditoría de accesibilidad | Unidad 3 |
| NVDA (lector de pantalla gratuito para Windows) o VoiceOver | Última estable | Lector de pantalla | Unidad 3 |

## Qué significa «LTS» y por qué se elige

Una versión LTS (soporte a largo plazo) recibe correcciones durante años. Para estudiar conviene: no
quieres depurar un fallo de una versión que caduca en tres meses. Node publica una versión par al año:
la 26 salió el 5 de mayo de 2026 y es LTS desde el 28 de octubre de 2026 (nombre en clave «Lithium»),
con soporte hasta abril de 2029. PostgreSQL publica una versión mayor al año y da soporte a las cinco últimas.

## Alternativas aceptadas

Si no puedes instalar algo, estas son las salidas que la guía considera equivalentes:

| Si no tienes | Usa | Qué cambia |
| --- | --- | --- |
| PostgreSQL | SQLite para las consultas, y PostgreSQL en contenedor para transacciones y planes | SQLite no tiene todos los tipos ni el mismo plan de ejecución |
| Docker | Una máquina virtual con Ubuntu | Más lenta de preparar, mismo resultado |
| Linux | Subsistema de Linux en Windows o una máquina virtual | Las rutas y los permisos cambian |
| Lector de pantalla | Navegación solo con teclado y el inspector de accesibilidad | Cubre una parte de las barreras, no todas |
| VS Code | Cualquier editor con terminal integrada | Los atajos de las prácticas cambian |

## Cómo se comprueba tu entorno

```bash
node --version
npm --version
git --version
psql --version
nginx -v
```

Salida esperada, con las versiones de referencia:

```text
v26.x.x
11.x.x
git version 2.56.x
psql (PostgreSQL) 19.x
nginx version: nginx/1.30.x
```

Se acepta cualquier versión mayor igual o superior dentro de la misma rama. Si la tuya es anterior y algo
falla, actualiza antes de seguir: perseguir un fallo por una versión vieja es la pérdida de tiempo más
común al empezar.

## Convenciones de las prácticas

- Todas se hacen en un directorio de trabajo propio, nunca en el escritorio ni en la carpeta del sistema.
- Ninguna necesita pagar: ni dominio, ni alojamiento, ni certificado. Para HTTPS (HTTP sobre TLS) local se usa un
  certificado autofirmado o un túnel de desarrollo gratuito, y se dice cuál.
- Los datos son inventados. Nunca datos personales reales, ni siquiera en pruebas.
- Los puertos usados son 3000, 4000, 5432, 8080 y 8443. Si están ocupados, se cambia el puerto y se dice.

---
[Volver a la portada del proyecto](../README.md) · [Índice general](README.md)
