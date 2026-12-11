/** Origem registrada dos seguidores, não uma inferência sobre quem a pessoa apoia hoje. */
export const audienceKinds=['clube','selecao','entretenimento'] as const
export type AudienceKind=typeof audienceKinds[number]
export type FollowerAudience=Record<AudienceKind|'historico',number>&{lastCallSeason?:number}
type PublicAudience={followers:number;audience?:FollowerAudience}
const buckets=[...audienceKinds,'historico'] as const
export const isAudienceKind=(x:unknown):x is AudienceKind=>audienceKinds.some(k=>k===x)

export function validFollowerAudience(a:unknown,followers:number):a is FollowerAudience{
 if(!a||typeof a!=='object'||Array.isArray(a))return false
 const x=a as FollowerAudience
 return Object.keys(x).every(k=>k==='lastCallSeason'||buckets.some(b=>b===k))&&
  buckets.every(k=>Number.isSafeInteger(x[k])&&x[k]>=0)&&buckets.reduce((n,k)=>n+x[k],0)===followers&&
  (x.lastCallSeason===undefined||Number.isInteger(x.lastCallSeason)&&x.lastCallSeason>=1&&x.lastCallSeason<=32)
}

export function audienceOf(p:PublicAudience):FollowerAudience{
 return p.audience??{clube:0,selecao:0,entretenimento:0,historico:p.followers}
}
/** Use o total já limitado pelo sistema de origem; nunca ganha seguidores pelo ato de classificá-los. */
export function recordAudience(p:PublicAudience,total:number,origin:AudienceKind):PublicAudience{
 const actual=total-p.followers
 if(!Number.isSafeInteger(total)||total<0||!actual)return {followers:p.followers,...(p.audience?{audience:p.audience}:{})}
 const audience={...audienceOf(p)}
 if(actual>0)audience[origin]+=actual
 else{
  let lost=-actual
  // Primeiro o público diretamente envolvido; depois o legado sem fonte;
  // uma reação maior que esses dois grupos afeta os demais também.
  for(const k of new Set([origin,'historico' as const,...audienceKinds])){
   const amount=Math.min(lost,audience[k])
   audience[k]-=amount
   lost-=amount
   if(!lost)break
  }
 }
 return {followers:total,audience}
}
/** O grupo-alvo tem mais peso; outros públicos ainda podem ver a publicação. */
export function addressableAudience(p:PublicAudience,origin:AudienceKind){
 const a=audienceOf(p)
 return Math.round(a[origin]+a.historico*.75+(p.followers-a[origin]-a.historico)*.24)
}
