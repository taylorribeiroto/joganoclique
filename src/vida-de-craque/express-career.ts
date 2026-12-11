import { CLUBS, COUNTRIES, clubById, clubDifficulty, roleThresholds, type Club } from './clubs.ts'
import { POSITIONS, positionInfo, type SquadRole } from './engine.ts'
import { nationalTeamName } from './national-teams.ts'
import { SPONSOR_CATALOG } from './sponsor-catalog.ts'
import { simulateSeason, type CompetitionLoad, type SeasonWorkload } from './season-simulation.ts'

export const EXPRESS_SAVE_KEY='jnc:vida-de-craque:express:v1'
export const EXPRESS_START_AGE=16
export const EXPRESS_RETIRE_AGE=37
export const EXPRESS_MAX_AGE=40
export const EXPRESS_BLOCK_YEARS=3
const MAX_STEPS=(EXPRESS_MAX_AGE-EXPRESS_START_AGE)/EXPRESS_BLOCK_YEARS
const stages=['Categorias de base','Chegada ao profissional','Afirmação no elenco','Prime de carreira',
 'Hora de fazer história','Experiência em campo','Reta final','Último capítulo'] as const
type ExpressStats={talento:number;fisico:number;mental:number;disciplina:number}
type ExpressInjury='Muscular'|'Tornozelo'|'Joelho'
const milestoneKinds=['debut','transfer','sponsorship','national','title','injury'] as const
export type ExpressMilestone={id:string;kind:typeof milestoneKinds[number];season:number;age:number;title:string;detail:string;club:string}
export type ExpressSponsorship={name:string;signedSeason:number;bonus:number}
export type ExpressSeason=SeasonWorkload&{
 season:number;age:number;club:string;clubId:string;league:string;country:string;salary:number;
 role:SquadRole;injured:boolean;injury?:ExpressInjury;trophies:number;titles:string[];overall:number;champion:boolean;
 sponsorBonus?:number;calledUp?:boolean;
}
export type ExpressOutcome={
 title:string;summary:string;choice:string;club:string;clubId:string;fromAge:number;toAge:number;
 overallBefore:number;overallAfter:number;matches:number;minutes:number;goals:number;assists:number;
 gamesMissed:number;injuries:number;trophies:number;salary:number;sponsorBonus?:number;milestones?:ExpressMilestone[];
}
export type ExpressCareer={
 version:1; seed:number; name:string;position:string;nationality:string;
 age:number;startAge:16;step:number;stage:string;completed:boolean;
 startClubId:string;club:string;clubId:string;league:string;country:string;monthlySalary:number;
 role:SquadRole;trust:number;fame:number;stats:ExpressStats;peakOverall:number;marketValue:number;peakMarketValue:number;
 money:number;goals:number;assists:number;trophies:number;injuries:number;matches:number;minutes:number;gamesMissed:number;
 clubPath:string[];seasonHistory:ExpressSeason[];lastOutcome?:ExpressOutcome;
 beatsVersion?:1;milestones?:ExpressMilestone[];sponsor?:ExpressSponsorship;nationalTeam?:string;nationalCallUps?:number;
}
export type ExpressChoice={
 id:string;label:string;description:string;clubId?:string;club?:string;league?:string;country?:string;role?:SquadRole;salary?:number;
}
export type ExpressDecision={id:string;title:string;story:string;choices:ExpressChoice[];theme?:'personal';kind:'development'|'market'|'retirement'}
export type ExpressCareerInput={name:string;position:string;clubId:string;seed?:number;nationality?:string}
type Plan={
 key:string;label:string;description:string;stats?:Partial<ExpressStats>;trust?:number;fame?:number;load?:number;
 selection?:number;minutes?:number;goals?:number;assists?:number;club?:Club;salary?:number;role?:SquadRole;retire?:true;
 sponsor?:ExpressSponsorship;
}
type ChoiceSet=Omit<ExpressDecision,'id'|'choices'>&{plans:Plan[]}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
const score=(s:ExpressStats)=>s.talento*.44+s.fisico*.22+s.mental*.20+s.disciplina*.14
export const expressOverall=(c:Pick<ExpressCareer,'stats'>)=>clamp(Math.round(score(c.stats)),50,99)
const roles=['reserva','disputa','titular'] as const
const ageAt=(step:number)=>EXPRESS_START_AGE+step*EXPRESS_BLOCK_YEARS
const stageAt=(step:number,completed=false)=>completed?'Aposentado':stages[step]
const isInt=(n:unknown,min=0,max=Number.MAX_SAFE_INTEGER):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max
const text=(v:unknown,n:number):v is string=>typeof v==='string'&&v.trim().length>0&&v.length<=n
const idSeed=(s:string)=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;return h}
function rng(seed:number){
 let x=seed>>>0
 return ()=>{x=(x+0x6d2b79f5)|0;let z=Math.imul(x^(x>>>15),1|x);z=(z+Math.imul(z^(z>>>7),61|z))^z;return ((z^(z>>>14))>>>0)/4294967296}
}
const clubInfo=(cl:Club)=>({clubId:cl.id,club:cl.name,league:cl.league,country:cl.country})
const roleText=(role:SquadRole)=>role==='titular'?'titularidade prevista':role==='disputa'?'disputa por vaga':'opção de elenco'
const roleAt=(cl:Club,trust:number):SquadRole=>{
 const cut=roleThresholds(cl)
 return trust>=cut.starter?'titular':trust>=cut.dispute?'disputa':'reserva'
}
// A divisão fica registrada no save; atualizar o catálogo não reescreve temporadas concluídas.
const activeClub=(c:Pick<ExpressCareer,'clubId'|'league'>):Club=>({...clubById(c.clubId)!,league:c.league})
const academySalary=(cl:Club)=>Math.min(1800,Math.max(400,Math.round(cl.salary*.22/50)*50))
const wage=(cl:Club,overall:number,age:number)=>{
 const agePremium=age>=34?.95:1+Math.max(0,age-19)*.025
 return Math.max(cl.salary,Math.round(cl.salary*(1+Math.max(0,overall-53)*.038)*agePremium/100)*100)
}
const value=(cl:Club,overall:number,age:number,goals=0,assists=0)=>{
 const curve=age<19?.42:age<23?.85:age<30?1.28:age<34?.97:age<37?.70:.46
 return Math.max(30_000,Math.round((cl.salary*18+Math.max(0,overall-50)**2*1750+goals*4400+assists*3300)*curve/1000)*1000)
}
export function createExpressCareer(input:ExpressCareerInput):ExpressCareer{
 const cl=clubById(input.clubId)
 const position=POSITIONS.find(p=>p.name===input.position)
 const name=typeof input.name==='string'?input.name.trim().replace(/[<>]/g,'').trim().slice(0,32):''
 if(!cl||!position||!name)throw Error('Preencha nome, posição e clube de base')
 const nationality=input.nationality??cl.country
 if(!COUNTRIES.includes(nationality))throw Error('Nacionalidade inválida')
 const seed=input.seed??Math.floor(Math.random()*0x100000000)
 if(!isInt(seed,0,0xffffffff))throw Error('Semente da carreira inválida')
 const stats={talento:46+position.talent,fisico:47+position.physical,mental:49+position.mental,disciplina:50+position.discipline}
 const overall=expressOverall({stats})
 const marketValue=value(cl,overall,EXPRESS_START_AGE)
 return {version:1,beatsVersion:1,milestones:[],nationalCallUps:0,seed,name,position:position.name,nationality,age:EXPRESS_START_AGE,startAge:EXPRESS_START_AGE,step:0,
  stage:stageAt(0),completed:false,startClubId:cl.id,...clubInfo(cl),monthlySalary:academySalary(cl),role:'reserva',
  trust:clubDifficulty(cl).initialTrust,fame:0,stats,peakOverall:overall,marketValue,peakMarketValue:marketValue,
  money:0,goals:0,assists:0,trophies:0,injuries:0,matches:0,minutes:0,gamesMissed:0,clubPath:[cl.name],seasonHistory:[]}
}

