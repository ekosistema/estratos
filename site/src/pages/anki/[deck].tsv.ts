import { mazos } from '../../data/anki.mjs';

export function getStaticPaths() {
  return mazos().map((m) => ({ params: { deck: m.slug }, props: { texto: m.texto } }));
}

export function GET({ props }: { props: { texto: string } }) {
  return new Response(props.texto, { headers: { 'Content-Type': 'text/tab-separated-values; charset=utf-8' } });
}
