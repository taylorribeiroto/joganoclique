/** Editorial facts are committed simulation outcomes, not a player's intention. */
export const HEADLINE_TOPICS=[
 'transferencia','renovacao','aumento','capitania','camisa10','golDecisivo','erroDecisivo',
 'penalti','falta','expulsao','lesao','polemica','romance','festa',
 'doping','antidopingInocente','antidopingInvestigacao','antidopingMedicacao','politica','politicaNeutro',
 'noivado','casamento','filho','separacao','aposentadoria',
 'investimentoQuebra','projetoSocial','debatePublico','midiaPolemica','midiaEsportiva','vidaLuxo',
] as const
export type HeadlineTopic=typeof HEADLINE_TOPICS[number]
export const isHeadlineTopic=(v:unknown):v is HeadlineTopic=>
 typeof v==='string'&&HEADLINE_TOPICS.includes(v as HeadlineTopic)
