import { OFF_PITCH_TOPICS,localizedOffPitchTitle } from './press-off-pitch.ts'
import {HEADLINE_TOPICS,type HeadlineTopic} from './career-news-topics.ts'
import type {PressLanguage} from './press-ui-data.ts'

const en='Transfer confirmed|Contract renewed|Pay rise agreed|New captain|The number 10 shirt|Decisive goal|Costly mistake|Penalty kick|Free kick|Red card|Injury update|Public controversy|Relationship news|Night out|Doping sanction|Player cleared in doping case|Anti-doping investigation|Suspension after medication review|Involvement in a fictional campaign|Staying politically neutral|Engagement|Wedding|New arrival in the family|Separation|Retirement'
const es='Fichaje confirmado|Contrato renovado|Aumento salarial|Nuevo capitán|El dorsal número 10|Gol decisivo|Error decisivo|Penalti|Tiro libre|Expulsión|Parte médico|Polémica pública|Noticias de pareja|Una noche de fiesta|Sanción por dopaje|El jugador queda exonerado|Investigación antidopaje|Suspensión tras revisar el uso de un medicamento|Participación en una campaña ficticia|Neutralidad política|Compromiso|Boda|Nacimiento en la familia|Separación|Retirada'
const labels:Record<PressLanguage,string>={
 'pt-BR':'Transferência confirmada|Renovação|Aumento salarial|Novo capitão|Camisa 10|Gol decisivo|Erro decisivo|Pênalti|Falta|Expulsão|Boletim médico|Polêmica pública|Vida amorosa|Noite de festa|Sanção por doping|Atleta inocentado|Investigação antidoping|Suspensão após revisão de medicamento|Participação em campanha fictícia|Neutralidade política|Noivado|Casamento|Nascimento|Separação|Aposentadoria',
 'pt-PT':'Transferência confirmada|Contrato renovado|Aumento salarial|Novo capitão|A camisola 10|Golo decisivo|Erro decisivo|Grande penalidade|Livre direto|Expulsão|Boletim clínico|Polémica pública|Vida amorosa|Noite de festa|Sanção por dopagem|Jogador ilibado|Investigação antidopagem|Suspensão após análise de medicação|Participação numa campanha fictícia|Neutralidade política|Noivado|Casamento|Nascimento na família|Separação|Fim da carreira',
 'en-GB':en,'en-US':en.replace('Pay rise agreed','Pay raise agreed'),
 'es-ES':es,'es-AR':es.replace('Penalti','Penal').replace('Retirada','Retiro'),
 'it-IT':'Trasferimento confermato|Contratto rinnovato|Aumento di stipendio|Nuovo capitano|La maglia numero 10|Gol decisivo|Errore decisivo|Calcio di rigore|Calcio di punizione|Espulsione|Bollettino medico|Polemica pubblica|Vita sentimentale|Serata di festa|Squalifica per doping|Giocatore scagionato|Indagine antidoping|Squalifica dopo la verifica di un farmaco|Partecipazione a una campagna fittizia|Neutralità politica|Fidanzamento|Matrimonio|Una nascita in famiglia|Separazione|Ritiro',
 'fr-FR':'Transfert confirmé|Contrat prolongé|Augmentation de salaire|Nouveau capitaine|Le maillot numéro 10|But décisif|Erreur décisive|Penalty|Coup franc|Carton rouge|Point médical|Polémique publique|Vie sentimentale|Soirée festive|Sanction pour dopage|Joueur mis hors de cause|Enquête antidopage|Suspension après examen d’un médicament|Participation à une campagne fictive|Neutralité politique|Fiançailles|Mariage|Une naissance dans la famille|Séparation|Fin de carrière',
 'de-DE':'Transfer bestätigt|Vertrag verlängert|Gehaltserhöhung vereinbart|Neuer Kapitän|Das Trikot mit der Nummer 10|Entscheidendes Tor|Folgenreicher Fehler|Elfmeter|Freistoß|Platzverweis|Verletzungsbericht|Öffentliche Kontroverse|Liebesleben|Eine Partynacht|Dopingsperre|Spieler im Dopingfall entlastet|Anti-Doping-Ermittlungen|Sperre nach Prüfung eines Medikaments|Beteiligung an einem fiktiven Wahlkampf|Politische Neutralität|Verlobung|Hochzeit|Nachwuchs in der Familie|Trennung|Karriereende',
 'nl-NL':'Transfer bevestigd|Contract verlengd|Salarisverhoging overeengekomen|Nieuwe aanvoerder|Het shirt met rugnummer 10|Beslissend doelpunt|Kostbare fout|Strafschop|Vrije trap|Rode kaart|Medische update|Publieke controverse|Relatienieuws|Een avondje uit|Schorsing wegens doping|Speler vrijgepleit|Dopingonderzoek|Schorsing na onderzoek naar medicijngebruik|Deelname aan een fictieve campagne|Politieke neutraliteit|Verloving|Bruiloft|Geboorte in de familie|Scheiding|Einde loopbaan',
 ar:'تأكيد الانتقال|تجديد العقد|الاتفاق على زيادة الراتب|قائد الفريق الجديد|القميص رقم 10|هدف حاسم|خطأ حاسم|ركلة جزاء|ركلة حرة|بطاقة حمراء|تحديث طبي|جدل علني|أخبار الحياة العاطفية|سهرة|عقوبة بسبب المنشطات|تبرئة اللاعب في قضية المنشطات|تحقيق في مكافحة المنشطات|إيقاف بعد مراجعة استخدام دواء|مشاركة في حملة خيالية|حياد سياسي|خطوبة|زفاف|مولود جديد في العائلة|انفصال|اعتزال',
 'ja-JP':'移籍が決定|契約を更新|昇給に合意|新キャプテン|背番号10|決勝ゴール|痛恨のミス|PK|フリーキック|退場処分|負傷情報|波紋が広がる|交際の話題|パーティーへの参加|ドーピングによる処分|ドーピング疑惑で潔白が確認|ドーピング調査|医薬品使用の審査後に出場停止|架空の選挙運動への参加|政治的中立を維持|婚約|結婚|家族に新しい命|別離|現役引退',
 'ko-KR':'이적 확정|계약 연장|급여 인상 합의|새 주장|등번호 10번|결승골|뼈아픈 실수|페널티킥|프리킥|퇴장|부상 소식|공개 논란|연애 소식|파티 참석|도핑 제재|도핑 혐의 해소|도핑 조사|약물 복용 심사 후 출전 정지|가상의 선거 운동 참여|정치적 중립 유지|약혼|결혼|가족에 새 생명|결별|현역 은퇴',
}
const investmentFailure:Record<PressLanguage,string>={
 'pt-BR':'Investimento sofreu perda total','pt-PT':'Investimento perdeu todo o valor',
 'en-GB':'Investment loses its full value','en-US':'Investment loses its full value',
 'es-ES':'Una inversión pierde todo su valor','es-AR':'Una inversión pierde todo su valor',
 'it-IT':'Un investimento perde tutto il suo valore','fr-FR':'Un investissement perd toute sa valeur',
 'de-DE':'Ein Investment verliert seinen gesamten Wert','nl-NL':'Een investering verliest al haar waarde',
 ar:'استثمار يفقد قيمته بالكامل','ja-JP':'投資先の価値がゼロに','ko-KR':'투자 자산 가치 전액 손실',
}
const baseTopics=HEADLINE_TOPICS.filter(id=>id!=='investimentoQuebra'&&!(OFF_PITCH_TOPICS as readonly HeadlineTopic[]).includes(id))
const dictionary=Object.fromEntries(Object.entries(labels).map(([lang,line])=>{
 const parts=line.split('|')
 if(parts.length!==baseTopics.length)throw new Error('Manchetes da carreira incompletas: '+lang)
 return [lang,{...Object.fromEntries(baseTopics.map((id,i)=>[id,parts[i]])),investimentoQuebra:investmentFailure[lang as PressLanguage],
  ...Object.fromEntries(OFF_PITCH_TOPICS.map(topic=>[topic,localizedOffPitchTitle(lang as PressLanguage,topic)]))}]
})) as Record<PressLanguage,Record<HeadlineTopic,string>>

export const localizedCareerTopic=(locale:PressLanguage,topic:HeadlineTopic)=>dictionary[locale][topic]

const kickResults:Record<PressLanguage,readonly [string,string]>={
 'pt-BR':['convertido','perdido'],'pt-PT':['convertido','falhado'],
 'en-GB':['scored','missed'],'en-US':['scored','missed'],
 'es-ES':['convertido','fallado'],'es-AR':['convertido','errado'],
 'it-IT':['segnato','sbagliato'],'fr-FR':['réussi','manqué'],
 'de-DE':['verwandelt','vergeben'],'nl-NL':['benut','gemist'],
 ar:['سُجّلت','ضاعت'],'ja-JP':['成功','失敗'],'ko-KR':['성공','실패']
}
export function localizedKickResult(locale:PressLanguage,eventId:string|undefined){
 if(!eventId||!/^campo-marco-(?:penalti|falta)-(?:gol|perdid[oa])$/.test(eventId))return
 return kickResults[locale][eventId.endsWith('-gol')?0:1]
}
