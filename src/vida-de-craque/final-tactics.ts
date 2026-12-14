import type { Fixture } from './matches.ts'
import {finalPositionalOptions,positionalRole,type PositionalScene} from './positional-play.ts'

type FinalFlow='protect'|'chase'|'level'
const balance=(f:Pick<Fixture,'scoreUs'|'scoreThem'>):FinalFlow=>f.scoreUs>f.scoreThem?'protect':f.scoreUs<f.scoreThem?'chase':'level'
type Opening={title:string;story:string;labels:readonly [string,string,string]}
const keeperOpen:readonly Opening[]=[
 {title:'Final: preparar a saída de bola',story:'Do gol você ajuda a alinhar a primeira saída da equipe. Dá para tentar avançar cedo, sair com apoio ou manter o time protegido.',labels:['Apoiar a saída rápida','Sair com apoio pelo lado','Pedir uma linha mais protegida']},
 {title:'Final: quanto a defesa pode subir?',story:'Combine a postura da equipe para o início. Uma linha que avança encurta o caminho até o gol adversário, mas deixa mais espaço nas costas.',labels:['Apoiar a subida da equipe','Organizar a saída em bloco','Fechar o espaço atrás da defesa']},
]
const midfieldOpen:readonly Opening[]=[
 {title:'Final: como dominar o meio?',story:'No meio, você ajuda a escolher a postura inicial: acelerar a transição, trocar passes com apoio ou proteger a entrada da área.',labels:['Acelerar a primeira transição','Começar com a posse','Proteger a entrada da área']},
 {title:'Final: acelerar o passe ou controlar o ritmo?',story:'A equipe pode avançar cedo pelo meio ou construir com mais paciência. O plano mais agressivo abre espaço se a bola for perdida.',labels:['Levar a equipe ao ataque','Organizar a circulação','Manter os setores próximos']},
]
const otherOpen:readonly Opening[]=[
 {title:'Final: disputar a iniciativa',story:'Sua equipe pode tentar empurrar o jogo para a área rival no começo, equilibrar os setores ou começar com mais cobertura.',labels:['Buscar o gol cedo','Jogar com apoio','Proteger o time no começo']},
 {title:'Final: quanto espaço deixar na primeira jogada?',story:'Escolha quanto o time vai se expor no primeiro ataque. Avançar com mais gente oferece opções de gol, mas pesa na cobertura.',labels:['Atacar com mais gente','Avançar sem desmontar a equipe','Priorizar a cobertura']},
]

export function finalOpeningTactics(position:string,fixture:Pick<Fixture,'season'|'competition'|'opponent'>):Opening|undefined{
 if(fixture.competition!=='cup')return
 const role=positionalRole(position)
 const themes=role==='keeper'?keeperOpen:role==='midfield'?midfieldOpen:otherOpen
 const scene=themes[fixture.season%themes.length]
 return {...scene,story:'Adversário na final: '+fixture.opponent+'. '+scene.story}
}

const scenes:Record<PositionalScene,Record<FinalFlow,string>>={
 keeper:{protect:'Defenda a vantagem no cruzamento',chase:'Evite que a final fique mais difícil',level:'A bola alta pode decidir a final'},
 midfield:{protect:'Controle a bola para proteger a vantagem',chase:'Acelere a transição para buscar o empate',level:'O passe pode quebrar o empate da final'},
 striker:{protect:'Prenda a defesa longe do seu gol',chase:'Procure espaço para empatar a final',level:'Um movimento pode abrir a decisão'},
 defence:{protect:'Proteja a vantagem na entrada da área',chase:'Corte a infiltração sem perder a chance de reagir',level:'O bote certo pode mudar a final'},
 wide:{protect:'O corredor pode aliviar a pressão',chase:'Use a faixa lateral para buscar o empate',level:'O corredor abriu com a final empatada'},
}
export function finalLiveContext(kind:PositionalScene,f:Pick<Fixture,'competition'|'scoreUs'|'scoreThem'|'opponent'|'season'>,story:string) {
 if(f.competition!=='cup')return
 const flow=balance(f)
 const pressure=flow==='protect'?'Seu time está na frente.':flow==='chase'?'Seu time precisa buscar o empate.':'A decisão está empatada.'
 const title=kind==='keeper'&&flow==='level'&&f.season%2===0?'Cruzamento na área com tudo empatado':scenes[kind][flow]
 return {title,story:'Final contra '+f.opponent+' · '+f.scoreUs+' × '+f.scoreThem+'. '+pressure+' '+story}
}

/** Another choice in the existing 57′ decision, not a new stop in play. */
export function situationalFinalOption(kind:PositionalScene,f:Pick<Fixture,'competition'|'scoreUs'|'scoreThem'>){
 if(f.competition!=='cup')return
 const flow=balance(f)
 if(kind==='keeper')return flow==='chase'?finalPositionalOptions.keeperChase:finalPositionalOptions.keeperProtect
 if(kind==='midfield')return flow==='protect'?finalPositionalOptions.midfieldProtect:finalPositionalOptions.midfieldChase
}
