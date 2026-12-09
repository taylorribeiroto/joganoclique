// Nomes geográficos e de clubes usados como referências factuais.
// Os escudos identificam os clubes. Uniformes e carreira são fictícios.
export type Club = { id: string; name: string; country: string; league: string; tier: number; salary: number }
export const BRAZIL_SEASON = 2027
const brazil = (id:string,name:string,league:'Brasileirão'|'Série B',tier:number,salary:number):Club=>
  ({id,name,country:'Brasil',league,tier,salary})

// Clubes de 2027 definidos pelos acessos e rebaixamentos de 2026. Dificuldade, salários e nível são do simulador.
// CBF: classificação final e playoffs de 2026, acessos da Série C e quedas da Série A.
// Os IDs brasileiros antigos (inclusive brasil-b3 e brasil-b4) permanecem para preservar saves.
const BRAZIL_CLUBS:Club[] = [
  brazil('flamengo','Flamengo','Brasileirão',4,10000),
  brazil('palmeiras','Palmeiras','Brasileirão',4,9500),
  brazil('cruzeiro','Cruzeiro','Brasileirão',4,8100),
  brazil('fluminense','Fluminense','Brasileirão',4,7500),
  brazil('bahia','Bahia','Brasileirão',3,5800),
  brazil('brasil-b4','Athletico Paranaense','Brasileirão',3,6000),
  brazil('santos','Santos','Brasileirão',4,6800),
  brazil('bragantino','Red Bull Bragantino','Brasileirão',3,5300),
  brazil('vasco','Vasco da Gama','Brasileirão',4,6900),
  brazil('atletico-mg','Atlético Mineiro','Brasileirão',4,7700),
  brazil('sao-paulo','São Paulo','Brasileirão',4,7900),
  brazil('corinthians','Corinthians','Brasileirão',4,8000),
  brazil('brasil-b3','Coritiba','Brasileirão',2,4000),
  brazil('vitoria','Vitória','Brasileirão',2,3800),
  brazil('mirassol','Mirassol','Brasileirão',2,3900),
  brazil('gremio','Grêmio','Brasileirão',4,7400),
  brazil('novorizontino','Novorizontino','Brasileirão',2,3500),
  brazil('juventude','Juventude','Brasileirão',2,3700),
  brazil('fortaleza','Fortaleza','Brasileirão',3,5200),
  brazil('vila-nova','Vila Nova','Brasileirão',2,3500),

  brazil('criciuma','Criciúma','Série B',2,2450),
  brazil('atletico-go','Atlético-GO','Série B',2,2500),
  brazil('crb','CRB','Série B',2,2200),
  brazil('operario-pr','Operário-PR','Série B',1,1900),
  brazil('brasil-b2','Sport Recife','Série B',2,2600),
  brazil('nautico','Náutico','Série B',1,1950),
  brazil('athletic-mg','Athletic','Série B',1,1700),
  brazil('brasil-b5','Goiás','Série B',2,2400),
  brazil('cuiaba','Cuiabá','Série B',2,2350),
  brazil('sao-bernardo','São Bernardo','Série B',1,1800),
  brazil('brasil-b','Ceará','Série B',2,2500),
  brazil('botafogo-sp','Botafogo-SP','Série B',1,1600),
  brazil('botafogo','Botafogo','Série B',2,3100),
  brazil('internacional','Internacional','Série B',2,3150),
  brazil('remo','Remo','Série B',1,2050),
  brazil('chapecoense','Chapecoense','Série B',1,1800),
  brazil('maringa','Maringá','Série B',1,1850),
  brazil('ferroviaria','Ferroviária','Série B',1,1800),
  brazil('santa-cruz','Santa Cruz','Série B',1,1950),
  brazil('inter-limeira','Inter de Limeira','Série B',1,1700),
]
const LEGACY_CLUBS:Club[] = [brazil('amazonas','Amazonas','Série B',1,1700)]

