# Joga no Clique

Portal brasileiro de jogos online gratuitos. **Slogan:** Clicou, jogou, se divertiu.

Fase 2: 500 jogos reais do GameMonetize, validados (os 20 originais primeiro).
**Nada foi publicado ainda** — publicação só após aprovação da prévia pelo dono.

## Stack e arquitetura

- React + TypeScript + Vite + Tailwind CSS (build minificado pelo Vite).
- Catálogo tipado em `src/data/games.json` (schema em `src/catalog.ts`):
  `id, slug, title, descriptionPt, instructionsPt, source, sourceCategory, tags,
  categories[], embedUrl, thumbUrl, width, height, status, featured, feedOrder,
  validatedAt, embedHttpStatus, thumbHttpStatus` — pronto para 500 → 10.000+ jogos.
- Rotas: `/`, `/categoria/<slug>/` (20 categorias), `/jogo/<slug>/`, `/favoritos`,
  `/admin`, `/sobre`, `/contato`, `/privacidade`, `/cookies`, `/termos`.
- **Prerender/SSG** (`scripts/prerender.mjs`, roda no `npm run build`): gera HTML
  estático por rota com title/meta únicos, H1, canonical, Open Graph, JSON-LD
  (WebSite/CollectionPage/VideoGame), conteúdo de fallback para crawlers,
  `sitemap.xml` automático e `robots.txt`. Categorias sem jogos, `/admin` e
  `/favoritos` são `noindex` e ficam fora do sitemap (nunca indexar página vazia).
  Fase 2: **526 URLs públicas indexáveis** (1 home + 20 categorias com jogos +
  500 jogos + 5 institucionais); 528 arquivos `index.html` no total.
- Performance: iframe do jogo só carrega após clique em "Jogar agora";
  imagens com `loading="lazy"`/`decoding="async"` e dimensões declaradas;
  `public/_headers` com cache imutável de assets (Cloudflare Pages).
- Segurança: allowlist de embed (`html5.gamemonetize.co` / `*.gamemonetize.com`),
  iframe com `sandbox` + `allow` restritos, nenhuma chave de API no código,
  nenhuma senha de admin no código.

## Jogos — GameMonetize (fonte oficial)

- Site: https://gamemonetize.com/ · Publishers: https://gamemonetize.com/publishers
  (página oficial anuncia 38.854+ jogos, 45% de revenue share, Net 30,
  pagamento PayPal/USDT — confirmar condições atuais no cadastro).
- Feed: `https://rss.gamemonetize.com/rssfeed.php`
- **Parâmetros confirmados empiricamente no feed em 2026-12-08:**
  - `format=json` — obrigatório (sem ele a resposta vem vazia);
  - `category=<Categoria|All>` — filtra (ex.: `Racing`, `Soccer`, `Action`);
  - `type=html5` — aceito;
  - `amount=N` — retorna N+1 itens;
  - `page` e `num` foram testados e **não paginam** neste feed. Para escalar,
    importe por categoria e deduplique por `id` (o script de importação já faz isso).
- Embed: URL oficial do campo `url` do feed (`https://html5.gamemonetize.co/<hash>/`),
  em iframe, preservando anúncios/créditos do fornecedor. Nunca copiar arquivos dos jogos.
- **Receita exige conta de publisher** e, segundo guias da própria rede, domínio
  próprio com `ads.txt` (subdomínios gratuitos podem não ser suportados para
  receita). Nenhuma conta foi criada nesta fase.

### Validação dos 500 jogos

`node scripts/expand-catalog.mjs --target=500` → **500/500 embeds e thumbnails com HTTP 200** (640 candidatos validados, 0 falhas)
(ver `VALIDATION.json` / `VALIDATION.md`). Isso confirma que as URLs oficiais
respondem; a jogabilidade final deve ser confirmada pelo dono na prévia
(celular + computador) antes da publicação definitiva.

### Expandir para 500 e depois 10.000+

