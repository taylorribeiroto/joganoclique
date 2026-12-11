import {renownedAgentById} from './renowned-agents.ts'
import {financeAcquireAsset,financeDebt,financeMovement} from './life-finance.ts'
import {roleFromTrust,type Career,type Choice,type Event,type SeasonSummary} from './engine.ts'
import {clubById,clubByName} from './clubs.ts'
import {LIFE_BALANCE as B} from './life-balance.ts'
import {FAMILY_BALANCE as F} from './family-balance.ts'
import {FAMILY_EVENTS,type FamilyEvent,type FamilyStage} from './family-events.ts'
import {CELEBRITY_BALANCE} from './celebrity-balance.ts'
import {recoveryDecision} from './story-football.ts'
import {weeksForGames} from './career-evolution.ts'
import {transferMoney} from './transfer-currency.ts'
import {LIFE_CAST,LIFE_EVENTS,type LifeEvent,type LifeChoice,type LifeMetric,type LifeTag,type LifePerson,type LifeHome,type LifeMarital} from './life-events.ts'
import {contractDeskBlock,currentCounter,professionalArcAllowed,professionalMoney,PROFESSIONAL_ARC_EVENTS,
 RAISE_COUNTER,settleProfessionalArc,validCareerOffice,type CareerOffice,type ProfessionalArcKind} from './professional-arc-events.ts'
