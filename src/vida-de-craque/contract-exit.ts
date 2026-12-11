import {marketOpenForProfessional} from './career-chronology.ts'
import type {Career} from './engine.ts'

export const VOLUNTARY_RELEASE_EVENT='contrato-rescisao-voluntaria'
export type VoluntaryRelease={cost:number;previousSalary:number}

export function contractOfficeBlock(c:Career){
 if(c.completed)return 'Esta carreira já terminou.'
 if(c.pendingMarket?.dismissal||c.pendingMarket?.conductDismissal||c.pendingMarket?.voluntaryRelease)return 'Você está sem clube. Escolha um novo contrato no Mercado da Bola.'
 if(!marketOpenForProfessional(c)||!c.monthlySalary)return 'Disponível depois do primeiro contrato profissional.'
 if(c.pendingFixture||c.pendingGoalMoment||c.pendingPostMatchPress||c.pendingNews||c.pendingRoleDecision||c.pendingMarket||c.rivalSeason)
  return 'Conclua a decisão, partida ou negociação que já está aberta.'
 if(c.loanParentClub||c.loanParentClubId)return 'Aguarde o retorno ao clube de origem para mexer neste contrato.'
 if(c.wageArrears)return 'Resolva primeiro os salários em atraso.'
}

export function voluntaryReleaseQuote(c:Career){
 const salary=c.monthlySalary??0
 const active=c.contractUntilSeason===undefined||c.contractUntilSeason>c.year
 // Saves antigos sem uma cláusula registrada usam o valor de saída negociado.
 const cost=active?(c.releaseClause??Math.round(salary*3)):0
 const block=contractOfficeBlock(c)??(cost>c.money?'Saldo insuficiente para arcar com a rescisão.':undefined)
 return {salary,cost,block}
}

export function validVoluntaryRelease(value:unknown):value is VoluntaryRelease{
 if(!value||typeof value!=='object')return false
 const v=value as VoluntaryRelease
 return Number.isSafeInteger(v.cost)&&v.cost>=0&&v.cost<=1e9&&
  Number.isSafeInteger(v.previousSalary)&&v.previousSalary>0&&v.previousSalary<=1e7
}