```bash
npm run import:games -- --amount=500            # staging a partir do feed oficial
npm run import:games -- --amount=10000 --category=All
```

O import grava em `src/data/staging.json` (ignorado pelo git). Antes de promover
ao catálogo: deduplicar, traduzir descrições para PT-BR, mapear categorias,
rodar `validate:games` no lote, aprovar manualmente uma amostra e só então
mesclar em `src/data/games.json` e rebuildar (prerender + sitemap regeneram
sozinhos; para 10k+, dividir o sitemap em índice — passo documentado, ainda
não necessário com 20 jogos).

## Admin (`/admin`, noindex)

Prévia local, **sem dados fictícios**: partidas iniciadas, mais acessados e
categorias populares vêm dos cliques reais neste navegador (rotulados por
fonte); visitantes hoje/7d/30d/total e permanência aparecem como aguardando
GA4/Search Console. Permite buscar, ativar/desativar, destacar, adicionar
(com validação de domínio do embed) e remover jogos locais.
**Produção:** proteger com autenticação do dono antes de expor — opções
gratuitas: Cloudflare Access + D1, ou Supabase Auth + Postgres (planos free).
Nenhum cadastro foi feito.

## Monetização (preparada, NÃO ativada)

- Anúncios dentro dos embeds GameMonetize: preservados.
- AdSense: slots atrás de `VITE_ADSENSE_ENABLED=false` (`.env.example`), sem ID inventado.
- `public/ads.txt`: apenas comentários/modelo, sem publisher ID falso.
- Banner de consentimento + Privacidade/Cookies/Termos/Sobre/Contato em PT-BR.
- GA4/Search Console: placeholders por variável de ambiente (`VITE_GA4_ID`,
  `VITE_GSC_VERIFICATION`), carregados só com ID real + consentimento.

## Rodar localmente (prévia)

```bash
npm install
npm run dev        # desenvolvimento
npm run build      # tsc + vite + prerender -> dist/
npm run preview    # serve o dist/ localmente
```

## Publicação (passos exatos — executar só após aprovação da prévia)

### 1. Criar o repositório GitHub `joganoclique`
Na conta `taylorribeiroto`: New repository → nome `joganoclique` → Public →
sem README/gitignore (já existem no projeto). Depois, na pasta do projeto:

```bash
git init && git add . && git commit -m "Joga no Clique — fase 1: 20 jogos validados"
git branch -M main
git remote add origin https://github.com/taylorribeiroto/joganoclique.git
git push -u origin main
```

### 2. GitHub Pages (grátis, automático)
Settings → Pages → Source: **GitHub Actions**. O workflow
`.github/workflows/deploy.yml` já builda com `BASE_PATH=/joganoclique/` e
publica em `https://taylorribeiroto.github.io/joganoclique/`.

### 3. Cloudflare Pages (grátis, recomendado p/ domínio próprio)
Dashboard Cloudflare → Workers & Pages → Create → Pages → Connect to Git →
repo `joganoclique` → Build command `npm run build`, output `dist`,
variáveis `BASE_PATH=/` e `VITE_SITE_URL=https://joganoclique.pages.dev`.
URL gratuita resultante: `https://joganoclique.pages.dev` (se o nome estiver livre).

### 4. Domínio próprio (futuro, com autorização — é pago)
Comprar o domínio, conectar em Cloudflare Pages → Custom domains (ou GitHub
Pages → Custom domain + DNS CNAME), atualizar `VITE_SITE_URL`, rebuildar e
reenviar o sitemap no Search Console. Só então ativar contas de receita
(GameMonetize publisher + `ads.txt` real; AdSense após aprovação).

## Pendências / bloqueios conhecidos

1. Aprovação da prévia pelo dono (jogabilidade real dos 20 no celular).
2. Conta de publisher GameMonetize + domínio próprio para receita (não criados).
3. GA4 + Search Console: criar propriedades e preencher `.env` (sem IDs falsos).
4. Admin de produção: autenticação do dono (Supabase/Cloudflare Access) antes de expor.
5. Categoria "Memória" sem jogos na fase 1 (página existe, `noindex`, fora do sitemap).
6. Expansão para 500 jogos: só após validação da prévia.