const development:Record<number,ChoiceSet>={
 16:{kind:'development',title:'A primeira chance na base',story:'Você tem três temporadas para sair do banco e chegar à porta do profissional. Onde vale colocar mais energia?',
  plans:[
   {key:'fundamentos',label:'Lapidar os fundamentos',description:'Mais técnica para sua função. A carga extra cobra do físico e eleva o risco de lesão.',
    stats:{talento:8,fisico:-3},trust:4,load:.095,goals:1.15,assists:1.12},
   {key:'rotina',label:'Treinar com regularidade',description:'Conquista confiança e fôlego para ir entrando mais. A evolução técnica é mais gradual.',
    stats:{talento:3,fisico:5,disciplina:5},trust:12,load:-.04,selection:.065},
   {key:'mentoria',label:'Aprender com um veterano',description:'Melhora a leitura do jogo e abre espaço pela disciplina; menos ganho no físico.',
    stats:{talento:2,mental:7,disciplina:4},trust:9,load:-.02,selection:.035,assists:1.15},
  ]},
 22:{kind:'development',title:'Seu jeito de jogar',story:'Agora você tem tempo de mostrar o que sabe. Escolha a marca que quer deixar no time nos próximos três anos.',
  plans:[
   {key:'decisivo',label:'Tomar a iniciativa',description:'Mais técnica e participação em lances decisivos na sua posição. A intensidade exige mais descanso.',
    stats:{talento:8,fisico:-3,mental:2},trust:4,load:.08,goals:1.19},
   {key:'coletivo',label:'Ser a peça do coletivo',description:'Mais leitura, criação de jogadas e confiança. Menos foco na finalização individual.',
    stats:{talento:3,mental:6,disciplina:3},trust:9,assists:1.25,goals:.88,selection:.045},
   {key:'regular',label:'Virar referência de regularidade',description:'A disciplina e a condição física ajudam a entrar mais vezes, sem bônus de finalização.',
    stats:{talento:2,fisico:6,disciplina:5},trust:9,load:-.05,selection:.075},
  ]},
 28:{kind:'development',title:'Escolha sua melhor fase',story:'Sua carreira chegou ao auge. Dá para colocar mais intensidade, jogar para o time ou cuidar de uma sequência mais longa.',
  plans:[
   {key:'presenca',label:'Assumir o protagonismo',description:'Mais exposição e produção ofensiva. O desgaste aumenta o risco de perder partidas.',
    stats:{talento:6,mental:4,fisico:-5},trust:3,fame:4,load:.10,goals:1.2,assists:1.1},
   {key:'lideranca',label:'Liderar pelo coletivo',description:'A confiança e a criação sobem; você arma mais e assume menos finalizações.',
    stats:{mental:7,disciplina:4,talento:3},trust:8,selection:.04,assists:1.22,goals:.90},
   {key:'longevidade',label:'Fazer o auge durar',description:'O físico responde melhor e você se protege de lesões. A minutagem fica um pouco abaixo do máximo.',
    stats:{fisico:8,disciplina:3,mental:3},trust:5,load:-.065,minutes:-5},
  ]},
 34:{kind:'development',title:'O que sustenta um veterano?',story:'Seu corpo pede ajustes. A leitura que você conquistou pode manter sua presença mesmo com menos intensidade.',
  plans:[
   {key:'rodizio',label:'Aceitar rodízio e cuidar do físico',description:'O descanso ajuda a manter o corpo e reduz a chance de lesão; você aceita menos minutos por partida.',
    stats:{fisico:7,disciplina:3},trust:5,load:-.08,minutes:-8},
   {key:'comando',label:'Comandar o time com experiência',description:'Ganha confiança e cria mais para os colegas. Menos foco em gols individuais.',
    stats:{mental:6,disciplina:3},trust:8,selection:.05,assists:1.23,goals:.89},
   {key:'ultima-arrancada',label:'Ir para a última arrancada',description:'Usa a técnica para ser decisivo quando entrar; aceita maior desgaste e risco.',
    stats:{talento:4,fisico:-4,mental:2},trust:3,goals:1.18,load:.08},
  ]},
}
const retirement:ChoiceSet={kind:'retirement',title:'A última decisão',story:'Aos 37, você pode fechar a carreira agora ou escolher como disputar as três temporadas finais até os 40.',
 plans:[
  {key:'aposentar',label:'Encerrar carreira aos 37',description:'Fecha o legado com os clubes, partidas, gols e títulos já conquistados. Nenhuma temporada extra.',retire:true},
  {key:'despedida',label:'Jogar até os 40 com minutagem menor',description:'Administra o corpo, reduz o risco de lesão e aceita menos minutos por partida.',
   stats:{fisico:6,disciplina:3},trust:5,load:-.07,minutes:-9},
  {key:'mentor',label:'Jogar até os 40 como mentor',description:'Prioriza leitura e passes para ajudar a equipe, com menos foco em gols individuais.',
   stats:{mental:6,disciplina:2},trust:6,assists:1.20,goals:.86},
 ]}
