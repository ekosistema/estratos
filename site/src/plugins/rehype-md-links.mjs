// Convierte los enlaces relativos a .md en rutas del sitio: a/b/Y.md#x -> /a/b/Y/#x
import path from 'node:path';

export default function rehypeMdLinks({ content }) {
  const visit = (node, fn) => {
    fn(node);
    (node.children || []).forEach((c) => visit(c, fn));
  };
  return (tree, file) => {
    const from = path.dirname(file.path);
    visit(tree, (node) => {
      if (node.type !== 'element' || node.tagName !== 'a') return;
      const href = node.properties?.href;
      if (typeof href !== 'string' || /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('#')) return;
      const [target, frag] = href.split('#');
      if (/(^|\/)LICENSE(-CODE)?$/.test(target)) { node.properties.href = '/' + path.basename(target) + '.txt'; return; }
      if (!target.endsWith('.md')) return;
      const abs = path.resolve(from, target);
      let rel = path.relative(content, abs).split(path.sep).join('/').replace(/\.md$/, '');
      rel = rel.replace(/(^|\/)README$/, '');
      node.properties.href = '/' + (rel ? rel + '/' : '') + (frag ? '#' + frag : '');
    });
  };
}
