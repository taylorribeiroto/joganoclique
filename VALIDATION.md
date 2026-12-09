# Validação dos 500 jogos — Joga no Clique

Data: 2026-12-08 · Método: requisição HTTP real (HEAD; GET leve quando o embed recusa HEAD) a cada URL oficial de embed e thumbnail do feed GameMonetize, via `scripts/expand-catalog.mjs`.

**Resultado: 500/500 jogos com embed e imagem respondendo (HTTP 200).**
Foram validados 640 candidatos novos + os 20 originais; 0 falharam, por isso
nenhum precisou de substituição. Os 20 jogos originais mantêm-se primeiro,
com os mesmos destaques. Detalhe jogo a jogo em `VALIDATION.json`.

## Distribuição por categoria (um jogo pode estar em várias)

| Categoria | Jogos |
|---|---|
| carros | 125 |
| motos | 40 |
| corrida | 116 |
| futebol | 85 |
| esportes | 126 |
| acao | 178 |
| aventura | 141 |
| tiro | 108 |
| estrategia | 80 |
| cartas | 34 |
| memoria | 14 |
| quebra-cabeca | 124 |
| raciocinio | 163 |
| construcao | 57 |
| simuladores | 98 |
| jogos-3d | 214 |
| infantis | 106 |
| dois-jogadores | 84 |
| multiplayer | 98 |
| classicos | 106 |

Observação honesta: HTTP 200 confirma que o embed oficial responde; a
jogabilidade final (toque, tela cheia, anúncios) deve ser confirmada em
celular real. Descrições PT-BR dos jogos novos são geradas a partir de
título/categoria (sem funcionalidades inventadas); os textos originais do
feed ficam preservados em `descriptionOriginal`/`instructionsOriginal`.

## Expansão temática — maquiagem, moda e corrida infinita (2026-12-08)

Via `scripts/add-themed-games.mjs --target=100` (feed oficial GameMonetize,
categorias Girls/Arcade/Hypercasual/3D/Racing/All, seleção por palavras-chave
makeup/makeover/salon/beauty, fashion/dress up/outfit, subway/surfer/endless
runner/parkour): **+100 jogos novos validados** (32 maquiagem, 38 moda,
30 corrida infinita), 150 candidatos validados, 0 falhas. Novas categorias
`maquiagem` (44 jogos no total) e `moda` (67), incluindo 2 jogos existentes
recategorizados pelo título. Catálogo final: **600 jogos**.

## Expansão para 1000 jogos — meninas, crianças e equilíbrio (2026-12-08)

Via `scripts/expand-to-1000.mjs --target=1000` (feed oficial GameMonetize,
pool de 8.268 jogos de 18 categorias, Girls reforçado): **+400 jogos novos
validados** — 130 de menina (maquiagem/moda/vestir/princesas), 90 de
crianças (infantis) e 180 de equilíbrio pelas restantes categorias.
580 candidatos validados (embed + thumbnail), 1 falhou e foi substituído
pela reserva validada. Sem duplicados de id, slug, thumbnail ou título.
Catálogo final: **1000 jogos**, todos com embed e imagem HTTP 200.
Categorias em destaque após a expansão: infantis 432, moda 219,
maquiagem 148. Build com 1028 URLs prerenderizadas indexáveis
(1 home + 22 categorias + 1000 jogos + 5 institucionais), sitemap com
1028 locs, JS principal 406 KB gzip.

## Expansão para 2500 jogos — Grande Portal (2026-12-08)

Via `scripts/expand-to-2500.mjs --target=2500` (feed oficial GameMonetize,
pool de 14.304 jogos de 18 categorias, 13.376 candidatos novos):
**+1.500 jogos novos validados**; 1.800 candidatos validados
(embed + thumbnail), 1.597 válidos, 203 falharam e foram substituídos pela
reserva validada. Sem duplicados de id, slug, thumbnail ou título.
498 jogos existentes recategorizados nas novas categorias estratégicas.
Catálogo final: **2.500 jogos**, todos com embed e imagem HTTP 200/206.

Novas categorias/coleções (todas ≥12 jogos): terror 132, sobrevivência 216,
mundo aberto 30, caminhões 186, estacionamento 166, polícia 76, ônibus 51,
fazenda 107, plataforma 133, dinossauros 72, zumbis 222, bicicleta 43,
matemática 101, educativos 228, guerra 242, perseguição 13, pênaltis 29,
jogos para celular 500 (tag real Mobile/Android), jogos para PC fraco 638
(critério editorial 2D/hipercasual/clicker/casual sem 3D/WebGL/Unity).
Total: 41 categorias com jogos.

Build: 2.548 URLs prerenderizadas indexáveis (1 home + 41 categorias +
2.500 jogos + 6 institucionais), sitemap com 2.548 locs, auditoria SEO
(`scripts/audit-seo.mjs`) com títulos/descrições únicos, canonicals no
domínio oficial e 0 links internos quebrados em 37.127 verificados.
JS inicial ~99 KB gzip (catálogo preguiçoso em `dist/data/*.json`).

## Expansão para 5000 jogos (2026-12-09)

Via `scripts/expand-to-5000.mjs --target=5000` (feed oficial GameMonetize,
pool de 21.970 jogos de 18 categorias, 19.468 candidatos novos):
**+2.500 jogos novos validados**; 3.200 candidatos validados
(embed + thumbnail HTTP), 3.149 válidos, 51 falharam e foram substituídos
pela reserva validada. Sem duplicados de id, slug, thumbnail, embed ou
título normalizado (auditoria `scripts/audit-catalog.mjs`: OK). Jogos
existentes intocados: URLs, curadoria Top 200 e famosos preservados.
Catálogo final: **5.000 jogos**, 54 categorias/coleções, todas com jogos.

Performance: JS inicial inalterado (~116 KB gzip total); índice do
catálogo em formato compacto v2 (tuplos + dicionário de categorias) em
`dist/data/index.json`. Sitemap dividido automaticamente acima de 5.000
URLs (índice + partes). Build: 5.062 URLs indexáveis.
