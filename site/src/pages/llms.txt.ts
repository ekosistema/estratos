import { nav } from '../lib/nav.mjs';
import { SITE } from '../../site.config.mjs';

// Resumen estructurado para modelos de lenguaje (convención llms.txt).
export function GET() {
  const l = (url: string, t: string, d = '') => `- [${t}](${SITE.url}${url})${d ? `: ${d}` : ''}`;
  const L: string[] = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    'Contenido en español de España, bajo licencia CC BY-SA 4.0 (texto) y MIT (código). Cada unidad tiene siete piezas: resumen conceptual, resumen técnico, casos prácticos, autoevaluación, tarjetas de repaso, audioapuntes y guía de laboratorio. No es un material oficial. Proyecto de CeleroLab (https://celerolab.com).',
    '',
    '## Para empezar',
    l('/00_Indice/Ruta_de_aprendizaje/', 'Ruta de aprendizaje', 'treinta y nueve semanas, cinco sesiones de 90 minutos por semana'),
    l('/00_Indice/Referencia_rapida/', 'Referencia rápida', 'etiquetas, selectores, estados HTTP, SQL y comandos'),
    l('/00_Indice/Glosario/', 'Glosario', 'términos y siglas'),
    l('/00_Indice/Mapa_de_conceptos/', 'Mapa de conceptos'),
    l('/00_Indice/Vigencia_normativa/', 'Vigencia normativa', 'qué norma está vigente y cuál retirada'),
    l('/preguntas-frecuentes/', 'Preguntas frecuentes', 'procedencia, relación con el BOE y los reales decretos, alcance, licencia y vigencia'),
  ];
  for (const g of nav.filter((x) => ['cliente', 'servidor', 'implantacion'].includes(x.clave))) {
    L.push('', `## ${g.titulo}`);
    for (const u of g.unidades) L.push(l(u.url!, u.titulo, u.descripcion));
  }
  L.push('', '## Opcional', l('/04_Empleabilidad/Proyecto_Integrador/', 'Proyecto integrador', 'del recorrido completo, de la idea al despliegue'), l('/05_Audioapuntes/', 'Audioapuntes', 'catorce guiones en prosa para repasar escuchando'), l('/CONTRIBUTING/', 'Cómo contribuir'), l('/privacidad/', 'Privacidad', 'sin cookies ni analítica'), '');
  return new Response(L.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
