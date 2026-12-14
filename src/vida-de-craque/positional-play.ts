import type { PhotoScene } from './career-visuals.ts'
import type { Fixture } from './matches.ts'

/** Data for on-field decisions. No controls are offered to an athlete off the pitch. */
export const positionalOptions = {
 keeper:[
  {id:'pos-goleiro-sair',label:'Sair para interceptar o cruzamento',detail:'Use impulsão e tempo de saída. Se calcular mal, deixa o gol aberto.'},
  {id:'pos-goleiro-linha',label:'Ficar na linha e reagir à cabeçada',detail:'Protege a meta, mas deixa o atacante concluir mais perto do gol.'},
  {id:'pos-goleiro-comando',label:'Chamar a marcação e proteger o segundo pau',detail:'Organiza a marcação e protege o placar. O time tem menos chance de sair rápido.'},
 ],
 midfield:[
  {id:'pos-volante-quebrar',label:'Quebrar a pressão com um passe vertical',detail:'Se o passe entrar, você pode dar uma assistência. Um erro expõe a defesa.'},
  {id:'pos-volante-cobrir',label:'Fechar o corredor e deixar a bola chegar',detail:'Prioriza tirar o espaço do rival. Abre mão da melhor chance de contra-atacar.'},
  {id:'pos-volante-girar',label:'Girar a posse pelo lado livre',detail:'Diminui a chance de perder a bola e pode abrir uma nova jogada pelo lado.'},
 ],
 striker:[
  {id:'pos-centroavante-atacar',label:'Atacar o espaço entre os zagueiros',detail:'Procure a finalização. Se perder a bola, seu time fica exposto à saída adversária.'},
  {id:'pos-centroavante-pivo',label:'Fazer o pivô para quem vem de frente',detail:'Proteja a bola de costas. Se o companheiro marcar após seu passe, você ganha a assistência.'},
  {id:'pos-centroavante-pressao',label:'Fechar a saída e forçar o recuo',detail:'Pressione para proteger o resultado. A chance de marcar é menor.'},
 ],
 defence:[
  {id:'pos-zagueiro-antecipar',label:'Antecipar o passe na entrada da área',detail:'Uma leitura certa recupera a bola. Se errar o bote, o rival entra livre.'},
  {id:'pos-zagueiro-cobrir',label:'Acompanhar a corrida e proteger a área',detail:'Menos espaço para o adversário. Seu time demora mais para voltar ao ataque.'},
 ],
 wide:[
  {id:'pos-ponta-conduzir',label:'Levar a bola em velocidade para dentro',detail:'Você pode finalizar. Se perder a bola, deixa o corredor aberto.'},
  {id:'pos-ponta-servir',label:'Servir quem ataca o segundo pau',detail:'A jogada dá prioridade ao cruzamento. A assistência depende da finalização do companheiro.'},
 ],
} as const
export const finalPositionalOptions={
 keeperProtect:{id:'pos-goleiro-socar-final',label:'Socar o cruzamento pela lateral',detail:'Evita tentar encaixar a bola no meio do tráfego. Cede a posse e quase elimina o contra-ataque do seu time.'},
 keeperChase:{id:'pos-goleiro-repor-final',label:'Encaixar e repor rápido',detail:'Tenta pegar o rival desorganizado. Se o lançamento servir diretamente o companheiro que marcar, pode render assistência; errar expõe o time.'},
 midfieldProtect:{id:'pos-volante-esfriar-final',label:'Prender a posse e trazer o time para perto',detail:'Reduz o espaço para o contra-ataque, mas deixa pouca chance de ampliar neste lance.'},
 midfieldChase:{id:'pos-volante-acelerar-final',label:'Lançar de primeira para quem dispara',detail:'Um passe direto pode criar o gol antes de a defesa fechar. Se o passe for cortado, o adversário terá espaço na transição.'},
} as const
export type PositionalScene=keyof typeof positionalOptions
export type PositionalAction=(typeof positionalOptions)[PositionalScene][number]['id']|(typeof finalPositionalOptions)[keyof typeof finalPositionalOptions]['id']
export const isPositionalAction=(v:unknown):v is PositionalAction=>Object.values(positionalOptions).some(list=>list.some(o=>o.id===v))||
 Object.values(finalPositionalOptions).some(o=>o.id===v)
export const isPositionalScene=(v:unknown):v is PositionalScene=>typeof v==='string'&&Object.hasOwn(positionalOptions,v)

export function positionalRole(position:string):PositionalScene{
 if(position==='Goleiro')return 'keeper'
 if(position==='Centroavante'||position==='Atacante'||position==='Segundo atacante'||position==='Falso 9')return 'striker'
 if(position==='Defensor'||position==='Zagueiro'||position==='Líbero'||position.startsWith('Lateral'))return 'defence'
 if(position.startsWith('Ponta')||position.startsWith('Ala'))return 'wide'
 return 'midfield'
}
export const positionalText={
 keeper:['A bola cruza a pequena área','O rival cruza nas suas costas e tem um atacante chegando. Você decide como proteger o gol.'],
 midfield:['O rival aperta a saída de bola','Você recebe entre as linhas, com um companheiro em movimento e a defesa exposta atrás.'],
 striker:['Seu time chega à área pelo meio','Você pode atacar o intervalo entre zagueiros, receber de costas ou atrapalhar a saída rival.'],
 defence:['O rival ataca as costas da zaga','Uma infiltração ameaça a área. Você pode antecipar o passe ou proteger a cobertura.'],
 wide:['O corredor abre por um instante','O lateral adversário sai do lugar. Você pode conduzir para dentro ou cruzar pra quem entra.'],
} as const

