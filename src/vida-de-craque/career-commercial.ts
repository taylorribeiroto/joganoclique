import {recordAudience} from './follower-audience.ts'
import { earnedFame, pressMeta, queueCareerNews, upcomingFeaturedCupFinal, type Career, type Event, type NewsOutcome, type SeasonSummary } from './engine.ts'
import { financeMovement,seasonIncomeTax } from './life-finance.ts'
import { CELEBRITY_BALANCE } from './career-balance.ts'
import { adjustCommercialRelationship, commercialActiveContracts, commercialBrandEligible, dismissCommercialWelcome, endCommercialAgreement, prepareCommercialState, resolveSponsorAction, settleCommercialSeason, type CommercialAction, type CommercialTransition } from './commercial-sponsorship.ts'
import type { SponsorStory } from './sponsor-press.ts'
import { commercialBrand } from './commercial-brands.ts'
import {commercialSceneFor,resolveCommercialScene,type CommercialScene,type SponsorSceneBrand} from './commercial-event-stories.ts'

const bound=(v:number,min=0,max=100)=>Math.min(max,Math.max(min,Math.round(v)))

export function enableCareerCommercial(c:Career):Career{
 if(c.completed)return c
 const commercial=prepareCommercialState(c)
 return commercial===c.commercial?c:{...c,commercial}
}

export function hideCareerCommercialWelcome(c:Career):Career{
 if(c.completed)return c
 const commercial=dismissCommercialWelcome(c)
 return commercial===c.commercial?c:{...c,commercial}
}

export function sponsorCommercialWindow(e:Event,c:Career,showLegacy=false):Event|undefined{
 if(e.id!=='patrocinio'||!c.commercial||showLegacy)return
 // An existing press/story schedule may still visit this slot. It must never
 // create a second general contract outside the actual signing desk.
 return {...e,title:'Sua agenda comercial',category:'imagem',visual:'career',
  story:'As propostas comerciais da sua carreira estão no menu Patrocínios. Nenhuma marca assina por você, e a janela pode ficar sem ofertas.',
  choices:[{label:'Seguir com a carreira',description:'O representante deixa você livre para decidir se quer negociar na seção Patrocínios.',effects:{}}]}
}

function commercialPress(c:Career,after:Career,d:{id:string;season:number;choice:string;headline:string;summary:string;tone:NewsOutcome['tone'];story:SponsorStory}):Career{
 const eventId='patrocinio-pessoal-'+d.story.action
 const article:NewsOutcome={
  id:(c.seed+'-comercial-'+d.season+'-'+d.id).slice(0,89),age:c.age,club:c.club,eventId,
  visual:d.story.action==='campaign'?'social':'career',choice:d.choice.slice(0,199),
  headline:d.headline.slice(0,249),summary:d.summary.slice(0,649),tone:d.tone,impacts:[],injury:false,
  sponsorStory:d.story,
  future:'A cobertura acompanha somente fatos confirmados desta carreira simulada.',
  press:pressMeta(c,after,d.season),
 }
 const published=queueCareerNews(after,[article])
 // No legacy dialogs when retiring. The archive still receives the confirmed fact.
 return c.completed?{...published,pendingNews:undefined,newsQueue:undefined}:published
}