function market(c:ExpressCareer):ChoiceSet{
 const current=activeClub(c)
 const overall=expressOverall(c)
 const ready=overall>=82?5:overall>=69?4:overall>=60?3:2
 const away=CLUBS.filter(cl=>cl.id!==current.id&&cl.tier<=ready&&
  (cl.country===current.country||c.age>=25&&overall>=64))
 const rank=(pool:Club[],key:string)=>[...pool].sort((a,b)=>
  idSeed(c.seed+'|'+c.age+'|'+key+'|'+a.id)-idSeed(c.seed+'|'+c.age+'|'+key+'|'+b.id))
 const reachable=away.filter(cl=>cl.tier<=Math.min(current.tier,ready))
 const safe=rank(reachable.filter(cl=>cl.country===current.country),'vaga')[0]??rank(reachable,'vaga')[0]??rank(away,'vaga')[0]
 const remaining=away.filter(cl=>cl.id!==safe?.id)
 const ambition=rank(remaining.filter(cl=>cl.tier>=Math.max(safe?.tier??1,ready-1)),'desafio')[0]??rank(remaining,'desafio')[0]
 const stayPay=wage(current,overall,c.age)
 const plans:Plan[]=[{key:'ficar',label:'Continuar no '+current.name,
  description:'Preserva a confiança e a adaptação ao elenco. O salário proposto vale para o próximo bloco.',club:current,salary:stayPay,
  role:roleAt(current,clamp(c.trust+7,0,100)),trust:7,stats:{mental:3,disciplina:2},load:-.02}]
 for(const [cl,high] of [[safe,false],[ambition,true]] as const){
  if(!cl)continue
  const trust=clamp(clubDifficulty(cl).initialTrust+(high?1:17)+Math.max(0,overall-(cl.tier*6+36)),16,88)
  const role=roleAt(cl,trust)
  plans.push({key:'assinar-'+cl.id,label:'Assinar com '+cl.name,club:cl,salary:wage(cl,overall,c.age),role,trust,
   description:high?'Muda de ambiente e encara nova concorrência. Papel estimado: '+roleText(role)+'.':
    'Busca espaço em outro elenco e precisa se readaptar. Papel estimado: '+roleText(role)+'.',
   stats:high?{talento:3,mental:-2}:{mental:2,disciplina:2},selection:high?-.035:.045,fame:high?3:0})
 }
 return {kind:'market',title:c.age===19?'Seu primeiro contrato profissional':'Decisão de mercado',
  story:'Com três temporadas pela frente, compare o papel e o salário dos clubes. Só muda de time se escolher assinar.',plans}
}

