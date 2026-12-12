import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import rehypeMdLinks from './src/plugins/rehype-md-links.mjs';
import rehypeGuia from './src/plugins/rehype-guia.mjs';
import rehypeRespuestas from './src/plugins/rehype-respuestas.mjs';
import { SITE } from './site.config.mjs';

const CONTENT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'src/content');

export default defineConfig({
  site: SITE.url,
  base: '/',
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true,
  markdown: {
    rehypePlugins: [[rehypeMdLinks, { content: CONTENT }], rehypeRespuestas, rehypeGuia],
    shikiConfig: { theme: 'github-dark-default' },
  },
});
