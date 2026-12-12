import {DUEL_PLAYER,careerDuelHref} from './career-duel.ts'
import {activateCareerVariety,activateStoryPack,createCareer,fameRating,playerOverall,type Career} from './engine.ts'
import {activateCelebrityWorld} from './celebrity-world.ts'
import {activateCareerLife} from './life-career.ts'
import {activateCareerEvolution} from './career-evolution.ts'
import {activateCareerChronology} from './career-chronology.ts'
import {activateSeasonFinance} from './season-finance-review.ts'
import {enableRapidPacing} from './rapid-pacing.ts'
import {enableRapidFinance} from './rapid-finance-flow.ts'
import {enableCareerCommercial} from './career-commercial.ts'
import {DEFAULT_LIFESTYLE} from './lifestyle.ts'
import {DEFAULT_PRESS_LANGUAGE} from './press-language.ts'
import {financeCareerStatus} from './life-finance.ts'
import {transferMoney} from './transfer-currency.ts'

export function startCareerDuel(seed:number){
 const p=DUEL_PLAYER
 const draft=createCareer(p.name,p.position,p.mode,seed,p.shirtName,p.foot,p.shirtNumber,p.clubId,p.nationality,p.startAge,p.agent,DEFAULT_LIFESTYLE)
 const fresh=activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(activateCareerVariety(activateStoryPack(draft))))))
 return enableRapidPacing(activateSeasonFinance(enableRapidFinance(enableCareerCommercial({...fresh,firstSeasonGuide:1,pressLanguage:DEFAULT_PRESS_LANGUAGE}))))
}

export function matchesCareerDuel(career:Career,seed:number){
 const p=DUEL_PLAYER
 // Initial club, age and name still identify the challenge after a transfer
 // or change of position. This is not intended to vouch for a shared result.
 return career.seed===seed&&career.mode===p.mode&&career.name===p.name&&
  career.startAge===p.startAge&&career.clubPath?.[0]===p.club
}

export function duelResult(career:Career,seed:number){
 if(!career.completed||!matchesCareerDuel(career,seed))return
 const overall=Math.max(career.peakOverall??0,playerOverall(career))
 const fame=fameRating(career),goals=career.goals,titles=career.trophies
 const wealth=transferMoney(financeCareerStatus(career).worth)
 const details={overall,goals,titles,wealth,fame,seasons:career.seasonHistory?.length??0}
 const text=[
  '⚽ Meu legado no Duelo entre amigos · Vida de Craque',
  DUEL_PLAYER.name+' · início no '+DUEL_PLAYER.club+' · modo '+DUEL_PLAYER.modeLabel,
  'Geral máximo '+overall+'/99 · '+goals+(goals===1?' gol':' gols')+' · '+titles+(titles===1?' título':' títulos'),
  'Patrimônio '+wealth+' · fama '+fame+'/10',
  'Jogue o mesmo ponto de partida: '+careerDuelHref(seed),
 ].join('\n')
 return {details,text}
}
