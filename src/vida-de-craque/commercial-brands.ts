/** Marcas, contratos, rendimentos e lançamentos deste catálogo são fictícios. */
export type CommercialSector='higiene'|'cervejaria'|'refrigerante'|'energetico'|'hidratacao'|'automovel'|'moda'|'relogio'|'humanitario'|'esporte'|'snack'|'games'|'apostas'|'tecnologia'|'alimentacao'|'aviacao'
export type CommercialGrade='Muito baixo'|'Baixo'|'Médio'|'Alto'|'Muito alto'|'Elite'
export type CommercialBrand={
 id:string;name:string;slogan:string;sector:CommercialSector;annual:number;
 prestige:CommercialGrade;workload:CommercialGrade;risk:CommercialGrade;
 color:string;obligation:string;adult?:'alcool'|'apostas';strict?:true
}
type Row=[string,string,string,CommercialSector,number,CommercialGrade,CommercialGrade,CommercialGrade,string,string,('alcool'|'apostas'|'estrito')?]
const rows:Row[]=[
 ['claren-men','Claren Men','Controle da caspa. Confiança em jogo.','higiene',600000,'Médio','Médio','Baixo','#172735','Gravar demonstrações em estúdio e fotos após os treinos.'],
 ['heinberg','Heinberg','Sabor que une torcidas.','cervejaria',1800000,'Alto','Alto','Médio','#17613d','Participar de eventos destinados apenas a adultos, sem consumo em cena.','alcool'],
 ['ambrix','Ambrix','Bebidas que movem o esporte.','cervejaria',1200000,'Médio','Médio','Médio','#ce611b','Gravações em estúdio com audiência adulta, sem consumo em cena.','alcool'],
 ['kola-nova','Kola Nova','O sabor da emoção.','refrigerante',3500000,'Muito alto','Alto','Baixo','#b31e34','Gravar comerciais e integrar ativações de torcida em grandes jogos.'],
 ['pepzy','Pepzy','Viva o agora.','refrigerante',3000000,'Muito alto','Alto','Baixo','#1d4d8f','Produzir conteúdo digital e participar das peças de lançamento.'],
 ['red-bison','Red Bison','Energia sem limites.','energetico',2500000,'Alto','Muito alto','Médio','#a42632','Comparecer a ativações esportivas e acompanhar atividades sem executá-las.'],
 ['beast-energy','Beast Energy','Libere sua energia.','energetico',2000000,'Alto','Alto','Médio','#375c2d','Participar de gravações e sessões fotográficas de alto impacto.'],
 ['gatorix','Gatorix','Hidrata, repõe, impulsiona.','hidratacao',1500000,'Alto','Baixo','Baixo','#c74515','Uma sessão curta de hidratação e presença pontual em clínicas esportivas.'],
 ['volkwagen','Volkwagen','Mobilidade para o seu mundo.','automovel',1800000,'Alto','Médio','Baixo','#1d4c76','Comparecer a estreias regionais e gravar cenas em locação.'],
 ['bmv','BMV','Performance em cada detalhe.','automovel',3500000,'Muito alto','Médio','Baixo','#185c88','Participar de apresentações de novos modelos e sessões de imagem.'],
 ['zavra','Zavra','Moda que inspira atitude.','moda',900000,'Médio','Médio','Baixo','#34343b','Fotografar coleções e participar de lançamentos da marca.'],
 ['kevin-klain','Kevin Klain','Estilo icônico e atemporal.','moda',2200000,'Alto','Alto','Médio','#353443','Cumprir agendas de estúdio e editoriais da coleção.'],
 ['arvani','Arvani','Elegância que move gerações.','moda',4000000,'Muito alto','Médio','Baixo','#5b4a35','Comparecer ao desfile da temporada; a cláusula de conduta é rigorosa.','estrito'],
 ['rovex','Rovex','Precisão e prestígio em cada conquista.','relogio',5000000,'Elite','Baixo','Baixo','#235346','Uma coletiva internacional e uso da marca nas aparições contratadas.','estrito'],
 ['unihope','UniHope','Por um futuro melhor para cada criança.','humanitario',0,'Muito alto','Médio','Muito baixo','#1a6797','Visitar projetos sociais e ceder tempo e imagem sem cachê.'],
 ['patrik-phillipe','Patrik Phillipe','Tradição, precisão e exclusividade.','relogio',6000000,'Elite','Baixo','Baixo','#726233','Representar a coleção em um evento e preservar a cláusula de conduta.','estrito'],
 ['felipe','Felipe','Paixão que veste o esporte.','esporte',500000,'Médio','Baixo','Baixo','#235e72','Ensaios de material esportivo fora do jogo; não substitui o contrato de chuteiras.'],
 ['rays','Ray’s','Sabor que acompanha o jogo.','snack',1000000,'Médio','Médio','Baixo','#a95518','Fotos de divulgação e ativações em eventos de torcida.'],
 ['playsphere','PlaySphere','Jogue sem limites.','games',2500000,'Alto','Alto','Baixo','#294c9d','Gravar cenas para campanhas virtuais e participar de um evento de lançamento.'],
 ['nivora','Nivora','Cuidado que protege sua pele.','higiene',800000,'Médio','Baixo','Baixo','#2b4582','Sessões breves de fotografia e material educativo em estúdio.'],
 ['betaro','Betaro','Aposte na emoção.','apostas',4000000,'Médio','Alto','Muito alto','#563b68','Aparições ficcionais voltadas a adultos. O jogo não abre, oferece ou permite apostas.','apostas'],
 ['bet360','Bet360','Apostas esportivas 24 horas.','apostas',4500000,'Médio','Alto','Muito alto','#1d6953','Peças fictícias de marca com classificação adulta, sem apostar nem divulgar links.','apostas'],
 ['samtek','Samtek','Tecnologia que conecta você.','tecnologia',3500000,'Alto','Médio','Baixo','#243b8a','Participar de demonstrações em eventos de tecnologia e gravações.'],
 ['pear','Pear','Pense diferente.','tecnologia',7000000,'Elite','Médio','Baixo','#343c4a','Apresentar lançamentos em palco e cumprir a cláusula de discrição.','estrito'],
 ['burger-crown','Burger Crown','O sabor da vitória.','alimentacao',1500000,'Médio','Alto','Médio','#b24a24','Participar de ensaios de cardápio e algumas inaugurações.'],
 ['macronalds','MacRonald’s','Muito mais que um lanche.','alimentacao',2000000,'Alto','Alto','Médio','#ac342e','Gravar comerciais e fazer aparições breves em eventos de lançamento.'],
 ['fly-emiratesa','Fly Emiratesa','Conectando o mundo ao esporte.','aviacao',8000000,'Elite','Alto','Baixo','#963131','Viajar para campanhas internacionais e participar de apresentações em aeroportos.','estrito'],
]
export const COMMERCIAL_BRANDS:readonly CommercialBrand[]=rows.map(([id,name,slogan,sector,annual,prestige,workload,risk,color,obligation,restriction])=>({
 id,name,slogan,sector,annual,prestige,workload,risk,color,obligation,
 ...(restriction==='estrito'?{strict:true as const}:restriction?{adult:restriction}:{})
}))
const brands=new Map(COMMERCIAL_BRANDS.map(x=>[x.id,x]))
export const commercialBrand=(id:string|undefined)=>id?brands.get(id):undefined
