// Mesma regra de slug usada nos scripts de importação do catálogo. Compartilhada
// pelo build (prerender → data/index.json) e pelo app, para o índice não
// precisar carregar o slug de cada jogo quando ele é derivável do título.
export const slugifyTitle = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'jogo'
