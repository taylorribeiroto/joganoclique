import { useId } from 'react'
import { sponsorIdentity } from './sponsor-showcase'
import type { BootBrand } from './boot-sponsorship'

const bootIdentity: Record<BootBrand, { color: string; shade: string; symbol: string }> = {
 'Raiz FG': { color: '#c6f376', shade: '#3b6541', symbol: 'M24 6v14m0 0L11 13v8l13 8 13-8v-8l-13 7m0 9v6m-8-10-5 7m21-7 5 7' },
 'Ponta Ágil': { color: '#ffb96e', shade: '#984535', symbol: 'M8 32 25 8h12L23 25h15L24 35M10 32h8' },
 'Trava Norte': { color: '#8ce9fb', shade: '#31627c', symbol: 'M13 33V10l22 23V10m-25 0h9m10 23h9M24 5v6m0 22v5' },
 'Vértice 90': { color: '#ff9dbb', shade: '#983d61', symbol: 'M9 9h8l7 21L32 9h7L24 36zM20 18h9' },
 'Faixa Pro': { color: '#f5e77f', shade: '#6d6028', symbol: 'M9 30 21 9h17L26 30H9zm5-7h16M5 36h18m3 0h12' },
 'Giro de Campo': { color: '#c7a6ff', shade: '#604b96', symbol: 'M34 12a13 13 0 1 0 2 16v-7H24m-12-6h8m-11 13h6m21-13 6-6' },
}

const sectorSymbols: Readonly<Record<string, string>> = {
 esporte: 'M12 32V15l12-6 12 6v17l-12 5zM12 15l12 7 12-7M24 22v15',
 educacao: 'M8 11c8-3 12-2 16 3 4-5 8-6 16-3v20c-8-3-12-2-16 3-4-5-8-6-16-3zM24 14v20',
 saude: 'M24 9v25M12 21h24M17 13l15 16m0-16L17 29',
 alimentacao: 'M12 17h23l-3 17H16zm5 4c-3 4 6 6 7 10m0-14C24 10 31 7 38 9',
 midia: 'M15 11v21l20-11zM8 8v26m32-26v26',
 moda: 'M9 27l15-17 15 17-8 8-7-8-7 8zm9-8 6 7 6-7',
 servicos: 'M6 31h36M12 30V17l12-8 12 8v13m-17 0v-8h10v8',
 tecnologia: 'M9 13h30v18H9zm6 9h5l3-4 4 8 3-4h4M19 36h10',
 financas: 'M11 25 24 9l13 16-13 10zm0 0h26M24 9v26',
 lazer: 'M24 8v26M11 21h26M15 12l18 18m0-18L15 30',
}
const palettes = ['#addcf8', '#f4d088', '#c0ec86', '#ffaeae', '#cbb7fc', '#87e3d2'] as const
function initials(name: string) {
 const words = name.split(/\s+/u).filter(word => !/^(d[aeo]s?|em|na|no|e)$/iu.test(word))
 return words.length === 1 ? words[0].slice(0, 2).toUpperCase() : words.slice(0, 3).map(word => word[0]).join('').toUpperCase()
}

// Identities and illustrations are original vector art for the game's fictional brands.
export function SponsorBrandMark({ name, sector, boot }: { name: string; sector?: string; boot?: BootBrand }) {
 const identity = boot ? bootIdentity[boot] : sponsorIdentity(name)
 const color = identity?.color ?? palettes[Array.from(name).reduce((n, c) => n + c.charCodeAt(0), 0) % palettes.length]
 const symbol = identity?.symbol ?? sectorSymbols[sector ?? ''] ?? sectorSymbols.esporte
 return <svg className="vc-sponsor-mark" viewBox="0 0 48 56" focusable="false" aria-hidden="true">
  <path d="M6 1h36l5 5v44l-5 5H6l-5-5V6z" fill={identity?.shade ?? "#0b1019"} stroke={color} strokeOpacity=".38"/>
  <path d={symbol} stroke={color} fill="none" strokeWidth={boot ? 2.7 : 2.5} strokeLinecap="round" strokeLinejoin="round"/>
  <text x="24" y="49" textAnchor="middle" fill={color} fontSize="8.5" letterSpacing="1.4" fontWeight="900">{initials(name)}</text>
 </svg>
}

export function SponsorBootArt({ brand }: { brand: BootBrand }) {
 const gradient = useId()
 const { color, shade, symbol } = bootIdentity[brand]
 return <svg className="vc-sponsor-boot-art" viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">
  <defs><linearGradient id={gradient} x2="1" y2="1" gradientUnits="objectBoundingBox">
   <stop stopColor={shade}/><stop offset=".62" stopColor="#101924"/><stop offset="1" stopColor="#060810"/>
  </linearGradient></defs>
  <path d="M0 0h120v80H0z" fill={'url(#' + gradient + ')'}/>
  <path d="m0 58 120-24v4L0 64zm0 11 120-23v15L0 78z" fill={color} opacity=".12"/>
  <ellipse cx="62" cy="65" rx="47" ry="7" fill="#050709" opacity=".72"/>
  <g transform="rotate(-10 60 46)">
   <path d="M17 55c4-9 12-11 24-12l20-10 11-17 11 5 8 11 15-2 4 27-7 5H21z" fill={shade} stroke={color} strokeWidth="1.4" strokeLinejoin="round"/>
   <path d="m42 44 19-11 11-17 11 5 8 11 15-2v14L74 53l-34-4z" fill={color} opacity=".27"/>
   <path d="M16 55c19 5 51 5 94-2v9l-14 5H31l-12-3z" fill={color}/>
   <path d="m37 47 26-11m-17 12 23-10m-14 11 18-8" stroke="#f7fbff" strokeWidth="1.6" strokeLinecap="round" opacity=".82"/>
   <path d="M25 66v4m16-4v5m41-5v5m19-6v4" stroke={color} strokeWidth="4" strokeLinecap="round"/>
   <path d={symbol} transform="translate(73 35) scale(.42)" fill="none" stroke={color} strokeLinejoin="round" strokeLinecap="round" strokeWidth="3"/>
  </g>
 </svg>
}
