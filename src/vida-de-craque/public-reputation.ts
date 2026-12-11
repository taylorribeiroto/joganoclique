import type {Career,NewsOutcome} from './engine.ts'
import {isPrivateSocialDiary,isPrivateSocialDecision,SOCIAL_PUBLIC_RUMOR} from './private-social-event.ts'
import {isPublicStrategy,publicStrategies,type PublicCase,type PublicCaseTopic,type PublicStrategy} from './public-reputation-state.ts'

const limit=(v:number)=>Math.max(0,Math.min(100,Math.round(v)))
const subject:Record<PublicCaseTopic,string>={
 midia:'Repercussão fora de campo',campo:'Provocação pública em jogo',punicao:'Repercussão de uma punição confirmada',resposta:'Resposta às críticas ganhou repercussão',
}
const strategies={
 silencio:{label:'Não alimentar a polêmica',detail:'Reduz a pressão no curto prazo. Se for um caso grave, o desgaste pode demorar mais a passar.'},
 nota:{label:'Explicar sem aumentar a briga',detail:'Esclarece apenas seus próprios atos. Recupera parte da imagem, mas uma punição oficial continua valendo.'},
 reconstruir:{label:'Reconstruir confiança com atitudes',detail:'O ganho imediato é pequeno. Temporadas sem novas polêmicas e com disciplina ajudam mais na recuperação.'},
} satisfies Record<PublicStrategy,{label:string;detail:string}>

function verifiedEvidence(before:Career,after:Career):{topic:PublicCaseTopic;severity:PublicCase['severity'];season:number;id:string}|undefined{
 const p=before.publicLife,n=after.publicLife
 if(!n)return
 const known=new Set([...(before.newsArchive??[]).map(x=>x.id),before.pendingNews?.id,...(before.newsQueue??[]).map(x=>x.id)])
 const facts=[...(after.newsArchive??[]),...(after.newsQueue??[]),...(after.pendingNews?[after.pendingNews]:[])]
  .filter(x=>!known.has(x.id)&&x.eventId!==SOCIAL_PUBLIC_RUMOR&&!isPrivateSocialDecision(x.eventId)&&!isPrivateSocialDiary(x.eventId))
 const serious=facts.find(x=>x.tone==='ruim'&&(x.editorial==='doping'||x.editorial==='antidopingMedicacao')&&
   (after.conduct?.cases??0)+(after.conduct?.medicineCases??0)>(before.conduct?.cases??0)+(before.conduct?.medicineCases??0))
 const delivered=facts.find(x=>x.eventId==='campo-marco-provocacao'||x.eventId==='campo-marco-expulsao'||
  x.eventId==='campo-marco-arbitragem-amarelo')
 const incidents=(v:typeof p)=>(v?.publicReplies??0)+(v?.partyStats?.scandals??0)+(v?.offPitchControversies??0)
 const harmful=incidents(n)>incidents(p)&&(n.image<(p?.image??64)||n.heat>=(p?.heat??0)+4)
 const evidence=harmful&&facts.find(x=>x.tone!=='boa'&&(x.editorial==='polemica'||x.editorial==='festa'||x.editorial==='midiaPolemica'||x.editorial==='vidaLuxo'))
 const story=n.stories.at(-1)
 const publicIncident=harmful&&story?.published&&story.editorial==='polemica'&&!p?.stories.some(x=>x.id===story.id)?story:undefined
 const fact=serious??delivered??(evidence||undefined)
 if(fact)return {id:fact.id.slice(0,140),topic:serious?'punicao':delivered?'campo':'midia',
  severity:serious?3:delivered?.tone==='ruim'||n.heat>=65||n.image<=35?2:1,season:publicationSeason(fact,before)}
 if(publicIncident)return {id:publicIncident.id.slice(0,140),topic:'midia',severity:n.heat>=65||n.image<=35?2:1,season:publicIncident.season}
}

const publicationSeason=(fact:NewsOutcome,before:Career)=>Math.min(25,Math.max(1,fact.press?.season??before.year+1))

function shiftPublic(c:Career,deltaImage:number,deltaHeat:number):Career{
 const p=c.publicLife
 if(!p)return c
 return {...c,publicLife:{...p,image:limit(p.image+deltaImage),heat:limit(p.heat+deltaHeat)},
  ...(c.life?{life:{...c.life,metrics:{...c.life.metrics,image:limit(c.life.metrics.image+deltaImage)}}}:{})}
}

