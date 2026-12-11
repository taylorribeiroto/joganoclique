import type {Choice} from './engine.ts'

export type FinanceStoryAction='pagar'|'familia'|'bem'|'risco'|'oportunidade'|'reservar'|'parcelar'|'quitar'
export type VentureKind='amigo'|'empresa'|'cripto'|'restaurante'|'casa-noturna'
type FinanceOption={label:string;detail:string;effects:Choice['effects'];action:FinanceStoryAction;cost?:number;coachTrust?:number;fanImpact?:number;fame?:number;audited?:boolean}
type FinanceStory={id:string;title:string;story:string;quote:number;vehicle?:VentureKind;gate?:'famous'|'debtor'|'adult'|'venture'|'family';options:readonly FinanceOption[]}
export const FINANCE_STORIES:readonly FinanceStory[]=[
 {id:'cobranca-boleto',title:'Boleto com o escudo do clube',quote:0,gate:'adult',story:'Um intermediário cobra por ingressos e uma ação de caridade. O clube não confirma a fatura no próprio sistema.',options:[
  {label:'Pedir verificação ao financeiro',detail:'Você evita o gasto e ajuda a esclarecer a cobrança, mesmo perdendo a vaga por enquanto.',effects:{disciplina:3,mental:-1},action:'reservar'},
  {label:'Pagar pela lista do intermediário',detail:'Seu acompanhante entra no evento mas você fica sem reembolso de uma cobrança não reconhecida pelo clube.',effects:{reputacao:2,mental:-3},action:'pagar',cost:.4},
 ]},
 {id:'reserva-emergencia',title:'Quem segura o caixa no mês ruim?',quote:1,gate:'adult',story:'Sua última renovação reduziu a parte garantida do salário. Você pode separar dinheiro ou manter flexibilidade.',options:[
  {label:'Separar reserva conservadora',detail:'Você reduz o dinheiro imediato para ter um investimento menos volátil.',effects:{mental:3,disciplina:2},action:'reservar',cost:1},
  {label:'Investir em um fundo oscilante',detail:'Você aceita oscilações fortes, inclusive perda, em troca da chance de render mais.',effects:{mental:-2},action:'risco',cost:1},
  {label:'Deixar o caixa disponível',detail:'Você evita comprometer seu saldo, mas pode ficar sem renda se a folha atrasar.',effects:{mental:-1},action:'pagar'},
 ]},
 {id:'negocio-empresario',vehicle:'empresa',title:'A proposta particular do empresário',quote:2,gate:'venture',story:'Seu representante traz uma empresa nova buscando sócio. O capital fica preso até o balanço e o risco depende do histórico dele e da auditoria.',options:[
  {label:'Entrar pela indicação do representante',detail:'O valor sai hoje. No fechamento, a aposta pode render ou quase zerar por golpe ou má gestão.',effects:{mental:-3,reputacao:1},action:'oportunidade',cost:1},
  {label:'Exigir auditoria antes de investir',detail:'Você paga a diligência e faz um aporte menor, com risco reduzido, não eliminado.',effects:{mental:1,disciplina:2},action:'oportunidade',cost:.65},
  {label:'Recusar e manter o contrato do agente',detail:'Seu capital fica disponível. Seu empresário perde a chance de montar o negócio com você.',effects:{mental:2,disciplina:1},action:'pagar'},
 ]},
 {id:'festa-lista-vip',title:'A conta da lista VIP',quote:1,gate:'famous',story:'Depois de um bom mês, seu grupo quer um salão fechado e pede que você banque toda a produção.',options:[
  {label:'Bancar o evento privado',detail:'A noite aumenta sua exposição e anima o grupo, mas a conta é sua e o descanso diminui.',effects:{fisico:-5,reputacao:4,mental:2},action:'pagar',cost:1,coachTrust:-2,fame:3},
  {label:'Rachar a festa e sair cedo',detail:'Você contribui com uma parte e evita se desgastar antes do treino.',effects:{fisico:-1,mental:2,reputacao:1},action:'pagar',cost:.35},
  {label:'Recusar e propor encontro em casa',detail:'Você segura o orçamento, mesmo sem aproveitar o mesmo alcance nas redes.',effects:{disciplina:3,reputacao:-1},action:'pagar'},
 ]},
 {id:'carro-parcelado',title:'Vitrine sobre quatro rodas',quote:3,gate:'famous',story:'Uma garagem oferece um carro importado em condições especiais. A entrada cabe no caixa; as prestações e os juros seguem com você mesmo se mudar de clube.',options:[
  {label:'Financiar o carro',detail:'Você recebe o bem e assume uma dívida além da entrada. Dívidas pessoais acumulam juros.',effects:{reputacao:3,mental:-2},action:'parcelar',cost:.55,fame:2},
  {label:'Comprar um modelo usado à vista',detail:'Você ganha um bem de valor menor sem assumir parcelas; todo carro perde valor com o uso.',effects:{mental:1,disciplina:2},action:'bem',cost:.42},
  {label:'Recusar e planejar a próxima renovação',detail:'Você perde um pouco de exposição, mas evita o compromisso e preserva o caixa.',effects:{disciplina:3,reputacao:-1},action:'pagar'},
 ]},
 {id:'fam-obra-acessivel',title:'A obra que a família não previu',quote:0,gate:'family',story:'A família precisa adaptar a entrada de casa. Fazer rápido reduz o transtorno, mas compromete parte da sua reserva.',options:[
  {label:'Arcar com toda a obra',detail:'O gasto entra como ajuda à família e melhora a relação, mas tira margem para outros planos.',effects:{familia:6,mental:1},action:'familia',cost:1},
  {label:'Dividir o custo com os parentes',detail:'Você ajuda sem assumir tudo. A obra pode levar um pouco mais de tempo.',effects:{familia:3,disciplina:1},action:'familia',cost:.43},
  {label:'Ajudar com o planejamento',detail:'A família precisa juntar o dinheiro, mas você acompanha a negociação com o prestador.',effects:{familia:-1,mental:-1,disciplina:1},action:'pagar'},
 ]},
 {id:'defesa-direitos-imagem',title:'Sua camisa em um anúncio não autorizado',quote:1,gate:'famous',story:'Uma marca fictícia publicou uma peça com sua imagem e o uniforme do clube. Seu acordo não inclui essa campanha.',options:[
  {label:'Contratar apoio jurídico',detail:'Você paga a defesa dos direitos de imagem e sinaliza cuidado com seus patrocinadores.',effects:{reputacao:2,mental:-2,disciplina:2},action:'pagar',cost:.85,fanImpact:1},
  {label:'Pedir correção pública e levar à diretoria',detail:'O público toma conhecimento; não há ressarcimento garantido.',effects:{reputacao:3,mental:-2},action:'pagar',fame:2,coachTrust:1},
  {label:'Pedir a retirada direto à marca',detail:'Você reduz a exposição sem abrir uma despesa jurídica nova, mas pode demorar para resolver.',effects:{mental:1,reputacao:-1},action:'pagar'},
 ]},
 {id:'renegociar-divida',title:'O telefonema do credor',quote:2,gate:'debtor',story:'As parcelas disputam espaço com as despesas do mês. Você pode amortizar a dívida pessoal ou priorizar a reserva.',options:[
  {label:'Amortizar dívida com o próprio caixa',detail:'O pagamento reduz o principal e a base dos próximos juros. Não é uma nova despesa de consumo.',effects:{mental:3,disciplina:2},action:'quitar',cost:1},
  {label:'Manter o parcelamento atual',detail:'Você guarda liquidez imediata, mas segue pagando juros sobre o restante.',effects:{mental:-2},action:'pagar'},
 ]},
 {id:'equipe-improviso',title:'Seu próprio time fora do campo',quote:2,gate:'adult',story:'Um estafe oferece logística, recuperação e imagem para a parte mais intensa da temporada. O clube já fornece um pacote básico.',options:[
  {label:'Pagar o pacote particular',detail:'A equipe ajuda com a recuperação, mas cobra mesmo se você não ganhar uma vaga.',effects:{fisico:5,mental:2},action:'pagar',cost:1,coachTrust:-1},
  {label:'Pagar só pela gestão de viagens',detail:'Você mantém a recuperação com o clube e terceiriza a agenda.',effects:{mental:2,disciplina:1},action:'pagar',cost:.3},
  {label:'Ficar com a estrutura do clube',detail:'Sem novo custo. Você preserva o vínculo com a comissão e aceita menos flexibilidade.',effects:{mental:-1,disciplina:2},action:'pagar',coachTrust:2},
 ]},
 {id:'amizade-negocio',vehicle:'amigo',title:'Um amigo precisa de um sócio',quote:1,gate:'venture',story:'Uma amizade antiga pede que você coloque dinheiro em um pequeno negócio. O contrato ainda está em rascunho.',options:[
  {label:'Investir com contrato revisado',detail:'O dinheiro fica aplicado até o balanço. A revisão não garante retorno e o negócio ainda pode dar prejuízo.',effects:{mental:1,reputacao:1},action:'oportunidade',cost:.75},
  {label:'Ajudar só com tempo e contatos',detail:'Você mantém a amizade sem comprometer capital, embora isso tome tempo fora do treino.',effects:{mental:2,disciplina:-1},action:'pagar',coachTrust:-1},
  {label:'Recusar a sociedade',detail:'Você preserva dinheiro e tempo, mas a amizade sente a recusa.',effects:{mental:-2,disciplina:2},action:'pagar'},
 ]},
 {id:'ativo-rota-digital',vehicle:'cripto',title:'A aposta no ativo digital Rota',quote:1,gate:'venture',
  story:'Seu empresário traz a proposta de um criptoativo inteiramente fictício. A cotação pode oscilar muito, e não existe rendimento garantido.',
  options:[
   {label:'Aplicar um valor maior no ativo Rota',detail:'A posição fica até o balanço e pode perder boa parte do aporte. Você aceita acompanhar uma aposta que tira foco da rotina.',effects:{mental:-4,reputacao:2},action:'oportunidade',cost:1},
   {label:'Limitar o aporte e pedir verificação',detail:'Você paga pela revisão e compromete menos caixa; isso não protege da oscilação do ativo.',effects:{disciplina:2,mental:-1},action:'oportunidade',cost:.42,audited:true},
   {label:'Recusar e preservar a reserva',detail:'Sem exposição ao ativo. Você mantém o dinheiro disponível, mas não participa de uma eventual alta.',effects:{disciplina:2,mental:1},action:'pagar'},
  ]},
 {id:'cozinha-do-bairro',vehicle:'restaurante',title:'Um restaurante perto do estádio',quote:2,gate:'venture',
  story:'Dois conhecidos querem abrir o restaurante Mesa do Bairro. O aluguel pesa se o movimento for baixo.',
  options:[
   {label:'Virar sócio e usar seu nome na inauguração',detail:'A divulgação aproxima você da torcida, mas compromete caixa e horas de descanso. Pouco movimento pode transformar o aporte em perda.',effects:{fisico:-3,reputacao:4},action:'oportunidade',cost:1,fanImpact:2},
   {label:'Entrar com participação menor e contas revisadas',detail:'Você se expõe menos e restringe o aporte. O risco de o restaurante fechar permanece.',effects:{disciplina:2,mental:-1},action:'oportunidade',cost:.55,audited:true},
   {label:'Ajudar na divulgação sem investir',detail:'Você preserva o caixa, mas compromete parte da agenda com a ação do bairro.',effects:{fisico:-1,reputacao:2},action:'pagar',fanImpact:1},
  ]},
 {id:'sociedade-porta-azul',vehicle:'casa-noturna',title:'O convite para virar sócio da Porta Azul',quote:2,gate:'venture',
  story:'A casa noturna fictícia Porta Azul procura investidores. Encher a casa rende receita; aluguel, segurança e queda de público podem consumir o capital.',
  options:[
   {label:'Entrar como sócio sem promover a casa',detail:'Você investe sem vender sua imagem. O saldo fica preso e pode cair com as despesas do negócio.',effects:{mental:-3,disciplina:1},action:'oportunidade',cost:1},
   {label:'Aportar menos depois de revisar as contas',detail:'A diligência reduz surpresas contratuais, mas não garante que a casa se pague.',effects:{disciplina:2,mental:-1},action:'oportunidade',cost:.4,audited:true},
   {label:'Recusar a sociedade',detail:'A reserva segue livre. O empresário precisa procurar outra pessoa para bancar o projeto.',effects:{disciplina:2,mental:1},action:'pagar'},
  ]},
]
