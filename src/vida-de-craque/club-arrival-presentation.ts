import type { ClubArrivalKind } from './club-arrival.ts'
import { clubByName } from './clubs.ts'
import { professionalShirtKit } from './pro-shirt-kit.ts'

// The announcement uses the new club's identity; it need not use the
// illustrative kit's primary color when the shirt starts with white stripes.
const palette:Readonly<Record<string,string>>={
 'fra-lille':'#cd1c32',
 'ita-udinese':'#212229',
 'ita-lecce':'#b82331',
 'uae-al-ain':'#583d9a',
 'jpn-cerezo-osaka':'#b33367',
 'sao-paulo':'#b91f33',
 'milan':'#b62331',
 'fortaleza':'#b92638',
}
export const clubArrivalPresentation={
 transfer:{status:'Transferência confirmada',headline:'Novo reforço',message:'apresenta seu novo reforço.',contract:'Contrato confirmado'},
 loan:{status:'Empréstimo confirmado',headline:'Reforço por empréstimo',message:'confirma a chegada por empréstimo.',contract:'Termos do empréstimo'},
 return:{status:'Retorno de empréstimo',headline:'De volta ao clube',message:'recebe o atleta de volta após o empréstimo.',contract:'Vínculo no retorno'},
} satisfies Record<ClubArrivalKind,{status:string;headline:string;message:string;contract:string}>

export function clubArrivalArt(clubName:string){
 const club=clubByName(clubName)
 const kit=professionalShirtKit(clubName)
 return {kit,clubColor:palette[club?.id??'']??kit.primary,detailColor:kit.secondary??kit.primary}
}
