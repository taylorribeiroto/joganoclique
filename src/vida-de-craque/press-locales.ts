import {localizedPressMemory,validPressMemory} from './press-memory.ts'
import {isOffPitchMedia} from './off-pitch-media.ts'
import {localizedOffPitchCopy} from './press-off-pitch.ts'
import {localizedEncounterCopy,publishedEncounter} from './press-encounters.ts'
import { localizedSponsorPress, validSponsorStory } from './sponsor-press.ts'
import { PRESS_LANGUAGES, PRESS_UI_KEYS, PRESS_UI_DATA, PRESS_SECTION_KEYS, PRESS_SECTION_DATA, type PressLanguage, type PressUIKey } from './press-ui-data.ts'
import { PRESS_HEADLINE_KEYS, PRESS_HEADLINE_DATA, type PressHeadlineKey } from './press-headline-data.ts'
import { PRESS_DETAIL_KEYS, PRESS_DETAIL_DATA, type PressDetailKey } from './press-story-detail-data.ts'
import { PRESS_STORY_CONTEXT_KEYS, PRESS_STORY_CONTEXT_DATA, type PressStoryContext } from './press-story-context-data.ts'
import type { PressBrand } from './press-brands.ts'
import type { PressFact, PressImpact } from './press-facts.ts'
import { localizedCareerTopic,localizedKickResult } from './career-news-locales.ts'
import { celebrityInfo } from './celebrity-events.ts'

