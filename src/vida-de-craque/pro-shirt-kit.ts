import { clubByName } from './clubs.ts'

// Original illustrative kits. Catalog accent colors use the already bundled crest atlas; familiar kits use explicit palettes.
const accentGroups:Record<string,string>= {
 '#1faca9':'brasil-b3 qat-al-wakrah jpn-avispa-fukuoka',
 '#204f9d':'inter ksa-al-hilal qat-al-sailiya uae-al-dhafra jpn-cerezo-osaka jpn-fc-tokyo',
 '#23834e':'palmeiras juventude cuiaba chapecoense sporting esp-betis ksa-al-ahli ksa-al-ettifaq qat-al-ahli uae-khorfakkan mls-austin',
 '#2588bf':'cruzeiro bahia gremio fortaleza boca porto marseille napoli man-city psg arg-racing fra-lyon eng-chelsea ksa-neom ksa-al-fateh ksa-abha qat-lusail uae-sharjah uae-al-nasr uae-bani-yas uae-hatta jpn-kawasaki jpn-machida jpn-yokohama-fm jpn-gamba-osaka jpn-mito kor-ulsan mls-seattle mls-san-diego mls-nycfc mls-charlotte mls-real-salt-lake mls-dallas mls-san-jose mls-montreal eng-ipswich eng-brighton eng-crystal-palace esp-getafe fra-lehavre fra-paris-fc por-gilvicente ned-heerenveen arg-argentinos',
 '#33343f':'santos vasco atletico-mg operario-pr athletic-mg brasil-b5 brasil-b botafogo remo maringa inter-limeira ajax por-vitoria ita-juve ksa-al-shabab ksa-al-diriyah ksa-al-faisaly qat-al-sadd uae-united jpn-vissel-kobe kor-jeonbuk kor-gimcheon mls-inter-miami mls-los-angeles mls-philadelphia mls-minnesota mls-kansas-city mls-vancouver ger-freiburg',
 '#51459d':'jpn-hiroshima kor-anyang mls-orlando',
 '#c83b75':'fluminense bragantino ger-leipzig uae-al-wahda jpn-fagiano-okayama mls-st-louis mls-new-england',
 '#cd1c32':'flamengo brasil-b4 sao-paulo corinthians vitoria vila-nova atletico-go crb brasil-b2 nautico botafogo-sp internacional ferroviaria santa-cruz river psv milan atletico arsenal liverpool bayern arg-independiente arg-san-lorenzo ned-feyenoord ned-utrecht ned-az fra-lille fra-monaco ger-leverkusen ger-frankfurt ksa-al-qadsiah ksa-al-riyadh ksa-al-kholood qat-al-duhail qat-al-rayyan qat-al-arabi qat-al-shamal qat-al-shahania uae-shabab-al-ahli uae-al-jazira jpn-kashima jpn-urawa jpn-nagoya jpn-kyoto kor-seoul kor-pohang kor-jeju kor-bucheon kor-gwangju mls-atlanta mls-ny-red-bulls mls-chicago mls-colorado mls-dc-united mls-toronto eng-brentford eng-fulham eng-bournemouth esp-osasuna ita-bologna ger-augsburg ger-mainz ger-union-berlin fra-toulouse',
 '#db681d':'benfica roma por-braga esp-sevilla eng-united ksa-al-fayha ksa-al-hazem uae-al-ain uae-ajman jpn-shimizu jpn-tokyo-verdy jpn-v-varen kor-gangwon mls-cincinnati mls-houston eng-coventry eng-hull esp-rayo ita-lecce por-rioave arg-platense',
 '#e6bd2b':'mirassol novorizontino criciuma sao-bernardo barcelona real-madrid ger-dortmund ksa-al-nassr ksa-al-ittihad ksa-al-taawoun ksa-al-khaleej qat-al-gharafa qat-qatar-sc uae-al-wasl uae-kalba jpn-kashiwa jpn-jef-chiba kor-daejeon kor-incheon mls-la-galaxy mls-columbus mls-nashville mls-portland ita-udinese por-famalicao ned-go-ahead ned-sparta arg-defensa',
}
const catalog=new Map(Object.entries(accentGroups).flatMap(([color,ids])=>ids.split(' ').map(id=>[id,color] as const)))
export type ShirtKit={primary:string;secondary?:string;pattern?:'vertical'|'hoops'|'band'|'sash'}
const home:Record<string,ShirtKit>=Object.fromEntries(([
 ['#cd1c32','vila-nova internacional benfica liverpool eng-united'], ['#185e38','palmeiras juventude brasil-b5 chapecoense maringa'],
 ['#1847a0','cruzeiro napoli eng-chelsea'], ['#f0f0ea','santos corinthians bragantino real-madrid crb'],
 ['#171b28','remo mls-los-angeles'],['#6b192d','ferroviaria roma'],['#ecc72a','mirassol criciuma novorizontino cuiaba sao-bernardo ger-dortmund'],
 ['#75bfe8','man-city'], ['#e89bbc','mls-inter-miami'],
] as const).flatMap(([primary,ids])=>ids.split(' ').map(id=>[id,{primary}] as const)))
function set(primary:string,secondary:string,pattern:ShirtKit['pattern'],ids:string){
 for(const id of ids.split(' '))home[id]={primary,secondary,pattern}
}
set('#cb1b2e','#161820','hoops','flamengo vitoria brasil-b2')
set('#151820','#e9eae6','vertical','atletico-mg botafogo brasil-b operario-pr athletic-mg inter-limeira ita-juve')
set('#132027','#df2735','vertical','milan atletico-go brasil-b4')
set('#34a3df','#172136','vertical','gremio')
set('#1a4f9f','#131822','vertical','inter')
set('#f0eeea','#c91b2c','vertical','nautico atletico botafogo-sp')
set('#e9ebe7','#17623a','hoops','sporting brasil-b3')
set('#761c36','#145d45','vertical','fluminense')
set('#194185','#b31943','vertical','barcelona')
set('#faf8f1','#171923','sash','vasco')
set('#f0eee8','#b91f33','band','sao-paulo')
set('#f4f2ee','#6bb5e1','vertical','marseille')
set('#d6e9fa','#205aac','vertical','porto')
set('#ede8ea','#ce2434','vertical','fortaleza')
set('#f1f0ea','#cc2434','band','bahia')
set('#cc2434','#1a1c26','band','santa-cruz')
export function professionalShirtKit(club:string):ShirtKit {
 const id=clubByName(club)?.id
 return (id&&home[id])||{primary:(id&&catalog.get(id))||'#33343f'}
}