## Estado atual — Grande Portal (2026-12-08)

- Domínio oficial **https://joganoclique.top** (GitHub Pages, HTTPS forçado);
  Search Console verificado com sitemap processado; GameMonetize com
  `ads.txt` VERIFIED aguardando aprovação do site.
- Catálogo expandido para **5.000 jogos reais** validados (embed+thumb
  HTTP 200) via `scripts/expand-to-5000.mjs` (antes 2.500 via
  `scripts/expand-to-2500.mjs`); 54 categorias/coleções em
  `src/data/categories.json` (fonte única p/ app e prerender), incluindo
  terror, sobrevivência, mundo aberto, caminhões, estacionamento, polícia,
  ônibus, fazenda, plataforma, dinossauros, zumbis, bicicleta, matemática,
  educativos, guerra, perseguição, pênaltis, jogos para celular (tag real
  Mobile/Android do feed) e jogos para PC fraco (critério editorial: 2D/
  hipercasual/clicker/casual sem tags 3D/WebGL/Unity).
- **Catálogo preguiçoso**: `scripts/prerender.mjs` gera `dist/data/index.json`
  (índice leve p/ listagens/busca) e `dist/data/details.json` (descrição,
  instruções, embed), buscados de forma assíncrona — o catálogo não entra
  no bundle JS inicial.
- Funcionalidades: Surpreenda-me, Jogo do dia (determinístico por data),
  denunciar problema (registro local + admin; sem backend), filtros por
  dispositivo (celular/PC fraco), PWA instalável (`manifest.webmanifest` +
  `sw.js`, cache básico, sem interceptar embeds de terceiros).
- GA4: Measurement ID público definido no workflow de deploy
  (`VITE_GA_ID`); a tag só carrega após consentimento. Eventos: page_view
  manual, inicio_jogo, favorito, pesquisa, categoria, compartilhamento,
  surpreenda_me, denuncia_jogo.
- Atualização periódica: `.github/workflows/catalog-check.yml` valida
  semanalmente embed+thumb de todos os jogos e o build; falha se os
  quebrados passarem de 2% (não altera nem publica nada sozinho).
- Auditoria SEO local: `node scripts/audit-seo.mjs` após o build (títulos/
  descrições únicos, canonicals, links internos, sitemap). Sitemap único
  até 5.000 URLs; acima disso o prerender gera índice + partes.
- Limitações honestas: admin continua prévia local sem autenticação de
  produção; denúncias e estatísticas locais não substituem backend/GA4;
  Lighthouse não executado neste ambiente.


## Perfil do jogador (dados locais)

`/perfil`: nome/apelido, favoritos, histórico/continue jogando, partidas e
tempo por jogo, categorias preferidas e pesquisas recentes — tudo em
localStorage versionado (`jnc:player`, v2) com migração automática das
chaves antigas (`jnc:favorites`/`jnc:recent`/`jnc:plays`, mantidas
sincronizadas). Autosave ao jogar/favoritar/pesquisar; exportar/importar
backup JSON; apagar dados com confirmação. Sem conta: os dados vivem só
neste aparelho (a UI diz isso honestamente).

### Sincronização futura (Supabase, não implementada)

Para sincronizar entre aparelhos sem custo inicial: Supabase Auth (e-mail/
Google, plano free) + tabela `player_profiles (user_id uuid PK, profile
jsonb, updated_at timestamptz)` com RLS `auth.uid() = user_id`. O cliente
faria login opcional, push do perfil local ao alterar (debounce) e merge
na entrada (união de favoritos, stats somadas/máximas, nome mais recente).
Só ativar com projeto real e chaves públicas (anon key + RLS); nunca
service_role no cliente. Até lá, nenhuma conta falsa é oferecida.

## Curadoria Top Portal (Seleção da casa)

