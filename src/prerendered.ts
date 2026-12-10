// Captura o HTML pré-gerado (SSG, scripts/prerender.mjs) de #root ANTES de o
// React montar. Enquanto o catálogo (data/index.json) não chega, o App mostra
// esse mesmo conteúdo real em vez de um esqueleto "Carregando…", então quem
// abre uma página vê o conteúdo de verdade durante o carregamento.
// Não usamos hydrateRoot: o HTML do SSG é uma versão simplificada para
// buscadores e NÃO é idêntico ao que o React renderiza (hydrate daria erro de
// mismatch). Este módulo precisa ser importado antes do createRoot().
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
const root = typeof document !== 'undefined' ? document.getElementById('root') : null
const norm = (p: string) => p.replace(/\/+$/, '') || '/'

export const PRERENDERED = {
  path: typeof location !== 'undefined' ? norm(location.pathname.replace(BASE, '') || '/') : '',
  // Só em produção (build prerenderizado); no `vite dev` o #root vem vazio.
  html: root && root.childElementCount > 0 ? root.innerHTML : '',
  // Apenas os cards de jogo (<article>…</article>), para a grade de categorias.
  cards: root ? Array.from(root.querySelectorAll('article')).map(a => a.outerHTML).join('') : '',
}
