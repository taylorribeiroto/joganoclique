import type { Career, Choice } from './engine.ts'
import type { Dilemma, StoryThread } from './dilemma-types.ts'
import { canRequestContractMove } from './story-market.ts'

export const WAGE_DELAY='dil-contrato-salario-atrasado'
export const WAGE_REPLY='dil-contrato-retorno-salario'
export const THREAD_IDS:Record<StoryThread,string>={familia:'dil-familia-retorno',vestiario:'dil-vestiario-retorno'}

export const SALARY_DILEMMA:Dilemma={
 id:WAGE_DELAY,category:'imagem',theme:'contrato',minAge:19,visual:'career',
 title:'O salário deste mês não caiu',
 story:'Na crise financeira fictícia desta carreira, o clube não pagou um mês de salário. Parte do elenco quer falar com a imprensa; a diretoria pede que a cobrança fique em particular.',
 choices:[
  {label:'Cobrar publicamente',description:'Dá visibilidade à cobrança, mas piora a relação com a comissão. O pagamento continua pendente.',effects:{reputacao:5,mental:-4},coachTrust:-7,fame:6,wageStance:'publico',visual:'social',headline:'Atleta torna atraso salarial público e diretoria responde'},
  {label:'Negociar com o elenco em reunião',description:'A cobrança coletiva fortalece o grupo, mas exige tempo de preparação. O pagamento continua pendente.',effects:{disciplina:5,mental:-2},coachTrust:3,agentTrust:5,readiness:-3,wageStance:'interno',visual:'career',headline:'Elenco cobra uma resposta sobre salários nos bastidores'},
  {label:'Esperar sem se manifestar',description:'Protege a relação com a comissão, mas a incerteza pesa em casa. O pagamento continua pendente.',effects:{mental:2,familia:-5},coachTrust:6,wageStance:'aguardar',visual:'home',headline:'Atleta mantém rotina enquanto aguarda notícia sobre o salário'},
 ],
}

export function salaryFollowup(c:Career):Dilemma|undefined{
 const owed=c.wageArrears
 if(!owed||c.phase<owed.readyAt)return
 const opener=owed.stance==='publico'?'Depois da cobrança pública, a diretoria pediu que a conversa seja retomada.':
  owed.stance==='interno'?'A reunião do elenco finalmente teve uma resposta.':'O prazo prometido passou e o clube voltou a conversar com seu representante.'
 return {
  id:WAGE_REPLY,category:'imagem',theme:'contrato',followup:true,visual:'career',title:'Resposta sobre o pagamento atrasado',
  story:opener+' Na sua carreira, o '+owed.club+' quer resolver o mês que ficou pendente. Você precisa escolher como encerrar a cobrança.',
  choices:[
   {label:'Receber o salário integral e encerrar o assunto',description:'Recebe 100% do que ficou pendente. O processo consome tempo de concentração.',effects:{familia:5,mental:-3},coachTrust:owed.stance==='publico'?-3:2,wageSettlement:100,visual:'career',headline:'Atraso salarial é quitado após nova conversa'},
   {label:'Aceitar 70% e encerrar já',description:'Recebe parte do que estava pendente e termina a cobrança. Abre mão dos demais 30%.',effects:{mental:5,reputacao:-3},coachTrust:6,wageSettlement:70,visual:'rest',headline:'Atleta aceita acordo parcial e volta o foco para o campo'},
   {label:'Receber tudo e pedir garantias por escrito',description:'Recebe 100% e registra a cobrança, mas o desgaste com a diretoria custa espaço.',effects:{disciplina:4,mental:-4},coachTrust:-6,agentTrust:5,wageSettlement:100,visual:'social',headline:'Atleta recebe o atraso e cobra compromissos da diretoria'},
   ...(owed.club===c.club&&canRequestContractMove(c)?[{
    label:'Aceitar 70% e negociar rescisão',description:'Recebe 70% do atraso e abre propostas sem taxa. Se assinar com outro time, encerra o vínculo e perde apoio de parte da torcida.',
    effects:{mental:-4,familia:3,reputacao:-2},coachTrust:-7,wageSettlement:70,contractAction:'rescindir',visual:'career',
    headline:'Atleta recebe parte do atraso e avalia saída por acordo simulado',
   } satisfies Choice]:[]),
  ],
 }
}

export function peopleFollowup(c:Career):Dilemma|undefined{
 for(const theme of ['familia','vestiario'] as const){
  const pending=c.storyThreads?.[theme]
  if(!pending||c.phase<pending.readyAt)continue
  if(theme==='vestiario'&&pending.club!==c.club)continue
  const prior=theme==='familia'
   ? (pending.alignment>0?'A família sentiu que você a apoiou; os profissionais do clube querem saber onde estão seus limites.':'A família interpretou sua postura como distanciamento. Agora você pode conversar sem as redes no meio.')
   : (pending.alignment>0?'A pressão baixou com a comissão, mas alguns companheiros ainda se lembram da sua posição.':'A discussão esfriou, mas a comissão e o elenco ainda precisam ajustar a convivência.')
  const family:Choice[]=[
   {label:'Reunir a família sem celulares',description:'Aproxima quem ficou magoado, mas toma tempo da preparação.',effects:{familia:9,mental:4,fisico:-3},readiness:-2,visual:'home',headline:'Atleta acerta os limites da exposição em conversa de família'},
   {label:'Separar vida pessoal e entrevistas',description:'Ganha controle das próximas aparições, com risco de afastar a família por um tempo.',effects:{disciplina:6,familia:-5},visual:'career',headline:'Atleta adota postura reservada após atrito familiar'},
   {label:'Abrir espaço para uma retratação',description:'Melhora a relação com o clube, mas nem todo parente aceita participar.',effects:{reputacao:5,familia:-3},coachTrust:5,visual:'social',headline:'Retratação encerra atrito entre família e clube'},
  ]
  const squad:Choice[]=[
   {label:'Fazer a conversa passar pelo capitão',description:'Ajuda a recompor o grupo, sem prometer espaço imediato no time.',effects:{mental:6,reputacao:-2},coachTrust:6,visual:'career',headline:'Capitão ajuda elenco e comissão a encerrar discussão'},
   {label:'Reforçar os pontos do elenco',description:'Você se solidariza com os colegas, mas a comissão cobra sua postura.',effects:{reputacao:5,mental:-4},coachTrust:-7,visual:'social',headline:'Jogador mantém posição ao lado do elenco'},
   {label:'Deixar o assunto no vestiário e treinar',description:'Preserva o foco e a confiança do técnico; alguns colegas esperavam mais apoio.',effects:{talento:5,disciplina:4,reputacao:-4},coachTrust:5,visual:'training',headline:'Atleta volta ao trabalho, mas debate interno continua'},
  ]
  return {id:THREAD_IDS[theme],theme,followup:true,category:theme==='familia'?'pessoal':'campo',visual:theme==='familia'?'home':'career',
   title:theme==='familia'?'A conversa que ficou pendente':'A segunda conversa no vestiário',
   story:'A decisão anterior, “'+pending.answer+'”, ainda tem efeito. '+prior,choices:theme==='familia'?family:squad}
 }
}