export const CLUBS: Club[] = [
  ...BRAZIL_CLUBS,
  { id:'river',name:'River Plate',country:'Argentina',league:'Liga Argentina',tier:3,salary:7700 },
  { id:'boca',name:'Boca Juniors',country:'Argentina',league:'Liga Argentina',tier:3,salary:7600 },
  { id:'benfica',name:'Benfica',country:'Portugal',league:'Liga Portugal',tier:4,salary:11000 },
  { id:'porto',name:'Porto',country:'Portugal',league:'Liga Portugal',tier:4,salary:11500 },
  { id:'sporting',name:'Sporting CP',country:'Portugal',league:'Liga Portugal',tier:4,salary:11600 },
  { id:'ajax',name:'Ajax',country:'Países Baixos',league:'Eredivisie',tier:4,salary:13000 },
  { id:'psv',name:'PSV Eindhoven',country:'Países Baixos',league:'Eredivisie',tier:4,salary:13500 },
  { id:'marseille',name:'Olympique de Marseille',country:'França',league:'Ligue 1',tier:4,salary:14500 },
  { id:'roma',name:'Roma',country:'Itália',league:'Serie A',tier:4,salary:15500 },
  { id:'napoli',name:'Napoli',country:'Itália',league:'Serie A',tier:5,salary:19500 },
  { id:'milan',name:'Milan',country:'Itália',league:'Serie A',tier:5,salary:22000 },
  { id:'inter',name:'Inter de Milão',country:'Itália',league:'Serie A',tier:5,salary:24000 },
  { id:'atletico',name:'Atlético de Madrid',country:'Espanha',league:'La Liga',tier:5,salary:25500 },
  { id:'arsenal',name:'Arsenal',country:'Inglaterra',league:'Premier League',tier:5,salary:27000 },
  { id:'liverpool',name:'Liverpool',country:'Inglaterra',league:'Premier League',tier:5,salary:28000 },
  { id:'man-city',name:'Manchester City',country:'Inglaterra',league:'Premier League',tier:6,salary:39000 },
  { id:'psg',name:'Paris Saint-Germain',country:'França',league:'Ligue 1',tier:6,salary:39000 },
  { id:'bayern',name:'Bayern de Munique',country:'Alemanha',league:'Bundesliga',tier:6,salary:41000 },
  { id:'barcelona',name:'Barcelona',country:'Espanha',league:'La Liga',tier:6,salary:44000 },
  { id:'real-madrid',name:'Real Madrid',country:'Espanha',league:'La Liga',tier:6,salary:45000 },
  { id:'arg-racing',name:'Racing Club',country:'Argentina',league:'Liga Argentina',tier:3,salary:6800 },
  { id:'arg-independiente',name:'Independiente',country:'Argentina',league:'Liga Argentina',tier:3,salary:6200 },
  { id:'arg-san-lorenzo',name:'San Lorenzo',country:'Argentina',league:'Liga Argentina',tier:2,salary:5400 },
  { id:'por-braga',name:'Braga',country:'Portugal',league:'Liga Portugal',tier:3,salary:8300 },
  { id:'por-vitoria',name:'Vitória de Guimarães',country:'Portugal',league:'Liga Portugal',tier:2,salary:5900 },
  { id:'ned-feyenoord',name:'Feyenoord',country:'Países Baixos',league:'Eredivisie',tier:4,salary:12000 },
  { id:'ned-utrecht',name:'Utrecht',country:'Países Baixos',league:'Eredivisie',tier:2,salary:6300 },
  { id:'ned-az',name:'AZ Alkmaar',country:'Países Baixos',league:'Eredivisie',tier:3,salary:8600 },
  { id:'fra-lyon',name:'Lyon',country:'França',league:'Ligue 1',tier:3,salary:11000 },
  { id:'fra-lille',name:'Lille',country:'França',league:'Ligue 1',tier:3,salary:11500 },
  { id:'fra-monaco',name:'Monaco',country:'França',league:'Ligue 1',tier:4,salary:15500 },
  { id:'ita-juve',name:'Juventus',country:'Itália',league:'Serie A',tier:5,salary:23000 },
  { id:'esp-sevilla',name:'Sevilla',country:'Espanha',league:'La Liga',tier:3,salary:13000 },
  { id:'esp-betis',name:'Real Betis',country:'Espanha',league:'La Liga',tier:3,salary:14000 },
  { id:'eng-chelsea',name:'Chelsea',country:'Inglaterra',league:'Premier League',tier:5,salary:26000 },
  { id:'eng-united',name:'Manchester United',country:'Inglaterra',league:'Premier League',tier:5,salary:26000 },
  { id:'ger-dortmund',name:'Borussia Dortmund',country:'Alemanha',league:'Bundesliga',tier:5,salary:24000 },
  { id:'ger-leipzig',name:'RB Leipzig',country:'Alemanha',league:'Bundesliga',tier:4,salary:17000 },
  { id:'ger-leverkusen',name:'Bayer Leverkusen',country:'Alemanha',league:'Bundesliga',tier:5,salary:23000 },
  { id:'ger-frankfurt',name:'Eintracht Frankfurt',country:'Alemanha',league:'Bundesliga',tier:3,salary:12000 },
]
// Divisões brasileiras refletem a composição definida no fim de 2026; a carreira é fictícia.
export const COUNTRIES=[...new Set(CLUBS.map(club=>club.country))].sort((a,b)=>a.localeCompare(b,'pt-BR'))
export const MIXED_BRAZIL_LEAGUE='Séries A + B (sorteio)'
export const leaguesForCountry=(country:string)=>[...(country==='Brasil'?[MIXED_BRAZIL_LEAGUE]:[]),...[...new Set(CLUBS.filter(club=>club.country===country).map(club=>club.league))].sort((a,b)=>a.localeCompare(b,'pt-BR'))]
export const clubsForLeague=(country:string,league:string)=>CLUBS.filter(c=>c.country===country&&(league===MIXED_BRAZIL_LEAGUE&&(country==='Brasil')?(c.league==='Série B'||c.league==='Brasileirão'):c.league===league))
export const STARTER_OPTION_COUNT=4

