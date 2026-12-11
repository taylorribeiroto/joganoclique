import {recordAudience} from './follower-audience.ts'
import type {Career,Choice,Event,NewsOutcome} from './engine.ts'
import {publicOf} from './celebrity-world.ts'
import {CELEBRITY_BALANCE} from './celebrity-balance.ts'
import {financeMovement} from './life-finance.ts'
import {recordLifeHistory} from './life-history.ts'
import {transferMoney} from './transfer-currency.ts'

export const SOCIAL_INVITE='convite-social-reservado'
export const SOCIAL_RESPONSE='resposta-social-reservada'
export const SOCIAL_PUBLIC_RUMOR='rumor-encontro-reservado'
const inviteTitle='Um convite fora dos holofotes'
const responseTitle='O encontro chegou à imprensa?'
const people=[
 {name:'Lívia Norvane',age:27,place:'um café discreto no centro'},
 {name:'Mara Venteluz',age:31,place:'uma pequena exposição'},
 {name:'Bela Serravim',age:26,place:'um almoço fora da agenda do clube'},
] as const
const maxInvites=2
type Tip='sighting'|'public-post'
type Visit={season:number;person:number;affinity:number;outcome:'declined'|'private'|'pending'|'published'}
export type PrivateSocialState={version:1;records:Visit[];tip?:{season:number;kind:Tip}}
const clamp=(n:number,ceiling=100)=>Math.max(0,Math.min(ceiling,Math.round(n)))
const whole=(n:unknown,min:number,max:number)=>typeof n==='number'&&Number.isInteger(n)&&n>=min&&n<=max
export function validPrivateSocial(value:unknown,season:number):value is PrivateSocialState{
 if(!value||typeof value!=='object'||Array.isArray(value))return false
 const set=value as PrivateSocialState
 if(set.version!==1||!Array.isArray(set.records)||set.records.length===0||set.records.length>maxInvites)return false
 if(!set.records.every((r,i)=>r&&whole(r.season,i?set.records[i-1].season+5:1,season+1)&&
  whole(r.person,0,people.length-1)&&whole(r.affinity,0,100)&&['declined','private','pending','published'].includes(r.outcome)))return false
 const pending=set.records.filter(r=>r.outcome==='pending')
 return set.tip===undefined?pending.length===0:
  !!set.tip&&pending.length===1&&set.records.at(-1)===pending[0]&&set.tip.season===pending[0].season&&
  ['sighting','public-post'].includes(set.tip.kind)
}

const roll=(seed:number,season:number,key:string)=>{
 let h=2166136261
 for(const char of [seed,season,'convite-reservado',key].join('|'))h=Math.imul(h^char.charCodeAt(0),16777619)
 h=Math.imul(h^(h>>>16),2246822507);h=Math.imul(h^(h>>>13),3266489909)
 return ((h^(h>>>16))>>>0)/4294967296
}
export const isPrivateSocialDecision=(id:string)=>id===SOCIAL_INVITE||id===SOCIAL_RESPONSE
export const isPrivateSocialDiary=(title:string)=>title===inviteTitle||title===responseTitle
export function privateSocialSerial(c:Career,id:string){return -9900-(c.year+1)*2-Number(id===SOCIAL_RESPONSE)}
const quote=(c:Career)=>Math.min(18_000,Math.max(900,Math.round((c.monthlySalary??2500)*.24)))
const ready=(c:Career)=>c.life&&!c.completed&&c.age>=18&&c.age<40&&!c.pendingNews&&!c.pendingMarket&&!c.pendingRoleDecision&&!c.pendingFixture
const personFor=(c:Career)=>Math.floor(roll(c.seed,c.year+1,'pessoa')*people.length)
const isCommitted=(c:Career)=>['noivado','namorando','casado'].includes(c.life?.family.engaged?'noivado':c.life?.family.marital??c.relationship??'solteiro')
const option=(label:string,description:string):Choice=>({label,description,effects:{}})
const accept='Aceitar o convite em particular',decline='Recusar com respeito',hire='Contratar assessoria de imagem',wait='Deixar o assunto esfriar'

