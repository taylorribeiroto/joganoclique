# Economia do Vida de Craque

O jogo usa valores **fictícios em reais (R$)**. Bases públicas orientam ordens de grandeza e diferenças entre mercados. O jogo não consulta contratos reais nem converte moedas em tempo real. Nenhum número gerado é informação salarial de um clube ou jogador real.

## O que cada valor significa

- **Valor de mercado:** estimativa esportiva. Parte da idade de entrada e da vitrine da base, não do salário. Depois acompanha o geral, o momento da carreira, a produção ajustada à posição, os minutos, o nível da liga, a reputação e o histórico na seleção. Lesões, declínio, indisciplina e rebaixamento podem reduzir o valor. Um título não equivale a um salto de preço automático. O histórico é atualizado entre temporadas, com variação gradual.
- **Taxa entre clubes:** quanto a equipe interessada oferece pela transferência. O tempo restante de contrato e a capacidade do destino mudam a proposta. O jogo zera a taxa de uma transferência livre, de um empréstimo simples ou de uma renovação. Taxa não entra no caixa pessoal.
- **Salário mensal:** remuneração do contrato ao longo do tempo. O motor combina liga, porte do clube, idade, desempenho, representante e função prevista. Jogador Designado (DP) é uma proposta excepcional na MLS, não a remuneração padrão da liga.
- **Luvas:** bônus bruto da assinatura. Podem compensar uma transferência livre. O caixa pessoal recebe apenas o bônus líquido da comissão simulada ao assinar, além dos salários conforme a temporada. Valor de mercado e taxa não são dinheiro disponível.

Uma carreira nova começa com caixa zero, remuneração de base simbólica e valor de mercado próprio. Em um save anterior, salário aceito, caixa, valor já registrado, histórico e propostas já abertas não são recalculados. A nova economia começa com as próximas avaliações ou ofertas.

## Ordens de grandeza no jogo

Exemplos controlados com jogador e semente definidos. Não são previsões nem contratos reais:

| Proposta simulada | Salário mensal | Luvas brutas | Taxa ao clube |
|---|---:|---:|---:|
| Série B, profissional titular/disputando vaga | R$ 24.800 | R$ 51 mil | R$ 15,6 mi |
| Série A, profissional em boa fase | R$ 142 mil | R$ 292 mil | R$ 30,2 mi |
| Catar, veterano de destaque | R$ 492 mil | R$ 1,14 mi | R$ 34,8 mi |
| Arábia Saudita, veterano de destaque em clube de ponta | R$ 1,11 mi | R$ 2,57 mi | R$ 34,8 mi |
| MLS, veterano em proposta regular | R$ 229 mil | R$ 531 mil | R$ 25,5 mi |
| MLS, mesmo veterano em proposta excepcional DP | R$ 1,18 mi | R$ 2,73 mi | R$ 34,8 mi |

A tabela mantém, de propósito, o valor de mercado fictício em R$ 17 mi e dois anos de vínculo. Jogadores com poucas partidas, jovens sem sequência e veteranos em baixa geram números menores. Em fim de contrato, a coluna de taxa seria zero. Tetos são controles de equilíbrio, e não regras das ligas.

## Referências de calibração

- [FIFA, janela internacional de meio de 2026](https://inside.fifa.com/transfer-system/media-releases/world-cup-2026-impact-mid-year-transfer-window): mais de 12.500 transferências internacionais masculinas e mais de US$ 9,89 bilhões em taxas totais. Inglaterra e as principais ligas europeias responderam por uma grande parcela. São **taxas agregadas**, não salários; o conjunto também inclui transferências sem taxa.
- [UEFA, European Club Talent and Competition Landscape 2026](https://ectcl.uefa.com/2026/): o relatório indica forte investimento europeu em jogadores de até 23 anos. O modelo reflete maior potencial de valorização no começo da carreira, sem presumir que todo jovem tenha preço alto.
- [Flamengo, demonstrações do primeiro trimestre de 2026](https://www.flamengo.com.br/noticias/institucional/flamengo-divulga-demonstracoes-financeiras-do-primeiro-trimestre-de-2026) e [detalhes, p. 6](https://images.flamengo.com.br/public/arquivos/transparencia/19/1777579037016.pdf#page=6): vendas relevantes divulgadas de R$ 6,2 mi, R$ 10,7 mi e R$ 25,6 mi. São negócios específicos de um clube grande, não médias da Série A ou da Série B.
- [MLSPA, Salary Guide de outubro de 2026](https://www.mlsplayers.org/salary-guide): salários-base são anuais em dólares e a compensação garantida inclui bônus garantidos anualizados. O guia mostra diferenças grandes entre categorias de jogador.
- [MLS, regras de elenco de 2026](https://www.mlssoccer.com/about/roster-rules-and-regulations): o DP tem tratamento especial da parcela que onera o orçamento do elenco. O limite de impacto no orçamento não é o salário máximo do atleta. O simulador usa esse princípio, não o regulamento de orçamento completo.

## Janela intermediária e rivalidade

A [CBF publica separadamente as janelas de registro da Série A e da Série B](https://www.cbf.com.br/a-cbf/drt/janela-de-transferencia). O jogo simula um contato na janela intermediária sem fixar datas reais em cada temporada fictícia. A lista de confrontos inclui o [Clássico dos Milhões](https://www.flamengo.com.br/flamengo/noticias/futebol/vasco-x-flamengo-informacoes-sobre-o-classico-dos-milhoes-pelo-brasileirao), o [Derby Paulista](https://www.palmeiras.com.br/lightbox_galeria/trofeu-derby/) e os [dérbis da LaLiga](https://www.laliga.com/partidazos). Um confronto só pode gerar proposta quando os dois clubes constam na mesma liga e país do catálogo. Sem troca, o segundo turno continua no clube atual. Com transferência, o jogo não reconta as partidas: soma os números dos dois turnos e separa seis meses de salário por clube.