export type TrainingAction=keyof typeof B.training
type Metrics=Record<LifeMetric,number>
type Person={name:string;level:number;last?:string}
type Child=Person&{id:string;bornSeason:number}
type Family={
 marital:LifeMarital;children:number;home:LifeHome;engaged?:boolean;togetherSince?:number;engagedSince?:number;marriedSince?:number;
 childExpectedSince?:number;childOtherParent?:string;declinedChildren?:boolean;childrenRecords?:Child[];
 lastFamilyEventSeason?:number;lastFamilyReason?:string;seasonPartyTotal?:number;legacyWaitSeason?:number;
}
type Entry={season:number;age:number;title:string;choice:string}
type Snapshot={overall:number;rating:number;injuries:number}
export type CareerLife={version:1;metrics:Metrics;people:Record<LifePerson,Person>;traits:string[];tags:Partial<Record<LifeTag,number>>;
 family:Family;history:Entry[];seen:string[];
 focus?:TrainingAction;trainingUsed?:TrainingAction;trainingSeason?:number;trainingCount?:number;
 seasonRatings:Record<number,Snapshot>;contractPreference?:'requestRaise'|'refuseRenewal';
 coachCourses?:number;hasCaptained?:boolean;declinedCaptainClub?:string;medicalReviewSeason?:number;office?:CareerOffice}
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
function validFamily(f:Family){
 return !!f&&['solteiro','namorando','casado','separado'].includes(f.marital)&&meter(f.children)&&f.children<=F.maxChildren&&
  ['sozinho','familia','parceiro','propria','mansao'].includes(f.home)&&
  (f.engaged===undefined||typeof f.engaged==='boolean'&&(!f.engaged||f.marital==='namorando'))&&
  [f.togetherSince,f.engagedSince,f.marriedSince,f.childExpectedSince,f.lastFamilyEventSeason,f.seasonPartyTotal,f.legacyWaitSeason].every(x=>x===undefined||meter(x))&&
  (f.declinedChildren===undefined||typeof f.declinedChildren==='boolean')&&
  (f.lastFamilyReason===undefined||boundedText(f.lastFamilyReason,300))&&
  (f.childOtherParent===undefined||boundedText(f.childOtherParent,60))&&
  (f.childrenRecords===undefined||Array.isArray(f.childrenRecords)&&f.childrenRecords.length===f.children&&
   new Set(f.childrenRecords.map(x=>x?.id)).size===f.children&&f.childrenRecords.every(x=>!!x&&boundedText(x.id,34)&&boundedText(x.name,60)&&meter(x.level)&&
    meter(x.bornSeason)&&(x.last===undefined||boundedText(x.last,300))))
}
export function validCareerLife(x:unknown):x is CareerLife{
 if(!x||typeof x!=='object')return false
 const s=x as CareerLife
 return s.version===1&&!!s.metrics&&Object.keys(bases).every(k=>meter(s.metrics[k as LifeMetric]))&&
  (s.office===undefined||validCareerOffice(s.office))&&
  !!s.people&&persons.every(p=>!!s.people[p]&&boundedText(s.people[p].name,60)&&meter(s.people[p].level)&&(s.people[p].last===undefined||boundedText(s.people[p].last,300)))&&
  !!s.tags&&Object.entries(s.tags).length<=36&&Object.values(s.tags).every(meter)&&
  Array.isArray(s.traits)&&s.traits.length<=6&&s.traits.every(t=>traitMap.some(([,s])=>s===t))&&
  validFamily(s.family)&&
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
  ((c.life?.people.agent.level??55)-55)*o.agent-(financeDebt(c.finance,c.rapidLuxuryDebt)>c.money*.35?o.debtorLeverage:0),-o.max,o.max))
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
const material=(s:string,l:CareerLife)=>s.replace(/\{([a-z]+)\}/g,(m,k:string)=>k==='child'?(l.family.childrenRecords?.[0]?.name??'Seu filho'):l.people[k as LifePerson]?.name??m)
const eventById=new Map<string,LifeEvent>([...LIFE_EVENTS,...FAMILY_EVENTS,...PROFESSIONAL_ARC_EVENTS,RAISE_COUNTER].map(e=>[e.id,e]))
const debtPenalty=(c:Career)=>financeDebt(c.finance,c.rapidLuxuryDebt)>c.money*.35
const propertySplit=(c:Career)=>Math.round((c.finance?.propertyAssets??0)*F.divorce.propertyShare)
const costOf=(c:Career,x:LifeChoice)=>x.office?.action==='exitPush'?-professionalMoney(c,x):x.splitProperty?
 Math.min(c.money,Math.round(Math.max(c.money*F.divorce.cashShare,(c.monthlySalary||B.reserveSalary)*F.divorce.minimumMonths))):
 Math.round((c.monthlySalary||B.reserveSalary)*-(x.cashMonths??0))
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
function eligibleFamilyStages(c:Career,l:CareerLife):{arc?:FamilyStage;optional:FamilyStage[]}{
 const f=l.family,relation=l.people.partner.level, m=F.minimumAge,r=F.minimumRelation,w=F.stageGap
 const ripe=(year:number|undefined)=>year===undefined?c.year>=(f.legacyWaitSeason??0)+F.legacyDelay:c.year-year>=w
 const expected=f.childExpectedSince??((l.tags.familyPlanning??0)>0&&!f.children&&!l.seen.includes('vida-chegada-filho')?Math.max(0,c.year-1):undefined)
 let arc:FamilyStage|undefined
 if(expected!==undefined&&c.year-expected>=F.birthGap&&c.age>=m.birth&&f.children<F.maxChildren)arc='birth'
 else if((f.marital==='namorando'||f.marital==='casado')&&relation<=r.crisis)arc='crisis'
 else if((f.marital==='solteiro'||f.marital==='separado')&&c.age>=m.dating&&ripe(f.togetherSince))arc='dating'
 else if(f.marital==='namorando'&&!f.engaged&&c.age>=m.engagement&&ripe(f.togetherSince))arc=relation>=r.engagement?'engagement':'repair'
 else if(f.marital==='namorando'&&f.engaged&&c.age>=m.wedding&&ripe(f.engagedSince))arc=relation>=r.wedding?'wedding':'repair'
 else if(f.marital==='casado'&&!f.children&&!f.declinedChildren&&expected===undefined&&c.age>=m.planning&&ripe(f.marriedSince))arc=relation>=r.planning?'planning':'repair'
 const optional:FamilyStage[]=[]
 if(l.metrics.family<=F.missedTime.minFamily||Math.min(l.people.father.level,l.people.mother.level)<=F.missedTime.minFamily)optional.push('parents')
 if((f.marital==='namorando'||f.marital==='casado')&&relation<r.repair)optional.push('repair')
 if(f.children>0)optional.push('children')
 optional.push('housing')
 return {arc,optional}
}

