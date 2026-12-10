export type PressLanguage='original'|'pt-BR'
export const DEFAULT_PRESS_LANGUAGE:PressLanguage='original'

export function validPressLanguage(value:unknown):value is PressLanguage {
 return value==='original'||value==='pt-BR'
}
