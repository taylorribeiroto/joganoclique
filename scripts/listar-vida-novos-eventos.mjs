// Gera o catálogo em PT-BR a partir das escolhas reais, sem duplicar o balanceamento.
import { FAMILY_EVENTS } from '../src/vida-de-craque/family-events.ts'
import { FINANCE_STORIES } from '../src/vida-de-craque/finance-stories.ts'
import { PROFESSIONAL_ARC_EVENTS, RAISE_COUNTER } from '../src/vida-de-craque/professional-arc-events.ts'
import {
 NEW_ROMANCE_INVITES,NEW_ROMANCE_FOLLOWUPS,NEW_SCANDALS,PUBLIC_CRISIS_FOLLOWUPS,CONTROVERSY_EVENTS,
} from '../src/vida-de-craque/celebrity-events.ts'

const sections=[
 ['Família e moradia',FAMILY_EVENTS],
 ['Convites e romances',[...NEW_ROMANCE_INVITES,...NEW_ROMANCE_FOLLOWUPS]],
 ['Polêmicas e consequências',[
  ...NEW_SCANDALS,...CONTROVERSY_EVENTS.filter(e=>e.id==='flagra-confirmado'),...PUBLIC_CRISIS_FOLLOWUPS,
 ]],
 ['Clube, elenco e contratos',[...PROFESSIONAL_ARC_EVENTS,RAISE_COUNTER]],
 ['Dinheiro, dívidas e investimentos',FINANCE_STORIES],
]
const names={mental:'Saúde mental',morale:'Moral',condition:'Condição',form:'Forma',discipline:'Disciplina',friendships:'Amizades',family:'Família',image:'Imagem',adaptation:'Adaptação',coach:'Técnico',training:'Treino',fans:'Torcida',fame:'Fama',engagement:'Engajamento',directors:'Diretoria',heat:'Pressão',followers:'Seguidores',focus:'Foco',fisico:'Físico',familia:'Família',disciplina:'Disciplina',reputacao:'Reputação',talento:'Técnica'}
const numeric=(values)=>Object.entries(values??{}).filter(([,v])=>typeof v==='number'&&v).map(([k,v])=>(names[k]??k)+' '+(v>0?'+':'')+v)
const clean=(value)=>String(value??'').replace(/\{(\w+)\}/g,'*$1*')
const count=sections.reduce((n,[,es])=>n+es.length,0)
console.log('# '+count+' novos acontecimentos do Vida de Craque\n\nAs mudanças abaixo são os pesos-base definidos no código, não garantias de resultado. O jogo aplica limites e contexto e mostra os valores realmente alterados. Os nomes dos personagens vêm do save. Custos são calculados em reais conforme salário, caixa e tipo de decisão.\n')
for(const [title,events] of sections){
 console.log('## '+title+' ('+events.length+')')
 for(const e of events){
  const choices=e.choices??e.options
  if(!choices||choices.length<2||choices.length>4)throw Error('Quantidade inválida: '+e.id)
  console.log('\n### '+e.title+'\n\n'+clean(e.story??e.description)+'\n')
  for(const x of choices){
   const vals=numeric(x.impacts??x.changes??x.effects)
   if(x.relation||x.relationship)vals.push('vínculo '+((x.relation??x.relationship)>0?'+':'')+(x.relation??x.relationship))
   if(x.cashMonths)vals.push((x.cashMonths>0?'entrada':'saída')+' de '+Math.abs(x.cashMonths)+' mês(es) de salário')
   if(x.coachTrust)vals.push(...numeric({coach:x.coachTrust}))
   if(x.fanImpact)vals.push(...numeric({fans:x.fanImpact}))
   if(x.fame)vals.push(...numeric({fame:x.fame}))
   if(x.followers)vals.push(...numeric({followers:x.followers}))
   console.log('- **'+clean(x.label)+'**: '+clean(x.detail)+(vals.length?' ('+vals.join('; ')+')':''))
  }
 }
}
console.log('\n## Lesões e recuperação\n\nO boletim médico usa um caso real da simulação: muscular, entorse, ligamento (LCA nos casos graves), fratura, pubalgia ou concussão. As escolhas dependem do diagnóstico: conservação, cirurgia quando indicada pelo jogo, especialista pago e retorno antecipado nos casos permitidos. Concussão exige liberação; a opção de jogar com dor não aparece. Os roteiros e efeitos por perfil estão completos em `injury-care.ts`, `story-football.ts` e `career-balance.ts`.\n')
