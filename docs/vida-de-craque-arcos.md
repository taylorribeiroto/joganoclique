# Vida de Craque: nova carreira e histórias de temporada

Atualização para o código do PR #107. O pacote inclui os arquivos inteiros, com a estrutura de pastas do repositório. O mapa de alterações vem primeiro, seguido do código-fonte. Não inclui credenciais, configurações de conta nem arquivos produzidos por compilação.

## Mapa de implementação

| Arquivo | Mudança |
| --- | --- |
| `career-balance.ts` | Pesos, intervalos, metas de aparição e limites da campanha. Mantém os parâmetros de medicina, finanças e imprensa em blocos separados. |
| `season-arc-schedule.ts` | Seleção determinística por carreira/temporada; validação e recibos persistidos de arcos escolhidos. |
| `rapid-season.ts` | Escolhe um arco no espaço da decisão pessoal, preservando abertura, lance em campo e compromissos já existentes do Rápido. |
| `engine.ts` | Liga arcos ao motor, antes/depois de escolhas, mercado e medicina; valida saves e registra efeitos reais. |
| `professional-career.ts` | Usa blocos já existentes do calendário Profissional para trocar cenas rotineiras por uma história elegível. |
| `press-facts.ts`, `decision-presentation.ts` | Consequências da escolha usam valores do estado confirmado, incluindo vínculos, salário e potencial. |
| `local-career-save.ts`, `VidaDeCraque.tsx`, `ProfessionalCareer.tsx`, `GameCover.tsx`, `CareerFinishActions.tsx`, `career-finish-actions.css` | Separam legado concluído de carreira retomável. Novos comandos de navegação e confirmação antes de substituir uma carreira em andamento. |
| `life-career.ts`, `life-events.ts`, `family-events.ts`, `family-balance.ts` | Histórias da família com personagens nomeados, condições e custos; persistem causa e resultados. |
| `celebrity-events.ts`, `celebrity-world.ts` | Fama, convites, polêmicas, traços formados por escolhas, romance e repercussão no Radar de Cena. |
| `injury-care.ts`, `story-football.ts`, `career-evolution.ts` | Diagnósticos, calendário de lesões, risco contextual, afastamento, decisões médicas e efeitos no potencial. |
| `life-finance.ts` e Finanças | Patrimônio em BRL; imposto, gastos fixos, investimentos, custos de decisões e extrato por temporada. |
| Testes `scripts/vida-*.test.mjs` | Regressão de retomada e auditoria de arcos em carreiras completas. |

| `professional-arc-events.ts`, `ContractDesk.tsx`, `contract-desk.css` | Pedir aumento em Contratos, contraproposta, forçar saída com multa e abertura de possíveis ofertas, disputa por minutos, capitania e continuidade de conflitos. |
| `CareerLifeScreens.tsx`, `career-life-screens.css` | Extrato filtrado por temporada e filhos nomeados na aba Relacionamentos. |
| `ConsequenceNews.tsx` | Mantém o efeito do novo salário visível no retorno da negociação. |
| `press-pacing.ts` | Preserva publicações esportivas no idioma do veículo; não transforma casamento privado em notícia. |
| `professional-routines.ts`, `variety-life.ts` | Mantêm rotinas distintas perto dos limites e impedem um atalho de casamento que pulava o noivado. |
| `finance-stories.ts` | Dez cenários financeiros autorais, incluindo dívida, despesas jurídicas e negócios que podem perder dinheiro. |
| `scripts/listar-vida-novos-eventos.mjs`, `docs/vida-de-craque-eventos.md` | Catálogo dos acontecimentos e das opções, gerado do código, com os efeitos-base. |

## Como o sorteio funciona

1. A mesma semente e a mesma temporada produzem a mesma cena elegível após recarregar. Ver a cena não conta como participar: o recibo só é gravado quando a escolha é aplicada.
2. A seleção considera idade, clube, papel no elenco, desempenho, fama, histórico público, vínculos e histórico de ocorrências. Metas atrasadas sobem na fila, conflitos e consequências têm continuidade, e a mesma cena não volta na próxima decisão.
3. Ajuste `CAREER_ARC_BALANCE.arcs`: `min` é a meta, `first` a primeira janela, `interval` o espaço mínimo, `deadline` o ponto em que o atraso fica mais urgente, `weight` o peso inicial. Os limites e gatilhos da vida pública e de lesões ficam em seus próprios blocos da configuração.
4. No Rápido, a história toma a vaga pessoal da temporada. Não há uma segunda jornada obrigatória para cada arco nem mudança na duração do calendário. Decisões médicas só aparecem quando fazem parte de uma recuperação real.
5. Uma meta não inventa um conflito, fama mundial, uma lesão passada ou um relacionamento aceito. A aposentadoria antecipada e as escolhas que fecham um caminho podem deixar cenas de fora. O estado segue elegível ou inelegível pelas escolhas e pelo contexto da carreira.

## Dados salvos

- `seasonArcs.played[]`: tipo de arco, ID da cena, temporada e tipo. Saves antigos podem não ter o bloco; os outros históricos não são reescritos.
- `life.family` e `life.people`: relação, residência, filhos, fases e histórico; personagens nomeados mantêm vínculos próprios.
- `publicLife`: exposição, seguidores, engajamento, histórias, estado de romances e reputação comercial. A cobertura do Radar vem desses fatos. Privacidade da cena e publicação são diferentes.
- `recovery`: tipo e gravidade da lesão, previsão de afastamento e abordagem. Os jogos perdidos alimentam o calendário e as estatísticas, não são apenas cosméticos.
- `finance` e `money`: extrato, investimentos, bens/dívidas e caixa. A moeda-base é BRL; referências internacionais não criam outro saldo.
- Save local retomável e último legado têm finalidades distintas; o legado continua disponível sem roubar o lugar de uma nova jornada.

## Conferências

No Rápido, use o menu de opções para tentar iniciar outra vez, com uma carreira ativa e após a aposentadoria. Veja também o último legado na capa. Em Contratos, o reajuste não avança o calendário. Em Finanças, troque a temporada para conferir as entradas e saídas. No Radar de Cena, os filtros separam romance e polêmica.

Testes do motor: `node --experimental-strip-types --test scripts/vida-de-craque.test.mjs`. Para repetir a auditoria: `VIDA_ARC_REPORT=1 VIDA_ARC_CAREERS=120 node --experimental-strip-types --test scripts/vida-season-arcs.test.mjs`. O comparativo de lesões e jogos perdidos inclui o Profissional via `node --experimental-strip-types scripts/audit-vida-health.mjs`.

Idioma das matérias esportivas continua sendo o definido para aquele jornal. Não há nova tabela da liga. Não há alteração no login, anúncios, analytics, URL ou regras do banco.
