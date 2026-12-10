import type { Career, Choice, Market, Offer } from './engine.ts'
import type { Dilemma } from './dilemma-types.ts'

export const CONTRACT_DILEMMA='story-contrato-pedir-saida'
export const CONTRACT_ACTIONS=['pedir-venda','pedir-emprestimo','forcar-emprestimo','rescindir','sondar-clubes'] as const
export type ContractAction=typeof CONTRACT_ACTIONS[number]
export type StoryMarketTag={action:ContractAction; phase:number}

export const contractMarketCopy={
 'sondar-clubes':{
  title:'Clubes interessados em oferecer rodagem',
  intro:'Seu empresário consultou outros clubes em particular. Confira as funções e os contratos: nenhuma mudança acontece sem sua confirmação.',
  interest:'O clube respondeu à sondagem por uma oportunidade com mais minutos.',
  fanShift:0,
 },
 'pedir-venda':{
  title:'Pressão pela transferência',
  intro:'Seu representante procurou clubes que aceitam negociar com a diretoria. Você não sai até confirmar uma proposta.',
  interest:'O clube fez uma proposta de compra após o seu pedido de saída.',
  fanShift:-5,
 },
 'pedir-emprestimo':{
  title:'Pedido de empréstimo',
  intro:'Seu representante buscou equipes onde você possa ganhar rodagem. Só depois da sua confirmação começa o empréstimo.',
  interest:'O clube abriu vaga para um empréstimo de uma temporada.',
  fanShift:1,
 },
 'forcar-emprestimo':{
  title:'Empréstimo sob pressão',
  intro:'A pressão abriu conversas por um empréstimo, mas desgastou a relação com a torcida. Você ainda pode rejeitar as propostas.',
  interest:'A diretoria aceita ceder você por uma temporada, sob pressão.',
  fanShift:-9,
 },
 'rescindir':{
  title:'Saída por acordo',
  intro:'Nesta simulação, o acordo encerra o vínculo sem taxa entre clubes se você confirmar outro destino. Se rejeitar, você continua no seu clube.',
  interest:'O novo clube oferece contrato sem taxa entre clubes, condicionado à rescisão por acordo.',
  fanShift:-4,
 },
} satisfies Record<ContractAction,{title:string;intro:string;interest:string;fanShift:number}>

export const isContractLoan=(action:ContractAction)=>action==='pedir-emprestimo'||action==='forcar-emprestimo'
export const canRequestContractMove=(c:Career)=>!c.completed&&c.age>=18&&c.age<40
 &&!c.loanParentClub&&!c.rivalSeason&&c.club.length>0&&(c.contractUntilSeason??c.year+1)>c.year

export const contractDilemma=(c:Career):Dilemma|undefined=>{
 if(!canRequestContractMove(c)||c.wageArrears)return
 const limited=c.squadRole!=='titular'
 const choices:Choice[]=[
  {label:'Pressionar a diretoria para me vender',description:'Seu empresário apresenta o pedido de venda com firmeza. Abre propostas, mas custa apoio da torcida e confiança do treinador.',
   effects:{mental:3,familia:-2},coachTrust:-5,agentTrust:3,contractAction:'pedir-venda',visual:'career',headline:'Atleta pede à diretoria para ouvir propostas de transferência'},
  {label:'Pedir empréstimo em particular',description:'Busca minutos por uma temporada sem perder o vínculo de origem, mas você precisa se adaptar a outro elenco.',
   effects:{mental:3,familia:-3},coachTrust:1,agentTrust:2,contractAction:'pedir-emprestimo',visual:'training',headline:'Representante procura clube para empréstimo de uma temporada'},
  {label:'Pressionar publicamente por empréstimo',description:'Acelera a busca e chama atenção, mas desgasta a relação com o treinador e afasta parte da torcida.',
   effects:{reputacao:-4,disciplina:-3},coachTrust:-9,fame:6,contractAction:'forcar-emprestimo',visual:'social',headline:'Pedido público de empréstimo divide a torcida e pressiona a diretoria'},
  {label:'Ficar e combinar uma função no elenco',description:'Mostra compromisso com a equipe, mas não abre propostas nem garante mais minutos.',
   effects:{disciplina:5,mental:-2},coachTrust:5,visual:'training',headline:'Atleta mantém o contrato e conversa com a comissão'},
 ]
 return {id:CONTRACT_DILEMMA,theme:'contrato',category:'imagem',visual:'career',minAge:18,
  title:'Seu futuro passa pela diretoria',
  story:limited?'Você quer jogar mais. Seu representante pode buscar uma venda, negociar um empréstimo ou ajudar você a conversar com o técnico.':
   'Você tem espaço no time, mas não sabe se quer cumprir todo o contrato. Seu representante pergunta qual caminho deve seguir.',
  choices}
}

// Conserva as condições simuladas já cotadas, exceto quando o tipo de negócio muda.
export function buildStoryMarket(c:Career,source:Market,action:ContractAction):Market|undefined{
 const stay=source.offers.find(offer=>offer.isStay)
 if(!stay)return
 const isLoan=isContractLoan(action)
 const maxOffers=action==='forcar-emprestimo'?3:2
 const candidates=source.offers.filter(offer=>!offer.isStay&&offer.club!==c.club&&!offer.id.startsWith('loan:')&&offer.kind!=='loan')
 // A sondagem procura espaço, não apenas salário. Não inventa titularidade.
 const room=(offer:Offer)=>offer.projectedRole==='Para o time titular'?2:offer.projectedRole==='Disputa por vaga'?1:0
 if(action==='sondar-clubes')candidates.sort((a,b)=>room(b)-room(a)||a.level-b.level)
 const away=candidates.slice(0,maxOffers).map((offer):Offer=>{
  const interest=contractMarketCopy[action].interest
  if(isLoan)return {...offer,id:'loan:'+offer.id,kind:'loan',salary:staySalary(c,stay),bonus:0,fee:0,seasons:1,interest}
  if(action==='rescindir')return {...offer,fee:0,bonus:Math.round(offer.bonus*.7),interest}
  return {...offer,interest}
 })
 if(!away.length)return
 return {...source,storyContract:{action,phase:c.phase},offers:[{
  ...stay,salary:staySalary(c,stay),bonus:0,fee:0,
  seasons:Math.max(1,Math.min(4,(c.contractUntilSeason??source.season+1)-source.season)),
  interest:'Recuse as propostas sem trocar de clube. Seu salário atual e as condições do vínculo não mudam.',
 },...away]}
}

const staySalary=(c:Career,stay:Offer)=>c.monthlySalary??stay.salary
