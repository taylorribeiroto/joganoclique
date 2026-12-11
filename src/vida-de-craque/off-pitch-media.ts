import type {Career,Choice,Event} from './engine.ts'
import type {HeadlineTopic} from './career-news-topics.ts'
import {varietyHash} from './career-variety.ts'
import {transferMoney} from './transfer-currency.ts'
import {VETERAN_LUXURY_SCENES,veteranLuxurySceneFits,type VeteranLuxuryScene} from './veteran-luxury-scenes.ts'
import {financeNetWorth} from './life-finance.ts'

const PREFIX='vida-extracampo-'
type Tier='local'|'nacional'|'internacional'
type Kind='social'|'debate'|'midia'|'luxo'
type Scene={
 id:string;kind:Kind;tier:Tier;title:string;context:string;
 publicLabel:string;publicResult:string;cooperativeLabel:string;cooperativeResult:string;
 trigger?:'press'|'spending'|'sport';adult?:true;luxury?:VeteranLuxuryScene
}
type MediaTerms={
 followers:number;image:number;heat:number;engagement:number;directors:number;sponsor:number;fame:number;mental:number;readiness:number;fans:number
}
type Slot='early'|'late'
type Option=Choice&{offPitch:{scene:string;slot:Slot;action:'public'|'cooperative'|'decline';terms:MediaTerms}}
type Input=Career
const social=(s:Omit<Scene,'kind'>):Scene=>({...s,kind:'social'})
const debate=(s:Omit<Scene,'kind'>):Scene=>({...s,kind:'debate'})
const media=(s:Omit<Scene,'kind'>):Scene=>({...s,kind:'midia'})

