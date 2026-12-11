import type { CareerVisual, Choice, Event, NewsOutcome, RoleChoice } from './engine'
import { sponsorshipByName } from './sponsorship.ts'
import { BOOT_SPONSORSHIP_EVENT_ID, bootSponsorByName } from './boot-sponsorship.ts'
import { lockerMedicineId } from './locker-medicine.ts'

export const editorialPhotos = [
 'gear-campo-norte','drink-pulso-iso','contract-linha-onze','drink-alto-giro','contract-declined',
 'bench','training-drill','coach-talk','press-room','private-support','club-integrity','night-social',
 'profissional-descanso','profissional-prancheta','torcida-cobranca',
 'jogo-finalizacao','jogo-passe','jogo-defesa','jogo-cruzamento',
] as const
export type PhotoScene=CareerVisual|typeof editorialPhotos[number]

export function sponsorPhoto(name?:string):PhotoScene {
 return name===undefined?'contract-declined':sponsorshipByName(name)?.photo??'career'
}
export function rolePhoto(role:RoleChoice):PhotoScene{
 return role==='reserva'?'bench':role==='disputar'?'training-drill':'coach-talk'
}
function incidentPhoto(id:string,label:string):PhotoScene|undefined{
 if(!id.startsWith('polemica-'))return
 if(label.startsWith('Defender'))return 'press-room'
 if(label.startsWith('Não se envolver'))return 'training-drill'
 return id==='polemica-apostas'?'club-integrity':'private-support'
}
export function choicePhoto(event:Pick<Event,'id'|'title'|'visual'>,choice:Pick<Choice,'label'|'visual'|'sponsor'>,index:number):PhotoScene{
 const {id,title}=event
 if(/^(provocacao|repercussao)-da-selecao$/.test(id))return 'press-room'
 if(id==='estreia-da-selecao')return 'training'
 if(id.startsWith('podcast-'))return 'press-room'
 if(id==='torcida'||id==='story-vida-publica-organizada'||/torcida cobra|protesto da torcida/i.test(title))return 'torcida-cobranca'
 const label=choice.label
 const action=label.toLowerCase()
 if(/^story-vida-publica-(presidencia-pais|presidente-clube|jornalista-debate|jornal-inventa|entrevista-tradutor)$/.test(id))return 'press-room'
 if(id==='story-vida-publica-marca-cuecas')return 'fashion'
 if(id==='story-vida-publica-trair-relacao')return 'private-support'
 if(id==='story-vida-publica-agenda-produtora')return 'contract-linha-onze'
 if(id==='story-campo-volta-medica'||lockerMedicineId(id))return 'health'
 if(id.startsWith('story-campo-'))return choice.visual??'training-drill'

 const context=(id+' '+title).toLowerCase()
 if(id===BOOT_SPONSORSHIP_EVENT_ID)return bootSponsorByName(label.split(' · ')[0])?.photo??'contract-declined'
 if(id==='patrocinio') return sponsorPhoto(choice.sponsor?.name??(label.startsWith('Recusar')?undefined:label))
 const incident=incidentPhoto(id,label)
 if(incident)return incident
 if(id==='noitada')return /disciplinada/.test(action)?'rest':/farra/.test(action)?'night-social':'home'
 if(choice.visual==='night')return 'night-social'
 if(id.startsWith('ctx-')){
  if(choice.visual==='racing'||event.visual==='racing')return 'racing'
  if(choice.visual==='fashion'||event.visual==='fashion')return 'fashion'
  if(/podcast|jornal|entrevista|manchete|zona mista|microfone|imprensa|coletiva/.test(context))return 'press-room'
  if(/capit[aã]|braçadeira|vesti[aá]rio|treinador|comissão/.test(context))return 'coach-talk'
  if(/noite|festa|folga/.test(context)&&event.visual==='night')return 'night-social'
  if(choice.visual==='training'||event.visual==='training')return 'training-drill'
 }
 if(id.startsWith('var-')){
  if(choice.visual==='home')return 'private-support'
  if(choice.visual==='training')return 'training-drill'
  if(choice.visual==='social')return 'press-room'
  if(choice.visual==='career'&&/trein|comissão|capitão|esquema|preparação/i.test(label))return 'coach-talk'
 }
 if(choice.visual)return choice.visual
 if(/entrevista|imprensa|manifest|em público/.test(action))return 'press-room'
 if(/descans|pausa|preservar|recuar/.test(action))return 'rest'
 if(/trein|condicion|melhorar técnica/.test(action))return 'training-drill'
 if(/fam[ií]lia|amigos|casa|saudade/.test(action+' '+context))return 'home'
 if(/les[aã]o|recuper|joelho|médic|sa[uú]de/.test(context))return 'health'
 if(/t[ií]tulo|cl[aá]ssico|sele[cç][aã]o|trof[eé]u/.test(context))return 'trophy'
 if(/transfer|contrato|empres[aá]rio|patroc[ií]n/.test(context))return 'career'
 if(/vesti[aá]rio|treinad|titular/.test(context))return 'coach-talk'
 if(/mídia|torcida|reputa[cç][aã]o/.test(context))return 'press-room'
 if(/festa|balada|noitada/.test(context))return index===0?'night-social':'rest'
 return event.visual??(['training','career','rest'] as const)[index%3]
}
const nightHeadlines=new Set(['convite-modelo','ctx-atriz-novela','perfil-festa-amigos','evento-premiacao','noitada'])
export function newsPhoto(news:NewsOutcome):PhotoScene{
 if(news.injury||news.edition==='lesao'||news.eventId==='lesao'||news.eventId==='recuperacao')return 'health'
 if(news.eventId.startsWith('vida-extracampo-luxo-')&&news.visual)return news.visual
 if(news.edition==='premio')return 'trophy'
 if(news.edition==='selecao')return 'training'
 if(news.edition==='mercado'&&news.eventId.startsWith('transferencia'))return 'press-room'
 if(news.edition==='polemica'){
  if(news.eventId==='story-vida-publica-trair-relacao')return 'private-support'
  if(news.eventId==='story-vida-publica-organizada')return 'torcida-cobranca'
  if(news.eventId==='story-vida-publica-agenda-produtora')return 'contract-linha-onze'

  if(news.eventId==='polemica-apostas')return 'club-integrity'
  if(nightHeadlines.has(news.eventId))return 'night-social'
  if(news.eventId==='ctx-piloto-f1'||news.eventId==='convite-formula1')return 'racing'
  return 'press-room'
 }
 if(news.eventId==='treinador'){
  return rolePhoto(news.choice.startsWith('Aceitar')?'reserva':news.choice.startsWith('Brigar')?'disputar':'titular')
 }
 return choicePhoto({id:news.eventId,title:news.headline,visual:news.visual},{label:news.choice,visual:/^(var-|vida-var-|fut-var-)/.test(news.eventId)?news.visual:undefined},0)
}