// Sorteio local reproduzível dentro de cada rodada, sem repetir clubes.
export const starterClubs=(country:string,league:string,page=0,seed=0)=>{
  const pool=clubsForLeague(country,league)
  if(pool.length===0)return []
  const round=Math.max(0,Math.floor(page))
  let state=(seed>>>0)||0x9e3779b9
  for(const char of country+'|'+league)state=(Math.imul(state^char.charCodeAt(0),16777619))>>>0
  const shuffled=[...pool]
  for(let i=shuffled.length-1;i>0;i--){
    state=(Math.imul(state^state>>>16,2246822507)+3266489909)>>>0
    const j=state%(i+1)
    ;[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]
  }
  // No sorteio misto do Brasil entram obrigatoriamente times de Série B e Série A.
  // O sorteio oferece um clube de cada nível, mantendo dois por divisão.
  if(country==='Brasil'&&league===MIXED_BRAZIL_LEAGUE){
    const pick=(division:string,low:number,high:number)=>{
      const group=shuffled.filter(c=>c.league===division&&c.tier>=low&&c.tier<=high)
      return group[round%group.length]
    }
    const picks=[
      pick('Série B',1,1),pick('Série B',2,3),
      pick('Brasileirão',1,2),pick('Brasileirão',3,6),
    ]
    let mix=(state^Math.imul(round+1,0x9e3779b1))>>>0
    for(let i=picks.length-1;i>0;i--){mix=(Math.imul(mix^mix>>>16,2246822507)+3266489909)>>>0
      const j=mix%(i+1);[picks[i],picks[j]]=[picks[j],picks[i]]}
    return picks
  }
  const count=Math.min(STARTER_OPTION_COUNT,shuffled.length)
  const start=(round*count)%shuffled.length
  return Array.from({length:count},(_,i)=>shuffled[(start+i)%shuffled.length])
}
export const clubDifficulty=(club:Club)=>{
  if(club.country==='Brasil'){
    if(club.league==='Série B')return {difficulty:'Fácil',
      description:club.tier===1?'Caminho mais curto até o time titular':'Boa chance de ganhar minutos na base',
      initialTrust:club.tier===1?49:44}
    if(club.league==='Brasileirão'){
      if(club.tier>=4)return {difficulty:'Difícil',description:'Elenco forte e disputa acirrada por minutos',initialTrust:20}
      return {difficulty:'Intermediário',description:'A comissão cobra regularidade para dar minutos',initialTrust:club.tier===3?30:35}
    }
  }
  const difficulty=club.tier<=2?'Fácil':club.tier===3?'Intermediário':'Difícil'
  const description=club.tier===1?'Estrutura modesta e caminho mais curto até o time titular':
    club.tier===2?'Mais chances de jogar cedo':club.tier===3?'Boa estrutura e disputa por minutos':'Vitrine grande e concorrência forte'
  return {difficulty,description,initialTrust:Math.max(18,48-club.tier*5)}
}
export const STARTER_CLUB_IDS=CLUBS.map(club=>club.id)
const HISTORICAL_CLUBS=[...CLUBS,...LEGACY_CLUBS]
const clubsById=new Map(HISTORICAL_CLUBS.map(club=>[club.id,club]))
const clubsByName=new Map(HISTORICAL_CLUBS.map(club=>[club.name,club]))
export const clubById=(id:string)=>clubsById.get(id)
export const clubByName=(name:string)=>clubsByName.get(name)

// Minutos na base: a mesma confiança garante menos espaço em elencos mais concorridos.
export function roleThresholds(club?:Club):{dispute:number;starter:number}{
  if(club?.country==='Brasil'){
    if(club.league==='Série B')return club.tier===1?{dispute:35,starter:65}:{dispute:37,starter:67}
    if(club.league==='Brasileirão'){
      if(club.tier>=4)return {dispute:52,starter:80}
      if(club.tier===3)return {dispute:47,starter:75}
      return {dispute:43,starter:72}
    }
  }
  return {dispute:40,starter:67}
}
