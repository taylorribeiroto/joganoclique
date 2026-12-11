import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import {
  Baby, Bike, Box, Brain, Brush, Bus, Calculator, CalendarDays, Car, Check, ChevronRight, Clock, Compass, Construction, EllipsisVertical,
  Crosshair, Crown, Download, Flag, Flame, Footprints, Gamepad2, Ghost, Globe, GraduationCap, Hammer, Heart, History,
  Home as HomeIcon, Joystick, Laptop, Layers, LayoutGrid, Lightbulb, Link2, Map, Maximize, Menu, MessageCircle, Monitor,
  Minimize, MonitorCog, MousePointerClick, PanelLeftClose, PanelLeftOpen, Play, Puzzle, Rocket, RotateCcw, Search, Share, Share2, Shapes, Shield, Shirt, Shuffle, Siren, Skull, Smartphone, Spade, SquarePlus, Trash2, Upload, UserRound,
  Sparkles, SquareParking, BookOpen, Star, Swords, Target, Tent, Tractor, Trophy, Truck, Users, Volleyball, X, Zap, Award, CalendarCheck, ChefHat, CircleDot, Feather, Keyboard, Layers3, Paintbrush, type LucideIcon,
} from 'lucide-react'
import { byEditorRank, categories, categoryAnchor, categoryLabel, categoryMeta, curatedFirst, FAMOUS_SLUGS, gamesIn, guideGames, guides, guidesForCategories, guidesForCategory, isAllowedEmbed, loadCatalogDetails, loadCatalogIndex, PRIORITY_CATEGORIES, relatedCategories, relatedGuides, SEARCH_ALIASES, SITE_URL, type Game, type GameDetail, type GameLight } from './catalog'
import VidaDeCraque from './vida-de-craque'
const FullCareer = lazy(() => import('./vida-de-craque/CareerEntry'))
import { achievements, bestStreak, currentStreak, dayKey, formatDuration, formatWhen, loadProfile, normalizeProfile, recordPlayDay, saveProfile, totalPlays, totalSeconds, weeklyChallenge, type PlayerProfile } from './player'

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
const ls = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem('jnc:' + k); return v ? JSON.parse(v) : d } catch { return d } },
  set(k: string, v: unknown) { try { localStorage.setItem('jnc:' + k, JSON.stringify(v)) } catch {} },
}
// Normaliza barra(s) final(is): /perfil/ e /perfil são a mesma rota SPA.
// A raiz mantém '/'. Canonicals/prerender continuam com barra final.
const normalizePath = (p: string) => p.replace(/\/+$/, '') || '/'
function route() { return normalizePath(location.pathname.replace(BASE, '') || '/') }
function go(path: string) { history.pushState({}, '', BASE + normalizePath(path)); dispatchEvent(new PopStateEvent('popstate')); scrollTo({ top: 0 }) }
function goAnchor(id: string) {
  if (route() !== '/') { history.pushState({}, '', BASE + '/'); dispatchEvent(new PopStateEvent('popstate')) }
  setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
}

// GA4: só com ID real configurado (VITE_GA_ID/VITE_GA4_ID) E consentimento aceito.
// Sem ID ou sem consentimento, nenhum script carrega e nenhum evento dispara.
const GA_ID = (import.meta.env.VITE_GA_ID || import.meta.env.VITE_GA4_ID) as string | undefined
type GtagWindow = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void }
function gaReady() { return !!GA_ID && ls.get<string>('consent', '') === 'accepted' }
function track(event: string, params: Record<string, unknown> = {}) {
  if (!gaReady()) return
  const w = window as GtagWindow
  w.dataLayer = w.dataLayer || []
  if (!w.gtag) w.gtag = (...a: unknown[]) => { w.dataLayer!.push(a) }
  w.gtag('event', event, params)
}
const norm = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/-/g,' ').replace(/\s+/g,' ').trim()
const cleanQuery = (t: string) => norm(t).replace(/\b(jogos?|de|para|online|gratis|gratuito|sem baixar)\b/g,' ').replace(/\s+/g,' ').trim() || norm(t)
const aliasFor = (t: string) => SEARCH_ALIASES[cleanQuery(t)] || SEARCH_ALIASES[norm(t)] || []
// "Novo" honesto: últimos 20 jogos adicionados ao catálogo (maior feedOrder).
let MAX_FEED_ORDER = 0
const isNewGame = (g: { feedOrder: number }) => MAX_FEED_ORDER > 0 && g.feedOrder > MAX_FEED_ORDER - 20 && g.feedOrder <= MAX_FEED_ORDER
const Link = ({ to, className, children, onClick, ariaLabel }: {
  to: string; className?: string; children: React.ReactNode; onClick?: () => void; ariaLabel?: string
}) => (
  <a href={BASE + to} className={className} aria-label={ariaLabel}
    onClick={e => { e.preventDefault(); onClick?.(); go(to) }}>{children}</a>
)

function useLocal<T>(key: string, init: T) {
  const [v, setV] = useState<T>(() => ls.get(key, init))
  const set = (n: T | ((p: T) => T)) => setV(prev => {
    const next = typeof n === 'function' ? (n as (p: T) => T)(prev) : n; ls.set(key, next); return next
  })
  return [v, set] as const
}
function setMeta(title: string, desc: string, path: string, noindex = false) {
  document.title = title
  const set = (sel: string, attr: string, val: string) => {
    let el = document.head.querySelector(sel)
    if (!el) { el = document.createElement(sel.startsWith('link') ? 'link' : 'meta'); document.head.appendChild(el) }
    el.setAttribute(attr, val)
  }
  set('meta[name="description"]', 'content', desc)
  set('meta[name="robots"]', 'content', noindex ? 'noindex,nofollow' : 'index,follow')
  set('meta[property="og:title"]', 'content', title)
  set('meta[property="og:description"]', 'content', desc)
  // Canonical sempre com barra final, igual ao prerender/sitemap
  // (antes /categoria/x e /jogo/x divergiam de /categoria/x/).
  const canonicalPath = path === '/' || path.endsWith('/') ? path : path + '/'
  set('meta[property="og:url"]', 'content', SITE_URL + canonicalPath)
  let c = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
  if (!c) { c = document.createElement('link'); c.rel = 'canonical'; document.head.appendChild(c) }
  c.href = SITE_URL + canonicalPath
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  carros: Car, motos: Bike, corrida: Flag, futebol: Trophy, esportes: Volleyball,
  acao: Swords, aventura: Compass, tiro: Crosshair, estrategia: Target, cartas: Spade,
  memoria: Brain, 'quebra-cabeca': Puzzle, raciocinio: Lightbulb, construcao: Hammer,
  simuladores: MonitorCog, 'jogos-3d': Box, infantis: Baby, maquiagem: Brush, moda: Shirt, 'dois-jogadores': Users,
  multiplayer: Globe, classicos: Joystick, terror: Ghost, sobrevivencia: Tent, 'mundo-aberto': Map,
  caminhoes: Truck, estacionamento: SquareParking, policia: Siren, onibus: Bus, fazenda: Tractor,
  plataforma: Layers, dinossauros: Footprints, zumbis: Skull, bicicleta: Bike, matematica: Calculator,
  educativos: GraduationCap, guerra: Shield, perseguicao: Siren, penaltis: Target,
  'jogos-para-celular': Smartphone, 'jogos-para-pc-fraco': Laptop,
  'melhores-jogos': Crown, 'jogos-de-sinuca': CircleDot, 'jogos-de-mahjong': Layers3,
  'jogos-de-paciencia': Spade, 'jogos-de-obby': Layers, 'jogos-de-tiro-3d': Crosshair,
  'jogos-de-futebol-2-jogadores': Users, 'jogos-para-dois-jogadores-no-mesmo-teclado': Keyboard,
  'jogos-de-vestir': Shirt, 'jogos-de-princesa': Crown, 'jogos-de-colorir': Paintbrush,
  'jogos-de-cozinhar': ChefHat, 'jogos-leves': Feather,
}
// Categorias ilustradas em destaque logo abaixo do banner (só as com jogos).
const POPULAR_CATEGORIES = ['carros', 'motos', 'futebol', 'corrida', 'acao', 'aventura', 'tiro', 'terror',
  'sobrevivencia', 'mundo-aberto', 'simuladores', 'estrategia', 'jogos-3d', 'infantis', 'dois-jogadores',
  'caminhoes', 'estacionamento', 'policia', 'raciocinio', 'quebra-cabeca', 'construcao', 'maquiagem', 'moda', 'zumbis']
const shortLabel = (label: string) => label.replace(/^Jogos (de |para )?/, '').replace(/^Jogos$/, 'Jogos')

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 min-w-0">
      <span className="relative grid place-items-center w-10 h-10 shrink-0 rounded-[13px] bg-[#141B2D] border border-violet-400/40 shadow-[0_8px_24px_-8px_rgba(124,58,237,.8)]">
        <Play className="w-5 h-5 text-[#22E6A0] fill-[#22E6A0] -ml-0.5" strokeWidth={2.5} />
        <MousePointerClick className="absolute -bottom-1 -right-1 w-4 h-4 text-white bg-[#7C3AED] rounded-full p-[2.5px]" strokeWidth={2.5} />
      </span>
      {!compact && (
        <span className="leading-none min-w-0">
          <span className="block font-extrabold tracking-tight text-[17px] sm:text-lg whitespace-nowrap">
            JOGA <span className="text-[#22E6A0]">NO</span> CLIQUE
          </span>
          <span className="hidden md:block text-[11px] font-medium text-slate-400 mt-1">Clicou, jogou, se divertiu.</span>
        </span>
      )}
    </span>
  )
}


// ---- Instalar como app (PWA): jogar sem a barra do navegador ----
// No iPhone/iPad o Safari não permite tela cheia de verdade dentro do
// navegador; instalado na Tela de Início, o site abre como app, sem barra.
type InstallPlatform = 'ios' | 'android' | 'desktop'
function detectInstallPlatform(): InstallPlatform {
  if (typeof navigator === 'undefined') return 'desktop'
  const ua = navigator.userAgent
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios'
  if (/Android/.test(ua)) return 'android'
  return 'desktop'
}
function isStandaloneApp() {
  if (typeof window === 'undefined') return false
  return matchMedia('(display-mode: standalone)').matches
    || matchMedia('(display-mode: fullscreen)').matches
    || (navigator as { standalone?: boolean }).standalone === true
}
const INSTALL_BANNER_SNOOZE_MS = 14 * 24 * 60 * 60 * 1000

