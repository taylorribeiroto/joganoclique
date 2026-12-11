import type { Career,Choice,Event } from './engine.ts'
import { varietyHash } from './career-variety.ts'
import { canGetCelebrityInvite } from './contextual-events.ts'
import { clubById,clubByName } from './clubs.ts'
import { MARKET_BALANCE } from './market-balance.ts'
import { salaryScaledPrice } from './transfer-markets.ts'
import { transferMoney } from './transfer-currency.ts'

export const RAPID_LUXURY='rapido-marco-luxo'
export const RAPID_VIP='rapido-marco-convite'
const variation=(c:Career,tag:string)=>varietyHash(c.seed+'|rapido-marcos|'+tag)
export const dueRapidDistance=(c:Career)=>!c.rapidSignatures?.distance&&c.year>=1+variation(c,'chute')%5

export function rapidLuxuryQuote(c:Career){
 const {houseMinSalary,houseMonths,carMonths,entryCashShare}=MARKET_BALANCE.lifestyle
 const house=variation(c,'bem')%2===0&&(c.monthlySalary??0)>=houseMinSalary
 const club=clubById(c.clubId??'')??clubByName(c.club)
 const wage=Math.max(1500,c.monthlySalary??2500)
 const price=salaryScaledPrice(wage,house?houseMonths:carMonths)
 const entry=Math.min(price,Math.max(0,Math.floor(c.money*entryCashShare)))
 return {house,wage,price,entry,balance:price-entry,money:(value:number)=>transferMoney(value,club?.country)}
}

function luxury(c:Career):Event{
 const {house,wage,price,entry,balance,money}=rapidLuxuryQuote(c)
 const object=house?'casa de luxo':'carro de luxo'
 const buying=balance?'Dar entrada e financiar':'Comprar à vista'
 const ifBuy=balance?`Você fechou a compra: ${object}. Deu ${money(entry)} de entrada e ficou com ${money(balance)} a pagar. A compra chamou atenção.`:
  `Você fechou a compra: ${object} por ${money(price)}. O dinheiro saiu do caixa e a compra chamou atenção.`
 return {id:RAPID_LUXURY,title:'Um gasto que vai chamar atenção',category:'pessoal',visual:'fashion',
  story:`Uma proposta de ${object} custa ${money(price)}. ${balance?`A entrada de ${money(entry)} sai do caixa agora. Do salário que entrar a cada temporada, até 40% vai para a dívida até quitá-la no jogo.`:'O pagamento sai do caixa de uma vez.'} Seu caixa tem ${money(c.money)}, e seu salário é ${money(wage)} por mês. Você aceita?`,
  choices:[
   {label:buying,description:ifBuy,headline:'Compra de luxo do jogador vira assunto',effects:{reputacao:7,mental:-4,familia:3},money:-entry,fame:10},
   {label:'Recusar a compra',description:'Você não fechou negócio. Preservou suas reservas e não assumiu prestação.',headline:'Atleta desiste de compra de luxo e preserva o salário',effects:{disciplina:6,mental:3,reputacao:-2}},
  ]}
}

function vip(c:Career):Event{
 const high=canGetCelebrityInvite(c)
 const f1=high&&variation(c,'convite')%2===0
 const familiar=high?'Uma atriz famosa':'Uma atriz conhecida na TV da região'
 const host=f1?'Um piloto de Fórmula 1':familiar
 const invitation=f1?'um evento da equipe dele':'a estreia de uma série'
 const choice=(label:string,description:string,headline:string,effects:Choice['effects'],fame:number,readiness:number):Choice=>
  ({label,description,headline,effects,fame,readiness})
 return {id:RAPID_VIP,title:host+' te chamou pra sair',category:'pessoal',visual:f1?'racing':'fashion',
  story:`${host} convidou você para ${invitation} na véspera de um jogo importante. Aceitar pode aumentar sua fama, mas corta seu descanso para o próximo lance.`,
  choices:[
   choice('Aceitar o convite e ficar até o fim','Você foi ao evento e apareceu nas fotos. A exposição subiu, mas você chega menos descansado para o jogo.','Jogador aceita convite e aparece em evento na véspera da partida',{reputacao:6,fisico:-7,disciplina:-5},high?14:8,-12),
   choice('Ir, mas sair cedo','Você apareceu por pouco tempo e voltou mais cedo. Ganhou menos exposição e perdeu pouco descanso.','Jogador faz aparição breve antes da partida',{reputacao:4,fisico:-2,mental:2},4,-4),
   choice('Recusar e se preparar para o jogo','Você recusou o convite e não apareceu no evento. Preservou o descanso e chega mais preparado.','Atleta recusa convite e prioriza a partida',{fisico:5,disciplina:4,reputacao:-2},0,8),
  ]}
}

export function rapidSignaturePersonal(c:Career):Event|undefined {
 // Janelas distintas e muito anteriores à primeira aposentadoria elegível.
 if(!c.rapidSignatures?.vip&&c.year>=5+variation(c,'vip')%2&&c.age>=18)return vip(c)
 if(!c.rapidSignatures?.luxury&&c.year>=3+variation(c,'luxo')%2&&c.age>=18)return luxury(c)
}
