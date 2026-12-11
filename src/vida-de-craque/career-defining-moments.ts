import type {Career} from './engine.ts'
import {isPrivateSocialDecision} from './private-social-event.ts'
import {validClubArrival} from './club-arrival.ts'

type MomentKind='origem'|'torcida'|'reves'|'conquista'|'mudanca'|'selecao'
export type DefiningMoment={id:string;kind:MomentKind;season:number;age:number;club:string;title:string;fact:string;why:string}
const number=(value:number)=>value.toLocaleString('pt-BR')
const seasonOrder=<T extends {season:number}>(a:T,b:T)=>a.season-b.season
const unique=<T extends {id:string}>(rows:T[])=>[...new Map(rows.map(row=>[row.id,row])).values()]

/** Select from actual saved results only. Sparse older saves can have fewer than three moments. */
export function careerDefiningMoments(c:Career):DefiningMoment[]{
 const seasons=[...(c.seasonHistory??[])].filter(s=>s.season>0&&s.season<=c.year).sort(seasonOrder)
 const reports=[...(c.seasonReports??[])].filter(s=>s.season>0&&s.season<=c.year).sort(seasonOrder)
 const beginning=c.debutMemory?.season&&c.debutMemory.season<=c.year?c.debutMemory:
  reports.find(r=>r.minutes>0&&(r.stage==='Profissional'||r.stage==='Veterano')&&
   seasons.some(s=>s.season===r.season&&s.club===r.club&&s.matches>0))
 const origin=beginning??seasons[0]
 const rows:DefiningMoment[]=[]
 if(origin)rows.push({id:'origem-'+origin.season,kind:'origem',season:origin.season,age:origin.age,club:origin.club,
  title:beginning?'Primeiros minutos como profissional':'Primeira temporada registrada',
  fact:beginning?'Estreia profissional pelo '+origin.club+'.':'A primeira temporada que consta no save foi pelo '+origin.club+'.',
  why:beginning?'Foi neste clube que a formação virou experiência no time profissional.':'É o primeiro ponto confirmado da trajetória no histórico.'})
 // A crowd turning point needs the observed numerical delta of a published decision, not an option's promised bonus.
 const fan=(c.newsArchive??[]).flatMap(news=>{
  const press=news.press
  const f=press?.impacts?.find(x=>x.key==='fans'&&x.unit==='pts'&&Number.isFinite(x.before)&&Number.isFinite(x.after)&&
   x.after-x.before===x.delta&&Math.abs(x.delta)>=3)
  if(!f||press?.scope!=='transition'||!news.club||!news.choice||!press.season||press.season>c.year||
   isPrivateSocialDecision(news.eventId)||/(?:privad|romance|familia|saude|medic|doping)/i.test(news.eventId))return []
  return [{news,season:press.season,impact:f}]
 }).sort((a,b)=>Math.abs(b.impact.delta)-Math.abs(a.impact.delta)||a.season-b.season||a.news.id.localeCompare(b.news.id))[0]
 if(fan)rows.push({id:'torcida-'+fan.news.id,kind:'torcida',season:fan.season,age:fan.news.age,club:fan.news.club!,
  title:fan.impact.delta>0?'A torcida se aproximou':'A torcida mudou de tom',
  fact:fan.news.choice,
  why:'A relação com a torcida '+(fan.impact.delta>0?'subiu':'caiu')+' de '+number(fan.impact.before)+' para '+number(fan.impact.after)+' após essa decisão.'})
 const relegation=reports.find(r=>r.leagueStatus==='Rebaixado')
 const injury=[...seasons].sort((a,b)=>(b.gamesMissed??0)-(a.gamesMissed??0)||a.season-b.season).find(r=>(r.gamesMissed??0)>=4)
 if(relegation)rows.push({id:'queda-'+relegation.season,kind:'reves',season:relegation.season,age:relegation.age,club:relegation.club,
  title:'Uma temporada de queda',fact:relegation.club+' terminou a temporada rebaixado.',
  why:relegation.divisionMove?'O clube passou de '+relegation.divisionMove.from+' para '+relegation.divisionMove.to+'.':'O rebaixamento ficou registrado entre os resultados da trajetória.'})
 else if(injury)rows.push({id:'lesao-'+injury.season,kind:'reves',season:injury.season,age:injury.age,club:injury.club,
  title:'O período mais longo fora por lesão',fact:injury.club+' · '+number(injury.gamesMissed!)+' jogos fora por lesão.',
  why:'Foi a temporada com mais ausências por lesão entre as que têm esse dado.'})
 const champion=reports.find(r=>r.competitions.some(x=>x.champion))
 const competition=champion?.competitions.find(x=>x.champion)
 if(champion&&competition)rows.push({id:'titulo-'+champion.season,kind:'conquista',season:champion.season,age:champion.age,club:champion.club,
  title:'Primeiro título por competição registrado',fact:competition.name+' · '+champion.club+'.',
  why:'Foi a primeira conquista coletiva com competição identificada no histórico.'})
 const selection=reports.find(r=>r.calledUp)
 if(selection)rows.push({id:'selecao-'+selection.season,kind:'selecao',season:selection.season,age:selection.age,club:selection.club,
  title:'Primeira convocação registrada',fact:'O relatório da temporada confirmou a convocação para a seleção.',
  why:'A trajetória passou do futebol de clubes à oportunidade de representar uma seleção.'})
 const transfers=unique((c.newsArchive??[]).filter(n=>validClubArrival(n.clubArrival)&&!!n.press?.season&&n.press.season<=c.year))
  .sort((a,b)=>a.press!.season-b.press!.season)
 const move=transfers.find(n=>n.clubArrival!.kind==='transfer')??transfers[0]
 if(move)rows.push({id:'mudanca-'+move.id,kind:'mudanca',season:move.press!.season,age:move.age,club:move.clubArrival!.club,
  title:move.clubArrival!.kind==='loan'?'Um empréstimo abriu outro capítulo':move.clubArrival!.kind==='return'?'A volta ao clube de origem':'Uma mudança de clube confirmada',
  fact:move.clubArrival!.from+' → '+move.clubArrival!.club+'.',
  why:move.clubArrival!.kind==='loan'?'O atleta passou a defender outro clube por empréstimo.':'O próximo capítulo do vínculo esportivo começou em '+move.clubArrival!.club+'.'})
 return rows.slice(0,3).sort(seasonOrder)
}
