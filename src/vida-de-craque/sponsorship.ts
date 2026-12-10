import type { Choice, Event } from './engine.ts'
import { SPONSOR_CATALOG, type SponsorProfile, type SponsorSpec } from './sponsor-catalog.ts'
export { SPONSOR_PROFILES } from './sponsor-catalog.ts'
import { SHOWCASE_SPONSORS } from './sponsor-showcase.ts'
import type { PhotoScene } from './career-visuals.ts'

type Sponsorship = Choice & {
 sponsor: NonNullable<Choice['sponsor']>
 photo: PhotoScene
 profile: SponsorProfile
 sector: SponsorSpec[1]
}
type OfferDetails = Pick<Choice,'description'|'effects'|'headline'|'fame'|'readiness'>

const originalProfiles:Record<string,[SponsorProfile,SponsorSpec[1]]>={
 'Campo Norte':['comunidade','esporte'],'Pulso Iso':['desempenho','alimentacao'],'Linha Onze':['controversia','lazer'],
 'Alto Giro':['controversia','alimentacao'],'Base Viva':['comunidade','educacao'],'Ritmo Fisio':['desempenho','saude'],
 'Trilha Sports':['desempenho','tecnologia'],'Vestiário TV':['vitrine','midia'],'Lume Urbano':['controversia','moda'],
 'Pacto Local':['controversia','financas'],
}
function offer(name:string,category:string,photo:PhotoScene,money:number,details:OfferDetails):Sponsorship {
 const [profile,sector]=originalProfiles[name]
 return {label:name,sponsor:{name,category},photo,money,profile,sector,...details}
}

// Todas são marcas fictícias. Os quatro contratos originais continuam no catálogo
// para reconhecer também quem já assinou antes da atualização.
const ORIGINAL_SPONSORSHIPS:readonly Sponsorship[]=[
 offer('Campo Norte','Material esportivo','gear-campo-norte',6500,{
  description:'A marca fornece material esportivo e quer você numa campanha de futebol de base. Os eventos aumentam sua boa imagem, mas ocupam parte do fim de semana em família.',
  effects:{reputacao:8,familia:-2},
 }),
 offer('Pulso Iso','Bebida esportiva','drink-pulso-iso',10000,{
  description:'A marca de isotônico quer gravar sua rotina de treino. A campanha melhora sua imagem, mas as gravações apertam sua agenda.',
  effects:{reputacao:4,mental:-2},
 }),
 offer('Linha Onze','Casa de apostas','contract-linha-onze',32000,{
  description:'A marca fictícia de apostas oferece um bônus alto que ajuda em casa. Parte da torcida critica o uso da sua imagem na campanha, aumentando a pressão.',
  effects:{reputacao:-12,mental:-4,familia:3},
 }),
 offer('Alto Giro','Bebida energética','drink-alto-giro',19000,{
  description:'O fabricante quer você numa campanha chamativa. O dinheiro ajuda em casa, mas a publicidade traz críticas da torcida e pressão fora de campo.',
  effects:{reputacao:-6,mental:-2,familia:3},
 }),
 offer('Base Viva','Escola de futebol','bench',4800,{
  description:'Você vira padrinho de uma escola de futebol com bolsas para crianças. As clínicas melhoram sua imagem e sua disciplina, mas deixam menos tempo para recuperação física.',
  effects:{reputacao:9,disciplina:4,fisico:-3},
  headline:'Base Viva firma parceria para apoiar bolsas no futebol de base',
 }),
 offer('Ritmo Fisio','Fisioterapia esportiva','training-drill',8500,{
  description:'O centro de fisioterapia oferece acompanhamento e pede que você documente a recuperação. Você ganha preparo físico e chega mais pronto ao jogo, mas passa mais tempo longe da família.',
  effects:{fisico:7,reputacao:3,familia:-2},readiness:4,
  headline:'Ritmo Fisio fecha parceria de recuperação esportiva com atleta',
 }),
 offer('Trilha Sports','Tecnologia de treino','coach-talk',12500,{
  description:'O laboratório quer testar equipamentos que medem seus movimentos no treino. Os relatórios ajudam técnica e disciplina, mas se sentir observado aumenta a pressão.',
  effects:{talento:4,disciplina:5,mental:-4},
  headline:'Trilha Sports fecha parceria para testar análise de movimentos no treino',
 }),
 offer('Vestiário TV','Canal esportivo','press-room',15500,{
  description:'O canal propõe um diário em vídeo da sua temporada. Você ganha fama e aproxima a torcida, mas as câmeras e as horas de gravação pesam na cabeça e na agenda familiar.',
  effects:{reputacao:5,mental:-6,familia:-2},fame:6,
  headline:'Vestiário TV anuncia série de bastidores com atleta',
 }),
 offer('Lume Urbano','Moda casual','night-social',23000,{
  description:'A grife quer sua presença em eventos de lançamento. A campanha dá fama e o bônus ajuda em casa, mas tira tempo de recuperação e parte da torcida cobra foco no campo.',
  effects:{reputacao:-4,familia:3,fisico:-3},fame:10,
  headline:'Lume Urbano fecha campanha e divide opiniões entre os torcedores',
 }),
 offer('Pacto Local','Cooperativa de crédito','club-integrity',18000,{
  description:'A cooperativa quer você em oficinas de organização financeira. A rotina melhora sua disciplina, mas a campanha comercial divide opiniões e preparar as palestras aumenta a pressão.',
  effects:{disciplina:5,reputacao:-3,mental:-3},
  headline:'Pacto Local contrata atleta para campanha de organização financeira',
 }),
]
const newsByProfile:Record<SponsorProfile,string>={
 comunidade:'fecha parceria com atleta em campanha local',
 desempenho:'firma acordo de suporte ao treinamento com atleta',
 vitrine:'ganha destaque após anunciar campanha com atleta',
 controversia:'firma parceria com atleta e divide opiniões na torcida',
}
export const SPONSORSHIPS:readonly Sponsorship[]=[
 ...ORIGINAL_SPONSORSHIPS.map(offer=>offer.label==='Pulso Iso'?{
  ...offer,readiness:2,description:offer.description+' O acesso ao material de hidratação melhora a preparação para o próximo jogo.',
 }:offer),
 ...[...SPONSOR_CATALOG,...SHOWCASE_SPONSORS].map(([label,sector,category,profile,photo,money,description,effects,extras])=>({
  label,sponsor:{name:label,category},sector,profile,photo,money,description,effects,headline:label+' '+newsByProfile[profile],...extras,
 })),
]
export const DECLINE_SPONSORSHIP:Choice={
 label:'Recusar as propostas',
 description:'Você mantém o controle da sua imagem e uma rotina mais livre, mas abre mão do dinheiro para ajudar em casa.',
 effects:{reputacao:2,disciplina:2,familia:-2},
}
export const SPONSORSHIP_EVENT:Event={
 id:'patrocinio',title:'Contrato de patrocínio',
 story:'Seu representante separou quatro propostas para esta carreira. Compare o bônus e o impacto dentro e fora de campo antes de assinar.',
 minAge:18,choices:[...SPONSORSHIPS,DECLINE_SPONSORSHIP],
}