function openPublicCase(c:Career,e:Omit<PublicCase,'progress'>):Career{
 const p=c.publicLife,current=p?.publicCase?.current,recent=p?.publicCase?.recent
 if(!p||c.completed||e.id===current?.id||e.id===recent?.id)return c
 // A recurrent episode is more serious. An active suspension case retains
 // its factual label, even if an unrelated media episode follows.
 const severity=Math.min(3,Math.max(e.severity,current?.severity??0)+(current?.topic===e.topic?1:0)) as PublicCase['severity']
 const topic=current?.topic==='punicao'?'punicao':e.topic
 return {...c,publicLife:{...p,publicCase:{recent,current:{...e,topic,severity,progress:0}}}}
}

function reviewPublicCase(c:Career,season:number,newIncident:boolean):Career{
 const ongoing=c.publicLife?.publicCase,current=ongoing?.current
 if(!current||current.openedSeason>=season||(current.lastReview??0)>=season||!c.publicLife)return c
 const diligence=c.stats.disciplina>=57
 let image=0,heat=0,progress=current.progress
 if(newIncident){progress=0;heat=current.severity===3?3:1}
 else if(current.strategy==='reconstruir'){
  progress+=diligence?2:1;image=diligence?7:3;heat=-5
 }else if(current.strategy==='nota'){progress++;image=3;heat=-3}
 else if(current.severity===1){progress++;heat=-3}
 else{
  progress++
  image=current.severity===3&&progress===1?-2:0
  heat=progress===1?2:-3
 }
 const next={...current,progress:Math.min(3,progress),lastReview:season}
 const closed=progress>=current.severity
 const revised=shiftPublic(c,image,heat)
 return {...revised,publicLife:{...revised.publicLife!,publicCase:closed?{recent:{...next,closedSeason:season}}:
  {...ongoing,current:next}}}
}

/** Somente confirmações novas entram na pauta. Nada é criado ao carregar um save antigo. */
export function trackPublicCase(before:Career,after:Career):Career{
 const evidence=verifiedEvidence(before,after)
 const settled=after.year>before.year?reviewPublicCase(after,after.year,!!evidence):after
 return evidence?openPublicCase(settled,{id:evidence.id,topic:evidence.topic,severity:evidence.severity,openedSeason:evidence.season}):settled
}

export function trackSocialBacklash(c:Career,postId:string):Career{
 const p=c.publicLife
 if(!p)return c
 return openPublicCase(c,{id:postId,topic:'resposta',openedSeason:c.year+1,severity:p.heat>=65||p.image<=35?2:1})
}
function responseBlocked(c:Career,active=c.publicLife?.publicCase?.current){
 if(!active||c.completed)return 'Não há uma resposta disponível.'
 if(c.pendingFixture||c.pendingGoalMoment||c.pendingPostMatchPress||c.pendingMarket||c.pendingRoleDecision||c.pendingNews)
  return 'Resolva a etapa pendente antes de responder.'
 if(active.respondedSeason===c.year+1)return 'Você já escolheu como lidar com o caso nesta temporada.'
}

export function resolvePublicCase(c:Career,strategy:PublicStrategy):Career{
 const p=c.publicLife,ongoing=p?.publicCase,current=ongoing?.current
 if(!p||!current||!isPublicStrategy(strategy)||responseBlocked(c,current))return c
 const severity=current.severity,season=c.year+1
 const heat=strategy==='silencio'?-6:strategy==='nota'?-4:-2
 const image=strategy==='silencio'?(severity===3?-1:0):strategy==='nota'?(severity===3?2:5):1
 let next=shiftPublic(c,image,heat)
 next={...next,publicLife:{...next.publicLife!,publicCase:{...ongoing,current:{...current,strategy,respondedSeason:season}}}}
 return {...next,history:[...c.history,{age:c.age,title:'Gestão da imagem pública',choice:strategies[strategy].label,
  outcome:subject[current.topic]+'. Imagem pública: '+p.image+' → '+next.publicLife!.image+'. Pressão: '+p.heat+' → '+next.publicLife!.heat+'.'}].slice(-120)}
}
export function publicCaseView(c:Career){
 const cases=c.publicLife?.publicCase,active=cases?.current
 return {
  active:active?{title:subject[active.topic],severity:active.severity,openedSeason:active.openedSeason,
   progress:active.progress,strategy:active.strategy&&strategies[active.strategy].label}:undefined,
  recent:cases?.recent?{title:subject[cases.recent.topic],season:cases.recent.closedSeason}:undefined,
  blocked:responseBlocked(c,active),
  responses:publicStrategies.map(key=>({key,...strategies[key]}))
 }
}
