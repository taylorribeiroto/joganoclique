import {SponsorBrandMark} from './SponsorBrandMark'
import {officialSponsorLogo} from './official-sponsor-logos'
import type {SponsorStoryAction} from './sponsor-press'

export type SponsorPressIdentity={name:string;action?:SponsorStoryAction;sector?:string}

/** A brand mentioned by the article, not ad inventory or a claim of endorsement. */
export default function WorldPressSponsor({identity,format}:{identity:SponsorPressIdentity;format:'site'|'tv'}){
 const {name,sector,action}=identity
 const logo=officialSponsorLogo(name)
 return <span className="vc-press-sponsor-identity" data-sponsor-format={format} data-sponsor-action={action}>
  {logo?<img src={import.meta.env.BASE_URL+logo.path} width={logo.width} height={logo.height} alt="" decoding="async" loading="lazy"/>:
   <SponsorBrandMark name={name} sector={sector}/>}
  <bdi>{name}</bdi>
 </span>
}
