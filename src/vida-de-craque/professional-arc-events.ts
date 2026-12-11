import type {Choice,Career} from './engine.ts'
import type {LifeChoice,LifeEvent,LifeEffects} from './life-events.ts'
import {marketOpenForProfessional} from './career-chronology.ts'
import {contractOfficeBlock} from './contract-exit.ts'
import {clubById,clubByName} from './clubs.ts'
import {roundTransferQuote,transferMoney} from './transfer-currency.ts'
import {FIELD_BALANCE,isOfficialKicker,wearsTen} from './field-career.ts'
import {CAREER_BALANCE} from './career-balance.ts'

export const PROFESSIONAL_ARC_KINDS=['raise','exit','bench','captain','coach','rival','reconcileCoach','reconcileRival','course','club'] as const
export type ProfessionalArcKind=typeof PROFESSIONAL_ARC_KINDS[number]
type OfficeAction='raiseData'|'raiseFirm'|'raiseDefer'|'acceptCounter'|'rejectCounter'|'exitPush'|'benchDemand'|'coachOpen'|'coachResolve'|'rivalOpen'|'rivalResolve'|'shirtTen'|'officialKicker'|'mentorYoung'
export type OfficeEffect={action?:OfficeAction;directors?:number;plan?:Choice['footballPlan']}
export type CareerOffice={
 lastRaiseSeason?:number
 retryRaiseAfterStep?:number
 counter?:{club:string;season:number;monthly:number}
 coachConflict?:number
 rivalConflict?:number
}
type OfficeEvent=LifeEvent&{arc:ProfessionalArcKind}
const p=(id:string,label:string,detail:string,impacts:LifeEffects,extra:Omit<LifeChoice,'id'|'label'|'detail'|'impacts'>={}):LifeChoice=>({id,label,detail,impacts,...extra})
const e=(id:string,arc:ProfessionalArcKind,person:LifeEvent['person'],title:string,description:string,choices:LifeChoice[],when?:LifeEvent['when']):OfficeEvent=>
 ({id:'pro-arc-'+id,arc,person,title,description,choices,when,set:'marcos',kind:'profissional'})
const B=CAREER_BALANCE.professionalArc

