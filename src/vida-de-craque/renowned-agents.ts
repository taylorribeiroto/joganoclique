export const RENOWNED_AGENTS=[
 {id:'helena-valverde',name:'Helena Valverde',initials:'HV',kind:'Mercado internacional',color:'#8de4fb',commission:18,
  specialty:'Prioriza clubes estrangeiros entre as propostas para as quais o atleta já se qualifica.',
  tradeoff:'Faz sentido para quem quer jogar fora. Não abre vagas que o desempenho ainda não permite.',
  focus:'international',multiplier:1.13},
 {id:'mauro-serrano',name:'Mauro Serrano',initials:'MS',kind:'Negociador',color:'#ffd18a',commission:20,
  specialty:'Busca salários e luvas maiores nas propostas de transferência.',
  tradeoff:'Cobra a comissão mais alta dos três.',
  focus:'terms',multiplier:1.20},
 {id:'livia-saldanha',name:'Lívia Saldanha',initials:'LS',kind:'Desenvolvimento',color:'#b9ffa3',commission:10,
  specialty:'Dá prioridade a clubes da liga atual onde a disputa por vaga tende a ser mais acessível.',
  tradeoff:'Não prioriza ofertas internacionais nem os maiores salários.',
  focus:'development',multiplier:1.09},
] as const

export type RenownedAgentId=typeof RENOWNED_AGENTS[number]['id']
export const renownedAgentById=(id:unknown)=>RENOWNED_AGENTS.find(a=>a.id===id)
export function renownedMarketPreference(id:RenownedAgentId|undefined,club:{country:string;tier:number},home:string,tier:number){
 const focus=renownedAgentById(id)?.focus
 if(focus==='international'&&club.country!==home)return 22
 if(focus==='development'&&club.country===home&&club.tier<=tier)return 18
 return 0
}
