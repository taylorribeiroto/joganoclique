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

export const ASIAN_CLUB_COUNTRIES: readonly string[] = ['Arábia Saudita','Catar','Emirados Árabes Unidos','Japão','Coreia do Sul']
export const NORTH_AMERICAN_CLUB_COUNTRIES: readonly string[] = ['Estados Unidos','Canadá']

type InternationalClubRow = readonly [id:string,name:string,tier:number,salary:number]
const international=(country:string,league:string,prefix:string,rows:readonly InternationalClubRow[]):Club[] =>
  rows.map(([id,name,tier,salary])=>({id:prefix+id,name,country,league,tier,salary}))

// Clubes verificados pelos organizadores (temporada 2026/27, ou 2026 para MLS e K League).
// Níveis e salários em BRL são parâmetros fictícios do jogo, não dados reais dos clubes.
const INTERNATIONAL_CLUBS: Club[] = [
  // Calendário oficial da Roshn Saudi League 2026/27: https://www.spl.com.sa/en/news/rsl-schedule-2026-27
  ...international('Arábia Saudita','Saudi Pro League','ksa-',[
    ['al-hilal','Al Hilal',5,52000],['al-nassr','Al Nassr',5,51000],
    ['al-ittihad','Al Ittihad',5,48000],['al-ahli','Al Ahli',5,47000],
    ['al-qadsiah','Al Qadsiah',4,41000],['neom','NEOM SC',4,38500],
    ['al-shabab','Al Shabab',4,32000],['al-ettifaq','Al Ettifaq',3,26300],
    ['al-taawoun','Al Taawoun',3,23200],['al-fateh','Al Fateh',3,18200],
    ['al-fayha','Al Fayha',3,16400],['al-khaleej','Al Khaleej',3,15500],
    ['al-riyadh','Al Riyadh',2,13300],['al-kholood','Al Kholood',2,11900],
    ['al-hazem','Al Hazem',2,11200],['abha','Abha',2,10800],
    ['al-diriyah','Al Diriyah',2,11500],['al-faisaly','Al Faisaly',2,10300],
  ]),
  // 12 clubes e 22 rodadas: https://qsl.qa/en/20262027
  ...international('Catar','Qatar Stars League','qat-',[
    ['al-sadd','Al Sadd',4,34000],['al-duhail','Al Duhail',4,32800],
    ['al-rayyan','Al Rayyan',4,29600],['al-gharafa','Al Gharafa',4,27800],
    ['al-arabi','Al Arabi',3,21800],['al-wakrah','Al Wakrah',3,18200],
    ['al-ahli','Al Ahli (Catar)',3,16200],['al-shamal','Al Shamal',3,15100],
    ['qatar-sc','Qatar SC',3,13900],['al-sailiya','Al Sailiya',2,10100],
    ['al-shahania','Al Shahania',2,9600],['lusail','Lusail FC',2,9000],
  ]),
  // 14 clubes em 2026/27: https://uaeproleague.ae/en/standings
  ...international('Emirados Árabes Unidos','UAE Pro League','uae-',[
    ['al-ain','Al Ain',4,31000],['shabab-al-ahli','Shabab Al Ahli',4,29400],
    ['al-wasl','Al Wasl',4,27000],['al-jazira','Al Jazira',4,25200],
    ['al-wahda','Al Wahda',3,22600],['sharjah','Sharjah FC',3,21700],
    ['al-nasr','Al Nasr (EAU)',3,17900],['kalba','Kalba',2,11800],
    ['ajman','Ajman',2,11100],['khorfakkan','Khorfakkan',2,10500],
    ['bani-yas','Bani Yas',2,10200],['al-dhafra','Al Dhafra',2,8800],
    ['hatta','Hatta',2,8400],['united','United FC (EAU)',2,8100],
  ]),
  // Tabela oficial da J1 League 2026/27: https://www.jleague.co/en/news/captain-tsubasa-x-jleague-collaboration-announced/
  ...international('Japão','J1 League','jpn-',[
    ['kashima','Kashima Antlers',4,22500],['vissel-kobe','Vissel Kobe',4,21900],
    ['hiroshima','Sanfrecce Hiroshima',4,21100],['urawa','Urawa Reds',4,20100],
    ['kawasaki','Kawasaki Frontale',4,19700],['machida','FC Machida Zelvia',3,16900],
    ['yokohama-fm','Yokohama F. Marinos',3,16800],['kashiwa','Kashiwa Reysol',3,16000],
    ['gamba-osaka','Gamba Osaka',3,15200],['cerezo-osaka','Cerezo Osaka',3,14700],
    ['fc-tokyo','FC Tokyo',3,14400],['nagoya','Nagoya Grampus',3,13600],
    ['kyoto','Kyoto Sanga',2,11000],['avispa-fukuoka','Avispa Fukuoka',2,10400],
    ['shimizu','Shimizu S-Pulse',2,10100],['tokyo-verdy','Tokyo Verdy',2,9900],
    ['fagiano-okayama','Fagiano Okayama',2,9500],['v-varen','V-Varen Nagasaki',2,9300],
    ['mito','Mito HollyHock',2,8700],['jef-chiba','JEF United Chiba',2,8500],
  ]),
  // K League 1 2026: https://www.kleague.com/club/club.do?category=club&clubTab=video&teamId=K22
  ...international('Coreia do Sul','K League 1','kor-',[
    ['seoul','FC Seoul',4,18900],['ulsan','Ulsan HD',4,18600],
    ['jeonbuk','Jeonbuk Hyundai Motors',4,18200],['pohang','Pohang Steelers',3,15700],
    ['daejeon','Daejeon Hana Citizen',3,14400],['gangwon','Gangwon FC',3,13500],
    ['incheon','Incheon United',3,12800],['jeju','Jeju SK',3,12300],
    ['anyang','FC Anyang',2,10800],['gimcheon','Gimcheon Sangmu',2,10400],
    ['bucheon','Bucheon FC 1995',2,8500],['gwangju','Gwangju FC',2,8300],
  ]),
  // Clubes e temporada regular de 34 jogos em 2026: https://www.mlssoccer.com/about/competition-guidelines
  ...international('Estados Unidos','MLS','mls-',[
    ['inter-miami','Inter Miami',4,26000],['los-angeles','Los Angeles FC',4,23100],
    ['la-galaxy','LA Galaxy',4,21900],['seattle','Seattle Sounders',4,20500],
    ['columbus','Columbus Crew',3,17000],['cincinnati','FC Cincinnati',3,16500],
    ['san-diego','San Diego FC',3,16000],['philadelphia','Philadelphia Union',3,15800],
    ['nycfc','New York City FC',3,15100],['atlanta','Atlanta United',3,14900],
    ['nashville','Nashville SC',3,14400],['ny-red-bulls','Red Bull New York',3,13700],
    ['portland','Portland Timbers',3,12900],['orlando','Orlando City',3,12400],
    ['charlotte','Charlotte FC',3,12100],['minnesota','Minnesota United',3,11900],
    ['houston','Houston Dynamo',3,11700],['austin','Austin FC',3,11500],
    ['real-salt-lake','Real Salt Lake',2,10800],['st-louis','St. Louis City',2,10500],
    ['dallas','FC Dallas',2,10400],['chicago','Chicago Fire',2,10200],
    ['san-jose','San Jose Earthquakes',2,9900],['colorado','Colorado Rapids',2,9700],
    ['kansas-city','Sporting Kansas City',2,9500],['new-england','New England Revolution',2,9200],
    ['dc-united','D.C. United',2,9000],
  ]),
  ...international('Canadá','MLS','mls-',[
    ['vancouver','Vancouver Whitecaps',4,19500],['toronto','Toronto FC',3,13200],['montreal','CF Montréal',2,9700],
  ]),
]

