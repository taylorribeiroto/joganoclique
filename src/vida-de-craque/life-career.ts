import {renownedAgentById} from './renowned-agents.ts'
import {financeMovement} from './life-finance.ts'
import type {Career,Choice,Event,SeasonSummary} from './engine.ts'
import {clubById,clubByName} from './clubs.ts'
import {LIFE_BALANCE as B} from './life-balance.ts'
import {recoveryDecision} from './story-football.ts'
import {weeksForGames} from './career-evolution.ts'
import {transferMoney} from './transfer-currency.ts'
import {LIFE_CAST,LIFE_EVENTS,type LifeEvent,type LifeChoice,type LifeMetric,type LifeTag,type LifePerson,type LifeHome,type LifeMarital} from './life-events.ts'
export type TrainingAction=keyof typeof B.training
type Metrics=Record<LifeMetric,number>
type Person={name:string;level:number;last?:string}
type Entry={season:number;age:number;title:string;choice:string}
type Snapshot={overall:number;rating:number;injuries:number}
export type CareerLife={version:1;metrics:Metrics;people:Record<LifePerson,Person>;traits:string[];tags:Partial<Record<LifeTag,number>>;
 family:{marital:LifeMarital;children:number;home:LifeHome;engaged?:boolean};history:Entry[];seen:string[];
 focus?:TrainingAction;trainingUsed?:TrainingAction;trainingSeason?:number;trainingCount?:number;
 seasonRatings:Record<number,Snapshot>;contractPreference?:'requestRaise'|'refuseRenewal';
 coachCourses?:number;hasCaptained?:boolean;declinedCaptainClub?:string;medicalReviewSeason?:number}
const bases=B.starting
const clamp=(n:number,min=0,max=100)=>Math.min(max,Math.max(min,n))
const score=(n:number)=>Math.round(clamp(n))
const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
const club=(c:Career)=>clubById(c.clubId??'')??clubByName(c.club)
const persons=Object.keys(LIFE_CAST) as LifePerson[]
const traitMap=[['professional','Profissional exemplar'],['party','Baladeiro'],['leadership','Líder'],
 ['family','Família em primeiro lugar'],['media','Marqueteiro'],['unstable','Instável']] as const
