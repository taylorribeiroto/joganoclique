// Seleção inglesa de futebol usa a cruz de São Jorge, não a Union Jack.
const COUNTRY_FLAG_CODE:Readonly<Record<string,string>>=Object.freeze({
 Alemanha:'de','Arábia Saudita':'sa',Argentina:'ar',Brasil:'br',Canadá:'ca',Catar:'qa',
 'Coreia do Sul':'kr','Emirados Árabes Unidos':'ae',Espanha:'es','Estados Unidos':'us',
 França:'fr',Inglaterra:'gb-eng',Itália:'it',Japão:'jp','Países Baixos':'nl',Portugal:'pt',
})
export const countryFlagCode=(country:string)=>Object.hasOwn(COUNTRY_FLAG_CODE,country)?COUNTRY_FLAG_CODE[country]:undefined
