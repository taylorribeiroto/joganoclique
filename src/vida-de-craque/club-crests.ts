import {
 BRAZIL_CREST_COLUMNS, BRAZIL_CREST_IDS, BRAZIL_CREST_ROWS, CREST_COLUMNS, CREST_IDS, CREST_ROWS,
} from './crest-atlas.ts'
import { INTERNATIONAL_CREST_ATLASES } from './international-crest-atlases.ts'

export type CrestTile={asset:string;index:number;columns:number;rows:number}
const atlases=[
 {asset:'escudos.webp',ids:CREST_IDS,columns:CREST_COLUMNS,rows:CREST_ROWS},
 {asset:'escudos-brasil-2027.webp',ids:BRAZIL_CREST_IDS,columns:BRAZIL_CREST_COLUMNS,rows:BRAZIL_CREST_ROWS},
 ...INTERNATIONAL_CREST_ATLASES,
]
const tiles=new Map<string,CrestTile>(atlases.flatMap(({asset,ids,columns,rows})=>
 ids.map((id,index)=>[id,{asset,index,columns,rows}] as const)))
export function crestTile(id?:string):CrestTile|undefined{
 return id?tiles.get(id):undefined
}

export const crestViewBox=({index,columns}:CrestTile)=>`${index%columns*100} ${Math.floor(index/columns)*100} 100 100`
export const crestIdList=()=>[...tiles.keys()]