export const PROFESSIONAL_ARC_EVENTS:readonly OfficeEvent[]=[
 e('salario','raise','agent','Uma nova conversa sobre salário',
  '{agent} reuniu os números do seu contrato e da última passagem pelo campo. A diretoria pode aceitar o pedido, oferecer menos ou manter o acordo atual.',
  [
   p('dados','Pedir aumento com os números','Seu representante usa minutos, rendimento e a relação com a diretoria para defender o pedido.',{mental:-2,discipline:2},{office:{action:'raiseData'},relation:4,tags:['professional']}),
   p('firme','Pedir um reajuste maior','A exigência sobe. Mesmo sem acordo, a diretoria vai saber que você está insatisfeito.',{morale:3,mental:-4},{office:{action:'raiseFirm',directors:-4},relation:-1,tags:['risk']}),
   p('agora-nao','Manter o contrato nesta temporada','Você não muda o salário e conserva a relação com o clube. A próxima revisão fica para a próxima temporada.',{mental:3,morale:-3},{office:{action:'raiseDefer',directors:2},relation:1}),
  ]),
 e('sair-reuniao','exit','agent','A diretoria não quer colocar você no mercado',
  '{agent} conseguiu uma reunião. Pressionar pode gerar desgaste e uma multa interna por abandonar a concentração, mas não muda de clube sem a sua confirmação.',
  [
   p('pressao','Forçar a saída e abandonar a concentração','O clube aplica uma multa contratual. A torcida e a diretoria reagem, mas seu representante abre conversas.',{morale:5,coach:-8,fans:-7,discipline:-4},{office:{action:'exitPush',directors:-14},action:'requestExit',relation:3,tags:['unstable','risk'],news:'Atleta pressiona a diretoria por transferência'}),
   p('particular','Pedir transferência em particular','O representante consulta o mercado. Você continua se apresentando ao clube enquanto espera.',{mental:3,morale:-3,coach:-3},{office:{directors:-4},action:'requestExit',relation:4,tags:['professional']}),
   p('cumprir','Cumprir o contrato por enquanto','Você protege a relação com o clube e perde a chance de acelerar a mudança.',{coach:4,morale:-4,discipline:3},{office:{directors:5},relation:-2,tags:['professional']}),
  ]),
 e('banco-sequencia','bench','coach','O técnico quer colocar você no banco',
  '{coach} planeja deixar você entre os reservas na próxima rodada. A sua resposta pode render um teste real pela vaga ou custar espaço na escalação.',
  [
   p('nao','Recusar o banco e cobrar um teste pela vaga','Seu preparo e sua relação com a comissão vão decidir se você ganha um teste ou fica afastado da disputa.',{morale:5,mental:-3},{office:{action:'benchDemand',directors:-2},relation:-3,tags:['risk']}),
   p('minutos','Aceitar agora e combinar minutos de rodagem','Você mantém a ponte com a comissão e aumenta o ritmo aos poucos, sem garantia de vaga.',{coach:5,form:3,morale:-4},{office:{plan:'ritmo'},relation:5,tags:['professional']}),
   p('emprestimo','Pedir empréstimo para jogar','Seu representante busca minutos em outro clube. Você ainda precisa aceitar uma proposta.',{coach:-3,morale:4,adaptation:-2},{action:'requestLoan',office:{directors:-2},relation:-2,tags:['professional']}),
  ]),
 e('capitao-pacto','captain','coach','O vestiário precisa de um novo capitão',
  '{coach} quer oferecer a você a braçadeira. O grupo espera que o capitão fale nos momentos difíceis e ajude quem tem menos espaço.',
  [
   p('sim','Aceitar e representar o elenco','Conta como experiência de capitania para o pós-carreira. Reuniões e cobranças ocupam parte da sua folga.',{coach:6,fans:4,morale:4,mental:-5,condition:-3},{office:{directors:5},action:'acceptCaptaincy',relation:8,tags:['leadership','promise'],news:'Elenco ganha novo capitão no clube'}),
   p('nao','Recusar e indicar outro líder','Você protege a preparação individual, mas deixa passar a capitania neste clube.',{mental:6,condition:4,coach:-5,fans:-2},{office:{directors:-2},action:'declineCaptaincy',relation:-4,tags:['professional']}),
  ]),
 e('tecnico-video','coach','coach','A crítica do técnico no telão',
  '{coach} interrompe o vídeo e aponta um erro seu na frente de todos. Você discorda da cobrança e pode reagir ali ou guardar a conversa.',
  [
   p('enfrentar','Contestar na frente do time','Parte do elenco compra sua versão, mas o atrito fica aberto para a próxima temporada.',{coach:-10,morale:5,friendships:3,discipline:-3},{office:{action:'coachOpen',directors:-3},relation:-12,tags:['coachConflict','unstable']}),
   p('critica','Responder em particular','Você explica seu ponto longe do grupo. A confiança melhora, mas a conversa custa energia.',{coach:5,morale:-3,mental:-2,discipline:4},{relation:7,tags:['professional']}),
   p('provar','Levar as imagens para a próxima sessão','Você se dedica a provar seu ponto pelo treino, mas o problema pessoal fica pendente.',{training:6,form:3,coach:-3,condition:-4},{office:{action:'coachOpen'},relation:-4,tags:['coachConflict']}),
  ]),
 e('rival-grupo','rival','rival','O print atravessou o vestiário',
  '{rival} criticou seu posicionamento no grupo de jogadores. A mensagem virou assunto no treino e agora todos esperam sua reação.',
  [
   p('grupo','Rebater no grupo','Você marca posição, mas divide os colegas. A rivalidade continuará se nada for resolvido.',{morale:4,friendships:-8,coach:-3,mental:-3},{office:{action:'rivalOpen'},relation:-12,tags:['rivalConflict','unstable']}),
   p('privado','Conversar a sós e fechar o assunto','O elenco não precisa escolher um lado, mas você aceita ouvir críticas difíceis.',{friendships:6,mental:-3,morale:-2,coach:3},{relation:8,tags:['leadership','professional']}),
   p('campo','Concentrar-se em disputar a vaga no campo','Você ganha foco e prepara melhor a próxima rodada, mas a rivalidade continua.',{form:5,training:4,friendships:-4},{office:{action:'rivalOpen'},relation:-5,tags:['rivalConflict','professional']}),
  ]),
 e('tecnico-mediacao','reconcileCoach','coach','O auxiliar propõe uma trégua',
  'O atrito da temporada passada ainda pesa entre você e {coach}. O auxiliar oferece intermediar uma conversa antes do coletivo.',
  [
   p('olho-no-olho','Fazer as pazes e definir limites','A confiança volta a subir, mas você assume uma parte da responsabilidade na frente do auxiliar.',{coach:9,discipline:4,mental:-2},{office:{action:'coachResolve',directors:4},relation:11,tags:['professional','leadership']}),
   p('manter','Manter a cobrança por explicações','Você preserva sua posição. O conflito continua e pode esfriar as chances nos próximos jogos.',{coach:-6,morale:5,form:-3},{office:{action:'coachOpen',directors:-5},relation:-6,tags:['coachConflict','risk']}),
  ]),
 e('tecnico-treino','reconcileCoach','coach','O técnico pede um acordo para a nova temporada',
  '{coach} reconhece que a conversa do ano passado ficou mal resolvida. Propõe combinar, em particular, como vai cobrar os erros durante o treino.',
  [
   p('acordo','Combinar um jeito novo de conversar','Vocês encerram a briga e a comissão volta a confiar em você. As avaliações ficam mais frequentes.',{coach:8,training:4,mental:-3},{office:{action:'coachResolve',directors:3},relation:10,tags:['professional']}),
   p('diretoria','Pedir uma reunião com a diretoria','Você leva sua versão à gestão, mas volta a abrir a ferida com a comissão.',{coach:-7,morale:4,discipline:-2},{office:{action:'coachOpen',directors:-3},relation:-7,tags:['coachConflict']}),
  ]),
 e('rival-dupla','reconcileRival','rival','A comissão escalou a dupla que não se fala',
  'A divergência com {rival} atravessou a temporada. A comissão quer os dois na mesma dupla do treino e precisa saber se vocês conseguem cooperar.',
  [
   p('acerto','Fazer as pazes e ensaiar a jogada juntos','O entrosamento melhora. Você divide o protagonismo e abre mão de parte do treino individual.',{friendships:8,coach:4,training:-3,morale:3},{office:{action:'rivalResolve',plan:'polivalencia'},relation:12,tags:['leadership','professional']}),
   p('apenas','Só cumprir a sessão, sem conversar','Você foca na própria técnica, mas o atrito continua no vestiário.',{training:5,friendships:-5,mental:-3},{office:{action:'rivalOpen'},relation:-5,tags:['rivalConflict']}),
  ]),
 e('rival-vestiario','reconcileRival','rival','Um acordo longe da arquibancada',
  '{rival} marca uma conversa antes de um treino fechado. A disputa pela vaga continua, mas dá para tirar os outros colegas da briga.',
  [
   p('acordo','Acertar as diferenças em particular','O clima da equipe melhora, embora você precise admitir que também exagerou.',{friendships:8,coach:3,morale:-2},{office:{action:'rivalResolve'},relation:10,tags:['leadership','professional']}),
   p('adiar','Adiar até ter espaço no time','Você guarda energia para o treino e preserva a reação para depois, mas a tensão aumenta.',{training:4,form:3,friendships:-4},{office:{action:'rivalOpen'},relation:-4,tags:['rivalConflict']}),
  ]),
 e('licenca-estadio','course','coach','Um curso no estádio vazio',
  '{coach} abre espaço para uma turma que analisa treinos da base na folga. O certificado conta para assumir uma equipe depois de se aposentar.',
  [
   p('estudar','Fazer esta etapa da formação','Você ganha uma etapa da formação e experiência de liderança. Cursos e deslocamento saem do bolso.',{training:4,condition:-3,mental:-2,discipline:4},{cashMonths:-.10,coachCourses:1,relation:4,tags:['leadership','professional']}),
   p('guardar','Guardar a folga para recuperar o físico','Você preserva a condição, mas não avança no curso de treinador.',{condition:6,family:3,training:-3},{relation:-1,tags:['support']}),
  ],{minAge:25,minCourses:0,maxCourses:0}),
 e('licenca-academia','course','coach','A prova prática da comissão',
  'Com uma etapa da formação concluída, {coach} oferece uma tarde para montar e orientar o treino de uma equipe jovem.',
  [
   p('grupo','Concluir a etapa prática com a base','O certificado fica completo e você aprende com o grupo, em troca de dinheiro e preparo individual.',{training:5,condition:-4,family:-2,discipline:4},{cashMonths:-.12,coachCourses:1,relation:5,tags:['leadership','professional']}),
   p('adiar','Descansar para competir na rodada','Você protege o próximo jogo. A formação para o pós-carreira permanece incompleta.',{condition:5,form:3,training:-3},{relation:-2,tags:['professional']}),
  ],{minAge:28,minCourses:1,maxCourses:1}),
 e('camisa-dez','club','coach','A camisa 10 ficou livre',
  'Depois da saída do antigo dono, {coach} chama você para falar do número 10. A camisa aumenta o peso de cada partida aos olhos do clube e da imprensa.',
  [
   p('assumir','Pedir a camisa 10','Você passa a usar o número 10 no clube. A atenção aumenta seu valor; derrotas trazem cobrança extra.',{morale:5,image:4,fans:4,mental:-4},{office:{action:'shirtTen',directors:2},relation:3,tags:['leadership'],news:'Clube confirma seu novo camisa 10'}),
   p('recusar','Manter meu número','Você reduz a cobrança e preserva o foco, mas abre mão da vitrine da 10.',{mental:4,form:2,morale:-2},{office:{directors:-1},relation:1,tags:['professional']}),
  ]),
 e('bola-parada','club','coach','Quem vai cobrar as bolas paradas?',
  '{coach} está fechando a ordem para faltas diretas e pênaltis. Depois da sua sequência em campo, o clube oferece a primeira cobrança a você.',
  [
   p('assumir','Assumir pênaltis e faltas','A comissão coloca você na primeira posição. A responsabilidade aumenta e as cobranças terão resultado e repercussão próprios.',{coach:4,training:3,morale:4,condition:-3},{office:{action:'officialKicker',directors:3},relation:4,tags:['leadership'],news:'Comissão define novo cobrador oficial de pênaltis e faltas'}),
   p('ceder','Deixar as cobranças com o companheiro','Você respeita a divisão do grupo e preserva energia, mas abre mão da primeira cobrança.',{mental:3,friendships:4,morale:-2},{office:{directors:-1},relation:1,tags:['professional']}),
  ]),
 e('jovem-vestiario','club','rival','O garoto da base ficou sozinho no vestiário',
  'Depois de um erro no treino, um atleta recém-promovido recebe cobranças duras. {rival} quer endurecer; você pode intervir ou seguir sua rotina.',
  [
   p('mentoria','Ajudar o jovem a rever a jogada','O grupo nota sua postura; você abre mão de parte da recuperação para apoiar o garoto.',{friendships:6,coach:3,morale:3,condition:-3},{office:{action:'mentorYoung',directors:2},relation:4,tags:['leadership','support']}),
   p('grupo','Conduzir uma conversa com o grupo','Você divide a responsabilidade e ganha voz, mas precisa abrir espaço na agenda de treino.',{friendships:5,mental:-3,form:-2,fans:2},{office:{action:'mentorYoung',directors:3},relation:2,tags:['leadership']}),
   p('briga','Bater boca no vestiário','A discussão divide o elenco. Alguns aprovam a cobrança; a comissão não gosta da exposição.',{coach:-5,friendships:-6,morale:3,discipline:-4},{office:{action:'rivalOpen',directors:-2},relation:-8,tags:['rivalConflict','unstable']}),
  ]),
 e('capt-lista','club','agent','O bônus tem uma regra escondida',
  '{agent} descobriu que o clube só paga o bônus projetado se você atingir a meta de minutos. Você pode pedir transparência antes de planejar seu ano.',
  [
   p('documento','Solicitar a regra por escrito','O orçamento fica mais previsível; a diretoria percebe que você vai cobrar cada termo.',{mental:3,discipline:5,morale:-2},{office:{directors:-2},relation:5,tags:['professional','saved']}),
   p('grupo','Explicar a cláusula aos colegas','Você ajuda o elenco a ler propostas, mas passa a ser cobrado por quem negocia os acordos.',{friendships:6,mental:-3,coach:-2},{office:{directors:-4},relation:2,tags:['leadership','support']}),
   p('preservar','Deixar o representante tratar do assunto','Você guarda tempo para o CT, mas fica com menos controle sobre o orçamento.',{training:4,mental:-3},{office:{directors:2},relation:3,tags:['professional']}),
  ]),
 e('capt-microfone','club','coach','Uma entrevista em nome do elenco',
  'O clube procura alguém para explicar uma derrota sem expor colegas. {coach} oferece o microfone a você, mesmo sem exigir que aceite.',
  [
   p('equipe','Falar pela equipe e assumir a sua parte','Você ganha experiência de liderança e credibilidade, mas a pressão fica nas suas costas.',{fans:5,mental:-5,image:4},{office:{directors:5},relation:5,tags:['leadership','media']}),
   p('sala','Pedir para conversar primeiro no vestiário','Você aproxima os colegas e preserva a conversa interna, mas a torcida fica sem resposta imediata.',{friendships:6,fans:-4,mental:2},{office:{directors:1},relation:2,tags:['leadership']}),
  ],{minAge:22}),
]
export const RAISE_COUNTER=e('salario-contraproposta','club','agent','A diretoria trouxe uma contraproposta',
 'O clube apresentou um reajuste abaixo do pedido. O prazo do contrato e a multa continuam iguais.',
 [
  p('aceitar','Aceitar a contraproposta','O salário novo passa a valer no próximo pagamento do jogo.',{morale:4,mental:2},{office:{action:'acceptCounter',directors:4},relation:3,tags:['professional']}),
  p('recusar','Recusar e manter os termos atuais','Seu salário continua o mesmo. A direção sabe que não atendeu à sua expectativa.',{morale:-3,mental:3},{office:{action:'rejectCounter',directors:-3},relation:-1}),
 ])
