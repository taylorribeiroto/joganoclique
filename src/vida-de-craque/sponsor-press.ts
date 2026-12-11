import type {PressLanguage} from './press-ui-data.ts'

export const SPONSOR_STORY_ACTIONS=['signed','renewed','ended','campaign','refused','crisis','renegotiated'] as const
export type SponsorStoryAction=typeof SPONSOR_STORY_ACTIONS[number]
/** The engine writes this only after a commercial development enters the public record. */
export type SponsorStory={
 action:SponsorStoryAction
 name?:string
 slot?:'main'|'campaign'
 priorName?:string
 /** Public contract terms only. Never use the projected value of an unopened offer. */
 annual?:number
 duration?:number
 first?:true
 campaignStatus?:'accepted'|'completed'|'rescheduled'|'declined'
}
export function validSponsorStory(value:unknown):value is SponsorStory{
 if(value===null||typeof value!=='object'||Array.isArray(value))return false
 const d=value as Partial<SponsorStory>
 const name=(v:unknown)=>typeof v==='string'&&v.trim().length>0&&v.length<=80
 return SPONSOR_STORY_ACTIONS.includes(d.action as SponsorStoryAction)&&
  (d.name===undefined?d.action==='refused':name(d.name))&&
  (d.slot===undefined||d.slot==='main'||d.slot==='campaign')&&
  (d.priorName===undefined||name(d.priorName))&&
  (d.first===undefined||d.first===true&&d.action==='signed')&&
  (d.annual===undefined||['signed','renewed','renegotiated'].includes(d.action!)&&Number.isSafeInteger(d.annual)&&d.annual>=0&&d.annual<=1e9)&&
  (d.duration===undefined||['signed','renewed','renegotiated'].includes(d.action!)&&Number.isInteger(d.duration)&&d.duration>=1&&d.duration<=10)&&
  (d.campaignStatus===undefined||d.action==='campaign'&&
   ['accepted','completed','rescheduled','declined'].includes(d.campaignStatus))
}

