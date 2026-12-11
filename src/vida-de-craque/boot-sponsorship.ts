import type { Career, Choice, Event } from './engine.ts'
import type { PhotoScene } from './career-visuals.ts'
import { clubByName } from './clubs.ts'

export const BOOT_SPONSORSHIP_EVENT_ID='patrocinio-chuteira'
const MAX_YEAR=25
const MAX_AGE=40
// Duas temporadas completas sem repetir a oferta após uma recusa.
const DECLINE_WINDOW=3
const BRANDS=[
 {name:'Raiz FG',displayName:'Mizora',photo:'gear-campo-norte',front:3200,annual:1150,short:'A marca cede um par para treinos e pede duas fotos de catálogo, sem engessar trocas de modelo.',long:'A marca patrocina sua coleção de treino, com exclusividade em jogos e sessões de catálogo'},
 {name:'Ponta Ágil',displayName:'Hiken',photo:'training-drill',front:3600,annual:1340,short:'A oficina ajusta o par ao seu pé e pede um treino de demonstração, com liberdade para testar outras chuteiras.',long:'A linha de chuteiras rápidas financia seus modelos e pede exclusividade e testes filmados'},
 {name:'Trava Norte',displayName:'Novo Balanço',photo:'bench',front:4100,annual:1260,short:'O acordo cobre seus pares da temporada e exige um dia de avaliação do material, sem exclusividade.',long:'A marca garante reposição dos pares e pede que você jogue apenas com a sua linha'},
 {name:'Vértice 90',displayName:'Adirra',photo:'coach-talk',front:4500,annual:1510,short:'Você testa uma coleção no clube e participa de um encontro sobre os ajustes, sem abrir mão de outras chuteiras.',long:'A coleção ganha uma edição com seu nome, em troca de exclusividade e agenda de divulgação'},
 {name:'Faixa Pro',displayName:'Umbrava',photo:'club-integrity',front:3900,annual:1430,short:'O fornecedor cobre ajustes e reposição por uma temporada e pede que você avalie o kit em duas atividades.',long:'O fornecedor assume todo o material de jogo e cobra exclusividade e pontualidade nas ações comerciais'},
 {name:'Giro de Campo',displayName:'Pumaro',photo:'private-support',front:3400,annual:1190,short:'Você acompanha o lançamento de um par e recebe os materiais da temporada, sem exclusividade.',long:'A marca cria uma linha que leva seu apelido, com exclusividade e aparições fora do calendário do clube'},
] as const satisfies readonly {
 name:string;displayName:string;photo:PhotoScene;front:number;annual:number;short:string;long:string
}[]
export type BootBrand=typeof BRANDS[number]['name']
export type BootContract={
 brand:BootBrand
 term:'short'|'long'
 signedYear:number
 untilYear:number
 signingBonus:number
 seasonBonus:number
}
type BootDecline={year:number;club?:string;level?:number}
export type BootSponsorshipState={bootContract?:BootContract;bootNextOfferYear?:number;bootDecline?:BootDecline}
type BootCareer=Pick<Career,'age'|'year'|'fame'|'seed'|'completed'>&
 Partial<Pick<Career,'club'|'level'|'seasonReports'>>&BootSponsorshipState
type BootChoice=Choice&{bootOffer?:BootContract;bootDecision?:'decline'}
// `name` é a chave histórica do contrato; o nome de vitrine pode mudar sem migrar o save.
const brandIndex=new Map<string,typeof BRANDS[number]>(BRANDS.flatMap(brand=>[[brand.name,brand],[brand.displayName,brand]]))
export const bootBrandLabel=(name:string)=>bootSponsorByName(name)?.displayName??name

export function bootSponsorByName(name:string):typeof BRANDS[number]|undefined{
 return brandIndex.get(name)
}
export function bootOfferDetails(choice:Choice|undefined):BootContract|undefined{
 return (choice as BootChoice|undefined)?.bootOffer
}
export function bootDuration(terms:BootContract):number{
 return terms.untilYear-terms.signedYear
}