export function privateSocialFollowUp(c:Career):Event|undefined{
 const tip=c.privateSocial?.tip
 if(!ready(c)||!tip)return
 const cost=quote(c)
 const why=tip.kind==='public-post'?'Uma foto sem contexto circula num grupo de mensagens da região. A imagem não prova nada além da presença no local.':
  'Uma pessoa notou vocês juntos em público. Uma redação pediu contexto, mas ainda não publicou nada.'
 return {id:SOCIAL_RESPONSE,title:responseTitle,category:'imagem',visual:'social',story:why+
   ' O assunto é o boato, não o trabalho nem a identidade da outra pessoa.'+
   (c.money<cost?' Seu caixa não cobre uma contratação de assessoria agora.':''),
  choices:[...(c.money>=cost?[option(hire,'Pagar '+transferMoney(cost)+' por orientação e uma nota, se necessária. A assessoria não compra silêncio e não garante impedir notícia.')]:[]),
   option(wait,'Não contratar ninguém nem alimentar a especulação. O assunto pode perder força ou continuar circulando.')]}
}
export function privateSocialInvite(c:Career):Event|undefined{
 if(!ready(c))return
 const season=c.year+1,records=c.privateSocial?.records??[]
 const last=records.at(-1)
 if(season<4||records.length>=maxInvites||last&&(last.outcome==='pending'||season-last.season<5))return
 const firstWindow=5+Math.floor(roll(c.seed,0,'primeiro-convite')*4)
 // Uma oportunidade na fase adulta, sem tornar toda carreira um ciclo de boatos.
 const eligible=(!last&&season>=firstWindow)||roll(c.seed,season,'convite')<(last?.outcome==='declined'?.07:.14)
 if(!eligible)return
 const person=people[personFor(c)]
 return {id:SOCIAL_INVITE,title:inviteTitle,category:'pessoal',visual:'social',
  story:person.name+', '+person.age+' anos, trabalha como acompanhante e chama você para '+person.place+
   '. É um convite pessoal de companhia e conversa, sem contratação ou pagamento. Aceitar não inicia um namoro.',
  choices:[
   option(accept,'Encontrar a convidada e conversar longe da agenda do clube. A decisão é sua, mas ninguém controla quem pode ver um encontro em local público.'),
   option(decline,'Agradecer o convite e seguir a rotina. Isso não chega à imprensa nem afeta suas relações.'),
  ]}
}