type Copy=[
 signed:string,renewed:string,ended:string,campaign:string,refused:string,crisis:string,renegotiated:string,
 first:string, noName:string, main:string, secondary:string, annual:string, duration:string, previous:string,
 accepted:string,completed:string,rescheduled:string,declined:string,
]
const en:Copy=[
 '{name} signs sponsorship deal with {athlete}','{athlete} renews partnership with {name}','{athlete} and {name} end sponsorship deal',
 '{name} campaign puts {athlete} in the spotlight','{athlete} turns down {name} sponsorship offer','{athlete} faces scrutiny over {name} sponsorship',
 '{athlete} and {name} agree revised sponsorship terms','{athlete} lands a first sponsorship deal with {name}','{athlete} passes on sponsorship offers',
 'Primary personal sponsor.','Secondary personal sponsor.','Annual value: {value}.','Contract term: {n} season(s).','Previous sponsor: {name}.',
 '{athlete} accepts campaign with {name}','{athlete} completes {name} campaign','{athlete} and {name} reschedule campaign','{athlete} turns down {name} campaign',
]
const copy:Record<PressLanguage,Copy>={
 'pt-BR':[
  '{name} fecha patrocínio com {athlete}','{athlete} renova a parceria com {name}','{athlete} e {name} encerram parceria',
  'Campanha da {name} vira assunto na carreira de {athlete}','{athlete} recusa proposta de patrocínio da {name}',
  'Patrocínio da {name} vira assunto na carreira de {athlete}','{athlete} e {name} acertam novos termos da parceria',
  '{athlete} fecha primeiro patrocínio com {name}','{athlete} recusa propostas de patrocínio',
  'Patrocínio pessoal principal.','Patrocínio pessoal secundário.','Valor anual: {value}.','Duração: {n} temporada(s).','Patrocinador anterior: {name}.',
  '{athlete} aceita campanha da {name}','{athlete} conclui campanha com {name}','{athlete} e {name} remarcam campanha','{athlete} recusa campanha da {name}',
 ],
 'pt-PT':[
  '{name} fecha patrocínio com {athlete}','{athlete} renova a parceria com {name}','{athlete} e {name} terminam parceria',
  'Campanha com {name} marca a carreira de {athlete}','{athlete} recusa proposta de patrocínio da {name}',
  'Patrocínio da {name} gera debate na carreira de {athlete}','{athlete} e {name} revêm as condições do patrocínio',
  '{athlete} fecha primeiro patrocínio com {name}','{athlete} recusa propostas de patrocínio',
  'Patrocinador pessoal principal.','Patrocinador pessoal secundário.','Valor anual: {value}.','Duração: {n} época(s).','Patrocinador anterior: {name}.',
  '{athlete} aceita campanha da {name}','{athlete} conclui campanha com {name}','{athlete} e {name} reagendam campanha','{athlete} recusa campanha da {name}',
 ],
 'en-GB':en,'en-US':en,
 'es-ES':[
  '{name} firma un patrocinio con {athlete}','{athlete} renueva su acuerdo con {name}','{athlete} y {name} ponen fin al patrocinio',
  'La campaña de {name}, en el camino de {athlete}','{athlete} rechaza una oferta de patrocinio de {name}',
  'El patrocinio de {name} entra en el debate sobre {athlete}','{athlete} y {name} revisan las condiciones del patrocinio',
  '{athlete} cierra su primer patrocinio con {name}','{athlete} rechaza las ofertas de patrocinio',
  'Patrocinio personal principal.','Patrocinio personal secundario.','Valor anual: {value}.','Duración: {n} temporada(s).','Patrocinador anterior: {name}.',
  '{athlete} acepta la campaña de {name}','{athlete} completa la campaña de {name}','{athlete} y {name} reprograman la campaña','{athlete} rechaza la campaña de {name}',
 ],
 'es-AR':[
  '{name} cierra un acuerdo de patrocinio con {athlete}','{athlete} renueva su acuerdo con {name}','{athlete} y {name} cierran su etapa de patrocinio',
  'La campaña de {name} toma protagonismo en la carrera de {athlete}','{athlete} declina una oferta de patrocinio de {name}',
  'El patrocinio de {name} abre el debate en torno a {athlete}','{athlete} y {name} acuerdan nuevas condiciones',
  '{athlete} consigue su primer patrocinio con {name}','{athlete} rechaza las propuestas de patrocinio',
  'Patrocinio personal principal.','Patrocinio personal secundario.','Valor anual: {value}.','Duración: {n} temporada(s).','Patrocinador anterior: {name}.',
  '{athlete} acepta la campaña de {name}','{athlete} completa la campaña de {name}','{athlete} y {name} cambian la fecha de la campaña','{athlete} rechaza la campaña de {name}',
 ],
 'it-IT':[
  '{name} firma un accordo di sponsorizzazione con {athlete}','{athlete} rinnova con lo sponsor {name}','Termina l’accordo tra {athlete} e {name}',
  'Campagna di {name}, riflettori su {athlete}','{athlete} rifiuta la proposta di sponsorizzazione di {name}',
  'La sponsorizzazione di {name} fa discutere nella carriera di {athlete}','{athlete} e {name} rivedono i termini della sponsorizzazione',
  '{athlete} firma il primo accordo di sponsorizzazione con {name}','{athlete} rifiuta le proposte di sponsorizzazione',
  'Sponsor personale principale.','Sponsor personale secondario.','Valore annuo: {value}.','Durata: {n} stagioni.','Sponsor precedente: {name}.',
  '{athlete} accetta la campagna di {name}','{athlete} porta a termine la campagna di {name}','{athlete} e {name} riprogrammano la campagna','{athlete} rifiuta la campagna di {name}',
 ],
 'fr-FR':[
  '{name} conclut un partenariat avec {athlete}','{athlete} renouvelle son partenariat avec {name}','{athlete} et {name} mettent fin à leur partenariat',
  'La campagne de {name} place {athlete} dans la lumière','{athlete} décline l’offre de parrainage de {name}',
  'Le partenariat de {name} fait débat autour de {athlete}','{athlete} et {name} révisent leur accord de parrainage',
  'Premier partenariat pour {athlete} avec {name}','{athlete} décline les offres de parrainage',
  'Parrain personnel principal.','Parrain personnel secondaire.','Montant annuel : {value}.','Durée : {n} saison(s).','Partenaire précédent : {name}.',
  '{athlete} accepte la campagne de {name}','{athlete} termine la campagne de {name}','{athlete} et {name} reportent la campagne','{athlete} décline la campagne de {name}',
 ],
 'de-DE':[
  '{name} steigt bei {athlete} als Sponsor ein','{athlete} verlängert die Partnerschaft mit {name}','{athlete} und {name} beenden das Sponsoring',
  'Kampagne von {name} rückt {athlete} in den Fokus','{athlete} lehnt ein Sponsorenangebot von {name} ab',
  'Sponsoring von {name} sorgt bei {athlete} für Diskussionen','{athlete} und {name} einigen sich auf neue Sponsoringbedingungen',
  '{athlete} schließt ersten Sponsoringvertrag mit {name}','{athlete} lehnt Sponsorenangebote ab',
  'Persönlicher Hauptsponsor.','Persönlicher Zweitsponsor.','Jahreswert: {value}.','Laufzeit: {n} Saison(s).','Bisheriger Sponsor: {name}.',
  '{athlete} sagt für Kampagne von {name} zu','{athlete} schließt Kampagne mit {name} ab','{athlete} und {name} verlegen die Kampagne','{athlete} lehnt Kampagne von {name} ab',
 ],
 'nl-NL':[
  '{name} sluit sponsordeal met {athlete}','{athlete} verlengt de samenwerking met {name}','{athlete} en {name} beëindigen de sponsorovereenkomst',
  'Campagne van {name} zet {athlete} in de schijnwerpers','{athlete} slaat sponsoraanbod van {name} af',
  'Sponsoring door {name} leidt tot discussie rond {athlete}','{athlete} en {name} spreken nieuwe voorwaarden af',
  '{athlete} sluit eerste sponsordeal met {name}','{athlete} slaat sponsoraanbiedingen af',
  'Persoonlijke hoofdsponsor.','Secundaire persoonlijke sponsor.','Jaarwaarde: {value}.','Looptijd: {n} seizoen(en).','Vorige sponsor: {name}.',
  '{athlete} accepteert de campagne van {name}','{athlete} rondt de campagne van {name} af','{athlete} en {name} verplaatsen de campagne','{athlete} slaat de campagne van {name} af',
 ],
 ar:[
  '{name} تبرم اتفاق رعاية مع {athlete}','{athlete} يجدد الشراكة مع {name}','{athlete} و{name} ينهيان اتفاق الرعاية',
  'حملة {name} تسلط الضوء على {athlete}','{athlete} يرفض عرض رعاية من {name}',
  'رعاية {name} تثير نقاشاً حول {athlete}','{athlete} و{name} يتفقان على شروط رعاية جديدة',
  '{athlete} يوقع أول اتفاق رعاية مع {name}','{athlete} يرفض عروض الرعاية',
  'الراعي الشخصي الرئيسي.','الراعي الشخصي الثانوي.','القيمة السنوية: {value}.','مدة العقد بالمواسم: {n}.','الراعي السابق: {name}.',
  '{athlete} يقبل حملة {name}','{athlete} يكمل حملة {name}','{athlete} و{name} يعيدان جدولة الحملة','{athlete} يرفض حملة {name}',
 ],
 'ja-JP':[
  '{name}が{athlete}とスポンサー契約','{athlete}が{name}との契約を更新','{athlete}と{name}のスポンサー契約が終了',
  '{name}のキャンペーンで{athlete}に注目','{athlete}が{name}のスポンサー提案を辞退',
  '{name}とのスポンサー契約をめぐり{athlete}に注目','{athlete}と{name}が新たな契約条件で合意',
  '{athlete}が{name}と初のスポンサー契約','{athlete}がスポンサー提案を辞退',
  '個人メインスポンサー。','個人サブスポンサー。','年間契約額：{value}。','契約期間：{n}シーズン。','前スポンサー：{name}。',
  '{athlete}が{name}のキャンペーンを承諾','{athlete}が{name}のキャンペーンを完了','{athlete}と{name}がキャンペーンの日程を変更','{athlete}が{name}のキャンペーンを辞退',
 ],
 'ko-KR':[
  '{name}, {athlete}와 후원 계약 체결','{athlete}, {name}와 후원 계약 갱신','{athlete}와 {name}의 후원 계약 종료',
  '{name}의 캠페인으로 주목받는 {athlete}','{athlete}, {name}의 후원 제안 거절',
  '{athlete}를 둘러싼 {name} 후원 논의','{athlete}와 {name}, 새로운 후원 조건에 합의',
  '{athlete}, {name}와 첫 후원 계약 체결','{athlete}, 후원 제안 거절',
  '주 개인 후원사.','보조 개인 후원사.','연간 계약 금액: {value}.','계약 기간: {n}시즌.','이전 후원사: {name}.',
  '{athlete}, {name} 캠페인 수락','{athlete}, {name} 캠페인 완료','{athlete}와 {name}, 캠페인 일정 변경','{athlete}, {name} 캠페인 거절',
 ],
}
const standfirst:Record<PressLanguage,Record<SponsorStoryAction,string>>={
 'pt-BR':{signed:'O acordo comercial foi confirmado.',renewed:'O atleta e a marca oficializaram a renovação.',ended:'A parceria comercial foi encerrada.',campaign:'O episódio envolve o compromisso comercial do atleta.',refused:'A decisão não resultou em contrato.',crisis:'O episódio envolve uma parceria comercial registrada.',renegotiated:'Os novos termos do acordo foram confirmados.'},
 'pt-PT':{signed:'O acordo comercial foi confirmado.',renewed:'O jogador e a marca oficializaram a renovação.',ended:'A parceria comercial terminou.',campaign:'O episódio diz respeito ao compromisso comercial do jogador.',refused:'A decisão não deu origem a um contrato.',crisis:'O episódio diz respeito a uma parceria comercial registada.',renegotiated:'As novas condições do acordo foram confirmadas.'},
 'en-GB':{signed:'The commercial agreement has been confirmed.',renewed:'The player and brand have confirmed the renewal.',ended:'The commercial partnership has ended.',campaign:'The development concerns a commercial commitment for the player.',refused:'No contract resulted from the decision.',crisis:'The episode concerns a recorded commercial partnership.',renegotiated:'The parties confirmed the revised terms.'},
 'en-US':{signed:'The commercial agreement has been confirmed.',renewed:'The player and brand have confirmed the renewal.',ended:'The commercial partnership has ended.',campaign:'The development concerns a commercial commitment for the player.',refused:'No contract resulted from the decision.',crisis:'The episode concerns a recorded commercial partnership.',renegotiated:'The parties confirmed the revised terms.'},
 'es-ES':{signed:'El acuerdo comercial se ha confirmado.',renewed:'El futbolista y la marca han confirmado la renovación.',ended:'La relación comercial ha terminado.',campaign:'El episodio corresponde a un compromiso comercial del futbolista.',refused:'La decisión no dio lugar a un contrato.',crisis:'El episodio está relacionado con un patrocinio registrado.',renegotiated:'Las partes han confirmado las nuevas condiciones.'},
 'es-AR':{signed:'El acuerdo comercial quedó confirmado.',renewed:'El jugador y la marca oficializaron la renovación.',ended:'La relación comercial llegó a su fin.',campaign:'El episodio se dio en el marco de un compromiso comercial del jugador.',refused:'La decisión no dio lugar a un contrato.',crisis:'El episodio está vinculado a un patrocinio registrado.',renegotiated:'Las partes confirmaron los nuevos términos.'},
 'it-IT':{signed:'L’accordo commerciale è stato confermato.',renewed:'Il giocatore e il marchio hanno ufficializzato il rinnovo.',ended:'La collaborazione commerciale si è conclusa.',campaign:'La notizia riguarda un impegno commerciale del giocatore.',refused:'La decisione non ha portato a un contratto.',crisis:'L’episodio riguarda una sponsorizzazione registrata.',renegotiated:'Le parti hanno confermato i nuovi termini dell’accordo.'},
 'fr-FR':{signed:'L’accord commercial est confirmé.',renewed:'Le joueur et la marque ont officialisé le renouvellement.',ended:'Le partenariat commercial a pris fin.',campaign:'Il s’agit d’un engagement commercial du joueur.',refused:'La décision n’a débouché sur aucun contrat.',crisis:'L’épisode concerne un partenariat commercial enregistré.',renegotiated:'Les nouvelles conditions ont été confirmées.'},
 'de-DE':{signed:'Die Geschäftsvereinbarung wurde bestätigt.',renewed:'Spieler und Marke haben die Verlängerung bestätigt.',ended:'Die geschäftliche Partnerschaft endete.',campaign:'Die Meldung betrifft eine geschäftliche Verpflichtung des Spielers.',refused:'Aus der Entscheidung ging kein Vertrag hervor.',crisis:'Die Meldung betrifft eine erfasste Sponsoringpartnerschaft.',renegotiated:'Die neuen Vertragsbedingungen wurden bestätigt.'},
 'nl-NL':{signed:'De commerciële overeenkomst is bevestigd.',renewed:'Speler en merk hebben de verlenging bevestigd.',ended:'De commerciële samenwerking is beëindigd.',campaign:'Het nieuws betreft een commerciële verplichting van de speler.',refused:'Uit de beslissing volgde geen contract.',crisis:'Het voorval betreft een vastgelegde sponsorovereenkomst.',renegotiated:'De partijen hebben de herziene voorwaarden bevestigd.'},
 ar:{signed:'تأكد الاتفاق التجاري.',renewed:'أكد اللاعب والعلامة التجارية التجديد.',ended:'انتهت الشراكة التجارية.',campaign:'يتعلق الخبر بالتزام تجاري للاعب.',refused:'لم ينتج عن القرار عقد.',crisis:'يتعلق الخبر بشراكة تجارية مسجلة.',renegotiated:'أكد الطرفان الشروط المعدلة.'},
 'ja-JP':{signed:'スポンサー契約が正式に確認された。',renewed:'選手と企業が契約更新を発表した。',ended:'スポンサー契約は終了した。',campaign:'選手の商業活動に関する発表。',refused:'今回の提案は契約に至らなかった。',crisis:'記録されたスポンサー契約に関する出来事。',renegotiated:'新たな契約条件が確認された。'},
 'ko-KR':{signed:'후원 계약이 확인됐다.',renewed:'선수와 후원사가 계약 갱신을 확인했다.',ended:'상업적 파트너십이 종료됐다.',campaign:'선수의 상업 일정과 관련된 소식이다.',refused:'제안은 계약으로 이어지지 않았다.',crisis:'기록된 후원 관계와 관련된 소식이다.',renegotiated:'변경된 계약 조건이 확인됐다.'},
}
const singularDuration:Partial<Record<PressLanguage,string>>={
 'it-IT':'Durata: {n} stagione.', 'de-DE':'Laufzeit: {n} Saison.',
}
const fill=(template:string,values:Record<string,string>)=>template.replace(/\{(\w+)\}/g,(_,key:string)=>values[key]??'')
export function localizedSponsorPress(d:SponsorStory,language:PressLanguage,athlete:string,formatMoney:(n:number)=>string,formatNumber:(n:number)=>string){
 const [signed,renewed,ended,campaign,refused,crisis,renegotiated,first,noName,main,secondary,annual,duration,previous,accepted,completed,rescheduled,declined]=copy[language]
 const heading=(!d.name&&d.action==='refused')?noName:d.action==='signed'&&d.first?first:d.action==='campaign'&&d.campaignStatus?
  {accepted,completed,rescheduled,declined}[d.campaignStatus]:{signed,renewed,ended,campaign,refused,crisis,renegotiated}[d.action]
 const headline=fill(heading,{athlete,name:d.name??''})
 const hasDeal=['signed','renewed','renegotiated'].includes(d.action)
 const deck=standfirst[language][d.action]+(hasDeal&&d.slot?' '+(d.slot==='main'?main:secondary):'')
 const details=[
  d.annual!==undefined?fill(annual,{value:formatMoney(d.annual)}):'',
  d.duration!==undefined?fill(d.duration===1?(singularDuration[language]??duration.replace(/\((?:s|en)\)/g,'')):
   duration.replace(/\((s|en)\)/g,'$1'),{n:formatNumber(d.duration)}):'',
  d.priorName?fill(previous,{name:d.priorName}):'',
 ].filter(Boolean)
 return {headline,deck,details}
}
