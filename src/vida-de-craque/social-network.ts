import {trackSocialBacklash} from './public-reputation.ts'
import {addressableAudience,audienceOf,recordAudience,type AudienceKind} from './follower-audience.ts'
import {nationalTeamName} from './national-teams.ts'
import {validClubArrival} from './club-arrival.ts'
import type {Career} from './engine.ts'
import {fameRating} from './engine.ts'
import {publicOf} from './celebrity-world.ts'
import {CELEBRITY_BALANCE} from './celebrity-balance.ts'
import {adjustCommercialRelationship,commercialActiveContracts,commercialBrandEligible} from './commercial-sponsorship.ts'
import {commercialBrand} from './commercial-brands.ts'
import {offPitchPublicSummary} from './off-pitch-media.ts'
import {validSponsorStory} from './sponsor-press.ts'
import {isPrivateSocialDecision,isPrivateSocialDiary} from './private-social-event.ts'
import {SOCIAL_HISTORY_LIMIT,SOCIAL_POST_KINDS,isSocialPostKind,type AthleteSocialPost,type SocialEffects,
 type SocialPostKind,type SocialReactions,type SocialTone} from './social-network-state.ts'

export type {SocialPostKind} from './social-network-state.ts'
export type SocialOptions={depth?:'profissional'}
export type SocialFeedEntry={
 id:string;season:number;source:'atleta'|'torcida'|'selecao'|'rede';audience?:AudienceKind;author:string;text:string;reactions:SocialReactions;
 responses:{author:string;text:string}[];effects?:SocialEffects
}

const DESK={
 torcida:{label:'Agradecer à torcida',detail:'Conversa especialmente com quem segue sua trajetória pelos clubes.',text:'Valeu por estar junto. O apoio da torcida faz diferença, dentro e fora do estádio.'},
 foco:{label:'Mostrar foco no futebol',detail:'Melhora a imagem e tira um pouco da pressão. Atrai menos gente nova.',text:'O objetivo é evoluir um pouco a cada dia. O trabalho continua, com os pés no chão.'},
 selecao:{label:'Falar da convocação',detail:'Conversa com o público da seleção depois de uma convocação recente.',text:''},
 comunidade:{label:'Valorizar o futebol de base',detail:'Abre espaço para conversas positivas e melhora a imagem pública.',text:'Tem muita gente construindo seu caminho no futebol de base. A caminhada de vocês importa. Continuem acreditando no trabalho.'},
 resposta:{label:'Responder às críticas',detail:'Pode disparar o alcance, mas divide opiniões, reduz a imagem e aumenta a pressão.',text:'Crítica faz parte, mas não concordo com tudo que estão dizendo. Vou dar a minha resposta no jogo.'},
 parceria:{label:'Agradecer à marca parceira',detail:'Ajuda a relação comercial. Não gera bônus nem muda o contrato.',text:''},
} as const

const bound=(n:number,min=0,max=100)=>Math.round(Math.max(min,Math.min(max,n)))
const roll=(key:string)=>{let h=2166136261;for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296}
const lastResult=(c:Career)=>c.pressMatches?.at(-1)
const capPosts=(c:Career,options?:SocialOptions)=>c.mode==='rapido'?1:options?.depth==='profissional'?3:2
const activeCall=(c:Career)=>c.seasonReports?.filter(r=>r.calledUp&&!!r.nationalTeam&&r.season>=c.year&&r.season<=c.year+1).at(-1)
const postAudience=(k:SocialPostKind):AudienceKind=>k==='selecao'?'selecao':
 k==='torcida'||k==='foco'?'clube':'entretenimento'