export function commitPrivateSocial(before:Career,event:Event,choice:Choice,serial:number,fameFor:(requested:number)=>number,archiveLimit:number):Career{
 if(!ready(before)||!before.life||!isPrivateSocialDecision(event.id))return before
 const season=before.year+1
 const prior=publicOf(before)
 const records=before.privateSocial?.records??[]
 const next:Career={...before}
 let release=false,partnerImpact=0
 let headline='',summary='',tone:NewsOutcome['tone']='mista'
 if(event.id===SOCIAL_INVITE){
  const choiceOk=privateSocialInvite(before)?.choices.some(o=>o.label===choice.label)
  if(!choiceOk)return before
  const person=personFor(before),who=people[person]
  const attended=choice.label===accept
  const encounter=roll(before.seed,season,'quem-viu')
  const threshold=Math.min(.54,.21+Math.min(150,before.fame)*.0015+prior.heat*.0011)
  const tip=attended&&encounter<threshold?{
   season,kind:encounter<threshold*.26?'public-post' as const:'sighting' as const,
  }:undefined
  const previous=[...records].reverse().find(r=>r.person===person)?.affinity??50
  const affinity=attended?clamp(previous+7):previous
  next.privateSocial={version:1,records:[...records,{season,person,affinity,outcome:attended?(tip?'pending':'private'):'declined'}],tip}
  headline=attended?'Encontro registrado no seu diário':'Convite recusado em particular'
  summary=attended?'A conversa com '+who.name+' foi cordial. Vínculo: '+previous+' → '+affinity+'. '+
   (tip?'Depois, chegou um alerta sobre um possível boato. Ainda não há confirmação pública dos detalhes.':'Não houve repercussão pública. Nenhuma despesa ou mudança de fama.'):
   'Você recusou com respeito. A conversa permaneceu em particular, sem despesa nem repercussão.'
 }else{
  const tip=before.privateSocial?.tip,last=records.at(-1)
  const choiceOk=privateSocialFollowUp(before)?.choices.some(o=>o.label===choice.label)
  if(!tip||!last||!choiceOk)return before
  const paid=choice.label===hire
  const cost=paid?quote(before):0
  if(paid){next.finance=financeMovement(next,'Assessoria de imagem · orientação de imprensa',-cost,{season});next.money-=cost}
  const responseRoll=roll(before.seed,tip.season,'redacao')
  release=tip.kind==='public-post'||responseRoll<(paid ? .26 : .68)
  // Só o espalhamento público do boato altera a exposição. O encontro não é tratado como infração.
  if(release){
   const p=prior
   next.fame=fameFor(before.fame+(paid?2:5))
   next.publicLife={...p,...recordAudience(p,clamp(p.followers+(paid?350:950),CELEBRITY_BALANCE.followerCap),'entretenimento'),
    engagement:clamp(p.engagement+(paid?2:4)),heat:clamp(p.heat+(paid?3:8))}
   if(isCommitted(before))partnerImpact=paid?-1:-3
  }
  next.privateSocial={version:1,records:records.map((r,i)=>i===records.length-1?{...r,outcome:release?'published':'private'}:r)}
  headline=release?'O boato ganhou circulação':'O boato não virou manchete'
  summary=(paid?'A assessoria foi registrada no extrato: '+transferMoney(cost)+'. ':'Sem gasto com assessoria. ')+
   (release?'Uma menção circulou sem confirmar a história. A cobertura não identificou a convidada. Exposição: '+before.fame+' → '+next.fame+'.':
    'A redação não publicou o assunto; o encontro continuou privado, sem mudança de fama.')+
   (partnerImpact?' O ruído do boato gerou uma conversa em casa e afetou um pouco o vínculo, não por causa da profissão.':'')
  tone=release?'mista':'boa'
 }
 const life=before.life
 const partner=life.people.partner
 const linkedLevel=clamp(partner.level+partnerImpact)
 if(partnerImpact)summary+=' Vínculo: '+partner.level+' → '+linkedLevel+'.'
 const privateDiary=recordLifeHistory(life.history,{season,age:before.age,title:event.title,eventId:event.id,choice:choice.label})
 const privateReceipt:NewsOutcome={
  id:before.seed+'-diario-'+serial,eventId:event.id,age:before.age,club:before.club,visual:'social',choice:choice.label,headline,summary,
  future:'Anotação do seu diário. Os detalhes permanecem em particular.',tone,impacts:[],injury:false,
 }
 const publicNote:NewsOutcome|undefined=release?{
  id:before.seed+'-'+SOCIAL_PUBLIC_RUMOR+'-'+season,eventId:SOCIAL_PUBLIC_RUMOR,
  age:before.age,club:before.club,editorial:'polemica',edition:'polemica',visual:'social',choice:'Registro de repercussão pública',
  headline:'Uma menção sobre '+before.name+' circula fora de campo',
  summary:'Uma publicação citou a presença do atleta em um local público. Não há confirmação do contexto do encontro.',
  future:'Os demais detalhes permanecem em particular.',tone:'mista',impacts:[],injury:false,
  press:{season,fame:next.fame,scope:'transition',phase:before.phase+1},
 }:undefined
 return {...next,life:{...life,history:privateDiary,...(partnerImpact?{people:{...life.people,partner:{
  ...partner,level:linkedLevel,last:'A circulação de um boato fora de contexto gerou desconforto. O encontro não confirma namoro nem traição.'}}}:{})},
  history:[...next.history,{age:before.age,title:event.title,choice:choice.label,outcome:summary}].slice(-120),pendingNews:privateReceipt,
  newsArchive:[...(next.newsArchive??[]).filter(n=>!isPrivateSocialDecision(n.eventId)),...(publicNote?[publicNote]:[])].slice(-archiveLimit)}
}
