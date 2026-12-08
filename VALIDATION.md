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
