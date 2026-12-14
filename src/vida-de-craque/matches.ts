import { clubByName, type Club } from './clubs.ts'
import { careerClub, clubsInCareer, type BrazilDivisions } from './brazil-divisions.ts'
import { isRapidPlayAction,rapidPlayAttempt,rapidPlayLine,rapidPlaySalt,validRapidPlayAt,type RapidPlayAction } from './rapid-play-actions.ts'

import { fieldAttempt, fieldMatchLine, isFieldMatchAction, type FieldMatchAction } from './field-career.ts'

export type MatchChoice='atacar'|'equilibrar'|'segurar'
export type SetPieceChoice='bater-falta'|'ceder-falta'|'ensaiar-falta'
export type LateChance='desviar-cruzamento'|'amortecer-e-servir'|'proteger-e-rearmar'
export type DerbyPreparation='foco-treino'|'declaracao-classico'|'estudo-rival'
export type DistanceChance='chutar-de-longe'|'tocar-na-infiltracao'|'girar-a-posse'
export const distanceOptions:{id:DistanceChance;label:string;detail:string}[]=[
 {id:'chutar-de-longe',label:'Arriscar o chute de longe',detail:'Você tenta surpreender o goleiro. A distância dificulta o gol e um rebote ruim pode puxar contra-ataque.'},
 {id:'tocar-na-infiltracao',label:'Tocar para quem entra na área',detail:'O passe cria uma finalização mais perto. Se o companheiro marcar, pode sair sua assistência.'},
 {id:'girar-a-posse',label:'Girar a bola e manter a posse',detail:'Menos risco de perder a bola no meio, mas a defesa ganha tempo para se fechar.'},
]
export const isDistanceChance=(value:unknown):value is DistanceChance=>distanceOptions.some(o=>o.id===value)
export type MatchAction=MatchChoice|SetPieceChoice|LateChance|DistanceChance|RapidPlayAction|FieldMatchAction
export const derbyPreparations:{id:DerbyPreparation;label:string;detail:string;confirmed:string}[]=[
 {id:'foco-treino',label:'Evitar entrevistas e focar no treino',detail:'Você preserva energia e chega mais concentrado, sem ampliar a pressão diante da torcida.',
  confirmed:'Você fechou a semana de preparação sem dar entrevista. A concentração extra vale para este clássico.'},
 {id:'declaracao-classico',label:'Falar o que a torcida sente',detail:'Você assume a cobrança em público. O apoio vai depender do resultado; a exposição aumenta independentemente do placar.',
  confirmed:'Você falou em público sobre o peso do clássico. A reação da torcida só aparece depois do placar final.'},
 {id:'estudo-rival',label:'Estudar os últimos jogos do rival',detail:'O vídeo melhora a leitura e ajuda a reduzir os espaços que o rival costuma explorar.',
  confirmed:'Você revisou a saída de bola e as transições do rival. Essa leitura entra na simulação deste clássico.'},
]
export const isDerbyPreparation=(v:unknown):v is DerbyPreparation=>derbyPreparations.some(o=>o.id===v)
export const lateChanceOptions:{id:LateChance;label:string;detail:string}[]=[
 {id:'desviar-cruzamento',label:'Girar e finalizar de primeira',detail:'Você tenta o gol mesmo com o corpo mal posicionado. Uma perda limpa pode abrir o contra-ataque.'},
 {id:'amortecer-e-servir',label:'Amortecer no peito e tocar para quem chega',detail:'Você procura um chute melhor para o companheiro. Se ele acertar, a assistência é sua.'},
 {id:'proteger-e-rearmar',label:'Proteger a bola e recomeçar a jogada',detail:'A posse fica menos exposta ao contra-ataque, mas o rival ganha tempo para fechar a área.'},
]
export const isLateChance=(v:unknown):v is LateChance=>lateChanceOptions.some(o=>o.id===v)
export function derbyFeedback(preparation:DerbyPreparation|undefined,ours:number,theirs:number){
 if(preparation==='declaracao-classico')return ours>theirs
  ?{fame:3,fans:4,text:'A vitória deu força à sua declaração e melhorou o apoio da torcida.'}
  :ours<theirs?{fame:1,fans:-4,text:'A declaração ganhou repercussão, mas o resultado pesou contra você na torcida.'}
  :{fame:1,fans:0,text:'A declaração aumentou sua exposição. Com o empate, o apoio da torcida não mudou por causa dela.'}
 if(preparation==='foco-treino')return {fame:0,fans:0,text:'A semana sem entrevistas entrou na partida como preparação, não como repercussão pública.'}
 if(preparation==='estudo-rival')return {fame:0,fans:0,text:'A leitura do adversário obtida no vídeo foi aplicada aos lances do clássico.'}
}
export type MatchLine={ minute:number; text:string; kind:'goal'|'save'|'chance'|'event';
 scorer?:'athlete'|'teammate'|'opponent'; assisted?:true; keeperShot?:'saved'|'conceded'; fieldAction?:FieldMatchAction; card?:'amarelo'|'vermelho'; setPiece?:SetPieceChoice; lateChance?:LateChance; distanceChance?:DistanceChance; rapidPlay?:RapidPlayAction }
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
  line:MatchLine[]; standings:TableRow[]; seed:number; legacyPreparedCup?:true; competition?:'cup'; finalWinner?:'athlete-club'|'opponent'; readiness?:number; distanceScenario?:true; derbyPrep?:DerbyPreparation; positionalPlay?:1
}
export type Result={season:number;opponent:string;scoreUs:number;scoreThem:number;points:number; playerGoals:number;playerAssists:number;line:MatchLine[];standings:TableRow[];competition?:'cup';finalWinner?:'athlete-club'|'opponent'}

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
export function createFixture(seed:number,season:number,club:string,tier:number,clubId?:string,preferredOpponentId?:string,brazilDivisions?:BrazilDivisions):Fixture {
  const r=rng(seed ^ Math.imul(season,1103515245) ^ 0x16f00d)
  const team=careerClub({clubId,club,brazilDivisions})
  const league=team?.league||'Brasileirão'
  const clubs=clubsInCareer(brazilDivisions)
  let candidates=clubs.filter(x=>x.league===league && x.name!==club)
  if(candidates.length<5)candidates=clubs.filter(x=>x.country===(team?.country||'Brasil')&&x.name!==club)
  if(candidates.length<5)candidates=clubs.filter(x=>x.name!==club)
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
export function createCupFinalFixture(seed:number,season:number,club:string,opponent:Club,round:number):Fixture{
 return {season,round,home:club,away:opponent.name,club,opponent:opponent.name,opponentTier:opponent.tier,
  scoreUs:0,scoreThem:0,moment:0,finished:false,line:[],standings:[],seed,competition:'cup'}
}
const cupChance=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
export function playMoment(f:Fixture,choice:MatchAction,talent:number,mental:number,physical:number,manual=true,
 specialist=false,distanceAthlete=true,individualPressure=0,officialPenalty=false):Fixture {
  if(f.finished)throw Error('Partida encerrada')
  const isSetPiece=isSetPieceChoice(choice)
  const late=isLateChance(choice)
  const distance=isDistanceChance(choice)
  const rapid=isRapidPlayAction(choice)
  const field=isFieldMatchAction(choice)
  if(!isSetPiece&&!late&&!distance&&!rapid&&!field&&!matchChoices.some(x=>x.id===choice))throw Error('Tática inválida')
  const i=f.moment
  if(i<0||i>=3||(isSetPiece&&(i!==1||!manual))||(late&&(i!==2||!manual||f.scoreUs!==0||f.scoreThem!==0))||(distance&&(i!==2||!manual||!f.distanceScenario))||
   (rapid&&(!manual||!validRapidPlayAt(f,choice)))||(field&&(!manual||!distanceAthlete||i!==(choice.startsWith('decisivo')?2:1))))throw Error('Momento inválido')
  const r=rng(f.seed ^ Math.imul(i+1,2654435761) ^ (rapid?rapidPlaySalt(choice):0))
  const specialAction=field?fieldAttempt(choice,f,talent,mental,physical,officialPenalty,r):undefined
  const expelled=f.line.some(l=>l.card==='vermelho')
  const prep=f.derbyPrep
  // Match-only effects: the preparation is not an increase in the player's permanent attributes.
  const attackShift=prep==='foco-treino'?.04:prep==='declaracao-classico'?.025:prep==='estudo-rival'?.025:0
  const dangerShift=prep==='foco-treino'?-.03:prep==='declaracao-classico'?.02:prep==='estudo-rival'?-.07:0
  const openPlay=.26+talent/270+mental/650+physical/900-f.opponentTier*.035+
    (choice==='atacar'?.16:choice==='segurar'?-.10:.045)
  const special=choice==='bater-falta'?.10+talent/550+mental/1800+(specialist?.075:0)-f.opponentTier*.016:
   choice==='ceder-falta'?.28-f.opponentTier*.022:
   .14+talent/630+mental/720-f.opponentTier*.021
  const lateChance=choice==='desviar-cruzamento'?.09+talent/410+mental/1150-f.opponentTier*.015:
   choice==='amortecer-e-servir'?.10+talent/760+mental/655-f.opponentTier*.013:
   .10+mental/840-f.opponentTier*.012
  const fromDistance=choice==='chutar-de-longe'?.09+talent/560+mental/1800-f.opponentTier*.017:
   choice==='tocar-na-infiltracao'?.12+talent/770+mental/750-f.opponentTier*.012:
   .05+mental/950-f.opponentTier*.009
  const rapidChance=rapid?rapidPlayAttempt(choice,f,talent,mental,physical,distanceAthlete,individualPressure):undefined
  const pressure=choice==='bater-falta'||choice==='desviar-cruzamento'||(choice==='chutar-de-longe'&&distanceAthlete)?individualPressure:0
  const chance=Math.max(rapid?.015:distance?.035:late?.06:isSetPiece?.08:.12,Math.min(rapid?.56:distance?.45:late?.48:isSetPiece?.44:.82,
   (rapidChance?.attack??(distance?fromDistance:late?lateChance:isSetPiece?special:openPlay))+attackShift-pressure))
  const cup=f.competition==='cup'&&!f.legacyPreparedCup
  const gap=cup?(clubByName(f.club)?.tier??f.opponentTier)-f.opponentTier:0
  const baseAttack=specialAction?.attack??(expelled?chance*.72:chance)
  const attack=r()<(cup&&choice!=='penalti-assumir'?cupChance(baseAttack*.65+.07+gap*.049,.045,.83):baseAttack)
  const baseDanger=((specialAction?.danger??rapidChance?.danger??(distance?(choice==='chutar-de-longe'?.31:choice==='tocar-na-infiltracao'?.22:.10)+f.opponentTier*.012:late
   ?(choice==='desviar-cruzamento'?.33:choice==='amortecer-e-servir'?.21:.105)+f.opponentTier*.013
   :isSetPiece
   ?(choice==='ensaiar-falta'?.32:choice==='ceder-falta'?.18:.22)+f.opponentTier*.016
   :.27+(choice==='atacar'?.22:choice==='segurar'?-.15:0)+f.opponentTier*.017))+dangerShift+(expelled?.1:0))
  const danger=r()<(cup?cupChance(baseDanger*.72+.085-gap*.055,.045,.84):baseDanger)
  let scoreUs=f.scoreUs,scoreThem=f.scoreThem
  const minute=matchMoments[i].minute
  const line=[...f.line]
  if(attack)scoreUs++
  if(field){
   line.push(fieldMatchLine(choice,minute,attack,specialAction?.card,danger))
  }else if(isSetPiece){
   const text=choice==='bater-falta'?(attack?'GOL! Você acerta a cobrança direta.':'Sua cobrança direta não entra.'):
    choice==='ceder-falta'?(attack?'GOL! O cobrador do time converte a falta.':'O cobrador do time bate, mas não marca.'):
    attack?'GOL! Seu passe na falta ensaiada deixa o companheiro em condição de marcar.':'A defesa lê a jogada ensaiada e corta seu passe.'
   line.push({minute,text,kind:attack?'goal':'chance',setPiece:choice,
    ...(attack?{scorer:choice==='bater-falta'?'athlete':'teammate',...(choice==='ensaiar-falta'?{assisted:true}:{})}:{})})
  }else if(rapid){
   line.push(rapidPlayLine(choice,minute,attack,danger,distanceAthlete))
  }else if(distance){
   const actor=distanceAthlete?'Você':'O time'
   const shot=choice==='chutar-de-longe',pass=choice==='tocar-na-infiltracao'
   const text=shot?(attack?'GOL! '+actor+' acertou o chute de fora da área.':actor+' chutou de longe, mas não marcou.'):
    pass?(attack?'GOL! '+actor+' achou o passe para quem entrou na área.':actor+' procurou a infiltração, mas a jogada não terminou em gol.'):
    attack?'GOL do time! A circulação abriu espaço para finalizar.':'O time manteve a posse, mas não marcou no lance.'
   line.push({minute,text,kind:attack?'goal':'chance',distanceChance:choice,
    ...(attack?{scorer:shot&&distanceAthlete?'athlete':'teammate',...(pass&&distanceAthlete?{assisted:true}:{})}:{})})
  }else if(late){
   const text=choice==='desviar-cruzamento'?(attack?'GOL! Você gira o corpo e desvia o cruzamento de primeira.':'Você consegue o toque de primeira, mas a bola sai sem direção.'):
    choice==='amortecer-e-servir'?(attack?'GOL! Você amortece e serve o companheiro, que finaliza para a rede.':'Você ajeita o cruzamento, mas a conclusão do companheiro é bloqueada.'):
    attack?'GOL do time! A posse recomeça, o time inverte a jogada e encontra um chute limpo.':
     'Você protege a bola e o time recomeça a jogada, mas a defesa fecha o espaço antes do chute.'
   line.push({minute,text,kind:attack?'goal':'chance',lateChance:choice,
    ...(attack?{scorer:choice==='desviar-cruzamento'?'athlete':'teammate',...(choice==='amortecer-e-servir'?{assisted:true}:{})}:{})})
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
    if(a&&b&&!f.competition)award(a,b,scoreUs,scoreThem)
    const finalWinner=f.competition==='cup'?(scoreUs>scoreThem?'athlete-club':scoreUs<scoreThem?'opponent':
      rng(f.seed^Math.imul(f.season,953367))()<(f.legacyPreparedCup?.41+mental/600-f.opponentTier*.006:cupChance(.5+gap*.035+(mental-50)*.001,.28,.72))?'athlete-club':'opponent'):undefined
    const finalText=finalWinner?(scoreUs===scoreThem?'Nos pênaltis, ':'No tempo normal, ')+
      (finalWinner==='athlete-club'?f.club+' vence a final e conquista a copa.':f.opponent+' vence a final e fica com a copa.'):undefined
    line.push({minute:90,text:finalText??(scoreUs>scoreThem?'Vitória! Três pontos para a campanha.':scoreUs===scoreThem?'Empate! Um ponto conquistado.':'Derrota. O time não pontuou nesta partida.'),kind:'event'})
    return {...f,moment:3,scoreUs,scoreThem,finished:true,line,standings:tableSort(rows),...(finalWinner?{finalWinner}:{})}
  }
  return {...f,moment:i+1,scoreUs,scoreThem,line}
}
export function matchPoints(f:Fixture){return f.competition==='cup'?0:f.scoreUs>f.scoreThem?3:f.scoreUs===f.scoreThem?1:0}
export function matchResult(f:Fixture):Result {
  if(!f.finished)throw Error('Partida em andamento')
  return {season:f.season,opponent:f.opponent,scoreUs:f.scoreUs,scoreThem:f.scoreThem,points:matchPoints(f),
    playerGoals:Math.min(1,f.scoreUs),playerAssists:f.scoreUs>1?1:0,line:f.line,standings:f.standings,...(f.competition?{competition:f.competition,finalWinner:f.finalWinner}:{})}
}
