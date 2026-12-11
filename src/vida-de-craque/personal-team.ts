import { isFamilyAgent, representativeCommission, representativeLabel, type Career, type SelectableAgent } from './engine.ts'
import { financeMovement, financeNetWorth } from './life-finance.ts'
import { LIFE_FINANCE_BALANCE } from './life-finance-balance.ts'
import { LIFE_CAST } from './life-events.ts'
import { RENOWNED_AGENTS, renownedAgentById, type RenownedAgentId } from './renowned-agents.ts'
import { transferMoney } from './transfer-currency.ts'

export const TEAM_ROLES = {
 prep: { title:'Preparador físico pessoal', impact:'Reduz o risco de novas lesões e ajuda a dosar a carga em sessões físicas. Não cura lesão existente nem libera treino proibido.', floor:900, ceiling:10500, salaryPart:.026 },
 mental: { title:'Psicólogo esportivo', impact:'Ajuda o foco em campo e reforça sessões de trabalho mental. Não dá pontos diretos de overall.', floor:700, ceiling:7000, salaryPart:.019 },
 press: { title:'Assessor de imprensa', impact:'Ameniza o desgaste de imagem em entrevistas e debates públicos e ajuda na apresentação a olheiros. Não apaga a polêmica nem garante proposta.', floor:1300, ceiling:15000, salaryPart:.038 },
} as const
export type TeamRole=keyof typeof TEAM_ROLES
export const TEAM_ROLE_IDS=Object.keys(TEAM_ROLES) as TeamRole[]
type StaffContract={monthly:number;startMonth:number;prepaid:number;noRenew?:true}
export type PersonalTeam={version:1;season:number;lastAgentChange?:number;wageTransition?:{rate:number;elapsed:number};staff:Partial<Record<TeamRole,StaffContract>>}
type TeamCareer=Career&{personalTeam?:PersonalTeam}

export const TEAM_AGENT_OPTIONS=[
 {id:'familia',agent:'familia',name:'Empresário da família',summary:'Comissão menor e mais confiança inicial, com menos força nas negociações.'},
 {id:'independente',agent:'independente',name:'Empresário independente',summary:'Comissão intermediária e uma rede menor de contatos.'},
 ...RENOWNED_AGENTS.map(a=>({id:a.id,agent:'renomado' as const,name:a.name,profile:a.id,summary:a.specialty+' '+a.tradeoff})),
] as const satisfies ReadonlyArray<{id:string;agent:SelectableAgent;name:string;profile?:RenownedAgentId;summary:string}>
export type AgentOption=typeof TEAM_AGENT_OPTIONS[number]['id']
export type TeamAction={kind:'agent';target:AgentOption}|{kind:'hire'|'release'|'renewal';role:TeamRole}
const within=(v:unknown,min:number,max:number)=>Number.isInteger(v)&&Number(v)>=min&&Number(v)<=max
const monthAt=(explicit?:number)=>Number.isFinite(explicit)?Math.min(11,Math.max(0,Math.floor(explicit!))):0
const terms=(c:TeamCareer):PersonalTeam=>c.personalTeam??{version:1,season:c.year+1,staff:{}}
const stateAt=(c:TeamCareer):PersonalTeam=>{
 const team=terms(c)
 if(!Object.keys(team.staff).length&&team.season!==c.year+1)return {...team,season:c.year+1}
 return team
}
export function validPersonalTeam(v:unknown):v is PersonalTeam{
 if(!v||typeof v!=='object')return false
 const t=v as PersonalTeam
 if(t.version!==1||!within(t.season,1,27)||!t.staff||typeof t.staff!=='object'||Array.isArray(t.staff))return false
 if(t.lastAgentChange!==undefined&&!within(t.lastAgentChange,1,t.season))return false
 if(t.wageTransition!==undefined&&(!t.lastAgentChange||!t.wageTransition||!within(t.wageTransition.elapsed,1,11)||
  !Number.isFinite(t.wageTransition.rate)||t.wageTransition.rate<0||t.wageTransition.rate>LIFE_FINANCE_BALANCE.lifestyle.wageCommission))return false
 return Object.entries(t.staff).every(([key,value])=>{
  if(!Object.hasOwn(TEAM_ROLES,key)||!value||typeof value!=='object')return false
  const role=TEAM_ROLES[key as TeamRole]
  return within(value.monthly,role.floor,role.ceiling)&&within(value.startMonth,0,11)&&
   (value.prepaid===0||value.prepaid===value.monthly)&&(value.noRenew===undefined||value.noRenew===true)
 })
}
export function personalTeamEffects(c:TeamCareer){
 const staff=c.completed?undefined:c.personalTeam?.staff
 return {rating:staff?.mental?.monthly ? .2:0,injury:staff?.prep?.monthly ? .90:1,offer:staff?.press?.monthly ? 2:0,
  reasons:staff?.mental?['Psicólogo esportivo: +0,2 na nota projetada']:[]}
}
/** Benefícios específicos, além dos modificadores de partida; não liberam uma ação bloqueada. */
export function staffTrainingAdjustment(c:TeamCareer,action:string){
 const jobs=c.completed?undefined:c.personalTeam?.staff
 if(jobs?.prep&&(action==='fisico'||action==='extra'))return {
  effects:{condition:2},detail:'Preparador pessoal: +2 de condição por ajustar a carga da sessão.'}
 if(jobs?.mental&&action==='mental')return {
  effects:{mental:2},detail:'Psicólogo esportivo: +2 de saúde mental nesta sessão de foco.'}
}
export function staffMediaAdjustment(c:TeamCareer,scene:{kind:string;action:string;terms:{image:number;heat:number}}){
 if(c.completed||!c.personalTeam?.staff.press||scene.action!=='public'||!['midia','debate'].includes(scene.kind))return
 const {image,heat}=scene.terms
 const savedImage=Math.min(2,Math.max(0,-image)),savedHeat=Math.min(2,Math.max(0,heat))
 if(!savedImage&&!savedHeat)return
 return {savedImage,savedHeat,detail:'O assessor limitou parte do desgaste sem apagar o que aconteceu.'}
}
const agentProfile=(item:(typeof TEAM_AGENT_OPTIONS)[number])=>'profile'in item?item.profile:undefined
const wageRate=(c:Pick<Career,'agent'|'renownedAgentId'>)=>Math.min(LIFE_FINANCE_BALANCE.lifestyle.wageCommission,representativeCommission(c.agent,c.renownedAgentId)*.44)
export function seasonRepresentativeCommission(c:TeamCareer){
 const state=c.personalTeam
 const transition=state?.lastAgentChange===c.year+1?state.wageTransition:undefined
 const rate=wageRate(c)
 return transition?(transition.rate*transition.elapsed+rate*(12-transition.elapsed))/12:rate
}
const commissionNote=(agent?:SelectableAgent,profile?:RenownedAgentId)=>
 Math.round(representativeCommission(agent,profile)*100)+'% sobre futuras luvas, mais a comissão salarial prevista no simulador'
