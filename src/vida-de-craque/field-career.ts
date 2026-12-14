import {effectivePosition} from './veteran-role.ts'
import {finalLiveContext,situationalFinalOption} from './final-tactics.ts'
import {isPositionalAction,isPositionalScene,positionalOptions,positionalPlay,positionalRole,positionalText,type PositionalAction,type PositionalScene} from './positional-play.ts'
import {recordAudience} from './follower-audience.ts'
import type { PressMeta } from './press-facts.ts'
import type { Career } from './engine.ts'
import type { Fixture, MatchLine, Result } from './matches.ts'
import { marketOpenForProfessional } from './career-chronology.ts'
import { publicOf } from './celebrity-world.ts'
import { CELEBRITY_BALANCE } from './celebrity-balance.ts'
import { financeMovement } from './life-finance.ts'
import { transferMoney } from './transfer-currency.ts'
import { lifeStateOf } from './variety-life.ts'
import { rapidPlayVariant } from './rapid-play-actions.ts'
import { recordedRivalryName } from './rival-transfers.ts'
import { decisiveKeyGoals, isDecisiveFixture, matchWinningGoal } from './decisive-trait.ts'

export const FIELD_BALANCE = {
 shirtOverall:64, shirtTrust:63, salaryFine:.12, rivalFine:.06,
 shirtValue:1.035, scorerValue:1.016, marketCap:1e12,
 decisiveTrait:2, idolGoals:2, idolFans:78, leaderActs:3, controversialActs:3,
 impactCap:100, followersCap:CELEBRITY_BALANCE.followerCap,
} as const
export type FieldCareer = {
 shirtClub?:string; kickerClub?:string; shirtEver?:true; kickerEver?:true;
 decisiveGoals?:number; decisiveAssists?:number; keyMatchWinningGoals?:number;
 penaltiesScored?:number; penaltiesMissed?:number; freeKicksScored?:number; freeKicksMissed?:number;
 dismissals?:number; incidents?:number; leadership?:number; captainSeasons?:number;
 suspension?: {season:number;games:number};
}
const whole=(x:unknown,m:number):x is number=>Number.isInteger(x)&&Number(x)>=0&&Number(x)<=m
export function validFieldCareer(value:unknown,year:number):value is FieldCareer {
 if(!value||typeof value!=='object'||Array.isArray(value))return false
 const x=value as FieldCareer
 return [x.shirtClub,x.kickerClub].every(k=>k===undefined||typeof k==='string'&&k.length>0&&k.length<=80)&&
 [x.shirtEver,x.kickerEver].every(k=>k===undefined||k===true)&&
 [x.decisiveGoals,x.decisiveAssists,x.keyMatchWinningGoals,x.penaltiesScored,x.penaltiesMissed,x.freeKicksScored,x.freeKicksMissed,x.dismissals,x.incidents,x.leadership,x.captainSeasons].every(k=>k===undefined||whole(k,100))&&
 (x.suspension===undefined||!!x.suspension&&whole(x.suspension.season,year+1)&&x.suspension.season>0&&
   whole(x.suspension.games,6)&&x.suspension.games>0)
}
const roleActive=(c:Career)=>marketOpenForProfessional(c)&&!!c.monthlySalary
export const wearsTen=(c:Career)=>roleActive(c)&&c.fieldCareer?.shirtClub===c.club
export const DEFAULT_STARTING_SHIRT=19
export function startingShirtNumber(value=DEFAULT_STARTING_SHIRT){
 const number=Math.min(99,Math.max(1,Math.round(value)||DEFAULT_STARTING_SHIRT))
 return number===10?DEFAULT_STARTING_SHIRT:number
}
export const careerShirtNumber=(c:Career)=>wearsTen(c)?10:c.completed?(c.shirtNumber??10):startingShirtNumber(c.shirtNumber)
export const isOfficialKicker=(c:Career)=>roleActive(c)&&c.fieldCareer?.kickerClub===c.club
export const fieldSuspendedGames=(c:Career,season:number)=>c.fieldCareer?.suspension?.season===season?c.fieldCareer.suspension.games:0
export function fieldTraits(c:Career):string[]{
 const x=c.fieldCareer??{}
 return [
  (decisiveKeyGoals(c)>=FIELD_BALANCE.decisiveTrait)&&'Decisivo',
  ((x.decisiveGoals??0)>=FIELD_BALANCE.idolGoals&&(c.fanAffinity??0)>=FIELD_BALANCE.idolFans)&&'Ídolo da torcida',
  (c.captainClub||c.life?.hasCaptained||(x.leadership??0)>=FIELD_BALANCE.leaderActs)&&'Líder',
  (c.completed?x.kickerEver:isOfficialKicker(c))&&'Cobrador oficial',
  ((x.incidents??0)+(c.publicLife?.counts?.scandals??0)>=FIELD_BALANCE.controversialActs)&&'Polêmico',
 ].filter((v):v is string=>typeof v==='string')
}
export function fieldSummary(c:Career){
 const x=c.fieldCareer
 return {shirtTen:!!x?.shirtEver,kicker:!!x?.kickerEver,decisiveGoals:x?.decisiveGoals??0,
  decisiveAssists:x?.decisiveAssists??0,penaltiesScored:x?.penaltiesScored??0,penaltiesMissed:x?.penaltiesMissed??0,
  freeKicksScored:x?.freeKicksScored??0,freeKicksMissed:x?.freeKicksMissed??0,
  dismissals:x?.dismissals??0,incidents:x?.incidents??0,captainSeasons:x?.captainSeasons??0,
  currentShirtTen:wearsTen(c),currentKicker:isOfficialKicker(c),suspendedGames:fieldSuspendedGames(c,c.year+1)}
}

