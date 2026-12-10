import { CLUBS, clubById } from './clubs.ts'

export type MatchChoice='atacar'|'equilibrar'|'segurar'
export type SetPieceChoice='bater-falta'|'ceder-falta'|'ensaiar-falta'
export type MatchAction=MatchChoice|SetPieceChoice
export type MatchLine={ minute:number; text:string; kind:'goal'|'save'|'chance'|'event';
 scorer?:'athlete'|'teammate'|'opponent'; assisted?:true; setPiece?:SetPieceChoice }
export const setPieceOptions:{id:SetPieceChoice;label:string;detail:string}[]=[
 {id:'bater-falta',label:'Assumir a cobrança',detail:'Você bate direto. Se marcar, ganha força para virar opção nas próximas faltas; se perder a chance, custa confiança.'},
 {id:'ceder-falta',label:'Deixar com o cobrador do time',detail:'O especialista fica com a batida direta. Respeitar a ordem melhora a confiança da comissão.'},
 {id:'ensaiar-falta',label:'Propor a jogada ensaiada',detail:'Você serve um companheiro. Se ele marcar, a assistência é sua; se a defesa ler o passe, pode contra-atacar.'},
]
export const isSetPieceChoice=(v:unknown):v is SetPieceChoice=>setPieceOptions.some(o=>o.id===v)
export type TableRow={ club:string; played:number; win:number; draw:number; loss:number; goals:number; conceded:number; points:number }
export type Fixture={
  season:number; round:number; home:string; away:string; club:string; opponent:string; opponentTier:number;
  scoreUs:number; scoreThem:number; moment:number; finished:boolean;
  line:MatchLine[]; standings:TableRow[]; seed:number; readiness?:number
}
export type Result={season:number;opponent:string;scoreUs:number;scoreThem:number;points:number; playerGoals:number;playerAssists:number;line:MatchLine[];standings:TableRow[]}

