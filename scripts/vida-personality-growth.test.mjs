import test from 'node:test'
import assert from 'node:assert/strict'
import {createCareer,validCareer,applyCareerSideDecision,acknowledgeNews} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCelebrityWorld} from '../src/vida-de-craque/celebrity-world.ts'
import {personalityProgress,personalityTransition} from '../src/vida-de-craque/personality-growth.ts'
import {careerTraits,gainedTraits} from '../src/vida-de-craque/career-traits.ts'
const career=()=>({...activateCelebrityWorld(activateCareerLife(createCareer('Atleta','Centroavante','rapido',109))),pendingRoleDecision:false,coachTrust:58,fanAffinity:63})
const choose=(c,label,extras={})=>personalityTransition(c,{...c},{label,...extras})
test('estilos opostos acumulam, reagem à trajetória e podem se inverter no mesmo save',()=>{
 let c=career()
 const initial=careerTraits(c)
 for(const label of ['Dividir o crédito com um companheiro','Aceitar o banco','Ajudar o jovem a rever a jogada','Falar bem dos adversários','Pedir explicação sem cercar o juiz'])c=choose(c,label,{public:true}).career
 const save=JSON.parse(JSON.stringify(c))
 assert.ok(validCareer(save))
 assert.ok(gainedTraits(initial,careerTraits(save)).includes('Humilde'))
 const follow=choose(save,'Fazer as pazes e definir limites',{public:true})
 assert.ok(follow.career.coachTrust>save.coachTrust)
 assert.ok(follow.career.publicLife.image>save.publicLife.image)
 assert.match(follow.detail,/elenco/)
 for(let i=0;i<10;i++)c=choose(c,'Bater boca com o juiz',{public:true}).career
 assert.ok(careerTraits(c).includes('Arrogante'))
 assert.ok(!careerTraits(c).includes('Humilde'))
 assert.equal(personalityProgress(c)[2].value,0)
 assert.ok(!validCareer({...c,personalityGrowth:{...c.personalityGrowth,stance:101}}))
})
test('um namoro isolado ou má imagem não bastam; idolatria exige temporada, gols e respeito real',()=>{
 const c=career(), summary={club:c.club,matches:25,minutes:1200,goals:2,assists:1,champion:false,salary:1000,age:20}
 const image={...c.publicLife,image:90}
 assert.equal(personalityProgress({...c,fame:97,publicLife:image},1)[0].active,false)
 assert.equal(personalityProgress({...c,fame:99,publicLife:{...image,image:40}},3)[0].active,false)
 assert.equal(personalityProgress({...c,fame:97,publicLife:image},3)[0].active,true)
 const old={...c,year:7,age:23,seasonHistory:Array.from({length:7},(_,i)=>({...summary,season:i+1})),fieldCareer:{decisiveGoals:3}}
 const loyal=choose(old,'Continuar no clube',{loyalty:true,respect:true}).career
 assert.ok(personalityProgress(loyal)[1].active)
 assert.equal(personalityProgress({...loyal,club:'Outro clube'})[1].active,false)
})
test('uma escolha no motor registra progresso e explica a reação sem mudar a temporada',()=>{
 const c=career()
 const event={id:'vestiario-teste',category:'campo',title:'Ajuda ao colega',story:'Um jogador pede ajuda.',choices:[
  {label:'Ajudar o jovem a rever a jogada',description:'Apoie o companheiro.',effects:{mental:3}}]}
 const next=applyCareerSideDecision(c,event,0,-1555)
 assert.equal(next.year,c.year)
 assert.ok(next.personalityGrowth?.stance>0)
 assert.match(next.pendingNews.summary,/Postura.*0 → 12/)
 assert.ok(validCareer(acknowledgeNews(next)))
})

test('os calendários do Rápido e Profissional preservam só a linha de posição do clube, sem tabela de campeonato',async()=>{
 const {readFileSync}=await import('node:fs')
 const ui=name=>readFileSync(new URL('../src/vida-de-craque/'+name,import.meta.url),'utf8')
 const summary=ui('ClubLeagueStatus.tsx')
 assert.match(summary,/Posição final/)
 assert.match(summary,/posição da temporada atual aparece quando a simulação termina/)
 assert.doesNotMatch(summary,/<(?:table|thead|tbody|tr|th|td)\b/)
 for(const file of ['VidaDeCraque.tsx','ProfessionalCareer.tsx']){
  assert.match(ui(file),/<ClubLeagueStatus career=\{career\}/)
  assert.doesNotMatch(ui(file),/<(?:table|SeasonLeagueTable)\b/)
 }
})
