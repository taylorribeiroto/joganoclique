import type { SponsorSpec } from './sponsor-catalog.ts'

type Identity = { reference:string; slogan:string; color:string; shade:string; symbol:string; benefit:string; drawback:string }
type Entry = { offer:SponsorSpec; identity:Identity }

// Real companies are named only as a design reference. Neither the deal nor the artwork belongs to them.
const featured:readonly Entry[]=[
 {offer:['Contrapasso','esporte','Roupas esportivas','desempenho','gear-campo-norte',17500,
  'Você testa a linha de treino e grava uma demonstração em campo. O material facilita sua preparação, mas as gravações ocupam parte da sua manhã de folga.',
  {fisico:4,disciplina:3,familia:-3},{readiness:3}],
  identity:{reference:'Nike',slogan:'A rua começa no primeiro passo.',color:'#f7f48e',shade:'#262b16',symbol:'M9 30 24 9l3 8 12-6-8 12-8 3-1 10-5-8z',benefit:'Equipamento de treino e ganho de preparação.',drawback:'A sessão de produção ocupa parte da folga.'}},
 {offer:['Estação 27','moda','Grife de roupa casual','vitrine','night-social',28400,
  'A grife quer seu rosto numa coleção casual com lançamento à noite. O desfile aumenta sua exposição, mas a agenda encurta o descanso.',
  {reputacao:3,fisico:-5},{fame:9,readiness:-2}],
  identity:{reference:'Lacoste',slogan:'Estilo pra sair do roteiro.',color:'#99f4cc',shade:'#143f39',symbol:'M24 8 37 15v11l-13 11-13-11V15zm-6 8h12m-12 7h8m-8 6h12',benefit:'Visibilidade fora do futebol.',drawback:'Eventos à noite pesam no descanso.'}},
 {offer:['Palpite de Arena','lazer','Casa de apostas fictícia','controversia','contract-linha-onze',43000,
  'A campanha quer associar seu nome a uma casa de apostas. O bônus é alto, mas parte da torcida desaprova a associação e a cobertura pode aumentar a pressão.',
  {reputacao:-11,mental:-5,familia:3},{fame:8,fanImpact:-5}],
  identity:{reference:'Betano',slogan:'O placar dá o que falar.',color:'#ffad79',shade:'#5a2c27',symbol:'M9 31h30l-4-14H13zm7-22v11m16-11v11m-8 4v7m-10 5h20',benefit:'Bônus alto na assinatura e exposição.',drawback:'Risco para a imagem, a torcida e a tranquilidade.'}},
 {offer:['Malte da Serra','alimentacao','Cervejaria fictícia','controversia','drink-alto-giro',34700,
  'A cervejaria quer que você apareça em peças de uma campanha para adultos. Você não precisa beber. A campanha paga bem, mas parte da torcida critica a associação.',
  {reputacao:-6,mental:-3,familia:2},{fame:8,fanImpact:-3}],
  identity:{reference:'Heineken',slogan:'O brinde é da serra.',color:'#f2d888',shade:'#424125',symbol:'M24 37V13m0 8c-10 0-11-8-11-10 6 0 11 3 11 10zm0 6c10 0 11-8 11-10-6 0-11 3-11 10zM12 37h24',benefit:'Bom cachê, sem exigir consumo.',drawback:'A associação pode reduzir a simpatia da torcida.'}},
 {offer:['Voltagem 44','alimentacao','Fabricante de energético','vitrine','drink-alto-giro',29200,
  'A marca quer que você apresente um desafio esportivo em vídeo. A série atrai público, mas as horas de filmagem pesam na recuperação.',
  {reputacao:3,fisico:-4,mental:-2},{fame:13,readiness:-2}],
  identity:{reference:'Red Bull',slogan:'O dia pede outra marcha.',color:'#cfafff',shade:'#3c256d',symbol:'M17 10v21m0-18 8-4v31m0-26 7-4v20m-20 5 6-3m14 3 5-3',benefit:'Campanha de grande alcance.',drawback:'A carga das gravações reduz a preparação.'}},
 {offer:['Eixo Boreal','servicos','Montadora de automóveis','vitrine','club-integrity',34000,
  'A montadora propõe uma campanha nacional em concessionárias. As aparições reforçam sua imagem, mas viagens comerciais tiram tempo de casa.',
  {reputacao:6,familia:-5,mental:-2},{fame:11}],
  identity:{reference:'BMW',slogan:'A próxima curva é sua.',color:'#8bdcff',shade:'#173952',symbol:'M10 32 19 13h11l8 19m-23-7h18m-17 7h15M20 13l-3 19m13-19-1 19',benefit:'Bônus e campanha nacional.',drawback:'Viagens e compromissos reduzem o tempo com a família.'}},
 {offer:['Vale Borbulha','alimentacao','Fabricante de refrigerante','comunidade','drink-pulso-iso',16300,
  'A fabricante financia um domingo de futebol de bairro e quer você na entrega das medalhas. A ação aproxima a torcida, mas ocupa a folga.',
  {reputacao:7,familia:-3},{fanImpact:3}],
  identity:{reference:'Guaraná Antarctica',slogan:'Bolhas que juntam a turma.',color:'#f3bd87',shade:'#55341e',symbol:'M15 22a9 9 0 1 0 18 0 9 9 0 1 0-18 0m15-9 6-6M28 13V8m-12 20-5 5m18 0 4 6',benefit:'Apoio da torcida e da comunidade.',drawback:'O evento acontece durante sua folga.'}},
 {offer:['Vitrine Âmbar','tecnologia','Site de anúncios de acompanhantes (18+)','controversia','press-room',49500,
  'Uma plataforma fictícia de anúncios de acompanhantes adultos quer licenciar sua imagem para uma campanha sem conteúdo explícito. A oferta paga bem, mas a associação divide a torcida e traz exposição à sua vida privada.',
  {reputacao:-13,mental:-6,familia:2},{fame:12,fanImpact:-6}],
  identity:{reference:'Fatal Model',slogan:'A discrição também tem nome.',color:'#ff98bd',shade:'#542741',symbol:'M9 15h30v17H9zm0 0 15 11 15-11m-25 4 4-4m14 0 3 4m-15 16h8',benefit:'Maior cachê da coleção e mais exposição.',drawback:'Pressão sobre a privacidade e perda de confiança da torcida.'}},
]

export const SHOWCASE_SPONSORS=featured.map(entry=>entry.offer)
const identities:Readonly<Record<string,Identity>>=Object.fromEntries(featured.map(entry=>[entry.offer[0],entry.identity]))
export const sponsorIdentity=(name?:string)=>name&&Object.hasOwn(identities,name)?identities[name]:undefined
export const bootDesignReferences:Readonly<Record<string,string>>={
 'Raiz FG':'Mizuno','Ponta Ágil':'Nike','Trava Norte':'New Balance','Vértice 90':'Adidas','Faixa Pro':'Umbro','Giro de Campo':'Puma',
}