`npm run curate:top` (`scripts/curate-top-portal.mjs`, reproduzível):
pontua os jogos com critérios editoriais transparentes (destaques/famosos,
descrição e controles completos, mobile declarado, resolução, título
legível, categorias fortes; penalidade por repetição de género) e elege o
**Top 200 — Escolhas do editor** (`editorRank`, coleção
`/categoria/melhores-jogos/`). Não é ranking de audiência/popularidade:
não temos dados por jogo. A home lidera com a seleção, o Jogo do Dia sai
dela e categorias/secções ordenam curados primeiro. Jogos fora do Top 200
mantêm URL e continuam no catálogo — só saem dos destaques.

Coleções de cauda longa (só com ≥12 jogos reais por título/tags/categorias):
sinuca, mahjong, paciência, obby, tiro 3D, futebol 2 jogadores, dois
jogadores no mesmo teclado (WASD+setas nas instruções), vestir, princesa,
colorir, cozinhar e jogos leves (top 200 leves por pontuação). Xadrez (3),
damas (4) e cobrinha (11) ficaram de fora por não atingirem o mínimo.

Top 200 ganham dicas por género e FAQ curta (derivadas de
categoria/controles do feed, sem mecânicas inventadas) com JSON-LD FAQPage.

Retenção local no perfil: conquistas, sequência diária, Jogo do Dia
registado, desafio semanal e ranking pessoal — tudo de dados reais do
aparelho (`playDays`/`dailyGameDays` no perfil, poda de 90 dias).

## Guias editoriais (/guias/)

Índice `/guias/` + guias indexáveis por busca específica (carros para
celular, dois jogadores no mesmo teclado, PC fraco, maquiagem,
estacionamento, terror, futebol, crianças, corrida, melhores jogos).
Fonte única: `src/data/guides.json` (texto PT original, dicas, FAQ,
categorias do tema). A lista de jogos é real, gerada do catálogo com
Escolhas do editor primeiro (preferência mobile/leve quando o guia pede).
Schema Article + ItemList + FAQPage + BreadcrumbList no prerender;
eventos GA4 `guia_visto`, `guia_clique`, `guia_clique_jogo`,
`guia_clique_categoria` (só com consentimento).

## Checklist semanal de constância

- [ ] Search Console: páginas indexadas, impressões/cliques, termos novos;
      pedir indexação das páginas prioritárias respeitando a quota diária.
- [ ] GA4: visitantes, partidas iniciadas (`inicio_jogo`), guias vistos e
      cliques a partir dos guias, favoritos, pesquisas sem resultado.
- [ ] Catálogo: `node scripts/audit-catalog.mjs` e validação de embeds;
      substituir jogos quebrados, nunca inventar substitutos.
- [ ] Curadoria: rever Top 200 (`npm run curate:top`) após expansões.
- [ ] SEO técnico: build + `node scripts/audit-seo.mjs` (0 links
      quebrados, canonicals no domínio oficial, sitemap coerente).
- [ ] GameMonetize: estado de aprovação/pagamento no painel oficial.
- [ ] Publicar só com deploy verde e verificação da URL ao vivo
      (home, uma categoria, um guia, um jogo) em tamanho de telemóvel.

## Curadoria de títulos e Vida de Craque (2026-12-09)
- Regras: nome lixo/genérico ganha nome PT descritivo (URL preservada); CAIXA ALTA vira Title Case preservando siglas; espaços/repetições limpos (`scripts/clean-titles.mjs`). Nomes próprios conhecidos mantidos para busca. Cards mostram categoria + selos Celular/Leve reais; sem avaliação inventada.
- **Vida de Craque** (`/jogo/vida-de-craque/`): jogo original em canvas (`src/vida-de-craque.tsx`), 5 fases de pênaltis, recorde local, destaque na home e busca.
- Prioridades seguintes: importar sinuca real, enriquecer guias, medir CWV/Lighthouse real, backend de avaliações só com dados reais.