type Play={attack:number;danger:number;personal?:true;assist?:true;clear:string;breakdown:string}
export function positionalPlay(a:PositionalAction,f:Pick<Fixture,'opponentTier'>,talent:number,mental:number,physical:number):Play{
 const skill=(talent-60)*.0022,reading=(mental-60)*.0022,reach=(physical-60)*.0021,rival=Math.max(0,f.opponentTier-2)*.022
 const rows:Record<PositionalAction,Play>={
  'pos-goleiro-sair':{attack:.07,danger:.36+rival-reach*2.25-reading*.25,clear:'Você saiu no tempo certo e interceptou o cruzamento.',breakdown:'Você saiu atrasado; o cruzamento passou por você.'},
  'pos-goleiro-linha':{attack:.06,danger:.24+rival-skill*.45-reading*1.45,clear:'Você ficou na linha e respondeu à cabeçada.',breakdown:'Você ficou na linha, mas não conseguiu chegar à cabeçada.'},
  'pos-goleiro-comando':{attack:.03,danger:.16+rival-reading*.85,clear:'Você orientou a marcação, e a defesa afastou o cruzamento.',breakdown:'A marcação não acompanhou o atacante no segundo pau.'},
  'pos-goleiro-socar-final':{attack:.025,danger:.13+rival-reading*.9-reach*.8,clear:'Você socou o cruzamento para longe da pequena área.',breakdown:'O soco não tirou a bola do alcance do rival.'},
  'pos-goleiro-repor-final':{attack:.16+skill+reading*.7,danger:.35+rival-reading*.9,assist:true,clear:'Você encaixou o cruzamento e fez a reposição longa.',breakdown:'O rival recuperou a bola antes de seu time se organizar.'},
  'pos-volante-esfriar-final':{attack:.06+reading*.6,danger:.085+rival-reading*.64,clear:'Você protegeu a posse até a equipe encurtar os espaços.',breakdown:'O rival conseguiu recuperar a bola na pressão.'},
  'pos-volante-acelerar-final':{attack:.37+skill+reading*.8,danger:.42+rival-reading*.6,assist:true,clear:'O lançamento de primeira encontrou a corrida do companheiro.',breakdown:'O passe direto foi cortado e deixou espaço para a transição rival.'},
  'pos-volante-quebrar':{attack:.30+skill+reading*.65,danger:.33+rival-reading*.70,assist:true,clear:'O passe vertical quebrou a primeira linha de marcação.',breakdown:'O passe forçado deixou um corredor para o contra-ataque.'},
  'pos-volante-cobrir':{attack:.10+reading*.40,danger:.10+rival-reading*.50,clear:'Você fechou o corredor antes que a jogada ganhasse força.',breakdown:'O rival conseguiu passar apesar da cobertura.'},
  'pos-volante-girar':{attack:.21+reading*.60+skill*.30,danger:.18+rival-reading*.50,clear:'Você encontrou o lado livre e manteve a circulação.',breakdown:'O rival antecipou a inversão e acelerou.'},
  'pos-centroavante-atacar':{attack:.32+reach*.70+skill,danger:.29+rival-reading*.35,personal:true,clear:'Você atacou o espaço e chegou à finalização.',breakdown:'A jogada deixou espaço para o adversário responder.'},
  'pos-centroavante-pivo':{attack:.24+reach*.55+reading*.60,danger:.17+rival-reach*.40,assist:true,clear:'Você protegeu de costas e ajeitou para quem vinha de frente.',breakdown:'A jogada de pivô não impediu a saída rápida do rival.'},
  'pos-centroavante-pressao':{attack:.13+reach*.35+reading*.30,danger:.09+rival-reading*.35,clear:'Você pressionou a saída e forçou o adversário a recuar.',breakdown:'O adversário conseguiu escapar da pressão.'},
  'pos-zagueiro-antecipar':{attack:.20+reading*.60,danger:.26+rival-reading*1.05,clear:'Você leu o passe e cortou a infiltração.',breakdown:'O rival antecipou seu bote e passou em velocidade.'},
  'pos-zagueiro-cobrir':{attack:.11+reading*.40,danger:.11+rival-reach*.50,clear:'Você acompanhou a corrida e protegeu a área.',breakdown:'A cobertura não bastou para fechar o espaço.'},
  'pos-ponta-conduzir':{attack:.32+skill*.70+reach,danger:.31+rival-reading*.40,personal:true,clear:'Você conduziu por dentro e encontrou espaço para chutar.',breakdown:'A condução deixou o corredor aberto para o rival.'},
  'pos-ponta-servir':{attack:.24+skill+reading*.55,danger:.18+rival-reading*.50,assist:true,clear:'Você encontrou o segundo pau com o cruzamento.',breakdown:'O rival conseguiu sair rápido depois do cruzamento.'},
 }
 const play=rows[a]
 return {...play,danger:Math.max(.045,Math.min(.58,play.danger))}
}

export function positionalPhoto(a:PositionalAction):PhotoScene{
 if(a.startsWith('pos-goleiro-')||a.startsWith('pos-zagueiro-')||a.endsWith('-cobrir')||a.endsWith('-pressao'))return 'jogo-defesa'
 if(a.endsWith('-atacar')||a.endsWith('-conduzir'))return 'jogo-finalizacao'
 if(a.endsWith('-servir'))return 'jogo-cruzamento'
 if(a==='pos-volante-acelerar-final')return 'jogo-passe'
 return 'jogo-passe'
}
