import type { Fixture,MatchLine } from './matches.ts'
import type { PhotoScene } from './career-visuals'

type Credit = 'gol'|'assistencia'|'time'
type PlayRow = readonly [
 id:string, label:string, detail:string, photo:PhotoScene, credit:Credit, attack:number, danger:number,
 success:string, missed:string,
]

function definePlay<const R extends readonly PlayRow[]>(id:string,title:string,onField:string,onBench:string,rows:R){
 return {
  id,title,onField,onBench,
  options:rows.map(([id,label,detail,photo,credit,attack,danger,success,missed])=>
   ({id:id as R[number][0],label,detail,photo,credit,attack,danger,success,missed})),
 }
}

const breakaway=definePlay('contra-ataque','Dois contra um',
 'Você carrega a bola no contra-ataque. Um defensor fecha seu ângulo e seu companheiro passa livre pelo lado.',
 'Seu time sai em dois contra um. Qual decisão você recomenda para quem está com a bola?',[
 ['finalizar-no-dois-contra-um','Bater cruzado antes do bote','Você tenta resolver sem passar. Se o defensor bloquear, pode sobrar espaço para o contra-ataque.','jogo-finalizacao','gol',.13,.30,'encontrou o canto no dois contra um.','bateu cruzado, mas a finalização não entrou.'],
 ['servir-no-dois-contra-um','Rolar para o companheiro livre','Ele finaliza de um ângulo melhor. Se marcar, a assistência é sua.','jogo-passe','assistencia',.18,.22,'serviu o companheiro livre, que finalizou para a rede.','rolou para o companheiro, mas a finalização não entrou.'],
 ['atrair-no-dois-contra-um','Atrair o marcador e esperar a ultrapassagem','A jogada ganha apoio, mas dá tempo para a defesa adversária voltar.','profissional-prancheta','time',.09,.105,'envolveu a defesa com a ultrapassagem e concluiu para o gol.','atraiu a marcação, mas a defesa se recompôs antes da finalização.'],
 ] as const)

const flank=definePlay('corredor','A defesa abriu o corredor',
 'Você recebeu pelo lado da área. A linha de fundo está aberta, mas o zagueiro se aproxima.',
 'Seu time ganhou espaço pelo lado da área. Qual jogada você recomenda?',[
 ['puxar-para-dentro','Cortar para dentro e bater','O corte cria ângulo para finalizar. Se perder a bola no duelo, sobra campo para o rival.','jogo-finalizacao','gol',.12,.31,'cortou para dentro e encontrou a rede.','cortou para dentro, mas não conseguiu converter.'],
 ['passe-rasteiro','Chegar à linha de fundo e cruzar rasteiro','Busque quem chega de frente para o gol, com chance de assistência.','jogo-passe','assistencia',.16,.22,'achou um companheiro livre com o passe rasteiro.','cruzou rasteiro, mas a defesa cortou o passe.'],
 ['virar-corredor','Inverter para o lado oposto','O time mantém a posse e pode pegar a defesa fora de posição, mas abre mão do chute imediato.','profissional-prancheta','time',.085,.10,'inverteu o jogo e marcou pelo lado oposto.','inverteu o jogo, mas não conseguiu finalizar.'],
 ] as const)

const chase=definePlay('buscar-resultado','É hora de buscar o resultado',
 'O time está atrás e o adversário fecha a área. Você recebe de frente para a última linha.',
 'Seu time está atrás e o adversário fecha a área. Qual saída você recomenda?',[
 ['chute-na-entrada','Dominar e bater na entrada da área','O chute é imediato, mas você precisa encontrar espaço entre os marcadores.','jogo-finalizacao','gol',.15,.32,'achou espaço para bater e marcou.','bateu entre os defensores, mas não marcou.'],
 ['enfiada-ultima-linha','Enfiar a bola nas costas da zaga','O passe deixa quem se infiltra diante do goleiro se superar a marcação.','jogo-passe','assistencia',.16,.31,'furou a linha com o passe e o companheiro marcou.','tentou a enfiada, mas a defesa leu o passe.'],
 ['abrir-e-recriar','Abrir na ponta para criar outro ataque','A posse fica menos exposta, embora o adversário ganhe tempo para se fechar.','profissional-prancheta','time',.08,.12,'usou a ponta para recomeçar a jogada e marcou.','abriu na ponta, mas o time não achou uma finalização.'],
 ] as const)

