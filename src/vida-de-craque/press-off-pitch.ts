import type {HeadlineTopic} from './career-news-topics.ts'
import type {PressLanguage} from './press-ui-data.ts'

export const OFF_PITCH_TOPICS=['projetoSocial','debatePublico','midiaPolemica','midiaEsportiva'] as const
type Topic=(typeof OFF_PITCH_TOPICS)[number]
type Copy=[title:string,deck:string]
type CopyGroup=readonly [Copy,Copy,Copy,Copy,Copy]
const en:CopyGroup=[
 ['Support for a community project','The player gave material or financial support and took part in the public initiative.'],
 ['A response in the public debate','The player spoke publicly without making personal attacks.'],
 ['Paid appearance draws criticism','The player was paid for the appearance. Its provocative format drew criticism.'],
 ['Player takes part in a sports programme','The player recorded a paid appearance focused on football.'],
 ['Public response draws criticism','The player’s public reaction attracted attention and drew criticism.'],
]
const es:CopyGroup=[
 ['Apoyo a un proyecto comunitario','El futbolista aportó material o fondos y participó en la iniciativa pública.'],
 ['Respuesta en el debate público','El futbolista se pronunció en público sin recurrir a ataques personales.'],
 ['Una aparición remunerada genera críticas','El futbolista cobró por su participación. El formato provocador recibió críticas.'],
 ['El futbolista participa en un programa deportivo','El futbolista grabó una aparición remunerada centrada en el fútbol.'],
 ['La respuesta pública recibe críticas','La reacción pública del futbolista atrajo atención y generó críticas.'],
]
const pt:CopyGroup=[
 ['Apoio a um projeto comunitário','O atleta deu apoio material ou financeiro e participou da iniciativa pública.'],
 ['Resposta no debate público','O atleta se manifestou publicamente sem recorrer a ataques pessoais.'],
 ['Aparição remunerada gera críticas','O atleta recebeu pela participação. O formato provocativo gerou críticas.'],
 ['Jogador participa de programa esportivo','O atleta gravou uma participação remunerada sobre futebol.'],
 ['Resposta pública gera críticas','A reação pública do atleta chamou atenção e provocou críticas.'],
]
const all:Record<PressLanguage,CopyGroup>={
 'pt-BR':pt,'pt-PT':[
  ['Apoio a um projeto comunitário','O jogador deu apoio material ou financeiro e participou na iniciativa pública.'],
  ['Resposta no debate público','O jogador pronunciou-se publicamente sem recorrer a ataques pessoais.'],
  ['Participação remunerada gera críticas','O jogador foi remunerado pela participação. O formato provocador gerou críticas.'],
  ['Jogador participa num programa desportivo','O jogador gravou uma participação remunerada sobre futebol.'],
  ['Resposta pública gera críticas','A reação pública do jogador chamou a atenção e gerou críticas.'],
 ],
 'en-GB':en,'en-US':en.map(([title,deck])=>[title.replace('programme','program'),deck]) as unknown as CopyGroup,
 'es-ES':es,'es-AR':es,
 'fr-FR':[
  ['Soutien à un projet associatif','Le joueur a apporté une aide matérielle ou financière et participé à l’initiative publique.'],
  ['Une réponse dans le débat public','Le joueur s’est exprimé publiquement sans s’en prendre à quiconque personnellement.'],
  ['Une apparition rémunérée sous le feu des critiques','Le joueur a été rémunéré pour cette apparition. Le ton provocateur de l’émission a suscité des critiques.'],
  ['Le joueur participe à une émission sportive','Le joueur a enregistré une intervention rémunérée consacrée au football.'],
  ['La réponse publique suscite des critiques','La réaction publique du joueur a attiré l’attention et suscité des critiques.'],
 ],
 'it-IT':[
  ['Sostegno a un progetto per la comunità','Il calciatore ha offerto un sostegno materiale o economico e ha partecipato all’iniziativa pubblica.'],
  ['Una risposta nel dibattito pubblico','Il calciatore è intervenuto pubblicamente senza attacchi personali.'],
  ['Critiche per la partecipazione retribuita','Il calciatore è stato pagato per la partecipazione. Il formato provocatorio è stato criticato.'],
  ['Il calciatore partecipa a un programma sportivo','Il calciatore ha registrato un intervento retribuito dedicato al calcio.'],
  ['La risposta pubblica suscita critiche','La reazione pubblica del calciatore ha attirato l’attenzione e provocato critiche.'],
 ],
 'de-DE':[
  ['Unterstützung für ein gemeinnütziges Projekt','Der Spieler half mit Sach- oder Geldmitteln und nahm an der öffentlichen Aktion teil.'],
  ['Reaktion in der öffentlichen Debatte','Der Spieler äußerte sich öffentlich, ohne jemanden persönlich anzugreifen.'],
  ['Bezahlter Auftritt sorgt für Kritik','Der Spieler erhielt ein Honorar. Das provokante Format stieß auf Kritik.'],
  ['Spieler wirkt in einer Sportsendung mit','Der Spieler nahm für seinen bezahlten Auftritt einen Beitrag über Fußball auf.'],
  ['Öffentliche Reaktion sorgt für Kritik','Die öffentliche Antwort des Spielers erregte Aufmerksamkeit und löste Kritik aus.'],
 ],
 'nl-NL':[
  ['Steun voor een buurtproject','De speler droeg geld of materiaal bij en nam deel aan het openbare initiatief.'],
  ['Reactie in het publieke debat','De speler reageerde in het openbaar zonder persoonlijke aanvallen.'],
  ['Betaald optreden krijgt kritiek','De speler kreeg een vergoeding. De provocerende opzet leidde tot kritiek.'],
  ['Speler verschijnt in een sportprogramma','De speler nam een betaald optreden over voetbal op.'],
  ['Publieke reactie leidt tot kritiek','De openbare reactie van de speler trok aandacht en kreeg kritiek.'],
 ],
 ar:[
  ['دعم لمشروع مجتمعي','قدّم اللاعب دعماً مادياً أو مالياً وشارك في المبادرة العلنية.'],
  ['ردّ في نقاش علني','أبدى اللاعب رأيه علناً دون توجيه هجمات شخصية.'],
  ['ظهور مدفوع يثير انتقادات','تلقّى اللاعب أجراً مقابل ظهوره. وأثار الأسلوب الاستفزازي انتقادات.'],
  ['اللاعب يشارك في برنامج رياضي','سجّل اللاعب مشاركة مدفوعة تركز على كرة القدم.'],
  ['ردّ علني يثير انتقادات','لفت ردّ اللاعب العلني الانتباه وأثار انتقادات.'],
 ],
 'ja-JP':[
  ['地域プロジェクトを支援','選手は物資または資金を提供し、公開の取り組みに参加した。'],
  ['公の場で見解を表明','選手は個人攻撃をせず、公の場で自身の考えを述べた。'],
  ['有償出演に批判','選手は出演料を受け取った。挑発的な番組構成に批判が寄せられた。'],
  ['選手がスポーツ番組に出演','選手はサッカーを主題とする番組を有償で収録した。'],
  ['公の場での発言に批判','選手の発言が注目を集め、批判を招いた。'],
 ],
 'ko-KR':[
  ['지역사회 사업 지원','선수는 물품이나 자금을 제공하고 공개 행사에 참여했다.'],
  ['공개 토론에서 입장 밝혀','선수는 인신공격 없이 공개적으로 입장을 밝혔다.'],
  ['유료 출연에 비판 이어져','선수는 출연료를 받았다. 도발적인 형식에 비판이 제기됐다.'],
  ['스포츠 프로그램에 출연한 선수','선수는 축구를 주제로 한 유료 출연분을 녹화했다.'],
  ['공개 답변에 비판 이어져','선수의 공개 답변은 주목을 받았지만 비판도 불러왔다.'],
 ],
}
export const localizedOffPitchTitle=(locale:PressLanguage,topic:Topic)=>all[locale][OFF_PITCH_TOPICS.indexOf(topic)]![0]
export function localizedOffPitchCopy(locale:PressLanguage,topic:HeadlineTopic){
 const i=topic==='polemica'?4:OFF_PITCH_TOPICS.indexOf(topic as Topic)
 if(i<0)return
 const [headline,deck]=all[locale][i]!
 return {headline,deck}
}
