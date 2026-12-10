export type PressLayout='arena'|'broadcast'|'tabloid'|'pink'|'broadsheet'|'column'|'terrace'|'wire'|'primetime'|'analysis'|'stadium'|'briefing'|'ticker'|'grid'|'studio'|'sideline'
export type PressBrand={
 id:string;country:string;name:string;shortName:string;monogram:string;tagline:string;layout:PressLayout;
 palette:{background:string;surface:string;text:string;muted:string;accent:string;accentText:string;border:string};
 fonts:{display:string;body:string}; mark:{viewBox:string;path:string};
 voice:{style:string;positive:string;negative:string;neutral:string;speculation:string};
}
const sans='"VC DM Sans", "Segoe UI", sans-serif', geo='"Century Gothic", "Trebuchet MS", sans-serif'
const neo='"Segoe UI", Arial, sans-serif', serif='Georgia, "Times New Roman", serif', slab='Rockwell, Georgia, serif'
const tall='"Arial Narrow", "Franklin Gothic Medium", Impact, sans-serif', mono='Consolas, monospace', human='Verdana, Geneva, sans-serif'
type Colors=readonly [string,string,string,string,string,string,string]
type Voice=readonly [string,string,string,string,string]
const build=(id:string,country:string,name:string,shortName:string,monogram:string,tagline:string,layout:PressLayout,
 [background,surface,text,muted,accent,accentText,border]:Colors,display:string,body:string,path:string,
 [style,positive,negative,neutral,speculation]:Voice):PressBrand=>({id,country,name,shortName,monogram,tagline,layout,
 palette:{background,surface,text,muted,accent,accentText,border},fonts:{display,body},mark:{viewBox:'0 0 32 32',path},
 voice:{style,positive,negative,neutral,speculation}})
const local=build('local','Imprensa local','Gazeta do Estádio','Gazeta','GE','O futebol perto de você','column',
 ['#f1f5f7','#ffffff','#172631','#465562','#254765','#ffffff','#a2b3bf'],slab,sans,
 'M3 6h26v20H3zm3 3v14h20V9zm4 3h12v3H10zm0 5h12v3H10z',
 ['noticiário local','Destaque da rodada','Sinal de alerta','Notícia da carreira','O próximo capítulo está em aberto'])