const choices = {
 penalty:[
  {id:'penalti-assumir',label:'Assumir a cobrança do pênalti',detail:'Você bate. A chance depende de técnica, confiança, condição e força do rival.'},
  {id:'penalti-ceder',label:'Deixar outro companheiro bater',detail:'A cobrança e o crédito ficam com ele. Você preserva a hierarquia do time, mas perde a chance de decidir.'},
 ],
 decisive:[
  {id:'decisivo-responsa',label:'Chamar a responsabilidade',detail:'Arrisque a finalização. Um gol pode decidir a partida; uma chance perdida pesa mais na avaliação.'},
  {id:'decisivo-time',label:'Jogar para o time',detail:'Procure o melhor colocado. Ele pode marcar e a assistência será sua, mas não é gol garantido.'},
  {id:'decisivo-recuar',label:'Proteger a posse e recomeçar',detail:'Feche o espaço do contra-ataque. Seu time preserva a posse, mas perde a chance de chutar de imediato.'},
 ],
 referee:[
  {id:'arbitro-discutir',label:'Bater boca com o juiz',detail:'Você mostra indignação, mas arrisca amarelo ou expulsão, suspensão e multa.'},
  {id:'arbitro-dialogar',label:'Pedir explicação sem cercar o juiz',detail:'O lance não volta. A conversa evita uma sanção e dá ao time tempo para se organizar.'},
  {id:'arbitro-voltar',label:'Voltar imediatamente à posição',detail:'Reduza o risco de contra-ataque, ainda que parte da torcida espere uma reação.'},
 ],
 teammate:[
  {id:'companheiro-discutir',label:'Discutir com o companheiro',detail:'Você rebate a cobrança. O grupo perde entrosamento, o técnico cobra sua postura e aumenta o risco de o adversário aproveitar a desorganização.'},
  {id:'companheiro-ajudar',label:'Ajudar o companheiro a se recompor',detail:'Você conversa e reorganiza o setor com ele. A parceria melhora e o time pode criar, sem garantia de gol.'},
  {id:'companheiro-foco',label:'Manter distância e voltar à posição',detail:'Você evita a discussão e fecha seu espaço. A defesa fica mais protegida, mas a relação com o colega não melhora.'},
 ],
 rival:[
  {id:'rival-provocar',label:'Provocar a torcida adversária',detail:'A própria torcida pode gostar e a repercussão cresce. Você pode levar amarelo, vaias e multa.'},
  {id:'rival-respeitar',label:'Responder jogando e respeitar a torcida',detail:'Guarde o foco para a rodada. Sua imagem melhora, mas você abre mão da repercussão provocada pela rivalidade.'},
 ],
} as const
type ClassicScene=keyof typeof choices
export type FieldSceneKind=ClassicScene|PositionalScene
export type FieldMatchAction=(typeof choices)[ClassicScene][number]['id']|PositionalAction
export const isTeammateMatchAction=(v:unknown):v is (typeof choices.teammate)[number]['id']=>choices.teammate.some(o=>o.id===v)
const sceneOf=(a:Exclude<FieldMatchAction,PositionalAction>):ClassicScene=>a.startsWith('penalti')?'penalty':a.startsWith('decisivo')?'decisive':a.startsWith('arbitro')?'referee':isTeammateMatchAction(a)?'teammate':'rival'
export const isFieldMatchAction=(v:unknown):v is FieldMatchAction=>isPositionalAction(v)||Object.values(choices).some(rows=>rows.some(o=>o.id===v))
const refereeContext=(f:Fixture)=>f.competition==='cup'?'final':recordedRivalryName(f.club,f.opponent)?'clássico':undefined
const textByScene={
 penalty:['Pênalti para seu time','Falta dentro da área. Quem vai assumir a cobrança?'],
 decisive:['A chance que pode decidir o jogo','O placar está apertado e o jogo entra na reta final. Você pode assumir o risco ou dividir a jogada.'],
 referee:['O árbitro dá sequência ao lance','O juiz viu o contato, mas não marcou a falta. A arquibancada protesta enquanto a bola volta a rolar.'],
 teammate:['Um companheiro cobra a jogada','Um passe sai errado e, na interrupção, um companheiro cobra você em voz alta. Dá para rebater, conversar com ele ou voltar à posição antes de a bola rolar.'],
 rival:['A arquibancada do rival provoca você','A torcida rival tenta tirar você do jogo. Sua resposta pode incendiar a arquibancada ou recolocar o foco na partida.'],
} as const