export const RAISE_EVENT_ID='vida-ligada-pro-arc-salario'
const eventKinds=new Map<string,ProfessionalArcKind>(PROFESSIONAL_ARC_EVENTS.map(x=>['vida-ligada-'+x.id,x.arc]))
export const professionalMilestoneKind=(id:string)=>eventKinds.get(id)
export const professionalArcSeason=(c:Career)=>c.year+1
export const currentCounter=(c:Career)=>{
 const counter=c.life?.office?.counter
 return counter&&counter.club===c.club&&counter.season+B.counterLifetime>=professionalArcSeason(c)&&counter.monthly>(c.monthlySalary??0)?counter:undefined
}
export type ContractProgress={step:number;wait:number}
const cooldown=(c:Career,progress?:ContractProgress)=>{
 const office=c.life?.office
 return office?.lastRaiseSeason===professionalArcSeason(c)&&(!progress||office.retryRaiseAfterStep===undefined||progress.step<office.retryRaiseAfterStep)
}
export const localContractProgress=(c:Career):ContractProgress=>({step:c.phase,wait:1})
export function contractDeskBlock(c:Career,progress:ContractProgress=localContractProgress(c)){
 const block=contractOfficeBlock(c)
 if(block)return block
 if(!currentCounter(c)&&cooldown(c,progress)){
  const retry=c.life?.office?.retryRaiseAfterStep
  return retry!==undefined?'Pedido anterior recusado. Avance '+(retry-progress.step)+' '+(retry-progress.step===1?'etapa':'etapas')+' do calendário ou chegue à próxima temporada.':
   'Você já pediu um reajuste nesta temporada e concluiu a negociação.'
 }
}
const tenure=(c:Career)=>{
 let total=0
 for(const season of [...c.seasonHistory??[]].reverse()){
  if(season.club!==c.club)break
  total++
 }
 return total
}
export function professionalArcAllowed(c:Career,e:OfficeEvent){
 if(c.completed||!c.life||!marketOpenForProfessional(c)||c.age<B.contractAge)return false
 const o=c.life.office,season=professionalArcSeason(c),trust=c.coachTrust??50
 const overall=c.evolution?.seasonOverall??Math.round((c.stats.talento+c.stats.mental+c.stats.fisico)/3)
 if(e.id==='pro-arc-camisa-dez')return c.position!=='Goleiro'&&c.squadRole==='titular'&&trust>=FIELD_BALANCE.shirtTrust&&overall>=FIELD_BALANCE.shirtOverall&&!wearsTen(c)
 if(e.id==='pro-arc-bola-parada')return c.position!=='Goleiro'&&c.squadRole!=='reserva'&&!c.recovery&&trust>=52&&!isOfficialKicker(c)
 if(e.id==='pro-arc-jovem-vestiario')return c.age>=22&&!o?.rivalConflict
 switch(e.arc){
 case 'raise':return !!c.monthlySalary&&!c.loanParentClub&&!c.wageArrears&&!currentCounter(c)&&o?.lastRaiseSeason!==season
 case 'exit':return !c.loanParentClub&&!c.wageArrears&&(c.contractUntilSeason??season)>=season&&
  (tenure(c)>=B.moveTenure||trust<B.exitTrust||c.age>=B.exitAge)
 case 'bench':return c.squadRole==='reserva'||c.squadRole==='disputa'
 case 'captain':return c.age>=B.captainAge&&c.squadRole==='titular'&&c.captainClub!==c.club&&
  c.life.declinedCaptainClub!==c.club&&trust>=B.captainTrust&&c.life.metrics.discipline>=B.captainDiscipline
 case 'reconcileCoach':return !!o?.coachConflict&&o.coachConflict<season
 case 'reconcileRival':return !!o?.rivalConflict&&o.rivalConflict<season
 case 'coach':return !o?.coachConflict
 case 'rival':return !o?.rivalConflict
 default:return true
 }
}
export function validCareerOffice(x:unknown):x is CareerOffice{
 if(!x||typeof x!=='object')return false
 const o=x as CareerOffice
 const season=(n:unknown)=>n===undefined||Number.isInteger(n)&&Number(n)>=1&&Number(n)<=40
 return season(o.lastRaiseSeason)&&season(o.coachConflict)&&season(o.rivalConflict)&&
  (o.retryRaiseAfterStep===undefined||o.lastRaiseSeason!==undefined&&Number.isInteger(o.retryRaiseAfterStep)&&o.retryRaiseAfterStep>=1&&o.retryRaiseAfterStep<=100)&&
  (o.counter===undefined||!!o.counter&&typeof o.counter.club==='string'&&o.counter.club.length<=80&&!!o.counter.season&&season(o.counter.season)&&
    Number.isInteger(o.counter.monthly)&&o.counter.monthly>0&&o.counter.monthly<=CAREER_BALANCE.contracts.salaryMax)
}
const clubCountry=(c:Career)=>(clubById(c.clubId??'')??clubByName(c.club))?.country
export const professionalMoney=(c:Career,x:LifeChoice)=>x.office?.action==='exitPush'?
 -Math.min(Math.max(0,c.money),Math.round((c.monthlySalary??0)*B.exitFineSalaryShare)):0
