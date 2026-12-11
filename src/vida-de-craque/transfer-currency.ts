import { CAREER_BALANCE } from './career-balance.ts'
// Câmbio fixo do simulador, sem cotação ao vivo. O motor, os rankings de
// propostas e os saves continuam em BRL; só convertemos na apresentação.
const BRL_PER_UNIT=CAREER_BALANCE.exchange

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
   maximumFractionDigits:0,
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


// Compact market estimates are intentionally rounded; the salary/commission tools keep exact terms.
const compactInteger=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0})
const compactDecimal=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1})
const symbols=new Map<Currency,string>()
export function compactTransferMoney(amountInBrl:number,country?:string):string{
 const currency=transferCurrency(country)
 const amount=amountInBrl/BRL_PER_UNIT[currency]
 if(!Number.isFinite(amount))return '—'
 let symbol=symbols.get(currency)
 if(!symbol){
  symbol=new Intl.NumberFormat('pt-BR',{style:'currency',currency}).formatToParts(1).find(x=>x.type==='currency')?.value??currency
  symbols.set(currency,symbol)
 }
 const n=Math.abs(amount)
 const size=n>=999_500_000?['bi',1e9] as const:n>=999_500?['mi',1e6] as const:n>=1000?['mil',1000] as const:null
 const number=(size&&size[1]>1000?compactDecimal:compactInteger).format(n/(size?.[1]??1))
 return (amount<0?'−':'')+symbol+' '+number+(size?' '+size[0]:'')
}

/** Arredondamento de cláusulas e pagamentos novos em unidades da moeda do clube (não só visual). */
const quoteSteps:Record<Currency,number>={BRL:100,GBP:100,EUR:100,USD:100,CAD:100,ARS:10_000,
 SAR:100,QAR:100,AED:100,JPY:1_000,KRW:10_000}
export function roundTransferQuote(amountInBrl:number,country?:string,kind:'monthly'|'bonus'|'fee'='monthly',
 limits?:{min?:number;max?:number}):number {
 const currency=transferCurrency(country)
 const unit=quoteSteps[currency]*(kind==='fee'?10:1)*BRL_PER_UNIT[currency]
 const minimum=Math.max(0,limits?.min??0),maximum=Math.max(minimum,limits?.max??1_000_000_000)
 const first=Math.ceil(minimum/unit),last=Math.floor(maximum/unit)
 if(first>last)return Math.round(Math.max(minimum,Math.min(maximum,amountInBrl)))
 const step=Math.max(first,Math.min(last,Math.round(amountInBrl/unit)))
 return Math.round(step*unit)
}

/** Valor principal sempre em reais. A moeda contratual é só uma referência. */
export function localMoneyReference(amountInBrl:number,country?:string){
 return transferCurrency(country)==='BRL'?undefined:'≈ '+transferMoney(amountInBrl,country)
}