const activePartner=(c:Career)=>commercialActiveContracts(c).find(k=>{
 const m=commercialBrand(k.brandId)
 // Do not create extra promotion of alcohol or betting in the automated fan network.
 return m&&!m.adult&&commercialBrandEligible(m,c)
})
function actionBlock(c:Career,kind:SocialPostKind,options?:SocialOptions){
 if(c.completed)return 'A carreira já terminou. Seu histórico continua aqui.'
 if(!c.life)return 'A rede fica disponível na carreira do atleta.'
 if(c.pendingFixture||c.pendingGoalMoment||c.pendingPostMatchPress||c.pendingMarket||c.pendingRoleDecision||c.pendingNews)
  return 'Resolva a etapa pendente da carreira antes de publicar.'
 const posts=(c.publicLife?.socialNetwork?.posts??[]).filter(p=>p.season===c.year+1)
 if(posts.some(p=>p.kind===kind))return 'Você já publicou sobre isso nesta temporada.'
 if(posts.length>=capPosts(c,options))return 'Agenda de publicações completa nesta temporada.'
 if(kind==='resposta'&&publicOf(c).heat<30){
  const scored=lastResult(c)
  if(!scored||scored.season<c.year||scored.scoreUs>=scored.scoreThem)return 'Só aparece quando há pressão ou uma derrota recente confirmada.'
 }
 if(kind==='selecao'&&!activeCall(c))return 'Só fica disponível depois de uma convocação recente confirmada.'
 if(kind==='parceria'&&!activePartner(c))return 'Disponível com uma parceria publicitária ativa e elegível.'
}
function reactions(key:string,audience:number,weight:number,engagement:number,tone:SocialTone):SocialReactions{
 const noise=.70+roll(key+'|alcance')*.54
 const reach=bound(Math.max(12,audience)*weight*noise,12,40_000_000)
 return {reach,likes:bound(reach*(.018+engagement*.0017)*(.83+roll(key+'|curtida')*.34),0,reach),
  comments:bound(reach*(tone==='apoio'?.011:.023)*(.65+roll(key+'|comentario')*.77),0,reach),
  shares:bound(reach*(.003+(tone==='apoio'?.008:.02)*roll(key+'|partilha')),0,reach),tone}
}

const RESPONSES={
 apoio:['É bom ver essa troca com quem acompanha de perto.','A torcida tá junto. Que venham os próximos desafios!','Tomara que o trabalho apareça quando a bola rolar.','É isso: confiança com os pés no chão.'],
 mista:['Alcance não falta. Quero ver como isso bate no próximo jogo.','Entendo o ponto, mas eu teria falado de outro jeito.','A conversa começou. Agora é deixar a bola rolar.','Tem gente gostando e gente pedindo mais calma.'],
 critica:['Preferia que o assunto fosse decidido no campo.','Não me convenceu; dá para responder sem esquentar.','Por mim, melhor falar menos e trabalhar mais.','Discordo. A torcida tem direito de cobrar.'],
} as const
const HANDLES=['Bia da Lateral','JP no Estádio','Tati Arquibancada','Gui da Base','Mari no Apito','Duda do Setor','Léo Sem Filtro','Caio Camisa 8']
const BY_AUDIENCE={
 clube:{name:'Voz da Arquibancada',apoio:'Quem acompanha pelo clube reconhece essa entrega no campo.',mista:'No clube, a torcida quer ver isso nos próximos jogos.',critica:'O torcedor do clube cobra atuação, não só publicação.'},
 selecao:{name:'Canal da Seleção',apoio:'Bom ver o atleta valorizando a camisa da seleção.',mista:'Quem chegou pela seleção ainda quer acompanhar mais jogos.',critica:'A cobrança aumenta quando se fala em seleção.'},
 entretenimento:{name:'Radar do Público',apoio:'Cheguei por essa história fora de campo e vou acompanhar.',mista:'A publicação deu assunto, mas dividiu opiniões fora do estádio.',critica:'Prefiro acompanhar quem não transforma tudo em polêmica.'},
} as const
const signal=(audience:AudienceKind,tone:SocialTone)=>({author:BY_AUDIENCE[audience].name,text:BY_AUDIENCE[audience][tone]})
function responses(row:SocialReactions,key:string,audience?:AudienceKind){
 if(!row.comments)return []
 const base=Math.floor(roll(key+'|voz')*HANDLES.length)
 const start=Math.floor(roll(key+'|frase')*4)
 return Array.from({length:Math.min(3,row.comments)},(_,i)=>{
  const tone=i===1&&row.tone==='mista'?'apoio':i===2&&row.tone==='mista'?'critica':row.tone
  return i===0&&audience?signal(audience,tone):{author:HANDLES[(base+i*3)%HANDLES.length]!,text:RESPONSES[tone][(start+i)%4]!}
 })
}

/** The only mutating action. Followers, image and pressure remain the same values
 * already used by the rest of the career and the sponsorship market. */