const outsideFootball=[
 {story:'Sua família pede ajuda num momento delicado. Você pode reservar tempo para estar presente ou manter seu foco no treino.',
  plan:{key:'familia-tempo',label:'Passar mais tempo com a família',description:'Melhora sua cabeça e preserva o descanso. Reduz um pouco o foco em técnica nesta etapa.',
   stats:{mental:7,fisico:3,talento:-2},load:-.035}},
 {story:'Uma escola de futebol da região convida você para acompanhar jovens da base. É uma chance de se aproximar da comunidade.',
  plan:{key:'visitar-base',label:'Apoiar a escolinha da região',description:'Traz visibilidade e maturidade, mas ocupa algumas das suas folgas.',
   stats:{mental:4,disciplina:4,fisico:-2},trust:4,fame:7,load:.025}},
 {story:'Um programa esportivo quer acompanhar os bastidores da sua rotina. A exposição pode pesar na preparação.',
  plan:{key:'entrevista-rotina',label:'Gravar bastidores da carreira',description:'Aumenta sua fama, mas a agenda de gravação reduz o descanso e pesa na concentração.',
   stats:{mental:-2,fisico:-3},fame:12,load:.065,selection:-.035}},
] satisfies {story:string;plan:Plan}[]
const expressSponsors=SPONSOR_CATALOG.filter(([name])=>['Fio da Vila','Força em Linha','Toque Fino','Luz da Arquibancada','Arena Postal'].includes(name))
const brl=(amount:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(amount)
function internal(c:ExpressCareer):ChoiceSet{
 if(c.age===EXPRESS_RETIRE_AGE)return retirement
 const chapter=development[c.age]
 if(!chapter)return market(c)
 // Older saves keep the scene that was already open. The next block adopts the enhanced schedule.
 if(c.beatsVersion!==1)return chapter
 if(c.age===22){
  const scene=outsideFootball[idSeed(c.seed+'|fora-de-campo')%outsideFootball.length]
  return {...chapter,theme:'personal',story:scene.story+' Escolha uma prioridade para o próximo bloco.',
   plans:[...chapter.plans.slice(0,2),scene.plan]}
 }
 if((c.age===28||c.age===34)&&!c.sponsor){
  const [name,,,,,base]=expressSponsors[idSeed(c.seed+'|campanha|'+c.age)%expressSponsors.length]
  const bonus=Math.round(base*(1+c.fame*.026)/100)*100
  return {...chapter,theme:'personal',story:chapter.story+' A marca fictícia '+name+' também ofereceu uma campanha.',
   plans:[...chapter.plans.slice(0,2),{key:'campanha-'+c.age,label:'Assinar com '+name,
    description:'Receba '+brl(bonus)+' de bônus em uma campanha de imagem. A fama sobe, mas a agenda reduz o descanso.',
    sponsor:{name,signedSeason:c.seasonHistory.length+1,bonus},stats:{mental:2,fisico:-3},fame:13,load:.045,selection:-.018}]}
 }
 return chapter
}
const decisionKey=(c:ExpressCareer)=>'express-'+c.step+'-'+c.clubId
export function expressDecision(c:ExpressCareer):ExpressDecision|undefined{
 if(c.completed||c.age>=EXPRESS_MAX_AGE)return
 const {plans,...d}=internal(c),id=decisionKey(c)
 return {...d,id,choices:plans.map(plan=>({id:id+':'+plan.key,label:plan.label,description:plan.description,
  ...(plan.club?{...clubInfo(plan.club),role:plan.role,salary:plan.salary}:{})}))}
}

const injuries:readonly [ExpressInjury,number][]=[['Muscular',5],['Tornozelo',8],['Joelho',12]]
const counters=['matches','minutes','goals','assists','gamesMissed','trophies','salary'] as const
const careerTotals=(rows:readonly ExpressSeason[])=>({
 ...Object.fromEntries(counters.filter(k=>k!=='salary').map(k=>[k,rows.reduce((n,r)=>n+r[k],0)])) as
  Pick<ExpressCareer,'matches'|'minutes'|'goals'|'assists'|'gamesMissed'|'trophies'>,
 money:rows.reduce((n,r)=>n+r.salary+(r.sponsorBonus??0),0),injuries:rows.filter(r=>r.injured).length,
})
function lineupBoost(age:number,cl:Club,role:SquadRole){
 if(role==='titular'||age>=24)return 0
 return cl.tier>=4?-.10:cl.tier<=2?.07:0
}
const milestone=(kind:ExpressMilestone['kind'],season:ExpressSeason,title:string,detail:string):ExpressMilestone=>
 ({id:kind+'-'+season.season,kind,season:season.season,age:season.age,title,detail,club:season.club})
function developmentalSeason(stats:ExpressStats,age:number,minutesShare:number,injured:boolean,load:number){
 if(age<29){
  const base=age<23?2:1
  const goodWork=load<=.035&&stats.disciplina>=56
  const solidSeason=goodWork&&minutesShare>=.53
  stats.talento=clamp(stats.talento+base+Number(minutesShare>=.33)+Number(goodWork),20,99)
  if(!injured)stats.fisico=clamp(stats.fisico+(age<23?2:1)+Number(goodWork)+Number(solidSeason),20,99)
  stats.mental=clamp(stats.mental+1+Number(goodWork&&minutesShare>=.38),20,99)
  if(goodWork)stats.disciplina=clamp(stats.disciplina+1+Number(solidSeason),20,99)
 }else if(age>=32){
  stats.fisico=clamp(stats.fisico-(age>=37?4:2),20,99)
  if(age>=35)stats.talento=clamp(stats.talento-1,20,99)
  if(age<36&&minutesShare>=.27)stats.mental=clamp(stats.mental+1,20,99)
 }
 if(injured)stats.fisico=clamp(stats.fisico-1,20,99)
}
export function applyExpressChoice(c:ExpressCareer,choiceId:string):ExpressCareer{
 if(c.completed||c.age>=EXPRESS_MAX_AGE)throw Error('Carreira Express encerrada')
 const plan=internal(c).plans.find(p=>decisionKey(c)+':'+p.key===choiceId)
 if(!plan)throw Error('Escolha Express indisponível')
 const overallBefore=expressOverall(c)
 if(plan.retire)return {...c,beatsVersion:1,stage:stageAt(c.step,true),completed:true,lastOutcome:{
  title:'Carreira encerrada aos '+c.age,summary:'Seu legado ficou registrado. A aposentadoria não mudou seus números.',choice:plan.label,
  club:c.club,clubId:c.clubId,fromAge:c.age,toAge:c.age,overallBefore,overallAfter:overallBefore,
  matches:0,minutes:0,goals:0,assists:0,gamesMissed:0,injuries:0,trophies:0,salary:0,
 }}
 const cl=plan.club??activeClub(c)
 const changed=cl.id!==c.clubId
 const stats={...c.stats}
 for(const key of Object.keys(stats) as (keyof ExpressStats)[])
  stats[key]=clamp(stats[key]+(plan.stats?.[key]??0),20,99)
 let trust=clamp(changed?plan.trust??c.trust:c.trust+(plan.trust??0),0,100)
 let fame=clamp(c.fame+(plan.fame??0),0,100)
 const fixedSalary=plan.salary??c.monthlySalary
 const profile=positionInfo(c.position)
 const seasons:ExpressSeason[]=[],milestones:ExpressMilestone[]=[]
 let debuted=c.seasonHistory.some(s=>s.age>=19&&s.matches>0)
 let peakOverall=Math.max(c.peakOverall,expressOverall({stats})),marketValue=c.marketValue,peakMarketValue=c.peakMarketValue
 for(let i=0;i<EXPRESS_BLOCK_YEARS;i++){
  const age=c.age+i
  const role=roleAt(cl,trust),overall=expressOverall({stats})
  const base=idSeed(c.seed+'|express|'+age+'|'+cl.id)
  const random=rng(base^0xd063e30b)
  const risk=clamp(.09+(plan.load??0)+(age>=34?.06:0)+Math.max(0,58-stats.fisico)*.0018,.025,.33)
  const injury=random()<risk?injuries[Math.floor(random()*injuries.length)]:undefined
  const workload=simulateSeason({age,role,quality:overall/100,fitness:stats.fisico,discipline:stats.disciplina,
   clubLeague:cl.league,clubTier:cl.tier,trust,goalsPer90:profile.goals*(plan.goals??1),assistsPer90:profile.assists*(plan.assists??1),
   selectionBoost:lineupBoost(age,cl,role)+(plan.selection??0),minutesAdjustment:plan.minutes,injuryGames:injury?.[1]},rng(base))
  const teamForm=clamp(.035+cl.tier*.035+(overall-55)*.002+Math.min(.085,(workload.goals+workload.assists)*.003),.025,.34)
  const titles:string[]=[]
  if(random()<teamForm) titles.push(age<19?'Liga de Base':cl.league)
  if(age>=19&&random()<teamForm*.34)titles.push('Copa Nacional')
  // Convocação é sorteada sobre a produção registrada, sem inventar partidas ou gols de seleção.
  const callChance=clamp(.20+(overall-76)*.027+Math.min(.14,(workload.minutes-1000)/23000),.20,.83)
  const calledUp=age>=20&&age<=37&&overall>=76&&workload.matches>=16&&workload.minutes>=1000&&fame>=10&&
   rng(base^0x6bd51721)()<callChance
  const sponsorBonus=i===0?plan.sponsor?.bonus:undefined
  const recorded:ExpressSeason={...workload,...clubInfo(cl),season:c.seasonHistory.length+i+1,age,salary:fixedSalary*12,overall,role,
   injured:!!injury,...(injury?{injury:injury[0]}:{}),trophies:titles.length,titles,champion:titles.length>0,
   ...(calledUp?{calledUp:true}:{}),...(sponsorBonus!==undefined?{sponsorBonus}:{})}
  seasons.push(recorded)
  if(i===0&&changed)milestones.push(milestone('transfer',recorded,'Transferência confirmada',c.club+' → '+cl.name))
  if(age>=19&&workload.matches>0&&!debuted){debuted=true;milestones.push(milestone('debut',recorded,'Estreia profissional','Você disputou seus primeiros minutos profissionais pelo '+cl.name+'.'))}
  if(sponsorBonus!==undefined&&plan.sponsor)milestones.push(milestone('sponsorship',recorded,'Patrocínio assinado',plan.sponsor.name+' · '+brl(sponsorBonus)+' em bônus.'))
  if(calledUp)milestones.push(milestone('national',recorded,'Convocação nacional',nationalTeamName(c.nationality)+' convocou você após '+workload.matches+' partidas pelo clube.'))
  if(titles.length)milestones.push(milestone('title',recorded,'Título conquistado',titles.join(' + ')))
  if(injury)milestones.push(milestone('injury',recorded,'Lesão na temporada','Lesão: '+injury[0]+'. Ficou fora de '+workload.gamesMissed+' partidas.'))
  const minutesShare=workload.minutes/Math.max(1,workload.clubMatches*90)
  trust=clamp(trust+(stats.disciplina>=57?4:2)+Math.round(minutesShare*6)+(workload.goals+workload.assists>=10?2:0)-(injury?2:0),0,100)
  fame=clamp(fame+Math.min(9,Math.floor((workload.goals+workload.assists+workload.starts*.3)/5))+titles.length*3+(calledUp?3:0),0,100)
  developmentalSeason(stats,age,minutesShare,!!injury,plan.load??0)
  peakOverall=Math.max(peakOverall,expressOverall({stats}))
  marketValue=value(cl,expressOverall({stats}),age+1,workload.goals,workload.assists)
  peakMarketValue=Math.max(peakMarketValue,marketValue)
 }
 const age=c.age+EXPRESS_BLOCK_YEARS,step=c.step+1,completed=age===EXPRESS_MAX_AGE
 const {money:_,...totals}=careerTotals(seasons)
 const salary=seasons.reduce((sum,row)=>sum+row.salary,0)
 const callUps=(c.nationalCallUps??0)+seasons.filter(row=>row.calledUp).length
 const overallAfter=expressOverall({stats})
 const summary=(changed?'Você assinou com '+cl.name+'. ':'Você seguiu no '+cl.name+'. ')+
  'Dos '+c.age+' aos '+age+', atuou em '+totals.matches+' partidas, fez '+totals.goals+' gols e deu '+totals.assists+' assistências.'+
  (totals.gamesMissed?' Ficou fora de '+totals.gamesMissed+' partidas por lesão.':'')+
  (completed?' A carreira terminou aos '+age+' anos.':'')
 const seasonHistory=[...c.seasonHistory,...seasons]
 return {...c,...clubInfo(cl),age,step,completed,beatsVersion:1,stage:stageAt(step,completed),stats,trust,fame,role:roleAt(cl,trust),
  monthlySalary:fixedSalary,peakOverall,marketValue,peakMarketValue,clubPath:changed?[...c.clubPath,cl.name]:c.clubPath,
  seasonHistory,...careerTotals(seasonHistory),milestones:[...(c.milestones??[]),...milestones],sponsor:plan.sponsor??c.sponsor,
  nationalCallUps:callUps,...(callUps?{nationalTeam:c.nationality}:{}),lastOutcome:{title:completed?'Carreira encerrada aos '+age:'Dos '+c.age+' aos '+age+' anos',
   summary,choice:plan.label,club:cl.name,clubId:cl.id,fromAge:c.age,toAge:age,overallBefore,overallAfter,...totals,salary,milestones,
   ...(plan.sponsor?{sponsorBonus:plan.sponsor.bonus}:{})}}
}

function load(v:unknown):v is CompetitionLoad{
 if(!v||typeof v!=='object')return false
 const x=v as Partial<CompetitionLoad>
 return isInt(x.league,0,70)&&isInt(x.cup,0,20)&&isInt(x.continental,0,30)
}
const sumLoad=(v:CompetitionLoad)=>v.league+v.cup+v.continental
function validSeason(value:unknown,index:number):value is ExpressSeason {
 if(!value||typeof value!=='object')return false
 const x=value as ExpressSeason
 const cl=typeof x.clubId==='string'?clubById(x.clubId):undefined
 return !!cl&&x.club===cl.name&&text(x.league,60)&&x.country===cl.country&&x.season===index+1&&x.age===EXPRESS_START_AGE+index&&
  roles.includes(x.role)&&isInt(x.clubMatches,1,80)&&isInt(x.gamesMissed,0,x.clubMatches)&&
  isInt(x.matches,0,x.clubMatches-x.gamesMissed)&&isInt(x.starts,0,x.matches)&&isInt(x.minutes,x.matches,x.matches*90)&&
  isInt(x.goals,0,x.matches*4)&&isInt(x.assists,0,x.matches*4)&&isInt(x.salary,0,120_000_000)&&isInt(x.overall,50,99)&&
  x.injured===(x.gamesMissed>0)&&(x.injured?injuries.some(([kind])=>kind===x.injury):x.injury===undefined)&&
  (x.sponsorBonus===undefined||isInt(x.sponsorBonus,1,1_000_000))&&
  (x.calledUp===undefined||x.calledUp===true&&x.age>=20&&x.age<=37&&x.overall>=76&&x.matches>=16&&x.minutes>=1000)&&
  isInt(x.trophies,0,2)&&Array.isArray(x.titles)&&x.titles.length===x.trophies&&x.titles.every(t=>text(t,60))&&
  x.champion===(x.trophies>0)&&load(x.calendar)&&load(x.appearances)&&
  sumLoad(x.calendar)===x.clubMatches&&sumLoad(x.appearances)===x.matches&&
  x.appearances.league<=x.calendar.league&&x.appearances.cup<=x.calendar.cup&&x.appearances.continental<=x.calendar.continental
}
function validMilestones(items:unknown,rows:readonly ExpressSeason[],starterId:string):items is ExpressMilestone[]{
 if(!Array.isArray(items)||items.length>rows.length*milestoneKinds.length)return false
 const seen=new Set<string>()
 for(const m of items as ExpressMilestone[]){
  if(!m||!milestoneKinds.includes(m.kind)||!isInt(m.season,1,rows.length)||!text(m.title,120)||!text(m.detail,230))return false
  const row=rows[m.season-1]
  if(seen.has(m.id)||m.id!==m.kind+'-'+row.season||m.age!==row.age||m.club!==row.club)return false
  if(m.kind==='debut'&&!(row.age>=19&&row.matches>0&&!rows.slice(0,m.season-1).some(s=>s.age>=19&&s.matches>0))||
    m.kind==='transfer'&&row.clubId===(rows[m.season-2]?.clubId??starterId)||
    m.kind==='sponsorship'&&row.sponsorBonus===undefined||m.kind==='national'&&!row.calledUp||
    m.kind==='title'&&!row.titles.length||m.kind==='injury'&&!row.injured)return false
  seen.add(m.id)
 }
 return true
}
export function validExpressCareer(value:unknown):value is ExpressCareer{
 if(!value||typeof value!=='object')return false
 const c=value as ExpressCareer
 const cl=typeof c.clubId==='string'?clubById(c.clubId):undefined
 const origin=typeof c.startClubId==='string'?clubById(c.startClubId):undefined
 if(c.version!==1||!cl||!origin||c.club!==cl.name||!text(c.league,60)||c.country!==cl.country||
  !isInt(c.seed,0,0xffffffff)||!text(c.name,32)||!COUNTRIES.includes(c.nationality)||!POSITIONS.some(p=>p.name===c.position)||
  !isInt(c.step,0,MAX_STEPS)||c.startAge!==EXPRESS_START_AGE||c.age!==ageAt(c.step)||typeof c.completed!=='boolean'||
  (c.completed?c.age<EXPRESS_RETIRE_AGE:c.age>=EXPRESS_MAX_AGE)||c.stage!==stageAt(c.step,c.completed)||
  !roles.includes(c.role)||!isInt(c.trust,0,100)||!isInt(c.fame,0,100)||!isInt(c.monthlySalary,0,10_000_000)||
  !c.stats||(['talento','fisico','mental','disciplina'] as const).some(k=>!isInt(c.stats[k],20,99))||
  !isInt(c.peakOverall,expressOverall(c),99)||!isInt(c.marketValue,30_000,1_000_000_000)||!isInt(c.peakMarketValue,c.marketValue,1_000_000_000)||
  !Array.isArray(c.seasonHistory)||c.seasonHistory.length!==c.step*EXPRESS_BLOCK_YEARS||!c.seasonHistory.every(validSeason)||
  (c.step>0&&c.seasonHistory.at(-1)?.league!==c.league)||
  (c.beatsVersion!==undefined&&c.beatsVersion!==1)||(c.milestones!==undefined&&!validMilestones(c.milestones,c.seasonHistory,c.startClubId))||
  !Array.isArray(c.clubPath)||c.clubPath[0]!==origin.name||c.clubPath.at(-1)!==c.club)return false
 const callUps=c.seasonHistory.filter(row=>row.calledUp).length
 if((c.nationalCallUps??0)!==callUps||c.nationalTeam!==(callUps?c.nationality:undefined))return false
 const accepted=c.seasonHistory.filter(row=>row.sponsorBonus!==undefined)
 if(c.sponsor?(accepted.length!==1||!expressSponsors.some(([name])=>name===c.sponsor!.name)||
  c.sponsor.signedSeason!==accepted[0].season||c.sponsor.bonus!==accepted[0].sponsorBonus):accepted.length>0)return false
 const checkPath=[origin.name]
 for(const season of c.seasonHistory)if(season.club!==checkPath.at(-1))checkPath.push(season.club)
 if(checkPath.length!==c.clubPath.length||checkPath.some((club,i)=>c.clubPath[i]!==club)||
    Object.entries(careerTotals(c.seasonHistory)).some(([k,total])=>c[k as keyof ExpressCareer]!==total)) return false
 const last=c.lastOutcome
 if(!c.step)return last===undefined
 if(!last||!text(last.title,120)||!text(last.summary,650)||!text(last.choice,120)||last.club!==c.club||last.clubId!==c.clubId||
    last.toAge!==c.age||!isInt(last.overallBefore,50,99)||last.overallAfter!==expressOverall(c))return false
 const retirement=c.completed&&c.age===EXPRESS_RETIRE_AGE
 const rows=retirement?[]:c.seasonHistory.slice(-EXPRESS_BLOCK_YEARS)
 const {money,...actual}=careerTotals(rows)
 const sponsorBonus=rows.reduce((sum,row)=>sum+(row.sponsorBonus??0),0)
 const observedMilestones=retirement?[]:c.milestones?.filter(m=>m.season>c.seasonHistory.length-EXPRESS_BLOCK_YEARS)??[]
 return last.fromAge===c.age-(retirement?0:EXPRESS_BLOCK_YEARS)&&last.salary===money-sponsorBonus&&
  (last.sponsorBonus??0)===sponsorBonus&&
  (last.milestones===undefined?observedMilestones.length===0:Array.isArray(last.milestones)&&last.milestones.length===observedMilestones.length&&
    last.milestones.every((event,i)=>event?.id===observedMilestones[i].id&&event.title===observedMilestones[i].title&&event.detail===observedMilestones[i].detail&&event.club===observedMilestones[i].club&&event.age===observedMilestones[i].age&&event.season===observedMilestones[i].season&&event.kind===observedMilestones[i].kind))&&
  Object.entries(actual).every(([k,total])=>last[k as keyof ExpressOutcome]===total)
}


export function readExpressCareer():ExpressCareer|null{
 try{
  const raw=window.localStorage.getItem(EXPRESS_SAVE_KEY)
  const value:unknown=raw?JSON.parse(raw):null
  return validExpressCareer(value)?value:null
 }catch{return null}
}