const protect=definePlay('vantagem','A vantagem ainda não está garantida',
 'Seu time está na frente, mas o adversário deixou espaços ao subir. Você domina no campo de ataque.',
 'Seu time está na frente e tem a bola no ataque. Vale administrar ou tentar ampliar?',[
 ['levar-a-bandeira','Proteger a bola perto da bandeirinha','Consome tempo e é a opção que menos expõe o time. O gol fica menos provável.','jogo-defesa','time',.025,.067,'protegeu a bola, achou um passe de retorno e ampliou.','segurou a bola na bandeirinha sem finalizar.'],
 ['recuar-e-circular','Tocar para trás e fazer o time circular','Evita o duelo individual, mas o rival pode subir a marcação sobre a saída de bola.','profissional-prancheta','time',.055,.12,'circulou a bola, avançou novamente e marcou.','girou a posse sem transformar a jogada em gol.'],
 ['buscar-o-gol-de-seguranca','Atacar o espaço para tentar ampliar','Pode matar o jogo com mais um gol. Se a bola ficar com o rival, o time perde proteção.','jogo-finalizacao','gol',.16,.31,'aproveitou o espaço e ampliou a vantagem.','tentou ampliar, mas a finalização não entrou.'],
 ] as const)

const track=definePlay('transicao','Fechar o contra-ataque',
 'O rival roubou a bola e sai com espaço. Você está voltando e pode escolher onde interromper a jogada.',
 'O rival roubou a bola e sai com espaço. Qual ajuste você recomenda ao time?',[
 ['dar-o-bote','Dar o bote no portador','Roubar a bola cedo pode devolver o ataque. Se errar o tempo, o rival passa livre.','jogo-defesa','time',.095,.28,'recuperou a bola e marcou no contra-ataque.','tentou dar o bote para recuperar a bola.'],
 ['fechar-o-passe-central','Fechar a linha de passe pelo meio','Protege a área e empurra o rival para fora, sem arriscar um duelo imediato.','jogo-defesa','time',.04,.084,'fechou o meio, recuperou a posse e marcou no contra-ataque.','fechou o passe pelo meio e atrasou a transição.'],
 ['dobrar-marcacao','Chamar ajuda e dobrar a marcação','Dificulta o avanço pelo lado da bola, mas pode deixar livre o lado oposto.','coach-talk','time',.068,.17,'recuperou a bola com ajuda e marcou na transição seguinte.','dobrou a marcação para interromper a subida do rival.'],
 ] as const)

const keeper=definePlay('goleiro','Bola alta na sua área',
 'O cruzamento viaja para a pequena área. Você decide se sai da meta ou espera pela finalização.',
 'O rival levantou a bola na área. Você não está no lance: qual instrução recomenda ao goleiro?',[
 ['sair-no-cruzamento','Sair para interceptar o cruzamento','Corta a jogada cedo, mas errar o tempo da saída deixa a meta exposta.','jogo-cruzamento','time',.06,.21,'cortou o cruzamento e puxou o contra-ataque do gol.','tentou cortar o cruzamento antes do cabeceio.'],
 ['guardar-a-linha','Ficar na linha e reagir à cabeçada','Protege a meta e preserva o posicionamento; a defesa precisa disputar a primeira bola.','training','time',.04,.105,'segurou a pressão e marcou no ataque seguinte.','protegeu a meta enquanto a defesa disputava a primeira bola.'],
 ['organizar-e-proteger','Comandar a defesa e cobrir o primeiro poste','Ajuda a orientar a marcação sem arriscar uma saída completa.','coach-talk','time',.05,.135,'interrompeu a jogada e marcou na transição.','organizou a defesa para cobrir o primeiro poste.'],
 ] as const)

const rebound=definePlay('rebote','O goleiro deu rebote',
 'A defesa corta o primeiro chute, mas a bola sobra antes de chegar à entrada da área. Seu companheiro se aproxima livre, enquanto o goleiro levanta.',
 'A bola sobra depois de uma defesa do goleiro. Qual jogada você recomenda?',[
 ['pegar-o-rebote-de-primeira','Pegar o rebote de primeira','Tente pegar o goleiro desequilibrado. Um chute apressado pode sair sem direção.','jogo-finalizacao','gol',.20,.34,'pegou o rebote de primeira e marcou.','pegou o rebote de primeira, mas não acertou o alvo.'],
 ['rolar-o-rebote','Rolar de lado e limpar o chute','O colega chega melhor posicionado. Você leva a assistência se ele converter.','jogo-passe','assistencia',.20,.23,'rolou de lado; o companheiro chutou para a rede.','rolou de lado, mas a defesa bloqueou o chute.'],
 ['prender-e-reabrir','Prender a bola e chamar a ponta','Preserva a posse, mas deixa o goleiro e a defesa se reorganizarem.','jogo-defesa','time',.068,.11,'reteve a bola, usou a ponta e marcou na segunda tentativa.','segurou a bola e abriu na ponta, mas não finalizou.'],
 ] as const)

