// Câmbio fixo do simulador, sem cotação ao vivo. O motor, os rankings de
// propostas e os saves continuam em BRL; só convertemos na apresentação.
const BRL_PER_UNIT = {
 BRL:1, GBP:7, EUR:6, USD:5.25, CAD:3.8, ARS:.0037,
 SAR:1.4, QAR:1.44, AED:1.43, JPY:.035, KRW:.0036,
} as const
type Currency = keyof typeof BRL_PER_UNIT
const currencyByCountry = new Map<string,Currency>([
 ['Brasil','BRL'],['Inglaterra','GBP'],['Espanha','EUR'],['Itália','EUR'],
 ['Alemanha','EUR'],['França','EUR'],['Portugal','EUR'],['Países Baixos','EUR'],
 ['Estados Unidos','USD'],['Canadá','CAD'],['Argentina','ARS'],['Arábia Saudita','SAR'],
 ['Catar','QAR'],['Emirados Árabes Unidos','AED'],['Japão','JPY'],['Coreia do Sul','KRW'],
])

export function transferCurrency(country?:string):Currency {
 return currencyByCountry.get(country??'')??'BRL'
}

const formatters=new Map<Currency,Intl.NumberFormat>()
export function transferMoney(amountInBrl:number,country?:string):string {
 const currency=transferCurrency(country)
 let formatter=formatters.get(currency)
 if(!formatter){
  formatter=new Intl.NumberFormat('pt-BR',{
   style:'currency',currency,minimumFractionDigits:0,
   maximumFractionDigits:currency==='BRL'||currency==='JPY'||currency==='KRW'?0:2,
  })
  formatters.set(currency,formatter)
 }
 return formatter.format(amountInBrl/BRL_PER_UNIT[currency])
}

/** Equivalente mensal para comparar propostas, sem mudar a moeda em que são assinadas. */
export function transferSalaryEquivalent(amountInBrl:number,offerCountry?:string,currentCountry?:string):string|undefined {
 const base=transferCurrency(currentCountry)
 if(base===transferCurrency(offerCountry))return
 return '≈ '+transferMoney(amountInBrl,currentCountry)+'/mês'
}