type Vehicle=Pick<PressBrand,'id'>|string
type Values=Record<string,string|number>
const BRAND_LOCALE:Record<string,readonly [PressLanguage,string]>={
 local:['pt-BR','pt-BR'],br:['pt-BR','pt-BR'],pt:['pt-PT','pt-PT'],
 gb:['en-GB','en-GB'],us:['en-US','en-US'],ca:['en-US','en-CA'],
 es:['es-ES','es-ES'],ar:['es-AR','es-AR'],it:['it-IT','it-IT'],fr:['fr-FR','fr-FR'],de:['de-DE','de-DE'],nl:['nl-NL','nl-NL'],
 sa:['ar','ar-SA'],qa:['ar','ar-QA'],ae:['ar','ar-AE'],jp:['ja-JP','ja-JP'],kr:['ko-KR','ko-KR'],
}
const illustrationLabel:Record<PressLanguage,string>={
 'pt-BR':'Imagem ilustrativa','pt-PT':'Imagem ilustrativa','en-GB':'Illustrative image','en-US':'Illustrative image',
 'es-ES':'Imagen ilustrativa','es-AR':'Imagen ilustrativa','it-IT':'Immagine illustrativa','fr-FR':'Image d’illustration',
 'de-DE':'Symbolbild','nl-NL':'Illustratief beeld',ar:'صورة توضيحية','ja-JP':'イメージ画像','ko-KR':'참고 이미지',
}
const TAGLINES:Record<string,string>={
 local:'O futebol perto de você',br:'O jogo por todos os ângulos',pt:'O futebol contado de perto',
 gb:'Football in focus',us:'Soccer on the main stage',ca:'Soccer on the rise',
 es:'El fútbol en titulares',ar:'El fútbol desde la tribuna',it:'La voce del pallone',fr:'Le football au-delà du score',
 de:'Direkt am Ball',nl:'Voetbal vanuit alle hoeken',sa:'رحلة جديدة في كرة القدم',qa:'اللقطات التي تصنع الأخبار',ae:'كرة القدم في قلب الخبر',
 jp:'試合を細部まで',kr:'터치라인에서 전하는 소식',
}
const METRIC_KEYS=['cash','friends','locker','fans','fame','exposure','reputation','mental','fitness','market','coach','recovery','rating','prestige','technique','discipline','family','preparation','offers'] as const
const metrics:Record<PressLanguage,string>={
 'pt-BR':'Saldo|Amigos|Vestiário|Relação com a torcida|Fama|Exposição|Reputação|Mental|Físico|Valor de mercado|Confiança do treinador|Jogos de recuperação restantes|Overall|Prestígio|Técnica|Disciplina|Família|Preparação|Propostas recebidas',
 'pt-PT':'Saldo|Amigos|Balneário|Relação com os adeptos|Fama|Visibilidade|Reputação|Mental|Físico|Valor de mercado|Confiança do treinador|Jogos de recuperação restantes|Avaliação geral|Prestígio|Técnica|Disciplina|Família|Preparação|Propostas recebidas',
 'en-GB':'Balance|Friends|Dressing room|Fan relations|Fame|Exposure|Reputation|Mental|Fitness|Market value|Manager’s trust|Recovery matches remaining|Overall rating|Prestige|Technique|Discipline|Family|Readiness|Offers received',
 'en-US':'Balance|Friends|Locker room|Fan relations|Fame|Exposure|Reputation|Mental|Fitness|Market value|Coach’s trust|Recovery games remaining|Overall rating|Prestige|Technique|Discipline|Family|Readiness|Offers received',
 'es-ES':'Saldo|Amigos|Vestuario|Relación con la afición|Fama|Visibilidad|Reputación|Mental|Físico|Valor de mercado|Confianza del entrenador|Partidos de recuperación restantes|Valoración general|Prestigio|Técnica|Disciplina|Familia|Preparación|Ofertas recibidas',
 'es-AR':'Saldo|Amigos|Vestuario|Relación con la hinchada|Fama|Visibilidad|Reputación|Mental|Físico|Valor de mercado|Confianza del técnico|Partidos de recuperación restantes|Valoración general|Prestigio|Técnica|Disciplina|Familia|Preparación|Ofertas recibidas',
 'it-IT':'Saldo|Amici|Spogliatoio|Rapporto con i tifosi|Fama|Visibilità|Reputazione|Mentalità|Forma fisica|Valore di mercato|Fiducia dell’allenatore|Partite di recupero rimanenti|Valutazione generale|Prestigio|Tecnica|Disciplina|Famiglia|Preparazione|Offerte ricevute',
 'fr-FR':'Solde|Amis|Vestiaire|Relation avec les supporteurs|Notoriété|Visibilité|Réputation|Mental|Condition physique|Valeur marchande|Confiance de l’entraîneur|Matchs d’indisponibilité restants|Évaluation générale|Prestige|Technique|Discipline|Famille|Préparation|Offres reçues',
 'de-DE':'Kontostand|Freunde|Mannschaftskabine|Verhältnis zu den Fans|Bekanntheit|Sichtbarkeit|Ruf|Mentalität|Fitness|Marktwert|Vertrauen des Trainers|Verbleibende Spiele bis zur Genesung|Gesamtwertung|Ansehen|Technik|Disziplin|Familie|Vorbereitung|Eingegangene Angebote',
 'nl-NL':'Saldo|Vrienden|Kleedkamer|Band met de supporters|Bekendheid|Zichtbaarheid|Reputatie|Mentaliteit|Conditie|Marktwaarde|Vertrouwen van de trainer|Resterende wedstrijden tot herstel|Totale beoordeling|Aanzien|Techniek|Discipline|Familie|Voorbereiding|Ontvangen aanbiedingen',
 ar:'الرصيد|الأصدقاء|غرفة الملابس|العلاقة مع الجماهير|الشهرة|الظهور الإعلامي|السمعة|الحالة الذهنية|اللياقة|القيمة السوقية|ثقة المدرب|المباريات المتبقية للتعافي|التقييم العام|المكانة|المهارة|الانضباط|العائلة|الجاهزية|العروض الواردة',
 'ja-JP':'残高|友人|ロッカールーム|ファンとの関係|知名度|露出度|評判|メンタル|体力|市場価値|監督からの信頼|回復までの残り試合数|総合評価|名声|技術|規律|家族|準備状態|届いたオファー',
 'ko-KR':'잔액|친구|라커룸|팬과의 관계|인지도|노출도|평판|정신력|체력|시장 가치|감독의 신뢰|회복까지 남은 경기|종합 평점|명성|기술|규율|가족|준비도|받은 제안',
}
const ROLE_KEYS=['starter','bench','minutes','other'] as const
const roles:Record<PressLanguage,string>={
 'pt-BR':'Time titular|Banco de reservas|Disputa por minutos|Papel no elenco','pt-PT':'Onze inicial|Banco de suplentes|Disputa por minutos|Papel no plantel',
 'en-GB':'Starting line-up|Substitutes’ bench|Competing for minutes|Squad role','en-US':'Starting lineup|Substitutes’ bench|Competing for minutes|Squad role',
 'es-ES':'Once titular|Banquillo|Disputa por minutos|Papel en la plantilla','es-AR':'Once titular|Banco de suplentes|Disputa por minutos|Papel en el plantel',
 'it-IT':'Titolare|Panchina|Corsa ai minuti|Ruolo in rosa','fr-FR':'Titulaire|Banc des remplaçants|Course au temps de jeu|Rôle dans l’effectif',
 'de-DE':'Startelf|Ersatzbank|Kampf um Einsatzzeit|Rolle im Kader','nl-NL':'Basiself|Reservebank|Strijd om speeltijd|Rol in de selectie',
 ar:'التشكيلة الأساسية|مقاعد البدلاء|المنافسة على دقائق اللعب|الدور في التشكيلة',
 'ja-JP':'先発|ベンチ|出場時間を競う|チームでの役割','ko-KR':'선발|벤치|출전 경쟁|선수단 내 역할',
}
function dictionary<K extends string>(keys:readonly K[],values:string):Record<K,string>{
 const parts=values.split('|')
 if(parts.length!==keys.length)throw new Error('Dados de localização do jornal incompletos')
 return Object.fromEntries(keys.map((key,i)=>[key,parts[i]])) as Record<K,string>
}
const packs=new Map(PRESS_LANGUAGES.map(group=>[group,{
 ui:dictionary(PRESS_UI_KEYS,PRESS_UI_DATA[group]),
 sections:dictionary(PRESS_SECTION_KEYS,PRESS_SECTION_DATA[group]),
 headlines:dictionary(PRESS_HEADLINE_KEYS,PRESS_HEADLINE_DATA[group]),
 details:dictionary(PRESS_DETAIL_KEYS,PRESS_DETAIL_DATA[group]),
 context:dictionary(PRESS_STORY_CONTEXT_KEYS,PRESS_STORY_CONTEXT_DATA[group]),
 metrics:dictionary(METRIC_KEYS,metrics[group]),roles:dictionary(ROLE_KEYS,roles[group]),
}]))
const brandId=(brand:Vehicle)=>typeof brand==='string'?brand:brand.id
export function pressLocaleForBrand(brand:Vehicle){
 const [group,code]=BRAND_LOCALE[brandId(brand)]??BRAND_LOCALE.local
 return {group,code,dir:group==='ar'?'rtl' as const:'ltr' as const,...packs.get(group)!}
}
const fill=(template:string,values:Values)=>template.replace(/\{(\w+)\}/g,(_match,key)=>String(values[key]??''))
export function pressUI(brand:Vehicle,key:PressUIKey,values:Values={}){
 return fill(pressLocaleForBrand(brand).ui[key],values)
}
export const pressIllustrationLabel=(brand:Vehicle)=>illustrationLabel[pressLocaleForBrand(brand).group]
export const pressTagline=(brand:PressBrand)=>TAGLINES[brand.id]??brand.tagline
export function pressCategoryLabel(brand:Vehicle,key:string){
 return key==='Todas'?pressUI(brand,'cover'):key==='Boas notícias'?pressUI(brand,'good'):pressLocaleForBrand(brand).sections[key as keyof ReturnType<typeof pressLocaleForBrand>['sections']]??key
}
export const pressMetricLabel=(brand:Vehicle,metric:PressImpact)=>(pressLocaleForBrand(brand).metrics as Partial<Record<PressImpact["key"],string>>)[metric.key]??metric.label
export function pressNumber(brand:Vehicle,n:number){
 return n.toLocaleString(pressLocaleForBrand(brand).code,{maximumFractionDigits:2})
}
export function pressLocalizedImpactValue(brand:Vehicle,n:number,unit:PressImpact['unit']){
 if(unit==='R$')return n.toLocaleString(pressLocaleForBrand(brand).code,{style:'currency',currency:'BRL',maximumFractionDigits:2})
 return pressNumber(brand,n)
}
export function pressList(brand:Vehicle,items:readonly string[]){
 return new Intl.ListFormat(pressLocaleForBrand(brand).code).format(items)
}
/** Only facts with a verified score get a scoreboard in the studio. */
export function pressScoreline(brand:Vehicle,fact:Pick<PressFact,'details'>){
 const score=fact.details?.score
 if(!score||!Number.isInteger(score.home)||!Number.isInteger(score.away)||score.home<0||score.away<0)return
 return pressNumber(brand,score.home)+' – '+pressNumber(brand,score.away)
}
export function pressLocalizedDate(brand:Vehicle,fact:Pick<PressFact,'season'|'round'>){
 return [fact.season>0?pressUI(brand,'seasonLabel',{n:pressNumber(brand,fact.season)}):pressUI(brand,'undated'),
  fact.round!==undefined?pressUI(brand,'roundLabel',{n:pressNumber(brand,fact.round)}):''].filter(Boolean).join(' · ')
}
const regionCodes:Record<string,string>={
 'brasil':'BR','portugal':'PT','argentina':'AR','inglaterra':'GB','espanha':'ES','italia':'IT','franca':'FR','alemanha':'DE',
 'estados unidos':'US','canada':'CA','paises baixos':'NL','holanda':'NL','arabia saudita':'SA','catar':'QA',
 'emirados arabes unidos':'AE','japao':'JP','coreia do sul':'KR',
}
const countryKey=(name:string)=>name.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim().replace(/^selecao (?:do |da |dos |das )?/,'')
const england:Record<PressLanguage,string>={
 'pt-BR':'Inglaterra','pt-PT':'Inglaterra','en-GB':'England','en-US':'England','es-ES':'Inglaterra','es-AR':'Inglaterra','it-IT':'Inghilterra',
 'fr-FR':'Angleterre','de-DE':'England','nl-NL':'Engeland',ar:'إنجلترا','ja-JP':'イングランド','ko-KR':'잉글랜드',
}
export function pressCountryLabel(brand:Vehicle,country:string=''){
 const region=regionCodes[countryKey(country)]
 if(!region)return country||pressUI(brand,'localDesk')
 const {group,code}=pressLocaleForBrand(brand)
 if(region==='GB')return england[group]
 return new Intl.DisplayNames([code],{type:'region'}).of(region)??country
}
export function pressRole(fact:PressFact):'starter'|'bench'|'minutes'|'other'{
 if(fact.news?.eventId!=='treinador')return 'other'
 const line=fact.news.summary
 return line.includes('Você começará no banco de reservas.')?'bench':
  line.includes('Você conquistou a vaga entre os titulares!')?'starter':line.includes('Você entrou na disputa por minutos.')?'minutes':'other'
}
export const pressRoleLabel=(brand:Vehicle,fact:PressFact)=>pressLocaleForBrand(brand).roles[pressRole(fact)]
const kindHead:Record<PressFact['kind'],PressHeadlineKey>={
 start:'start',debut:'debut','first-goal':'strong',transfer:'transferTalk',sponsor:'decision',injury:'injury',selection:'selection','national-match':'season',naturalization:'naturalTalk',
 award:'award',title:'title',relegation:'relegation',season:'season','strong-form':'strong','weak-form':'weak','match-win':'win','match-draw':'draw',
 'match-loss':'loss','market-value':'rising',offers:'offers',controversy:'controversy',relationship:'relationship',coach:'coach',retirement:'retirement',choice:'decision',
}
const firstGoalHeadline:Record<PressLanguage,string>={
 'pt-BR':'{athlete} marca o primeiro gol da carreira','pt-PT':'{athlete} marca o primeiro golo da carreira',
 'en-GB':'{athlete} scores first career goal','en-US':'{athlete} scores first career goal',
 'es-ES':'{athlete} marca su primer gol','es-AR':'{athlete} marca su primer gol',
 'it-IT':'{athlete} segna il primo gol in carriera','fr-FR':'{athlete} inscrit son premier but en carrière',
 'de-DE':'{athlete} erzielt das erste Tor der Karriere','nl-NL':'{athlete} maakt eerste doelpunt in de carrière',
 ar:'{athlete} يسجل الهدف الأول في مسيرته','ja-JP':'{athlete}がキャリア初ゴール','ko-KR':'{athlete}, 커리어 첫 골',
}
const nationalMatchHeadlines:Record<PressLanguage,readonly [string,string]>={
 'pt-BR':['Estreia pela seleção','Resultado do amistoso internacional'],'pt-PT':['Estreia pela seleção','Resultado do jogo amigável'],
 'en-GB':['International debut','International friendly result'],'en-US':['International debut','International friendly result'],
 'es-ES':['Debut con la selección','Resultado del amistoso internacional'],'es-AR':['Debut con la selección','Resultado del amistoso internacional'],
 'it-IT':['Esordio in nazionale','Risultato dell’amichevole internazionale'],'fr-FR':['Débuts en sélection','Résultat du match amical international'],
 'de-DE':['Debüt in der Nationalmannschaft','Ergebnis des Länderspiels'],'nl-NL':['Debuut in het nationale elftal','Uitslag van de oefeninterland'],
 ar:['الظهور الأول مع المنتخب','نتيجة المباراة الدولية الودية'],'ja-JP':['代表デビュー','国際親善試合の結果'],'ko-KR':['국가대표 데뷔','국제 친선 경기 결과'],
}
const medicalUpdate:Record<PressLanguage,string>={
 'pt-BR':'Boletim médico de {athlete}','pt-PT':'Boletim clínico de {athlete}',
 'en-GB':'Medical update on {athlete}','en-US':'Medical update on {athlete}',
 'es-ES':'Parte médico de {athlete}','es-AR':'Parte médico de {athlete}',
 'it-IT':'Aggiornamento medico su {athlete}','fr-FR':'Point médical sur {athlete}',
 'de-DE':'Medizinischer Bericht zu {athlete}','nl-NL':'Medische update over {athlete}',
 ar:'تحديث طبي عن {athlete}','ja-JP':'{athlete}のコンディション情報','ko-KR':'{athlete}의 메디컬 업데이트',
}
const cleanup=(text:string)=>text.replace(/(?:\s+|^)(?:A decisão influenciará seu rendimento e as próximas oportunidades\.|A decisão influencia o futuro da carreira\.)\s*/g,' ').trim()
function inflect(template:string,number:number){
 return template.replace(/(\p{L}+)\((\p{L}+)\)/gu,(_m,word,suffix)=>number===1?word:word+suffix)
  .replace('stagione/i',number===1?'stagione':'stagioni').replace('partita/e',number===1?'partita':'partite')
  .replace('presenze',number===1?'presenza':'presenze')
}
const seedHash=(v:string)=>Array.from(v).reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261)
const decline=(n:NonNullable<PressFact['news']>)=>/^(?:recusar|rejeitar|declinar|continuar no |ficar no )/i.test(n.choice)
function articleContext(fact:PressFact):PressStoryContext|undefined{
 const {kind,news}=fact
 if(kind==='debut'&&Number.isFinite(fact.age))return 'debutAge'
 if(kind==='retirement'&&Number.isFinite(fact.age))return 'retirementAge'
 if(!news)return
 if(kind==='transfer'&&news.choice==='Retornar ao clube de origem')return 'returnLoan'
 const id=news.eventId
 const choice=news.choice
 if(id==='story-vida-publica-presidencia-pais'&&choice==='Aparecer na campanha')return 'campaign'
 if(id==='story-vida-publica-presidente-clube'&&choice==='Criticar o presidente em público')return 'board'
 if(id==='story-vida-publica-organizada'&&choice==='Confrontar as críticas com palavras')return 'fans'
 if(id==='story-vida-publica-jornal-inventa'&&/^(Pedir correção|Processar o jornal)/.test(choice))return 'falseReport'
 if(id==='story-vida-publica-trair-relacao'&&choice==='Aceitar o encontro escondido'&&news.headline.includes('termina o relacionamento'))return 'breakup'
 if(id==='story-vida-publica-jornalista-debate'&&choice==='Rebater com seus números')return 'mediaArgument'
 if(id==='polemica-apostas'&&/^Defender/.test(choice))return 'bettingCase'
 if(id==='polemica-drogas'&&/^Defender/.test(choice))return 'friendIncident'
}
function articleType(fact:PressFact):PressHeadlineKey{
 const {kind,news,details}=fact
 if(kind==='transfer'){
  if(details?.transferType==='loan'||/^Ir por empréstimo ao /i.test(news?.choice??''))return 'loan'
  if(details?.transferType==='transfer'||/^Assinar com /i.test(news?.choice??''))return 'signed'
  if(news&&decline(news))return 'declined'
  if(/^Ficar em /i.test(news?.choice??'')||/^Retornar ao /i.test(news?.choice??''))return 'stayed'
  if(news&&/pedir|solicitar/i.test(news.choice)&&/contrat|transfer|rescis/i.test(news.choice))return 'request'
 }
 if(kind==='sponsor'){
  if(details?.sponsor)return 'sponsor'
  if(news&&decline(news))return 'sponsorDeclined'
 }
 if(kind==='injury'&&news&&!news.injury){
  // A follow-up can report a setback or a decision without confirming a new injury.
  if(/recuperação|retorno gradual|antecipa a volta/i.test(news.headline)&&!/recaída|adia/i.test(news.headline))return 'recovered'
 }
 if(kind==='coach'){
  const role=pressRole(fact)
  if(role!=='other')return role
 }
 if(kind==='naturalization'&&news&&/^(Aceitar|Naturalizar-se|Concluir)/i.test(news.choice)&&!/recus|descartar/i.test(news.headline))return 'naturalized'
 if(kind==='market-value')return fact.impacts.find(change=>change.key==='market')?.delta!<0||fact.tone==='ruim'?'falling':'rising'
 if(news?.eventId.startsWith('podcast-'))return 'podcast'
 if(kind==='choice'&&fact.category==='Vida pessoal')return 'personal'
 if((kind==='match-win'||kind==='match-draw'||kind==='match-loss')&&!fact.opponent)return 'season'
 return kindHead[kind]
}
export function localizedPressStory(fact:PressFact,brand:PressBrand,athleteName?:string){
 const locale=pressLocaleForBrand(brand)
 const detail=fact.details
 const type=articleType(fact)
 const context=articleContext(fact)
 const data={
  athlete:athleteName||pressUI(brand,'playerDefault'),
  club:fact.club||pressUI(brand,'clubDefault'),opponent:fact.opponent??'',
  sponsor:detail?.sponsor??'',n:Number.isFinite(fact.age)?pressNumber(brand,fact.age):'',
 }
 const memory=validPressMemory(detail?.memory,fact.season)?localizedPressMemory(detail.memory,locale.group,data.club,
  n=>pressNumber(brand,n),n=>fill(inflect(locale.details.matches,n),{n:pressNumber(brand,n)})):''
 const commercial=detail?.sponsorStory
 if(validSponsorStory(commercial)){
  const story=localizedSponsorPress(commercial,locale.group,data.athlete,
   value=>pressLocalizedImpactValue(brand,value,'R$'),value=>pressNumber(brand,value))
  const exactBonus=typeof detail?.bonus==='number'&&Number.isFinite(detail.bonus)&&detail.bonus>0?
   fill(locale.details.bonus,{value:pressLocalizedImpactValue(brand,detail.bonus,'R$')}):''
  const isOriginal=locale.group==='pt-BR'
  const remainder=isOriginal&&fact.body!==fact.summary?cleanup(fact.body.startsWith(fact.summary)?fact.body.slice(fact.summary.length):fact.body):''
  return {headline:isOriginal?fact.headline:story.headline,deck:isOriginal?fact.summary:story.deck,
   body:[remainder,...story.details,exactBonus].filter(Boolean).join('\n\n'),source:isOriginal?'':fact.body.trim()||fact.summary.trim()}
 }
 if(locale.group==='pt-BR'){
  const source=cleanup(fact.body===fact.summary?'':fact.body.startsWith(fact.summary)?fact.body.slice(fact.summary.length):fact.body)
  return {headline:fact.headline,deck:fact.summary,body:[source,memory].filter(Boolean).join('\n\n'),source:''}
 }
 if(fact.news&&fact.editorial&&isOffPitchMedia(fact.news.eventId)){
  const offPitch=localizedOffPitchCopy(locale.group,fact.editorial)
  if(offPitch)return {headline:offPitch.headline+' · '+data.athlete,deck:offPitch.deck,
   body:pressLocalizedDate(brand,fact),source:fact.body}
 }
 const encounter=publishedEncounter(fact)
 if(encounter){
  const story=localizedEncounterCopy(locale.group,encounter)
  return {headline:context==='breakup'?fill(locale.context.breakup,data):story.headline+' · '+data.athlete,deck:story.deck,
   body:pressLocalizedDate(brand,fact),source:fact.body}
 }
 if(fact.editorial&&!['transferencia','lesao','aposentadoria'].includes(fact.editorial)){
  const star=fact.radar?.[1]?celebrityInfo(fact.radar[1])?.[1]:undefined
  const score=detail?.score&&fact.opponent?fact.club+' '+pressNumber(brand,detail.score.home)+'–'+pressNumber(brand,detail.score.away)+' '+fact.opponent:undefined
  const suffix=score?['golDecisivo','erroDecisivo','penalti','falta','expulsao'].includes(fact.editorial)?score:undefined:undefined
  const heading=localizedCareerTopic(locale.group,fact.editorial)
  const kick=localizedKickResult(locale.group,fact.news?.eventId)
  return {headline:heading+(kick?' ('+kick+')':'')+' · '+data.athlete+(star?' / '+star:''),deck:suffix??star??fact.club,
   body:pressLocalizedDate(brand,fact),source:fact.body}
 }
 if(fact.kind==='first-goal'){
  const score=detail?.score
  const at=detail?.goalMinute
  return {headline:fill(firstGoalHeadline[locale.group],data),
   deck:score&&fact.opponent?`${fact.club} ${pressNumber(brand,score.home)} × ${pressNumber(brand,score.away)} ${fact.opponent}${at?' · '+pressNumber(brand,at)+'′':''}`:fact.club,
   body:pressLocalizedDate(brand,fact),source:fact.body}
 }
 if(fact.kind==='national-match')return {headline:nationalMatchHeadlines[locale.group][fact.news?.eventId==='estreia-pela-selecao-confirmada'?0:1],
  deck:fact.headline,body:pressLocalizedDate(brand,fact),source:fact.body}
 const salt=seedHash(fact.id+'|'+brand.id)
 const alias=({signed:'signedAlt',sponsor:'sponsorAlt',injury:'injuryAlt',win:'winAlt'} as Partial<Record<PressHeadlineKey,PressHeadlineKey>>)[type]
 const head=context?locale.context[context]:type==='injury'&&fact.news&&!fact.news.injury?medicalUpdate[locale.group]:locale.headlines[alias&&salt%2?alias:type]
 const exactScore=detail?.score&&fact.opponent?[detail.score.home,detail.score.away].map(i=>pressNumber(brand,i)).join('–'):''
 const headline=(detail?.rivalry?detail.rivalry+': ':'')+fill(head,data)+(exactScore?' · '+exactScore:'')
 const sentence=(key:PressDetailKey,values:Values={})=>fill(locale.details[key],{...data,...values})
 const n=(number:number)=>pressNumber(brand,number)
 const quantity=(key:PressDetailKey,number:number)=>fill(inflect(locale.details[key],number),{...data,n:n(number)})
 const isNumber=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)
 const paragraphs:string[]=[]
 if(type==='signed')paragraphs.push(sentence('move'))
 if(context==='returnLoan')paragraphs.push(sentence('returnLoan'))
 if(type==='loan')paragraphs.push(sentence('loan'))
 if(type==='declined')paragraphs.push(sentence('declined'))
 if(type==='request')paragraphs.push(sentence('transferAsked'))
 if(type==='starter')paragraphs.push(sentence('roleStarter'))
 if(type==='bench')paragraphs.push(sentence('roleBench'))
 if(type==='minutes')paragraphs.push(sentence('roleMinutes'))
 if(type==='sponsor')paragraphs.push(sentence('sponsor'))
 if(type==='podcast'){
  const eventId=fact.news?.eventId??''
  const choice=fact.news?.choice??''
  if(eventId.startsWith('podcast-question-'))paragraphs.push(sentence('inviteAnswer'))
  else if(eventId.startsWith('podcast-invite-')&&/^Aceitar o convite/i.test(choice))paragraphs.push(sentence('inviteAccept'))
  else if(eventId.startsWith('podcast-invite-')&&/^Recusar o convite/i.test(choice))paragraphs.push(sentence('inviteDecline'))
 }
 if(isNumber(detail?.contractSeasons)&&detail.contractSeasons>=1&&['signed','loan'].includes(type))paragraphs.push(quantity('term',detail.contractSeasons))
 if(fact.offers?.length){
  paragraphs.push(sentence('offer',{list:pressList(brand,fact.offers)}),sentence('noSignature'))
 }
 if(exactScore)paragraphs.push(sentence('score',{score:exactScore}))
 const nationalTeam=detail?.nationalTeam??(type==='naturalized'?fact.news?.choice.replace(/^Naturalizar-se em /,''):undefined)
 if(nationalTeam)paragraphs.push(sentence('nationalTeam',{team:pressCountryLabel(brand,nationalTeam)}))
 if(detail?.competitions?.length)paragraphs.push(sentence('titleList',{list:pressList(brand,detail.competitions)}))
 if(detail?.prizes?.length)paragraphs.push(sentence('awardList',{list:pressList(brand,detail.prizes)}))
 const market=fact.kind==='market-value'?fact.impacts.find(impact=>impact.key==='market'):undefined
 if(market)paragraphs.push(sentence('market',{before:pressLocalizedImpactValue(brand,market.before,'R$'),after:pressLocalizedImpactValue(brand,market.after,'R$')}))
 if(isNumber(detail?.bonus)&&type==='sponsor')paragraphs.push(sentence('bonus',{value:pressLocalizedImpactValue(brand,detail.bonus,'R$')}))
 const outlook=(fact.news?.future??'').match(/^(?:Previsão(?: inicial)?:?|Previsão de)\s*(?:de\s+)?(\d+) jogos? fora\b/i)
 if(outlook&&fact.kind==='injury')paragraphs.push(quantity('recovery',Number(outlook[1])))
 const performance=(['matches','goals','assists'] as const).flatMap((key,i)=>{
  const number=[detail?.matches,detail?.playerGoals,detail?.playerAssists][i]
  return isNumber(number)?[quantity(key,number)]:[]
 })
 if(performance.length)paragraphs.push(sentence('participation',{list:pressList(brand,performance)}))
 if(isNumber(detail?.minutes))paragraphs.push(sentence('minutes',{n:n(detail.minutes)}))
 if(isNumber(detail?.averageRating))paragraphs.push(sentence('rating',{n:n(detail.averageRating)}))
 if(!paragraphs.length&&context!=='retirementAge'&&context!=='debutAge'&&isNumber(fact.age))paragraphs.push(sentence('age',{n:n(fact.age)}))
 return {headline,deck:paragraphs[0]??'',body:[...paragraphs.slice(1),memory].filter(Boolean).join('\n\n'),source:fact.body.trim()||fact.summary.trim()}
}
