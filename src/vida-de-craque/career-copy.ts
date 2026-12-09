// Os diários antigos gravavam os valores já formatados em texto.
export function withoutContractAmounts(text:string):string {
 return text.split(' · ')
  .filter(part=>!/^(Comissão|Salário mensal|Luvas):/i.test(part))
  .join(' · ')
  .replace(/ por R\$\s*[\d.,]+(?=\.)/g,'')
  .replace(/\s*Taxa entre clubes: R\$\s*[\d.,]+/g,'')
  .trim() || 'Negociação registrada.'
}
