export const CAREER_PILLARS=[
 {id:'futebol',target:'carreira',label:'Futebol',detail:'Carreira do atleta'},
 {id:'financas',target:'financas',label:'Finanças',detail:'Caixa e patrimônio'},
 {id:'fama',target:'fama',label:'Fama',detail:'Redes e imagem'},
] as const
export type CareerPillar=typeof CAREER_PILLARS[number]['id']
export function careerPillarFor(destination:string):CareerPillar{
 if(['financas','patrocinios','contratos'].includes(destination))return 'financas'
 if(['fama','midia','vida','relacionamentos'].includes(destination))return 'fama'
 return 'futebol'
}
