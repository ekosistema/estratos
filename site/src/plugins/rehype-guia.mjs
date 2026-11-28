// Ajustes de presentación del Markdown: avisos tipo GitHub ([!NOTE], [!TIP]...), tablas con
// desplazamiento propio y enlaces externos con rel seguro.
const AVISOS = {
  NOTE: 'Nota',
  TIP: 'Consejo',
  IMPORTANT: 'Importante',
  WARNING: 'Atención',
  CAUTION: 'Precaución',
};

const el = (tagName, className, children = []) => ({
  type: 'element',
  tagName,
  properties: { className: [].concat(className) },
  children,
});

function visit(node, parent, fn) {
  fn(node, parent);
  if (node.children) [...node.children].forEach((c) => visit(c, node, fn));
}

export default function rehypeGuia() {
  return (tree) => {
    visit(tree, null, (node, parent) => {
      if (node.type !== 'element' || !parent) return;
      const idx = parent.children.indexOf(node);

      if (node.tagName === 'blockquote') {
        const p = node.children.find((c) => c.type === 'element' && c.tagName === 'p');
        const first = p?.children?.[0];
        const m = first?.type === 'text' && /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i.exec(first.value);
        if (m) {
          const tipo = m[1].toUpperCase();
          first.value = first.value.slice(m[0].length);
          if (!first.value) p.children.shift();
          parent.children[idx] = {
            type: 'element',
            tagName: 'aside',
            properties: { className: ['aviso', `aviso-${tipo.toLowerCase()}`], role: 'note' },
            children: [
              el('p', 'aviso-titulo', [{ type: 'text', value: AVISOS[tipo] }]),
              ...node.children.filter((c) => !(c.type === 'text' && !c.value.trim())),
            ],
          };
        }
      }

      if (node.tagName === 'table') {
        parent.children[idx] = el('div', 'tabla', [node]);
      }

      if (node.tagName === 'a') {
        const href = node.properties?.href;
        if (typeof href === 'string' && /^https?:/i.test(href)) {
          node.properties.rel = ['noopener'];
          node.properties['data-externo'] = '';
        }
      }
    });
  };
}
