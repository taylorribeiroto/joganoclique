import { Flag, Medal, Trophy, TrendingUp } from 'lucide-react'
import type { Career, SeasonSummary } from './engine'
import { CraqueCrest } from './CareerHub'
import { clubByName } from './clubs'
import { compactTransferMoney } from './transfer-currency'
import './career-recap.css'

type Spell={club:string;firstAge:number;lastAge:number;seasons:number;matches:number;goals:number;assists:number;titles:number;relegations:number;lastValue?:number}
export function careerSpells(c:Career):Spell[]{
 const seasons=[...(c.seasonHistory||[])].sort((a,b)=>a.season-b.season)
 return seasons.reduce<Spell[]>((acc:Spell[],s:SeasonSummary)=>{
  const report=c.seasonReports?.find(r=>r.season===s.season)
  const titles=report?report.competitions.filter(x=>x.champion).length:(s.champion?1:0)
  const last=acc.at(-1)
  if(last&&last.club===s.club&&last.lastAge<=s.age){
   last.lastAge=s.age;last.seasons++;last.matches+=s.matches;last.goals+=s.goals;last.assists+=s.assists;last.titles+=titles;last.relegations+=report?.leagueStatus==='Rebaixado'?1:0;last.lastValue=c.valueHistory?.find(x=>x.season===s.season)?.value
  }else acc.push({club:s.club,firstAge:s.age,lastAge:s.age,seasons:1,matches:s.matches,goals:s.goals,assists:s.assists,titles,relegations:report?.leagueStatus==='Rebaixado'?1:0,lastValue:c.valueHistory?.find(x=>x.season===s.season)?.value})
  return acc
 },[])
}
export default function CareerRecap({career}:{career:Career}){
 const spells=careerSpells(career)
 const best=[...spells].sort((a,b)=>b.goals+b.assists*.6-(a.goals+a.assists*.6))[0]
 return <section className="vc-retirement-recap" aria-label="Resumo completo da carreira">
   <div className="vc-retirement-heading"><Flag size={20}/><div><span>{career.seasonHistory?.length||0} TEMPORADAS DE HISTÓRIA</span><h3>Os clubes da sua trajetória</h3></div></div>
   <div className="vc-retirement-stats">
    <span><strong>{spells.length}</strong> passagens por clubes</span>
    <span><strong>{career.goals}</strong> gols</span>
    <span><strong>{career.assists}</strong> assistências</span>
    <span><strong>{career.trophies}</strong> títulos</span>
   </div>
   <div className="vc-retirement-clubs">
    {spells.map((spell,i)=><article key={i} className="vc-retirement-club">
     <div className="vc-retirement-club-head"><CraqueCrest name={spell.club} size={39}/>
      <div><strong>{spell.club}</strong><small>{spell.firstAge===spell.lastAge?spell.firstAge+' anos':spell.firstAge+'–'+spell.lastAge+' anos'} · {spell.seasons} temporada{spell.seasons!==1?'s':''}</small></div>
      {best===spell&&<span className="vc-retirement-highlight"><TrendingUp size={12}/> Destaque</span>}
     </div>
     <p>{spell.matches} jogos <span>·</span> {spell.goals} gols <span>·</span> {spell.assists} assistências <span>·</span> {spell.titles} títulos {spell.relegations>0?' · '+spell.relegations+' rebaixamentos':''} {spell.lastValue?' · Valor: '+compactTransferMoney(spell.lastValue,clubByName(spell.club)?.country):''}</p>
    </article>)}
   </div>
   <p className="vc-retirement-foot"><Medal size={15}/> {career.retirementReason||'Fim da trajetória'} ·  {career.legacy} · {career.nationalCaps||0} convocações para a seleção · {career.injuries} lesões</p>
   {(career.awards?.length||0)>0&&<p className="vc-retirement-awards"><Trophy size={15}/> {career.awards?.slice(-4).map(x=>x.title).join(' · ')}</p>}
 </section>
}