// One set piece in the featured fixture, without adding a match or forging stats.
export function scheduledOfficialSetPiece(c:Career,f:Fixture):'penalti-assumir'|'bater-falta'|undefined{
 if(f.moment!==1||c.position==='Goleiro'||!isOfficialKicker(c)||f.line.some(l=>l.card==='vermelho'))return
 return f.season%2===0?'penalti-assumir':'bater-falta'
}

export function fieldMatchScene(c:Career,f:Fixture){
 if(!c.life||!marketOpenForProfessional(c)||f.distanceScenario||f.moment<1||f.moment>2)return
 if(f.line.some(l=>l.card==='vermelho'))return
 const variance=((f.seed^Math.imul(f.season,2654435761))>>>0)%12
 const close=Math.abs(f.scoreUs-f.scoreThem)<=1
 let kind:FieldSceneKind|undefined
 if(f.moment===1){
  if(c.position!=='Goleiro'&&(variance===2||variance===8||isOfficialKicker(c)&&variance%3===0))kind='penalty'
  else if(close&&(variance===3||variance===9||!!refereeContext(f)&&variance===4))kind='referee'
  else if((variance===5||variance===11)&&close)kind='rival'
  else if(scheduledOfficialSetPiece(c,f)==='penalti-assumir')kind='penalty'
  // Ocupa só uma janela livre dos 57′, sem tomar o lugar de arbitragem, rivalidade ou bola parada.
  else if(close&&(variance===1||variance===10)&&!scheduledOfficialSetPiece(c,f)&&
   (c.position==='Goleiro'||(c.mode==='rapido'?rapidPlayVariant(f)%2!==0:f.seed%4>=(c.sportingState?.freeKicks!==undefined?2:1)))&&
   !c.matchHistory?.some(m=>m?.season>=f.season-3&&m.line?.some(l=>isTeammateMatchAction(l.fieldAction))))kind='teammate'
  else if(f.positionalPlay===1&&close&&!scheduledOfficialSetPiece(c,f)&&(variance%3!==2||c.position==='Goleiro'))kind=positionalRole(effectivePosition(c))
 }else if(close&&c.position!=='Goleiro'&&(variance%4!==0||wearsTen(c)||c.captainClub===c.club)&&
  // No Rápido, ter margem de um gol não obriga a cair sempre no mesmo menu.
  // Na frente ou atrás, os lances especializados já leem o placar por si.
  (c.mode!=='rapido'||f.scoreUs===f.scoreThem&&variance%3===1))kind='decisive'
 if(!kind)return
 if(isPositionalScene(kind)){
  const [title,story]=positionalText[kind]
  const final=finalLiveContext(kind,f,story)
  const special=situationalFinalOption(kind,f)
  const options=special?[...positionalOptions[kind],special]:positionalOptions[kind]
  return {kind,minute:57,title:final?.title??title,story:final?.story??story,options}
 }
 const context=kind==='referee'?refereeContext(f):undefined
 const story=context==='final'?'A final está apertada. O árbitro viu o contato, mas mandou o jogo seguir. O banco e a arquibancada pedem a falta.':
  context==='clássico'?'O clássico está tenso. O árbitro não marca a falta e manda seguir. A torcida protesta enquanto você decide como reagir.':
  textByScene[kind][1]
 return {kind,minute:f.moment===1?57:81,title:textByScene[kind][0],story,options:choices[kind]}
}