const monthlyQuote=(c:TeamCareer,role:TeamRole)=>{
 const r=TEAM_ROLES[role]
 return Math.max(r.floor,Math.min(r.ceiling,Math.round((c.monthlySalary??0)*r.salaryPart/50)*50))
}
const baseBlock=(c:TeamCareer)=>c.completed?'A carreira foi encerrada.':
 c.pendingFixture||c.pendingGoalMoment||c.pendingPostMatchPress?'Conclua o momento da partida primeiro.':undefined
const releaseAmount=(job:StaffContract,month:number)=>{
 const accruedMonths=Math.max(0,month-job.startMonth),monthsLeft=12-job.startMonth
 return Math.max(0,Math.min(monthsLeft,accruedMonths+1)*job.monthly-job.prepaid)
}
export function personalTeamQuote(c:TeamCareer,action:TeamAction,elapsed?:number){
 const team=stateAt(c),block=baseBlock(c),month=monthAt(elapsed??(c.rivalSeason?6:0))
 if(action.kind==='agent'){
  const option=TEAM_AGENT_OPTIONS.find(x=>x.id===action.target)
  if(!option)return undefined
  const profile=agentProfile(option)
  const current=c.agent===undefined?'independente':isFamilyAgent(c.agent)?'familia':c.agent==='renomado'?c.renownedAgentId??'renomado':'independente'
  const same=current===option.id
  const salary=c.monthlySalary??0
  const fee=same||isFamilyAgent(c.agent)||!c.agent?0:Math.min(150000,Math.round(salary*(c.agent==='renomado'?1.2:.45)))
  const why=block??(c.pendingMarket?'Resolva a janela do clube antes de trocar o representante. As propostas da janela já aberta não serão refeitas.':
   same?'Este é o seu representante atual.':team.lastAgentChange===c.year+1?'Você já mudou de representante nesta temporada.':
   fee>c.money?'O caixa não cobre o acerto de saída do empresário atual.':undefined)
  return {label:option.name,detail:option.summary+' Nova comissão: '+commissionNote(option.agent,profile)+'. Não altera o contrato atual do clube.'+(month?' Os meses já jogados mantêm a comissão salarial anterior.':''),fee,reason:why}
 }
 if(!Object.hasOwn(TEAM_ROLES,action.role))return undefined
 const role=TEAM_ROLES[action.role],job=team.staff[action.role]
 if(action.kind==='hire'){
  const monthly=monthlyQuote(c,action.role)
  const due=(12-month)*monthly-monthly
  const budget=Math.max(0,c.money-(c.rapidLuxuryDebt??0)-(c.finance?.personalDebt??0))+(c.monthlySalary??0)*6
  const why=block??(job?'O serviço já está ativo.':c.money<monthly?'O caixa não cobre a primeira mensalidade.':
   due+teamClosingCost(c)>budget?'A folha prevista da equipe ficaria alta demais para a renda e o caixa atuais.':undefined)
  return {label:role.title,detail:role.impact+' '+transferMoney(monthly)+'/mês. Primeira mensalidade agora; '+
   transferMoney(due)+' no fechamento. O contrato renova no fim da temporada, a menos que você desative a renovação.',fee:monthly,reason:why}
 }
 if(!job)return undefined
 if(action.kind==='renewal')return {label:role.title,detail:job.noRenew?'Autoriza a continuidade no mesmo valor após o fechamento.':
  'O serviço segue ativo até o fechamento da temporada e depois termina sem multa.',fee:0,reason:block}
 if(action.kind==='release'){
  const fee=releaseAmount(job,month)
  return {label:role.title,detail:'Encerra o serviço agora. O acerto inclui mensalidades usadas e até um mês de aviso, descontando o que já foi pago.',
   fee,reason:block??(fee>c.money?'O caixa não cobre a rescisão agora. Você pode desativar a renovação sem pagar multa.':undefined)}
 }
 return undefined
}
export function teamClosingCost(c:TeamCareer){
 return Object.values(c.personalTeam?.staff??{}).reduce((total,job)=>total+(12-job.startMonth)*job.monthly-job.prepaid,0)
}
export function teamMonthlyCost(c:TeamCareer){
 return Object.values(c.personalTeam?.staff??{}).reduce((total,job)=>total+job.monthly,0)
}
export function takePersonalTeamAction(c:TeamCareer,action:TeamAction,elapsed?:number):TeamCareer{
 const q=personalTeamQuote(c,action,elapsed)
 if(!q||q.reason)return c
 const base=stateAt(c)
 const newStaff:PersonalTeam['staff']={...base.staff}
 const team:PersonalTeam={...base,staff:newStaff}
 const after:TeamCareer={...c,personalTeam:team,money:c.money-q.fee}
 let choice='',ledger=''
 if(action.kind==='agent'){
  const option=TEAM_AGENT_OPTIONS.find(x=>x.id===action.target)!
  after.agent=option.agent
  after.renownedAgentId=agentProfile(option)
  after.agentTrust=isFamilyAgent(option.agent)?75:55
  after.agentConflicts=0
  team.lastAgentChange=c.year+1
  const elapsedMonths=monthAt(elapsed??(c.rivalSeason?6:0))
  team.wageTransition=elapsedMonths?{rate:wageRate(c),elapsed:elapsedMonths}:undefined
  after.life=syncPersonalAgent(c,after).life
  choice='Trocar de empresário: '+option.name
  ledger='Acerto com empresário anterior · '+(representativeLabel(c.agent,c.renownedAgentId)??'Representação')
 }else if(action.kind==='hire'){
  newStaff[action.role]={monthly:q.fee,startMonth:monthAt(elapsed??(c.rivalSeason?6:0)),prepaid:q.fee}
  choice='Contratar: '+q.label
  ledger='Primeira mensalidade · '+q.label
 }else if(action.kind==='release'){
  delete newStaff[action.role]
  choice='Dispensar: '+q.label
  ledger='Acerto de equipe · '+q.label
 }else{
  const job=newStaff[action.role]!
  newStaff[action.role]={...job,noRenew:job.noRenew?undefined:true}
  choice=(job.noRenew?'Ativar':'Desativar')+' a renovação: '+q.label
 }
 if(q.fee)after.finance=financeMovement(after,ledger,-q.fee)
 after.history=[...c.history,{age:c.age,title:'Equipe pessoal',choice,outcome:q.detail+(q.fee?' Pago agora: '+transferMoney(q.fee)+'.':'')}].slice(-120)
 return after
}

