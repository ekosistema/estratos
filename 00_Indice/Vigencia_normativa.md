---
title: "Vigencia normativa"
description: "Qué norma, estándar y versión se usa hoy en el desarrollo web, qué quedó retirado y por qué el programa de referencia de 2011 cita cosas que ya no existen."
section: indice
kind: referencia
order: 60
revision: 2026-11
tags:
  - normas
  - accesibilidad
  - protocolos
  - vigencia
---

# Vigencia normativa

> **Cómo usarla.** Cuando un documento de la guía cite una norma, una versión o un estándar, aquí está
> su estado. La fecha de revisión es noviembre de 2026: si lees esto mucho después, comprueba el estado
> antes de fiarte. Lo que no se ha podido verificar lleva `[comprobar]`.

## El problema de partir de un programa de 2011

El programa de referencia es de 2011. En quince años no ha cambiado el oficio, pero sí casi todas sus
herramientas: HTML (lenguaje de marcado de hipertexto) pasó de versión numérica a estándar vivo, los marcos y los applets murieron, el
protocolo de la web se reescribió y la accesibilidad dejó de ser una recomendación para convertirse en
obligación legal en el sector público y, desde 2025, también en muchos productos de consumo.

Regla de la guía: **se enseña lo vigente y se explica lo retirado**. Saber qué sustituyó a qué es parte
del oficio, porque te vas a encontrar código antiguo en cuanto entres en una empresa.

## Marcado y estilo

| Norma o especificación | Estado en 2026 | Qué implica |
| --- | --- | --- |
| HTML Living Standard (grupo que mantiene el estándar vivo de HTML o WHATWG) | Vigente, actualización continua | No hay «HTML6»: el estándar vive y cambia por partes. `<!DOCTYPE html>` sigue siendo la declaración correcta |
| HTML 5.2 y anteriores (W3C) | Retiradas como referencia | Se citan solo por historia |
| XHTML 1.x | Retirado | Solo aparece en sistemas heredados y en la sintaxis XML (lenguaje de marcado extensible) de algunas plantillas |
| XML 1.0, quinta edición (W3C, 2008) | Vigente | Documentos bien formados y válidos, espacios de nombres |
| CSS (hojas de estilo en cascada) Snapshot (grupo de trabajo de CSS o CSSWG) | Vigente, por módulos | No hay «CSS4»: cada módulo (Grid, Flexbox, color, tipografía) avanza por su cuenta |
| ECMA-262, edición 17 (2026) | Vigente | El lenguaje se especifica por año; el navegador decide qué implementa |

**En la práctica.** Para saber si puedes usar una función de CSS o de JavaScript, no mires la versión:
mira el soporte real y si tienes una alternativa. La guía usa la referencia de compatibilidad de la
documentación oficial y fecha cada dato.

## Accesibilidad

| Norma | Estado en 2026 | Ámbito |
| --- | --- | --- |
| WCAG (pautas de accesibilidad para el contenido web) 2.2 (W3C Recommendation, 2023) | Vigente | Criterios de conformidad, niveles A, AA y AAA |
| WCAG 3 | Borrador | No se usa para cumplir; se sigue el desarrollo |
| EN 301 549 (CEN/CENELEC) | Vigente; versión armonizada 3.2.1 y revisión hacia la 4 en curso `[comprobar]` | Contratación pública europea; remite a WCAG |
| Directiva (Unión Europea o UE) 2016/2102 | Vigente | Accesibilidad de sitios y aplicaciones del sector público |
| Real Decreto 1112/2018 | Vigente en España | Desarrolla la directiva anterior: obliga a declaración de accesibilidad y mecanismo de reclamación |
| Directiva (UE) 2019/882, Acta Europea de Accesibilidad | Aplicable desde junio de 2025 | Amplía obligaciones a productos y servicios de consumo: comercio electrónico, banca, transporte, libros electrónicos |
| UNE (Una Norma Española)-EN 301549 | Vigente como norma UNE | Versión española de la norma europea |

**En la práctica.** Nivel AA de WCAG 2.2 es el objetivo razonable de un proyecto profesional. Si el
cliente es una administración, además hay declaración, informe de revisión y canal de reclamación.

## Datos, cookies y propiedad intelectual