function InstallSteps({ platform, canPrompt }: { platform: InstallPlatform; canPrompt: boolean }) {
  const steps: { icon: LucideIcon; title: string; desc: string }[] =
    platform === 'ios' ? [
      { icon: Share, title: 'Toque em Compartilhar', desc: 'É o botão com um quadrado e uma seta para cima, na barra do Safari.' },
      { icon: SquarePlus, title: 'Adicionar à Tela de Início', desc: 'Role a lista de opções e toque nessa opção. Depois confirme em “Adicionar”.' },
      { icon: Smartphone, title: 'Abra pelo ícone novo', desc: 'O Joga no Clique abre como um app, sem a barra do navegador — só o jogo, em tela cheia de verdade.' },
    ] : platform === 'android' ? [
      canPrompt
        ? { icon: Download, title: 'Toque em “Instalar agora”', desc: 'O próprio Chrome confirma a instalação em segundos, sem loja de apps.' }
        : { icon: EllipsisVertical, title: 'Abra o menu do Chrome', desc: 'Toque nos três pontinhos no canto superior direito do navegador.' },
      { icon: SquarePlus, title: 'Instalar app', desc: canPrompt ? 'Confirme a instalação quando o Chrome perguntar.' : 'Toque em “Instalar app” ou “Adicionar à tela inicial” e confirme.' },
      { icon: Smartphone, title: 'Abra pelo ícone novo', desc: 'O Joga no Clique abre como um app, sem a barra do navegador — só o jogo, em tela cheia de verdade.' },
    ] : [
      { icon: Monitor, title: 'Ícone de instalar na barra de endereço', desc: 'No Chrome ou Edge, clique no ícone de instalar (um monitor com seta) no fim da barra de endereço.' },
      { icon: SquarePlus, title: 'Confirme “Instalar”', desc: canPrompt ? 'Ou use o botão “Instalar agora” aqui embaixo.' : 'Se o ícone não aparecer, abra o menu do navegador e procure “Instalar Joga no Clique”.' },
      { icon: Maximize, title: 'Abra como app', desc: 'O portal abre em janela própria, sem barra de endereço — mais espaço para jogar.' },
    ]
  return (
    <ol className="space-y-3">
      {steps.map((step, i) => (
        <li key={step.title} className="flex gap-3.5">
          <span className="relative grid place-items-center w-11 h-11 shrink-0 rounded-2xl bg-violet-500/15 border border-violet-400/30">
            <step.icon className="w-5.5 h-5.5 text-[#22E6A0]" />
            <span className="absolute -top-1.5 -left-1.5 grid place-items-center w-5 h-5 rounded-full bg-[#22E6A0] text-black text-[11px] font-extrabold">{i + 1}</span>
          </span>
          <span className="min-w-0 pt-0.5">
            <span className="block font-extrabold leading-snug">{step.title}</span>
            <span className="block text-sm text-slate-400 leading-snug mt-0.5">{step.desc}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}

function InstallModal({ platform, canPrompt, onInstall, onClose }: {
  platform: InstallPlatform; canPrompt: boolean; onInstall: () => void; onClose: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[70] grid place-items-end sm:place-items-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="install-title">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm fade-in" onClick={onClose} />
      <div className="rise relative w-full sm:max-w-md max-h-[92dvh] overflow-y-auto rounded-t-[26px] sm:rounded-[26px] bg-[#11182B] border border-white/12 shadow-2xl shadow-black/70 p-5 sm:p-6"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)' }}>
        <button onClick={onClose} aria-label="Fechar" autoFocus
          className="absolute top-4 right-4 grid place-items-center w-9 h-9 rounded-full bg-white/[.06] border border-white/10 text-slate-300 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
        <span className="grid place-items-center w-12 h-12 rounded-2xl bg-[#22E6A0]/15 border border-[#22E6A0]/30 mb-3.5">
          <Smartphone className="w-6 h-6 text-[#22E6A0]" />
        </span>
        <h2 id="install-title" className="text-[22px] font-extrabold tracking-tight leading-tight pr-10">
          Jogue em tela cheia de verdade
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed mt-1.5 mb-5">
          Instale o <strong className="text-slate-200">Joga no Clique</strong> e abra pelo ícone:
          sem a barra do navegador, só o jogo. É grátis e não precisa da loja de apps.
        </p>
        <InstallSteps platform={platform} canPrompt={canPrompt} />
        {canPrompt && (
          <button onClick={onInstall}
            className="mt-6 w-full flex items-center justify-center gap-2 rounded-full bg-[#22E6A0] text-black font-extrabold px-5 py-3.5 hover:brightness-110 transition">
            <Download className="w-5 h-5" /> Instalar agora
          </button>
        )}
        <button onClick={onClose}
          className="mt-3 w-full rounded-full bg-white/[.06] border border-white/10 font-bold px-5 py-3 hover:bg-white/10 transition-colors">
          Agora não
        </button>
      </div>
    </div>
  )
}

function InstallBanner({ platform, canPrompt, onInstall, onOpenGuide, onDismiss }: {
  platform: InstallPlatform; canPrompt: boolean
  onInstall: () => void; onOpenGuide: () => void; onDismiss: () => void
}) {
  const hint = platform === 'ios'
    ? 'No iPhone: Compartilhar → Adicionar à Tela de Início → abrir pelo ícone.'
    : platform === 'android'
      ? (canPrompt ? 'Toque em instalar e abra pelo ícone, sem a barra do navegador.'
        : 'No Chrome: menu ⋮ → Instalar app → abrir pelo ícone.')
      : 'Instale pelo ícone na barra de endereço e abra como app, sem barra.'
  return (
    <section aria-label="Instalar o Joga no Clique como aplicativo"
      className="rise relative mb-4 rounded-[20px] bg-[#141B2D] border border-violet-400/25 px-4 py-3.5 shadow-[0_16px_40px_-24px_rgba(124,58,237,.9)]">
      <button onClick={onDismiss} aria-label="Fechar aviso de instalação"
        className="absolute top-2.5 right-2.5 grid place-items-center w-8 h-8 rounded-full text-slate-400 hover:text-white hover:bg-white/[.06] transition-colors">
        <X className="w-4.5 h-4.5" />
      </button>
      <div className="flex items-center gap-3.5 pr-7">
        <span className="hidden sm:grid place-items-center w-11 h-11 shrink-0 rounded-2xl bg-[#22E6A0]/15 border border-[#22E6A0]/30">
          <Smartphone className="w-5.5 h-5.5 text-[#22E6A0]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-extrabold leading-snug">Jogue em tela cheia de verdade — instale o Joga no Clique</p>
          <p className="text-[13px] text-slate-400 leading-snug mt-0.5">{hint}</p>
        </div>
        <div className="flex shrink-0 flex-col sm:flex-row gap-1.5">
          {canPrompt ? (
            <button onClick={onInstall}
              className="flex items-center justify-center gap-1.5 rounded-full bg-[#22E6A0] text-black text-sm font-extrabold px-4 py-2 hover:brightness-110 transition">
              <Download className="w-4 h-4" /> Instalar
            </button>
          ) : (
            <button onClick={onOpenGuide}
              className="flex items-center justify-center gap-1.5 rounded-full bg-[#22E6A0] text-black text-sm font-extrabold px-4 py-2 hover:brightness-110 transition">
              <Smartphone className="w-4 h-4" /> Como instalar
            </button>
          )}
          {canPrompt && (
            <button onClick={onOpenGuide}
              className="rounded-full bg-white/[.06] border border-white/10 text-sm font-bold px-4 py-2 hover:bg-white/10 transition-colors">
              Como funciona
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

// Jogo do Dia: determinístico pela data, sorteado da Seleção da casa
// (Top 200) quando disponível — qualidade primeiro.
export function jogoDoDiaSlug(list: GameLight[]): string | null {
  const pool = curatedFirst(list.filter(g => g.editorRank))
  const src = pool.length ? pool : list
  if (!src.length) return null
  const key = dayKey()
  const hash = [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  return src[hash % src.length].slug
}

export default function App() {
  const [path, setPath] = useState(route())
  const careerRoute = path === '/vida-de-craque'
  const careerFrame = useRef<HTMLDivElement>(null)
  const wasCareerRoute = useRef(careerRoute)
  const [query, setQuery] = useState('')
  const [menu, setMenu] = useState(false)
  const [searchFocus, setSearchFocus] = useState(0)
  const [searchOpen, setSearchOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const searchRefMobile = useRef<HTMLInputElement>(null)
  const [profile, setProfileState] = useState<PlayerProfile>(() => loadProfile())
  const updateProfile = (fn: (p: PlayerProfile) => PlayerProfile) =>
    setProfileState(prev => { const next = fn(prev); saveProfile(next); return next })
  const favs = profile.favorites
  const recent = profile.recent
  const plays = useMemo(() => Object.fromEntries(
    Object.entries(profile.stats).map(([slug, v]) => [slug, v.plays])), [profile.stats])
  const [disabled, setDisabled] = useLocal<string[]>('admin-disabled', [])
  const [featuredExtra, setFeaturedExtra] = useLocal<string[]>('admin-featured', [])
  const [custom, setCustom] = useLocal<Game[]>('admin-custom-games', [])
  const [consent, setConsent] = useLocal<string>('consent', '')
  const [collapsed, setCollapsed] = useLocal<boolean>('sidebar-collapsed', false)
  const [catOverrides, setCatOverrides] = useLocal<Record<string, string>>('admin-categories', {})
  const [reports, setReports] = useLocal<{ slug: string; title: string; reason: string; at: string }[]>('game-reports', [])
  const [catalog, setCatalog] = useState<GameLight[]>([])
  const [catalogState, setCatalogState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [details, setDetails] = useState<Record<string, GameDetail> | null>(null)
  const [installPrompt, setInstallPrompt] = useState<any>(null)
  const [installModal, setInstallModal] = useState(false)
  const [standalone, setStandalone] = useState(isStandaloneApp)
  const [installDismissedAt, setInstallDismissedAt] = useLocal<number>('install-banner-dismissed-at', 0)
  const installPlatform = useMemo(detectInstallPlatform, [])
  useEffect(() => {
    if (careerRoute) return
    loadCatalogIndex().then(gs => { setCatalog(gs); setCatalogState('ready') }).catch(() => setCatalogState('error'))
  }, [careerRoute])
  useEffect(() => {
    // Ao navegar no teclado, o foco não fica solto no portal já removido.
    if (careerRoute && !wasCareerRoute.current) careerFrame.current?.focus({ preventScroll: true })
    wasCareerRoute.current = careerRoute
  }, [careerRoute])
  useEffect(() => {
    // mantém o fechamento original do efeito seguinte
  }, [])
  useEffect(() => {
    const f = (e: Event) => { e.preventDefault(); setInstallPrompt(e) }
    const installed = () => { setStandalone(true); setInstallPrompt(null); setInstallModal(false) }
    addEventListener('beforeinstallprompt', f)
    addEventListener('appinstalled', installed)
    return () => { removeEventListener('beforeinstallprompt', f); removeEventListener('appinstalled', installed) }
  }, [])
  const openInstallGuide = () => { track('instalar_app_abrir', { plataforma: installPlatform }); setInstallModal(true) }
  const runInstallPrompt = async () => {
    if (!installPrompt) { openInstallGuide(); return }
    track('instalar_app_prompt', { plataforma: installPlatform })
    try {
      await installPrompt.prompt()
      const choice = await installPrompt.userChoice.catch(() => null)
      if (choice?.outcome === 'accepted') { setStandalone(true); setInstallModal(false) }
    } catch { /* prompt já usado ou recusado: o guia continua disponível */ }
    setInstallPrompt(null)
  }
  const dismissInstallBanner = () => setInstallDismissedAt(Date.now())
  const showInstallBanner = !standalone
    && Date.now() - installDismissedAt > INSTALL_BANNER_SNOOZE_MS
  const ensureDetails = () => details ? Promise.resolve(details) : loadCatalogDetails().then(d => { setDetails(d); return d })
  const all = useMemo<GameLight[]>(() => [
    ...custom.map((g): GameLight => ({ id: g.id, slug: g.slug, title: g.title, thumbUrl: g.thumbUrl, categories: g.categories, featured: g.featured, feedOrder: g.feedOrder, sourceCategory: g.sourceCategory, mobile: false, light: false })),
    ...catalog,
  ].map(g => catOverrides[g.slug] ? { ...g, categories: [catOverrides[g.slug], ...g.categories.filter(c => c !== catOverrides[g.slug])] } : g),
  [custom, catalog, catOverrides])
  const visible = useMemo(() => all.filter(g => !disabled.includes(g.slug)), [all, disabled])
  MAX_FEED_ORDER = catalog.length ? Math.max(...catalog.map(g => g.feedOrder)) : 0
  const surprise = () => {
    if (!visible.length) return
    const g = visible[Math.floor(Math.random() * visible.length)]
    track('surpreenda_me', { jogo: g.slug }); go('/jogo/' + g.slug)
  }
  useEffect(() => { const f = () => { setPath(route()); setMenu(false) }; addEventListener('popstate', f); return () => removeEventListener('popstate', f) }, [])
  // Nunca herdar scroll travado de overlay/fullscreen de uma sessão anterior.
  useEffect(() => {
    document.documentElement.style.overflow = ''
    document.body.style.overflow = ''
    document.body.style.overscrollBehavior = ''
  }, [path])
  useEffect(() => { if (searchFocus) (innerWidth >= 1024 ? searchRef : searchRefMobile).current?.focus() }, [searchFocus])
  useEffect(() => {
    if (!GA_ID || consent !== 'accepted' || document.querySelector('script[data-ga4]')) return
    const w = window as GtagWindow
    w.dataLayer = w.dataLayer || []
    if (!w.gtag) w.gtag = (...a: unknown[]) => { w.dataLayer!.push(a) }
    w.gtag('js', new Date())
    // send_page_view:false — page_view é manual (SPA), uma vez por rota, sem duplicar.
    w.gtag('config', GA_ID, { send_page_view: false })
    const s = document.createElement('script'); s.async = true; s.dataset.ga4 = '1'
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`; document.head.appendChild(s)
  }, [consent])
  // page_view manual por mudança de rota (inclui a primeira após consentimento)
  useEffect(() => { track('page_view', { page_path: path, page_location: SITE_URL + path }) }, [path, consent])
  // evento de categoria ao abrir página de categoria
  useEffect(() => {
    const m = path.match(/^\/categoria\/([\w-]+)\/?$/)
    if (m) track('categoria', { categoria: m[1] })
  }, [path, consent])
  // evento de guia visto (medição de conteúdo editorial)
  useEffect(() => {
    const m = path.match(/^\/guias\/([\w-]+)\/?$/)
    if (m) track('guia_visto', { guia: m[1] })
    else if (path === '/guias') track('guia_visto', { guia: 'indice' })
  }, [path, consent])
  // evento de pesquisa (debounce, termo com 3+ caracteres)
  useEffect(() => {
    if (careerRoute || query.trim().length < 3) return
    const t = setTimeout(() => {
      track('pesquisa', { search_term: query.trim() })
      updateProfile(p => ({ ...p, searches: [{ term: query.trim(), at: new Date().toISOString() },
        ...p.searches.filter(x => x.term.toLowerCase() !== query.trim().toLowerCase())].slice(0, 20) }))
    }, 800)
    return () => clearTimeout(t)
  }, [query, careerRoute])

  const toggleFav = (slug: string) => {
    const adding = !favs.includes(slug)
    if (adding) track('favorito', { jogo: slug })
    updateProfile(p => ({ ...p, favorites: p.favorites.includes(slug)
      ? p.favorites.filter(s => s !== slug) : [slug, ...p.favorites] }))
  }
  const onPlay = (g: GameLight) => {
    track('inicio_jogo', { jogo: g.slug, titulo: g.title, categoria: g.categories[0] })
    updateProfile(p => {
      const st = p.stats[g.slug] || { plays: 0, seconds: 0, lastPlayedAt: null }
      const categoryPlays = { ...p.categoryPlays }
      g.categories.forEach(c => { categoryPlays[c] = (categoryPlays[c] || 0) + 1 })
      const withDay = recordPlayDay({ ...p, categoryPlays,
        recent: [g.slug, ...p.recent.filter(s => s !== g.slug)].slice(0, 50),
        stats: { ...p.stats, [g.slug]: { ...st, plays: st.plays + 1, lastPlayedAt: new Date().toISOString() } } },
        g.categories, jogoDoDiaSlug(visible) === g.slug)
      return withDay
    })
  }
  const addPlaySeconds = (slug: string, seconds: number) => {
    if (seconds <= 0) return
    updateProfile(p => {
      const st = p.stats[slug] || { plays: 0, seconds: 0, lastPlayedAt: null }
      return { ...p, stats: { ...p.stats, [slug]: { ...st, seconds: st.seconds + seconds } } }
    })
  }
  const cookieNotice = !consent && (
    <div role="region" aria-label="Consentimento de cookies" style={{ bottom: `calc(env(safe-area-inset-bottom, 0px) + 76px)` }}
      className="fixed left-3 right-3 sm:left-auto sm:right-5 sm:max-w-md z-[60] rounded-[20px] bg-[#141B2D]/95 backdrop-blur-xl border border-violet-400/30 shadow-2xl shadow-black/50 p-4">
      <div className="flex items-center gap-3">
        <p className="flex-1 text-[13px] leading-snug text-slate-200">Cookies para melhorar a experiência e, com seu consentimento, medir audiência. <Link to="/cookies" className="underline text-[#22E6A0] font-semibold">Política de Cookies</Link></p>
        <div className="flex shrink-0 gap-1.5">
          <button className="rounded-full bg-[#22E6A0] text-black text-sm font-bold px-4 py-2 min-h-11 hover:brightness-110" onClick={() => setConsent('accepted')}>Aceitar</button>
          <button className="rounded-full bg-white/10 text-sm font-bold px-4 py-2 min-h-11 hover:bg-white/15 transition-colors" onClick={() => setConsent('declined')}>Recusar</button>
        </div>
      </div>
    </div>
  )
  // Carreira é um jogo independente: sem navegação, catálogo ou fundo do portal.
  if (careerRoute) {
    return (
      <div ref={careerFrame} id="conteudo" tabIndex={-1} className="vc-standalone-route relative isolate min-h-screen">
        <Suspense fallback={<p role="status" className="p-4 text-slate-300">Carregando sua carreira…</p>}>
          <FullCareer goHome={() => go('/')} />
        </Suspense>
        {cookieNotice}
      </div>
    )
  }
  const ctx = { visible, all, favs, toggleFav, recent, plays, onPlay, profile, updateProfile, addPlaySeconds, query, setQuery, disabled, setDisabled, featuredExtra, setFeaturedExtra, custom, setCustom, catOverrides, setCatOverrides, catalogState, details, ensureDetails, reports, setReports, surprise, openInstallGuide, standalone }

  let page: React.ReactNode
  const gameMatch = path.match(/^\/jogo\/([\w-]+)\/?$/)
  const catMatch = path.match(/^\/categoria\/([\w-]+)\/?$/)
  const guideMatch = path.match(/^\/guias\/([\w-]+)\/?$/)
  if (path === '/admin') page = <Admin {...ctx} />
  else if (path === '/jogo/vida-de-craque') page = <VidaCraquePage {...ctx} />
  else if (gameMatch) page = <GamePage slug={gameMatch[1]} {...ctx} />
  else if (catMatch) page = <CategoryPage slug={catMatch[1]} {...ctx} />
  else if (path === '/guias') page = <GuidesIndexPage {...ctx} />
  else if (guideMatch) page = <GuidePage slug={guideMatch[1]} {...ctx} />
  else if (['/sobre', '/contato', '/privacidade', '/cookies', '/termos', '/direitos-autorais', '/compartilhar'].includes(path)) page = <StaticPage path={path} />
  else if (path === '/historico') page = <ListPage title="Histórico" icon="history" path="/historico"
    games={recent.map(slug => visible.find(g => g.slug === slug)).filter(Boolean) as GameLight[]}
    empty="Você ainda não jogou nenhum jogo neste aparelho. Os jogos que você abrir aparecem aqui." {...ctx} />
  else if (path === '/favoritos') page = <ListPage title="Meus Favoritos" games={visible.filter(g => favs.includes(g.slug))}
    empty="Você ainda não favoritou nenhum jogo. Toque no coração de um jogo para ele aparecer aqui." {...ctx} />
  else if (path === '/perfil') page = <ProfilePage {...ctx} />
  else if (path === '/') page = <Home {...ctx} />
  else page = <NotFound />

  const qNorm = norm(query.trim())
  const aliasCats = aliasFor(query)
  const suggestions = query
    ? visible.filter(g => norm(g.title).includes(cleanQuery(query)) || g.categories.some(c => norm(categoryLabel(c)).includes(cleanQuery(query))) || g.categories.some(c => aliasCats.includes(c)))
        .sort((a, b) => Number(norm(b.title).startsWith(qNorm)) - Number(norm(a.title).startsWith(qNorm)) || byEditorRank(a, b)).slice(0, 6) : []
  const catSuggestions = query
    ? categories.filter(c => aliasCats.includes(c.slug) || norm(c.label).includes(qNorm) || norm(c.seo).includes(qNorm)).slice(0, 3) : []
  // Sugestões populares honestas: Seleção da casa + famosos (editorial).
  const popularSuggestions = curatedFirst(visible.filter(g => (g.editorRank && g.editorRank <= 30) || FAMOUS_SLUGS.includes(g.slug))).slice(0, 6)
  const showSearchBox = searchOpen && (!!query || popularSuggestions.length > 0 || profile.searches.length > 0)

  const navLink = (active: boolean) =>
    `flex items-center gap-2.5 rounded-lg px-2.5 py-2 min-h-11 text-[14px] font-semibold transition-colors ${active
      ? 'bg-violet-500/15 text-white shadow-[inset_2px_0_0_#22E6A0]'
      : 'text-slate-300 hover:bg-white/[.06] hover:text-white'}`

  const sidebar = (mini: boolean) => (
    <nav aria-label="Navegação e categorias" className="space-y-0.5">
      <Link to="/" className={navLink(path === '/')} ariaLabel="Início">
        <HomeIcon className="w-[18px] h-[18px] shrink-0 text-[#22E6A0]" /> {!mini && 'Início'}
      </Link>
      <Link to="/categoria/melhores-jogos" className={navLink(path === '/categoria/melhores-jogos')} ariaLabel="Melhores jogos — Seleção da casa">
        <Crown className="w-[18px] h-[18px] shrink-0 text-amber-300" /> {!mini && 'Melhores jogos'}
      </Link>
      <Link to="/guias" className={navLink(path.startsWith('/guias'))} ariaLabel="Guias de jogos">
        <BookOpen className="w-[18px] h-[18px] shrink-0 text-sky-300" /> {!mini && 'Guias de jogos'}
      </Link>
      <button onClick={() => { setMenu(false); goAnchor('mais-jogados') }} aria-label="Mais jogados"
        className={`${navLink(false)} w-full text-left`}>
        <Flame className="w-[18px] h-[18px] shrink-0 text-orange-400" /> {!mini && 'Mais jogados'}
      </button>
      <button onClick={() => { setMenu(false); goAnchor('novidades') }} aria-label="Novidades"
        className={`${navLink(false)} w-full text-left`}>
        <Sparkles className="w-[18px] h-[18px] shrink-0 text-amber-300" /> {!mini && 'Novidades'}
      </button>
      <Link to="/favoritos" className={navLink(path === '/favoritos')} ariaLabel="Favoritos">
        <Heart className="w-[18px] h-[18px] shrink-0 text-pink-400" /> {!mini && 'Favoritos'}
      </Link>
      <Link to="/historico" className={navLink(path === '/historico')} ariaLabel="Histórico">
        <History className="w-[18px] h-[18px] shrink-0 text-sky-300" /> {!mini && 'Histórico'}
      </Link>
      <Link to="/perfil" className={navLink(path === '/perfil')} ariaLabel="Meu perfil">
        <UserRound className="w-[18px] h-[18px] shrink-0 text-[#22E6A0]" /> {!mini && (profile.name ? 'Perfil • ' + profile.name : 'Meu perfil')}
      </Link>
      {!standalone && (
        <button onClick={() => { setMenu(false); openInstallGuide() }} aria-label="Instalar app: jogar sem a barra do navegador"
          className={`${navLink(false)} w-full text-left`}>
          <Download className="w-[18px] h-[18px] shrink-0 text-[#22E6A0]" /> {!mini && 'Instalar app'}
        </button>
      )}
      {!mini && <p className="px-3 pt-4 pb-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-slate-500">Categorias</p>}
      {mini && <div className="mx-3 my-3 border-t border-white/10" />}
      {POPULAR_CATEGORIES.map(slug => categories.find(c => c.slug === slug)).filter(Boolean).map(c0 => { const c = c0!
        const Icon = CATEGORY_ICONS[c.slug] || Gamepad2
        const active = path === '/categoria/' + c.slug
        return (
          <Link key={c.slug} to={'/categoria/' + c.slug} className={navLink(active)} ariaLabel={c.label}>
            <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-[#22E6A0]' : 'text-violet-300/80'}`} />
            {!mini && shortLabel(c.label)}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-screen">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-[#22E6A0] focus:text-black focus:font-bold focus:px-4 focus:py-2">
        Ir para o conteúdo
      </a>
      {/* Header: mobile em duas linhas (logo+ações / busca largura total);
          desktop numa linha com busca integrada. */}
      <header className="app-header sticky top-0 z-40 bg-[#090D18]/90 backdrop-blur-xl border-b border-white/[.07]">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-5">
          <div className="flex items-center gap-2 sm:gap-5 h-14 lg:h-16">
            <button aria-label="Abrir categorias" onClick={() => setMenu(true)}
              className="lg:hidden shrink-0 grid place-items-center w-11 h-11 -ml-1 rounded-xl hover:bg-white/[.06] text-slate-200">
              <Menu className="w-6 h-6" />
            </button>
            <Link to="/" className="shrink-0 min-w-0" ariaLabel="Joga no Clique — início"><Logo /></Link>
            <div className="hidden lg:block flex-1 min-w-0">
          <div className="relative w-full lg:max-w-xl lg:mx-auto lg:flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400 pointer-events-none" />
            <input ref={searchRef} value={query} aria-label="Buscar jogos"
              onFocus={() => setSearchOpen(true)} onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
              onChange={e => { setQuery(e.target.value); if (path !== '/') go('/') }}
              placeholder="Buscar jogos..."
              className="search-input w-full h-11 rounded-full bg-white/[.06] border border-white/10 pl-11 pr-10 text-[16px] lg:text-[15px] outline-none transition placeholder:text-slate-400" />
            {query && (
              <button aria-label="Limpar busca" onClick={() => setQuery('')}
                className="absolute right-1 top-1/2 -translate-y-1/2 grid place-items-center w-11 h-11 text-slate-300 hover:text-white">
                <X className="w-4.5 h-4.5" />
              </button>
            )}
            {showSearchBox && (
              <div className="absolute inset-x-0 top-full mt-2 rounded-2xl bg-[#141B2D] border border-white/10 shadow-2xl shadow-black/60 overflow-hidden z-50 fade-in">
                {!query && <p className="px-4 pt-3 pb-1 text-[11px] font-extrabold uppercase tracking-[.14em] text-slate-400">Em alta na Seleção da casa</p>}
                {(query ? catSuggestions : []).map(c => {
                  const Icon = CATEGORY_ICONS[c.slug] || Gamepad2
                  return (
                    <button key={c.slug} onClick={() => { setQuery(''); go('/categoria/' + c.slug) }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-violet-500/15 text-left transition-colors">
                      <span className="grid place-items-center w-16 h-12 rounded-lg bg-violet-500/15 border border-violet-400/25 shrink-0">
                        <Icon className="w-6 h-6 text-[#22E6A0]" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-bold truncate">{c.label}</span>
                        <span className="block text-xs font-semibold text-slate-400">Categoria</span>
                      </span>
                    </button>
                  )
                })}
                {(query ? suggestions : popularSuggestions).map(g => (
                  <button key={g.slug} onClick={() => { setQuery(''); go('/jogo/' + g.slug) }}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-violet-500/15 text-left transition-colors">
                    <img src={g.thumbUrl} alt="" width="64" height="48" loading="lazy" decoding="async" className="rounded-lg object-cover w-16 h-12 shrink-0" />
                    <span className="min-w-0">
                      <span className="block font-bold truncate">{g.title}</span>
                      <span className="block text-xs font-semibold text-[#22E6A0]">{categoryLabel(g.categories[0])}</span>
                    </span>
                  </button>
                ))}
                {query && !suggestions.length && !catSuggestions.length && (
                  <div className="px-4 py-3.5">
                    <p className="text-slate-200 text-sm font-semibold">Nenhum jogo encontrado para “{query}”.</p>
                    <p className="text-slate-400 text-[13px] mt-1">Experimente uma categoria popular:</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {PRIORITY_CATEGORIES.slice(0, 6).map(slug => (
                        <button key={slug} onClick={() => { setQuery(''); go('/categoria/' + slug) }}
                          className="rounded-full bg-white/[.06] border border-white/10 px-3 py-2 min-h-11 text-[13px] font-bold hover:border-[#22E6A0]/60">{categoryLabel(slug)}</button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
            </div>
            <div className="flex-1 lg:hidden" />
            <Link to="/perfil" ariaLabel="Meu perfil"
              className="lg:hidden shrink-0 grid place-items-center w-11 h-11 rounded-full bg-white/[.06] border border-white/10 text-slate-200">
              <UserRound className="w-5 h-5 text-[#22E6A0]" />
            </Link>
            <button onClick={surprise} aria-label="Surpreenda-me: abrir um jogo aleatório"
              className="hidden md:flex shrink-0 items-center gap-2 rounded-full bg-[#7C3AED] hover:brightness-110 px-4 py-2.5 font-extrabold text-sm transition">
              <Shuffle className="w-4.5 h-4.5" /> Surpreenda-me
            </button>
            {!standalone && (
              <button onClick={openInstallGuide} aria-label="Instalar o Joga no Clique como aplicativo"
                className="hidden md:flex shrink-0 items-center gap-2 rounded-full bg-white/[.06] border border-white/10 hover:border-[#22E6A0]/50 px-4 py-2.5 font-bold text-sm transition-colors">
                <Download className="w-4.5 h-4.5 text-[#22E6A0]" /> Instalar app
              </button>
            )}
            <Link to="/perfil"
              className="hidden lg:flex shrink-0 items-center gap-2 rounded-full bg-white/[.06] border border-white/10 hover:border-[#22E6A0]/50 px-4 py-2.5 font-bold text-sm transition-colors">
              <UserRound className="w-4.5 h-4.5 text-[#22E6A0]" /> {profile.name || 'Meu perfil'}
            </Link>
            <Link to="/favoritos"
              className="hidden sm:flex shrink-0 items-center gap-2 rounded-full bg-white/[.06] border border-white/10 hover:border-pink-400/50 px-4 py-2.5 font-bold text-sm transition-colors">
              <Heart className={`w-4.5 h-4.5 ${favs.length ? 'text-pink-400 fill-pink-400' : 'text-slate-300'}`} /> Favoritos
            </Link>
          </div>
          <div className="lg:hidden pb-3">
          <div className="relative w-full lg:max-w-xl lg:mx-auto lg:flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400 pointer-events-none" />
            <input ref={searchRefMobile} value={query} aria-label="Buscar jogos"
              onFocus={() => setSearchOpen(true)} onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
              onChange={e => { setQuery(e.target.value); if (path !== '/') go('/') }}
              placeholder="Buscar jogos..."
              className="search-input w-full h-11 rounded-full bg-white/[.06] border border-white/10 pl-11 pr-10 text-[16px] lg:text-[15px] outline-none transition placeholder:text-slate-400" />
            {query && (
              <button aria-label="Limpar busca" onClick={() => setQuery('')}
                className="absolute right-1 top-1/2 -translate-y-1/2 grid place-items-center w-11 h-11 text-slate-300 hover:text-white">
                <X className="w-4.5 h-4.5" />
              </button>
            )}
            {showSearchBox && (
              <div className="absolute inset-x-0 top-full mt-2 rounded-2xl bg-[#141B2D] border border-white/10 shadow-2xl shadow-black/60 overflow-hidden z-50 fade-in">
                {!query && <p className="px-4 pt-3 pb-1 text-[11px] font-extrabold uppercase tracking-[.14em] text-slate-400">Em alta na Seleção da casa</p>}
                {(query ? catSuggestions : []).map(c => {
                  const Icon = CATEGORY_ICONS[c.slug] || Gamepad2
                  return (
                    <button key={c.slug} onClick={() => { setQuery(''); go('/categoria/' + c.slug) }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-violet-500/15 text-left transition-colors">
                      <span className="grid place-items-center w-16 h-12 rounded-lg bg-violet-500/15 border border-violet-400/25 shrink-0">
                        <Icon className="w-6 h-6 text-[#22E6A0]" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-bold truncate">{c.label}</span>
                        <span className="block text-xs font-semibold text-slate-400">Categoria</span>
                      </span>
                    </button>
                  )
                })}
                {(query ? suggestions : popularSuggestions).map(g => (
                  <button key={g.slug} onClick={() => { setQuery(''); go('/jogo/' + g.slug) }}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-violet-500/15 text-left transition-colors">
                    <img src={g.thumbUrl} alt="" width="64" height="48" loading="lazy" decoding="async" className="rounded-lg object-cover w-16 h-12 shrink-0" />
                    <span className="min-w-0">
                      <span className="block font-bold truncate">{g.title}</span>
                      <span className="block text-xs font-semibold text-[#22E6A0]">{categoryLabel(g.categories[0])}</span>
                    </span>
                  </button>
                ))}
                {query && !suggestions.length && !catSuggestions.length && (
                  <div className="px-4 py-3.5">
                    <p className="text-slate-200 text-sm font-semibold">Nenhum jogo encontrado para “{query}”.</p>
                    <p className="text-slate-400 text-[13px] mt-1">Experimente uma categoria popular:</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {PRIORITY_CATEGORIES.slice(0, 6).map(slug => (
                        <button key={slug} onClick={() => { setQuery(''); go('/categoria/' + slug) }}
                          className="rounded-full bg-white/[.06] border border-white/10 px-3 py-2 min-h-11 text-[13px] font-bold hover:border-[#22E6A0]/60">{categoryLabel(slug)}</button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm fade-in" onClick={() => setMenu(false)} />
          <aside className="app-drawer drawer-in absolute left-0 top-0 bottom-0 w-[280px] max-w-[85vw] bg-[#0D1322] border-r border-white/10 p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <Logo />
              <button aria-label="Fechar categorias" onClick={() => setMenu(false)}
                className="grid place-items-center w-11 h-11 rounded-xl hover:bg-white/[.06]"><X className="w-5 h-5" /></button>
            </div>
            {sidebar(false)}
          </aside>
        </div>
      )}

      <div className="max-w-[1600px] mx-auto flex gap-4 px-3 sm:px-4">
        <aside className={`hidden lg:block shrink-0 py-5 transition-[width] duration-300 ${collapsed ? 'w-[60px]' : 'w-[196px]'}`}>
          <div className="sticky top-[84px]">
            <button onClick={() => setCollapsed(c => !c)} aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
              aria-expanded={!collapsed}
              className="mb-3 flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-slate-400 hover:bg-white/[.06] hover:text-white transition-colors">
              {collapsed ? <PanelLeftOpen className="w-[18px] h-[18px]" /> : <><PanelLeftClose className="w-[18px] h-[18px]" /> Recolher</>}
            </button>
            <div className="max-h-[calc(100vh-150px)] overflow-y-auto no-scrollbar pr-1">{sidebar(collapsed)}</div>
          </div>
        </aside>
        <main id="conteudo" className="flex-1 min-w-0 py-3 sm:py-4 pb-24 lg:pb-6">
          {showInstallBanner && (path === '/' || gameMatch) && (
            <InstallBanner platform={installPlatform} canPrompt={!!installPrompt}
              onInstall={runInstallPrompt} onOpenGuide={openInstallGuide} onDismiss={dismissInstallBanner} />
          )}
          {page}
        </main>
      </div>

      <footer className="border-t border-white/[.07] bg-[#070B14] mb-16 lg:mb-0">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-8">
          <div className="flex flex-wrap items-start gap-x-10 gap-y-6">
            <div>
              <Logo />
              <p className="text-sm text-slate-400 mt-3 max-w-xs"><strong className="text-slate-200">Joga no Clique</strong> — jogos online grátis, sem baixar, para celular e computador. <span className="text-[#22E6A0] font-semibold">Clicou, jogou, se divertiu.</span></p>
              <Link to="/compartilhar" className="inline-flex items-center gap-1.5 mt-3 text-sm font-bold text-[#22E6A0] hover:underline"><Share2 className="w-4 h-4" /> Compartilhar com amigos</Link>
            </div>
            <nav className="flex flex-col gap-2 text-sm font-semibold text-slate-300" aria-label="Institucional">
              <Link to="/sobre" className="hover:text-[#22E6A0]">Sobre</Link>
              <Link to="/contato" className="hover:text-[#22E6A0]">Contato</Link>
              <Link to="/privacidade" className="hover:text-[#22E6A0]">Privacidade</Link>
              <Link to="/cookies" className="hover:text-[#22E6A0]">Cookies</Link>
              <Link to="/termos" className="hover:text-[#22E6A0]">Termos de Uso</Link>
              <Link to="/direitos-autorais" className="hover:text-[#22E6A0]">Direitos Autorais</Link>
              {!standalone && (
                <button onClick={openInstallGuide} className="flex items-center gap-1.5 text-left hover:text-[#22E6A0]">
                  <Download className="w-4 h-4 text-[#22E6A0]" /> Instalar app
                </button>
              )}
            </nav>
            <nav className="flex flex-col gap-2 text-sm font-semibold text-slate-300" aria-label="Guias de jogos">
              <p className="text-[11px] font-bold uppercase tracking-[.14em] text-slate-500">Guias</p>
              <Link to="/guias" className="hover:text-[#22E6A0] py-1">Todos os guias</Link>
              {[...guides.filter(g => g.slug === 'simulador-de-carreira-de-jogador-online'), ...guides.filter(g => g.slug !== 'simulador-de-carreira-de-jogador-online')].slice(0, 5).map(g => (
                <Link key={g.slug} to={'/guias/' + g.slug} className="hover:text-[#22E6A0] py-1">{g.title}</Link>
              ))}
            </nav>
            <nav className="text-sm font-semibold text-slate-300" aria-label="Categorias populares">
              <p className="text-[11px] font-bold uppercase tracking-[.14em] text-slate-500 mb-2">Jogos online grátis</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
                {['melhores-jogos', ...PRIORITY_CATEGORIES, 'jogos-leves'].map(s => (
                  <Link key={s} to={'/categoria/' + s} className="hover:text-[#22E6A0] py-1">{categoryAnchor(s)}</Link>
                ))}
              </div>
            </nav>
          </div>
          <p className="text-xs text-slate-500 mt-7">Jogos fornecidos pela GameMonetize e seus desenvolvedores. Anúncios dentro dos jogos pertencem ao fornecedor.</p>
        </div>
      </footer>

      {/* Mobile bottom nav */}
      <nav aria-label="Navegação principal"
        className="app-bottom-nav lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0D1322]/92 backdrop-blur-xl border-t border-white/10"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="grid grid-cols-5">
          {[
            { label: 'Início', icon: HomeIcon, active: path === '/', action: () => go('/') },
            { label: 'Categorias', icon: LayoutGrid, active: path.startsWith('/categoria'), action: () => setMenu(true) },
            { label: 'Surpreenda', icon: Shuffle, active: false, action: surprise },
            { label: 'Busca', icon: Search, active: false, action: () => { if (path !== '/') go('/'); scrollTo({ top: 0 }); setSearchFocus(f => f + 1) } },
            { label: 'Perfil', icon: UserRound, active: path === '/perfil' || path === '/favoritos', action: () => go('/perfil') },
          ].map(item => (
            <button key={item.label} onClick={item.action} aria-label={item.label}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 min-h-[52px] text-[11px] font-bold transition-colors ${item.active ? 'text-[#22E6A0]' : 'text-slate-400'}`}>
              <item.icon className={`w-[22px] h-[22px] ${item.label === 'Perfil' && favs.length ? 'text-[#22E6A0]' : ''}`} />
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {installModal && !standalone && (
        <InstallModal platform={installPlatform} canPrompt={!!installPrompt}
          onInstall={runInstallPrompt} onClose={() => setInstallModal(false)} />
      )}

      {cookieNotice}
    </div>
  )
}

type Ctx = any

function Card({ g, favs, toggleFav, wide = false, eager = false }: { g: GameLight; favs: string[]; toggleFav: (s: string) => void; wide?: boolean; eager?: boolean }) {
  const fav = favs.includes(g.slug)
  const [loaded, setLoaded] = useState(false)
  const [thumbError, setThumbError] = useState(false)
  return (
    <article className={`card relative rounded-2xl overflow-hidden bg-[#141B2D] border border-white/[.08] ${wide ? 'col-span-2' : ''}`}>
      <Link to={'/jogo/' + g.slug} className="block" ariaLabel={'Jogar ' + g.title + ' online grátis'}>
        <span className="relative block overflow-hidden">
          {!loaded && <span aria-hidden="true" className="skeleton absolute inset-0 aspect-[4/3]" />}
          {thumbError
            ? <span className="relative grid place-items-center w-full aspect-[4/3] bg-[#1B2440] text-violet-200"><Gamepad2 className="w-10 h-10" aria-hidden="true" /></span>
            : <img src={g.thumbUrl} alt={'Jogar ' + g.title + ' online grátis'} width="512" height="384"
            loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" onLoad={() => setLoaded(true)} onError={() => setThumbError(true)}
            className={`card-img relative w-full aspect-[4/3] object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`} />}
          {g.editorRank && g.editorRank <= 50 ? (
            <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-amber-300 text-black text-[11px] font-extrabold px-2.5 py-1 shadow-lg"><Crown className="w-3 h-3" /> ESCOLHA DO EDITOR</span>
          ) : isNewGame(g) && (
            <span className="absolute top-2 left-2 rounded-full bg-[#22E6A0] text-black text-[11px] font-extrabold px-2.5 py-1 shadow-lg">NOVO</span>
          )}
          <span className="play-overlay absolute inset-0 grid place-items-center bg-black/45">
            <span className="play-btn flex items-center gap-2 rounded-full bg-[#22E6A0] text-black font-extrabold text-sm pl-4 pr-5 py-2.5 shadow-[0_10px_30px_-8px_rgba(34,230,160,.9)]">
              <Play className="w-4 h-4 fill-black" /> Jogar
            </span>
          </span>
        </span>
        <span className="block px-2.5 py-2">
          <span className="block font-bold leading-tight text-[13.5px] line-clamp-2 min-h-[34px]">{g.title}</span>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-violet-300/90 mt-0.5">{shortLabel(categoryLabel(g.categories[0]))}{g.mobile && <span className="rounded-full bg-white/[.07] px-1.5 py-0.5 text-[10px] text-slate-300">Celular</span>}{g.light && <span className="rounded-full bg-white/[.07] px-1.5 py-0.5 text-[10px] text-slate-300">Leve</span>}</span>
        </span>
      </Link>
      <button aria-label={fav ? 'Remover dos favoritos' : 'Favoritar ' + g.title} onClick={() => toggleFav(g.slug)}
        className={`absolute top-1.5 right-1.5 w-11 h-11 rounded-full grid place-items-center backdrop-blur transition-colors ${fav ? 'bg-pink-500 text-white' : 'bg-black/50 text-white/85 hover:bg-black/70'}`}>
        <Heart className={`w-4 h-4 ${fav ? 'fill-white' : ''}`} />
      </button>
    </article>
  )
}

const GRID = 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2.5 sm:gap-3'

function Section({ title, icon: Icon, games, ctx, link, id, subtitle, wideFirst = false }: {
  title: string; icon: LucideIcon; games: GameLight[]; ctx: Ctx; link?: string; id?: string; subtitle?: string; wideFirst?: boolean
}) {
  if (!games.length) return null
  return (
    <section id={id} className="mb-7 scroll-mt-24">
      <div className="flex items-center justify-between mb-2.5">
        <div>
          <h2 className="flex items-center gap-2.5 text-lg sm:text-[22px] font-extrabold tracking-tight">
            <span className="grid place-items-center w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/25">
              <Icon className="w-5 h-5 text-[#22E6A0]" />
            </span>{title}
          </h2>
          {subtitle && <p className="text-sm text-slate-400 mt-1.5 ml-[46px]">{subtitle}</p>}
        </div>
        {link && (
          <Link to={link} className="flex items-center gap-0.5 text-sm font-bold text-[#22E6A0] hover:gap-1.5 transition-all">
            Ver todos <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>
      <div className={GRID}>{games.map((g, i) => <Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav} wide={wideFirst && (i === 0 || i === 5)} />)}</div>
    </section>
  )
}

function Hero({ games, ctx }: { games: GameLight[]; ctx: Ctx }) {
  const featured = curatedFirst(games.filter(g => g.editorRank || g.featured || ctx.featuredExtra.includes(g.slug)))
  const main = featured[0] || games[0]
  const collage = (featured.length > 4 ? featured.slice(1, 5) : games.slice(1, 5))
  if (!main) return null
  return (
    <section className="relative overflow-hidden rounded-[22px] border border-white/10 bg-[#0D1322] mb-5 rise">
      <img src={main.thumbUrl} alt="" width="512" height="384" fetchPriority="high" decoding="async"
        className="hero-mask absolute inset-y-0 right-0 h-full w-full sm:w-[72%] object-cover opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#090D18] via-[#090D18]/82 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#090D18]/90 via-transparent to-transparent" />
      <div className="relative px-5 py-5 sm:px-8 sm:py-7 max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[.07] border border-white/12 px-3 py-1 text-xs font-bold text-slate-200">
          <Zap className="w-3.5 h-3.5 text-[#22E6A0] fill-[#22E6A0]" /> Grátis • sem baixar • direto no navegador
        </span>
        <h1 className="text-[28px] leading-[1.05] sm:text-4xl font-extrabold tracking-tight mt-3">
          Jogos online grátis,<br /><span className="text-[#22E6A0]">sem baixar. É só clicar.</span>
        </h1>
        <p className="text-slate-300 mt-2 text-[15px] max-w-md">
          5.000 jogos testados, Seleção da casa feita à mão e o nosso jogo original Vida de Craque. Sem cadastro, no celular ou no computador.
        </p>
        <div className="flex flex-wrap items-center gap-2.5 mt-4">
          <Link to={'/jogo/' + main.slug}
            className="inline-flex items-center gap-2 rounded-full bg-[#22E6A0] text-black font-extrabold px-5 py-2.5 shadow-[0_14px_36px_-10px_rgba(34,230,160,.8)] hover:brightness-110 hover:-translate-y-0.5 transition">
            <Play className="w-5 h-5 fill-black" /> Jogar agora
          </Link>
          <button onClick={() => goAnchor('todos-os-jogos')}
            className="inline-flex items-center gap-2 rounded-full bg-white/[.08] border border-white/15 font-extrabold px-5 py-2.5 hover:bg-white/[.14] hover:-translate-y-0.5 transition">
            <LayoutGrid className="w-5 h-5 text-[#22E6A0]" /> Explorar jogos
          </button>
          <button onClick={ctx.surprise} aria-label="Surpreenda-me: abrir um jogo aleatório"
            className="inline-flex items-center gap-2 rounded-full bg-[#7C3AED] font-extrabold px-5 py-2.5 hover:brightness-110 hover:-translate-y-0.5 transition">
            <Shuffle className="w-5 h-5" /> Surpreenda-me
          </button>
        </div>
        <p className="text-[13px] font-semibold text-slate-400 mt-3">Seleção da casa: {main.title} • Joga no Clique — clicou, jogou, se divertiu.</p>
      </div>
      <div className="hidden xl:grid grid-cols-2 gap-2.5 absolute right-6 top-1/2 -translate-y-1/2 w-[300px]">
        {collage.map((g, i) => (
          <Link key={g.slug} to={'/jogo/' + g.slug} ariaLabel={'Jogar ' + g.title}
            className={`group relative overflow-hidden rounded-2xl border border-white/15 shadow-2xl shadow-black/60 ${i % 2 ? 'translate-y-4' : ''}`}>
            <img src={g.thumbUrl} alt={g.title} width="512" height="384" loading="lazy" decoding="async"
              className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-500" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pt-6 pb-2 text-[13px] font-bold truncate">{g.title}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function CategoryShortcuts({ visible }: { visible: GameLight[] }) {
  return (
    <div>
      <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0 pb-1">
        {categories.filter(c => !c.collection || c.slug === 'melhores-jogos').map(c => {
          const rep = curatedFirst(gamesIn(c.slug, visible))[0]
          const Icon = CATEGORY_ICONS[c.slug] || Gamepad2
          if (!rep) return null
          return (
            <Link key={c.slug} to={'/categoria/' + c.slug}
              className="group relative shrink-0 w-[118px] sm:w-[132px] overflow-hidden rounded-xl border border-white/[.08] bg-[#141B2D]">
              <img src={rep.thumbUrl} alt="" width="512" height="384" loading="lazy" decoding="async"
                className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-500" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/15 to-transparent" />
              <span className="absolute bottom-0 inset-x-0 p-2.5 flex items-center gap-1.5">
                <Icon className="w-4 h-4 text-[#22E6A0] shrink-0" />
                <span className="text-[13px] font-extrabold leading-tight">{shortLabel(c.label)}</span>
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

function Home(ctx: Ctx) {
  const [showAll, setShowAll] = useState(60)
  const [device, setDevice] = useState<'todos' | 'celular' | 'pc-fraco'>('todos')
  useEffect(() => setMeta('Jogos Online Grátis Sem Baixar — 5.000 Jogos | Joga no Clique',
    '5.000 jogos online grátis sem baixar e sem cadastro: corrida, futebol, ação, maquiagem, jogos para celular e PC fraco. Clicou, jogou, se divertiu.', '/'), [])
  const v: GameLight[] = ctx.visible
  const aliasCats = aliasFor(ctx.query)
  const searched = ctx.query ? v.filter(g => norm(g.title).includes(cleanQuery(ctx.query)) || g.categories.some(c => aliasCats.includes(c) || norm(categoryLabel(c)).includes(cleanQuery(ctx.query))))
    .sort((a, b) => Number(norm(b.title).startsWith(norm(ctx.query))) - Number(norm(a.title).startsWith(norm(ctx.query))) || byEditorRank(a, b)) : null
  if (searched) return (
    <>
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">Resultados para “{ctx.query}”</h1>
      <p className="text-sm text-slate-400 mb-3">{searched.length} {searched.length === 1 ? 'jogo encontrado' : 'jogos encontrados'} — refine pelo seu aparelho:</p>
      <div className="flex gap-1.5 mb-4" role="group" aria-label="Filtrar resultados">
        {([['todos','Todos'],['celular','Celular'],['pc-fraco','PC fraco']] as const).map(([k,label]) => (
          <button key={k} onClick={() => setDevice(k)} aria-pressed={device===k}
            className={`rounded-full px-4 py-2 min-h-11 text-sm font-extrabold border ${device===k ? 'bg-[#22E6A0] text-black border-[#22E6A0]' : 'bg-white/[.06] border-white/10'}`}>{label}</button>
        ))}
      </div>
      {['vida','craque','carreira','simulador','jogador','atleta','estrela','virtual'].some(w => norm(ctx.query).includes(w)) && (
        <Link to="/jogo/vida-de-craque" onClick={() => ctx.setQuery('')} className="block mb-4 rounded-[22px] border border-[#22E6A0]/40 bg-[#0b3d24] p-4 font-extrabold">Vida de Craque — simulador de carreira de jogador, jogo original do Joga no Clique. Jogar grátis →</Link>
      )}
      {searched.length
        ? <div className={GRID}>{searched.filter(g => device==='todos' || (device==='celular' ? g.mobile : g.light)).slice(0, 120).map(g => <Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav} />)}</div>
        : <>
            <p className="text-slate-200 font-semibold">Nenhum jogo encontrado para “{ctx.query}”.</p>
            <p className="text-slate-400 text-sm mt-1.5">Confira a ortografia ou explore uma categoria popular:</p>
            <nav className="flex flex-wrap gap-2 mt-3" aria-label="Categorias sugeridas">
              {PRIORITY_CATEGORIES.slice(0, 8).map(slug => (
                <Link key={slug} to={'/categoria/' + slug} onClick={() => ctx.setQuery('')}
                  className="rounded-full bg-white/[.06] border border-white/10 px-3.5 py-2 min-h-11 inline-flex items-center text-sm font-bold hover:border-[#22E6A0]/60">{categoryAnchor(slug)}</Link>
              ))}
            </nav>
            <div className="mt-7"><Section title="Em alta na Seleção da casa" icon={Flame}
              games={curatedFirst(v.filter(g => g.editorRank && g.editorRank <= 30)).slice(0, 10)} ctx={ctx} link="/categoria/melhores-jogos" /></div>
          </>}
    </>
  )
  if (ctx.catalogState === 'loading') return (
    <>
      <div className="skeleton rounded-[22px] h-44 mb-5" aria-hidden="true" />
      <p className="text-slate-400 font-semibold" aria-live="polite">Carregando jogos…</p>
      <div className={GRID + ' mt-4'} aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => <div key={i} className="skeleton rounded-2xl aspect-[4/3]" />)}
      </div>
    </>
  )
  if (ctx.catalogState === 'error') return (
    <div className="rounded-[22px] bg-[#141B2D] border border-white/[.08] p-8 text-center">
      <h1 className="text-2xl font-extrabold">Não foi possível carregar os jogos</h1>
      <p className="text-slate-400 mt-2">Verifique sua conexão e tente novamente.</p>
      <button className="mt-4 rounded-full bg-[#22E6A0] text-black font-extrabold px-5 py-2.5" onClick={() => location.reload()}>Tentar de novo</button>
    </div>
  )
  // Dedupe entre secções: cada jogo aparece uma vez nas secções principais.
  const used = new Set<string>()
  const take = (list: GameLight[], n: number) => {
    const out: GameLight[] = []
    for (const g of list) { if (out.length >= n) break; if (!used.has(g.slug)) { used.add(g.slug); out.push(g) } }
    return out
  }
  const curated = curatedFirst(v.filter(g => g.editorRank))
  const featuredAll = curatedFirst(v.filter(g => g.editorRank || g.featured || ctx.featuredExtra.includes(g.slug)))
  const destaques = take([...curated, ...featuredAll, ...v], 12)
  const played = [...v].filter(g => (ctx.plays[g.slug] || 0) > 0)
    .sort((a, b) => (ctx.plays[b.slug] || 0) - (ctx.plays[a.slug] || 0))
  const famososAll = FAMOUS_SLUGS.map(s => v.find(g => g.slug === s)).filter(Boolean) as GameLight[]
  const editorial = [...curated.slice(12), ...famososAll, ...featuredAll, ...v]
  const emAlta = take([...famososAll, ...curated.slice(12, 60), ...[...v].sort((a, b) => b.feedOrder - a.feedOrder).slice(0, 20)], 10)
  const maisJogados = take(played.length ? played : editorial, 10)
  const recentGames = take(ctx.recent.map((s: string) => v.find(g => g.slug === s)).filter(Boolean) as GameLight[], 10)
  const novidades = take([...v].sort((a, b) => b.feedOrder - a.feedOrder), 10)
  // Jogo do dia: determinístico pela data local (mesmo jogo o dia todo).
  const jogoDoDia = v.find(g => g.slug === jogoDoDiaSlug(v)) || null
  const streak = currentStreak(ctx.profile)
  const dailyDone = ctx.profile.dailyGameDays.includes(dayKey())
  if (jogoDoDia) used.add(jogoDoDia.slug)
  const nextAchievement = achievements(ctx.profile).filter(a => !a.done)
    .sort((a, b) => (b.current / b.target) - (a.current / a.target))[0]
  const carros = take(curatedFirst(gamesIn('carros', v)), 10)
  const futebol = take(curatedFirst(gamesIn('futebol', v)), 10)
  const acao = take(curatedFirst(gamesIn('acao', v)), 10)
  const dois = take(curatedFirst(gamesIn('dois-jogadores', v)), 10)
  const famosos = take(famososAll, 10)
  const maquiagem = take(curatedFirst(gamesIn('maquiagem', v)), 10)
  const moda = take(curatedFirst(gamesIn('moda', v)), 10)
  // Recomendados: categorias dos jogos recentes/favoritos deste aparelho;
  // sem histórico, seleção editorial por variedade de categorias.
  const affinity = new Set<string>()
  for (const slug of [...ctx.recent, ...ctx.favs]) v.find(g => g.slug === slug)?.categories.forEach(c => affinity.add(c))
  // Peso real do histórico local: partidas por categoria neste aparelho.
  const catWeight: Record<string, number> = ctx.profile.categoryPlays || {}
  const score = (g: GameLight) => g.categories.reduce((a, c) => a + (catWeight[c] || 0) + (affinity.has(c) ? 2 : 0), 0)
  const recomendados = take([...v].sort((a, b) => (score(b) - score(a)) || byEditorRank(a, b)), 10)
  const allFiltered = device === 'celular' ? v.filter(g => g.mobile)
    : device === 'pc-fraco' ? v.filter(g => g.light) : v
  const chip = (active: boolean) => `rounded-full px-4 py-2 min-h-11 text-sm font-extrabold border transition-colors ${active ? 'bg-[#22E6A0] text-black border-[#22E6A0]' : 'bg-white/[.06] border-white/10 hover:border-violet-400/50'}`
  return (
    <>
      <Hero games={v} ctx={ctx} />
      <section className="mb-7 relative overflow-hidden rounded-[22px] border border-[#22E6A0]/40 bg-gradient-to-r from-[#0b3d24] to-[#141B2D] p-5 sm:p-6" aria-label="Vida de Craque, jogo original">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#22E6A0]">Jogo original do Joga no Clique</p>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">Vida de Craque: simulador de carreira de jogador</h2>
        <p className="text-slate-300 mt-1.5 max-w-xl">Viva a vida de jogador de futebol: comece na várzea, suba de fase e chegue à final do campeonato. Jogo de futebol de carreira online grátis, sem baixar, com recorde salvo no seu aparelho.</p>
        <Link to="/jogo/vida-de-craque" className="inline-flex items-center gap-2 mt-4 rounded-full bg-[#22E6A0] text-black font-extrabold px-5 py-2.5 hover:brightness-110 transition"><Play className="w-5 h-5 fill-black" /> Jogar Vida de Craque grátis</Link>
        <Link to="/vida-de-craque" className="inline-flex items-center gap-2 mt-4 ml-2 rounded-full border border-[#22E6A0]/50 text-[#22E6A0] font-extrabold px-5 py-2.5 hover:bg-[#22E6A0]/10 transition-colors"><Trophy className="w-5 h-5" /> Conhecer o Vida de Craque</Link>
        <Link to="/guias/simulador-de-carreira-de-jogador-online" className="inline-flex items-center gap-2 mt-4 ml-2 rounded-full bg-white/[.06] border border-white/15 font-extrabold px-5 py-2.5 hover:border-[#22E6A0]/60 transition">Guia: simulador de carreira</Link>
      </section>
      <section className="mb-7" aria-label="Categorias populares">
        <h2 className="flex items-center gap-2.5 text-lg sm:text-[22px] font-extrabold tracking-tight mb-2.5">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/25">
            <LayoutGrid className="w-5 h-5 text-[#22E6A0]" />
          </span>Categorias populares
        </h2>
        <CategoryShortcuts visible={v} />
      </section>
      <nav className="flex gap-2 overflow-x-auto no-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0 pb-1 mb-5" aria-label="Atalhos rápidos">
        {jogoDoDia && <Link to={'/jogo/' + jogoDoDia.slug} className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#22E6A0] text-black px-4 py-2 min-h-11 text-sm font-extrabold"><CalendarDays className="w-4 h-4" /> Jogo do dia{dailyDone ? ' ✓' : ''}</Link>}
        <Link to="/categoria/melhores-jogos" className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/[.06] border border-white/10 px-4 py-2 min-h-11 text-sm font-bold hover:border-[#22E6A0]/60"><Crown className="w-4 h-4 text-amber-300" /> Melhores jogos</Link>
        <Link to="/categoria/jogos-para-celular" className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/[.06] border border-white/10 px-4 py-2 min-h-11 text-sm font-bold hover:border-[#22E6A0]/60"><Smartphone className="w-4 h-4 text-[#22E6A0]" /> Para celular</Link>
        <Link to="/categoria/jogos-para-pc-fraco" className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/[.06] border border-white/10 px-4 py-2 min-h-11 text-sm font-bold hover:border-[#22E6A0]/60"><Laptop className="w-4 h-4 text-[#22E6A0]" /> PC fraco</Link>
        <Link to="/categoria/dois-jogadores" className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/[.06] border border-white/10 px-4 py-2 min-h-11 text-sm font-bold hover:border-[#22E6A0]/60"><Users className="w-4 h-4 text-[#22E6A0]" /> Dois jogadores</Link>
        <button onClick={ctx.surprise} className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#7C3AED] px-4 py-2 min-h-11 text-sm font-extrabold hover:brightness-110"><Shuffle className="w-4 h-4" /> Surpreenda-me</button>
      </nav>
      {jogoDoDia || nextAchievement ? (
        <section className="mb-7 rounded-[22px] bg-[#141B2D] border border-[#22E6A0]/25 p-4 sm:p-5" aria-label="Seu progresso">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {jogoDoDia && (
              <p className="flex items-center gap-2 font-bold text-slate-100">
                <CalendarCheck className="w-5 h-5 text-[#22E6A0] shrink-0" />
                {dailyDone
                  ? <>Jogo do Dia feito ✓{streak > 1 ? ` — sequência de ${streak} dias` : ''}. Volte amanhã para o próximo!</>
                  : <>Ainda não jogou o Jogo do Dia{streak > 0 ? ` — sequência de ${streak} ${streak === 1 ? 'dia' : 'dias'} em risco` : ''}:
                    <Link to={'/jogo/' + jogoDoDia.slug} className="text-[#22E6A0] hover:underline">{jogoDoDia.title}</Link></>}
              </p>
            )}
            {nextAchievement && (
              <div className="flex items-center gap-3 min-w-[240px] flex-1">
                <Award className="w-5 h-5 text-amber-300 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-100">Próxima conquista: {nextAchievement.title} <span className="text-slate-400 font-semibold">({nextAchievement.current}/{nextAchievement.target})</span></p>
                  <div className="h-1.5 rounded-full bg-white/10 mt-1.5 overflow-hidden" role="progressbar" aria-valuenow={nextAchievement.current} aria-valuemax={nextAchievement.target} aria-label={nextAchievement.title}>
                    <div className="h-full rounded-full bg-[#22E6A0]" style={{ width: `${Math.round(nextAchievement.current / nextAchievement.target * 100)}%` }} />
                  </div>
                </div>
                <Link to="/perfil" className="text-sm font-extrabold text-[#22E6A0] hover:underline shrink-0">Ver perfil</Link>
              </div>
            )}
          </div>
        </section>
      ) : null}
      <Section title="Melhores jogos — Seleção da casa" icon={Crown} games={destaques} ctx={ctx} wideFirst link="/categoria/melhores-jogos" subtitle="Escolhas do editor: curadoria de qualidade, não ranking de audiência." />
      <Section id="em-alta" title="Jogos em alta hoje" icon={Flame} games={emAlta} ctx={ctx} link="/categoria/melhores-jogos"
        subtitle="Seleção editorial do dia (famosos + Escolhas do editor + novidades) — não é ranking de audiência." />
      {played.length > 0
        ? <Section id="mais-jogados" title="Mais jogados hoje" icon={Flame} games={maisJogados} ctx={ctx}
            subtitle="Baseado nas partidas iniciadas neste aparelho." />
        : <Section id="mais-jogados" title="Mais jogados hoje" icon={Flame} games={maisJogados} ctx={ctx}
            subtitle="Seleção da casa — ainda não há partidas registradas neste aparelho." />}
      <AdSlot position="entre-secoes" />
      {recentGames.length > 0
        ? <Section title="Continue jogando" icon={History} games={recentGames} ctx={ctx} />
        : (
          <section className="mb-7">
            <h2 className="flex items-center gap-2.5 text-lg sm:text-[22px] font-extrabold tracking-tight mb-2.5">
              <span className="grid place-items-center w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/25">
                <Clock className="w-5 h-5 text-[#22E6A0]" />
              </span>Continue jogando
            </h2>
            <p className="text-slate-400 text-sm">Você ainda não jogou nenhum jogo neste aparelho. Escolha um acima e comece agora.</p>
          </section>
        )}
      <Section id="novidades" title="Novidades" icon={Sparkles} games={novidades} ctx={ctx}
        subtitle="Adicionados recentemente ao catálogo." />
      {jogoDoDia && (
        <section className="mb-7" aria-label="Jogo do dia">
          <h2 className="flex items-center gap-2.5 text-lg sm:text-[22px] font-extrabold tracking-tight mb-2.5">
            <span className="grid place-items-center w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/25">
              <CalendarDays className="w-5 h-5 text-[#22E6A0]" />
            </span>Jogo do dia
          </h2>
          <Link to={'/jogo/' + jogoDoDia.slug} ariaLabel={'Jogar o jogo do dia: ' + jogoDoDia.title}
            className="group relative flex overflow-hidden rounded-[22px] border border-white/10 bg-[#141B2D]">
            <img src={jogoDoDia.thumbUrl} alt="" width="512" height="384" loading="lazy" decoding="async"
              className="w-36 sm:w-64 aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-500" />
            <span className="flex flex-col justify-center px-4 sm:px-6 py-3 min-w-0">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#22E6A0]">Escolha de hoje • {categoryLabel(jogoDoDia.categories[0])}{dailyDone ? ' • já jogou hoje ✓' : ''}{streak > 1 ? ` • sequência de ${streak} dias` : ''}</span>
              <span className="text-xl sm:text-2xl font-extrabold tracking-tight truncate mt-1">{jogoDoDia.title}</span>
              <span className="inline-flex items-center gap-2 mt-2.5 font-extrabold text-sm text-[#22E6A0]">
                <Play className="w-4 h-4 fill-[#22E6A0]" /> Jogar agora, grátis
              </span>
            </span>
          </Link>
        </section>
      )}
      <Section title="Jogos de carros" icon={Car} games={carros} ctx={ctx} link="/categoria/carros" />
      <Section title="Jogos de futebol" icon={Trophy} games={futebol} ctx={ctx} link="/categoria/futebol" />
      <Section title="Jogos de ação" icon={Swords} games={acao} ctx={ctx} link="/categoria/acao" />
      <Section title="Jogos para dois jogadores" icon={Users} games={dois} ctx={ctx} link="/categoria/dois-jogadores" />
      <Section title="Jogos famosos" icon={Star} games={famosos} ctx={ctx} />
      <Section title="Jogos de maquiagem" icon={Brush} games={maquiagem} ctx={ctx} link="/categoria/maquiagem" />
      <Section title="Jogos de moda" icon={Shirt} games={moda} ctx={ctx} link="/categoria/moda" />
      <Section title="Recomendados para você" icon={Rocket} games={recomendados} ctx={ctx}
        subtitle={affinity.size ? 'Baseado nas categorias que você mais joga neste aparelho.' : 'Seleção editorial do catálogo — jogue e as recomendações aprendem seu gosto.'} />
      <section id="todos-os-jogos" className="mb-7 scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
          <h2 className="flex items-center gap-2.5 text-lg sm:text-[22px] font-extrabold tracking-tight">
            <span className="grid place-items-center w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/25">
              <Gamepad2 className="w-5 h-5 text-[#22E6A0]" />
            </span>Todos os jogos
          </h2>
          <div className="flex gap-1.5" role="group" aria-label="Filtrar por dispositivo">
            <button className={chip(device === 'todos')} onClick={() => { setDevice('todos'); setShowAll(60) }}>Todos</button>
            <button className={chip(device === 'celular')} onClick={() => { setDevice('celular'); setShowAll(60) }}>
              <Smartphone className="inline w-4 h-4 -mt-0.5 mr-1" />Celular
            </button>
            <button className={chip(device === 'pc-fraco')} onClick={() => { setDevice('pc-fraco'); setShowAll(60) }}>
              <Laptop className="inline w-4 h-4 -mt-0.5 mr-1" />PC fraco
            </button>
          </div>
        </div>
        <div className={GRID}>
          {allFiltered.slice(0, showAll).map(g => <Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav} />)}
        </div>
        {showAll < allFiltered.length && (
          <div className="text-center mt-5">
            <button onClick={() => setShowAll(n => n + 60)}
              className="rounded-full bg-white/[.07] border border-white/12 hover:border-[#22E6A0]/60 font-extrabold px-7 py-2.5 transition-colors">
              Mostrar mais jogos
            </button>
          </div>
        )}
      </section>
      <section className="mb-7" aria-label="Guias de jogos">
        <h2 className="flex items-center gap-2.5 text-lg sm:text-[22px] font-extrabold tracking-tight mb-2.5">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/25">
            <BookOpen className="w-5 h-5 text-[#22E6A0]" />
          </span>Guias para escolher o que jogar
        </h2>
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0 pb-1">
          {guides.map(g => (
            <Link key={g.slug} to={'/guias/' + g.slug} onClick={() => track('guia_clique', { guia: g.slug, origem: 'home' })}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/[.06] border border-white/10 px-4 py-2 min-h-11 text-sm font-bold hover:border-[#22E6A0]/60 transition-colors">
              <BookOpen className="w-4 h-4 text-[#22E6A0]" /> {g.title}
            </Link>
          ))}
        </div>
      </section>
      <section className="mb-7 rounded-[22px] bg-[#141B2D] border border-white/[.08] p-5 sm:p-6" aria-label="Jogos online grátis por categoria">
        <h2 className="text-lg sm:text-[22px] font-extrabold tracking-tight mb-2">Jogos online grátis, sem baixar</h2>
        <p className="text-slate-300 leading-relaxed max-w-3xl">
          O <strong className="text-slate-100">Joga no Clique</strong> é um portal brasileiro de jogos online gratuitos:
          clicou, jogou, se divertiu. Sem baixar, sem instalar e sem cadastro, no celular ou no computador.
          Explore pelas categorias mais procuradas:
        </p>
        <nav className="flex flex-wrap gap-2 mt-4" aria-label="Categorias em destaque">
          {PRIORITY_CATEGORIES.map(s => (
            <Link key={s} to={'/categoria/' + s}
              className="rounded-full bg-white/[.06] border border-white/10 px-3.5 py-2 min-h-11 inline-flex items-center text-sm font-bold hover:border-[#22E6A0]/60 transition-colors">
              {categoryAnchor(s)}
            </Link>
          ))}
        </nav>
      </section>
      <AdSlot position="rodape-home" />
    </>
  )
}

// Espaços de anúncio preparados e DESLIGADOS: só renderizam com
// VITE_ADSENSE_ENABLED=true (após aprovação AdSense). Sem placeholder visível.
function AdSlot({ position = 'geral' }: { position?: string }) {
  if (import.meta.env.VITE_ADSENSE_ENABLED !== 'true') return null
  return (
    <div data-ad-slot={position} aria-label="Publicidade"
      className="rounded-2xl border border-dashed border-white/20 p-6 text-center text-slate-400 mb-9 min-h-[120px] grid place-items-center">
      Espaço publicitário
    </div>
  )
}

function CategoryPage({ slug, ...ctx }: Ctx) {
  const cat = categories.find(c => c.slug === slug)
  const [show, setShow] = useState(60)
  const [device, setDevice] = useState<'todos' | 'celular' | 'pc-fraco'>('todos')
  useEffect(() => { setShow(60); setDevice('todos') }, [slug])
  const all = cat ? curatedFirst(gamesIn(slug, ctx.visible as GameLight[])) : []
  const list = device === 'celular' ? all.filter(g => g.mobile)
    : device === 'pc-fraco' ? all.filter(g => g.light) : all
  useEffect(() => {
    if (cat) { const m = categoryMeta(cat, all.length); setMeta(m.title, m.desc, '/categoria/' + slug, all.length === 0) }
  }, [slug, all.length])
  if (!cat) return <NotFound />
  const Icon = CATEGORY_ICONS[slug] || Gamepad2
  const repGame = all[0]
  const chip = (active: boolean) => `rounded-full px-4 py-2 min-h-11 text-sm font-extrabold border transition-colors ${active ? 'bg-[#22E6A0] text-black border-[#22E6A0]' : 'bg-white/[.06] border-white/10 hover:border-violet-400/50'}`
  return (
    <>
      <nav className="flex items-center gap-1.5 text-sm font-semibold text-slate-400 mb-3" aria-label="Trilha">
        <Link to="/" className="hover:text-[#22E6A0]">Início</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-200">{cat.label}</span>
      </nav>
      <header className="relative overflow-hidden rounded-[22px] border border-white/10 mb-5 rise">
        {repGame && <img src={repGame.thumbUrl} alt="" width="512" height="384" fetchPriority="high" decoding="async"
          className="hero-mask absolute inset-y-0 right-0 h-full w-full sm:w-[55%] object-cover opacity-55" />}
        <div className="absolute inset-0 bg-gradient-to-r from-[#090D18] via-[#090D18]/85 to-transparent" />
        <div className="relative px-5 py-5 sm:px-7 sm:py-6">
          <span className="grid place-items-center w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-400/30 mb-3">
            <Icon className="w-5.5 h-5.5 text-[#22E6A0]" />
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{categoryAnchor(slug)} sem baixar</h1>
          <p className="text-slate-300 mt-1.5 max-w-xl text-[15px]">{cat.intro}</p>
        </div>
      </header>
      {cat.collection && <p className="text-sm text-slate-400 -mt-2 mb-4">Coleção do <strong className="text-slate-200">Joga no Clique</strong> com {all.length} jogos reais do catálogo. Clicou, jogou, se divertiu.</p>}
      {ctx.catalogState === 'loading' && <p className="text-slate-400 font-semibold" aria-live="polite">Carregando jogos…</p>}
      {all.length > 0 && (
        <div className="flex gap-1.5 mb-3" role="group" aria-label="Filtrar por dispositivo">
          <button className={chip(device === 'todos')} onClick={() => { setDevice('todos'); setShow(60) }}>Todos</button>
          <button className={chip(device === 'celular')} onClick={() => { setDevice('celular'); setShow(60) }}>Celular</button>
          <button className={chip(device === 'pc-fraco')} onClick={() => { setDevice('pc-fraco'); setShow(60) }}>PC fraco</button>
        </div>
      )}
      {list.length
        ? <>
            <div className={GRID}>{list.slice(0, show).map(g => <Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav} />)}</div>
            {show < list.length && (
              <div className="text-center mt-5">
                <button onClick={() => setShow(n => n + 60)}
                  className="rounded-full bg-white/[.07] border border-white/12 hover:border-[#22E6A0]/60 font-extrabold px-7 py-2.5 transition-colors">
                  Mostrar mais jogos
                </button>
              </div>
            )}
          </>
        : ctx.catalogState !== 'loading' && (
          <div className="rounded-[22px] bg-[#141B2D] border border-white/[.08] p-8 text-center">
            <p className="text-xl font-extrabold">{all.length ? 'Nenhum jogo neste filtro' : 'Novos jogos em breve'}</p>
            <p className="text-slate-400 mt-2">{all.length ? 'Tente o filtro “Todos”.' : 'Ainda não há jogos validados nesta categoria. Enquanto isso, veja os destaques da página inicial.'}</p>
            <Link to="/" className="inline-block mt-4 rounded-full bg-[#22E6A0] text-black font-extrabold px-5 py-2.5">Ver jogos em destaque</Link>
          </div>
        )}
      {cat.body?.length ? (
        <section className="mt-8 rounded-[22px] bg-[#141B2D] border border-white/[.08] p-5 sm:p-6" aria-label={'Sobre ' + cat.label.toLowerCase()}>
          <h2 className="font-extrabold text-lg mb-2.5">{categoryAnchor(slug)} no Joga no Clique</h2>
          {cat.body.map((p, i) => <p key={i} className="text-slate-300 leading-relaxed mb-3 last:mb-0">{p}</p>)}
        </section>
      ) : null}
      {guidesForCategory(slug).length > 0 && (
        <nav aria-label="Guias relacionados" className="mt-8">
          <h2 className="font-extrabold text-lg mb-2.5">Guias para escolher o que jogar</h2>
          <div className="flex flex-wrap gap-2">
            {guidesForCategory(slug).map(g => (
              <Link key={g.slug} to={'/guias/' + g.slug} onClick={() => track('guia_clique', { guia: g.slug, origem: 'categoria:' + slug })}
                className="rounded-full bg-white/[.06] border border-white/10 px-3.5 py-2 min-h-11 inline-flex items-center gap-1.5 text-sm font-bold hover:border-[#22E6A0]/60 transition-colors">
                <BookOpen className="w-4 h-4 text-[#22E6A0]" /> {g.title}
              </Link>
            ))}
          </div>
        </nav>
      )}
      <section className="mt-8 max-w-3xl" aria-label="Perguntas frequentes">
        <h2 className="font-extrabold text-lg mb-2.5">Perguntas frequentes</h2>
        {(cat.faq?.length ? cat.faq : [
          { q: cat.label + ' são grátis?', a: 'Sim, todos os jogos desta categoria são gratuitos, sem baixar e sem cadastro, direto no navegador.' },
          { q: 'Dá para jogar no celular?', a: 'Sim. Use o filtro Celular nesta página para ver só os jogos compatíveis com toque, ou o filtro PC fraco para aparelhos mais simples.' },
        ]).map(f => (
          <div key={f.q} className="mb-4">
            <h3 className="font-extrabold text-slate-100">{f.q}</h3>
            <p className="text-slate-400 leading-relaxed mt-1">{f.a}</p>
          </div>
        ))}
      </section>
      <nav aria-label="Categorias relacionadas" className="mt-8">
        <h2 className="font-extrabold text-lg mb-2.5">Explore também</h2>
        <div className="flex flex-wrap gap-2">
          {[...new Set([...relatedCategories(slug),
            ...categories.filter(c => c.collection && c.slug !== slug).map(c => c.slug)])].slice(0, 10).map(s => (
            <Link key={s} to={'/categoria/' + s}
              className="rounded-full bg-white/[.06] border border-white/10 px-3.5 py-2 min-h-11 inline-flex items-center text-sm font-bold hover:border-[#22E6A0]/60 transition-colors">{categoryAnchor(s)}</Link>
          ))}
        </div>
      </nav>
    </>
  )
}

function ListPage({ title, games: gs, empty, icon, path = '/favoritos', ...ctx }: Ctx) {
  useEffect(() => setMeta(title + ' — Joga no Clique', title + ' no Joga no Clique.', path, true), [])
  const isHistory = icon === 'history'
  return (
    <>
      <h1 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight mb-5">
        <span className={`grid place-items-center w-11 h-11 rounded-2xl border ${isHistory ? 'bg-sky-500/15 border-sky-400/30' : 'bg-pink-500/15 border-pink-400/30'}`}>
          {isHistory
            ? <History className="w-6 h-6 text-sky-300" />
            : <Heart className="w-6 h-6 text-pink-400 fill-pink-400" />}
        </span>{title}
      </h1>
      {gs.length
        ? <div className={GRID}>{gs.map((g: GameLight) => <Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav} />)}</div>
        : <p className="text-slate-300">{empty}</p>}
    </>
  )
}

function GamePage({ slug, ...ctx }: Ctx) {
  const light = (ctx.visible as GameLight[]).find(x => x.slug === slug)
  const customGame = (ctx.custom as Game[]).find(x => x.slug === slug)
  useEffect(() => { ctx.ensureDetails() }, [])
  const detail: GameDetail | undefined = ctx.details?.[slug] || (customGame ? {
    descriptionPt: customGame.descriptionPt, instructionsPt: customGame.instructionsPt,
    embedUrl: customGame.embedUrl, width: customGame.width, height: customGame.height,
    tags: customGame.tags, embedHttpStatus: 0, thumbHttpStatus: 0, validatedAt: '',
    tipsPt: customGame.tipsPt, faqPt: customGame.faqPt,
  } : undefined)
  const g = light ? { ...light, descriptionPt: detail?.descriptionPt || '', instructionsPt: detail?.instructionsPt || '', embedUrl: detail?.embedUrl || '', tipsPt: detail?.tipsPt, faqPt: detail?.faqPt } : undefined
  const [playing, setPlaying] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [frameLoaded, setFrameLoaded] = useState(false)
  const [copied, setCopied] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('Não carrega')
  const [reportSent, setReportSent] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)
  // Tela cheia robusta: pseudo-fullscreen (overlay fixed) sempre ativo como
  // base — é o caminho principal no iPhone/iOS Safari, que não suporta
  // Fullscreen API em elementos (só em <video>). Onde a API nativa existe
  // (desktop/Android), ela é tentada por cima do overlay.
  const [pseudoFs, setPseudoFs] = useState(false)
  const [nativeFs, setNativeFs] = useState(false)
  const nativeActiveRef = useRef(false)
  const isFs = pseudoFs || nativeFs
  useEffect(() => { setPlaying(false); setStarting(false); setError(false); setFrameLoaded(false); setPseudoFs(false) }, [slug])
  // Bloqueia o scroll da página enquanto o overlay está aberto.
  useEffect(() => {
    if (!pseudoFs) return
    const html = document.documentElement, body = document.body
    html.style.overflow = 'hidden'; body.style.overflow = 'hidden'; body.style.overscrollBehavior = 'none'
    return () => { html.style.overflow = ''; body.style.overflow = ''; body.style.overscrollBehavior = '' }
  }, [pseudoFs])
  // Sincroniza com a API nativa: sair do fullscreen nativo (Esc/gesto do
  // sistema) também fecha o overlay.
  useEffect(() => {
    const onChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null }
      const el = document.fullscreenElement || doc.webkitFullscreenElement || null
      const active = !!el && el === frameRef.current
      setNativeFs(active)
      if (active) nativeActiveRef.current = true
      else if (nativeActiveRef.current) { nativeActiveRef.current = false; setPseudoFs(false) }
    }
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('webkitfullscreenchange', onChange)
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      document.removeEventListener('webkitfullscreenchange', onChange)
    }
  }, [])
  const unlockOrientation = () => { try { (screen.orientation as any)?.unlock?.() } catch {} }
  const exitFullscreen = () => {
    setPseudoFs(false); unlockOrientation()
    const doc = document as Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void }
    try {
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
      else if (doc.webkitFullscreenElement) doc.webkitExitFullscreen?.()
    } catch {}
  }
  // Esc fecha o overlay (no nativo, o próprio browser trata e sincroniza acima).
  useEffect(() => {
    if (!pseudoFs) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') exitFullscreen() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pseudoFs])
  // Ao sair da página do jogo, nunca deixar fullscreen/orientação presos.
  useEffect(() => () => {
    unlockOrientation()
    try { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}) } catch {}
  }, [])
  useEffect(() => {
    if (!playing) return
    let since = Date.now()
    const flush = () => { const sec = Math.round((Date.now() - since) / 1000); since = Date.now(); if (sec > 0) ctx.addPlaySeconds(slug, sec) }
    const t = setInterval(flush, 15000)
    return () => { clearInterval(t); flush() }
  }, [playing, slug])
  useEffect(() => {
    if (!playing || frameLoaded) return
    const t = setTimeout(() => setError(true), 25000)
    return () => clearTimeout(t)
  }, [playing, frameLoaded, reloadKey])
  useEffect(() => {
    if (g) setMeta(g.title.length <= 38 ? `${g.title} — Jogar Online Grátis Sem Baixar | Joga no Clique` : `${g.title} — Jogar Online Grátis | Joga no Clique`,
      `Jogue ${g.title} online grátis sem baixar. ${g.descriptionPt}`.slice(0, 300), '/jogo/' + g.slug)
  }, [slug])
  if (!g) return ctx.catalogState === 'loading'
    ? <p className="text-slate-400 font-semibold" aria-live="polite">Carregando jogo…</p>
    : <NotFound />
  const similar = curatedFirst((ctx.visible as GameLight[]).filter(x => x.slug !== g.slug && x.categories.some(c => g.categories.includes(c) && !['melhores-jogos','jogos-leves'].includes(c)))).slice(0, 10)
  const shareUrl = SITE_URL + '/jogo/' + g.slug
  const start = async () => {
    // details.json (embedUrl) carrega async: tocar antes de chegar NÃO é
    // jogo indisponível — aguardar e só então decidir.
    let embedUrl = g.embedUrl
    if (!embedUrl) {
      setStarting(true)
      try { embedUrl = (await ctx.ensureDetails())?.[slug]?.embedUrl || '' } catch { embedUrl = '' }
      setStarting(false)
    }
    if (!embedUrl || !isAllowedEmbed(embedUrl)) { setError(true); return }
    ctx.onPlay(g); setError(false); setFrameLoaded(false); setPlaying(true)
  }
  const restart = () => { setError(false); setFrameLoaded(false); setReloadKey(k => k + 1); if (!playing) start() }
  const fullscreen = () => {
    if (isFs) { exitFullscreen(); return }
    if (!playing) start()
    // 1) Overlay pseudo-fullscreen já: garante tela cheia em qualquer
    //    aparelho, incluindo iPhone Safari.
    setPseudoFs(true)
    // 2) Tenta a API nativa por cima (desktop/Android); se falhar ou não
    //    existir, o overlay continua — nunca fica sem tela cheia.
    const el = frameRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null
    if (!el) return
    const lockLandscape = () => {
      try { (screen.orientation as any)?.lock?.('landscape')?.catch?.(() => {}) } catch {}
    }
    try {
      if (el.requestFullscreen) {
        el.requestFullscreen().then(lockLandscape).catch(() => { /* overlay já cobre */ })
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen(); lockLandscape()
      }
    } catch { /* overlay já cobre */ }
  }
  const fav = ctx.favs.includes(g.slug)
  const actionBtn = 'inline-flex items-center gap-2 rounded-full bg-white/[.06] border border-white/10 hover:border-violet-400/50 px-4 py-2.5 font-bold text-sm transition-colors'
  return (
    <article>
      <nav className="flex items-center gap-1.5 text-sm font-semibold text-slate-400 mb-3" aria-label="Trilha">
        <Link to="/" className="hover:text-[#22E6A0]">Início</Link>
        <ChevronRight className="w-4 h-4 text-slate-600" />
        <Link to={'/categoria/' + g.categories[0]} className="hover:text-[#22E6A0]">{categoryLabel(g.categories[0])}</Link>
        <ChevronRight className="w-4 h-4 text-slate-600" />
        <span className="text-slate-200 truncate">{g.title}</span>
      </nav>
      {g.editorRank && <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/15 border border-amber-300/40 text-amber-200 text-xs font-extrabold px-3 py-1 mb-2.5"><Crown className="w-3.5 h-3.5" /> Escolha do editor • Seleção da casa #{g.editorRank}</p>}
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">{g.title}</h1>
      <div ref={frameRef} className={`game-stage relative rounded-[24px] overflow-hidden bg-black border border-white/12 aspect-video max-h-[78vh] w-full shadow-2xl shadow-black/60${pseudoFs ? ' game-pseudo-fullscreen' : ''}`}>
        {isFs && (
          <button onClick={exitFullscreen} aria-label="Sair da tela cheia"
            className="game-fs-close absolute z-50 grid place-items-center w-11 h-11 rounded-full bg-black/65 border border-white/25 text-white backdrop-blur hover:bg-black/85 transition-colors">
            <X className="w-5 h-5" />
          </button>
        )}
        {pseudoFs && (
          <p className="game-rotate-hint absolute z-40 left-1/2 -translate-x-1/2 rounded-full bg-black/65 border border-white/20 px-4 py-2 text-xs font-bold text-white backdrop-blur pointer-events-none whitespace-nowrap">
            Vire o celular para jogar melhor
          </p>
        )}
        {!playing && (
          <>
            <img src={g.thumbUrl} alt={'Imagem do jogo ' + g.title} width="512" height="384" fetchPriority="high" decoding="async" draggable={false}
              className="absolute inset-0 w-full h-full object-cover opacity-75 pointer-events-none select-none" />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent pointer-events-none" />
            <button type="button" onClick={start} aria-label={'Jogar ' + g.title + ' agora'} aria-busy={starting}
              className="group absolute inset-0 z-10 grid place-items-center cursor-pointer touch-manipulation">
              <span className="text-center">
                <span className="mx-auto grid place-items-center w-20 h-20 rounded-full bg-[#22E6A0] shadow-[0_18px_44px_-10px_rgba(34,230,160,.9)] group-hover:scale-110 transition-transform">
                  <Play className="w-9 h-9 text-black fill-black ml-1" />
                </span>
                <span className="block mt-4 text-xl font-extrabold tracking-tight">{starting ? 'CARREGANDO…' : 'JOGAR AGORA'}</span>
                <span className="text-sm font-medium text-slate-300">Grátis • sem baixar</span>
              </span>
            </button>
          </>
        )}
        {playing && !error && (
          <iframe key={reloadKey} src={g.embedUrl} title={g.title} className="absolute inset-0 w-full h-full border-0" allowFullScreen
            allow="autoplay; fullscreen; gamepad; pointer-lock; accelerometer; gyroscope; encrypted-media; picture-in-picture"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-pointer-lock allow-modals allow-orientation-lock"
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => setFrameLoaded(true)}
            onError={() => setError(true)} />
        )}
        {playing && !frameLoaded && !error && (
          <div className="absolute inset-0 grid place-items-center bg-black/60 pointer-events-none" aria-live="polite">
            <p className="font-bold text-slate-200 animate-pulse">Carregando jogo…</p>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center bg-[#090D18]">
            <div>
              <p className="text-xl font-extrabold">Este jogo está indisponível no momento</p>
              <p className="text-slate-400 mt-2">Tente novamente ou escolha um jogo semelhante abaixo.</p>
              <button className="mt-4 rounded-full bg-[#7C3AED] px-5 py-2.5 font-bold hover:brightness-110 transition"
                onClick={restart}>Tentar de novo</button>
            </div>
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2 mt-4">
        <button onClick={fullscreen} className={actionBtn} aria-pressed={isFs}>
          {isFs ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          {isFs ? 'Sair da tela cheia' : 'Tela cheia'}
        </button>
        <button onClick={restart} className={actionBtn} aria-label="Reiniciar jogo"><RotateCcw className="w-4 h-4" /> Reiniciar</button>
        <button onClick={() => ctx.toggleFav(g.slug)} className={actionBtn}>
          <Heart className={`w-4 h-4 ${fav ? 'text-pink-400 fill-pink-400' : ''}`} /> {fav ? 'Favoritado' : 'Favoritar'}
        </button>
        <a className="inline-flex items-center gap-2 rounded-full bg-[#25d366] text-black px-4 py-2.5 font-bold text-sm hover:brightness-110 transition"
          target="_blank" rel="noreferrer" onClick={() => track('compartilhamento', { jogo: g.slug, metodo: 'whatsapp' })}
          href={`https://wa.me/?text=${encodeURIComponent('Joga ' + g.title + ' grátis no Joga no Clique: ' + shareUrl)}`}>
          <MessageCircle className="w-4 h-4" /> WhatsApp
        </a>
        <button className={actionBtn} onClick={() => { navigator.clipboard?.writeText(shareUrl); setCopied(true); track('compartilhamento', { jogo: g.slug, metodo: 'copiar_link' }) }}>
          {copied ? <Check className="w-4 h-4 text-[#22E6A0]" /> : <Link2 className="w-4 h-4" />}
          {copied ? 'Link copiado' : 'Copiar link'}
        </button>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-400 ml-1">
          <Share2 className="w-4 h-4" /> Compartilhe com amigos
        </span>
        <button onClick={() => setReportOpen(o => !o)} className={actionBtn} aria-expanded={reportOpen}>
          <Flag className="w-4 h-4" /> Denunciar problema
        </button>
      </div>
      {reportOpen && (
        <div className="mt-3 rounded-2xl bg-[#141B2D] border border-white/[.08] p-4 max-w-xl fade-in">
          {reportSent
            ? <p className="font-semibold text-[#22E6A0]">Denúncia registrada neste aparelho. Obrigado por avisar!</p>
            : <>
                <label className="block text-sm font-bold mb-2" htmlFor="report-reason">Qual é o problema com este jogo?</label>
                <div className="flex flex-wrap gap-2">
                  <select id="report-reason" value={reportReason} onChange={e => setReportReason(e.target.value)}
                    className="rounded-full bg-[#1B2440] border border-white/10 px-3.5 py-2 text-sm font-bold outline-none">
                    <option>Não carrega</option><option>Trava ou fecha</option><option>Sem som</option>
                    <option>Controles não funcionam</option><option>Conteúdo inadequado</option><option>Outro</option>
                  </select>
                  <button className="rounded-full bg-[#7C3AED] font-extrabold text-sm px-5 py-2 hover:brightness-110 transition"
                    onClick={() => {
                      ctx.setReports((r: any[]) => [{ slug: g.slug, title: g.title, reason: reportReason, at: new Date().toISOString() }, ...r])
                      track('denuncia_jogo', { jogo: g.slug, motivo: reportReason }); setReportSent(true)
                    }}>Enviar denúncia</button>
                </div>
                <p className="text-xs text-slate-500 mt-2">Sem backend por enquanto: a denúncia fica registrada neste aparelho e visível no painel administrativo local.</p>
              </>}
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-4 mt-7">
        <section className="rounded-[24px] bg-[#141B2D] border border-white/[.08] p-5 sm:p-6">
          <h2 className="text-lg font-extrabold tracking-tight mb-2.5">Sobre o jogo</h2>
          <p className="text-slate-300 leading-relaxed">{g.descriptionPt || 'Carregando descrição…'}</p>
          <div className="flex flex-wrap gap-2 mt-4">
            {g.categories.map((c: string) => (
              <Link key={c} to={'/categoria/' + c}
                className="rounded-full bg-violet-500/12 border border-violet-400/25 px-3 py-1 text-xs font-bold text-violet-200 hover:border-[#22E6A0]/60 transition-colors">
                {categoryLabel(c)}
              </Link>
            ))}
          </div>
        </section>
        <section className="rounded-[24px] bg-[#141B2D] border border-white/[.08] p-5 sm:p-6">
          <h2 className="text-lg font-extrabold tracking-tight mb-2.5">Como jogar</h2>
          <p className="text-slate-300 leading-relaxed">{g.instructionsPt || 'Carregando instruções…'}</p>
          <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-400">
            <Gamepad2 className="w-4.5 h-4.5 text-[#22E6A0]" /> Funciona no celular e no computador, sem baixar nada.
          </p>
        </section>
      </div>
      {(g.tipsPt?.length || g.faqPt?.length) ? (
        <div className="grid md:grid-cols-2 gap-4 mt-4">
          {g.tipsPt?.length ? (
            <section className="rounded-[24px] bg-[#141B2D] border border-white/[.08] p-5 sm:p-6">
              <h2 className="text-lg font-extrabold tracking-tight mb-2.5 flex items-center gap-2"><Lightbulb className="w-5 h-5 text-[#22E6A0]" /> Dicas para jogar melhor</h2>
              <ul className="space-y-2 text-slate-300 leading-relaxed list-disc pl-5">
                {g.tipsPt.map(t => <li key={t}>{t}</li>)}
              </ul>
            </section>
          ) : null}
          {g.faqPt?.length ? (
            <section className="rounded-[24px] bg-[#141B2D] border border-white/[.08] p-5 sm:p-6">
              <h2 className="text-lg font-extrabold tracking-tight mb-2.5">Perguntas frequentes</h2>
              <div className="space-y-3.5">
                {g.faqPt.map(f => (
                  <div key={f.q}><h3 className="font-bold text-slate-100">{f.q}</h3>
                  <p className="text-slate-300 leading-relaxed mt-0.5">{f.a}</p></div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : null}
      <div className="mt-10"><Section title="Jogos semelhantes" icon={Shapes} games={similar} ctx={ctx} /></div>
      {guidesForCategories(g.categories).length > 0 && (
        <nav aria-label="Guias relacionados" className="mt-2 mb-7">
          <h2 className="font-extrabold text-lg mb-2.5">Guias para escolher o próximo jogo</h2>
          <div className="flex flex-wrap gap-2">
            {guidesForCategories(g.categories).map(guia => (
              <Link key={guia.slug} to={'/guias/' + guia.slug} onClick={() => track('guia_clique', { guia: guia.slug, origem: 'jogo:' + g.slug })}
                className="rounded-full bg-white/[.06] border border-white/10 px-3.5 py-2 min-h-11 inline-flex items-center gap-1.5 text-sm font-bold hover:border-[#22E6A0]/60 transition-colors">
                <BookOpen className="w-4 h-4 text-[#22E6A0]" /> {guia.title}
              </Link>
            ))}
          </div>
        </nav>
      )}
      <nav aria-label="Categorias relacionadas" className="mt-2 mb-7">
        <h2 className="font-extrabold text-lg mb-2.5">Explore também</h2>
        <div className="flex flex-wrap gap-2">
          {[...new Set([...g.categories, ...g.categories.flatMap((c: string) => relatedCategories(c))])].slice(0, 10).map(s => (
            <Link key={s} to={'/categoria/' + s}
              className="rounded-full bg-white/[.06] border border-white/10 px-3.5 py-2 min-h-11 inline-flex items-center text-sm font-bold hover:border-[#22E6A0]/60 transition-colors">{categoryAnchor(s)}</Link>
          ))}
        </div>
      </nav>
      <AdSlot position="pagina-jogo" />
    </article>
  )
}


function VidaCraquePage(ctx: Ctx) {
  useEffect(() => {
    setMeta('Vida de Craque: Simulador de Carreira de Jogador Online Grátis | Joga no Clique',
      'Jogue Vida de Craque online grátis: simulador de carreira, vida de jogador e jogo de atleta de futebol — da várzea à final. Futebol virtual sem baixar, no celular ou PC.', '/jogo/vida-de-craque')
    const ld = document.createElement('script')
    ld.type = 'application/ld+json'; ld.id = 'vida-craque-jsonld'
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': [
      { '@type': 'VideoGame', name: 'Vida de Craque', alternateName: ['Simulador de carreira de jogador', 'Vida de jogador de futebol', 'Jogo de futebol de carreira', 'Jogo de vida de jogador', 'Simulador de vida de jogador', 'Carreira de jogador de futebol', 'Jogo de atleta de futebol', 'Futebol virtual de carreira', 'Vida de atleta', 'Jogo de estrela do futebol'],
        url: SITE_URL + '/jogo/vida-de-craque/', image: SITE_URL + '/icon-512.png',
        description: 'Simulador de carreira de jogador de futebol online grátis: da várzea à final do campeonato, jogo original do Joga no Clique.',
        genre: ['Futebol', 'Simulador de carreira', 'Esporte', 'Futebol virtual', 'Vida de atleta'], gamePlatform: ['Web browser', 'Mobile'], inLanguage: 'pt-BR',
        author: { '@type': 'Organization', name: 'Joga no Clique', url: SITE_URL + '/' },
        publisher: { '@type': 'Organization', name: 'Joga no Clique', url: SITE_URL + '/' },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL', availability: 'https://schema.org/InStock' } },
    ] })
    document.head.appendChild(ld)
    return () => { ld.remove() }
  }, [])
  const related = curatedFirst(gamesIn('futebol', ctx.visible as GameLight[])).slice(0, 10)
  const faq = [
    ['O que é o Vida de Craque?', 'É o jogo original do Joga no Clique: um simulador de carreira de jogador de futebol em que você vive a jornada da várzea até a final do campeonato, fase a fase.'],
    ['Vida de Craque é grátis?', 'Sim. É gratuito, sem baixar e sem cadastro, direto no navegador do celular ou do computador.'],
    ['Como funciona a carreira no jogo?', 'Você começa no terrão da várzea e avança de fase fazendo gols: com 3 ou mais gols em 5 chutes, sobe para a próxima etapa rumo à final.'],
    ['Como avanço de fase?', 'Faça pelo menos 3 gols em 5 chutes para subir da várzea até a final do campeonato.'],
    ['Funciona no celular?', 'Sim, toque na tela para chutar. No computador, clique ou pressione Espaço.'],
    ['Precisa baixar ou fazer cadastro?', 'Não. É só abrir a página e jogar; o recorde fica salvo neste aparelho.'],
    ['É um jogo de vida de jogador?', 'Sim. Você vive a trajetória de um atleta de futebol: começa na várzea, decide nos pênaltis e avança fase a fase até a final do campeonato.'],
    ['É um jogo de futebol virtual?', 'Sim, é futebol virtual direto no navegador: sem baixar, sem instalar e sem cadastro, no celular ou no computador.'],
    ['Dá para virar estrela do futebol no jogo?', 'É esse o caminho da carreira: vencer as fases, superar o goleiro e chegar à final para se consagrar craque.'],
    ['Serve para quem procura jogo de atleta ou carreira profissional?', 'Sim. Quem busca jogo de atleta, carreira de jogador profissional ou simulador de vida de atleta encontra aqui a jornada completa em partidas rápidas.'],
  ]
  const buscas: [string, string][] = [
    ['Simulador de carreira de jogador', '/guias/simulador-de-carreira-de-jogador-online'],
    ['Vida de jogador de futebol online', '/guias/vida-de-jogador-de-futebol-online'],
    ['Jogo de futebol virtual e de atleta', '/guias/jogo-de-futebol-virtual'],
    ['Jogos de futebol online grátis', '/categoria/futebol'],
    ['Jogos de pênaltis', '/categoria/penaltis'],
    ['Guia de jogos de futebol', '/guias/jogos-de-futebol-online-gratis'],
    ['Jogos de esporte', '/categoria/esportes'],
    ['Futebol para dois jogadores', '/categoria/jogos-de-futebol-2-jogadores'],
  ]
  return (
    <article>
      <nav className="flex items-center gap-1.5 text-sm font-semibold text-slate-400 mb-3" aria-label="Trilha">
        <Link to="/" className="hover:text-[#22E6A0]">Início</Link><ChevronRight className="w-4 h-4" />
        <Link to="/categoria/futebol" className="hover:text-[#22E6A0]">Jogos de Futebol</Link><ChevronRight className="w-4 h-4" />
        <span className="text-slate-200">Vida de Craque</span>
      </nav>
      <p className="text-xs font-extrabold uppercase tracking-wider text-[#22E6A0]">Jogo original do Joga no Clique • Simulador de carreira • Vida de jogador</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 mb-2">Vida de Craque: simulador de carreira de jogador</h1>
      <p className="text-slate-300 max-w-3xl mb-5 leading-relaxed">
        Já imaginou viver a <strong className="text-slate-100">vida de um jogador de futebol profissional</strong>? No <strong className="text-slate-100">Vida de Craque</strong>, o
        jogo de futebol de carreira original do Joga no Clique, você começa no terrão da várzea e só para na final do campeonato.
        Em cada fase são 5 cobranças: mire no alvo verde, trave a força dentro da zona verde e fuja das mãos do goleiro.
        É um simulador de vida de jogador direto ao ponto — grátis, sem baixar e sem cadastro, no celular ou no computador.
      </p>
      <VidaDeCraque />
      <div className="grid md:grid-cols-2 gap-4 mt-7">
        <section className="rounded-[24px] bg-[#141B2D] border border-white/[.08] p-5 sm:p-6">
          <h2 className="text-lg font-extrabold mb-2.5">Como jogar o simulador de carreira</h2>
          <ol className="list-decimal pl-5 space-y-1.5 text-slate-300 leading-relaxed">
            <li>Observe o alvo verde no gol e o goleiro se mexendo.</li>
            <li>Toque na tela (ou Espaço) quando a barra de força estiver na zona verde.</li>
            <li>Força fraca ou forte demais erra; se o goleiro estiver no alvo, ele defende.</li>
            <li>3 ou mais gols em 5 chutes sobem você de fase, da várzea rumo à final.</li>
          </ol>
          <div className="flex flex-wrap gap-2 mt-4">{['Simulador de carreira','Vida de jogador','Jogo de atleta','Futebol virtual','Carreira profissional','Estrela do futebol','Pênaltis','Jogo original','Para celular','Sem baixar'].map(t => <span key={t} className="rounded-full bg-violet-500/12 border border-violet-400/25 px-3 py-1 text-xs font-bold text-violet-200">{t}</span>)}</div>
        </section>
        <section className="rounded-[24px] bg-[#141B2D] border border-white/[.08] p-5 sm:p-6">
          <h2 className="text-lg font-extrabold mb-2.5">A jornada: da várzea à final</h2>
          <p className="text-slate-300 leading-relaxed">
            Todo craque começa em algum lugar — e aqui o começo é a várzea, com a torcida colada no alambrado.
            A cada fase vencida, a pressão aumenta: goleiro mais esperto, alvo mais disputado e a final do campeonato cada vez mais perto.
            Quem procura um <strong className="text-slate-100">jogo de vida de jogador</strong> ou um <strong className="text-slate-100">simulador de futebol de carreira</strong> para
            jogar rapidinho no navegador encontra no Vida de Craque a emoção da decisão sem instalar nada.
            Seu recorde fica salvo neste aparelho: volte e tente superar a própria carreira.
          </p>
          <p className="text-slate-300 leading-relaxed mt-3">
            Também é para quem procura <strong className="text-slate-100">jogo de atleta</strong>, <strong className="text-slate-100">futebol virtual</strong> ou
            o caminho até virar <strong className="text-slate-100">estrela do futebol</strong>: a vida de atleta em cobranças decisivas,
            sem download e em partidas rápidas que cabem em qualquer pausa.
          </p>
          <button onClick={() => ctx.toggleFav('vida-de-craque')} className="inline-flex items-center gap-2 mt-4 rounded-full bg-white/[.06] border border-white/10 px-4 py-2.5 font-bold text-sm">
            <Heart className={`w-4 h-4 ${ctx.favs.includes('vida-de-craque') ? 'text-pink-400 fill-pink-400' : ''}`} /> Favoritar Vida de Craque
          </button>
        </section>
      </div>
      <section className="rounded-[24px] bg-[#141B2D] border border-white/[.08] p-5 sm:p-6 mt-4 max-w-4xl">
        <h2 className="text-lg font-extrabold mb-3">Perguntas frequentes sobre o Vida de Craque</h2>
        {faq.map(([q,a]) => <div key={q} className="mb-3.5"><h3 className="font-bold">{q}</h3><p className="text-slate-300 mt-0.5 leading-relaxed">{a}</p></div>)}
      </section>
      <nav className="mt-7" aria-label="Buscas relacionadas">
        <h2 className="text-lg font-extrabold mb-3">Quem procura também joga</h2>
        <div className="flex flex-wrap gap-2">
          {buscas.map(([label, to]) => (
            <Link key={to + label} to={to} className="rounded-full bg-white/[.06] border border-white/10 px-3.5 py-2 min-h-11 inline-flex items-center text-sm font-bold hover:border-[#22E6A0]/60 transition-colors">{label}</Link>
          ))}
        </div>
      </nav>
      <div className="mt-10"><Section title="Mais jogos de futebol" icon={Trophy} games={related} ctx={ctx} link="/categoria/futebol" /></div>
    </article>
  )
}

function ProfilePage(ctx: Ctx) {
  const p: PlayerProfile = ctx.profile
  const [name, setName] = useState(p.name)
  const [saved, setSaved] = useState(false)
  const [msg, setMsg] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  useEffect(() => setMeta('Meu Perfil — Joga no Clique', 'Seus dados de jogador salvos neste aparelho.', '/perfil', true), [])
  useEffect(() => setName(p.name), [p.name])
  const bySlug = (slug: string) => (ctx.visible as GameLight[]).find(g => g.slug === slug)
  const favGames = p.favorites.map(bySlug).filter(Boolean) as GameLight[]
  const recentGames = p.recent.map(bySlug).filter(Boolean) as GameLight[]
  const topGames = Object.entries(p.stats).filter(([, v]) => v.plays > 0)
    .sort((a, b) => b[1].plays - a[1].plays || b[1].seconds - a[1].seconds).slice(0, 8)
  const topCats = Object.entries(p.categoryPlays).sort((a, b) => b[1] - a[1]).slice(0, 6)
  const saveName = () => {
    ctx.updateProfile((prev: PlayerProfile) => ({ ...prev, name: name.trim().slice(0, 40) }))
    setSaved(true); setTimeout(() => setSaved(false), 2000)
  }
  const exportBackup = () => {
    const blob = new Blob([JSON.stringify({ app: 'joganoclique', exportedAt: new Date().toISOString(), profile: p }, null, 2)],
      { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'joga-no-clique-perfil.json'
    a.click(); URL.revokeObjectURL(a.href)
    setMsg('Backup exportado. Guarde o arquivo para restaurar neste ou em outro aparelho.')
  }
  const importBackup = async (f: File) => {
    try {
      const data = JSON.parse(await f.text())
      const imported = normalizeProfile(data?.profile ?? data)
      if (!imported) throw new Error('formato')
      ctx.updateProfile(() => imported)
      setMsg('Backup importado com sucesso: favoritos, histórico e estatísticas restaurados.')
    } catch { setMsg('Não foi possível importar: arquivo inválido. Use um backup exportado pelo Joga no Clique.') }
  }
  const deleteAll = () => {
    ctx.updateProfile((prev: PlayerProfile) => ({
      ...prev, name: '', favorites: [], recent: [], stats: {}, categoryPlays: {}, searches: [], playDays: {}, dailyGameDays: [],
    }))
    setConfirmDelete(false); setMsg('Dados apagados deste aparelho.')
  }
  const stat = (label: string, value: string) => (
    <div className="rounded-2xl bg-[#141B2D] border border-white/[.08] px-4 py-3.5">
      <p className="text-2xl font-extrabold tracking-tight">{value}</p>
      <p className="text-[13px] font-semibold text-slate-400 mt-0.5">{label}</p>
    </div>
  )
  const btn = 'inline-flex items-center gap-2 rounded-full bg-white/[.06] border border-white/10 hover:border-violet-400/50 px-4 py-2.5 font-bold text-sm transition-colors'
  return (
    <>
      <h1 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight mb-2">
        <span className="grid place-items-center w-11 h-11 rounded-2xl bg-[#22E6A0]/15 border border-[#22E6A0]/30">
          <UserRound className="w-6 h-6 text-[#22E6A0]" />
        </span>Meu perfil
      </h1>
      <p className="text-slate-400 text-sm mb-5 max-w-2xl">
        Seus dados ficam <strong className="text-slate-200">salvos neste aparelho</strong> e são gravados
        automaticamente ao jogar, favoritar e pesquisar — mesmo fechando o navegador.
        Sincronizar entre aparelhos exige uma conta (ainda não disponível; use o backup abaixo para transferir).
        O progresso dentro de cada jogo é guardado pelo próprio jogo no navegador, quando ele suporta.
      </p>

      <section className="rounded-[22px] bg-[#141B2D] border border-violet-400/25 p-5 mb-5 max-w-2xl">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid place-items-center w-11 h-11 shrink-0 rounded-2xl bg-[#22E6A0]/15 border border-[#22E6A0]/30">
            <Smartphone className="w-5.5 h-5.5 text-[#22E6A0]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-extrabold leading-snug">Jogue em tela cheia de verdade</p>
            <p className="text-sm text-slate-400 leading-snug mt-0.5">
              {ctx.standalone
                ? 'Você já está usando o Joga no Clique como app, sem a barra do navegador.'
                : 'Instale o Joga no Clique e abra pelo ícone: sem a barra do navegador, só o jogo.'}
            </p>
          </div>
          {!ctx.standalone && (
            <button onClick={ctx.openInstallGuide}
              className="flex items-center gap-2 rounded-full bg-[#22E6A0] text-black font-extrabold px-5 py-2.5 hover:brightness-110 transition">
              <Download className="w-4.5 h-4.5" /> Instalar app
            </button>
          )}
        </div>
      </section>

      <section className="rounded-[22px] bg-[#141B2D] border border-white/[.08] p-5 mb-5 max-w-2xl">
        <label htmlFor="player-name" className="block font-extrabold mb-2">Nome do jogador</label>
        <div className="flex flex-wrap gap-2">
          <input id="player-name" value={name} maxLength={40} placeholder="Seu nome ou apelido"
            onChange={e => setName(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') saveName() }}
            className="search-input flex-1 min-w-[200px] h-11 rounded-full bg-white/[.06] border border-white/10 px-4 text-[16px] outline-none placeholder:text-slate-400" />
          <button onClick={saveName}
            className="rounded-full bg-[#22E6A0] text-black font-extrabold px-5 h-11 hover:brightness-110 transition">
            {saved ? 'Salvo!' : 'Salvar'}
          </button>
        </div>
        {p.name && <p className="text-sm text-slate-400 mt-2.5">Olá, <strong className="text-[#22E6A0]">{p.name}</strong>! Bom jogo.</p>}
      </section>

      {(() => { const daily = (ctx.visible as GameLight[]).find(g => g.slug === jogoDoDiaSlug(ctx.visible)); const done = p.dailyGameDays.includes(dayKey())
        return daily ? (
          <section className="rounded-[22px] bg-[#141B2D] border border-[#22E6A0]/30 p-5 mb-5 max-w-3xl" aria-label="Jogo do dia">
            <div className="flex flex-wrap items-center gap-4">
              <img src={daily.thumbUrl} alt="" width="128" height="96" loading="lazy" decoding="async" className="w-28 aspect-[4/3] rounded-xl object-cover" />
              <div className="flex-1 min-w-[200px]">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#22E6A0]">Jogo do dia {done ? '• já jogou hoje ✓' : '• ainda não jogou hoje'}</p>
                <p className="text-xl font-extrabold mt-1">{daily.title}</p>
                <p className="text-sm text-slate-400 mt-0.5">Sequência atual: {currentStreak(p)} {currentStreak(p) === 1 ? 'dia' : 'dias'} • recorde: {bestStreak(p)}</p>
              </div>
              <Link to={'/jogo/' + daily.slug} className="inline-flex items-center gap-2 rounded-full bg-[#22E6A0] text-black font-extrabold px-5 py-2.5 min-h-11 hover:brightness-110 transition">
                <Play className="w-4 h-4 fill-black" /> {done ? 'Jogar de novo' : 'Jogar agora'}
              </Link>
            </div>
          </section>
        ) : null })()}
      <section className="rounded-[22px] bg-[#141B2D] border border-white/[.08] p-5 mb-5 max-w-3xl" aria-label="Conquistas e desafios">
        <h2 className="flex items-center gap-2 font-extrabold text-lg mb-1">
          <Award className="w-5 h-5 text-amber-300" /> Conquistas
          <span className="text-sm font-bold text-slate-400">{achievements(p).filter(a => a.done).length}/{achievements(p).length}</span>
        </h2>
        <p className="text-sm text-slate-400 mb-4 flex items-center gap-1.5">
          <CalendarCheck className="w-4 h-4 text-[#22E6A0]" />
          Sequência atual: <strong className="text-slate-100">{currentStreak(p)} {currentStreak(p) === 1 ? 'dia' : 'dias'}</strong>
          <span aria-hidden="true">•</span> Recorde: {bestStreak(p)} {bestStreak(p) === 1 ? 'dia' : 'dias'}
          <span aria-hidden="true">•</span> Jogo do Dia: {p.dailyGameDays.length} {p.dailyGameDays.length === 1 ? 'dia' : 'dias'}
        </p>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {achievements(p).map(a => (
            <div key={a.id} className={`rounded-2xl border px-4 py-3 ${a.done ? 'bg-[#22E6A0]/10 border-[#22E6A0]/35' : 'bg-white/[.03] border-white/[.08]'}`}>
              <p className="font-extrabold flex items-center justify-between gap-2">{a.title}
                <span className={`text-xs font-extrabold ${a.done ? 'text-[#22E6A0]' : 'text-slate-400'}`}>{a.done ? 'CONQUISTADA ✓' : `${a.current}/${a.target}`}</span></p>
              <p className="text-[13px] text-slate-400 mt-0.5">{a.desc}</p>
              <div className="h-1.5 rounded-full bg-white/10 mt-2 overflow-hidden" role="progressbar" aria-valuenow={a.current} aria-valuemax={a.target} aria-label={a.title}>
                <div className="h-full rounded-full bg-[#22E6A0]" style={{ width: `${Math.round(a.current / a.target * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
        <h3 className="font-extrabold mt-5 mb-2">Desafios desta semana</h3>
        <ul className="space-y-2">
          {weeklyChallenge(p).map(c => (
            <li key={c.title} className="flex items-center gap-3 text-sm">
              <span className={`grid place-items-center w-6 h-6 rounded-full border shrink-0 ${c.done ? 'bg-[#22E6A0] text-black border-[#22E6A0]' : 'border-white/20 text-slate-400'}`}>{c.done ? <Check className="w-4 h-4" /> : null}</span>
              <span className="flex-1 font-semibold text-slate-200">{c.title}</span>
              <span className="font-extrabold text-slate-400">{c.current}/{c.target}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-slate-500 mt-3">Tudo calculado com os seus dados reais neste aparelho — sem conta e sem números inventados.</p>
      </section>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-7 max-w-3xl">
        {stat('Partidas iniciadas', String(totalPlays(p)))}
        {stat('Tempo jogando', formatDuration(totalSeconds(p)))}
        {stat('Favoritos', String(p.favorites.length))}
        {stat('Jogos no histórico', String(p.recent.length))}
      </div>

      {recentGames.length > 0 && <Section title="Continue jogando" icon={History} games={recentGames.slice(0, 10)} ctx={ctx} />}
      {favGames.length > 0
        ? <Section title="Meus favoritos" icon={Heart} games={favGames.slice(0, 12)} ctx={ctx} link="/favoritos" />
        : <p className="text-slate-400 text-sm mb-7">Você ainda não favoritou nenhum jogo. Toque no coração de um jogo para ele aparecer aqui.</p>}

      {(topGames.length > 0 || topCats.length > 0) && (
        <div className="grid md:grid-cols-2 gap-4 mb-7 max-w-4xl">
          {topGames.length > 0 && (
            <section className="rounded-[22px] bg-[#141B2D] border border-white/[.08] p-5">
              <h2 className="font-extrabold text-lg mb-3">Seu ranking pessoal</h2>
              <ul className="space-y-2.5">
                {topGames.map(([slug, v], idx) => {
                  const g = bySlug(slug)
                  return (
                    <li key={slug} className="flex items-center gap-3">
                      <span className="font-extrabold text-[#22E6A0] w-6 text-center shrink-0">{idx + 1}º</span>
                      {g && <img src={g.thumbUrl} alt="" width="64" height="48" loading="lazy" decoding="async" className="w-14 h-10 rounded-lg object-cover shrink-0" />}
                      <span className="min-w-0 flex-1">
                        {g
                          ? <Link to={'/jogo/' + slug} className="block font-bold truncate hover:text-[#22E6A0]">{g.title}</Link>
                          : <span className="block font-bold truncate">{slug}</span>}
                        <span className="block text-xs font-semibold text-slate-400">
                          {v.plays} {v.plays === 1 ? 'partida' : 'partidas'} • {formatDuration(v.seconds)} • última vez {formatWhen(v.lastPlayedAt)}
                        </span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
          {topCats.length > 0 && (
            <section className="rounded-[22px] bg-[#141B2D] border border-white/[.08] p-5">
              <h2 className="font-extrabold text-lg mb-3">Suas categorias preferidas</h2>
              <div className="flex flex-wrap gap-2">
                {topCats.map(([c, n]) => (
                  <Link key={c} to={'/categoria/' + c}
                    className="rounded-full bg-violet-500/12 border border-violet-400/25 px-3.5 py-1.5 text-sm font-bold text-violet-200 hover:border-[#22E6A0]/60 transition-colors">
                    {categoryLabel(c)} • {n}
                  </Link>
                ))}
              </div>
              {p.searches.length > 0 && (
                <>
                  <h3 className="font-extrabold mt-5 mb-2">Pesquisas recentes</h3>
                  <div className="flex flex-wrap gap-2">
                    {p.searches.slice(0, 8).map(s => (
                      <button key={s.term} onClick={() => { ctx.setQuery(s.term); go('/') }}
                        className="rounded-full bg-white/[.06] border border-white/10 px-3 py-1 text-[13px] font-semibold text-slate-300 hover:border-violet-400/50 transition-colors">
                        {s.term}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </section>
          )}
        </div>
      )}

      <section className="rounded-[22px] bg-[#141B2D] border border-white/[.08] p-5 max-w-2xl">
        <h2 className="font-extrabold text-lg mb-1.5">Backup dos seus dados</h2>
        <p className="text-sm text-slate-400 mb-4">
          Exporte um arquivo com nome, favoritos, histórico e estatísticas para guardar ou
          levar para outro aparelho. Importar substitui os dados atuais deste aparelho.
        </p>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportBackup} className={btn}><Download className="w-4 h-4 text-[#22E6A0]" /> Exportar backup</button>
          <button onClick={() => fileRef.current?.click()} className={btn}><Upload className="w-4 h-4 text-sky-300" /> Importar backup</button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" aria-label="Arquivo de backup"
            onChange={e => { const f = e.target.files?.[0]; if (f) importBackup(f); e.target.value = '' }} />
          {!confirmDelete
            ? <button onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-2 rounded-full bg-white/[.06] border border-white/10 hover:border-red-400/60 hover:text-red-300 px-4 py-2.5 font-bold text-sm transition-colors">
                <Trash2 className="w-4 h-4" /> Apagar meus dados
              </button>
            : <>
                <button onClick={deleteAll}
                  className="inline-flex items-center gap-2 rounded-full bg-red-500 text-white px-4 py-2.5 font-extrabold text-sm hover:brightness-110 transition">
                  Confirmar apagar tudo
                </button>
                <button onClick={() => setConfirmDelete(false)} className={btn}>Cancelar</button>
              </>}
        </div>
        {msg && <p className="text-sm font-semibold text-[#22E6A0] mt-3" aria-live="polite">{msg}</p>}
      </section>
    </>
  )
}

// ---- Guias editoriais (/guias/): conteúdo original + jogos reais ----
function GuidesIndexPage(ctx: Ctx) {
  useEffect(() => setMeta('Guias de Jogos Online Grátis — Joga no Clique',
    'Guias do Joga no Clique: melhores jogos de carros para celular, dois jogadores no mesmo teclado, PC fraco, maquiagem, terror e mais. Clicou, jogou, se divertiu.', '/guias/'), [])
  return (
    <div>
      <nav aria-label="Trilha" className="text-sm font-semibold text-slate-400 mb-3">
        <Link to="/" className="hover:text-[#22E6A0]">Início</Link> <ChevronRight className="inline w-4 h-4 -mt-0.5" /> <span className="text-slate-200">Guias de jogos</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">Guias de jogos online grátis</h1>
      <p className="text-slate-300 leading-relaxed max-w-3xl mb-7">
        Não sabe o que jogar? Os guias do <strong className="text-slate-100">Joga no Clique</strong> juntam
        texto direto ao ponto com listas reais de jogos de cada tema — todos grátis, sem baixar.
        Clicou, jogou, se divertiu.
      </p>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {guides.map((g, gi) => {
          const first = guideGames(g, ctx.visible, 1)[0]
          return (
            <article key={g.slug} className="rounded-[22px] overflow-hidden bg-[#141B2D] border border-white/[.08] hover:border-[#22E6A0]/50 transition-colors">
              <Link to={'/guias/' + g.slug} onClick={() => track('guia_clique', { guia: g.slug, origem: 'indice' })} ariaLabel={'Ler guia: ' + g.title}>
                {first && <img src={first.thumbUrl} alt="" width="512" height="384" loading={gi < 2 ? 'eager' : 'lazy'} fetchPriority={gi === 0 ? 'high' : undefined} decoding="async" className="w-full aspect-[16/9] object-cover" />}
                <span className="block p-5">
                  <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#22E6A0]"><BookOpen className="w-4 h-4" /> Guia</span>
                  <span className="block text-xl font-extrabold tracking-tight mt-1.5">{g.title}</span>
                  <span className="block text-sm text-slate-400 leading-relaxed mt-1.5">{g.intro.slice(0, 140)}…</span>
                </span>
              </Link>
            </article>
          )
        })}
      </div>
    </div>
  )
}

function GuidePage({ slug, ...ctx }: Ctx) {
  const guide = guides.find(g => g.slug === slug)
  useEffect(() => {
    if (guide) setMeta(guide.metaTitle, guide.description, '/guias/' + guide.slug + '/')
  }, [slug])
  if (!guide) return <NotFound />
  const list = guideGames(guide, ctx.visible, 24)
  const others = relatedGuides(guide, 6)
  return (
    <article className="max-w-5xl">
      <nav aria-label="Trilha" className="text-sm font-semibold text-slate-400 mb-3">
        <Link to="/" className="hover:text-[#22E6A0]">Início</Link> <ChevronRight className="inline w-4 h-4 -mt-0.5" />{' '}
        <Link to="/guias" className="hover:text-[#22E6A0]">Guias</Link> <ChevronRight className="inline w-4 h-4 -mt-0.5" />{' '}
        <span className="text-slate-200">{guide.title}</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">{guide.title}</h1>
      <p className="text-slate-300 leading-relaxed text-[17px] max-w-3xl">{guide.intro}</p>
      {guide.slug === 'simulador-de-carreira-de-jogador-online' && (
        <section className="mt-6 rounded-[22px] border border-[#22E6A0]/40 bg-gradient-to-r from-[#0b3d24] to-[#141B2D] p-5 sm:p-6" aria-label="Vida de Craque">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#22E6A0]">Jogo original do Joga no Clique</p>
          <h2 className="text-2xl font-extrabold tracking-tight mt-1">Vida de Craque: viva a carreira de jogador</h2>
          <p className="text-slate-300 mt-1.5 max-w-2xl leading-relaxed">Da várzea à final do campeonato, sem baixar e sem cadastro. É o nosso simulador de vida de jogador de futebol — entre e comece sua carreira agora.</p>
          <Link to="/jogo/vida-de-craque" className="inline-flex items-center gap-2 mt-4 rounded-full bg-[#22E6A0] text-black font-extrabold px-5 py-2.5 hover:brightness-110 transition"><Play className="w-5 h-5 fill-black" /> Jogar Vida de Craque grátis</Link>
        </section>
      )}
      <h2 className="text-2xl font-extrabold tracking-tight mt-9 mb-3">Jogos recomendados</h2>
      <p className="text-slate-400 text-sm mb-4">Seleção real do catálogo, Escolhas do editor primeiro. Toque num jogo para jogar agora, grátis e sem baixar.</p>
      <div className={GRID} onClickCapture={() => track('guia_clique_jogo', { guia: guide.slug })}>
        {list.map((g, i) => <Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav} eager={i === 0} />)}
      </div>
      {guide.sections.map(sec => (
        <section key={sec.h} className="max-w-3xl mt-9">
          <h2 className="text-2xl font-extrabold tracking-tight mb-2.5">{sec.h}</h2>
          <p className="text-slate-300 leading-relaxed">{sec.p}</p>
        </section>
      ))}
      <section className="max-w-3xl mt-9 rounded-[22px] bg-[#141B2D] border border-white/[.08] p-5 sm:p-6">
        <h2 className="text-xl font-extrabold tracking-tight mb-3">Dicas rápidas</h2>
        <ul className="space-y-2">
          {guide.tips.map(t => (
            <li key={t} className="flex gap-2.5 text-slate-300 leading-relaxed">
              <Check className="w-5 h-5 text-[#22E6A0] shrink-0 mt-0.5" /> {t}
            </li>
          ))}
        </ul>
      </section>
      <section className="max-w-3xl mt-9">
        <h2 className="text-2xl font-extrabold tracking-tight mb-3">Perguntas frequentes</h2>
        {guide.faq.map(f => (
          <div key={f.q} className="mb-4">
            <h3 className="font-extrabold text-slate-100">{f.q}</h3>
            <p className="text-slate-400 leading-relaxed mt-1">{f.a}</p>
          </div>
        ))}
      </section>
      <nav className="mt-9" aria-label="Categorias relacionadas">
        <h2 className="text-xl font-extrabold tracking-tight mb-3">Explore também</h2>
        <div className="flex flex-wrap gap-2">
          {[...guide.categories, ...guide.related].filter((v, i, a) => a.indexOf(v) === i).map(c => (
            <Link key={c} to={'/categoria/' + c} onClick={() => track('guia_clique_categoria', { guia: guide.slug, categoria: c })}
              className="rounded-full bg-white/[.06] border border-white/10 px-3.5 py-2 min-h-11 inline-flex items-center text-sm font-bold hover:border-[#22E6A0]/60 transition-colors">
              {categoryAnchor(c)}
            </Link>
          ))}
        </div>
      </nav>
      <nav className="mt-9" aria-label="Guias relacionados">
        <h2 className="text-xl font-extrabold tracking-tight mb-3">Guias relacionados</h2>
        <div className="flex flex-wrap gap-2">
          {others.map(g => (
            <Link key={g.slug} to={'/guias/' + g.slug} onClick={() => track('guia_clique', { guia: g.slug, origem: guide.slug })}
              className="rounded-full bg-white/[.06] border border-white/10 px-3.5 py-2 min-h-11 inline-flex items-center gap-1.5 text-sm font-bold hover:border-[#22E6A0]/60 transition-colors">
              <BookOpen className="w-4 h-4 text-[#22E6A0]" /> {g.title}
            </Link>
          ))}
        </div>
      </nav>
    </article>
  )
}


function NotFound() {
  useEffect(() => setMeta('Página não encontrada — Joga no Clique', 'Página não encontrada.', '/', true), [])
  return (
    <div className="text-center py-16 px-4">
      <p className="text-7xl font-extrabold tracking-tight text-[#7C3AED]" aria-hidden="true">404</p>
      <Gamepad2 className="w-12 h-12 mx-auto text-violet-300 mt-3" />
      <h1 className="text-3xl font-extrabold tracking-tight mt-4">Página não encontrada</h1>
      <p className="text-slate-400 mt-2 max-w-md mx-auto">O jogo ou a página que você procura não existe ou foi removido. Volte para a página inicial e continue jogando.</p>
      <div className="flex flex-wrap justify-center gap-3 mt-6">
        <Link to="/" className="rounded-full bg-[#22E6A0] text-black font-extrabold px-6 py-3">Voltar aos jogos</Link>
        <Link to="/categoria/corrida" className="rounded-full bg-white/[.07] border border-white/12 font-extrabold px-6 py-3">Jogos de corrida</Link>
      </div>
    </div>
  )
}

function StaticPage({ path }: { path: string }) {
  const pages: Record<string, [string, string[]]> = {
    '/sobre': ['Sobre o Joga no Clique', ['O Joga no Clique (joganoclique.top) é um portal brasileiro de jogos online gratuitos. Clicou, jogou, se divertiu: sem baixar, sem instalar e sem cadastro, direto no navegador do celular ou do computador.', 'São milhares de jogos reais organizados por categoria — carros, futebol, corrida, motos, ação, maquiagem, moda, terror, zumbis e muito mais — e uma Seleção da casa com as Escolhas do editor: curadoria de qualidade para você encontrar um jogo bom em segundos. Quem joga no telefone encontra uma seleção de jogos para celular; quem tem computador antigo, jogos leves para PC fraco.', 'Você pode favoritar jogos, continuar de onde parou, acompanhar conquistas e jogar o Jogo do dia, tudo salvo no seu aparelho. Instalando o site como aplicativo, ele abre em tela cheia, como um app da loja.', 'Os jogos são fornecidos pela GameMonetize e por seus desenvolvedores, incorporados por embed oficial com anúncios e créditos do fornecedor preservados. O portal não hospeda nem redistribui os arquivos dos jogos.']],
    '/contato': ['Contato', ['Para falar com a equipe do Joga no Clique (joganoclique.top), use os canais oficiais do portal. Não envie senhas ou dados sensíveis.', 'Se você é desenvolvedor ou detentor de direitos e quer tratar de um jogo do catálogo, identifique o jogo e a sua relação com ele na mensagem.']],
    '/privacidade': ['Política de Privacidade', ['Coletamos apenas os dados necessários para operar o portal. Favoritos, histórico e cliques de jogo desta prévia ficam no seu navegador (localStorage).', 'Quando o Google Analytics for conectado, com o seu consentimento, dados de audiência serão tratados conforme a política do Google. Anúncios dentro dos jogos são de responsabilidade do fornecedor do jogo (GameMonetize) e de suas redes.', 'Você pode recusar cookies não essenciais no banner de consentimento e limpar os dados locais nas configurações do navegador.']],
    '/cookies': ['Política de Cookies', ['Usamos armazenamento local para favoritos, jogos recentes e sua escolha de consentimento. Cookies de audiência e publicidade só são ativados após consentimento e quando os serviços correspondentes estiverem conectados.', 'Jogos incorporados de terceiros podem definir os próprios cookies conforme as políticas do fornecedor.']],
    '/direitos-autorais': ['Direitos Autorais', ['Os jogos exibidos no Joga no Clique pertencem aos seus respectivos desenvolvedores e são incorporados por embed oficial da GameMonetize, com anúncios e créditos do fornecedor preservados. O portal não hospeda nem redistribui os arquivos dos jogos.', 'A marca Joga no Clique, o logotipo e os textos originais do portal pertencem ao seu proprietário. Nomes de jogos e marcas de terceiros citados no catálogo pertencem aos seus detentores e são usados apenas para identificar os jogos.', 'Se você é detentor de direitos e acredita que algum conteúdo viola seus direitos, entre em contato identificando o jogo e a sua relação com ele para análise e remoção, se cabível.']],
    '/termos': ['Termos de Uso', ['Ao usar o Joga no Clique, você concorda em jogar apenas para fins pessoais e não comerciais, sem tentar copiar, redistribuir ou contornar anúncios e proteções dos jogos.', 'Os jogos pertencem aos seus desenvolvedores e são disponibilizados por embed oficial. A disponibilidade de cada jogo pode mudar sem aviso.']],
  }
  const isShare = path === '/compartilhar'
  const [title, paras] = isShare
    ? ['Compartilhe o Joga no Clique', ['Conhece alguém que adora jogar? Envie o Joga no Clique: jogos online grátis, sem baixar, no celular ou no computador. Clicou, jogou, se divertiu.']]
    : pages[path]
  const [copied, setCopied] = useState(false)
  useEffect(() => setMeta(title + ' — Joga no Clique', paras[0].slice(0, 200), path), [path])
  const shareText = '🎮 Joga no Clique — jogos online grátis, sem baixar! Corrida, futebol, ação, maquiagem e muito mais, no celular ou no computador. Clicou, jogou, se divertiu: ' + SITE_URL
  return (
    <article className="max-w-3xl">
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-5">{title}</h1>
      {paras.map((p, i) => <p key={i} className="text-slate-300 mb-4 leading-relaxed">{p}</p>)}
      {(isShare || path === '/sobre') && (
        <nav className="flex flex-wrap gap-2 mt-2" aria-label="Categorias em destaque">
          {PRIORITY_CATEGORIES.slice(0, 8).map(s => (
            <Link key={s} to={'/categoria/' + s}
              className="rounded-full bg-white/[.06] border border-white/10 px-3.5 py-2 min-h-11 inline-flex items-center text-sm font-bold hover:border-[#22E6A0]/60 transition-colors">
              {categoryAnchor(s)}
            </Link>
          ))}
        </nav>
      )}
      {isShare && (
        <section className="rounded-[22px] bg-[#141B2D] border border-white/[.08] p-5 mt-6">
          <h2 className="font-extrabold text-lg mb-2">Texto pronto para enviar</h2>
          <p className="rounded-2xl bg-white/[.04] border border-white/10 p-4 text-slate-200 leading-relaxed">{shareText}</p>
          <div className="flex flex-wrap gap-2 mt-4">
            <a className="inline-flex items-center gap-2 rounded-full bg-[#25d366] text-black px-5 py-2.5 font-extrabold text-sm hover:brightness-110 transition"
              target="_blank" rel="noreferrer" onClick={() => track('compartilhamento', { metodo: 'whatsapp_portal' })}
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}>
              <MessageCircle className="w-4 h-4" /> Enviar no WhatsApp
            </a>
            <button className="inline-flex items-center gap-2 rounded-full bg-white/[.06] border border-white/10 hover:border-violet-400/50 px-5 py-2.5 font-bold text-sm transition-colors"
              onClick={() => { navigator.clipboard?.writeText(shareText); setCopied(true); track('compartilhamento', { metodo: 'copiar_texto_portal' }) }}>
              {copied ? <Check className="w-4 h-4 text-[#22E6A0]" /> : <Link2 className="w-4 h-4" />}
              {copied ? 'Texto copiado' : 'Copiar texto'}
            </button>
            <Link to="/categoria/melhores-jogos" className="inline-flex items-center gap-2 rounded-full bg-[#7C3AED] px-5 py-2.5 font-extrabold text-sm hover:brightness-110 transition">
              <Crown className="w-4 h-4" /> Ver a Seleção da casa
            </Link>
          </div>
        </section>
      )}
    </article>
  )
}

function Admin(ctx: Ctx) {
  useEffect(() => setMeta('Admin — Joga no Clique', 'Painel administrativo.', '/admin', true), [])
  useEffect(() => { ctx.ensureDetails() }, [])
  const [q, setQ] = useState('')
  const [form, setForm] = useState({ title: '', embedUrl: '', thumbUrl: '', category: 'acao' })
  const [msg, setMsg] = useState('')
  const [sessionStart] = useState(Date.now())
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(t) }, [])
  const totalPlays = Object.values(ctx.plays as Record<string, number>).reduce((a, b) => a + b, 0)
  const most = [...ctx.all].sort((a: GameLight, b: GameLight) => (ctx.plays[b.slug] || 0) - (ctx.plays[a.slug] || 0))
    .filter((g: GameLight) => (ctx.plays[g.slug] || 0) > 0).slice(0, 5)
  const catPlays: Record<string, number> = {}
  ctx.all.forEach((g: GameLight) => g.categories.forEach(c => catPlays[c] = (catPlays[c] || 0) + (ctx.plays[g.slug] || 0)))
  const topCats = Object.entries(catPlays).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const list = ctx.all.filter((g: GameLight) => g.title.toLowerCase().includes(q.toLowerCase()))
  const addGame = () => {
    if (!form.title || !isAllowedEmbed(form.embedUrl)) { setMsg('Informe o título e uma URL de embed oficial GameMonetize (html5.gamemonetize.co).'); return }
    const slug = form.title.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')
    if (ctx.all.some((g: Game) => g.slug === slug)) { setMsg('Já existe um jogo com esse slug.'); return }
    ctx.setCustom((c: Game[]) => [{
      id: 'local-' + Date.now(), slug, title: form.title, descriptionPt: 'Jogo adicionado pelo administrador.', descriptionOriginal: '',
      instructionsPt: 'Use os controles indicados dentro do jogo.', instructionsOriginal: '', source: 'gamemonetize', sourceCategory: 'Manual', tags: [],
      categories: [form.category], embedUrl: form.embedUrl, thumbUrl: form.thumbUrl, width: 960, height: 540, status: 'approved', featured: false,
      feedOrder: 9999, validatedAt: '', embedHttpStatus: 0, thumbHttpStatus: 0,
    }, ...c])
    setMsg('Jogo adicionado ao catálogo local desta prévia.')
    setForm({ title: '', embedUrl: '', thumbUrl: '', category: 'acao' })
  }
  const stat = (label: string, value: React.ReactNode, source: string) => (
    <div className="rounded-2xl bg-[#141B2D] border border-white/[.08] p-4">
      <p className="text-sm font-semibold text-slate-400">{label}</p>
      <p className="text-2xl font-extrabold mt-1">{value}</p>
      <p className="text-xs text-slate-500 mt-1">Fonte: {source}</p>
    </div>
  )
  const panel = 'rounded-[24px] bg-[#141B2D] border border-white/[.08] p-5 sm:p-6'
  const input = 'rounded-xl bg-white/[.06] border border-white/10 px-3.5 py-2.5 outline-none focus:border-violet-400/70 placeholder:text-slate-400'
  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight">Painel Administrativo</h1>
      <p className="text-slate-400 mt-2 mb-6 max-w-3xl">Prévia local — sem senha no código e sem estatísticas inventadas. Em produção, proteger com autenticação do dono (ex.: Supabase Auth ou Cloudflare Access + D1, planos gratuitos) antes de expor esta rota.</p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {stat('Visitantes hoje / 7d / 30d / total', '—', 'Google Analytics 4 (ver atalhos abaixo; sem dados inventados)')}
        {stat('Jogos disponíveis', ctx.visible.length + ' / ' + ctx.all.length, 'catálogo local')}
        {stat('Partidas iniciadas', totalPlays, 'cliques em Jogar neste navegador')}
        {stat('Tempo nesta sessão', Math.floor((Date.now() - sessionStart) / 1000) + 's', 'relógio local da prévia')}
        {stat('Jogos indisponíveis', ctx.disabled.length, 'desativados pelo admin local')}
        {stat('Denúncias de problemas', ctx.reports.length, 'denúncias registradas neste aparelho')}
        {stat('Novos no catálogo', ctx.all.filter((g: GameLight) => isNewGame(g)).length, 'últimos adicionados (feedOrder)')}
        {stat('Categorias com jogos', categories.filter(c => gamesIn(c.slug, ctx.visible).length).length + ' / ' + categories.length, 'catálogo local')}
      </div>
      <section className={`${panel} mb-6`}>
        <h2 className="font-extrabold text-lg mb-2">Medição e indexação (fontes oficiais)</h2>
        <p className="text-slate-400 text-sm mb-4">Números reais de audiência e Google vivem nestas ferramentas — este painel local não inventa estatísticas. Eventos GA4 ativos (com consentimento): page_view, inicio_jogo, favorito, pesquisa, categoria, compartilhamento, surpreenda_me, denuncia_jogo, instalar_app, guia_visto, guia_clique, guia_clique_jogo, guia_clique_categoria.</p>
        <div className="flex flex-wrap gap-2">
          <a className="rounded-full bg-[#22E6A0] text-black font-extrabold px-5 py-2.5 text-sm hover:brightness-110 transition" target="_blank" rel="noreferrer"
            href="https://search.google.com/search-console?resource_id=sc-domain%3Ajoganoclique.top">Search Console</a>
          <a className="rounded-full bg-white/[.07] border border-white/12 font-extrabold px-5 py-2.5 text-sm hover:border-[#22E6A0]/60 transition-colors" target="_blank" rel="noreferrer"
            href="https://analytics.google.com/">Google Analytics 4</a>
          <a className="rounded-full bg-white/[.07] border border-white/12 font-extrabold px-5 py-2.5 text-sm hover:border-[#22E6A0]/60 transition-colors" target="_blank" rel="noreferrer"
            href={SITE_URL + '/sitemap.xml'}>Sitemap</a>
          <a className="rounded-full bg-white/[.07] border border-white/12 font-extrabold px-5 py-2.5 text-sm hover:border-[#22E6A0]/60 transition-colors" target="_blank" rel="noreferrer"
            href={SITE_URL + '/robots.txt'}>robots.txt</a>
        </div>
      </section>
      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <section className={panel}>
          <h2 className="font-extrabold text-lg mb-3">Mais acessados (neste navegador)</h2>
          {most.length
            ? most.map((g: GameLight) => <p key={g.slug} className="flex justify-between py-1.5 text-slate-200"><span>{g.title}</span><b>{ctx.plays[g.slug]} partidas</b></p>)
            : <p className="text-slate-400">Nenhuma partida registrada ainda neste navegador.</p>}
        </section>
        <section className={panel}>
          <h2 className="font-extrabold text-lg mb-3">Categorias populares (neste navegador)</h2>
          {topCats.length
            ? topCats.map(([c, n]) => <p key={c} className="flex justify-between py-1.5 text-slate-200"><span>{categoryLabel(c)}</span><b>{n} partidas</b></p>)
            : <p className="text-slate-400">Sem dados locais ainda. Visitantes e permanência reais virão do GA4/Search Console.</p>}
        </section>
      </div>
      <section className={`${panel} mb-6`}>
        <h2 className="font-extrabold text-lg mb-3">Jogos com problemas denunciados</h2>
        {ctx.reports.length
          ? ctx.reports.map((r: any, i: number) => (
              <p key={i} className="flex flex-wrap justify-between gap-2 py-1.5 text-slate-200">
                <span><b>{r.title}</b> — {r.reason}</span>
                <span className="text-xs text-slate-500">{new Date(r.at).toLocaleString('pt-BR')}</span>
              </p>))
          : <p className="text-slate-400">Nenhuma denúncia registrada neste aparelho. Denúncias dos visitantes exigem backend (ainda não conectado).</p>}
      </section>
      <section className={`${panel} mb-6`}>
        <h2 className="font-extrabold text-lg mb-4">Adicionar jogo (catálogo local da prévia)</h2>
        <div className="grid sm:grid-cols-2 gap-2.5">
          <input className={input} placeholder="Título" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <input className={input} placeholder="URL oficial do embed GameMonetize" value={form.embedUrl} onChange={e => setForm({ ...form, embedUrl: e.target.value })} />
          <input className={input} placeholder="URL da imagem" value={form.thumbUrl} onChange={e => setForm({ ...form, thumbUrl: e.target.value })} />
          <select className={`${input} bg-[#1B2440]`} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
            {categories.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
          </select>
        </div>
        <button className="mt-4 rounded-full bg-[#22E6A0] text-black font-extrabold px-5 py-2.5 hover:brightness-110 transition" onClick={addGame}>Adicionar jogo</button>
        {msg && <p className="mt-3 text-sm font-semibold text-violet-200">{msg}</p>}
      </section>
      <section className={panel}>
        <h2 className="font-extrabold text-lg mb-4">Gerenciar catálogo</h2>
        <input className={`${input} w-full mb-3`} placeholder="Buscar no catálogo…" value={q} onChange={e => setQ(e.target.value)} />
        <p className="text-xs text-slate-500 mb-2">Mostrando {Math.min(60, list.length)} de {list.length} jogos — refine a busca para encontrar um jogo específico.</p>
        <div className="divide-y divide-white/[.07]">
          {list.slice(0, 60).map((g: GameLight) => (
            <div key={g.slug} className="py-3 flex flex-wrap items-center gap-3">
              <img src={g.thumbUrl} alt="" width="64" height="48" loading="lazy" decoding="async" className="w-16 h-12 rounded-lg object-cover" />
              <span className="flex-1 min-w-40">
                <b className="block">{g.title}</b>
                <span className="text-xs text-slate-400">{g.categories.map(categoryLabel).join(' • ')} • embed HTTP {ctx.details?.[g.slug]?.embedHttpStatus || 'não validado'}</span>
              </span>
              <select aria-label={'Categoria principal de ' + g.title} value={g.categories[0]}
                className="rounded-full bg-[#1B2440] border border-white/10 px-3 py-1.5 text-sm font-bold outline-none"
                onChange={e => ctx.setCatOverrides((o: Record<string, string>) => ({ ...o, [g.slug]: e.target.value }))}>
                {categories.map(c => <option key={c.slug} value={c.slug}>{shortLabel(c.label)}</option>)}
              </select>
              <button className="rounded-full bg-white/[.07] border border-white/10 px-3.5 py-1.5 text-sm font-bold hover:border-violet-400/50 transition-colors"
                onClick={() => ctx.setFeaturedExtra((f: string[]) => f.includes(g.slug) ? f.filter(s => s !== g.slug) : [...f, g.slug])}>
                {g.featured || ctx.featuredExtra.includes(g.slug) ? 'Em destaque' : 'Destacar'}
              </button>
              <button className="rounded-full bg-white/[.07] border border-white/10 px-3.5 py-1.5 text-sm font-bold hover:border-violet-400/50 transition-colors"
                onClick={() => ctx.setDisabled((d: string[]) => d.includes(g.slug) ? d.filter(s => s !== g.slug) : [...d, g.slug])}>
                {ctx.disabled.includes(g.slug) ? 'Ativar' : 'Desativar'}
              </button>
              {g.id.startsWith('local-') && (
                <button className="rounded-full bg-red-500/85 px-3.5 py-1.5 text-sm font-bold"
                  onClick={() => ctx.setCustom((c: Game[]) => c.filter(x => x.slug !== g.slug))}>Remover</button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
