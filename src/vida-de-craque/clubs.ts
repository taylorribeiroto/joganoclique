// Nomes geográficos e de clubes usados como referências factuais.
// O jogo é independente, fictício e NÃO utiliza escudos ou uniformes oficiais.
export type Club = { id: string; name: string; country: string; league: string; tier: number; salary: number }
export const CLUBS: Club[] = [
  { id:'santos',name:'Santos',country:'Brasil',league:'Brasileirão',tier:1,salary:2500 },
  { id:'bahia',name:'Bahia',country:'Brasil',league:'Brasileirão',tier:1,salary:2800 },
  { id:'fortaleza',name:'Fortaleza',country:'Brasil',league:'Brasileirão',tier:1,salary:2700 },
  { id:'vasco',name:'Vasco da Gama',country:'Brasil',league:'Brasileirão',tier:2,salary:4300 },
  { id:'gremio',name:'Grêmio',country:'Brasil',league:'Brasileirão',tier:2,salary:4400 },
  { id:'internacional',name:'Internacional',country:'Brasil',league:'Brasileirão',tier:2,salary:4600 },
  { id:'cruzeiro',name:'Cruzeiro',country:'Brasil',league:'Brasileirão',tier:2,salary:5200 },
  { id:'botafogo',name:'Botafogo',country:'Brasil',league:'Brasileirão',tier:3,salary:6300 },
  { id:'fluminense',name:'Fluminense',country:'Brasil',league:'Brasileirão',tier:3,salary:6400 },
  { id:'atletico-mg',name:'Atlético Mineiro',country:'Brasil',league:'Brasileirão',tier:3,salary:6500 },
  { id:'sao-paulo',name:'São Paulo',country:'Brasil',league:'Brasileirão',tier:3,salary:6900 },
  { id:'corinthians',name:'Corinthians',country:'Brasil',league:'Brasileirão',tier:3,salary:7400 },
  { id:'palmeiras',name:'Palmeiras',country:'Brasil',league:'Brasileirão',tier:4,salary:9500 },
  { id:'flamengo',name:'Flamengo',country:'Brasil',league:'Brasileirão',tier:4,salary:10000 },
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
  { id:'brasil-b',name:'Ceará',country:'Brasil',league:'Série B',tier:2,salary:2300 },
  { id:'brasil-b2',name:'Sport Recife',country:'Brasil',league:'Série B',tier:2,salary:2500 },
  { id:'brasil-b3',name:'Coritiba',country:'Brasil',league:'Série B',tier:2,salary:2400 },
  { id:'brasil-b4',name:'Athletico Paranaense',country:'Brasil',league:'Série B',tier:3,salary:3400 },
  { id:'brasil-b5',name:'Goiás',country:'Brasil',league:'Série B',tier:2,salary:2200 },
  { id:'botafogo-sp',name:'Botafogo-SP',country:'Brasil',league:'Série B',tier:1,salary:1600 },
  { id:'amazonas',name:'Amazonas',country:'Brasil',league:'Série B',tier:1,salary:1700 },
  { id:'chapecoense',name:'Chapecoense',country:'Brasil',league:'Série B',tier:1,salary:1800 },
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
// Simulação independente: as divisões são categorias internas do jogo, não inscrições oficiais.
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
  // As divisões são internas ao simulador e não representam filiações oficiais atuais.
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
  const difficulty=club.tier<=2?'Fácil':club.tier===3?'Intermediário':'Difícil'
  const description=club.tier===1?'Estrutura modesta e caminho mais curto até o time titular':
    club.tier===2?'Mais chances de jogar cedo':club.tier===3?'Boa estrutura e disputa por minutos':'Vitrine grande e concorrência forte'
  return {difficulty,description,initialTrust:Math.max(18,48-club.tier*5)}
}
export const STARTER_CLUB_IDS=CLUBS.map(club=>club.id)
export const clubById=(id:string)=>CLUBS.find(c=>c.id===id)