export function publishSocialPost(c:Career,kind:SocialPostKind,options?:SocialOptions):Career{
 if(!isSocialPostKind(kind)||actionBlock(c,kind,options))return c
 const p=publicOf(c),season=c.year+1,id=(c.seed>>>0)+'-rede-'+kind+'-'+season,r=roll(id+'|reacao')
 const partner=kind==='parceria'?activePartner(c):undefined
 const brand=partner&&commercialBrand(partner.brandId)
 const attitude:SocialTone=kind==='resposta'?(r>.61?'critica':'mista'):'apoio'
 const audience=postAudience(kind),reachFollowers=addressableAudience(p,audience)
 const pattern=kind==='selecao'?{f:.020,e:3,i:2,h:-1,a:0,w:.9}:kind==='torcida'?{f:.023,e:4,i:1,h:-1,a:3,w:.85}:
  kind==='foco'?{f:.014,e:2,i:3,h:-4,a:1,w:.65}:
  kind==='comunidade'?{f:.019,e:3,i:4,h:-1,a:1,w:.79}:
  kind==='resposta'?{f:r>.61?-.027:.045,e:5,i:r>.61?-5:-3,h:7,a:-2,w:1.5}:
  {f:.025,e:2,i:0,h:0,a:0,w:1.1}
 const requested=Math.round((reachFollowers+250)*pattern.f*(.72+r*.56))
 const fansBefore=c.fanAffinity??50
 const changed={...p,...recordAudience(p,bound(p.followers+bound(requested,-3750,3750),0,CELEBRITY_BALANCE.followerCap),audience),
  engagement:bound(p.engagement+pattern.e),image:bound(p.image+pattern.i),heat:bound(p.heat+pattern.h)}
 const fanAffinity=bound(fansBefore+pattern.a)
 const commercial=partner?adjustCommercialRelationship(c.commercial,partner.brandId,2,season):c.commercial
 const effects:SocialEffects={followers:changed.followers-p.followers,engagement:changed.engagement-p.engagement,
  image:changed.image-p.image,heat:changed.heat-p.heat,fans:fanAffinity-fansBefore,
  partnership:partner?(commercial?.[partner.slot]?.relationship??partner.relationship)-partner.relationship:0}
 const call=kind==='selecao'?activeCall(c):undefined
 const text=brand?'#Publicidade · Obrigado, '+brand.name+', por fazer parte desta etapa da minha carreira.':
  call?.nationalTeam?'Obrigado pelo apoio. É uma honra receber a convocação para a '+nationalTeamName(call.nationalTeam)+'.':DESK[kind].text
 const post:AthleteSocialPost={id,season,club:c.club,kind,audience,text,
  reactions:reactions(id,reachFollowers,pattern.w,p.engagement,attitude),effects}
 const publicLife={...changed,socialNetwork:{version:1 as const,posts:[...(p.socialNetwork?.posts??[]),post].slice(-SOCIAL_HISTORY_LIMIT)}}
 const next={...c,publicLife,fanAffinity,commercial}
 return kind==='resposta'&&changed.image<p.image&&(attitude==='critica'||changed.heat>=50)?trackSocialBacklash(next,id):next
}