export const BASE_VARIETY_CLUBS: Club[] = [
  // Complementos da base 2026/27, verificados nos calendários oficiais. Níveis e salários são fictícios.
  // https://www.premierleague.com/en/news/4365156
  ...international('Inglaterra','Premier League','eng-',[
    ['brentford','Brentford',2,7800],['fulham','Fulham',2,7900],['bournemouth','Bournemouth',2,7600],
    ['coventry','Coventry City',2,6900],['hull','Hull City',2,6800],['ipswich','Ipswich Town',2,6700],
    ['brighton','Brighton & Hove Albion',3,11600],['crystal-palace','Crystal Palace',3,10300],
  ]),
  // https://www.laliga.com/calendar-2026-2027/laliga-easports
  ...international('Espanha','La Liga','esp-',[
    ['getafe','Getafe',2,6900],['osasuna','Osasuna',2,7200],['rayo','Rayo Vallecano',2,7100],
  ]),
  // https://www.legaseriea.it/serie-a/classifica
  ...international('Itália','Serie A','ita-',[
    ['udinese','Udinese',2,7200],['lecce','Lecce',2,6200],['bologna','Bologna',3,10500],
  ]),
  // https://www.bundesliga.com/pt/bundesliga/clubes
  ...international('Alemanha','Bundesliga','ger-',[
    ['augsburg','Augsburg',2,7400],['mainz','Mainz 05',2,7300],['union-berlin','Union Berlin',2,7100],
    ['freiburg','Freiburg',3,10400],
  ]),
  // https://ligue1.com/en/articles/l1_article_5284-ligue-1-mc-donald-s-le-calendrier-de-la-saison-26-27
  ...international('França','Ligue 1','fra-',[
    ['lehavre','Le Havre',2,6200],['paris-fc','Paris FC',2,7000],['toulouse','Toulouse',2,7400],
  ]),
  // https://www.ligaportugal.pt/competicao/915/liga-portugal-betclic/20262027/classificacao
  ...international('Portugal','Liga Portugal','por-',[
    ['gilvicente','Gil Vicente',2,4600],['famalicao','Famalicão',2,4900],['rioave','Rio Ave',2,4400],
  ]),
  // https://eredivisie.nl/competitie/stand/
  ...international('Países Baixos','Eredivisie','ned-',[
    ['go-ahead','Go Ahead Eagles',2,4700],['heerenveen','Heerenveen',2,5200],['sparta','Sparta Rotterdam',2,4700],
  ]),
  // https://www.ligaprofesional.ar/notas/primera/2025/12/11/fixtures-de-la-temporada-2026/
  ...international('Argentina','Liga Argentina','arg-',[
    ['defensa','Defensa y Justicia',1,3400],['platense','Platense',1,3200],['argentinos','Argentinos Juniors',2,4400],
  ]),
]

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
  ...INTERNATIONAL_CLUBS,
  ...BASE_VARIETY_CLUBS,
]
// Divisões brasileiras refletem a composição definida no fim de 2026; a carreira é fictícia.
export const COUNTRIES=[...new Set(CLUBS.map(club=>club.country))].sort((a,b)=>a.localeCompare(b,'pt-BR'))
export const MIXED_BRAZIL_LEAGUE='Séries A + B (sorteio)'
export const leaguesForCountry=(country:string)=>[...(country==='Brasil'?[MIXED_BRAZIL_LEAGUE]:[]),...[...new Set(CLUBS.filter(club=>club.country===country).map(club=>club.league))].sort((a,b)=>a.localeCompare(b,'pt-BR'))]
// O Brasil mantém o sorteio misto; nos outros países, usamos a primeira liga do catálogo.
export const starterLeagueForCountry=(country:string):string|undefined=>leaguesForCountry(country)[0]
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
  const take=(group:Club[],amount:number)=>Array.from({length:amount},(_,i)=>group[(round*amount+i)%group.length])
  // Reserva espaço para elencos menos concorridos, sempre dentro da liga escolhida.
  // Onde todo mundo é da mesma faixa (por exemplo, Série B), vale o menor nível relativo.
  const easiest=shuffled.filter(c=>clubDifficulty(c).difficulty==='Fácil')
  const floor=Math.min(...shuffled.map(c=>c.tier))
  const lower=easiest.length&&easiest.length<shuffled.length?easiest:shuffled.filter(c=>c.tier===floor)
  const upper=shuffled.filter(c=>!lower.includes(c))
  if(!upper.length||shuffled.length<=count)return take(shuffled,count)
  const lowSlots=Math.min(lower.length,Math.max(Math.ceil(count/2),count-upper.length))
  const picks=[...take(lower,lowSlots),...take(upper,count-lowSlots)]
  let mix=(state^Math.imul(round+1,0x9e3779b1))>>>0
  for(let i=picks.length-1;i>0;i--){mix=(Math.imul(mix^mix>>>16,2246822507)+3266489909)>>>0
    const j=mix%(i+1);[picks[i],picks[j]]=[picks[j],picks[i]]}
  return picks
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
  if(club){
    if(club.tier<=2)return {dispute:35,starter:63}
    if(club.tier>=4)return {dispute:club.tier>=5?50:46,starter:club.tier>=5?78:74}
  }
  return {dispute:40,starter:67}
}
