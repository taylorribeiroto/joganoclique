import {isAudienceKind,type AudienceKind} from './follower-audience.ts'
export const SOCIAL_POST_KINDS=['torcida','foco','selecao','comunidade','resposta','parceria'] as const
export type SocialPostKind=typeof SOCIAL_POST_KINDS[number]
export type SocialTone='apoio'|'mista'|'critica'
export type SocialReactions={reach:number;likes:number;comments:number;shares:number;tone:SocialTone}
export type SocialEffects={followers:number;engagement:number;image:number;heat:number;fans:number;partnership:number}
export type AthleteSocialPost={
 id:string;kind:SocialPostKind;audience?:AudienceKind;season:number;club:string;text:string;reactions:SocialReactions;effects:SocialEffects
}
export type SocialNetworkState={version:1;posts:AthleteSocialPost[]}
export const SOCIAL_HISTORY_LIMIT=24
export const isSocialPostKind=(kind:unknown):kind is SocialPostKind=>SOCIAL_POST_KINDS.some(x=>x===kind)
const int=(n:unknown,min:number,max:number)=>Number.isSafeInteger(n)&&Number(n)>=min&&Number(n)<=max
export function validSocialNetwork(s:unknown):s is SocialNetworkState {
 if(!s||typeof s!=='object')return false
 const v=s as SocialNetworkState
 if(v.version!==1||!Array.isArray(v.posts)||v.posts.length>SOCIAL_HISTORY_LIMIT)return false
 return v.posts.every((p,i)=>{
  if(!p||!isSocialPostKind(p.kind)||p.audience!==undefined&&!isAudienceKind(p.audience)||!int(p.season,1,32)||typeof p.id!=='string'||
    !/^[0-9]+-rede-[a-z]+-(?:\d|[12]\d|3[012])$/.test(p.id)||!p.id.endsWith('-rede-'+p.kind+'-'+p.season)||
    typeof p.club!=='string'||!p.club.length||p.club.length>96||typeof p.text!=='string'||!p.text.length||p.text.length>280||
    i>0&&v.posts[i-1]!.season>p.season||v.posts.slice(0,i).some(x=>x.id===p.id||x.season===p.season&&x.kind===p.kind)||
    v.posts.filter(x=>x?.season===p.season).length>3)return false
  const r=p.reactions,e=p.effects
  return !!r&&int(r.reach,1,40_000_000)&&[r.likes,r.comments,r.shares].every(n=>int(n,0,r.reach))&&
   ['apoio','mista','critica'].includes(r.tone)&&!!e&&int(e.followers,-3750,3750)&&
   [e.engagement,e.image,e.heat,e.fans,e.partnership].every(n=>int(n,-15,15))
 })
}