const cross=definePlay('cruzamento-cedo','Há espaço para cruzar antes do bote',
 'Você recebeu no corredor e o atacante atravessa a área. O lateral ainda não chegou; o primeiro zagueiro cobre a bola rasteira.',
 'Seu time ganha o corredor. Você recomenda cruzar agora ou esperar mais apoio?',[
 ['cruzar-antes-do-bote','Levantar a bola no segundo poste','Dá tempo ao atacante de atacar o espaço. Se ele converter, o cruzamento conta como assistência.','jogo-cruzamento','assistencia',.18,.21,'cruzou no segundo poste e o companheiro marcou.','cruzou no segundo poste, mas a bola passou sem desvio.'],
 ['chutar-angulo-fechado','Apostar no primeiro poste','O goleiro espera o cruzamento. Dá para surpreender, mas o ângulo do chute é apertado.','jogo-finalizacao','gol',.115,.31,'surpreendeu o goleiro no primeiro poste e marcou.','tentou o primeiro poste, mas o goleiro não deixou passar.'],
 ['apoiar-quem-vem-de-tras','Apoiar quem vem de trás','Atrai uma segunda opção e evita perder a bola na lateral, mas o rival pode fechar a área.','jogo-passe','time',.076,.104,'usou o apoio por trás e marcou na jogada seguinte.','valorizou a posse, mas a defesa cortou a segunda jogada.'],
 ] as const)

const closeBox=definePlay('fechar-a-area','O rival carregou para dentro',
 'O adversário leva a bola da ponta para a entrada da área. Você corre por trás da linha da bola e vê outro atacante aguardando o passe.',
 'O adversário leva a bola para a entrada da área. Qual ajuste você recomenda?',[
 ['travar-o-chute','Encostar para travar o chute','Fica mais perto para bloquear. Se o rival tirar a bola do seu alcance, abre o chute.','jogo-defesa','time',.086,.25,'travou o chute e marcou após o contra-ataque.','tentou travar o chute na entrada da área.'],
 ['cobrir-o-passe-da-area','Cobrir o passe para dentro da área','Impede a tabela no meio e obriga o rival a decidir de fora, sem tomar um bote arriscado.','jogo-defesa','time',.037,.093,'fechou o passe central e marcou na recuperação seguinte.','cobriu a linha de passe dentro da área.'],
 ['recompor-com-o-zagueiro','Recompor a linha com o zagueiro','Mantém dois jogadores para reagir. Deixa o rival progredir até a frente da primeira linha.','coach-talk','time',.051,.123,'recompôs a linha e marcou após recuperar a bola.','recompôs o setor para não abrir mais espaços.'],
 ] as const)

export const rapidPlays=[breakaway,flank,chase,protect,track,keeper,rebound,cross,closeBox] as const
type RapidPlay=typeof rapidPlays[number]
export type RapidPlayAction=RapidPlay['options'][number]['id']
const options=rapidPlays.flatMap<RapidPlay['options'][number]>(play=>play.options)
const rapidOptionById=new Map(options.map(option=>[option.id,option]))
export const rapidPlayOption=(id:RapidPlayAction)=>rapidOptionById.get(id)!
export function rapidPlaySalt(id:RapidPlayAction):number {
 // A finalização e a reação adversária são simuladas pela rota escolhida.
 // Recarga não muda a rota, e partidas automáticas conservam a semente antiga.
 let hash=0x6cf3dd17
 for(const char of id)hash=Math.imul(hash^char.charCodeAt(0),16777619)
 return hash
}
export const isRapidPlayAction=(id:unknown):id is RapidPlayAction=>
 typeof id==='string'&&rapidOptionById.has(id as RapidPlayAction)