| Norma | Estado | Qué obliga al publicar |
| --- | --- | --- |
| RGPD (Reglamento General de Protección de Datos), Reglamento (UE) 2016/679 | Vigente | Base jurídica, información, minimización, seguridad y derechos de las personas |
| Ley Orgánica 3/2018 (Ley Orgánica de Protección de Datos y garantía de los derechos digitales o LOPDGDD) | Vigente en España | Desarrolla el RGPD y fija la edad de consentimiento digital |
| LSSI (Ley de Servicios de la Sociedad de la Información)-CE, Ley 34/2002 | Vigente, modificada | Aviso legal, información del prestador y consentimiento para cookies no necesarias |
| Directiva (UE) 2019/790 y texto refundido de propiedad intelectual | Vigente | Uso de imágenes, tipografías, código y contenido de terceros |
| Licencias de software libre | Según licencia | MIT, Apache 2.0, GPL (licencia pública general de GNU): qué puedes hacer, qué debes conservar y qué contagia |

**En la práctica.** Un formulario que recoge un correo ya trata datos personales. Un banner de cookies
no basta si el consentimiento no es previo, informado y tan fácil de retirar como de dar.

## Protocolos y formatos

| Especificación | Estado | Nota |
| --- | --- | --- |
| HTTP (protocolo de transferencia de hipertexto)/1.1, RFC (petición de comentarios) 9110 a 9112 (2022) | Vigente | Sustituye a los RFC 7230 a 7235 |
| HTTP/2, RFC 9113 (2022) | Vigente | Multiplexación sobre una conexión; obligatorio en la práctica en TLS (seguridad de la capa de transporte) |
| HTTP/3, RFC 9114 (2022) | Vigente y desplegado | Sobre QUIC y UDP (protocolo de datagramas de usuario); el navegador negocia |
| TLS 1.3, RFC 8446 (2018) | Vigente | TLS 1.0 y 1.1 retirados (RFC 8996, 2021); TLS 1.2 se mantiene con configuración estricta |
| DNS (sistema de nombres de dominio) sobre HTTPS (HTTP sobre TLS) y sobre TLS | Vigente | Privacidad de la resolución de nombres |
| JSON (notación de objetos de JavaScript), RFC 8259 | Vigente | Formato de intercambio dominante |
| JSON Schema | Vigente por borradores | Validación de contratos de datos |
| OpenAPI 3.1 | Vigente (2021) | Descripción de APIs HTTP |
| OAuth 2.0, RFC 6749 | Vigente | OAuth 2.1 en borrador: consolida buenas prácticas |
| OpenID Connect 1.0 | Vigente | Identidad sobre OAuth 2.0 |
| JWT (token web de JSON), RFC 7519 | Vigente | Con precauciones: no es cifrado, es firmado |
| SOAP (protocolo simple de acceso a objetos) 1.2 y WSDL (lenguaje de descripción de servicios web) 2.0 | Legado vigente | Aparece en integraciones bancarias y administraciones |
| SQL (lenguaje de consulta estructurado):2023, ISO (Organización Internacional de Normalización)/IEC 9075 | Vigente | JSON en SQL, gráficos de propiedades y otras novedades |

## Navegadores y motores

| Motor | Navegadores | Nota |
| --- | --- | --- |
| Blink | Chrome, Edge, Opera, Brave | Dominante en cuota |
| Gecko | Firefox | Referencia de estándares |
| WebKit | Safari, navegadores de iOS | Restricciones propias en iOS |

**En la práctica.** Safari es donde primero se rompen las cosas: pruebas ahí antes de dar por cerrado un
diseño. Y ningún dato de cuota de mercado se repite aquí sin fecha, porque cambia cada trimestre.

## Lo que la guía da por retirado

- Marcos (`frameset`, `frame`), `font`, `center`, `marquee`, `blink` y atributos de presentación.
- Applets de Java, Flash, Silverlight y chooser de plugins.
- Tablas para maquetar y `spacer` con imágenes transparentes.
- XHTML como camino nuevo.
- SOAP como opción por defecto para una API (interfaz de programación de aplicaciones) nueva.
- TLS 1.0 y 1.1, SSL (capa de conexión segura) en cualquier versión, y contraseñas con hash simple (MD5, SHA-1 sin sal).

## Fuentes

- W3C: recomendaciones y estado de WCAG `[comprobar enlace]`.
- WHATWG: HTML Living Standard.
- ETSI y CEN: EN 301 549.
- BOE (Boletín Oficial del Estado): Real Decreto 1112/2018, Ley Orgánica 3/2018, Ley 34/2002.
- IETF (grupo de ingeniería de Internet): RFC 9110 a 9114, RFC 8446, RFC 8996, RFC 6749, RFC 7519, RFC 8259.
- ISO/IEC: 9075:2023.

---
[Volver a la portada del proyecto](../README.md) · [Índice general](README.md)