const activeTraits=(tags:CareerLife['tags'])=>{
 const pairs=traitMap.filter(([tag])=>(tags[tag]??0)>=B.traitGate&&
  (tag!=='professional'||(tags.professional??0)>(tags.party??0))&&
  (tag!=='party'||(tags.party??0)>=(tags.professional??0)))
 return pairs.map(([,label])=>label)
}
export const lifeTraitKeys=(life:CareerLife)=>traitMap.filter(([,label])=>life.traits.includes(label)).map(([tag])=>tag)
const clubPeople=(c:Career)=>(['coach','rival'] as const).map((id,i)=>{
 const labels=[['Mauro','Éder','Rafael','Vítor','Henrique'],['Fabrício','André','Murilo','Dante','Renan']]
 return [id,{name:labels[i][hash(c.club+'|'+id)%labels[i].length],level:id==='coach'?(c.coachTrust??50):50}] as const
})
export const lifeOf=(c:Career):CareerLife=>{
 if(c.life)return c.life
 const people=Object.fromEntries(persons.map(id=>[id,{name:LIFE_CAST[id].name,level:id==='agent'?(c.agentTrust??55):id==='partner'?50:65}])) as CareerLife['people']
 Object.assign(people,Object.fromEntries(clubPeople(c)))
 const known=c.agent==='renomado'?renownedAgentById(c.renownedAgentId)?.name:undefined
 if(known)people.agent={...people.agent,name:known}
 if(c.agent==='familia')people.agent={...people.agent,name:LIFE_CAST.mother.name+' · família'}
 return {version:1,metrics:{...bases,mental:c.stats.mental||bases.mental,morale:c.evolution?.morale??bases.morale,
  condition:c.evolution?.condition??bases.condition,form:c.evolution?.form??bases.form,discipline:c.stats.disciplina,family:c.stats.familia,
  image:c.stats.reputacao,training:c.evolution?.training??bases.training,coach:c.coachTrust??bases.coach,fans:c.fanAffinity??bases.fans,fame:score(c.fame/1.5)},
  people,traits:[],tags:{},family:{marital:c.relationship??'solteiro',children:0,home:'familia'},history:[],seen:[],seasonRatings:{}}
}
export const activateCareerLife=(c:Career):Career=>c.life||c.completed||c.rapidSprint?c:{...c,life:lifeOf(c)}
const boundedText=(x:unknown,l:number)=>typeof x==='string'&&x.length<=l
const meter=(x:unknown)=>Number.isInteger(x)&&Number(x)>=0&&Number(x)<=100
export function validCareerLife(x:unknown):x is CareerLife{
 if(!x||typeof x!=='object')return false
 const s=x as CareerLife
 return s.version===1&&!!s.metrics&&Object.keys(bases).every(k=>meter(s.metrics[k as LifeMetric]))&&
  !!s.people&&persons.every(p=>!!s.people[p]&&boundedText(s.people[p].name,60)&&meter(s.people[p].level)&&(s.people[p].last===undefined||boundedText(s.people[p].last,300)))&&
  !!s.tags&&Object.entries(s.tags).length<=36&&Object.values(s.tags).every(meter)&&
  Array.isArray(s.traits)&&s.traits.length<=6&&s.traits.every(t=>traitMap.some(([,s])=>s===t))&&
  !!s.family&&['solteiro','namorando','casado','separado'].includes(s.family.marital)&&Number.isInteger(s.family.children)&&s.family.children>=0&&s.family.children<=9&&['sozinho','familia','parceiro'].includes(s.family.home)&&
  (s.family.engaged===undefined||(typeof s.family.engaged==='boolean'&&(!s.family.engaged||s.family.marital==='namorando')))&&
  (s.coachCourses===undefined||(meter(s.coachCourses)&&s.coachCourses<=B.coachCareer.courses))&&
  (s.hasCaptained===undefined||typeof s.hasCaptained==='boolean')&&(s.declinedCaptainClub===undefined||boundedText(s.declinedCaptainClub,80))&&
  (s.medicalReviewSeason===undefined||meter(s.medicalReviewSeason))&&
  Array.isArray(s.history)&&s.history.length<=B.maxHistory&&s.history.every(h=>!!h&&meter(h.season)&&meter(h.age)&&boundedText(h.title,160)&&boundedText(h.choice,300))&&
  Array.isArray(s.seen)&&s.seen.length<=B.maxEventHistory&&s.seen.every(id=>boundedText(id,100))&&
  (s.focus===undefined||Object.hasOwn(B.training,s.focus))&&(s.trainingUsed===undefined||Object.hasOwn(B.training,s.trainingUsed))&&
  (s.trainingSeason===undefined||meter(s.trainingSeason))&&(s.trainingCount===undefined||(meter(s.trainingCount)&&s.trainingCount<=B.maxTrainingPerSeason))&&
  (s.contractPreference===undefined||['requestRaise','refuseRenewal'].includes(s.contractPreference))&&
  !!s.seasonRatings&&Object.entries(s.seasonRatings).length<=32&&Object.entries(s.seasonRatings).every(([y,v])=>/^\d{1,2}$/.test(y)&&!!v&&meter(v.overall)&&Number.isFinite(v.rating)&&v.rating>=0&&v.rating<=10&&meter(v.injuries))
}
const labels:Partial<Record<LifeMetric,string>>={morale:'Moral',mental:'Saúde mental',condition:'Condição',discipline:'Disciplina',adaptation:'Adaptação'}
export function lifeMatchModifiers(c:Career){
 const m=c.life?.metrics
 if(!m)return {rating:0,injury:1,trust:0,offer:0,reasons:[] as string[]}
 const d=(k:LifeMetric)=>m[k]-bases[k]
 const w=B.performance
 const contributions={morale:d('morale')*w.moral,mental:d('mental')*w.mental,
  condition:d('condition')*w.condition,discipline:d('discipline')*w.discipline,adaptation:d('adaptation')*w.adaptation}
 const raw=Object.values(contributions).reduce((a,b)=>a+b,0)
 const rating=Number(clamp(raw,-w.max,w.max).toFixed(1))
 const reasons=Object.entries(contributions).filter(([,v])=>Math.abs(v)>=.10)
  .map(([k,v])=>labels[k as LifeMetric]+': '+(v>0?'+':'')+v.toFixed(1).replace('.',',')+' no cálculo da nota')
 const i=B.injury,t=B.trust,o=B.offers
 const injury=clamp(1-d('mental')*i.mental-d('condition')*i.condition-d('discipline')*i.discipline,i.min,i.max)
 const trust=Math.round(clamp(d('mental')*t.mental+d('condition')*t.condition+d('discipline')*t.discipline,-t.max,t.max))
 const offer=Math.round(clamp(d('discipline')*o.discipline+d('adaptation')*o.adaptation+
  ((c.life?.people.agent.level??55)-55)*o.agent-((c.rapidLuxuryDebt??0)>c.money*.35?o.debtorLeverage:0),-o.max,o.max))
 return {rating,injury,trust,offer,reasons}
}
const append=(life:CareerLife,c:Career,title:string,choice:string):CareerLife=>({...life,
 history:[...life.history,{season:c.year+1,age:c.age,title:title.slice(0,160),choice:choice.slice(0,300)}].slice(-B.maxHistory)})
