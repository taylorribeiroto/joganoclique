import type {Career} from './engine.ts'
import {lifeStateOf} from './variety-life.ts'
import {publicOf} from './celebrity-world.ts'
import {careerRomanceTotal} from './romance-history.ts'

export type PersonalityGrowth={version:1;stance:number;support:number;loyalty:number;club:string}
export type PersonalityChoice={label:string;event?:string;points?:number;respect?:boolean;loyalty?:boolean;public?:boolean}
const track=(n:number,min=0,max=100)=>Math.max(min,Math.min(max,Math.round(n)))
const gate=60, idolGate=80, galaGate=80
const norm=(s:string)=>s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').trim()

export function validPersonalityGrowth(value:unknown):value is PersonalityGrowth{
 if(!value||typeof value!=='object')return false
 const p=value as PersonalityGrowth
 return p.version===1&&typeof p.club==='string'&&p.club.length>0&&p.club.length<=80&&
  Number.isInteger(p.stance)&&Math.abs(p.stance)<=100&&
  [p.support,p.loyalty].every(n=>Number.isInteger(n)&&n>=0&&n<=24)
}
function evidence(label:string,event=''){
 const s=norm(label)
 // Count what was chosen, never the question, outcome headline, or a mention of a temptation.
 const checks:[RegExp,number][]=[
  [/^(dividir o credito|agradecer (aos |ao |as )?(companheiros|equipe|elenco)|reconhecer (os |o |um )?(companheiros|companheiro|grupo)|assumir (sua|a sua|a propria) (parte|responsabilidade)|dar credito ao clube|elogiar (a preparacao|o adversario)|falar bem (do|dos) adversario)/,14],
  [/^(aceitar (o banco|ser reserva|agora e combinar minutos)|comecar no banco|aceitar com paciencia|ajudar (o jovem|um jovem|o garoto|os jovens)|orientar (o jovem|o garoto)|explicar a clausula aos colegas|deixar as cobrancas com o companheiro|fazer as pazes e definir limites|conversar a sos e fechar o assunto|falar pela equipe e assumir|chamar os companheiros para o abraco|responder jogando e respeitar a torcida|pedir explicacao sem cercar o juiz)/,12],
  [/^(provocar a torcida|bater boca com o juiz|criticar um companheiro|desprezar (o|os) (elenco|companheiro)|culpar (o tecnico|os colegas)|contestar na frente do time|rebater no grupo|comprar a briga|forcar a saida e abandonar|exigir (um )?aumento|pedir um reajuste maior|ostentar |exibir .* nas redes|postar .* (carro|mansao|ostentacao)|recusar o banco e cobrar)/,-15],
 ]
 return checks.find(([pattern])=>pattern.test(s))?.[1]??(event==='treinador'&&/^aceitar (a reserva|um papel de reserva)/.test(s)?12:0)
}
function olderPersonality(c:Career):PersonalityGrowth{
 let stance=0,support=0,loyalty=0
 for(const h of c.history??[]){
  const p=evidence(h.choice)
  stance=track(stance+p,-100)
  if(p>0&&/torcida|adversario|credito/.test(norm(h.choice)))support++
  if(/janela intermediaria/.test(norm(h.title))&&/^continuar no /.test(norm(h.choice)))loyalty++
 }
 return {version:1,stance,support:track(support,0,24),loyalty:track(loyalty,0,24),club:c.club}
}
const persona=(c:Career)=>c.personalityGrowth??olderPersonality(c)
const inClub=(c:Career,n:string)=>c.seasonHistory?.filter(s=>s.club===n&&(s.minutes??Number(s.matches>0)*90)>0).length??0

export function personalityProgress(c:Career,romances=careerRomanceTotal(c)){
 const p=persona(c),image=publicOf(c).image
 const years=inClub(c,c.club)
 const documented=new Set([
  ...(c.newsArchive??[]).filter(n=>n.club===c.club&&n.eventId==='campo-marco-gol-decisivo').map(n=>n.id),
  ...(c.headlineArchive??[]).filter(n=>n[5]===c.club&&n[12]?.event?.[0]==='campo-marco-gol-decisivo').map(n=>n[0]),
 ])
 // Older profiles stored only the aggregate; don't credit an old club's heroics to a new club.
 const onlyCurrentClub=(c.seasonHistory??[]).every(x=>x.club===c.club)
 const goals=Math.max(documented.size,onlyCurrentClub?c.fieldCareer?.decisiveGoals??0:0)
 const loyalty=p.club===c.club?p.loyalty:0,support=p.club===c.club?p.support:0
 const idol=track(Math.min(46,years*8)+Math.min(35,goals*11)+Math.min(24,loyalty*12)+Math.min(25,support*5)+Math.max(0,(c.fanAffinity??50)-55)*.20)
 const gala=track(Math.min(66,romances*22)+Math.min(20,c.fame/5)+image/5)
 return [
  {name:'Galã',value:gala,threshold:galaGate,active:gala>=galaGate&&romances>=2&&c.fame>=62&&image>=65,
   hint:'Romances vividos, fama alta e imagem positiva na mídia.'},
  {name:'Ídolo da torcida',value:idol,threshold:idolGate,active:idol>=idolGate&&years>=4&&goals>=1,
   hint:'Anos no clube, gols decisivos, recusar rivais e respeitar a torcida.'},
  {name:'Humilde',value:Math.max(0,p.stance),threshold:gate,active:p.stance>=gate,
   hint:'Dividir o crédito, ajudar jovens, respeitar adversários e aceitar o banco.'},
  {name:'Arrogante',value:Math.max(0,-p.stance),threshold:gate,active:p.stance<=-gate,
   hint:'Provocar, culpar colegas, afrontar a comissão ou ostentar.'},
 ]
}