/** Cash and debt settle after the annual salary and commercial income, never from rendering.
 * The staff season marker makes a resumed/older save safe to replay. */
export function settlePersonalTeam(c:TeamCareer,season=c.year):TeamCareer{
 const team=c.personalTeam
 if(c.pendingFixture||!team||team.season!==season||!Object.keys(team.staff).length)return c
 const next:TeamCareer={...c,personalTeam:{...team,season:season+1,staff:{}}}
 const events:string[]=[]
 let payrollDebt=0
 const country=c.finance?.history.at(-1)?.season===season?c.finance.history.at(-1)?.country:undefined
 for(const role of TEAM_ROLE_IDS){
  const job=team.staff[role]
  if(!job)continue
  const staffRole=TEAM_ROLES[role]
  const amount=(12-job.startMonth)*job.monthly-job.prepaid
  const paid=Math.min(next.money,amount)
  next.money-=paid
  next.finance=financeMovement(next,'Folha da equipe · '+staffRole.title,-paid,{season,country,atClosing:true})
  const unpaid=amount-paid
  payrollDebt+=unpaid
  if(unpaid)events.push(staffRole.title+' encerrou o vínculo. Ficaram '+transferMoney(unpaid)+' a pagar.')
  else if(job.noRenew)events.push(staffRole.title+' encerrou o vínculo sem renovação, conforme a sua escolha.')
  else if(!c.completed)next.personalTeam!.staff[role]={monthly:job.monthly,startMonth:0,prepaid:0}
 }
 addPayrollDebt(next,payrollDebt)
 const row=next.finance?.history.at(-1)
 if(row?.season===season)next.finance={...next.finance!,history:[...next.finance!.history.slice(0,-1),{
  ...row,closingCash:next.money,
  ...(row.netWorth===undefined?{}:{netWorth:financeNetWorth(next.finance,next.money,next.rapidLuxuryDebt)}),
 }]}
 if(events.length)next.history=[...c.history,{age:c.age,title:'Fechamento da equipe',choice:'Vínculos encerrados',outcome:events.join(' ').slice(0,330)}].slice(-120)
 return next
}