function change(life:CareerLife,effects:Partial<Record<LifeMetric,number>>,tags:readonly LifeTag[]=[]):CareerLife{
 const next={...life,metrics:{...life.metrics},tags:{...life.tags}}
 for(const key of Object.keys(bases) as LifeMetric[])next.metrics[key]=score(next.metrics[key]+(effects[key]??0))
 for(const key of tags)next.tags[key]=Math.min(99,(next.tags[key]??0)+1)
 next.traits=activeTraits(next.tags)
 return next
}
function stampPerson(life:CareerLife,p:LifePerson|undefined,delta:number,last:string):CareerLife{
 if(!p)return life
 const prev=life.people[p]
 return {...life,people:{...life.people,[p]:{...prev,level:score(prev.level+delta),last:last.slice(0,300)}}}
}
function impact(c:Career,before:CareerLife,life:CareerLife):Career{
 const d=(k:LifeMetric)=>life.metrics[k]-before.metrics[k]
 const e=c.evolution
 return {...c,life,
  evolution:e?{...e,condition:score(e.condition+d('condition')*.55),morale:score(e.morale+d('morale')*.65),
   form:score(e.form+d('form')*.6),training:score(e.training+d('training'))}:e,
  stats:{...c.stats,disciplina:score(c.stats.disciplina+d('discipline')*.4),
   familia:score(c.stats.familia+d('family')*.5),reputacao:score(c.stats.reputacao+d('image')*.25)},
  fanAffinity:score((c.fanAffinity??50)+d('fans')),agentTrust:score((c.agentTrust??55)+(life.people.agent.level-before.people.agent.level)),
  relationship:life.family.marital==='separado'?'solteiro':life.family.marital}
}
const asRole=(c:Career)=>c.squadRole==='disputa'?'rotacao':c.squadRole??'reserva'
const material=(s:string,l:CareerLife)=>s.replace(/\{([a-z]+)\}/g,(m,k:string)=>l.people[k as LifePerson]?.name??m)
const eventById=new Map(LIFE_EVENTS.map(e=>[e.id,e]))
const debtPenalty=(c:Career)=>((c.rapidLuxuryDebt??0)>c.money*.35)
const costOf=(c:Career,x:LifeChoice)=>Math.round((c.monthlySalary||B.reserveSalary)*-(x.cashMonths??0))
const recoveryCanBeReviewed=(c:Career,l:CareerLife)=>Boolean(c.recovery?.approach&&
 c.recovery.approach!=='cirurgia'&&c.recovery.approach!=='adiantada'&&l.medicalReviewSeason!==c.year+1)