export function validBootSponsorship(c:BootSponsorshipState&{year?:number}):boolean{
 const bounded=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=min&&n<=max
 if(c.bootNextOfferYear!==undefined&&!bounded(c.bootNextOfferYear,1,MAX_YEAR))return false
 const decline=c.bootDecline
 if(decline!==undefined&&(!decline||!bounded(decline.year,0,MAX_YEAR-1)||
   (typeof c.year==='number'&&decline.year>c.year)||
   c.bootNextOfferYear!==Math.min(MAX_YEAR,decline.year+DECLINE_WINDOW)||
   (decline.club!==undefined&&(typeof decline.club!=='string'||!decline.club.trim()||decline.club.length>120))||
   (decline.level!==undefined&&!bounded(decline.level,1,10))))return false
 const b=c.bootContract
 if(b===undefined)return true
 if(!b||bootSponsorByName(b.brand)?.name!==b.brand||!bounded(b.signedYear,0,MAX_YEAR-1)||
  !bounded(b.untilYear,b.signedYear+1,MAX_YEAR)||
  !bounded(b.signingBonus,1,100000)||!bounded(b.seasonBonus,1,100000))return false
 const term=bootDuration(b)
 if(b.term==='short'?term!==1:b.term==='long'?term<2||term>3:true)return false
 if(typeof c.year==='number'&&b.signedYear>c.year)return false
 return c.bootNextOfferYear===undefined||c.bootNextOfferYear>=b.untilYear
}

function pick(seed:number,year:number,offset:number,limit:number):number{
 let m=(seed>>>0)^Math.imul(year+1,0x9e3779b1)^offset
 m=Math.imul(m^(m>>>16),0x45d9f3b)
 m=Math.imul(m^(m>>>16),0x45d9f3b)
 return ((m^(m>>>16))>>>0)%limit
}

// Use fatos confirmados, não fama ou manchetes: mesmo clube e título da base
// não furam a espera. Só há uma nova oferta por temporada após a recusa.
function bootFreshInterest(c:BootCareer,decline:BootDecline):string|undefined{
 if(c.year<=decline.year)return
 const oldClub=decline.club&&clubByName(decline.club),newClub=c.club&&clubByName(c.club)
 if(c.club&&decline.club&&c.club!==decline.club&&
   ((c.level??0)>(decline.level??Infinity)||(oldClub&&newClub&&oldClub.country!==newClub.country)))
  return 'A mudança para '+c.club+' abriu interesse de novas marcas.'
 const trophy=c.seasonReports?.some(s=>s.season>decline.year&&s.season<=c.year&&s.minutes>0&&
   (s.stage==='Profissional'||s.stage==='Veterano')&&(s.competitions.some(result=>result.champion)||s.nationalCampaign?.champion))
 if(trophy)return 'Uma conquista no futebol profissional renovou o interesse das marcas.'
}

