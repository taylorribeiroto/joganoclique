import type {Career,CareerVisual} from './engine.ts'

export type VeteranLuxuryScene={
 id:string; title:string; context:string; visual:CareerVisual; age:number;
 publicLabel:string;publicResult:string;cooperativeLabel:string;cooperativeResult:string;
 cost?:readonly [min:number,max:number];fee?:readonly [min:number,max:number];
 exposure:number;image:number;prep:number;asset?:'car'|'home'
}
export const VETERAN_LUXURY_SCENES:readonly VeteranLuxuryScene[]=[
 {id:'luxo-gala',age:30,title:'Uma mesa na gala de veteranos',visual:'fashion',
  context:'A produção do Prêmio Linha de Ouro oferece uma mesa para seus convidados e um lugar no tapete vermelho. Você pagaria pela mesa, não pelo prêmio.',
  publicLabel:'Bancar a mesa e passar pelo tapete vermelho',publicResult:'O atleta recebeu convidados na gala Linha de Ouro e posou para a imprensa na chegada.',
  cooperativeLabel:'Passar na recepção sem tapete vermelho',cooperativeResult:'Você cumprimentou os convidados na recepção privada e foi embora antes da cerimônia.',
  cost:[24_000,180_000],exposure:2_700,image:3,prep:-5},
 {id:'luxo-camarote',age:30,title:'Camarote na noite do festival',visual:'night',
  context:'O Festival Luz Alta oferece um camarote particular. O seu grupo quer reunir convidados e autorizar fotos. A alternativa é encontrar os amigos em particular, longe da festa.',
  publicLabel:'Pagar o camarote e aparecer até o fim',publicResult:'O atleta reuniu convidados no camarote do Festival Luz Alta e autorizou o registro da festa.',
  cooperativeLabel:'Encontrar os amigos mais cedo e em particular',cooperativeResult:'Você encontrou os amigos fora do festival e deixou o restante da noite livre.',
  cost:[18_000,135_000],exposure:5_500,image:-5,prep:-10},
 {id:'luxo-garagem',age:32,title:'As câmeras querem ver sua garagem',visual:'racing',asset:'car',
  context:'O programa Garagem Aberta oferece um cachê para gravar com seu carro de luxo em um estúdio. A produção pede várias horas, mas não precisa filmar sua casa.',
  publicLabel:'Gravar a apresentação do carro',publicResult:'O atleta mostrou seu carro de luxo em uma gravação do Garagem Aberta, sem revelar seu endereço.',
  cooperativeLabel:'Mostrar o carro só a convidados, sem gravar',cooperativeResult:'Você recebeu convidados em local reservado, sem gravação, divulgação ou pagamento.',
  fee:[20_000,190_000],exposure:4_800,image:-2,prep:-7},
 {id:'luxo-moda',age:33,title:'O desfile começa depois do treino',visual:'fashion',
  context:'O ateliê fictício Casa Vilar oferece cachê para uma participação em seu desfile. Além do evento, o contrato avulso inclui fotos e entrevistas.',
  publicLabel:'Aceitar o cachê e ficar para o desfile',publicResult:'O atleta compareceu ao desfile Casa Vilar e participou das fotos do evento.',
  cooperativeLabel:'Visitar o ateliê sem câmeras em outro horário',cooperativeResult:'A visita foi remarcada para um horário livre. Você saiu sem contrato e não participou do desfile.',
  fee:[35_000,260_000],exposure:4_500,image:2,prep:-8},
 {id:'luxo-moradia',age:34,title:'Uma recepção no seu imóvel de luxo',visual:'home',asset:'home',
  context:'Sua equipe propõe uma recepção com fotógrafo e produção no seu imóvel. Você pode divulgar apenas fotos autorizadas, sem publicar o endereço, ou receber só quem for próximo.',
  publicLabel:'Pagar a produção e liberar fotos da recepção',publicResult:'O atleta divulgou fotos autorizadas de uma recepção em seu imóvel de luxo. O endereço ficou reservado.',
  cooperativeLabel:'Manter a recepção em privado',cooperativeResult:'Você recebeu um grupo pequeno, sem contratar a produção nem divulgar a reunião.',
  cost:[28_000,220_000],exposure:3_800,image:-2,prep:-5},
 {id:'luxo-viagem',age:35,title:'Fim de semana VIP na folga',visual:'social',
  context:'A agência fictícia Horizonte Privê monta um pacote para levar seu grupo a um evento em outra cidade. A volta fica perto do treino. Um almoço local dispensa a viagem.',
  publicLabel:'Bancar a viagem VIP e aparecer no evento',publicResult:'O atleta viajou com convidados no fim de semana e apareceu no evento Horizonte Privê.',
  cooperativeLabel:'Trocar a viagem por um almoço reservado',cooperativeResult:'Você ficou na cidade e fez um encontro privado sem contratar o pacote VIP.',
  cost:[55_000,330_000],exposure:5_000,image:-4,prep:-11},
 {id:'luxo-especial',age:37,title:'Um especial sobre sua vida fora do campo',visual:'fashion',
  context:'A produtora fictícia Acervo 90 oferece cachê para um especial sobre sua rotina pública no futebol. A versão de luxo pede uma diária de gravação e uma noite de lançamento.',
  publicLabel:'Gravar o especial e ir ao lançamento',publicResult:'O atleta gravou o especial Acervo 90 sobre sua rotina pública e compareceu ao lançamento.',
  cooperativeLabel:'Conversar sobre a carreira sem fechar gravação',cooperativeResult:'Você conversou com a equipe nos bastidores, mas não assinou a gravação nem cedeu imagens pessoais.',
  fee:[40_000,320_000],exposure:5_200,image:1,prep:-9},
]
export function veteranLuxurySceneFits(c:Career,s:VeteranLuxuryScene){
 const w=c.finance?.wealth
 const car=w?.car?.id==='carro-esportivo'||w?.car?.id==='supercarro'
 const home=w?.home?.id==='mansao'||w?.home?.id==='cobertura'
 return c.age>=s.age&&(c.age%2===0||c.age===39)&&c.fame>=34&&
  (w?.style==='ostentacao'||w?.style==='vida-publica'||car||home)&&
  (s.asset==='car'?car:s.asset==='home'?home:true)
}