function qualifies(c:Career,l:CareerLife,e:LifeEvent){
 if(l.seen.includes(e.id))return false
 const w=e.when
 if(!w)return true
 const m=l.metrics
 const threshold=(q:typeof w.min,lower:boolean)=>Object.entries(q??{}).every(([key,n])=>lower?m[key as LifeMetric]>=n:m[key as LifeMetric]<=n)
 const abroad=Boolean(club(c)?.country&&club(c)?.country!==c.nationality)
 const traitKeys=lifeTraitKeys(l)
 const relation=e.person?l.people[e.person].level:50
 return (c.age>=(w.minAge??0)&&c.year>=(w.minSeasons??0))&&threshold(w.min,true)&&threshold(w.max,false)&&
  (!w.hobby||w.hobby.includes(c.lifestyle?.hobby??'nenhum'))&&(!w.personality||w.personality.includes(c.lifestyle?.personality??'equilibrado'))&&
  Object.entries(w.tags??{}).every(([tag,n])=>(l.tags[tag as LifeTag]??0)>=n)&&
  (!w.traits||w.traits.every(tag=>traitKeys.includes(tag)))&&!w.excludesTraits?.some(tag=>traitKeys.includes(tag))&&(!w.marital||w.marital.includes(l.family.marital))&&
  (w.engaged===undefined||w.engaged===Boolean(l.family.engaged))&&(!w.home||w.home.includes(l.family.home))&&
  (w.minChildren===undefined||l.family.children>=w.minChildren)&&(w.maxChildren===undefined||l.family.children<=w.maxChildren)&&
  (w.captain===undefined||((c.captainClub===c.club)===w.captain&&l.declinedCaptainClub!==c.club))&&
  (w.minCourses===undefined||(l.coachCourses??0)>=w.minCourses)&&(w.maxCourses===undefined||(l.coachCourses??0)<=w.maxCourses)&&
  (w.minInjuryGames===undefined||(c.recovery?.gamesRemaining??0)>=w.minInjuryGames)&&(w.maxInjuryGames===undefined||(c.recovery?.gamesRemaining??0)<=w.maxInjuryGames)&&
  (w.ripeInjuryReview===undefined||w.ripeInjuryReview===recoveryCanBeReviewed(c,l))&&
  (w.relationMin===undefined||relation>=w.relationMin)&&(w.relationMax===undefined||relation<=w.relationMax)&&
  (w.abroad===undefined||w.abroad===abroad)&&(w.injured===undefined||w.injured===!!c.recovery)&&(!w.role||w.role.includes(asRole(c)))
}
export function lifeEventFor(c:Career,slot:string,scope:'any'|'marcos'='any'):Event|undefined{
 if(!c.life||c.completed)return
 const l=c.life
 const candidates=LIFE_EVENTS.filter(e=>(scope==='any'||e.set==='marcos')&&qualifies(c,l,e)&&e.choices.filter(x=>costOf(c,x)<=c.money).length>=2)
 if(!candidates.length)return
 const urgent=candidates.filter(e=>e.when?.tags||e.when?.traits||e.when?.relationMax!==undefined||e.when?.injured)
 const exclusive=candidates.filter(e=>e.when?.personality||e.when?.hobby)
 const key=c.seed+'|vida|'+c.year+'|'+slot,roll=hash(key)
 const currentStage=candidates.filter(e=>e.when?.engaged===true&&e.person==='partner'&&Boolean(l.family.engaged))
 const accessibleCourses=candidates.filter(e=>e.choices.some(x=>x.coachCourses))
 const storyReview=candidates.filter(e=>e.when?.ripeInjuryReview&&recoveryCanBeReviewed(c,l))
 const pack=candidates.filter(e=>e.set==='marcos')
 const list=storyReview.length&&roll%4===0?storyReview:currentStage.length&&roll%3===0?currentStage:
  accessibleCourses.length&&roll%5===0?accessibleCourses:urgent.length&&roll%5<3?urgent:
  exclusive.length&&roll%4===0?exclusive:pack.length&&roll%3===0?pack:candidates
 const e=list[hash(key+'|ordem')%list.length]
 const medical=e.when?.ripeInjuryReview?c.recovery:undefined
 const projection=medical?' Ainda restam '+medical.gamesRemaining+' '+(medical.gamesRemaining===1?'jogo':'jogos')+
  ' (cerca de '+weeksForGames(medical.gamesRemaining)+' sem.).':''
 return {id:'vida-ligada-'+e.id,title:material(e.title,l),story:material(e.description,l)+projection,
  category:e.kind==='profissional'?'campo':'pessoal',visual:medical?'health':e.kind==='profissional'?'training':'home',
  choices:e.choices.filter(x=>costOf(c,x)<=c.money).map((x):Choice=>({
   label:material(x.label,l),description:material(x.detail,l)+(costOf(c,x)>0?' Custo: '+transferMoney(costOf(c,x),'Brasil')+'.':costOf(c,x)<0?' Entrada prevista: '+transferMoney(-costOf(c,x),'Brasil')+'.':''),effects:{},money:costOf(c,x)?-costOf(c,x):undefined,
   headline:x.news?material(x.news,l):undefined,fame:x.impacts.fame,coachTrust:x.impacts.coach,
   readiness:x.impacts.form!==undefined?Math.round(x.impacts.form*.5):undefined,
   ...(x.action==='requestLoan'||x.action==='refuseReserve'?{contractAction:'pedir-emprestimo' as const}:x.action==='requestExit'?{contractAction:'pedir-venda' as const}:{}),
   ...(x.action==='playThroughPain'?{recoveryApproach:'adiantada' as const}:x.action==='restFromPain'?{recoveryApproach:'integral' as const}:{}),
   lifeSelection:{event:e.id,choice:x.id},
  }))}
}
export function applyLinkedChoice(before:Career,after:Career,event:Event,choice:Choice):Career{
 if(!before.life)return after
 const l=after.life??before.life
 const select=choice.lifeSelection
 if(select){
  const entry=eventById.get(select.event)
  const option=entry?.choices.find(x=>x.id===select.choice)
  if(!entry||!option||l.seen.includes(entry.id))return after
  const x=option
  const effects={...x.impacts}
  if(x.action==='restFromPain')effects.condition=(effects.condition??0)+3
  if(x.action==='requestRaise')effects.coach=(effects.coach??0)-1
  let updated=change(l,effects,x.tags)
  updated={...updated,metrics:{...updated.metrics,coach:after.coachTrust??updated.metrics.coach,fame:score(after.fame/1.5)}}
  updated=stampPerson(updated,entry.person,x.relation??0,material(x.detail,l))
  const marital=x.marital??l.family.marital
  const captainAccepted=x.action==='acceptCaptaincy'&&before.club===after.club
  const captainDeclined=x.action==='declineCaptaincy'
  const medical=x.medicalReview&&after.recovery&&recoveryCanBeReviewed(before,l)?
   recoveryDecision({...after.recovery,approach:undefined} as NonNullable<Career['recovery']>,x.medicalReview,before.age,
    updated.metrics.condition,hash(before.seed+'|vida-reavaliacao|'+before.year)/4294967296):undefined
  updated={...updated,seen:[...updated.seen,entry.id].slice(-B.maxEventHistory),
   coachCourses:x.coachCourses?Math.min(B.coachCareer.courses,(l.coachCourses??0)+x.coachCourses):l.coachCourses,
   hasCaptained:captainAccepted||Boolean(l.hasCaptained)||Boolean(before.captainClub),
   declinedCaptainClub:captainDeclined?before.club:l.declinedCaptainClub,
   medicalReviewSeason:medical?before.year+1:l.medicalReviewSeason,
   contractPreference:x.action==='requestRaise'||x.action==='refuseRenewal'?x.action:updated.contractPreference,
   family:{marital,engaged:marital==='namorando'?(x.engaged??l.family.engaged):undefined,
    children:score(clamp(l.family.children+(x.children??0),0,9)),home:x.home??l.family.home}}
  updated=append(updated,before,event.title,choice.label)
  const evaluation=medical?.detail
  const news=evaluation&&after.pendingNews?{...after.pendingNews,
   headline:medical?.setback?'Reavaliação adia a volta do atleta':after.pendingNews.headline,
   summary:evaluation,future:'Prazo atualizado no departamento médico antes da próxima partida.'}:undefined
  if(medical)after={...after,recovery:medical.recovery}
  if(news)after={...after,pendingNews:news,newsArchive:after.newsArchive?.map(item=>item.id===news.id?news:item)}
  if(captainAccepted)after={...after,captainClub:after.club}
  return impact(after,l,updated)
 }
 const d=choice.effects
 const off=event.category==='pessoal'||event.category==='imagem'
 const social=/noitada|festa|convite|balada/i.test(event.title+' '+event.id)
 const late=social&&((choice.readiness??0)<-4||(d.disciplina??0)<-2)
 const goodTraining=!off&&((d.disciplina??0)>2||(d.talento??0)>2)
 const update:Partial<Record<LifeMetric,number>>={
  family:Math.round((d.familia??0)*.75),discipline:Math.round((d.disciplina??0)*.75),
  mental:Math.round((d.mental??0)*.42)+(late?-2:0),morale:Math.round((d.mental??0)*.55),image:Math.round((d.reputacao??0)*.7),
  condition:Math.round((d.fisico??0)*.45+(choice.readiness??0)*.28),form:Math.round((choice.readiness??0)*.35),
  friendships:social?(late?5:((d.familia??0)>0?2:-2)):0,training:goodTraining?2:0,
 }
 const tags:LifeTag[]=[]
 if(late)tags.push('party')
 if(goodTraining)tags.push('professional')
 if((update.family??0)>=3)tags.push('family')
 if((update.image??0)>=4)tags.push('media')
 if(choice.relationship&&l.family.marital!==choice.relationship){
  const next=change(l,update,tags)
  next.family={...l.family,marital:choice.relationship,engaged:undefined,home:choice.relationship==='casado'?'parceiro':l.family.home}
  return {...after,life:append(next,before,event.title,choice.label)}
 }
 if(!Object.values(update).some(Boolean)&&!tags.length)return after
 return {...after,life:append(change(l,update,tags),before,event.title,choice.label)}
}
export function recordLifeTransfer(before:Career,after:Career):Career{
 if(!before.life||before.club===after.club)return after
 const start=after.life??before.life
 if(start.history.at(-1)?.title==='Novo clube: '+after.club&&start.history.at(-1)?.season===before.year+1)return after
 const foreign=club(before)?.country!==club(after)?.country
 const t=B.transfer
 let life=change(start,foreign?{adaptation:-t.adapt,mental:-t.mental,family:-t.family,image:t.fame}:{adaptation:-t.localAdapt})
 life={...life,hasCaptained:life.hasCaptained||Boolean(before.captainClub),declinedCaptainClub:undefined,people:{...life.people,...Object.fromEntries(clubPeople(after))}}
 life=append(life,before,'Novo clube: '+after.club,foreign?'Mudança de país: adaptação e distância da família.':'Novo vestiário e novo treinador.')
 return impact(after,start,life)
}
export function settleLifeSeason(before:Career,after:Career,s:SeasonSummary):Career{
 if(!before.life||s.season!==after.year||after.year<=before.year)return after
 const l=after.life??before.life
 if(l.seasonRatings[s.season])return after
 const m=lifeMatchModifiers(after)
 const production=(s.goals+s.assists*.7)/Math.max(1,s.matches)
 const rating=s.matches?Number(clamp(6.05+production*.62+(s.minutes??0)/Math.max(1,s.matches)/210+m.rating,3.5,9.7).toFixed(1)):0
 const overall=after.evolution?.seasonOverall??Math.round(after.previousOverall??50)
 const drift=Object.fromEntries((['mental','morale','condition','form','training'] as const).map(k=>[k,Math.round((bases[k]-l.metrics[k])*(1-B.formCarry))]))
 let next=change(l,{...drift,adaptation:l.metrics.adaptation<bases.adaptation?8:1,
  coach:(after.coachTrust??50)-l.metrics.coach,mental:(drift.mental??0)+(s.champion?2:0)})
 if(next.people.partner.level<25&&(next.family.marital==='casado'||next.family.marital==='namorando')){
  next=append(change(next,{mental:-9,morale:-6,condition:-3},['unstable']),before,'Fim do relacionamento','O afastamento acumulado virou uma separação.')
  next={...next,family:{...next.family,marital:'separado',engaged:undefined,home:'sozinho'}}
 }
 const tags=next.tags
 if((tags.party??0)>=3&&next.family.marital!=='solteiro'&&(l.metrics.family<55||l.metrics.mental<45))
  next=stampPerson(next,'partner',-5,'Os compromissos perdidos aumentaram a distância entre vocês.')
 // Completing a season only records captaincy already earned by a real choice.
 if(after.captainClub&&!next.hasCaptained)next={...next,hasCaptained:true}
 return {...after,relationship:next.family.marital==='separado'?'solteiro':next.family.marital,
  life:{...next,people:{...next.people,coach:{...next.people.coach,level:after.coachTrust??50}},
   seasonRatings:{...next.seasonRatings,[s.season]:{overall,rating,injuries:Math.max(0,after.injuries-before.injuries)}}}}
}
export function lifeTrainingQuote(c:Career,action:TrainingAction){
 const item=B.training[action],l=lifeOf(c),used=l.trainingSeason===c.year+1?l.trainingCount??0:0
 const cost=Math.round((c.monthlySalary??B.reserveSalary)*item.cost)
 const reason=c.completed?'A carreira já terminou.':c.pendingFixture||c.pendingPostMatchPress||c.pendingGoalMoment?'Conclua a partida antes de marcar outro treino.':
  used>=B.maxTrainingPerSeason?'Limite de sessões extras desta fase do calendário.':cost>c.money?'Saldo insuficiente para agendar.':
  c.recovery&&(action==='extra'||action==='fisico')?'Você está no departamento médico.':undefined
 return {cost,effects:item.effects,available:!reason,reason}
}
export function takeLifeTraining(c:Career,action:TrainingAction):Career{
 const q=lifeTrainingQuote(c,action);if(!q.available)return c
 const l=lifeOf(c), n=l.trainingSeason===c.year+1?l.trainingCount??0:0
 const updated=append(change(l,q.effects,action==='extra'||action==='tatico'?['professional']:[]),c,'Plano de treino',action)
 return impact({...c,money:c.money-q.cost,finance:financeMovement(c,'Preparação · '+action,-q.cost)},l,{...updated,trainingUsed:action,trainingCount:n+1,trainingSeason:c.year+1,
  focus:['fisico','tecnico','tatico','mental','descanso'].includes(action)?action:l.focus})
}
export function legacyLifeCoachEligibility(c:Career){
 const l=lifeOf(c),b=B.coachCareer
 const minutes=(c.seasonHistory??[]).reduce((a,s)=>a+(s.minutes??s.matches*60),0)
 const captain=Boolean(l.hasCaptained||c.captainClub)
 const requirements=[
  {label:'Disciplina',current:l.metrics.discipline,target:b.discipline,met:l.metrics.discipline>=b.discipline},
  {label:'Decisões de liderança',current:l.tags.leadership??0,target:b.leadership,met:(l.tags.leadership??0)>=b.leadership},
  {label:'Minutos jogados ou capitania',current:minutes,target:b.minutes,met:captain||minutes>=b.minutes,
   detail:captain?'Capitania reconhecida':undefined},
  {label:'Etapas de formação',current:l.coachCourses??0,target:b.courses,met:(l.coachCourses??0)>=b.courses},
 ]
 return {eligible:requirements.every(r=>r.met),requirements}
}
export function legacyLifePaths(c:Career){
 const l=lifeOf(c),t=l.tags
 const coach=legacyLifeCoachEligibility(c)
 const results=[
  {id:'tecnico',title:'Técnico',eligible:coach.eligible,requirements:coach.requirements,text:coach.eligible?'Sua formação, disciplina, experiência e liderança abriram portas.':'Para treinar um time, cumpra todos os requisitos abaixo até se aposentar.'},
  {id:'comentarista',title:'Comentarista',eligible:(t.media??0)>=3||c.fame>=85,text:'As entrevistas e a imagem pública construíram uma audiência.'},
  {id:'empresario',title:'Empresário',eligible:l.people.agent.level>=65&&(t.professional??0)>=3,text:'Os contatos e a relação com representantes ajudam a montar uma agência.'},
  {id:'base',title:'Dono de escolinha',eligible:c.money>(c.monthlySalary??B.reserveSalary)*8,text:'A reserva financeira permite investir na formação de atletas.'},
  {id:'tranquilo',title:'Vida fora do futebol',eligible:true,text:debtPenalty(c)||c.money<(c.monthlySalary??B.reserveSalary)*2?'O orçamento apertou: o primeiro desafio é reorganizar as contas.':'Você tem reservas para escolher o próximo passo com calma.'}
 ]
 return results
}
