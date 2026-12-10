import { COUNTRIES } from './clubs.ts'
import { nationalTeamName, validNationalCountry } from './national-teams.ts'
import type { Career, Choice, Event } from './engine.ts'

export type NationalMatch={season:number;country:string;opponent:string;us:number;them:number;goal:boolean}
type Match=NationalMatch
type Debut=Match&{choice?:number}
type Rivalry={season:number;country:string;opponent:string;reply?:number;match?:Match;followUp?:number}
export type NationalMoments={debut?:Debut;rivalry?:Rivalry}
const hash=(s:string)=>[...s].reduce((h,x)=>Math.imul(h^x.charCodeAt(0),16777619)>>>0,2166136261)
const draw=(c:Career,season:number,scope:string)=>hash([c.seed,season,scope].join('|'))/4294967296
function opponent(c:Career,season:number,country:string){
 const candidates=COUNTRIES.filter(n=>n!==country)
 return candidates[Math.floor(draw(c,season,'adversário')*candidates.length)]
}
export function playNationalMatch(c:Career,season:number,country:string,other:string,reply?:number):Match{
 const attacking=/atacante|Ponta|Centroavante|Meia ofensivo/i.test(c.position)
 const goal=c.position!=='Goleiro'&&draw(c,season,'gol seleção')<.07+c.stats.talento/480+(attacking?.10:0)-(reply===2?.04:0)
 return {season,country,opponent:other,goal,us:Number(goal)+Math.floor(draw(c,season,'gols equipe')*3),
  them:Math.floor(draw(c,season,'gols rival')*3)}
}
export const nationalScore=(m:Match)=>nationalTeamName(m.country)+' '+m.us+' × '+m.them+' '+m.opponent
export const nationalMatchProse=(m:Match)=>nationalScore(m)+'. '+(m.goal?'Você marcou um gol.':'Você jogou, mas não marcou.')
export function recordNationalMoments(before:Career,after:Career):NationalMoments|undefined{
 const state=after.nationalMoments??{}
 if(after.year<=before.year||after.completed||(after.nationalCaps??0)<=(before.nationalCaps??0))return after.nationalMoments
 const report=after.seasonReports?.at(-1)
 const country=report?.nationalTeam??after.boundNationalTeam
 if(!report?.calledUp||report.season!==after.year||!validNationalCountry(country))return after.nationalMoments
 const other=opponent(after,report.season,country)
 if(!state.debut&&!(before.nationalCaps??0)&&!before.seasonReports?.some(r=>r.calledUp))
  return {...state,debut:playNationalMatch(after,report.season,country,other)}
 if(!state.rivalry&&(before.nationalCaps??0)>0&&(!state.debut||state.debut.choice!==undefined))
  return {...state,rivalry:{season:report.season,country,opponent:other}}
 return after.nationalMoments
}
const debutId='estreia-da-selecao'
const rivalryId='provocacao-da-selecao'
const replyId='repercussao-da-selecao'
export const isNationalMoment=(id:string)=>[debutId,rivalryId,replyId].includes(id.split(':').at(-1)??'')
const choice=(label:string,description:string,effects:Choice['effects'],storyResult:string,fame=0):Choice=>({label,description,effects,storyResult,fame})
export function nationalMomentEvent(c:Career):Event|undefined{
 if(c.completed||c.pendingFixture)return
 const debut=c.nationalMoments?.debut
 if(debut&&debut.choice===undefined)return {id:debutId,title:'Você jogou sua primeira partida pela seleção',
  story:'Seu primeiro jogo pela '+nationalTeamName(debut.country).toLocaleLowerCase('pt-BR')+' foi um amistoso. '+nationalMatchProse(debut)+' Depois do apito, o que você faz com a camisa da estreia?',
  visual:'career',category:'pessoal',choices:[
   choice('Mandar a camisa para casa','Divida a estreia com sua família.',{familia:2},'Sua família recebeu a camisa da estreia pela seleção.'),
   choice('Mandar a camisa para a base','Agradeça a quem participou da sua formação.',{reputacao:1},'A camisa da seleção foi entregue ao seu primeiro clube: '+(c.clubPath?.[0]??c.seasonHistory?.[0]?.club??c.club)+'.',1),
   choice('Guardar a camisa e voltar ao treino','Guarde a lembrança e retome a rotina do clube.',{disciplina:2},'Você guardou a camisa e voltou à rotina do clube.'),
  ]}
 const rival=c.nationalMoments?.rivalry
 if(!rival)return
 if(rival.reply===undefined)return {id:rivalryId,title:'O camisa 10 adversário te provocou na frente das câmeras',
  story:'Antes do amistoso com '+rival.opponent+', o camisa 10 rival disse que seu jogo só funciona no clube. Na coletiva, uma repórter passa o microfone para você.',
  category:'imagem',visual:'social',choices:[
   choice('Deixar a resposta para o campo','Evite a discussão; o placar e a sua atuação vão falar por você.',{disciplina:1},'Você não entrou na provocação.'),
   choice('Elogiar o rival e baixar a temperatura','Reconheça o adversário sem alimentar a briga.',{reputacao:2,mental:1},'Você reconheceu a qualidade do rival e encerrou o assunto.'),
   choice('Responder na frente das câmeras','A declaração ganha atenção e coloca sua atuação sob cobrança.',{mental:-2,reputacao:-1},'Sua resposta chamou atenção e aumentou a cobrança para o amistoso.',3),
  ]}
 const match=rival.match
 if(match&&rival.followUp===undefined&&rival.reply===2){
  const won=match.us>match.them
  return {id:replyId,title:won?'A declaração voltou na entrevista da vitória':'A provocação voltou na entrevista pós-jogo',
   story:nationalMatchProse(match)+(won?' Com a vitória, a imprensa quer saber se você mantém o que disse.':' Sem vitória, a imprensa volta a cobrar a sua declaração.'),
   category:'imagem',visual:'social',choices:[
    choice(won?'Dividir o mérito com a equipe':'Reconhecer a cobrança e defender a equipe','Tire o foco da briga e fale do coletivo.',{reputacao:2,mental:1},'Você encerrou a discussão em público e falou do esforço coletivo.'),
    choice('Manter a resposta e ir embora','A rivalidade segue na imprensa fictícia; você sai sob maior exposição.',{mental:-1},'Você manteve a resposta e não concedeu novas entrevistas.',2),
   ]}
 }
}
export function resolveNationalMomentState(c:Career,index:number):{state:NationalMoments;event:Event;choice:Choice;match?:Match}{
 const event=nationalMomentEvent(c),selected=event?.choices[index]
 if(!event||!selected||!c.nationalMoments)throw Error('Escolha da seleção indisponível')
 const {debut,rivalry}=c.nationalMoments
 if(event.id===debutId&&debut)return {state:{...c.nationalMoments,debut:{...debut,choice:index}},event,choice:selected}
 if(event.id===rivalryId&&rivalry){
  const match=playNationalMatch(c,rivalry.season,rivalry.country,rivalry.opponent,index)
  const update={...selected,storyResult:selected.storyResult+' '+nationalMatchProse(match),
   effects:{...selected.effects,mental:(selected.effects.mental??0)+(match.us>match.them?1:match.us<match.them?-1:0)}}
  return {state:{...c.nationalMoments,rivalry:{...rivalry,reply:index,match}},event,choice:update,match}
 }
 if(event.id===replyId&&rivalry)return {state:{...c.nationalMoments,rivalry:{...rivalry,followUp:index}},event,choice:selected}
 throw Error('Escolha da seleção indisponível')
}
const index=(x:unknown,max:number)=>typeof x==='number'&&Number.isInteger(x)&&x>=0&&x<=max
export function validNationalMoments(value:unknown,year:number):value is NationalMoments{
 if(!value||typeof value!=='object')return false
 const v=value as NationalMoments
 const context=(m:Pick<Match,'season'|'country'|'opponent'>)=>!!m&&index(m.season-1,year-1)&&validNationalCountry(m.country)&&validNationalCountry(m.opponent)&&m.country!==m.opponent
 const match=(m:Match)=>context(m)&&index(m.us,3)&&index(m.them,2)&&typeof m.goal==='boolean'&&(!m.goal||m.us>=1)
 const d=v.debut,r=v.rivalry
 return (d===undefined||(match(d)&&(d.choice===undefined||index(d.choice,2))))&&
  (r===undefined||(context(r)&&(!d||r.season>d.season)&&(r.reply===undefined?r.match===undefined&&r.followUp===undefined:
   index(r.reply,2)&&!!r.match&&match(r.match)&&r.match.season===r.season&&r.match.country===r.country&&r.match.opponent===r.opponent&&
   (r.followUp===undefined||(r.reply===2&&index(r.followUp,1))))))
}
