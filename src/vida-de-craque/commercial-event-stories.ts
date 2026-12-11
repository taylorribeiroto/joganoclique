import {recordAudience} from './follower-audience.ts'
import type {Career,Choice,Event} from './engine.ts'
import {COMMERCIAL_SCENE_CATALOG,type CommercialSceneSpec,type CommercialTheme} from './commercial-event-catalog.ts'
import {CELEBRITY_BALANCE} from './celebrity-balance.ts'
import {publicOf} from './celebrity-world.ts'
import {financeAcquireAsset,financeMovement} from './life-finance.ts'
import {lifeStateOf} from './variety-life.ts'
import {transferMoney} from './transfer-currency.ts'

export type SponsorSceneBrand={
 id:string;name:string;slot:'principal'|'secundario';sector:string;relationship:number;annual:number
}
export type CommercialSceneContext={mode:'rapido'|'medio'|'completo';final?:boolean;round?:number}
type Action='participar'|'recusar'|'reagendar'|'reduzir'|'remoto'|'doar'|'defender'|'silencio'|'sair'
type Gift={kind:'veiculo'|'imovel';name:string;value:number}
type CommercialChoice=Choice&{action:Action}
type SceneKey={spec:string;brand:SponsorSceneBrand;season:number;round:number;rescheduled?:true;deferrable?:true}
export type CommercialScene=Omit<Event,'choices'>&{choices:CommercialChoice[];sponsorScene:SceneKey}
export type CommercialStory={
 kind:'campaign'|'crisis'|'gift';published:boolean;headline?:string;summary:string;tone:'boa'|'ruim'|'mista'
}
export type CommercialSceneReceipt=SceneKey&{id:string;action:Action;title:string;cash:number;gift?:Gift;story:CommercialStory}
type Deferred={spec:string;brandId:string;slot:SponsorSceneBrand['slot'];season:number;round:number}
export type CommercialSceneHistory={version:1;history:CommercialSceneReceipt[];pending?:Deferred}
export type CareerWithCommercialScenes=Career&{commercialScenes?:CommercialSceneHistory}
const ACTIONS:Action[]=['participar','recusar','reagendar','reduzir','remoto','doar','defender','silencio','sair']
const bounds={rapido:1,medio:2,completo:3}
const known=new Map(COMMERCIAL_SCENE_CATALOG.map(x=>[x[0],x]))
const clamp=(v:number,min=0,max=100)=>Math.min(max,Math.max(min,Math.round(v)))
const int=(x:unknown,min:number,max:number)=>Number.isSafeInteger(x)&&Number(x)>=min&&Number(x)<=max
const text=(x:unknown,max:number)=>typeof x==='string'&&x.length>0&&x.length<=max
const slotOK=(x:unknown)=>x==='principal'||x==='secundario'
const stable=(c:string)=>c.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const draw=(seed:number,...parts:(string|number)[])=>{
 let h=2166136261
 for(const a of [seed,...parts].join('|'))h=Math.imul(h^a.charCodeAt(0),16777619)
 return ((h^(h>>>13))>>>0)/4294967296
}
const track=(c:CareerWithCommercialScenes):CommercialSceneHistory=>c.commercialScenes??{version:1,history:[]}
const cashCap=10_000_000
const validBrand=(b:unknown):b is SponsorSceneBrand=>{
 if(!b||typeof b!=='object')return false
 const x=b as SponsorSceneBrand
 return text(x.id,55)&&text(x.name,80)&&slotOK(x.slot)&&text(x.sector,40)&&int(x.relationship,0,100)&&int(x.annual,0,100_000_000)
}
export function validCommercialSceneHistory(x:unknown,year:number):x is CommercialSceneHistory{
 if(!x||typeof x!=='object')return false
 const p=x as CommercialSceneHistory
 return p.version===1&&Array.isArray(p.history)&&p.history.length<=75&&new Set(p.history.map(row=>row?.id)).size===p.history.length&&
  p.history.every(row=>!!row&&known.has(row.spec)&&validBrand(row.brand)&&int(row.season,1,Math.min(25,year+1))&&int(row.round,0,99)&&
   text(row.id,130)&&text(row.title,120)&&ACTIONS.includes(row.action)&&int(row.cash,0,cashCap)&&
   (row.rescheduled===undefined||row.rescheduled===true)&&(row.deferrable===undefined||row.deferrable===true)&&
   (row.gift===undefined||!!row.gift&&['veiculo','imovel'].includes(row.gift.kind)&&text(row.gift.name,100)&&int(row.gift.value,1,cashCap)&&row.cash===0)&&
   !!row.story&&['campaign','crisis','gift'].includes(row.story.kind)&&
   ['boa','ruim','mista'].includes(row.story.tone)&&typeof row.story.published==='boolean'&&text(row.story.summary,640)&&
   (row.story.published?text(row.story.headline,175):row.story.headline===undefined))&&
  (p.pending===undefined||!!p.pending&&known.has(p.pending.spec)&&text(p.pending.brandId,55)&&slotOK(p.pending.slot)&&
   int(p.pending.season,1,Math.min(25,year+2))&&int(p.pending.round,0,99))
}
const isGift=(theme:CommercialTheme)=>theme==='veiculo'||theme==='imovel'
const isCommunity=(t:CommercialTheme)=>t==='comunidade'
const restricted=(s:string)=>s==='apostas'||s==='cervejaria'
const contextMode=(c:Career,ctx?:CommercialSceneContext)=>ctx?.mode??(c.mode==='rapido'?'rapido':c.mode==='carreira'?'medio':'completo')
const isFinal=(t:CommercialTheme)=>t==='final'
const visualFor=(t:CommercialTheme):Event['visual']=>
 t==='luxo'||t==='foto'?'fashion':t==='veiculo'||t==='radical'?'racing':t==='imovel'?'home':
 t==='treino'?'training':t==='comunidade'?'social':t==='crise'?'career':t==='final'?'trophy':'career'
