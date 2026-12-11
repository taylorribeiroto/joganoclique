import type { ProfessionalSync } from './use-professional-save'

export function professionalStatus(completed:boolean,status:ProfessionalSync,operation:boolean,feedbackError=false){
 if(status==='saving')return 'Salvando na conta…'
 if(status==='error'||feedbackError)return 'Salvamento não confirmado'
 if(operation||status!=='ready')return 'Sincronizando…'
 return completed?'Legado salvo na conta':'Carreira salva na conta'
}

export function professionalSeasonLabel(season:number,block:number,completed:boolean){
 return completed?'Carreira encerrada':'Temporada '+season+' · Bloco '+block+'/10'
}
