import type { Club } from './clubs.ts'

const floor=25000
const ceiling=420000000
const bound=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
const round=(n:number)=>Math.round(n/1000)*1000

// O porte da vitrine pesa na estimativa, mas salário não entra na fórmula do passe.
function showcase(club:Pick<Club,'country'|'league'|'tier'>|undefined,tier:number) {
 const reach=club?.country==='Brasil'?(club.league==='Série B'?.76:1.13):
  club?.league==='Premier League'?2.05:
  ['La Liga','Serie A','Bundesliga','Ligue 1'].includes(club?.league??'')?1.74:
  ['Liga Portugal','Eredivisie','Saudi Pro League','MLS'].includes(club?.league??'')?1.35:1
 return reach*(.60+tier*.23)
}

export function academyValuation(club:Club,age:number) {
 return round(215000*showcase(club,club.tier)*(age>=17?1.12:1))
}

export interface ValuationInput {
 previous:number
 age:number
 overall:number
 previousOverall?:number
 level:number
 club?:Club
 expectedContribution:number
 goals:number
 assists:number
 matches:number
 minutes?:number
 gamesMissed?:number
 champion?:boolean
 injured?:boolean
 relegated?:boolean
 discipline:number
 reputation:number
 caps:number
}

/** Referência de mercado simulada, distinta de salário, luvas, caixa e taxa de uma proposta. */
export function nextCareerValuation(p:ValuationInput) {
 const current=Math.max(floor,p.previous)
 const ageOutlook=p.age<20?.90+(p.age-16)*.06:p.age<=25?1.19:p.age<=28?1.07:
  Math.max(.18,1-(p.age-28)*.067)
 const sample=bound((p.minutes??p.matches*62)/1950,0,1)
 // A produção é contextual à posição. Goleiros e zagueiros não são punidos por marcar menos gols.
 const contributions=(p.goals+p.assists)/Math.max(12,p.matches)
 const positionalForm=bound((contributions-p.expectedContribution)*.64,-.21,.39)*sample
 const healthDiscount=p.injured?.18:Math.min(.20,(p.gamesMissed??0)*.013)
 const recentRun=1+positionalForm+.08*sample+(p.champion?.055:0)-healthDiscount-
  (p.relegated?.16:0)+(p.discipline-50)*.0018+(p.reputation-45)*.0022+Math.min(18,p.caps)*.011
 const ability=175000*1.112**bound(p.overall-50,0,49)
 // Jogos e minutos consistentes na fase adulta diminuem o peso da avaliação
 // antiga de base. Use a disponibilidade recente, não o salário nem a oferta.
 const established=bound((p.overall-65)/13,0,1)*bound((p.age-18)/4,0,1)*
  bound((32-p.age)/4,0,1)*sample*(1-healthDiscount*2)*(p.relegated?.50:1)
 const target=bound(ability*showcase(p.club,p.club?.tier??p.level)*ageOutlook*
  bound(recentRun,.53,1.72)*(1+.66*established),floor,ceiling)
 const improving=p.overall-(p.previousOverall??p.overall)
 const mood=.025+.10*sample+positionalForm*.42+bound(improving*.008,-.06,.13)+
  (p.champion?.035:0)-healthDiscount-(p.relegated?.13:0)-Math.max(0,p.age-28)*.024
 const priceCorrection=bound(Math.log(target/current)*.28,-.24,.38)
 const growth=bound(mood+priceCorrection,-.39,p.age<=23?.61:.49)
 // Reprecifique uma avaliação subestimada se o jogador já provou seu nível.
 // Sem a amostra acima (jovem, reserva, veterano), mantenha a evolução gradual.
 const catchUp=Math.max(0,target*.74-current)*established*.73
 const change=catchUp>0?Math.max(current*growth,catchUp):current*growth
 return round(bound(current+change,floor,ceiling))
}