function rng(s:number){let x=(s>>>0)||1;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
const choose=<T,>(xs:T[],r:()=>number)=>xs[Math.min(xs.length-1,Math.floor(r()*xs.length))]
const tableSort=(rows:TableRow[])=>rows.sort((a,b)=>b.points-a.points||(b.goals-b.conceded)-(a.goals-a.conceded)||b.goals-a.goals||a.club.localeCompare(b.club,'pt-BR'))
export const matchMoments=[
  {minute:22,title:'Primeira grande chance',story:'A bola sobra perto da área. Como você reage?'},
  {minute:57,title:'O jogo esquenta',story:'O adversário sobe a marcação e a torcida cobra uma resposta.'},
  {minute:81,title:'Minutos decisivos',story:'O placar ainda pode mudar. Qual será seu plano?'},
]
export const matchChoices:{id:MatchChoice;label:string;detail:string}[]=[
  {id:'atacar',label:'Partir para cima',detail:'Mais chances de gol, mas deixa espaços atrás.'},
  {id:'equilibrar',label:'Construir com calma',detail:'Valoriza a posse e equilibra ataque e defesa.'},
  {id:'segurar',label:'Fechar os espaços',detail:'Diminui o risco e protege o resultado.'},
]
const row=(club:string):TableRow=>({club,played:0,win:0,draw:0,loss:0,goals:0,conceded:0,points:0})
function award(a:TableRow,b:TableRow,ga:number,gb:number){
  a.played++;b.played++;a.goals+=ga;a.conceded+=gb;b.goals+=gb;b.conceded+=ga
  if(ga>gb){a.win++;b.loss++;a.points+=3}
  else if(ga<gb){b.win++;a.loss++;b.points+=3}
  else {a.draw++;b.draw++;a.points++;b.points++}
}
export function createFixture(seed:number,season:number,club:string,tier:number,clubId?:string,preferredOpponentId?:string):Fixture {
  const r=rng(seed ^ Math.imul(season,1103515245) ^ 0x16f00d)
  const league=clubById(clubId||'')?.league||'Brasileirão'
  let candidates=CLUBS.filter(x=>x.league===league && x.name!==club)
  if(candidates.length<5)candidates=CLUBS.filter(x=>x.country===(clubById(clubId||'')?.country||'Brasil')&&x.name!==club)
  if(candidates.length<5)candidates=CLUBS.filter(x=>x.name!==club)
  const unique=[...candidates].sort((a,b)=>Math.abs(a.tier-tier)-Math.abs(b.tier-tier)||a.name.localeCompare(b.name))
  const preferred=preferredOpponentId?candidates.find(x=>x.id===preferredOpponentId):undefined
  const selection=preferred?[preferred,...unique.filter(x=>x.id!==preferred.id).slice(0,7)]:unique.slice(0,8)
  const opponent=preferred??choose(selection,r)
  const names=[club,...selection.filter(x=>x.name!==opponent.name).slice(0,5).map(x=>x.name),opponent.name]
  const rows=names.map(row)
  // Classificação da liga é gerada localmente. Cada clube fez quatro jogos simulados
  // antes do confronto principal; a partida do jogador é decisiva na rodada.
  for(let round=0;round<4;round++){
    for(let j=0;j<3;j++){
      const a=rows[(round+j)%rows.length]
      const b=rows[(round+j+3)%rows.length]
      if(a===b)continue
      award(a,b,Math.floor(r()*4),Math.floor(r()*4))
    }
  }
  return {season,round:5,home:club,away:opponent.name,club,opponent:opponent.name,
    opponentTier:opponent.tier,scoreUs:0,scoreThem:0,moment:0,finished:false,line:[],
    standings:rows,seed}
}
export function playMoment(f:Fixture,choice:MatchAction,talent:number,mental:number,physical:number,manual=true,
 specialist=false):Fixture {
  if(f.finished)throw Error('Partida encerrada')
  const isSetPiece=isSetPieceChoice(choice)
  if(!isSetPiece&&!matchChoices.some(x=>x.id===choice))throw Error('Tática inválida')
  const i=f.moment
  if(i<0||i>=3||(isSetPiece&&(i!==1||!manual)))throw Error('Momento inválido')
  const r=rng(f.seed ^ Math.imul(i+1,2654435761))
  const openPlay=.26+talent/270+mental/650+physical/900-f.opponentTier*.035+
    (choice==='atacar'?.16:choice==='segurar'?-.10:.045)
  const special=choice==='bater-falta'?.10+talent/550+mental/1800+(specialist?.075:0)-f.opponentTier*.016:
   choice==='ceder-falta'?.28-f.opponentTier*.022:
   .14+talent/630+mental/720-f.opponentTier*.021
  const chance=Math.max(isSetPiece?.08:.12,Math.min(isSetPiece?.44:.82,isSetPiece?special:openPlay))
  const attack=r()<chance
  const danger=r()<(isSetPiece
   ?(choice==='ensaiar-falta'?.32:choice==='ceder-falta'?.18:.22)+f.opponentTier*.016
   :.27+(choice==='atacar'?.22:choice==='segurar'?-.15:0)+f.opponentTier*.017)
  let scoreUs=f.scoreUs,scoreThem=f.scoreThem
  const minute=matchMoments[i].minute
  const line=[...f.line]
  if(attack)scoreUs++
  if(isSetPiece){
   const text=choice==='bater-falta'?(attack?'GOL! Você acerta a cobrança direta.':'Sua cobrança direta não entra.'):
    choice==='ceder-falta'?(attack?'GOL! O cobrador do time converte a falta.':'O cobrador do time bate, mas não marca.'):
    attack?'GOL! Seu passe na falta ensaiada deixa o companheiro em condição de marcar.':'A defesa lê a jogada ensaiada e corta seu passe.'
   line.push({minute,text,kind:attack?'goal':'chance',setPiece:choice,
    ...(attack?{scorer:choice==='bater-falta'?'athlete':'teammate',...(choice==='ensaiar-falta'?{assisted:true}:{})}:{})})
  }else if(attack){
   line.push({minute,text:manual?'GOOOL! O time aproveita a oportunidade após sua decisão.':'GOOOL! O time aproveita a oportunidade no lance simulado.',kind:'goal'})
  }else{
   line.push({minute,text:choice==='segurar'?'A defesa se reorganiza e neutraliza a jogada.':'Boa construção, mas a finalização não entra.',kind:choice==='segurar'?'save':'chance'})
  }
  if(danger){scoreThem++;line.push({minute:minute+4,text:f.opponent+' encontra espaço e marca.',kind:'goal',scorer:'opponent'})}
  else if(!attack)line.push({minute:minute+3,text:'Seu time resiste à pressão adversária.',kind:'save'})
  if(i===2){
    const rows=f.standings.map(x=>({...x}))
    const a=rows.find(x=>x.club===f.club),b=rows.find(x=>x.club===f.opponent)
    if(a&&b)award(a,b,scoreUs,scoreThem)
    line.push({minute:90,text:scoreUs>scoreThem?'Vitória! Três pontos para a campanha.':scoreUs===scoreThem?'Empate! Um ponto conquistado.':'Derrota. O time não pontuou nesta partida.',kind:'event'})
    return {...f,moment:3,scoreUs,scoreThem,finished:true,line,standings:tableSort(rows)}
  }
  return {...f,moment:i+1,scoreUs,scoreThem,line}
}
export function matchPoints(f:Fixture){return f.scoreUs>f.scoreThem?3:f.scoreUs===f.scoreThem?1:0}
export function matchResult(f:Fixture):Result {
  if(!f.finished)throw Error('Partida em andamento')
  return {season:f.season,opponent:f.opponent,scoreUs:f.scoreUs,scoreThem:f.scoreThem,points:matchPoints(f),
    playerGoals:Math.min(1,f.scoreUs),playerAssists:f.scoreUs>1?1:0,line:f.line,standings:f.standings}
}