const scenes=[
 social({id:'rede-bairro',tier:'local',title:'As crianças precisam de uma quadra',context:'O projeto fictício Rede do Bairro perdeu parte do material de treino. A coordenação sugeriu uma arrecadação aberta ou uma visita sem câmeras.',
  publicLabel:'Bancar material e abrir a arrecadação',publicResult:'O atleta repôs material esportivo e abriu uma arrecadação pública para a quadra do bairro.',
  cooperativeLabel:'Dar uma oficina sem câmeras',cooperativeResult:'Você reservou parte da tarde para uma oficina sem imprensa. O projeto respeitou seu pedido de discrição.'}),
 social({id:'cesta-solidaria',tier:'local',title:'Uma manhã no centro comunitário',context:'O Centro Comunitário Horizonte, fictício, está distribuindo cestas. Os organizadores pediram divulgação e ajuda no transporte.',
  publicLabel:'Custear a entrega e divulgar a ação',publicResult:'O jogador custeou a entrega de cestas e divulgou a campanha comunitária.',
  cooperativeLabel:'Separar as cestas como voluntário',cooperativeResult:'Você ajudou na preparação sem usar sua imagem na campanha.'}),
 social({id:'visita-leitura',tier:'local',title:'Leitura depois da aula',context:'Uma biblioteca comunitária prepara atividades depois da aula. A equipe perguntou se você pode equipar a sala de leitura ou só ajudar como voluntário.',
  publicLabel:'Comprar livros e participar da inauguração',publicResult:'O jogador comprou livros para a sala comunitária e compareceu à abertura.',
  cooperativeLabel:'Ler com o grupo em visita reservada',cooperativeResult:'Você leu com o grupo. A visita foi combinada sem gravação ou divulgação.'}),
 social({id:'esporte-acessivel',tier:'nacional',title:'Torneio para todo mundo',context:'O torneio fictício Trilha Aberta quer ampliar a acessibilidade no ginásio. A organização pede apoio para o transporte das equipes.',
  publicLabel:'Pagar o transporte e divulgar o torneio',publicResult:'O atleta custeou o transporte de participantes e divulgou o torneio acessível.',
  cooperativeLabel:'Ajudar na organização sem publicidade',cooperativeResult:'Você ajudou a equipe a organizar a chegada dos participantes sem anúncio público.'}),
 social({id:'bolsa-aprendiz',tier:'nacional',title:'Bolsa para jovens da base',context:'O centro fictício Ponto de Partida busca recursos para que jovens da base não precisem abandonar os estudos.',
  publicLabel:'Pagar bolsas de estudo e anunciar o apoio',publicResult:'O atleta destinou parte da sua renda a bolsas de estudo e anunciou o fim social da contribuição.',
  cooperativeLabel:'Fazer uma mentoria reservada',cooperativeResult:'Você ofereceu mentoria a jovens da base, sem postar fotos ou informações sobre eles.'}),
 social({id:'reabertura',tier:'nacional',title:'Reabrir o campo comunitário',context:'A associação fictícia Sementes do Jogo recebeu autorização para reparar o campo. Um aporte cobriria parte das obras.',
  publicLabel:'Bancar parte da obra e participar do mutirão',publicResult:'O jogador financiou parte da recuperação e participou do mutirão no campo comunitário.',
  cooperativeLabel:'Trabalhar no mutirão sem anunciar presença',cooperativeResult:'Você contribuiu com trabalho voluntário e pediu que a associação não anunciasse a visita.'}),
 social({id:'campo-sem-fronteiras',tier:'internacional',title:'Futebol sem Fronteiras',context:'Uma organização fictícia reunirá centros de base de vários países. A proposta é financiar material de treino, sem vender produtos.',
  publicLabel:'Custear kits e apresentar o projeto',publicResult:'O atleta financiou kits esportivos e participou da apresentação pública do projeto internacional.',
  cooperativeLabel:'Revisar o plano com os organizadores',cooperativeResult:'Você participou da revisão do projeto nos bastidores, sem assumir exposição pública.'}),
 social({id:'leilao-chuteiras',tier:'internacional',title:'Chuteiras em prol da comunidade',context:'Uma fundação fictícia reúne itens de atletas para apoiar projetos comunitários. A produção pede uma contribuição pessoal e presença no evento.',
  publicLabel:'Apoiar a ação e acompanhar a entrega',publicResult:'O atleta contribuiu com recursos próprios e participou da entrega pública ao projeto.',
  cooperativeLabel:'Ajudar na triagem sem aparecer no evento',cooperativeResult:'Você ajudou na organização da ação sem usar a presença para ganhar publicidade.'}),

 debate({id:'corte-viral',tier:'local',title:'Um trecho fora de contexto',context:'Um programa de rádio exibiu um trecho curto da sua entrevista e convidou você a explicar o contexto.',
  publicLabel:'Confrontar o apresentador ao vivo',publicResult:'O jogador confrontou o apresentador ao vivo. A reação atraiu atenção, mas aumentou a pressão da imprensa.',
  cooperativeLabel:'Explicar o trecho sem atacar ninguém',cooperativeResult:'O jogador esclareceu suas palavras em público sem atacar o apresentador.'}),
 debate({id:'torcida-treino',tier:'local',title:'Cobrança no portão do treino',context:'Uma rádio local quer transmitir sua resposta à cobrança de torcedores sobre o último desempenho.',trigger:'sport',
  publicLabel:'Retrucar contra a cobrança no microfone',publicResult:'O jogador respondeu de forma ríspida à cobrança na rádio. A fala dividiu a torcida.',
  cooperativeLabel:'Reconhecer a cobrança e falar com respeito',cooperativeResult:'O jogador reconheceu a cobrança em público e falou sobre a preparação da equipe.'}),
 debate({id:'time-favorecido',tier:'nacional',title:'Um debate sobre privilégios',context:'Um portal convidou você para um debate. O apresentador quer provocar uma disputa entre quem veio da base e quem chegou de fora.',
  publicLabel:'Comprar a provocação no debate',publicResult:'O atleta entrou na provocação em um debate público. O tom da resposta repercutiu negativamente entre parte da torcida.',
  cooperativeLabel:'Defender critérios transparentes para todos',cooperativeResult:'O atleta defendeu critérios transparentes para quem disputa espaço no futebol em um debate público.'}),
 debate({id:'manchete-compra',tier:'nacional',title:'Seu gasto virou chamada',context:'Um programa quer discutir seus gastos pessoais. Sua equipe recebeu o convite e você pode limitar o que vai responder.',trigger:'spending',
  publicLabel:'Responder exibindo o que comprou',publicResult:'O atleta exibiu uma compra ao responder às críticas em público. A exposição aumentou, mas dividiu a audiência.',
  cooperativeLabel:'Falar apenas sobre privacidade e responsabilidade',cooperativeResult:'O jogador defendeu o direito à privacidade em público sem abrir seu orçamento pessoal.'}),
 debate({id:'comentarios-aovivo',tier:'nacional',title:'O recorte chegou às redes',context:'A produção de uma transmissão esportiva quer ouvir seu comentário sobre a repercussão de uma aparição pública.',trigger:'press',
  publicLabel:'Rebater as críticas em transmissão ao vivo',publicResult:'O jogador rebateu as críticas em uma transmissão. Os recortes da resposta tomaram conta da discussão.',
  cooperativeLabel:'Pedir debate sem ataques pessoais',cooperativeResult:'O jogador fez um pronunciamento público pedindo respeito no debate.'}),
 debate({id:'mesa-internacional',tier:'internacional',title:'Debate internacional após o jogo',context:'Um estúdio no exterior oferece espaço para você responder a críticas públicas ao desempenho esportivo.',trigger:'sport',
  publicLabel:'Confrontar os comentaristas no estúdio',publicResult:'O jogador confrontou comentaristas no debate. A resposta ganhou circulação pública e prejudicou sua imagem.',
  cooperativeLabel:'Responder sobre o jogo sem culpar terceiros',cooperativeResult:'O jogador respondeu às críticas em público sem atribuir a responsabilidade a terceiros.'}),
 debate({id:'documentario-rival',tier:'internacional',title:'Pedem uma declaração sobre um rival',context:'A produção de um documentário esportivo oferece espaço para falar de um rival. O diretor sugere uma fala provocativa para a divulgação.',
  publicLabel:'Dar uma declaração provocativa',publicResult:'O atleta aceitou provocar o rival na divulgação do documentário. A declaração dividiu o público.',
  cooperativeLabel:'Falar da rivalidade sem atacar o adversário',cooperativeResult:'Em aparição pública, o atleta falou sobre a rivalidade sem personalizar as críticas.'}),

 media({id:'radio-comercio',tier:'local',title:'A rádio quer uma participação',context:'Um produtor fictício propõe dois formatos pagos para um programa de rádio: uma edição provocativa longa ou uma entrevista curta sobre a carreira.',
  publicLabel:'Aceitar a participação com provocações',publicResult:'O atleta recebeu cachê por um programa de tom provocativo. A exposição cresceu, e o formato gerou críticas.',
  cooperativeLabel:'Gravar a entrevista curta sobre futebol',cooperativeResult:'O atleta gravou uma entrevista pública sobre futebol e recebeu o cachê da versão curta.'}),
 media({id:'criador-cidade',tier:'local',title:'Convite do canal da cidade',context:'Um canal de entretenimento fictício oferece cachê para gravar com você. Quanto mais tempo diante das câmeras, menos descanso antes do próximo compromisso.',
  publicLabel:'Gravar a versão longa com provocações',publicResult:'O atleta gravou o formato longo e provocativo. O cachê entrou no caixa, mas o episódio gerou críticas.',
  cooperativeLabel:'Aceitar o formato curto, sem provocações',cooperativeResult:'O atleta gravou a versão curta, sem encenar uma discussão. O cachê foi menor.'}),
 media({id:'minisserie-rotina',tier:'nacional',title:'Uma série sobre a sua rotina',context:'A produtora fictícia Luz de Fundo oferece uma gravação paga. Um corte polêmico rende mais do que uma versão dedicada ao trabalho.',
  publicLabel:'Aceitar cortes provocativos no especial',publicResult:'O atleta recebeu pela gravação de um especial com cortes provocativos. A edição trouxe atenção e críticas.',
  cooperativeLabel:'Gravar bastidores esportivos sem polêmica',cooperativeResult:'O especial foi gravado em formato esportivo, com cachê reduzido e sem discutir a vida privada.'}),
 media({id:'programa-estudio',tier:'nacional',title:'Estúdio quer um confronto encenado',context:'Um programa fictício quer pagar mais por uma discussão encenada. Há uma alternativa sem confronto por um cachê menor.' ,adult:true,
  publicLabel:'Encenar a discussão no programa',publicResult:'O atleta recebeu pelo confronto encenado no programa. O formato gerou críticas quando foi ao ar.',
  cooperativeLabel:'Aceitar só a entrevista de carreira',cooperativeResult:'O atleta participou de uma entrevista paga sobre sua carreira, sem encenar confronto.'}),
 media({id:'especial-internacional',tier:'internacional',title:'Oferta de um especial no exterior',context:'O canal fictício Linha Global oferece cachê por um especial internacional. A versão longa reserva um bloco para provocações e exige mais tempo de gravação.',
  publicLabel:'Aceitar o especial completo com provocações',publicResult:'O atleta recebeu cachê pelo especial internacional. O bloco provocativo gerou atenção e críticas.',
  cooperativeLabel:'Aceitar a versão curta sem provocações',cooperativeResult:'O atleta recebeu o cachê de uma participação internacional mais curta, centrada no futebol.'}),
 media({id:'documentario-tv',tier:'internacional',title:'O programa quer mais do que futebol',context:'Uma plataforma fictícia procura um tema forte para um especial. A proposta principal paga mais para gravar uma mesa de provocações em vez de um perfil esportivo.',
  publicLabel:'Participar da mesa de provocações',publicResult:'A mesa de provocações foi exibida e gerou debate. O atleta recebeu o cachê, mas recebeu críticas pela participação.',
  cooperativeLabel:'Gravar somente o perfil esportivo',cooperativeResult:'A plataforma exibiu um perfil esportivo gravado pelo atleta, que recebeu o cachê do formato curto.'}),
 ...VETERAN_LUXURY_SCENES.map(luxury=>({...luxury,kind:'luxo' as const,tier:'nacional' as const,luxury})),
] satisfies Scene[]
const catalog=new Map<string,Scene>(scenes.map(x=>[x.id,x]))
const tiers={local:0,nacional:1,internacional:2} as const
const terms:Record<Kind,readonly [MediaTerms,MediaTerms,MediaTerms]>={
 social:[
  {followers:1750,image:8,heat:-4,engagement:4,directors:2,sponsor:5,fame:5,mental:3,readiness:-3,fans:4},
  {followers:0,image:0,heat:0,engagement:0,directors:0,sponsor:0,fame:0,mental:2,readiness:-1,fans:0},
  {followers:0,image:0,heat:0,engagement:0,directors:0,sponsor:0,fame:0,mental:0,readiness:0,fans:0},
 ],
 debate:[
  {followers:4150,image:-9,heat:14,engagement:8,directors:-5,sponsor:-8,fame:8,mental:-5,readiness:-3,fans:-5},
  {followers:500,image:4,heat:-8,engagement:2,directors:2,sponsor:3,fame:2,mental:2,readiness:0,fans:2},
  {followers:0,image:0,heat:0,engagement:0,directors:0,sponsor:0,fame:0,mental:0,readiness:0,fans:0},
 ],
 luxo:[
  {followers:0,image:0,heat:3,engagement:3,directors:0,sponsor:0,fame:4,mental:0,readiness:0,fans:0},
  {followers:0,image:0,heat:0,engagement:0,directors:0,sponsor:0,fame:0,mental:1,readiness:0,fans:0},
  {followers:0,image:0,heat:0,engagement:0,directors:0,sponsor:0,fame:0,mental:0,readiness:0,fans:0},
 ],
 midia:[
  {followers:3450,image:-6,heat:9,engagement:6,directors:-3,sponsor:-5,fame:7,mental:-4,readiness:-6,fans:-3},
  {followers:1100,image:3,heat:0,engagement:3,directors:1,sponsor:2,fame:3,mental:-1,readiness:-2,fans:1},
  {followers:0,image:0,heat:0,engagement:0,directors:0,sponsor:0,fame:0,mental:0,readiness:0,fans:0},
 ],
}
export const OFF_PITCH_EVENT_IDS=scenes.map(x=>PREFIX+x.id)
export const VETERAN_LUXURY_PREFIX=PREFIX+'luxo-'
export const isOffPitchMedia=(eventId:unknown)=>typeof eventId==='string'&&eventId.startsWith(PREFIX)&&catalog.has(eventId.slice(PREFIX.length))
type CommercialChoice='public'|'cooperative'|'decline'
const reviewedChoices=new Set<CommercialChoice>(['public','cooperative','decline'])
// Metadata cannot be supplied by a saved payload. It comes only from the generated option
// and is matched to the catalog and the choice identity before resolving.
export function offPitchMediaOutcome(event:Event,choice:Choice){
 const v=(choice as Partial<Option>).offPitch
 if(!v||event.id!==PREFIX+v.scene||!(v.slot==='early'||v.slot==='late')||!reviewedChoices.has(v.action))return
 const scene=catalog.get(v.scene)
 if(!scene)return
 return {...v,kind:scene.kind,viral:v.action==='public'&&(scene.kind==='midia'||scene.kind==='debate'||(scene.luxury?.image??0)<0)}
}
export function offPitchPublicSummary(eventId:string,choiceLabel:string,editorial?:HeadlineTopic){
 if(!isOffPitchMedia(eventId)||!editorial)return
 const s=catalog.get(eventId.slice(PREFIX.length))!
 if(choiceLabel===s.publicLabel&&editorial===storyType(s,'public'))return s.publicResult
 if(choiceLabel===s.cooperativeLabel&&editorial===storyType(s,'cooperative'))return s.cooperativeResult
}
function storyType(scene:Scene,action:CommercialChoice):HeadlineTopic|undefined{
 if(action==='decline'||((scene.kind==='social'||scene.kind==='luxo')&&action==='cooperative'))return
 if(scene.kind==='luxo')return 'vidaLuxo'
 if(scene.kind==='social')return 'projetoSocial'
 if(scene.kind==='debate')return action==='public'?'polemica':'debatePublico'
 return action==='public'?'midiaPolemica':'midiaEsportiva'
}
const range=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
const recent=(c:Input)=>c.history.slice(-18)
function sceneFits(c:Input,s:Scene){
 if(s.luxury)return veteranLuxurySceneFits(c,s.luxury)
 const f=c.fame,p=c.publicLife,a=c.age,t=tiers[s.tier]
 if(s.adult&&a<18)return false
 if(t===1&&(f<34||((p?.followers??0)<1800&&c.level<2)))return false
 if(t===2&&(a<20||f<92||((p?.followers??0)<40_000&&(c.nationalCaps??0)<2)))return false
 if(s.trigger==='press'&&!(p?.heat&&p.heat>=20)&&!p?.stories.some(x=>x.published)&&!c.newsArchive?.some(n=>n.editorial==='polemica'))return false
 if(s.trigger==='sport'&&(c.seasonHistory?.at(-1)?.matches??0)<5)return false
 if(s.trigger==='spending'&&!(c.finance?.assets&&(c.finance.assets>=40_000))&&!recent(c).some(h=>/comprar|aquisi[cç][ãa]o|financiar/i.test(h.choice)))return false
 return true
}
function publicHeadline(c:Career,s:Scene,action:CommercialChoice){
 if(s.kind==='luxo')return c.name+' · '+s.title
 if(s.kind==='social')return c.name+' apoia iniciativa comunitária: '+s.title
 if(s.kind==='debate')return action==='public'?c.name+' repercute após resposta incisiva: '+s.title:c.name+' responde em público: '+s.title
 return action==='public'?'Aparição de '+c.name+' gera debate: '+s.title:c.name+' participa de gravação esportiva: '+s.title
}
function optionFor(c:Career,s:Scene,i:number,professional:boolean,slot:Slot):Option|undefined{
 const [action]=(['public','cooperative','decline'] as const).slice(i,i+1)
 const luxury=s.luxury
 const original=terms[s.kind][i]!
 const termsForAction=luxury&&action==='public'?{...original,followers:luxury.exposure,image:luxury.image,
  heat:luxury.image<0?8:3,readiness:luxury.prep,mental:luxury.image<0?-2:0,sponsor:luxury.image<0?-3:1}:original
 const t=tiers[s.tier]
 const showUp=action!=='decline'
 const impact={...termsForAction,followers:Math.round(termsForAction.followers*(1+t*.85)*range(1+(c.publicLife?.followers??0)/190_000,1,4)),
  fame:termsForAction.fame===0?0:termsForAction.fame+(professional?t:0),
  heat:termsForAction.heat>0?termsForAction.heat+t:termsForAction.heat}
 const wage=Math.max(0,c.monthlySalary??0)
 const reserve=Math.max(700,wage*.75)
 let cash=0
 if(luxury&&action==='public'){
  const followers=c.publicLife?.followers??0
  if(luxury.cost){
   cash=-Math.round(range(wage*.32+c.money*.004,luxury.cost[0],luxury.cost[1])/100)*100
   if(c.money+cash<Math.max(reserve,wage*1.5)||financeNetWorth(c.finance,c.money,c.rapidLuxuryDebt)<0)return
  }else if(luxury.fee)cash=Math.round(range(wage*.13+followers*.08,luxury.fee[0],luxury.fee[1])/100)*100
 }else if(s.kind==='social'&&action==='public'){
  const ticket=Math.max([240,1700,11_000][t]!,Math.min([3000,45_000,180_000][t]!,wage*[.17,.32,.55][t]!+c.money*[.007,.013,.022][t]!))
  cash=-Math.round(ticket/10)*10
  if(c.money+cash<reserve)return
 }else if(s.kind==='midia'&&showUp){
  const fee=(wage*.12+Math.min(165_000,(c.publicLife?.followers??0)*.048)+[300,1200,6200][t]!)*(1+t*.56)
  cash=Math.round(range(fee,180,[9500,65_000,240_000][t]!)*(action==='public'?1:.42)/10)*10
 }
 const label=i===0?s.publicLabel:i===1?s.cooperativeLabel:'Recusar sem publicar'
 const result=i===0?s.publicResult:i===1?s.cooperativeResult:'Você recusou o convite sem fazer publicação. Seu caixa, sua imagem e a exposição ficaram como estavam.'
 const publicTopic=storyType(s,action)
 const outcomeCash=cash<0?' Despesa paga: '+transferMoney(-cash)+'.':cash>0?' Cachê líquido avulso: '+transferMoney(cash)+'.': ''
 const estimate=impact.image>0?' A escolha favorece a imagem.':impact.image<0?' Aumenta a atenção, mas prejudica a imagem.':''
 const prep=impact.readiness<0?' Toma tempo de preparação.':''
 const description=action==='decline'?result:(cash<0?'Custo imediato: '+transferMoney(-cash)+'.':cash>0?'Cachê líquido: '+transferMoney(cash)+'.':'Sem custo direto.')+estimate+prep
 return {label,description,money:cash||undefined,fame:impact.fame,readiness:impact.readiness||undefined,fanImpact:impact.fans||undefined,
  effects:showUp?{mental:impact.mental,reputacao:Math.round(impact.image*.75)}:{},
  ...(luxury?{visual:action==='public'?luxury.visual:action==='cooperative'?'home':'rest'} as const:{}),
  storyResult:result+outcomeCash,headline:publicTopic?publicHeadline(c,s,action):undefined,editorial:publicTopic,
  offPitch:{scene:s.id,slot,action,terms:impact}}
}
export function offPitchMediaEvent(c:Career,intensity:'intermediario'|'profissional',slot:Slot='early'):Event|undefined{
 if(c.mode==='rapido'||!c.life||c.completed||c.pendingMarket||c.pendingNews||c.pendingFixture||c.pendingRoleDecision||
  c.pendingGoalMoment||c.pendingPostMatchPress||c.age>=40)return
 const pro=intensity==='profissional'
 const season=c.year+1
 if(!pro&&slot==='late')return
 if(!pro&&season%4===0)return
 const recentWindow=c.publicLife?.offPitchWindow
 const yearSlots=recentWindow?.season===season?recentWindow:undefined
 if(yearSlots?.[slot])return
 // A shorter schedule has one scene in most years. In the long schedule later slots
 // feature a different theme; a second invitation isn't guaranteed in every season.
 if(pro&&slot==='late'&&yearSlots?.early&&season%3===1)return
 const seen=c.publicLife?.offPitchSeen??[]
 const used=new Set([...seen,...c.history.map(h=>scenes.find(s=>s.title===h.title)?.id).filter(Boolean).map(x=>PREFIX+x)])
 const last=seen.at(-1)
 const previous=last&&catalog.get(last.slice(PREFIX.length))?.kind
 const focus=(['social','debate','midia'] as const)[(season+(slot==='late'?1:0))%3]!
 const luxuryUsedThisSeason=slot==='late'&&yearSlots?.early&&!!last?.startsWith(VETERAN_LUXURY_PREFIX)
 const available=scenes.filter(s=>!used.has(PREFIX+s.id)&&(!s.luxury||!luxuryUsedThisSeason)&&sceneFits(c,s))
  .map(s=>({s,choices:[0,1,2].flatMap(i=>{const o=optionFor(c,s,i,pro,slot);return o?[o]:[]}),
   score:varietyHash([c.seed,'vida-extracampo',season,slot,s.id].join('|'))/4294967296+
    (s.kind===focus ? .8 : 0)+(s.kind!==previous ? .7 : 0)+tiers[s.tier]*.33+(s.luxury?4:0)}))
  .filter(x=>x.choices.length>=2)
  .sort((a,b)=>b.score-a.score||a.s.id.localeCompare(b.s.id))
 const selected=available[0]
 if(!selected)return
 const {s,choices}=selected
 return {id:PREFIX+s.id,title:s.title,story:s.context,visual:s.luxury?.visual??(s.kind==='social'?'social':'career'),
  category:'imagem',choices}
}
