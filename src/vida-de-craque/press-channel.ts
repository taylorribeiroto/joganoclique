type Studio = 'desk' | 'signal' | 'touchline' | 'bulletin'
type Channel = {name:string; studio:Studio; signal:string; ink:string}
const channels:Record<string,Channel>={
 br:{name:'Arena TV',studio:'desk',signal:'#35d892',ink:'#0a332b'},
 gb:{name:'Crown Sport TV',studio:'signal',signal:'#65a6ff',ink:'#182f66'},
 es:{name:'Gol Total Directo',studio:'signal',signal:'#ff626d',ink:'#501624'},
 it:{name:'Voce Calcio TV',studio:'bulletin',signal:'#f294b7',ink:'#48233e'},
 fr:{name:'Le Onze Direct',studio:'bulletin',signal:'#ad9dff',ink:'#282345'},
 pt:{name:'Golo TV',studio:'desk',signal:'#72acf5',ink:'#172e58'},
 ar:{name:'Tribuna en Juego',studio:'touchline',signal:'#66d3ff',ink:'#133d62'},
 de:{name:'Direkt Sport TV',studio:'signal',signal:'#ff6b5d',ink:'#3f1821'},
 us:{name:'Prime Sports Network',studio:'signal',signal:'#b591ff',ink:'#321e5d'},
 nl:{name:'Oranje Sport TV',studio:'touchline',signal:'#ffac5c',ink:'#502b1a'},
 sa:{name:'Gol Arábia TV',studio:'desk',signal:'#56dba9',ink:'#0d3f38'},
 qa:{name:'Central Catar TV',studio:'bulletin',signal:'#eb8db3',ink:'#4b1837'},
 ae:{name:'Gulf Match TV',studio:'bulletin',signal:'#f0c674',ink:'#453725'},
 jp:{name:'Jogo 90 Live',studio:'touchline',signal:'#ff8793',ink:'#4c273f'},
 kr:{name:'Touchline Seoul TV',studio:'desk',signal:'#a2aeff',ink:'#2b306d'},
 ca:{name:'Northern Pitch TV',studio:'touchline',signal:'#5dc9df',ink:'#173a46'},
 local:{name:'Gazeta TV',studio:'desk',signal:'#82bef4',ink:'#23374f'},
}
export function pressChannel(id:string):Channel{return channels[id]??channels.local}