function organicFeed(c:Career){
 const feed:SocialFeedEntry[]=[]
 const used=new Set<string>()
 function add(id:string,season:number,author:string,text:string,tone:SocialTone,source:SocialFeedEntry['source']='rede'){
  if(used.has(id)||!Number.isInteger(season)||season<1||season>c.year+1)return
  used.add(id)
  // Old reactions do not grow retroactively with the athlete's current audience.
  const key=c.seed+'|'+id,publicReactions=reactions(key,120+Math.pow(season+1,1.68)*65,1.3,38,tone)
  const audience:AudienceKind=source==='torcida'?'clube':source==='selecao'?'selecao':'entretenimento'
  feed.push({id,season,source,audience,author,text,reactions:publicReactions,responses:responses(publicReactions,key,audience)})
 }
 for(const m of (c.pressMatches??[]).slice(-6)){
  if(!m.club||!m.opponent||![m.scoreUs,m.scoreThem].every(n=>Number.isInteger(n)&&n>=0&&n<=50))continue
  const outcome:SocialTone=m.scoreUs>m.scoreThem?'apoio':m.scoreUs===m.scoreThem?'mista':'critica'
  const evidence=m.playerGoals>0||m.playerAssists>0
  const contribution=m.participated!==false&&evidence?' '+c.name+': '+[
   m.playerGoals>0?m.playerGoals+(m.playerGoals===1?' gol':' gols'):undefined,
   m.playerAssists>0?m.playerAssists+(m.playerAssists===1?' assistência':' assistências'):undefined,
  ].filter(Boolean).join(' e ')+'.':''
  add('placar-'+m.season+'-'+m.round+'-'+m.opponent+'-'+(m.competition??'liga'),m.season,'Placar da Arquibancada',
   m.club+' '+m.scoreUs+' × '+m.scoreThem+' '+m.opponent+'.'+contribution,outcome,'torcida')
 }
 for(const n of (c.newsArchive??[]).slice(-55)){
  if(isPrivateSocialDecision(n.eventId)||isPrivateSocialDiary(n.eventId))continue
  const approved=offPitchPublicSummary(n.eventId,n.choice,n.editorial)
  const sponsor=validSponsorStory(n.sponsorStory)?n.sponsorStory:undefined
  const season=n.press?.season??Math.max(1,n.age-(c.startAge??16)+1)
  if(approved){
   add('publico-'+n.id,season,'Giro da Rede',approved,n.editorial==='polemica'||n.editorial==='midiaPolemica'||n.editorial==='vidaLuxo'&&n.tone==='ruim'?'mista':'apoio')
  }else if(validClubArrival(n.clubArrival)){
   const a=n.clubArrival
   const message=a.kind==='return'?c.name+' voltou ao '+a.club+' após a passagem pelo '+a.from+'.':
    a.kind==='loan'?c.name+' chegou por empréstimo ao '+a.club+'.':a.club+' confirmou a chegada de '+c.name+'.'
   add('chegada-'+n.id,season,'Mercado na Rede',message,'apoio')
  }else if(sponsor&&(sponsor.action==='signed'||sponsor.action==='renewed')){
   add('parceria-'+n.id,season,'Radar de Parcerias',
    sponsor.name+(sponsor.action==='renewed'?' renovou a parceria com ':' anunciou parceria com ')+c.name+'.','apoio')
  }
 }
 for(const report of (c.seasonReports??[]).slice(-3)){
  if(report.calledUp&&report.nationalTeam){
   const team=nationalTeamName(report.nationalTeam)
   add('convocacao-'+report.season,report.season,'Canal da Seleção',
    team+' confirmou a convocação de '+c.name+'.','apoio','selecao')
   const tournament=report.nationalCampaign
   if(tournament?.matches.some(x=>x.played))
    add('torneio-selecao-'+report.season,report.season,'Canal da Seleção',
     team+' · '+tournament.tournament+': '+tournament.result+'.',tournament.champion?'apoio':'mista','selecao')
  }
  for(const trophy of (report.competitions??[]).filter(x=>x.champion)){
   add('titulo-'+report.season+'-'+trophy.name,report.season,'Placar da Arquibancada',
    report.club+' conquistou '+trophy.name+' na temporada '+report.season+'.','apoio')
  }
 }
 return feed.sort((a,b)=>a.season-b.season).slice(-10)
}
export function socialNetworkView(c:Career,options?:SocialOptions){
 const p=publicOf(c),posts=p.socialNetwork?.posts??[],season=c.year+1
 const recent=posts.filter(x=>x.season===season)
 const personal:SocialFeedEntry[]=posts.map(x=>({id:x.id,season:x.season,author:c.name,text:x.text,
  source:'atleta',audience:x.audience,effects:x.effects,reactions:x.reactions,responses:responses(x.reactions,x.id,x.audience)}))
 const local=organicFeed(c)
 const all=[...local,...personal].reverse().sort((a,b)=>b.season-a.season).slice(0,14)
 return {season,followers:p.followers,engagement:p.engagement,image:p.image,heat:p.heat,
  audience:audienceOf(p),fame:fameRating(c),fans:c.fanAffinity??50,seasonPosts:recent.length,remaining:Math.max(0,capPosts(c,options)-recent.length),
  feed:all,personal:personal.slice().reverse(),
  actions:SOCIAL_POST_KINDS.map(kind=>({kind,label:DESK[kind].label,detail:DESK[kind].detail,blocked:actionBlock(c,kind,options)}))}
}