/** A troca disparada por roteiro também precisa substituir o contato, não só a comissão. */
export function syncPersonalAgent<T extends TeamCareer>(before:Career,after:T):T{
 if(!after.life||before.agent===after.agent&&before.renownedAgentId===after.renownedAgentId)return after
 const name=isFamilyAgent(after.agent)?
  (after.agent==='pai'?LIFE_CAST.father.name:LIFE_CAST.mother.name)+' · família':
  after.agent==='renomado'?representativeLabel(after.agent,after.renownedAgentId)??'Empresário renomado':LIFE_CAST.agent.name
 const agent={name,level:Math.min(100,Math.max(0,Math.round(after.agentTrust??(isFamilyAgent(after.agent)?75:55)))),
  last:'Assumiu a representação do atleta.'}
 return {...after,life:{...after.life,people:{...after.life.people,agent}}}
}

function addPayrollDebt(c:TeamCareer,payrollDebt:number){
 if(!payrollDebt)return
 const f=c.finance??{version:1,portfolio:0,assets:0,familySupport:0,lastDecisionSeason:-1,history:[]}
 c.finance={...f,personalDebt:Math.min(LIFE_FINANCE_BALANCE.maxValue,(f.personalDebt??0)+payrollDebt)}
}

/** Toda a equipe deixa de trabalhar ao aposentar. O acerto de saída paga só
 * os meses utilizados e até um mês de aviso, não o contrato anual restante. */
export function retirePersonalTeam(c:TeamCareer,elapsed?:number):TeamCareer{
 if(!c.completed||!c.personalTeam||!Object.keys(c.personalTeam.staff).length)return c
 const ready=c.personalTeam.season===c.year?settlePersonalTeam(c):c
 const team=ready.personalTeam!
 if(!Object.keys(team.staff).length)return ready
 const next:TeamCareer={...ready,personalTeam:{...team,staff:{}}}
 const month=monthAt(elapsed??(c.rivalSeason?6:0))
 let paid=0,owed=0
 for(const role of TEAM_ROLE_IDS){
  const job=team.staff[role]
  if(!job)continue
  const amount=releaseAmount(job,month)
  const debit=Math.min(next.money,amount)
  next.money-=debit
  paid+=debit
  owed+=amount-debit
  next.finance=financeMovement(next,'Acerto de aposentadoria · '+TEAM_ROLES[role].title,-debit,{season:team.season})
 }
 addPayrollDebt(next,owed)
 next.history=[...ready.history,{age:c.age,title:'Equipe pessoal',choice:'Encerrar os vínculos ao aposentar',
  outcome:'Todos os contratos da equipe pessoal foram encerrados. '+(paid?'Pago no acerto: '+transferMoney(paid)+'. ':'')+
   (owed?'Restaram '+transferMoney(owed)+' a pagar, lançados como dívida.':'Nenhuma dívida nova com a equipe.')}].slice(-120)
 return next
}