const fitBrand=(spec:CommercialSceneSpec,b:SponsorSceneBrand)=>spec[2].some(key=>key===b.id||key===stable(b.name)||key===b.sector)
function eligible(c:Career,b:SponsorSceneBrand,t:CommercialTheme,ctx:CommercialSceneContext){
 const p=publicOf(c)
 if(restricted(b.sector)&&c.age<18)return false
 if(isFinal(t))return ctx.final===true
 if(isGift(t))return c.age>=18&&b.annual>=(t==='imovel'?750_000:240_000)&&b.relationship>=(t==='imovel'?84:70)&&p.followers>=(t==='imovel'?90_000:20_000)
 if(['luxo','viagem'].includes(t))return c.age>=18&&c.fame>=18&&b.relationship>=49
 if(t==='crise')return c.year>=2
 if(t==='radical')return c.age>=18
 return true
}
function giftFor(b:SponsorSceneBrand,t:CommercialTheme):Gift|undefined{
 if(t==='veiculo')return {kind:'veiculo',name:'Veículo '+b.name,value:clamp(b.annual*.20,48_000,640_000)}
 if(t==='imovel')return {kind:'imovel',name:'Apartamento · '+b.name,value:clamp(b.annual*.26,195_000,1_800_000)}
}
const choicesFor=(spec:CommercialSceneSpec,key:SceneKey):CommercialChoice[]=>{
 const [,theme]=spec,b=key.brand
 const money=(mult=1)=>transferMoney(bonusFor(key,theme,mult),'Brasil')
 const choice=(action:Action,label:string,description:string):CommercialChoice=>({action,label,description,effects:{}})
 const decline=choice('recusar','Recusar e manter a agenda do clube','Preserva o descanso. Não recebe bônus e a marca pode ficar descontente.')
 const short=choice('reduzir','Negociar uma participação mais curta','Menos horas e exposição em troca de uma carga mais leve.'+(b.annual?' Cachê potencial menor: '+money(.56)+'.':''))
 const remote=choice('remoto','Participar de forma remota','Reduz deslocamentos e tempo de preparação, mas limita a repercussão pública.'+(b.annual?' Cachê potencial: '+money(.36)+'.':''))
 const bonus=b.annual?' Cachê de '+money()+'.':' Sem pagamento.'
 if(isFinal(theme)&&!key.rescheduled)return [
  choice('participar','Aceitar a gravação e receber o bônus','A filmagem completa disputa espaço com repouso e concentração.'+bonus),decline,
  ...(key.deferrable?[choice('reagendar','Negociar uma data depois da final','Registra uma nova sessão após a decisão. Nada é publicado nem pago hoje.')]:[]),
  {...short,label:'Solicitar uma campanha mais curta'},
 ]
 if(isGift(theme)){
  const gift=giftFor(b,theme)!
  return [
   choice('participar','Aceitar o benefício contratual',gift.name+' avaliado em '+transferMoney(gift.value,'Brasil')+
    '. O valor entra no patrimônio, não no caixa. O bem passa a compor suas despesas de manutenção.'),
   choice('doar','Encaminhar o benefício a um projeto comunitário','A marca transfere o bem ao projeto. O atleta não recebe dinheiro nem patrimônio.'),
   choice('recusar','Recusar o benefício','Mantém o patrimônio como está e a independência da sua imagem.'),]
 }
 if(theme==='crise')return [
  choice('defender','Defender publicamente a marca','Pode preservar a relação comercial, mas expõe a sua imagem à crítica. A declaração pede transparência; não afirma que a marca foi inocentada.'),
  choice('silencio','Permanecer em silêncio','Aguarda informações e evita amplificar a crise. A marca pode entender isso como falta de apoio.'),
  choice('sair','Negociar a saída do contrato','Tenta um encerramento por acordo, sem multas. Se a marca não aceitar, o contrato continua ativo.'),
 ]
 if(theme==='radical')return [
  choice('participar','Demonstrar o percurso recreativo supervisionado','Gera mais exposição no evento, mas cansa o atleta e pode atrapalhar a recuperação.'+bonus),
  {...short,label:'Apresentar o festival sem participar das provas'},
  decline,
 ]
 if(isCommunity(theme))return [
  choice('participar','Participar da ação beneficente','Dedica parte da folga à comunidade. A recepção pode melhorar a reputação, sem resultados esportivos garantidos.'+bonus),
  {...remote,label:'Apoiar com uma mensagem à comunidade'},
  decline,
 ]
 if(theme==='viagem'||theme==='luxo')return [
  choice('participar','Viajar para o evento','Potencial de exposição internacional. Os deslocamentos e o tempo fora da rotina reduzem o descanso.'+bonus),
  remote,decline,
 ]
 if(theme==='entrevista')return [
  choice('participar','Gravar a entrevista completa','O público pode reagir bem à conversa, mas a agenda e a repercussão podem pesar.'+bonus),
  {...short,label:'Limitar o tempo e os assuntos da entrevista'},decline,
 ]
 return [
  choice('participar',key.rescheduled?'Participar da gravação reagendada':'Aceitar a campanha completa',
   'Assuma a produção e as aparições previstas. O alcance varia e o tempo de descanso diminui.'+bonus),
  short,decline,
 ]
}
const elapsed=(p:Deferred,season:number,round:number)=>season>p.season||season===p.season&&round>=p.round
const sceneId=(key:SceneKey)=>'comercial-cena-'+key.spec+'-'+key.brand.id+'-'+key.season+(key.rescheduled?'-retomada':'')
function makeScene(spec:CommercialSceneSpec,key:SceneKey):CommercialScene{
 const [,theme,,title,story]=spec
 return {id:sceneId(key),category:'imagem',visual:visualFor(theme),title:key.rescheduled?'Campanha reagendada com '+key.brand.name:title,
  story:key.rescheduled?'A final ficou para trás. '+key.brand.name+' reservou um novo horário de gravação, fora da concentração. A participação não altera o que ocorreu na decisão.':
   story.replace('{marca}',key.brand.name),choices:choicesFor(spec,key),sponsorScene:key}
}
/** Deterministic and repeat-safe. The caller supplies firms which are active and legally eligible in the current season. */
export function commercialSceneFor(c:CareerWithCommercialScenes,brands:readonly SponsorSceneBrand[],context?:CommercialSceneContext):CommercialScene|undefined{
 const ctx={...context,mode:contextMode(c,context)}
 if(c.completed||!c.life||c.age<16)return
 const season=c.year+1,round=clamp(ctx.round??0,0,99),p=track(c)
 if(season<1||season>25)return
 const recent=p.history.filter(row=>row.season===season)
 if(recent.length>=bounds[ctx.mode]||recent.some(row=>round>0&&round-row.round<4))return
 const eligibleBrands=brands.filter(b=>validBrand(b)&&(!restricted(b.sector)||c.age>=18))
 const pending=p.pending
 if(pending&&!ctx.final&&elapsed(pending,season,round)){
  const brand=eligibleBrands.find(b=>b.id===pending.brandId&&b.slot===pending.slot)
  const spec=known.get(pending.spec)
  if(brand&&spec)return makeScene(spec,{spec:spec[0],brand,season,round,rescheduled:true})
 }
 // The same seed offers the same schedule after a reload, independent of device or real time.
 if(!ctx.final&&draw(c.seed,'comercial-janela',season,Math.floor(round/4))>=(ctx.mode==='rapido'?.54:.75))return
 const seen=new Set(p.history.map(row=>row.spec))
 const pool=eligibleBrands.flatMap(brand=>COMMERCIAL_SCENE_CATALOG.filter(s=>fitBrand(s,brand)&&!seen.has(s[0])&&eligible(c,brand,s[1],ctx)&&
   !(recent.some(row=>row.brand.id===brand.id)&&eligibleBrands.length>1)).map(spec=>({spec,brand,
   priority:(isFinal(spec[1])?3:0)+(spec[2].includes(brand.id)||spec[2].includes(stable(brand.name))?1.10:0)+
    (isGift(spec[1])?.22:0)+(brand.slot==='principal'?.14:0)+
    draw(c.seed,'comercial-sorteio',season,Math.floor(round/4),spec[0],brand.id)})))
 const next=pool.sort((a,b)=>b.priority-a.priority)[0]
 const deferrable=season<25&&(!pending||!eligibleBrands.some(b=>b.id===pending.brandId&&b.slot===pending.slot))
 return next?makeScene(next.spec,{spec:next.spec[0],brand:next.brand,season,round,...(isFinal(next.spec[1])&&deferrable?{deferrable:true}:{})}):undefined
}
const bonusFor=(key:SceneKey,t:CommercialTheme,mult=1)=>{
 if(!key.brand.annual||t==='crise'||isGift(t))return 0
 const ratio=isFinal(t)?.048:['luxo','jogo','tecnologia','viagem'].includes(t)?.043:isCommunity(t)?.02:.033
 return clamp(key.brand.annual*ratio*mult,0,750_000)
}
const signed=(n:number)=>n>0?'+'+n:String(n)
const delta=(label:string,before:number,after:number)=>before!==after?label+' '+before.toLocaleString('pt-BR')+' → '+after.toLocaleString('pt-BR'):''
export type CommercialSceneResolution={career:CareerWithCommercialScenes;story:CommercialStory;brandId:string;slot:SponsorSceneBrand['slot'];relationshipDelta:number;terminate:boolean;receipt:CommercialSceneReceipt}
export function resolveCommercialScene(c:CareerWithCommercialScenes,scene:CommercialScene,index:number):CommercialSceneResolution|undefined{
 const key=scene?.sponsorScene,p=track(c),choice=scene?.choices[index]
 if(c.completed||!c.life||!key||!choice||key.season!==c.year+1||key.season>25||!validBrand(key.brand)||!ACTIONS.includes(choice.action)||
  (restricted(key.brand.sector)&&c.age<18)||p.history.some(row=>row.id===scene.id))return
 const spec=known.get(key.spec)
 if(!spec||scene.id!==sceneId(key)||!fitBrand(spec,key.brand)||(!key.rescheduled&&p.history.some(row=>row.spec===key.spec)))return
 if(key.rescheduled&&(!p.pending||p.pending.spec!==key.spec||p.pending.brandId!==key.brand.id||p.pending.slot!==key.brand.slot||
  !elapsed(p.pending,key.season,key.round)))return
 const theme=spec[1],b=key.brand,action=choice.action,publicLife=publicOf(c)
 const rng=draw(c.seed,'comercial-reacao',scene.id,action)
 let relationship=0,followers=0,fame=0,image=0,fans=0,energy=0,focus=0,heat=0,cash=0,terminate=false
 let gift:Gift|undefined,headline:string|undefined,summary='',tone:CommercialStory['tone']='mista'
 let pending=key.rescheduled?undefined:p.pending
 if(action==='reagendar'){
  if(!isFinal(theme)||key.rescheduled||!key.deferrable||key.season>=25)return
  const sameSeason=key.round>0&&key.round<=88
  pending={spec:key.spec,brandId:b.id,slot:b.slot,season:key.season+Number(!sameSeason),round:sameSeason?key.round+6:0}
  relationship=-1
  summary='A produção saiu da janela pré-final. '+(sameSeason?'A marca reservou uma nova data depois da decisão.':'A marca vai retomar a campanha na próxima temporada.')+
   ' Nenhum cachê foi pago e o atleta preservou a concentração.'
 }else if(theme==='crise'){
  if(action==='defender'){
   const backlash=rng<(.40+(restricted(b.sector)?.24:0)+(publicLife.heat>=45?.10:0))
   relationship=10;image=backlash?-9:1;fans=backlash?-5:0;heat=backlash?11:3;focus=-3
   headline=c.name+' se pronuncia após crise fictícia de '+b.name
   summary='O atleta defendeu a relação comercial e cobrou explicações, sem afirmar que a marca foi inocentada. '+
    (backlash?'A posição dividiu a torcida e pesou na imagem.':'O pronunciamento foi recebido sem perda na imagem pública.')
   tone=backlash?'ruim':'mista'
  }else if(action==='silencio'){
   relationship=-3;heat=-2
   summary='O atleta não fez declaração pública. A repercussão diminuiu, mas a marca esperava apoio.'
  }else if(action==='sair'){
   terminate=rng<.67+(b.relationship>=60?.18:0)
   relationship=terminate?-12:-5;focus=terminate?0:-2;image=terminate?4:0;heat=terminate?-3:0
   headline=terminate?c.name+' encerra contrato com '+b.name+' após crise':undefined
   summary=terminate?'A marca concordou com a saída. O acordo foi encerrado sem multa ou pagamento adicional.':
    'A saída sem indenização foi recusada. O vínculo continua ativo; não houve multa nem pagamento.'
   tone=terminate?'boa':'mista'
  }else return
 }else if(isGift(theme)){
  if(action==='participar'){
   gift=giftFor(b,theme);if(!gift)return
   relationship=9;image=publicLife.heat>60?-2:2
   headline=b.name+' entrega '+(gift.kind==='veiculo'?'veículo':'imóvel')+' a '+c.name
   summary=gift.name+' foi registrado no patrimônio por '+transferMoney(gift.value,'Brasil')+'. O caixa não recebeu esse valor.'
   tone='boa'
  }else if(action==='doar'){
   relationship=4;image=7;fans=5;focus=1
   headline=c.name+' destina benefício de '+b.name+' a projeto comunitário'
   summary='A marca transferiu o bem diretamente ao projeto. O atleta não recebeu dinheiro nem patrimônio.'
   tone='boa'
  }else if(action==='recusar'){
   relationship=-2;summary='O benefício foi recusado. Caixa e patrimônio permanecem como estavam.'
  }else return
 }else if(action==='recusar'){
  relationship=b.annual?-7:-3
  summary='Você preservou o descanso e a preparação. Nenhuma ação foi publicada, e o cachê não entrou no caixa.'
 }else if(['participar','reduzir','remoto'].includes(action)){
  const full=action==='participar',remote=action==='remoto',time=full?1:remote?.36:.56
  const turnout=rng<.30?'menor':rng<.83?'previsto':'maior'
  cash=bonusFor(key,theme,time)
  relationship=full?10:remote?4:6
  const outreach=(turnout==='menor'?.48:turnout==='maior'?1.28:.84)
  const reach=Math.min(52000,(b.annual/130+800)*outreach)*(full?1:remote?.42:.62)
  followers=Math.round(reach);fame=clamp((b.annual>=750_000?5:3)*outreach*time,1,8)
  const preFinal=isFinal(theme)&&!key.rescheduled
  const cost=preFinal?8:theme==='luxo'||theme==='viagem'?7:theme==='radical'?8:4
  energy=-Math.round(cost*time);focus=-Math.round((preFinal?3:theme==='radical'?2:1)*time)
  image=isCommunity(theme)?Math.round(8*outreach*time):turnout==='menor'?1:2
  fans=isCommunity(theme)?Math.round(6*outreach*time):turnout==='maior'?2:0
  if(restricted(b.sector)&&rng<.39){image-=6;fans-=3;heat+=5}
  if(theme==='radical'&&full&&rng<.25)energy-=2
  headline=isCommunity(theme)?'Campanha com '+b.name+' aproxima '+c.name+' da comunidade':
   theme==='jogo'?b.name+' anuncia campanha de videogame com '+c.name:
   theme==='tecnologia'?b.name+' destaca '+c.name+' em lançamento tecnológico':
   theme==='luxo'?c.name+' participa de evento internacional de '+b.name:
   b.name+' apresenta campanha com '+c.name
  const basis=full?'A ação foi realizada no formato completo.':remote?'A participação foi remota, sem deslocamento.':
   'A equipe aceitou reduzir a duração; a participação foi mais curta.'
  summary=basis+' O alcance ficou '+(turnout==='menor'?'abaixo da projeção':turnout==='maior'?'acima da projeção':'dentro da projeção')+
   '.'+(energy<0?' O compromisso ocupou parte da recuperação.':'')+(cash?' Cachê: '+transferMoney(cash,'Brasil')+'.':' Sem cachê.')+
   (image<0?' A associação comercial recebeu críticas.':'')
  tone=image<0?'ruim':'boa'
 }else return
 const pNext={...publicLife,...recordAudience(publicLife,clamp(publicLife.followers+followers,0,CELEBRITY_BALANCE.followerCap),theme==='treino'||theme==='final'?'clube':'entretenimento'),
  image:clamp(publicLife.image+image),engagement:clamp(publicLife.engagement+Math.round(fame/2)),
  heat:clamp(publicLife.heat+heat)}
 const fromEnergy=c.evolution?.condition??c.life.metrics.condition,fromFocus=c.nextMatchReadiness??0
 const condition=clamp(fromEnergy+energy),readiness=clamp(fromFocus+focus,-20,20)
 const affinity=clamp((c.fanAffinity??50)+fans)
 const newRelation=clamp(b.relationship+relationship)
 relationship=newRelation-b.relationship
 let next:CareerWithCommercialScenes={...c,publicLife:pNext,fanAffinity:affinity,fame:Math.max(0,c.fame+fame),
  ...(focus?{nextMatchReadiness:readiness}:{}),
  evolution:c.evolution&&energy?{...c.evolution,condition}:c.evolution,
  life:{...c.life,metrics:{...c.life.metrics,condition:clamp(c.life.metrics.condition+energy),
   mental:clamp(c.life.metrics.mental+focus),image:clamp(c.life.metrics.image+image),fans:clamp(c.life.metrics.fans+fans)}}}
 if(cash)next={...next,money:c.money+cash,finance:financeMovement(c,'Bônus de campanha · '+b.name,cash,{season:key.season})}
 if(gift)next={...next,finance:financeAcquireAsset(next,gift.value,gift.kind==='imovel'?'imovel':'movel'),
  ...(gift.kind==='veiculo'?{lifeState:{...lifeStateOf(next),car:'esportivo'}}:{})}
 const changes=[delta('Seguidores',publicLife.followers,pNext.followers),delta('Imagem',publicLife.image,pNext.image),
  delta('Energia',fromEnergy,condition),delta('Preparação',fromFocus,readiness),
  delta('Relação com '+b.name,b.relationship,newRelation),fame?'Fama '+signed(fame):''].filter(Boolean)
 const story:CommercialStory={kind:theme==='crise'?'crisis':isGift(theme)?'gift':'campaign',published:!!headline,headline,
  summary:(summary+(changes.length?' '+changes.join(' · ')+'.':'')).slice(0,640),tone}
 const receipt={...key,id:scene.id,title:scene.title,action,cash,gift,story}
 next={...next,commercialScenes:{version:1,pending,history:[...p.history,receipt].slice(-75)},
  history:[...c.history,{age:c.age,title:scene.title,choice:choice.label,outcome:story.summary}].slice(-120)}
 return {career:next,story,brandId:b.id,slot:b.slot,relationshipDelta:relationship,terminate,receipt}
}
export const commercialGiftRows=(c:CareerWithCommercialScenes)=>track(c).history.flatMap(row=>row.gift?[{
 ...row.gift,id:row.id,season:row.season,brand:row.brand.name
}]:[])