export const PRESS_BRANDS:readonly PressBrand[]=[
 build('br','Brasil','Arena Esportiva','Arena','AE','O jogo por todos os ângulos','arena',
 ['#e5f7ec','#ffffff','#10291b','#385347','#075b35','#ffffff','#90b6a0'],geo,sans,
 'M2 25 13 5h5l12 20h-6l-2.8-5H10.6L8 25zm11-10h6l-3.1-5.8zM3 28h26v2H3z',
 ['próxima da torcida','Deu o que falar','O que pesou','Por dentro da carreira','O que vem depois?']),
 build('gb','Inglaterra','Crown Sports News','Crown','CS','O jogo em primeiro plano','broadcast',
 ['#0b1730','#152746','#f5f8ff','#bfd0e8','#ad1936','#ffffff','#52678d'],neo,human,
 'M3 8l7 6 6-9 6 9 7-6-3.5 15h-19zM8 26h16v3H8z',
 ['ritmo de transmissão','Em grande fase','No centro da cobrança','Plantão do futebol','Vale acompanhar o próximo capítulo']),
 build('es','Espanha','Gol Total','Gol Total','GT','Futebol em manchete','tabloid',
 ['#fff3f1','#ffffff','#270e15','#60434c','#aa1430','#ffffff','#c49aa1'],tall,sans,
 'M2 5h28v5H2zm5 7h18l-9 16zm7 4 2 4 2-4zM1 14h4v3H1zm26 0h4v3h-4z',
 ['manchetes de impacto','O nome da vez','No olho do furacão','Em manchete','A próxima rodada pode mudar a leitura']),
 build('it','Itália','La Voce del Calcio','La Voce','LV','A voz do futebol','pink',
 ['#f5d8df','#fff1f4','#341927','#583745','#7c2b49','#fff8fb','#c88da3'],serif,serif,
 'M16 2 6 7v15l10 8 10-8V7zm-6 8h4l2 8 2-8h4l-4.5 12h-3z',
 ['análise clássica','Mérito em campo','Um teste de maturidade','A leitura do jogo','O próximo jogo pode esclarecer']),
 build('fr','França','Le Onze','Le Onze','11','O futebol além do placar','broadsheet',
 ['#eeebe3','#fdfaf2','#242228','#514e59','#434260','#ffffff','#b6afb1'],serif,neo,
 'M4 4h24v24H4zm3 3v18h18V7zm2 5 3-3h2v13h-3v-9H9zm8 0 3-3h2v13h-3v-9h-2z',
 ['editorial contextual','O futebol que convence','A leitura crítica','A história por trás','Ainda falta o desfecho']),
 build('pt','Portugal','Diário do Golo','Diário do Golo','DG','O futebol contado de perto','column',
 ['#eaeef8','#f8faff','#192339','#454e69','#1d4373','#fff8fc','#a2b0c9'],slab,neo,
 'M26 6H10L3 13v13h19l7-7V6h-3zM10 11h13v7l-4 4H8v-7zM12 14h7v3h-7z',
 ['bastidores e formação','Em alta na jornada','A cobrança aumenta','A notícia do dia','É cedo para tirar conclusões']),
 build('ar','Argentina','La Tribuna','La Tribuna','LT','O futebol da arquibancada','terrace',
 ['#dff6fd','#f5fbfd','#142d48','#385672','#17407b','#fffdf5','#8fb3cf'],tall,geo,
 'M2 24h7v-5h6v-5h6V9h9v5h-5v5h-6v5h-6v5H2zM4 6h5v5H4zm7-2h4v4h-4z',
 ['provocativa sem inventar falas','Da arquibancada para a capa','Uma atuação para esquecer','Deu assunto na arquibancada','A próxima resposta é em campo']),
 build('de','Alemanha','Fußball Direkt','Direkt','FD','Direto ao lance','wire',
 ['#19191b','#252429','#f9f7fa','#d1c8d0','#ac2839','#ffffff','#6c5d66'],mono,neo,
 'M3 7h26v4H3zm0 7h19v4H3zm0 7h11v4H3zm23-7 6 6-6 6-3-3 3-3-3-3z',
 ['prioriza dados confirmados','Desempenho em destaque','Resultado sob análise','Os fatos da rodada','Os números ainda não permitem prever']),
 build('us','Estados Unidos','Prime Sports','Prime','PS','Futebol na primeira tela','primetime',
 ['#161323','#241d3a','#faf7ff','#d6c7e9','#6d38ab','#ffffff','#795d97'],geo,neo,
 'M16 2l4.5 8.5L30 12l-7 6.5 1.6 10L16 24l-8.6 4.5 1.6-10L2 12l9.5-1.5zm0 9-2 4-4.6.8 3.4 3.2-.9 4.7 4.1-2.2 4.1 2.2-.9-4.7 3.4-3.2-4.6-.8z',
 ['televisiva','O destaque da transmissão','O lance sob análise','A notícia em destaque','O próximo episódio segue em aberto']),
 build('nl','Países Baixos','Oranje Tribune','Oranje','OT','O jogo pelo espaço','analysis',
 ['#fff2e4','#fff9ee','#321c0f','#624934','#924211','#fff','#c9a181'],slab,sans,
 'M6 7h20l4 16H2zm4 4-2 8h16l-2-8zm4 2h4v4h-4z',['tática e formação','Em evolução','Precisa responder','Na análise','A próxima atuação importa']),
 build('sa','Arábia Saudita','Linha do Gol Arábia','Linha do Gol','LG','Uma nova jornada no futebol','stadium',
 ['#e7f5ec','#f8fcf9','#17291c','#3a5540','#07633c','#fff','#a0bd9d'],human,sans,
 'M16 3 3 16l13 13 13-13zm-5 7h10v5h-3v-2h-4v6h7v3H11z',['atenta a contratações','É destaque','Momento de resposta','Futebol em pauta','O mercado ainda está em aberto']),
 build('qa','Catar','Central do Gol Catar','Central Catar','CG','Os lances que fazem notícia','briefing',
 ['#fae9f0','#fff8fb','#40162b','#654356','#7b2147','#fff','#c5a6b2'],serif,neo,
 'M4 5h24v22H4zm4 5v3h16v-3zm0 6v3h11v-3zm13 0v7h3v-7z',['enxuta e regional','Destaque em campo','Ponto de atenção','Giro local','O jogo seguinte traz novas pistas']),
 build('ae','Emirados Árabes Unidos','Gulf Match Journal','Gulf','GM','O futebol no centro da notícia','ticker',
 ['#efe7d5','#fffaf1','#2d2619','#50452e','#74611c','#fff','#baaa84'],slab,sans,
 'M3 8h26v4H3zm4 6h18v13H7zm4 4v5h10v-5z',['regional e direta','Em evidência','Em momento delicado','Notícia da liga','Ainda não há desfecho']),
 build('jp','Japão','Jogo 90 Japão','Jogo 90','90','A rodada em detalhes','grid',
 ['#fff0eb','#fffbf6','#32181f','#654651','#a62434','#fff','#cdb7b7'],geo,neo,
 'M16 2a14 14 0 1 0 0 28 14 14 0 0 0 0-28zm0 4a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-2 4h4v6h5v3h-9z',['minuciosa e discreta','Em boa jornada','O ajuste necessário','Retrato da rodada','A resposta virá nos próximos lances']),
 build('kr','Coreia do Sul','Seoul Touchline','Touchline','ST','Na linha lateral','studio',
 ['#141830','#20274b','#f9faff','#d2dafa','#5759ae','#fff','#767cab'],neo,human,
 'M3 10h26v4H3zm5 6h16v4H8zm6 6h4v7h-4zM14 3h4v5h-4z',['analítica e televisiva','Da rodada para a manchete','Sob análise','Notícia da liga','O cenário ainda pode mudar']),
 build('ca','Canadá','Northern Pitch','Northern','NP','Futebol em ascensão','sideline',
 ['#102027','#19323c','#f7fcff','#c5dee6','#2b6271','#fff','#6e939d'],geo,sans,
 'M16 2 29 24H3zm0 8-6 10h12zm-2 13h4v7h-4z',['voltada à formação','Deu um passo à frente','Momento de ajuste','A rodada no radar','O tempo vai mostrar como evolui']),
]
const fold=(s:string)=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,' ').trim()
const alternate:Record<string,string>={brazil:'br',england:'gb',eng:'gb',uk:'gb',gbr:'gb',spain:'es',esp:'es',italy:'it',ita:'it',france:'fr',fra:'fr',por:'pt',arg:'ar',germany:'de',deutschland:'de',ger:'de','united states':'us','united states of america':'us',eua:'us',usa:'us',holanda:'nl',netherlands:'nl',ned:'nl','saudi arabia':'sa',ksa:'sa',qatar:'qa',qat:'qa','united arab emirates':'ae',uae:'ae',eau:'ae',japan:'jp',jpn:'jp','south korea':'kr',kor:'kr',can:'ca',bra:'br'}
const byId=new Map(PRESS_BRANDS.map(b=>[b.id,b]))
const byCountry=new Map(PRESS_BRANDS.map(b=>[fold(b.country),b]))
export function pressBrandById(id:string):PressBrand|undefined{return id==='local'?local:byId.get(id)}
export function pressBrandForCountry(country?:string):PressBrand{
 if(!country)return local
 const key=fold(country)
 return byCountry.get(key)??byId.get(alternate[key]??key)??local
}