export function fieldAttempt(choice:FieldMatchAction,f:Fixture,talent:number,mental:number,physical:number,official:boolean,rng:()=>number) {
 const cardRoll=rng()
 if(isPositionalAction(choice)){
  const play=positionalPlay(choice,f,talent,mental,physical)
  return {attack:Math.max(.025,Math.min(.63,play.attack)),danger:play.danger,card:undefined}
 }
 const k=sceneOf(choice)
 // Pressão e baixa compostura aumentam a chance de uma discussão acabar em expulsão.
 const red=Math.max(.12,Math.min(.40,.21+(65-mental)*.0025+(refereeContext(f) ? .06 : 0)))
 const card:MatchLine['card']=choice==='arbitro-discutir'?(cardRoll<red?'vermelho':cardRoll<.86?'amarelo':undefined):
  choice==='rival-provocar'&&cardRoll<.32?'amarelo':undefined
 const attack=choice==='penalti-assumir'?.60+(talent-50)*.0024+(mental-50)*.002+(physical-55)*.001+(official?.045:0)-f.opponentTier*.012:
  choice==='penalti-ceder'?.70-f.opponentTier*.01:
  choice==='decisivo-responsa'?.13+talent/480+mental/1500-f.opponentTier*.018:
  choice==='decisivo-time'?.15+talent/610+mental/1200-f.opponentTier*.014:
  choice==='decisivo-recuar'?.08+mental/1800:
  choice==='companheiro-discutir'?.10+mental/2000:
  choice==='companheiro-ajudar'?.25+talent/1000+mental/1800-f.opponentTier*.009:
  choice==='companheiro-foco'?.15+mental/1700:
  choice==='rival-provocar'?.19+mental/1050:.16+mental/1150
 const danger=k==='penalty'?.11:choice==='decisivo-responsa'?.32:choice==='decisivo-time'?.24:
  choice==='decisivo-recuar'?.10:choice==='companheiro-discutir'?.34+f.opponentTier*.012:
  choice==='companheiro-ajudar'?.19:choice==='companheiro-foco'?.11:
  card==='vermelho'?.50:choice==='arbitro-discutir'||choice==='rival-provocar'?.33:.18
 return {attack:Math.max(.08,Math.min(.89,attack)),danger,card}
}
export function fieldMatchLine(choice:FieldMatchAction,minute:number,attack:boolean,card?:MatchLine['card'],danger=false):MatchLine{
 if(isPositionalAction(choice)){
  const play=positionalPlay(choice,{opponentTier:3},60,60,60)
  const goalkeeper=choice.startsWith('pos-goleiro-')
  // Só reagir à cabeçada representa uma finalização contra o goleiro.
  // Cortar o cruzamento ou ajeitar a marcação não é defesa individual.
  const keeperShot=choice==='pos-goleiro-linha'&&!attack?(danger?'conceded':'saved'):undefined
  const text=attack?(play.personal?'GOL! Você marcou com a jogada.':play.assist?'GOL! Seu passe deixou o companheiro em condição de marcar.':'Seu time recuperou a bola e marcou na sequência.'):''
  return {minute,text:(keeperShot==='saved'?'Você defendeu a cabeçada na linha do gol.':danger&&!attack?play.breakdown:play.clear)+(text?' '+text:!goalkeeper&&!danger?' A jogada não terminou em gol.':''),
   kind:attack?'goal':goalkeeper&&!danger?'save':'event',fieldAction:choice,...(keeperShot?{keeperShot}:{}),
   ...(attack?{scorer:play.personal?'athlete':'teammate',...(play.assist?{assisted:true}:{})}:{})}
 }
 const k=sceneOf(choice)
 const personal=choice==='penalti-assumir'||choice==='decisivo-responsa'
 const assist=choice==='decisivo-time'
 const text=k==='penalty'?(personal?(attack?'GOL! Você converteu o pênalti.':'Você cobrou o pênalti, mas não marcou.'):
  attack?'GOL! O companheiro converteu o pênalti.':'O companheiro não marcou o pênalti.'):
  k==='decisive'?(attack?(personal?'GOL! Você assumiu a responsabilidade e marcou.':assist?'GOL! Seu passe deixou o companheiro em condição de marcar.':'GOL do time! Um companheiro decidiu sem a sua participação no lance.'):
   personal?'Você procurou a finalização, mas não acertou a rede.':assist?'Você acionou o companheiro, mas a defesa fechou o ângulo.':'Você protegeu a posse, mas o time não conseguiu finalizar.'):
  k==='referee'?(choice==='arbitro-discutir'?(card==='vermelho'?'Vermelho! Você foi expulso por reclamar.':card==='amarelo'?'O árbitro mostrou amarelo pela reclamação.':'O árbitro advertiu você verbalmente.'):
    choice==='arbitro-dialogar'?'Você pediu explicações e a partida seguiu.':'Você voltou à posição e o jogo seguiu.'):
  k==='teammate'?(choice==='companheiro-discutir'?'Você rebateu a cobrança, e o time demorou a se reorganizar.':
   choice==='companheiro-ajudar'?'Você acalmou o companheiro e os dois reorganizaram o setor.':
    'Você não entrou na discussão e voltou à posição para fechar o espaço.'):
   choice==='rival-provocar'?(card?'Sua provocação acendeu a torcida e rendeu cartão amarelo.':'Sua provocação arrancou vaias da arquibancada rival.'):'Você ignorou a provocação e manteve o foco.';
 return {minute,text:text+(k!=='penalty'&&k!=='decisive'&&attack?' Na sequência, seu time marcou.':''),
  kind:attack?'goal':k==='referee'||k==='rival'||k==='teammate'?'event':'chance',fieldAction:choice,
  ...(card?{card}:{}),...(attack?{scorer:personal?'athlete':'teammate',...(assist?{assisted:true}:{})}:{})}
}