function applyCommercialTransition(c:Career,transition:CommercialTransition,season:number,actionLabel?:string):Career{
 const {state,cashDelta,movements,effects,message,news,otherNews}=transition
 let next:Career={...c,commercial:state,money:Math.max(0,c.money+cashDelta)}
 for(const m of movements)next.finance=financeMovement(next,m.label,m.amount,{season,aggregate:true,atClosing:season===c.year?true:undefined})
 if(effects){
  const {reputation=0,fame=0,followers=0,physical=0,mental=0}=effects
  if(reputation)next.stats={...c.stats,reputacao:bound(c.stats.reputacao+reputation)}
  if(fame)next.fame=earnedFame(c,c.fame+fame)
  if(c.publicLife)next.publicLife={...c.publicLife,image:bound(c.publicLife.image+reputation),
   ...recordAudience(c.publicLife,bound(c.publicLife.followers+followers,0,CELEBRITY_BALANCE.followerCap),'entretenimento')}
  if(c.life&&(mental||physical||reputation))next.life={...c.life,metrics:{...c.life.metrics,
    image:bound(c.life.metrics.image+reputation),condition:bound(c.life.metrics.condition+physical),mental:bound(c.life.metrics.mental+mental)}}
  if(physical||mental)next.nextMatchReadiness=bound((c.nextMatchReadiness??0)+physical+mental,-20,20)
 }
 if(actionLabel)next.history=[...c.history,{age:c.age,title:'Patrocínios pessoais',choice:actionLabel,outcome:message}].slice(-120)
 for(const entry of [...(news?[news]:[]),...(otherNews??[])]){
  const {brandId,action,headline,summary,tone,eventId}=entry
  const previous=Object.values({principal:c.commercial?.principal,secundario:c.commercial?.secundario}).find(a=>a?.brandId===brandId)
  const current=Object.values({principal:state.principal,secundario:state.secundario}).find(a=>a?.brandId===brandId)
  const signed=action==='signed'||action==='renewed',contract=current??previous
  next=commercialPress(c,next,{id:eventId+'-'+brandId,season,choice:actionLabel??'Decisão confirmada da marca',headline,summary,tone,
   story:{action:action==='declined'?'refused':action==='breach'?'ended':action,name:commercialBrand(brandId)?.name,
    slot:contract?.slot==='principal'?'main':contract?.slot==='secundario'?'campaign':undefined,
    ...(signed&&contract?{annual:contract.terms.annual,duration:contract.terms.duration}:{}),
    ...(action==='signed'&&!c.commercial?.history.some(x=>x.action==='signed'||x.action==='renewed')?{first:true as const}:{})}})

 }
 return next
}

const actionLabels:Record<CommercialAction['kind'],string>={
 sign:'Aceitar contrato',renew:'Renovar contrato',decline:'Recusar proposta',
 terminate:'Rescindir contrato','decline-all':'Recusar as propostas desta vaga','negotiate-money':'Negociar valor','negotiate-time':'Negociar agenda',
}
export function canUseCommercialDesk(c:Career){
 return !c.completed&&!c.pendingFixture&&!c.pendingGoalMoment&&!c.pendingPostMatchPress
}
export function takeCareerCommercialAction(c:Career,action:CommercialAction,elapsed=0):Career{
 if(!canUseCommercialDesk(c))return c
 const ready=enableCareerCommercial(c)
 const transition=resolveSponsorAction(ready,action,elapsed)
 if(!transition)return c
 return applyCommercialTransition(ready,transition,c.year+1,actionLabels[action.kind])
}

/** Core pays only simulated elapsed months. Rendering, replay and market/legal
 * screens cannot mint cash. Existing non-personal agreements keep their ledger. */
export function progressCareerCommercial(c:Career,season:number,summary?:SeasonSummary,month=12):Career{
 if(!c.commercial)return c
 const report=summary&&c.seasonReports?.at(-1)?.season===season?c.seasonReports.at(-1):undefined
 const transition=settleCommercialSeason(c,season,summary?{...summary,averageRating:report?.averageRating}:undefined,month)
 if(!transition)return c
 const next=applyCommercialTransition(c,transition,season)
 if(summary&&next.finance?.history.at(-1)?.season===season){
  const row=next.finance.history.at(-1)!
  const gross=(next.finance.movements??[]).filter(m=>m.season===season&&
   /^(Receita de patrocínio|Bônus de assinatura|Bônus comercial por desempenho|Bônus de campanha) · /.test(m.label))
   .reduce((amount,m)=>amount+Math.max(0,m.amount),0)
  if(gross>0){
   const taxable=row.grossSalary-row.withheldSalary+row.recoveredSalary+row.sponsors
   const tax=Math.max(0,seasonIncomeTax(taxable+gross,row.country)-seasonIncomeTax(taxable,row.country))
   const paid=Math.min(next.money,tax),debt=tax-paid
   next.money-=paid
   next.finance=financeMovement(next,'Imposto comercial retido no fechamento',-paid,{season,country:row.country,atClosing:true})!
   if(debt)next.finance={...next.finance,personalDebt:(next.finance.personalDebt??0)+debt}
   next.finance={...next.finance,history:[...next.finance.history.slice(0,-1),{...row,
    commercialGross:gross,commercialTax:tax,commercialTaxDebt:debt,closingCash:next.money,
    ...(row.netWorth===undefined?{}:{netWorth:row.netWorth+next.money-c.money-debt})}]}
  }
 }
 return next
}

