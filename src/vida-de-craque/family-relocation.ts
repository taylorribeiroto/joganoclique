import {clubById,clubByName} from './clubs.ts'
import type {Career} from './engine.ts'
import {financeMovement} from './life-finance.ts'
import {recordLifeHistory} from './life-history.ts'
import {transferMoney} from './transfer-currency.ts'

export type FamilyRelocationChoice='acompanhar'|'visitas'|'ficar'
export type FamilyRelocation={season:number;club:string;from:string;to:string;decision?:FamilyRelocationChoice}
const country=(c:Career)=>(clubById(c.clubId??'')??clubByName(c.club))?.country
const options=new Set<FamilyRelocationChoice>(['acompanhar','visitas','ficar'])
const names=(x:unknown):x is string=>typeof x==='string'&&x.trim().length>0&&x.length<=80
export function validFamilyRelocation(r:unknown):r is FamilyRelocation{
 if(!r||typeof r!=='object')return false
 const p=r as Partial<FamilyRelocation>
 return Number.isInteger(p.season)&&p.season!>=1&&p.season!<=25&&names(p.club)&&names(p.from)&&names(p.to)&&p.from!==p.to&&
  (p.decision===undefined||options.has(p.decision))
}
const familyEligible=(c:Career)=>!!c.life&&(c.life.family.children>0||c.life.family.marital==='casado'||c.life.family.marital==='namorando')

/** Only a committed international change can create a plan. Scouting, refused and domestic deals never do. */
export function stageFamilyRelocation(before:Career,after:Career):Career{
 const previous=country(before),target=country(after),life=after.life
 if(!previous||!target||previous===target||!life||!familyEligible(after)||after.completed)return after
 const former=life.family.relocation
 if(former?.club===after.club&&former.season===after.year+1&&former.to===target)return after
 const from=life.family.residenceCountry??previous
 return {...after,life:{...life,family:{...life.family,residenceCountry:from,
  relocation:from===target?undefined:{from,to:target,club:after.club,season:after.year+1}}}}
}
const limits={
 acompanhar:{label:'Mudar com a família',details:'Preserva a convivência, mas mudança, documentação e organização da casa pesam no caixa e no preparo.'},
 visitas:{label:'Manter a casa e programar visitas',details:'A família mantém a rotina onde já vive; as viagens aliviam a distância, mas têm um custo.'},
 ficar:{label:'Manter a família onde está, sem pacote de viagens',details:'Preserva o caixa e a rotina da família; a distância pesa mais no vínculo.'},
} as const
const cap=(n:number)=>Math.max(0,Math.min(100,n))
export function familyRelocationView(c:Career){
 const move=c.life?.family.relocation
 if(!move||move.decision||move.club!==c.club||move.season!==c.year+1||c.completed||!familyEligible(c))return
 const salary=Math.max(2_500,c.monthlySalary??0)
 const children=Math.min(4,c.life!.family.children)
 const costs={acompanhar:Math.round(Math.min(150_000,Math.max(8_000,salary*.22)+children*2_800)),
  visitas:Math.round(Math.min(48_000,Math.max(3_400,salary*.12)+children*850)),ficar:0}
 const blocked=c.pendingFixture||c.pendingGoalMoment||c.pendingPostMatchPress||c.pendingMarket
 const reserve=Math.round(salary*.5)
 const choices=[...options].map(id=>{
  const cost=costs[id],reason=blocked?'Conclua o lance ou a janela atual.':cost&&c.money<cost+reserve?'O caixa não cobre este plano e a reserva mínima.':undefined
  return {id,cost,reason,...limits[id]}
 })
 return {...move,choices}
}
export function chooseFamilyRelocation(c:Career,choice:FamilyRelocationChoice):Career{
 const view=familyRelocationView(c),selected=view?.choices.find(x=>x.id===choice),life=c.life
 if(!view||!selected||selected.reason||!life)return c
 const together=choice==='acompanhar',visits=choice==='visitas'
 const family=cap(life.metrics.family+(together?8:visits?1:-5))
 const adaptation=cap(life.metrics.adaptation+(together?-4:visits?2:4))
 const mental=cap(life.metrics.mental+(together?2:visits?0:-2))
 const reason=together?'A família se mudou para '+view.to+'; a adaptação à nova casa exige tempo.':
  visits?'A família segue em '+view.from+' e as visitas já foram programadas.':
  'A família segue em '+view.from+' sem um plano de viagens, para preservar o caixa.'
 const receipt=reason+(selected.cost?' Custo: '+transferMoney(selected.cost)+'.':' Sem custo imediato.')
 const delta=(value:number,old:number,next:number)=>cap(value+next-old)
 const next:Career={...c,money:c.money-selected.cost,
  stats:{...c.stats,familia:delta(c.stats.familia,life.metrics.family,family),mental:delta(c.stats.mental,life.metrics.mental,mental)},
  finance:selected.cost?financeMovement(c,together?'Mudança internacional da família':'Plano de visitas à família',-selected.cost):c.finance,
  history:[...c.history,{age:c.age,title:'Mudança internacional da família',choice:selected.label,outcome:receipt}].slice(-120),
  life:{...life,metrics:{...life.metrics,family,adaptation,mental},
   people:{...life.people,...(life.family.marital==='casado'||life.family.marital==='namorando'?{partner:{...life.people.partner,
    level:cap(life.people.partner.level+(together?5:visits?1:-4)),last:reason}}:{})},
   history:recordLifeHistory(life.history,{season:c.year+1,age:c.age,title:'Mudança internacional da família',choice:selected.label,eventId:'mudanca-familiar-'+view.season}),
   family:{...life.family,lastFamilyReason:reason,residenceCountry:together?view.to:view.from,
    relocation:{season:view.season,club:view.club,from:view.from,to:view.to,decision:choice}}}}
 return next
}