// One shared draw per fixture, not a new draw on rerender or after reload.
export function rapidPlayVariant(f:Fixture) {
 return ((f.seed^Math.imul(f.season,2654435761)^Math.imul(f.moment+1,1597334677))>>>0)%12
}
export function rapidPlayScene(f:Fixture,goalkeeper:boolean):RapidPlay{
 if(goalkeeper)return keeper
 const slot=rapidPlayVariant(f)
 if(f.scoreUs>f.scoreThem&&f.moment===2)return [protect,track,protect,closeBox][slot%4]
 if(f.scoreUs<f.scoreThem&&f.moment===2)return [chase,flank,breakaway,rebound,cross,rebound][slot%6]
 return f.moment===2?[breakaway,flank,track,rebound,cross,closeBox][slot%6]:
  [breakaway,flank,track][slot%3]
}
export function validRapidPlayAt(f:Fixture,choice:RapidPlayAction):boolean{
 const goalkeeping=keeper.options.some(option=>option.id===choice)
 return !f.distanceScenario&&(f.moment===1||f.moment===2)&&
  rapidPlayScene(f,goalkeeping).options.some(option=>option.id===choice)
}
export function rapidPlayAttempt(choice:RapidPlayAction,f:Fixture,talent:number,mental:number,physical:number,
 inAction:boolean,pressure:number){
 const option=rapidPlayOption(choice)
 const individual=inAction&&option.credit!=='time'
 // A tactical instruction from the bench belongs to the team, not the athlete’s ratings.
 const ability=inAction?talent:55,reading=inAction?mental:55,energy=inAction?physical:55
 const threat=option.credit==='gol'?ability/570+reading/1700:
  option.credit==='assistencia'?ability/880+reading/800:reading/1240+energy/3000
 return {
  attack:option.attack+(individual?threat:Math.min(.12,threat))-f.opponentTier*.012-(individual&&option.credit==='gol'?pressure:0),
  danger:option.danger+f.opponentTier*.012-(inAction&&option.credit==='time'?Math.min(.07,mental/1400):0),
 }
}
export function rapidPlayLine(choice:RapidPlayAction,minute:number,attack:boolean,danger:boolean,inAction:boolean):MatchLine{
 const option=rapidPlayOption(choice)
 const shot=option.credit==='gol',pass=option.credit==='assistencia'
 const defensive=track.options.some(o=>o.id===choice)||keeper.options.some(o=>o.id===choice)||closeBox.options.some(o=>o.id===choice)
 const subject=inAction&&(shot||pass||defensive)?'Você':'Seu time'
 const keeperShot=choice==='guardar-a-linha'&&inAction&&!attack?(danger?'conceded':'saved'):undefined
 // Team goals from defensive recoveries are never attributed to the athlete.
 const text=attack?(defensive?'GOL do time! '+(subject==='Você'?'Você '+option.success.split(' e ')[0]+'. Seu time marcou na sequência.':'Seu time '+option.success):
  'GOL! '+subject+' '+option.success):subject+' '+option.missed+
  (defensive?(danger?' O rival aproveitou o espaço.':' A defesa resistiu à pressão.'):
   !shot&&!pass&&!option.missed.includes('gol')?' O lance não terminou em gol.':'')
 return {minute,text:keeperShot==='saved'?'Você defendeu a cabeçada na linha do gol.':
   keeperShot==='conceded'?'Você ficou na linha, mas não alcançou a cabeçada.':text,
  rapidPlay:choice,kind:attack?'goal':defensive&&!danger?'save':'chance',...(keeperShot?{keeperShot}:{}),
  ...(attack?{scorer:shot&&inAction?'athlete':'teammate',...(pass&&inAction?{assisted:true as const}:{})}:{})}
}

/** Só chama de decisivo o gol mostrado que deu a vantagem final, sem atribuição indireta. */
export function rapidDecisiveSummary(before:Fixture,minute:number,result:{scoreUs:number;scoreThem:number;line:MatchLine[]}):string {
 const shot=result.line.find(l=>l.minute===minute&&l.kind==='goal'&&l.scorer!=='opponent')
 if(!shot)return ''
 const ownGoals=result.line.filter(l=>l.kind==='goal'&&l.scorer!=='opponent')
 const latest=ownGoals.at(-1)
 if(shot===latest&&result.scoreUs===result.scoreThem+1&&before.scoreUs===before.scoreThem){
  return shot.scorer==='athlete'?'Seu gol decidiu a vitória.':shot.assisted?'Sua assistência criou o gol da vitória.':
   'Foi o gol da vitória do time, sem gol ou assistência sua.'
 }
 if(shot===latest&&result.scoreUs===result.scoreThem&&before.scoreUs+1===before.scoreThem&&
   !result.line.some(l=>l.minute>minute&&l.kind==='goal')){
  return shot.scorer==='athlete'?'Seu gol garantiu o empate.':shot.assisted?'Sua assistência criou o gol do empate.':
   'Foi o gol do empate do time, sem gol ou assistência sua.'
 }
 return ''
}