export const professionalDirectorScore=(c:Career)=>c.publicLife?.directors??Math.round(((c.coachTrust??50)+(c.fanAffinity??50))/2)
function negotiate(c:Career,firm:boolean){
 const s=c.seasonHistory?.at(-1)
 const valid=s?.club===c.club?s:undefined
 const rating=valid?c.life?.seasonRatings[valid.season]?.rating??B.expectedRating:B.expectedRating
 const score=(c.coachTrust??50)*B.coachWeight+professionalDirectorScore(c)*B.directorWeight+
  Math.min(B.maxMinuteBonus,(valid?.minutes??0)/B.minutesPerPoint)+
  (rating-B.expectedRating)*B.ratingWeight+(c.squadRole==='titular'?B.starterBonus:0)+(valid?.champion?B.championBonus:0)-
  (firm?B.firmCost:0)
 const multiplier=score>=B.raiseAccept?'accepted':score>=B.raiseCounter?'counter':'rejected'
 const current=c.monthlySalary??0
 const max=Math.min(CAREER_BALANCE.contracts.salaryMax,Math.round(current*B.maxWageRatio))
 const proposed=multiplier==='accepted'?(firm?B.firmRate:B.standardRate):B.counterRate
 const salary=roundTransferQuote(current*(1+proposed),clubCountry(c),'monthly',{min:Math.min(current+1,max),max})
 const reason=(valid?'Minutos e desempenho da última temporada neste clube':'Ainda sem temporada completa no clube')+
  ' · Diretoria '+professionalDirectorScore(c)+'/100.'
 return {result:salary<=current?'rejected':multiplier,salary,reason} as const
}

