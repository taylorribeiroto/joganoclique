import type {Career,NewsOutcome} from './engine.ts'
import {validClubArrival} from './club-arrival.ts'
import type {PressLanguage} from './press-ui-data.ts'

export type PressMemory=
 |{kind:'club-return';season:number;matches:number;debutSeason?:number}
 |{kind:'previous-title';season:number;club:string;competition:string}

const positiveInteger=(x:unknown,max:number):x is number=>typeof x==='number'&&Number.isInteger(x)&&x>=1&&x<=max
const text=(x:unknown,max:number):x is string=>typeof x==='string'&&x.trim().length>=1&&x.length<=max
export function validPressMemory(raw:unknown,articleSeason:number):raw is PressMemory{
 if(!raw||typeof raw!=='object')return false
 const memory=raw as Partial<PressMemory>
 if(!positiveInteger(memory.season,Math.min(32,articleSeason-1)))return false
 if(memory.kind==='club-return')return positiveInteger(memory.matches,120)&&
  (memory.debutSeason===undefined||positiveInteger(memory.debutSeason,memory.season))
 return memory.kind==='previous-title'&&text(memory.club,100)&&text(memory.competition,125)
}

export function clubReturnMemory(c:Career,news:NewsOutcome,articleSeason:number):PressMemory|undefined{
 const arrival=news.clubArrival
 if(!validClubArrival(arrival)||news.club!==arrival.club)return
 // Match totals for split transfers belong to the club spell, not to the combined season.
 const played=(c.seasonHistory??[]).flatMap(s=>{
  if(s.season>=articleSeason)return []
  const spell=s.clubSpells?.find(entry=>entry.club===arrival.club)
  const matches=spell?.matches??(!s.clubSpells?.length&&s.club===arrival.club?s.matches:0)
  return positiveInteger(matches,120)?[{season:s.season,matches}]:[]
 }).sort((a,b)=>b.season-a.season)[0]
 if(!played)return
 const debutSeason=c.debutMemory?.club===arrival.club&&c.debutMemory.season<=played.season?c.debutMemory.season:undefined
 const memory={kind:'club-return' as const,...played,debutSeason}
 return validPressMemory(memory,articleSeason)?memory:undefined
}

export function previousTitleMemory(c:Career,titles:readonly string[],season:number):PressMemory|undefined{
 const past=(c.seasonReports??[]).filter(r=>r.season<season).sort((a,b)=>b.season-a.season)
 for(const report of past){
  const competition=report.competitions.find(result=>result.champion&&titles.includes(result.name))
  if(!competition)continue
  const memory={kind:'previous-title' as const,season:report.season,club:report.club,competition:competition.name}
  if(validPressMemory(memory,season))return memory
 }
}

const COPY:Record<PressLanguage,readonly [string,string,string]>={
 'pt-BR':['Do arquivo: na passagem anterior por {club}, o atleta disputou {n} na temporada {season}.','Foi neste clube que ele estreou como profissional, na temporada {debut}.','Do arquivo: o atleta já havia vencido {competition} pelo {club} na temporada {season}.'],
 'pt-PT':['Do arquivo: na passagem anterior pelo {club}, o atleta disputou {n} na época {season}.','Foi neste clube que se estreou como profissional, na época {debut}.','Do arquivo: o atleta já tinha vencido {competition} pelo {club} na época {season}.'],
 'en-GB':['From the archive: the player made {n} for {club} in season {season} during his previous spell.','He made his senior debut for this club in season {debut}.','From the archive: the player previously won {competition} with {club} in season {season}.'],
 'en-US':['From the archive: the player made {n} for {club} in season {season} during his previous spell.','He made his professional debut with this club in season {debut}.','From the archive: the player previously won {competition} with {club} in season {season}.'],
 'es-ES':['Del archivo: en su etapa anterior con {club}, el jugador disputó {n} en la temporada {season}.','Debutó como profesional en este club en la temporada {debut}.','Del archivo: el jugador ya había ganado {competition} con {club} en la temporada {season}.'],
 'es-AR':['Del archivo: en su ciclo anterior con {club}, el futbolista disputó {n} en la temporada {season}.','Debutó como profesional en este club en la temporada {debut}.','Del archivo: el futbolista ya había ganado {competition} con {club} en la temporada {season}.'],
 'it-IT':['Dall’archivio: nella precedente esperienza al {club}, il giocatore ha disputato {n} nella stagione {season}.','Ha esordito tra i professionisti in questo club nella stagione {debut}.','Dall’archivio: il giocatore aveva già vinto {competition} con il {club} nella stagione {season}.'],
 'fr-FR':['Dans les archives : le joueur a disputé {n} avec {club} lors de son précédent passage, en saison {season}.','Il a fait ses débuts professionnels avec ce club en saison {debut}.','Dans les archives : le joueur avait déjà remporté {competition} avec {club} en saison {season}.'],
 'de-DE':['Aus dem Archiv: In seiner früheren Zeit bei {club} bestritt der Spieler in Saison {season} {n}.','In Saison {debut} gab er bei diesem Verein sein Profidebüt.','Aus dem Archiv: Der Spieler gewann {competition} bereits in Saison {season} mit {club}.'],
 'nl-NL':['Uit het archief: tijdens zijn eerdere periode bij {club} kwam de speler in seizoen {season} tot {n}.','Hij maakte in seizoen {debut} zijn profdebuut bij deze club.','Uit het archief: de speler won {competition} eerder met {club} in seizoen {season}.'],
 ar:['من الأرشيف: شارك اللاعب في {n} مع {club} في الموسم {season} خلال فترته السابقة.','بدأ مسيرته الاحترافية مع هذا النادي في الموسم {debut}.','من الأرشيف: سبق للاعب الفوز ببطولة {competition} مع {club} في الموسم {season}.'],
 'ja-JP':['過去の記録：前回の{club}在籍時、シーズン{season}に{n}に出場した。','このクラブでシーズン{debut}にプロデビューを果たした。','過去の記録：シーズン{season}に{club}で{competition}を制した。'],
 'ko-KR':['과거 기록: 이전 {club} 소속 당시 시즌 {season}에 {n}에 출전했다.','시즌 {debut}에 이 클럽에서 프로 데뷔했다.','과거 기록: 시즌 {season}에 {club} 소속으로 {competition}에서 우승한 바 있다.'],
}
export function localizedPressMemory(memory:PressMemory,language:PressLanguage,club:string,format:(n:number)=>string,matchCount:(n:number)=>string){
 const [passage,debut,title]=COPY[language]
 const values:Record<string,string>=memory.kind==='club-return'?
  {club,n:matchCount(memory.matches),season:format(memory.season),debut:memory.debutSeason?format(memory.debutSeason):''}:
  {club:memory.club,competition:memory.competition,season:format(memory.season)}
 const fill=(s:string)=>s.replace(/\{(\w+)\}/g,(_match,key)=>values[key]??'')
 return memory.kind==='previous-title'?fill(title):[fill(passage),memory.debutSeason?fill(debut):''].filter(Boolean).join(' ')
}