const sponsorByName=new Map(SPONSORSHIPS.map(offer=>[offer.sponsor.name,offer]))
const showcaseOffers=SHOWCASE_SPONSORS.map(([name])=>sponsorByName.get(name)!)
export function sponsorshipByName(name?:string):Sponsorship|undefined{
 return name===undefined?undefined:sponsorByName.get(name)
}

// Sorteio sem reposição baseado apenas na semente salva; fase, clube e recarga
// não trocam as propostas. Nada novo precisa ser gravado no save.
export function sponsorshipChoices(seed:number,expanded=false):Choice[]{
 let state=(seed>>>0)^0x9b344e56
 const next=()=>{
  state=(state+0x6d2b79f5)|0
  let z=Math.imul(state^(state>>>15),1|state)
  z=(z+Math.imul(z^(z>>>7),61|z))^z
  return ((z^(z>>>14))>>>0)/4294967296
 }
 if(!expanded){
  const available=[...ORIGINAL_SPONSORSHIPS]
  const legacy:Choice[]=[]
  for(let i=0;i<4;i++)legacy.push(available.splice(Math.floor(next()*available.length),1)[0])
  return [...legacy,DECLINE_SPONSORSHIP]
 }
 // Cada sorteio expandido inclui ao menos uma das marcas de referência.
 const featured=showcaseOffers[Math.floor(next()*showcaseOffers.length)]
 const drawn:Sponsorship[]=[]
 const sectors=new Set<SponsorSpec[1]>([featured.sector])
 const photos=new Set<PhotoScene>([featured.photo])
 for(const profile of ['comunidade','desempenho','vitrine','controversia'] as const){
  if(profile===featured.profile){drawn.push(featured);continue}
  const pool=SPONSORSHIPS.filter(offer=>offer.profile===profile)
  const unique=pool.filter(offer=>!sectors.has(offer.sector)&&!photos.has(offer.photo))
  const distinctSectors=pool.filter(offer=>!sectors.has(offer.sector))
  const eligible=unique.length?unique:distinctSectors.length?distinctSectors:pool
  const offer=eligible[Math.floor(next()*eligible.length)]
  drawn.push(offer)
  sectors.add(offer.sector)
  photos.add(offer.photo)
 }
 return [...drawn,DECLINE_SPONSORSHIP]
}