export function personalityTransition(before:Career,after:Career,hint:PersonalityChoice):{career:Career;detail:string}{
 if(!before.life||!after.life)return {career:after,detail:''}
 const old=persona(before),label=norm(hint.label),points=hint.points??evidence(hint.label,hint.event)
 const same=old.club===after.club,loyal=hint.loyalty||(hint.event==='transferencia-rival'&&/^continuar no /.test(label))
 const respect=hint.respect||(points>0&&/torcida|adversario/.test(label))
 const delta=after.year>before.year&&points===0?-Math.sign(old.stance)*Math.min(2,Math.abs(old.stance)):0
 const established=personalityProgress(before)
 const gala=established[0].active&&hint.public&&/romance|festa|celebridade/.test(hint.event??'')
 if(!points&&!delta&&!loyal&&!respect&&same&&!gala)return {career:after,detail:''}
 // The fixture, interview or pre-season choice may be committed in stages. Merge
 // earlier mutations in that same turn rather than overwriting them.
 const existing=after.personalityGrowth??old
 const currentClub=existing.club===after.club
 const next={version:1 as const,club:after.club,
  stance:track(existing.stance+points+delta,-100),
  support:track((currentClub?existing.support:0)+Number(!!respect),0,24),
  loyalty:track((currentClub?existing.loyalty:0)+Number(!!loyal),0,24)}
 const personaOnly={...after,personalityGrowth:next}
 let detail=next.stance!==existing.stance&&points?' Postura entre arrogância e humildade: '+existing.stance+' → '+next.stance+'.':''
 if(!points&&!loyal&&!respect&&!gala)return {career:personaOnly,detail}
 const isIdol=established[1].active
 const humble=established[2].active,arrogant=established[3].active
 const friends=points>0?(humble?3:1):points<0?(arrogant?-3:-1):0
 const coach=points>0&&humble?2:points<0&&arrogant?-2:0
 const fans=isIdol&&(loyal||respect||hint.public&&points>0)?3:hint.public&&points<0&&arrogant?-2:0
 const image=hint.public&&points>0&&humble?2:hint.public&&points<0&&arrogant?-3:0
 const locker=lifeStateOf(after),p=publicOf(after)
 const coachTrust=track((after.coachTrust??50)+coach),fanAffinity=track((after.fanAffinity??50)+fans)
 const career:Career={...personaOnly,
  ...(coach?{coachTrust}:{}),
  ...(fans?{fanAffinity}:{}),
  ...(coach||fans?{life:{...after.life,metrics:{...after.life.metrics,...(coach?{coach:coachTrust}:{}),...(fans?{fans:fanAffinity}:{})}}}:{}),
  ...(friends?{lifeState:{...locker,lockerRoom:track(locker.lockerRoom+friends)}}:{}),
  ...(image||gala?{publicLife:{...p,image:track(p.image+image),engagement:track(p.engagement+Number(gala)*2)}}:{})}
 const shift=(name:string,value:number)=>value?name+' '+(value>0?'+':'')+value:null
 const reactions=[
  shift('confiança do técnico',(career.coachTrust??50)-(after.coachTrust??50)),
  shift('torcida',(career.fanAffinity??50)-(after.fanAffinity??50)),
  shift('elenco',(career.lifeState?.lockerRoom??locker.lockerRoom)-locker.lockerRoom),
  shift('imagem pública',(career.publicLife?.image??p.image)-p.image),
  shift('engajamento com a mídia',(career.publicLife?.engagement??p.engagement)-p.engagement),
 ].filter(Boolean)
 if(reactions.length)detail+=' Reação à sua trajetória: '+reactions.join(' · ')+'.'
 return {career,detail}
}