export function bootSponsorshipEvent(c:BootCareer):Event|undefined{
 const remaining=Math.min(MAX_YEAR-c.year,MAX_AGE-c.age)
 if(c.completed||c.age<16||remaining<2||(c.bootContract?.untilYear??0)>c.year)return
 const waiting=c.year<(c.bootNextOfferYear??0)
 const fresh=waiting&&c.bootDecline?bootFreshInterest(c,c.bootDecline):undefined
 if(waiting&&!fresh)return
 const shortBrand=(c.bootContract&&bootSponsorByName(c.bootContract.brand))??BRANDS[pick(c.seed,c.year,0x2f97,BRANDS.length)]
 const candidates=BRANDS.filter(x=>x.name!==shortBrand.name)
 const longBrand=candidates[pick(c.seed,c.year,0x61cc,candidates.length)]
 const fame=Math.max(0,Math.min(10,Math.floor(c.fame/15)))
 const uplift=Math.min(18,c.year)*160+fame*260
 const short:BootContract={brand:shortBrand.name,term:'short',signedYear:c.year,untilYear:c.year+1,
  signingBonus:shortBrand.front+uplift,seasonBonus:shortBrand.annual+fame*110}
 const long:BootContract={brand:longBrand.name,term:'long',signedYear:c.year,untilYear:c.year+Math.min(3,remaining),
  signingBonus:Math.round((longBrand.front+uplift)*1.68),seasonBonus:Math.round((longBrand.annual+fame*110)*1.86)}
 const declined=!!c.bootDecline||c.bootNextOfferYear!==undefined&&c.bootNextOfferYear>(c.bootContract?.untilYear??0)
 const renewing=!!c.bootContract&&!declined
 const choices:BootChoice[]=[
  {
   label:shortBrand.displayName,description:shortBrand.short+' O bônus é menor, mas você preserva a flexibilidade para negociar cedo.',
   headline:shortBrand.displayName+(renewing?' fecha um novo acordo curto de chuteiras com atleta':' fecha contrato curto de chuteiras com atleta'),
   visual:'training',money:short.signingBonus,readiness:2,effects:{talento:3,disciplina:2,familia:-2},bootOffer:short,
  },
  {
   label:longBrand.displayName,description:longBrand.long+'. Ganha mais por temporada, mas a divulgação pesa na família e no descanso e prende você ao contrato até acabar.',
   headline:longBrand.displayName+' assina contrato longo e exclusivo de chuteiras com atleta',
   visual:'career',money:long.signingBonus,fame:4,readiness:-3,effects:{talento:5,reputacao:3,fisico:-2,familia:-4},bootOffer:long,
  },
  {
   label:'Recusar contrato de chuteiras',description:'Você continua com seu material e preserva sua agenda, sem bônus ou pagamento por temporada.',
   headline:'Atleta recusa ofertas de chuteiras e mantém liberdade de escolha',
   visual:'rest',effects:{disciplina:3,mental:2,reputacao:-2},bootDecision:'decline',
  },
 ]
 return {id:BOOT_SPONSORSHIP_EVENT_ID,title:renewing?'Renovação do contrato de chuteiras':declined?'Nova proposta de chuteiras':'Primeiro contrato de chuteiras',
  story:renewing?'Seu contrato anterior venceu. Você pode negociar de novo sem mexer no seu patrocinador geral.':
   (fresh?fresh+' ':declined?'As marcas voltaram a procurar você. ':'Duas marcas fictícias querem fornecer suas chuteiras. ')+
   'Compare o acordo curto, o exclusivo ou siga sem contrato.',
  minAge:16,category:'imagem',visual:'training',choices}
}

export function bootChoiceUpdate(c:BootCareer,event:Pick<Event,'id'>,choice:Choice):BootSponsorshipState{
 if(event.id!==BOOT_SPONSORSHIP_EVENT_ID||!bootSponsorshipEvent(c))return {}
 const terms=bootOfferDetails(choice)
 if(terms&&terms.signedYear===c.year&&validBootSponsorship({year:c.year,bootContract:terms}))
  return {bootContract:{...terms},bootNextOfferYear:terms.untilYear,bootDecline:undefined}
 if((choice as BootChoice).bootDecision==='decline')return {bootNextOfferYear:Math.min(MAX_YEAR,c.year+DECLINE_WINDOW),
  bootDecline:{year:c.year,...(c.club?{club:c.club}:{}),...(c.level?{level:c.level}:{})}}
 return {}
}

/** Chamar uma vez por temporada concluída, junto com o crédito do salário. */
export function bootSeasonBonus(c:BootSponsorshipState,season:number):number{
 const terms=c.bootContract
 return terms&&Number.isInteger(season)&&season>terms.signedYear&&season<=terms.untilYear?terms.seasonBonus:0
}
