import type {PressFact} from './press-facts.ts'
import type {PressLanguage} from './press-ui-data.ts'

export type PublicEncounter='reported'|'confirmed'

// Legacy archives had no media flag. Only exact public-event records can inherit the illustration.
export function publishedEncounter(fact:Pick<PressFact,'details'|'archived'|'news'|'radar'>):PublicEncounter|undefined{
 const encounter=fact.details?.publicEncounter
 if(encounter==='reported'||encounter==='confirmed')return encounter
 if(!fact.archived)return
 const {eventId,choice}=fact.news??{}
 if(eventId==='rumor-encontro-reservado'&&choice==='Registro de repercussão pública')return 'reported'
 if(eventId==='celebridade-flagra-confirmado'&&fact.radar?.[0]==='polemica')return 'confirmed'
}

type Enclosure=[reportedTitle:string,reportedDeck:string,confirmedTitle:string,confirmedDeck:string]
const english:Enclosure=[
 'Off-pitch meeting mentioned in the press',
 'A report mentioned the player’s presence in a public place. The context of the meeting has not been confirmed.',
 'An off-pitch meeting comes to light',
 'The meeting was confirmed. Details of the people’s private lives remain private.',
]
const spanish:Enclosure=[
 'La prensa se hace eco de un encuentro fuera del campo',
 'Una publicación mencionó la presencia del jugador en un lugar público. No se ha confirmado el contexto del encuentro.',
 'Sale a la luz un encuentro fuera del campo',
 'El encuentro se ha confirmado. Los detalles de la vida privada no se publicaron.',
]
const encounterCopy:Record<PressLanguage,Enclosure>={
 'pt-BR':[
  'Uma menção sobre encontro fora de campo circula na imprensa',
  'Uma publicação citou a presença do atleta em um local público. O contexto do encontro não foi confirmado.',
  'Encontro fora de campo vem a público',
  'O encontro foi confirmado. A imagem não reproduz nem identifica os envolvidos.',
 ],
 'pt-PT':[
  'A imprensa menciona um encontro fora de campo',
  'Uma publicação mencionou a presença do jogador num local público. O contexto do encontro não foi confirmado.',
  'Um encontro fora de campo torna-se público',
  'O encontro foi confirmado. Os pormenores da vida privada não foram publicados.',
 ],
 'en-GB':english,'en-US':english,
 'es-ES':spanish,'es-AR':spanish,
 'fr-FR':[
  'Une rencontre hors du terrain fait parler',
  'Une publication a signalé la présence du joueur dans un lieu public. Le contexte de la rencontre n’est pas confirmé.',
  'Une rencontre hors du terrain révélée',
  'La rencontre a été confirmée. Les détails de la vie privée restent confidentiels.',
 ],
 'it-IT':[
  'Si parla di un incontro fuori dal campo',
  'Una notizia ha citato la presenza del calciatore in un luogo pubblico. Il contesto dell’incontro non è confermato.',
  'Reso noto un incontro fuori dal campo',
  'L’incontro è stato confermato. I dettagli della vita privata non sono stati diffusi.',
 ],
 'de-DE':[
  'Medien erwähnen ein Treffen abseits des Platzes',
  'Ein Bericht erwähnt den Spieler an einem öffentlichen Ort. Der Kontext des Treffens wurde nicht bestätigt.',
  'Treffen abseits des Platzes wird öffentlich',
  'Das Treffen wurde bestätigt. Einzelheiten des Privatlebens bleiben vertraulich.',
 ],
 'nl-NL':[
  'Media berichten over een ontmoeting buiten het veld',
  'Een bericht noemde de aanwezigheid van de speler op een openbare plek. De context van de ontmoeting is niet bevestigd.',
  'Een ontmoeting buiten het veld wordt openbaar',
  'De ontmoeting is bevestigd. Details uit het privéleven blijven vertrouwelijk.',
 ],
 ar:[
  'الإعلام يتناول خبراً عن لقاء خارج الملعب',
  'أشار تقرير إلى وجود اللاعب في مكان عام. لم يُؤكَّد سياق اللقاء.',
  'الكشف عن لقاء خارج الملعب',
  'تأكد وقوع اللقاء، فيما تبقى تفاصيل الحياة الخاصة سرية.',
 ],
 'ja-JP':[
  'ピッチ外での面会について報道',
  '選手が公共の場所にいたと報じられた。面会の経緯は確認されていない。',
  'ピッチ外での面会が明らかに',
  '面会は確認されたが、私生活の詳細は公表されていない。',
 ],
 'ko-KR':[
  '경기장 밖 만남이 언론에 언급돼',
  '한 보도가 선수가 공공장소에 있었다고 전했다. 만남의 경위는 확인되지 않았다.',
  '경기장 밖 만남이 공개돼',
  '만남은 확인됐지만 사생활의 세부 내용은 공개되지 않았다.',
 ],
}
export function localizedEncounterCopy(language:PressLanguage,encounter:PublicEncounter){
 const [reported,reportDeck,confirmed,confirmation]=encounterCopy[language]
 return encounter==='reported'?{headline:reported,deck:reportDeck}:{headline:confirmed,deck:confirmation}
}
