import type { Career, Choice, Event } from './engine.ts'
import { footballRole } from './football-decisions.ts'
import { FOOTBALL_LINE_SCENES } from './variety-football-line.ts'
import { FOOTBALL_WORK_SCENES } from './variety-football-work.ts'

export type FootballVarietyTheme = 'goleiro'|'zaga'|'lado'|'meio'|'ataque'|'treino'|'saude'|'elenco'|'jogo'|'formacao'|'experiencia'
export type FootballVarietyEvent = Event & { theme:FootballVarietyTheme; when?:(c:Career)=>boolean }
type Profile = Pick<Choice,'description'|'effects'|'coachTrust'|'readiness'|'risk'|'footballPlan'|'fanImpact'|'fame'|'sporting'>
const profiles:Record<string,Profile> = {
 A:{description:'Melhora a técnica e a criação de jogadas, mas custa recuperação.',effects:{talento:3,mental:1,fisico:-2},readiness:-2,footballPlan:'criacao'},
 B:{description:'O cuidado defensivo aumenta a confiança do técnico, mas tira presença no ataque.',effects:{mental:2,disciplina:2,reputacao:-1},coachTrust:4,footballPlan:'cobertura'},
 C:{description:'O esforço aumenta a produção na transição, com mais carga e risco muscular.',effects:{talento:3,fisico:-3},readiness:-2,risk:.04,footballPlan:'transicao'},
 D:{description:'A carga controlada preserva o físico, mas reduz seus minutos no próximo calendário.',effects:{fisico:3,disciplina:1},readiness:3,footballPlan:'minutos'},
 E:{description:'Mais liberdade para concluir aumenta sua chance de marcar, mas diminui a participação na criação.',effects:{talento:2,disciplina:-1},footballPlan:'finalizacao'},
 F:{description:'Atuar em funções diferentes abre chances de escalação, mas dispersa seu trabalho ofensivo.',effects:{mental:2,disciplina:1,talento:-1},coachTrust:3,footballPlan:'polivalencia'},
 G:{description:'Ganha ritmo e busca mais minutos, mas cobra energia no curto prazo.',effects:{talento:2,fisico:-2},readiness:-1,footballPlan:'ritmo'},
 H:{description:'Você ganha clareza para o jogo, mas abre mão de parte da preparação física.',effects:{mental:3,fisico:-1},readiness:2},
 I:{description:'Conserva energia para o próximo jogo, com menos tempo para aprimorar a técnica.',effects:{fisico:3,talento:-1},readiness:3},
 J:{description:'Chama atenção da torcida, mas pode desgastar sua relação com a comissão.',effects:{reputacao:3,disciplina:-1},coachTrust:-2,fanImpact:3,fame:2},
 K:{description:'O técnico valoriza o compromisso; você perde alguma visibilidade.',effects:{disciplina:2,reputacao:-1},coachTrust:4,readiness:1},
 L:{description:'Recebe apoio dos mais próximos, mas sobra menos tempo para a preparação no clube.',effects:{familia:3,fisico:-1},readiness:-1},
 M:{description:'A cobrança direta desenvolve firmeza, mas gera atrito com o técnico.',effects:{mental:3,disciplina:-1},coachTrust:-3},
 N:{description:'Clareza mental e disciplina sobem; o trabalho individual de bola fica para depois.',effects:{mental:2,disciplina:2,talento:-1},coachTrust:1},
 O:{description:'Mais tempo de treino técnico deixa você melhor com a bola, mas mais cansado no curto prazo.',effects:{talento:3,fisico:-1},readiness:-2},
 P:{description:'O retorno gradual protege o corpo depois da liberação médica, com menos minutos em campo.',effects:{fisico:3,disciplina:2},readiness:2,footballPlan:'retorno'},
 Q:{description:'Melhora o trabalho de finalização direta em faltas, mas o treino extra cobra das pernas.',effects:{talento:2,fisico:-1},readiness:-1,sporting:{freeKicks:'direta'}},
 R:{description:'Melhora a cobrança levantada de faltas, ao custo de tempo para treinar outras bolas.',effects:{mental:2,talento:1,fisico:-1},sporting:{freeKicks:'levantamento'}},
 S:{description:'O contato físico pode ajudar nas divididas, mas consome energia com mais facilidade.',effects:{fisico:2,mental:-1},sporting:{style:'forte'},readiness:-1},
 T:{description:'Prioriza a técnica e o passe, com menos tempo de trabalho para o contato físico.',effects:{talento:2,mental:1,fisico:-1},sporting:{style:'tecnico'}},
 U:{description:'A iniciativa rende intensidade e espaço no time, com custo de desgaste e disciplina.',effects:{talento:2,disciplina:-2,fisico:-1},sporting:{style:'agressivo'},coachTrust:1},
 V:{description:'Volume individual ganha fôlego no médio prazo, mas tira prontidão agora e aumenta o risco.',effects:{fisico:3,disciplina:1},readiness:-4,risk:.06},
 W:{description:'O pedido firme aumenta confiança em si e visibilidade, mas pode custar apoio do técnico.',effects:{mental:2,reputacao:2},coachTrust:-4,fanImpact:2},
 X:{description:'A atitude deixa o grupo mais seguro, mesmo sem o seu nome no centro da atenção.',effects:{mental:2,disciplina:1,reputacao:-1},fanImpact:1,coachTrust:2},
 Y:{description:'Você se resguarda de uma cobrança extra, mas deixa passar espaço para ganhar prestígio.',effects:{mental:2,reputacao:-2},readiness:1},
 Z:{description:'A sessão disciplina a rotina e dá condição de jogo, mas não resolve a lacuna técnica.',effects:{disciplina:3,talento:-1},readiness:2},
}
const gate:Record<string,(c:Career)=>boolean> = {
 fit:c=>!c.recovery?.gamesRemaining&&!c.injurySeasons,
 inj:c=>!!(c.recovery?.gamesRemaining||c.injurySeasons),
 mus:c=>c.recovery?.kind==='muscular',
 ank:c=>c.recovery?.kind==='ankle',
 knee:c=>c.recovery?.kind==='knee',
 young:c=>c.age<=21,
 base:c=>c.age<=18,
 adult:c=>c.age>=18,
 vet:c=>c.age>=30,
 old:c=>c.age>=34,
 reserve:c=>c.squadRole==='reserva',
 contest:c=>c.squadRole==='disputa',
 start:c=>c.squadRole==='titular',
 leader:c=>c.captainClub===c.club,
 famous:c=>c.fame>=60,
 lowfit:c=>c.stats.fisico<72,
 trust:c=>(c.coachTrust??50)>=65,
 untrusted:c=>(c.coachTrust??50)<57,
 loan:c=>!!c.loanParentClub,
 moved:c=>(c.clubPath?.length??0)>1,
 bench:c=>c.squadRole!=='titular',
 capped:c=>(c.nationalCaps??0)>0,
 cup:c=>c.trophies>0,
}
const pitchRoles=new Set(['goleiro','zaga','lado','meio','ataque'])
const injuryTags=new Set(['inj','mus','ank','knee'])
function assemble(theme:FootballVarietyTheme, bank:string):FootballVarietyEvent[]{
 return bank.trim().split('\n').map(line=>{
  const [key,flags,title,story,...options]=line.trim().split('|')
  const tags=flags?flags.split(','):[]
  const rules=tags.filter(t=>t!=='q').map(t=>{
   const check=gate[t]
   if(!check)throw Error('Condição de escolha de futebol desconhecida: '+t)
   return check
  })
  if(!/^[a-z0-9-]+$/.test(key)||!title||!story||options.length!==3)throw Error('Cena de futebol incompleta: '+key)
  const labels=new Set<string>()
  const choices=options.map(row=>{
   const [profile,...rest]=row.split(':')
   const label=rest.join(':')
   if(!profiles[profile]||!label||labels.has(label))throw Error('Alternativa inválida na cena de futebol: '+key)
   labels.add(label)
   return {...profiles[profile],effects:{...profiles[profile].effects},label,headline:title+': '+label.toLocaleLowerCase('pt-BR')}
  })
  // Cenas com participação física não interrompem recuperação em andamento.
  const onPitch=(pitchRoles.has(theme)||theme==='jogo'||theme==='treino')&&!tags.some(t=>injuryTags.has(t))
  return {id:'fut-var-'+key,theme,title,story,category:'campo',quick:tags.includes('q'),
   visual:theme==='saude'?'health':theme==='treino'||pitchRoles.has(theme)?'training':'career',
   when:c=>(!pitchRoles.has(theme)||footballRole(c.position)===theme)&&(!onPitch||gate.fit(c))&&rules.every(check=>check(c)),choices}
 })
}
export const FOOTBALL_VARIETY_EVENTS:FootballVarietyEvent[] =
 [...FOOTBALL_LINE_SCENES,...FOOTBALL_WORK_SCENES].flatMap(([theme,bank])=>assemble(theme,bank))
export function footballVarietyFor(career:Career):FootballVarietyEvent[]{
 if(career.completed)return []
 return FOOTBALL_VARIETY_EVENTS.filter(e=>e.when?.(career)??true)
}