export function settleProfessionalArc(before:Career,after:Career,choice:LifeChoice,roleAt:(trust:number,c:Career)=>Career['squadRole'],progress?:ContractProgress):{career:Career;detail?:string}{
 const effect=choice.office
 if(!effect||!after.life)return {career:after}
 const o:CareerOffice={...after.life.office}
 let career=after
 let detail: string|undefined
 let board=effect.directors??0
 const season=professionalArcSeason(before)
 const trust=(n:number)=>Math.max(0,Math.min(100,Math.round(n)))
 if(effect.plan)career={...career,footballPlan:effect.plan}
 switch(effect.action){
 case 'raiseDefer':o.lastRaiseSeason=season;o.retryRaiseAfterStep=undefined;detail='Você decidiu manter o salário atual. A próxima revisão fica para a próxima temporada.';break
 case 'raiseData':case 'raiseFirm':{
  if(cooldown(before,progress))break
  const {result,salary,reason}=negotiate(before,effect.action==='raiseFirm')
  o.lastRaiseSeason=season;o.counter=undefined;o.retryRaiseAfterStep=undefined
  const quoted=transferMoney(salary,'Brasil')+'/mês'
  if(result==='accepted'){
   career={...career,monthlySalary:salary};board+=3
   detail='Pedido aceito: '+transferMoney(before.monthlySalary??0,'Brasil')+' → '+quoted+'. O prazo e a multa não mudaram. '+reason
  }else if(result==='counter'){
   o.counter={club:before.club,season,monthly:salary}
   detail='A diretoria ofereceu '+quoted+'. Salário atual inalterado; aceite ou recuse em Contratos. '+reason
  }else{
   board-=2
   o.retryRaiseAfterStep=progress?progress.step+progress.wait:undefined
   detail='Pedido recusado. O salário continua '+transferMoney(before.monthlySalary??0,'Brasil')+'/mês. '+reason+(progress?' Você pode tentar de novo depois de avançar no calendário.':'')
  }
  break
 }
 case 'acceptCounter':case 'rejectCounter':{
  const counter=currentCounter(before)
  if(!counter)break
  o.counter=undefined;o.lastRaiseSeason=season
  if(effect.action==='acceptCounter'){
   career={...career,monthlySalary:counter.monthly}
   detail='Contraproposta aceita: '+transferMoney(before.monthlySalary??0,'Brasil')+' → '+transferMoney(counter.monthly,'Brasil')+'/mês. Prazo e multa preservados.'
  }else detail='Contraproposta recusada. Salário, prazo e multa atuais preservados.'
  break
 }
 case 'benchDemand':{
  const initial=before.coachTrust??50
  const qualified=initial>=B.benchTrust&&(before.life?.metrics.form??0)>=B.benchForm&&
   (before.life?.metrics.discipline??0)>=B.benchDiscipline&&!before.recovery
  const adjusted=trust((career.coachTrust??initial)+(qualified?B.benchTrustGain:-B.benchTrustLoss))
  const squadRole=roleAt(adjusted,career)
  career={...career,coachTrust:adjusted,squadRole,footballPlan:qualified?'ritmo':'minutos'}
  detail=qualified?'A comissão liberou um teste com mais minutos. Confiança '+initial+' → '+adjusted+'/100; '+
   (squadRole==='titular'?'você entrou no time titular.':squadRole==='disputa'?'você passou a disputar a vaga.':'a titularidade ainda não foi conquistada.'):
   'A comissão tirou você da disputa imediata pela vaga: os minutos serão controlados no próximo calendário. Confiança '+initial+' → '+adjusted+'/100.'
  if(!qualified)board-=3
  break
 }
 case 'exitPush':{
  const fine=-professionalMoney(before,choice)
  const rows=career.finance?.movements
  if(fine&&rows?.at(-1)?.amount===-fine&&career.finance)
   career={...career,finance:{...career.finance,movements:[...rows.slice(0,-1),{...rows.at(-1)!,label:'Multa por abandonar a concentração'}]}}
  detail=(fine?'Multa por deixar a concentração: '+transferMoney(fine,'Brasil')+'. ':'A multa não foi debitada porque não havia saldo. ')+
   'O representante pediu a abertura do mercado. Você continua no clube até aceitar uma proposta.'
  break
 }
 case 'shirtTen':{
  const field=career.fieldCareer??{}
  career={...career,fieldCareer:{...field,shirtClub:before.club,shirtEver:true},
   marketValue:Math.min(FIELD_BALANCE.marketCap,Math.round((career.marketValue??career.valueHistory?.at(-1)?.value??Math.max(5_000,(career.monthlySalary??2500)*72))*FIELD_BALANCE.shirtValue))}
  detail='O clube confirmou a camisa 10. A visibilidade valorizou seu passe; derrotas pesam mais na torcida e na imprensa.'
  break
 }
 case 'officialKicker':{
  const field=career.fieldCareer??{}
  career={...career,fieldCareer:{...field,kickerClub:before.club,kickerEver:true},
   sportingState:{...career.sportingState,freeKicks:'direta'}}
  detail='Você virou o cobrador oficial no clube. A comissão vai dar prioridade a você nas faltas diretas e nos pênaltis.'
  break
 }
 case 'mentorYoung':career={...career,fieldCareer:{...career.fieldCareer,leadership:Math.min(100,(career.fieldCareer?.leadership??0)+1)}};break
 case 'coachOpen':o.coachConflict=season;break
 case 'coachResolve':o.coachConflict=undefined;break
 case 'rivalOpen':o.rivalConflict=season;break
 case 'rivalResolve':o.rivalConflict=undefined;break
 }
 const life=career.life!
 return {career:{...career,life:{...life,office:o,metrics:{...life.metrics,coach:career.coachTrust??life.metrics.coach}},
  publicLife:board&&career.publicLife?{...career.publicLife,directors:trust(career.publicLife.directors+board)}:career.publicLife},detail}
}