export function commercialAfterMarket(before:Career,after:Career):Career{
 if(!after.commercial||before.clubId===after.clubId&&before.club===after.club)return after
 let next=after
 for(const contract of commercialActiveContracts(after)){
  const brand=commercialBrand(contract.brandId)
  if(!brand||commercialBrandEligible(brand,after))continue
  const season=after.year+1
  const summary='O vínculo com '+brand.name+' foi encerrado sem multa: a marca não está habilitada no novo mercado nas regras do simulador.'
  const state=endCommercialAgreement(next.commercial!,contract.slot,season,summary)
  next=commercialPress(after,{...next,commercial:state},{id:'mercado-'+contract.id,season,choice:'Encerramento por elegibilidade',
    headline:brand.name+' encerra parceria após mudança de mercado',summary,tone:'mista',
    story:{action:'ended',name:brand.name,slot:contract.slot==='principal'?'main':'campaign'}})
 }
 return next
}

export function commercialAfterSeason(before:Career,after:Career):Career{
 if(!before.commercial||after.pendingFixture)return after
 if(after.year===before.year)return before.professionalContractSeason!==after.professionalContractSeason?enableCareerCommercial(after):after
 const summary=after.seasonHistory?.at(-1)
 return enableCareerCommercial(progressCareerCommercial(after,after.year,summary))
}

export function careerCommercialCampaign(c:Career,progress?:number):CommercialScene|undefined{
 if(!c.commercial||!canUseCommercialDesk(c))return
 const brands=commercialActiveContracts(c).flatMap(contract=>{
  const brand=commercialBrand(contract.brandId)
  return brand&&commercialBrandEligible(brand,c)?[{
   id:brand.id,name:brand.name,sector:brand.sector,slot:contract.slot,
   relationship:contract.relationship,annual:contract.terms.annual,
  } satisfies SponsorSceneBrand]:[]
 })
 if(!brands.length)return
 const final=(c.mode==='rapido'||progress!==undefined)&&upcomingFeaturedCupFinal(c)&&(progress===undefined||progress>=36)
 const mode=progress!==undefined||c.mode==='lenda'?'completo':c.mode==='carreira'?'medio':'rapido'
 return commercialSceneFor(c,brands,{mode,final,round:final?0:progress??0})
}

export function takeCareerCommercialCampaign(c:Career,sceneId:string,index:number,progress?:number):Career{
 const scene=careerCommercialCampaign(c,progress)
 if(!scene||scene.id!==sceneId||!c.commercial)return c
 const result=resolveCommercialScene(c,scene,index)
 if(!result)return c
 const {story,brandId,slot,receipt}=result
 const from=adjustCommercialRelationship(c.commercial,brandId,result.relationshipDelta,c.year+1)
 const state=result.terminate?endCommercialAgreement(from,slot,c.year+1,'Vínculo encerrado após negociação motivada pela crise da marca.'):from
 const kind:'gift'|'crisis'|'campaign'=story.kind==='gift'?'gift':story.kind==='crisis'?'crisis':'campaign'
 const next:Career={...result.career,fame:earnedFame(c,result.career.fame),commercial:{...state,totalEarned:state.totalEarned+receipt.cash,
  history:[...state.history,{season:c.year+1,action:kind,slot,brandId,amount:receipt.cash||receipt.gift?.value,text:story.summary.slice(0,240)}].slice(-110)}}
 if(!story.published||!story.headline)return next
 return commercialPress(c,next,{id:scene.id,season:c.year+1,choice:scene.choices[index].label,headline:story.headline,summary:story.summary,tone:story.tone,
  story:{action:result.terminate?'ended':story.kind==='crisis'?'crisis':'campaign',name:commercialBrand(brandId)?.name,
   slot:slot==='principal'?'main':'campaign',...(story.kind==='campaign'?{campaignStatus:'completed' as const}:{})}})
}