type FieldPublication={id:string;topic:'golDecisivo'|'erroDecisivo'|'penalti'|'falta'|'expulsao'|'polemica';headline:string;summary:string;tone:'boa'|'ruim'|'mista'}
const score=(x:number,m=100)=>Math.round(Math.max(0,Math.min(m,x)))
const fieldLance=(l:MatchLine)=>l.fieldAction!==undefined||l.setPiece==='bater-falta'||l.lateChance!==undefined||l.distanceChance!==undefined||l.rapidPlay!==undefined
export function recordFieldMatch(c:Career,f:Fixture,participated:boolean,previous?:Career):{career:Career;stories:FieldPublication[];details:string}{
 const migrate=decisiveKeyGoals(previous??c,previous?undefined:f)
 const x:FieldCareer={...c.fieldCareer,...(migrate?{keyMatchWinningGoals:migrate}:{})}
 const backfilled=migrate>0&&c.fieldCareer?.keyMatchWinningGoals===undefined
 const unchanged=()=>({career:backfilled?{...c,fieldCareer:x}:c,stories:[],details:''})
 if(!c.life||!participated)return unchanged()
 const stories:FieldPublication[]=[]
 let trust=0,form=0,morale=0,fans=0,directors=0,followers=0,image=0,fine=0,discipline=0,value=0,locker=0
 const details:string[]=[]
 const base=f.club+' '+f.scoreUs+' × '+f.scoreThem+' '+f.opponent
 const publish=(id:string,topic:FieldPublication['topic'],headline:string,summary:string,tone:FieldPublication['tone'])=>{
  stories.push({id,topic,headline,summary:'Aos '+summary+' Placar: '+base+'.',tone})
 }
 const winningGoal=matchWinningGoal(f)
 const keyMatch=isDecisiveFixture(f)
 for(const l of f.line){
  if(!fieldLance(l)&&!((l.minute>=57||keyMatch&&l.scorer==='athlete')&&(l.scorer==='athlete'||l.assisted)&&winningGoal===l))continue
  const line=l.minute+'′: '+l.text
  if(l.fieldAction==='penalti-assumir'){
   const success=l.scorer==='athlete'
   if(success)x.penaltiesScored=(x.penaltiesScored??0)+1
   else x.penaltiesMissed=(x.penaltiesMissed??0)+1
   fans+=success?5:-4; form+=success?4:-3; trust+=success?3:-3
   publish(success?'penalti-gol':'penalti-perdido','penalti',success?'Atleta converte pênalti':'Atleta perde cobrança de pênalti',line,success?'boa':'ruim')
  }else if(l.fieldAction==='penalti-ceder') {
   trust+=2; morale-=1
   publish('penalti-colega','penalti',l.kind==='goal'?'Companheiro converte o pênalti':'Companheiro não converte o pênalti',line,'mista')
  }
  if(l.setPiece==='bater-falta'){
   const success=l.kind==='goal'&&l.scorer==='athlete'
   if(success)x.freeKicksScored=(x.freeKicksScored??0)+1
   else x.freeKicksMissed=(x.freeKicksMissed??0)+1
   fans+=success?3:-2;form+=success?3:-2
   publish(success?'falta-gol':'falta-perdida','falta',success?'Atleta marca de falta':'Cobrança direta não entra',line,success?'boa':'mista')
  }else if(l.setPiece==='ceder-falta'||l.setPiece==='ensaiar-falta'){form+=l.kind==='goal'?2:-1}
  if(winningGoal===l&&(l.scorer==='athlete'||l.assisted)){
   if(l.scorer==='athlete'){
    x.decisiveGoals=(x.decisiveGoals??0)+1
    if(keyMatch)x.keyMatchWinningGoals=Math.min(100,(x.keyMatchWinningGoals??0)+1)
   }else x.decisiveAssists=(x.decisiveAssists??0)+1
   fans+=6; morale+=5; followers+=1800; value+=FIELD_BALANCE.scorerValue-1
   publish(l.scorer==='athlete'?'gol-decisivo':'assistencia-decisiva','golDecisivo',
    l.scorer==='athlete'?'Seu gol dá a vitória ao '+f.club:'Sua assistência decide o jogo para o '+f.club,line,'boa')
  }else if(l.fieldAction==='decisivo-responsa'&&l.kind!=='goal'){
   morale-=3;fans-=4;form-=2
   publish('erro-decisivo','erroDecisivo','Finalização decisiva não entra',line,'ruim')
  }else if(l.fieldAction==='decisivo-time'){trust+=2;morale+=l.kind==='goal'?3:-1}
  else if(l.fieldAction==='decisivo-recuar'){trust+=1;form+=2;fans-=2}
  if(isPositionalAction(l.fieldAction)){
   const conceded=f.line.some(step=>step.minute===l.minute+4&&step.scorer==='opponent')
   const productive=l.kind==='goal'&&(l.scorer==='athlete'||l.assisted)
   const defensive=!conceded&&(/goleiro|cobrir|pressao/.test(l.fieldAction))
   if(productive){form+=2;trust+=2}
   if(defensive){form+=l.fieldAction==='pos-goleiro-sair'?3:2;trust+=l.fieldAction==='pos-goleiro-comando'?3:2}
   if(conceded){trust-=2;form-=1}
   details.push(conceded?'O risco do lance pesou na avaliação da comissão.':
    defensive?'A comissão valorizou a intervenção que protegeu o placar.':
    productive?'A comissão valorizou sua participação direta no gol.':'O lance foi registrado sem crédito de gol ou assistência.')
  }
  if(l.fieldAction==='arbitro-discutir'){
   x.incidents=(x.incidents??0)+1
   if(l.card==='vermelho'){
    const games=2
    x.dismissals=(x.dismissals??0)+1;x.suspension={season:f.season+1,games}
    trust-=9;discipline-=6;fans-=5;image-=7;directors-=8;form-=4;fine+=FIELD_BALANCE.salaryFine
    details.push('Expulsão: '+games+' jogos de suspensão e multa no extrato.')
    publish('expulsao','expulsao','Atleta é expulso e recebe suspensão',line+' Suspensão de '+games+' jogos e multa interna.','ruim')
   }else if(l.card==='amarelo'){
    trust-=5;discipline-=4;image-=4;fans+=1
    if(x.incidents>=2)fine+=FIELD_BALANCE.rivalFine
    details.push('Amarelo por reclamação; sem suspensão.'+(x.incidents>=2?' A reincidência gerou multa interna.':''))
    publish('arbitragem-amarelo','polemica','Discussão com o árbitro termina em amarelo',line,'ruim')
   }else{
    trust-=3;discipline-=2;image-=2;fans+=1
    details.push('Advertência verbal por reclamação; sem cartão nem suspensão.')
    publish('arbitragem-advertencia','polemica','Reclamação rende advertência verbal',line,'mista')
   }
  }else if(l.fieldAction==='arbitro-dialogar'){trust+=3;discipline+=2;morale-=1}
  else if(l.fieldAction==='arbitro-voltar'){discipline+=3;form+=2;fans-=1}
  if(l.fieldAction==='companheiro-discutir'){
   x.incidents=Math.min(100,(x.incidents??0)+1)
   locker-=8;trust-=5;morale-=3
   details.push('O bate-boca abalou o entrosamento, e o técnico cobrou sua postura.')
   publish('discussao-colega','polemica','Atleta e companheiro discutem durante a partida',line,'ruim')
  }else if(l.fieldAction==='companheiro-ajudar'){
   locker+=7;trust+=4;morale+=2
   details.push('A conversa aproximou você do elenco, e o técnico valorizou a reação.')
  }else if(l.fieldAction==='companheiro-foco'){
   trust+=1
   details.push('Você protegeu seu setor sem entrar na discussão; a relação com o colega ficou como estava.')
  }
  if(l.fieldAction==='rival-provocar'){
   x.incidents=(x.incidents??0)+1
   fans+=4;followers+=2200;image-=5;directors-=3;discipline-=3;trust-=2
   if(l.card){fine+=FIELD_BALANCE.rivalFine;details.push('Provocação: cartão e multa no extrato.')}
   publish('provocacao','polemica','Provocação em campo repercute após a partida',line,'mista')
  }else if(l.fieldAction==='rival-respeitar'){image+=4;trust+=2;form+=2;followers+=40}
 }
 if(c.captainClub===c.club){
  x.captainSeasons=Math.min(100,(x.captainSeasons??0)+1)
  const lost=f.scoreUs<f.scoreThem||f.finalWinner==='opponent'
  if(lost){fans-=3;morale-=3;directors-=2}
  else if(f.scoreUs>f.scoreThem||f.finalWinner==='athlete-club'){fans+=3;trust+=2}
  details.push(lost?'A derrota trouxe cobrança extra pela braçadeira.':'Como capitão, você responde pelo grupo na avaliação do jogo.')
 }
 if(wearsTen(c)&&(f.scoreUs<f.scoreThem||f.finalWinner==='opponent')){fans-=2;image-=2;details.push('A camisa 10 aumentou a cobrança após a derrota.')}
 if(![trust,form,morale,fans,directors,followers,image,fine,discipline,value,locker].some(Boolean)&&!details.length&&!stories.length)return unchanged()
 const publicLife=publicOf(c),group=lifeStateOf(c)
 const availableFine=Math.min(c.money,Math.max(0,Math.round((c.monthlySalary??0)*fine)))
 if(availableFine)details.push('Multa debitada: '+transferMoney(availableFine,'Brasil')+'.')
 const evolution=c.evolution?{...c.evolution,form:score(c.evolution.form+form),morale:score(c.evolution.morale+morale)}:undefined
 const metrics={...c.life.metrics,form:score(c.life.metrics.form+form),morale:score(c.life.metrics.morale+morale),
  discipline:score(c.life.metrics.discipline+discipline),image:score(c.life.metrics.image+image),
  fans:score((c.fanAffinity??50)+fans),coach:score((c.coachTrust??45)+trust)}
 return {career:{...c,fieldCareer:x,coachTrust:metrics.coach,fanAffinity:metrics.fans,evolution,
  ...(locker?{lifeState:{...group,lockerRoom:score(group.lockerRoom+locker)}}:{}),
  life:{...c.life,metrics},stats:{...c.stats,disciplina:score(c.stats.disciplina+discipline),reputacao:score(c.stats.reputacao+image)},
  publicLife:{...publicLife,image:score(publicLife.image+image),directors:score(publicLife.directors+directors),
   ...recordAudience(publicLife,score(publicLife.followers+followers,FIELD_BALANCE.followersCap),'clube')},
  money:c.money-availableFine,finance:availableFine?financeMovement(c,'Multa disciplinar do clube',-availableFine,{season:f.season}):c.finance,
  marketValue:c.marketValue?Math.min(FIELD_BALANCE.marketCap,Math.round(c.marketValue*(1+value))):undefined,
 },stories,details:details.join(' ')}
}


const matchEffectKeys=['locker','fans','coach','market','publicImage','directors','followers','cash','preparation','mental','discipline']
export function fieldMatchEffectText(result:Pick<Result,'line'>&{press?:PressMeta}){
 if(!result.line.some(l=>l.fieldAction||l.setPiece))return ''
 const stats=(result.press?.impacts??[]).filter(i=>matchEffectKeys.includes(i.key))
  .sort((a,b)=>matchEffectKeys.indexOf(a.key)-matchEffectKeys.indexOf(b.key))
 const value=(n:number,unit:string)=>unit==='R$'?transferMoney(n,'Brasil'):n.toLocaleString('pt-BR')
 return stats.length?'Efeito da partida: '+stats.slice(0,4).map(i=>i.label+' '+value(i.before,i.unit)+' → '+value(i.after,i.unit)).join(' · ')+'.':''
}
