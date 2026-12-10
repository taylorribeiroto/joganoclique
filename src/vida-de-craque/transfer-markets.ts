import type { Club } from './clubs.ts'

export type TransferMarket='brasil'|'saudita'|'catar'|'emirados'|'mls'|'asia'|'outros'

// Cenários de carreira e multiplicadores fictícios. DP é uma vaga especial,
// não um salário padrão na MLS; os clubes do Golfo também têm orçamentos distintos.
export function transferMarket(club:Pick<Club,'country'|'league'>):TransferMarket{
 if(club.league==='MLS')return 'mls'
 switch(club.country){
  case 'Brasil':return 'brasil'
  case 'Arábia Saudita':return 'saudita'
  case 'Catar':return 'catar'
  case 'Emirados Árabes Unidos':return 'emirados'
  case 'Japão':case 'Coreia do Sul':return 'asia'
  default:return 'outros'
 }
}
type Profile={age:number;overall:number;form:number;matches:number;prestige:number;fame:number;caps:number}
export function recruitingProfile(p:Profile){
 const established=p.matches>=12&&(p.overall>=71||p.form>=14||p.prestige>=5)
 const recognized=p.overall>=76||p.prestige>=6||p.fame>=7||p.caps>=3
 return {established,recognized,featured:established&&recognized&&p.age>=30}
}
type Recruiting=ReturnType<typeof recruitingProfile>
const gulf=(market:TransferMarket)=>market==='saudita'||market==='catar'||market==='emirados'
export function marketBudget(club:Club,p:Profile,recruiting:Recruiting,dp:boolean){
 const market=transferMarket(club)
 if(gulf(market)){
  const strength=club.tier>=4?1.12:1
  return strength*(recruiting.featured?(market==='saudita'?1.60:1.29):p.age>=32?1.05:.96)
 }
 if(market==='mls')return dp?1.68:1.03
 if(market==='brasil')return recruiting.established&&p.age>=30?1.12:1
 return 1
}
export function veteranInterest(club:Club,p:Profile,dp:boolean,returning:boolean):string|undefined{
 const market=transferMarket(club)
 if(dp)return 'A diretoria separou uma vaga especial de Jogador Designado (DP): quer um nome de destaque e pode oferecer um salário acima do orçamento normal do elenco.'
 if(p.age<31)return
 switch(market){
  case 'saudita':return 'A direção procura um veterano para dar experiência ao elenco. O orçamento do clube permite uma proposta salarial mais alta no simulador.'
  case 'catar':return 'O clube quer um jogador experiente para liderar o elenco, com um contrato curto e salário competitivo.'
  case 'emirados':return 'O clube quer experiência e oferece um contrato curto para medir sua adaptação à liga.'
  case 'mls':return 'A diretoria busca experiência, mas essa proposta usa o orçamento normal do elenco. Nem todo contrato da MLS é de Jogador Designado.'
  case 'asia':return 'O clube busca experiência e cobra adaptação à intensidade da liga. A vaga no time depende do rendimento.'
  case 'brasil':return returning?'Clube brasileiro oferece a volta ao país. A proposta valoriza adaptação, proximidade da família e experiência.':'A diretoria quer manter um veterano em atividade no futebol brasileiro, com salário dentro do orçamento local.'
 }
}