/** Uma escolha de família por temporada; ofertas sem custo permitem seguir a história com caixa baixo. */
export function familyEventFor(c:Career,slot:string,scope:'arc'|'optional'|'any'='any'):Event|undefined{
 if(!c.life||c.completed||c.age<F.firstAdultAge)return
 const l=c.life, f=l.family
 if(f.lastFamilyEventSeason===c.year)return
 const {arc,optional}=eligibleFamilyStages(c,l)
 const marital=f.marital
 const eligible=(e:FamilyEvent)=>{
  if(l.seen.includes(e.id)||e.choices.filter(x=>costOf(c,x)<=c.money).length<2)return false
  const wage=c.monthlySalary||B.reserveSalary, house=F.eligibleHouseCashMonths
  switch(e.id){
   case 'familia-bens-no-divorcio':return marital==='casado'
   case 'familia-fim-sem-nota':return marital==='namorando'
   case 'familia-a-primeira-chave':return f.home==='familia'
   case 'familia-duas-chaves':return (marital==='namorando'||marital==='casado')&&f.home==='sozinho'
   case 'familia-comprar-endereco':return (f.home==='sozinho'||f.home==='parceiro')&&c.money>=wage*house.propria
   case 'familia-casa-com-portaria':return f.home==='propria'&&c.money>=wage*house.mansao&&c.fame>=F.mansionFame
   case 'familia-escola-e-aula-tatica':return c.year-(f.childrenRecords?.[0]?.bornSeason??Math.max(0,c.year-4))>=F.schoolAge
   default:return true
  }
 }
 const pools=scope==='optional'?optional:scope==='arc'?(arc?[arc]:[]):[...(arc?[arc]:[]),...optional]
 for(const stage of pools){
  const events=FAMILY_EVENTS.filter(e=>e.familyStage===stage&&eligible(e))
  if(!events.length)continue
  const selected=events[hash(c.seed+'|familia|'+c.year+'|'+slot+'|'+stage)%events.length]
  const withBirthParent=stage==='birth'&&f.childOtherParent?{...l,people:{...l.people,partner:{...l.people.partner,name:f.childOtherParent}}}:l
  return buildLifeEvent(c,withBirthParent,selected)
 }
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
 return buildLifeEvent(c,l,list[hash(key+'|ordem')%list.length])
}
function buildLifeEvent(c:Career,l:CareerLife,e:LifeEvent):Event{
 const medical=e.when?.ripeInjuryReview?c.recovery:undefined
 const projection=medical?' Ainda restam '+medical.gamesRemaining+' '+(medical.gamesRemaining===1?'jogo':'jogos')+
  ' (cerca de '+weeksForGames(medical.gamesRemaining)+' sem.).':''
 return {id:'vida-ligada-'+e.id,title:material(e.title,l),story:material(e.description,l)+projection,
  category:e.kind==='profissional'?'campo':'pessoal',visual:medical?'health':e.kind==='profissional'?'training':'home',
  choices:e.choices.filter(x=>costOf(c,x)<=c.money).map((x):Choice=>({
   label:material(x.label,l),description:material(x.detail,l)+(costOf(c,x)>0?' Custo: '+transferMoney(costOf(c,x),'Brasil')+'.':costOf(c,x)<0?' Entrada prevista: '+transferMoney(-costOf(c,x),'Brasil')+'.':'')+
    (x.splitProperty&&propertySplit(c)>0?' Parte do imóvel na divisão: '+transferMoney(propertySplit(c),'Brasil')+'.':''),effects:{},money:costOf(c,x)?-costOf(c,x):undefined,
   headline:x.news?material(x.news,l):undefined,fame:x.impacts.fame,coachTrust:x.impacts.coach,
   readiness:x.impacts.form!==undefined?Math.round(x.impacts.form*.5):undefined,
   ...(x.action==='requestLoan'||x.action==='refuseReserve'?{contractAction:'pedir-emprestimo' as const}:x.action==='requestExit'?{contractAction:'pedir-venda' as const}:{}),
   ...(x.action==='playThroughPain'?{recoveryApproach:'adiantada' as const}:x.action==='restFromPain'?{recoveryApproach:'integral' as const}:{}),
   lifeSelection:{event:e.id,choice:x.id},
  }))}
}
export function professionalMilestoneFor(c:Career,kind:ProfessionalArcKind,slot:string):Event|undefined{
 const l=c.life
 if(!l)return
 const eligible=PROFESSIONAL_ARC_EVENTS.filter(e=>e.arc===kind&&professionalArcAllowed(c,e)&&qualifies(c,l,e)&&
  e.choices.filter(x=>costOf(c,x)<=c.money).length>=2)
 if(!eligible.length)return
 return buildLifeEvent(c,l,eligible[hash(c.seed+'|contratos|'+c.year+'|'+slot)%eligible.length])
}
export function contractRaiseEvent(c:Career):Event|undefined{
 if(!c.life||contractDeskBlock(c))return
 const counter=currentCounter(c)
 const e=buildLifeEvent(c,c.life,counter?RAISE_COUNTER:PROFESSIONAL_ARC_EVENTS[0])
 return counter?{...e,story:e.story+' Novo salário oferecido: '+transferMoney(counter.monthly,'Brasil')+'/mês.'}:e
}
const childNames=['Olívia','Samuel','Lia','Gael','Sofia','Theo','Clara','André','Laura'] as const
function childrenOf(c:Career,f:Family){
 return f.childrenRecords??Array.from({length:f.children},(_,i)=>({
  id:'filho-'+(i+1),name:childNames[(hash(c.seed+'|filhos')+i)%childNames.length],bornSeason:Math.max(0,c.year-4),level:64,
  last:'Vínculo recuperado de uma carreira anterior à atualização.',
 }))
}
export function familyChildren(c:Career):readonly Child[]{return childrenOf(c,lifeOf(c).family)}
function applyFamilyChoice(c:Career,l:CareerLife,e:LifeEvent,x:LifeChoice):Family{
 const f=l.family
 const marital=x.marital??f.marital, stage=e.id.startsWith('familia-')
 const engaged=marital==='namorando'?(x.engaged??f.engaged):undefined
 const partnered=marital==='namorando'||marital==='casado'
 const children=Math.min(F.maxChildren,f.children+(x.children??0))
 const reason=x.impacts.family||e.person==='partner'&&x.relation?material(x.detail,l):f.lastFamilyReason
 let records=f.childrenRecords
 if(x.children||x.childRelation){
  const roster=childrenOf(c,f).map((p,i)=>i===0&&x.childRelation?{...p,level:score(p.level+x.childRelation),last:material(x.detail,l)}:p)
  records=[...roster,...Array.from({length:children-roster.length},(_,i)=>{
   const n=roster.length+i
   return {id:'filho-'+(n+1),name:childNames[(hash(c.seed+'|filhos')+n)%childNames.length],bornSeason:c.year,level:score(67+(x.relation??0)),
    last:material(x.detail,l)}
  })]
 }
 return {...f,marital,engaged,children,home:x.home??f.home,
  ...(marital!==f.marital?{togetherSince:marital==='namorando'||marital==='separado'?c.year:f.togetherSince,declinedChildren:undefined}:{}),
  ...(engaged!==f.engaged?{engagedSince:engaged?c.year:undefined}:{}),
  ...(marital!==f.marital?{marriedSince:marital==='casado'?c.year:undefined}:{}),
  ...(x.planChild||x.tags?.includes('familyPlanning')?{childExpectedSince:c.year,childOtherParent:l.people.partner.name}:{}),
  ...(x.children?{childExpectedSince:undefined,childOtherParent:undefined}:{}),
  ...(x.familyDeclined?{declinedChildren:true}:{}),
  ...(stage?{lastFamilyEventSeason:c.year}:{}),
  ...(records?{childrenRecords:records}:{}),
  ...(reason?{lastFamilyReason:reason}:{}),
  ...(partnered&&f.legacyWaitSeason===undefined?{legacyWaitSeason:c.year}:{}),
 }
}
export function applyLinkedChoice(before:Career,after:Career,event:Event,choice:Choice):Career{
 if(!before.life)return after
 const l=after.life??before.life
 const select=choice.lifeSelection
 if(select){
  const entry=eventById.get(select.event)
  const option=entry?.choices.find(x=>x.id===select.choice)
  const repeatable=entry?.id===PROFESSIONAL_ARC_EVENTS[0].id||entry?.id===RAISE_COUNTER.id
  if(!entry||!option||(!repeatable&&l.seen.includes(entry.id)))return after
  const x=option
  const effects={...x.impacts}
  if(x.action==='restFromPain')effects.condition=(effects.condition??0)+3
  if(x.action==='requestRaise')effects.coach=(effects.coach??0)-1
  let updated=change(l,effects,x.tags)
  updated={...updated,metrics:{...updated.metrics,coach:after.coachTrust??updated.metrics.coach,fame:score(after.fame/1.5)}}
  if(!x.children||!l.family.childOtherParent||l.family.childOtherParent===l.people.partner.name)
   updated=stampPerson(updated,entry.person,x.relation??0,material(x.detail,l))
  const captainAccepted=x.action==='acceptCaptaincy'&&before.club===after.club
  const captainDeclined=x.action==='declineCaptaincy'
  const medical=x.medicalReview&&after.recovery&&recoveryCanBeReviewed(before,l)?
   recoveryDecision({...after.recovery,approach:undefined} as NonNullable<Career['recovery']>,x.medicalReview,before.age,
    updated.metrics.condition,hash(before.seed+'|vida-reavaliacao|'+before.year)/4294967296):undefined
  updated={...updated,seen:[...updated.seen.filter(id=>id!==entry.id),entry.id].slice(-B.maxEventHistory),
   coachCourses:x.coachCourses?Math.min(B.coachCareer.courses,(l.coachCourses??0)+x.coachCourses):l.coachCourses,
   hasCaptained:captainAccepted||Boolean(l.hasCaptained)||Boolean(before.captainClub),
   declinedCaptainClub:captainDeclined?before.club:l.declinedCaptainClub,
   medicalReviewSeason:medical?before.year+1:l.medicalReviewSeason,
   contractPreference:x.action==='requestRaise'||x.action==='refuseRenewal'?x.action:updated.contractPreference,
   family:applyFamilyChoice(before,l,entry,x)}
  updated=append(updated,before,event.title,choice.label)
  if(x.property&&choice.money&&choice.money<0)after={...after,finance:financeAcquireAsset(after,-choice.money,'imovel')}
  if(x.splitProperty&&after.finance){
   const loss=Math.min(after.finance.assets,propertySplit(before))
   const f=after.finance
   after={...after,finance:{...f,assets:f.assets-loss,propertyAssets:Math.max(0,(f.propertyAssets??0)-loss)}}
  }
  if(x.followers!==undefined||x.marital==='casado'||x.splitProperty){
   const pub=after.publicLife
   if(pub)after={...after,publicLife:{...pub,image:score(pub.image+(effects.image??0)),
    followers:Math.round(clamp(pub.followers+(x.followers??0),0,CELEBRITY_BALANCE.followerCap))}}
  }
  const evaluation=medical?.detail
  const news=evaluation&&after.pendingNews?{...after.pendingNews,
   headline:medical?.setback?'Reavaliação adia a volta do atleta':after.pendingNews.headline,
   summary:evaluation,future:'Prazo atualizado no departamento médico antes da próxima partida.'}:undefined
  if(medical)after={...after,recovery:medical.recovery}
  if(news)after={...after,pendingNews:news,newsArchive:after.newsArchive?.map(item=>item.id===news.id?news:item)}
  if(captainAccepted)after={...after,captainClub:after.club}
  const arc=settleProfessionalArc(before,impact(after,l,updated),x,roleFromTrust)
  if(!arc.detail)return arc.career
  const written=arc.career.pendingNews
  return {...arc.career,history:arc.career.history.map((h,i)=>i===arc.career.history.length-1?{...h,outcome:arc.detail!}:h),
   ...(written&&written.eventId===event.id?{
    pendingNews:{...written,summary:arc.detail},
    newsArchive:arc.career.newsArchive?.map(item=>item.id===written.id?{...item,summary:arc.detail!}:item),
   }:{})}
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
  next.family={...l.family,marital:choice.relationship,engaged:undefined,engagedSince:undefined,declinedChildren:undefined,
   togetherSince:choice.relationship==='namorando'?before.year:l.family.togetherSince,
   marriedSince:choice.relationship==='casado'?before.year:undefined,
   home:choice.relationship==='casado'?'parceiro':l.family.home,lastFamilyReason:choice.description.slice(0,300)}
  if(choice.relationship==='namorando')next.people={...next.people,partner:{...next.people.partner,
   level:Math.max(next.people.partner.level,F.minimumRelation.engagement),last:choice.description.slice(0,300)}}
  return {...after,life:append(next,before,event.title,choice.label)}
 }
 if(!Object.values(update).some(Boolean)&&!tags.length)return after
 let next=change(l,update,tags)
 if(next.metrics.family!==l.metrics.family)next={...next,family:{...next.family,lastFamilyReason:choice.description.slice(0,300)}}
 return {...after,life:append(next,before,event.title,choice.label)}
}
export function recordLifeTransfer(before:Career,after:Career):Career{
 if(!before.life||before.club===after.club)return after
 const start=after.life??before.life
 if(start.history.at(-1)?.title==='Novo clube: '+after.club&&start.history.at(-1)?.season===before.year+1)return after
 const foreign=club(before)?.country!==club(after)?.country
 const t=B.transfer
 let life=change(start,foreign?{adaptation:-t.adapt,mental:-t.mental,family:-t.family,image:t.fame}:{adaptation:-t.localAdapt})
 life={...life,hasCaptained:life.hasCaptained||Boolean(before.captainClub),declinedCaptainClub:undefined,
  office:life.office?{lastRaiseSeason:life.office.lastRaiseSeason}:undefined,
  people:{...life.people,...Object.fromEntries(clubPeople(after))}}
 if(foreign){
  const reason='A mudança de país reduziu a convivência presencial com sua família. Uma visita ou conversa pode reaproximar vocês.'
  life={...life,family:{...life.family,lastFamilyReason:reason}}
  life=stampPerson(life,'father',F.abroad.parents,reason)
  life=stampPerson(life,'mother',F.abroad.parents,reason)
  if(life.family.marital==='namorando'||life.family.marital==='casado')life=stampPerson(life,'partner',F.abroad.partner,reason)
 }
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
 const party=next.tags.party??0, f=next.family
 const partyDelta=party-(f.seasonPartyTotal??party)
 if(partyDelta>=F.missedTime.partyDelta&&(f.marital==='namorando'||f.marital==='casado')&&l.metrics.family<F.missedTime.minFamily){
  const reason='Nesta temporada você acumulou noitadas e perdeu tempo de convivência que tinha combinado com a família.'
  next=stampPerson(next,'partner',F.missedTime.relationshipDelta,reason)
  next=append(next,before,'Tempo a dois ficou para trás',reason)
  next={...next,family:{...next.family,lastFamilyReason:reason}}
 }
 next={...next,family:{...next.family,seasonPartyTotal:party}}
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
 let updated=append(change(l,q.effects,action==='extra'||action==='tatico'?['professional']:[]),c,'Plano de treino',action)
 if(updated.metrics.family!==l.metrics.family)updated={...updated,family:{...updated.family,
  lastFamilyReason:'O treino extra ocupou parte do tempo que você poderia passar com a família.'}}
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
