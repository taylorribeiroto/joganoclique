import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Baby, Bike, Box, Brain, Brush, Car, Check, ChevronRight, Clock, Compass, Construction,
  Crosshair, Crown, Flag, Flame, Gamepad2, Globe, Hammer, Heart, History,
  Home as HomeIcon, Joystick, LayoutGrid, Lightbulb, Link2, Maximize, Menu, MessageCircle,
  MonitorCog, MousePointerClick, PanelLeftClose, PanelLeftOpen, Play, Puzzle, Rocket, RotateCcw, Search, Share2, Shapes, Spade,
  Shirt, Sparkles, Star, Swords, Target, Trophy, Users, Volleyball, X, Zap, type LucideIcon,
} from 'lucide-react'
import { games as catalog, categories, categoryLabel, FAMOUS_SLUGS, gamesIn, isAllowedEmbed, SITE_URL, type Game } from './catalog'

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
const ls = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem('jnc:' + k); return v ? JSON.parse(v) : d } catch { return d } },
  set(k: string, v: unknown) { try { localStorage.setItem('jnc:' + k, JSON.stringify(v)) } catch {} },
}
function route() { return location.pathname.replace(BASE, '') || '/' }
function go(path: string) { history.pushState({}, '', BASE + path); dispatchEvent(new PopStateEvent('popstate')); scrollTo({ top: 0 }) }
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
const norm = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
// "Novo" honesto: últimos 20 jogos adicionados ao catálogo (maior feedOrder).
const MAX_FEED_ORDER = Math.max(...catalog.map(g => g.feedOrder))
const isNewGame = (g: Game) => g.feedOrder > MAX_FEED_ORDER - 20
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
  let c = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
  if (!c) { c = document.createElement('link'); c.rel = 'canonical'; document.head.appendChild(c) }
  c.href = SITE_URL + path
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  carros: Car, motos: Bike, corrida: Flag, futebol: Trophy, esportes: Volleyball,
  acao: Swords, aventura: Compass, tiro: Crosshair, estrategia: Target, cartas: Spade,
  memoria: Brain, 'quebra-cabeca': Puzzle, raciocinio: Lightbulb, construcao: Hammer,
  simuladores: MonitorCog, 'jogos-3d': Box, infantis: Baby, maquiagem: Brush, moda: Shirt, 'dois-jogadores': Users,
  multiplayer: Globe, classicos: Joystick,
}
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

export default function App() {
  const [path, setPath] = useState(route())
  const [query, setQuery] = useState('')
  const [menu, setMenu] = useState(false)
  const [searchFocus, setSearchFocus] = useState(0)
  const searchRef = useRef<HTMLInputElement>(null)
  const [favs, setFavs] = useLocal<string[]>('favorites', [])
  const [recent, setRecent] = useLocal<string[]>('recent', [])
  const [plays, setPlays] = useLocal<Record<string, number>>('plays', {})
  const [disabled, setDisabled] = useLocal<string[]>('admin-disabled', [])
  const [featuredExtra, setFeaturedExtra] = useLocal<string[]>('admin-featured', [])
  const [custom, setCustom] = useLocal<Game[]>('admin-custom-games', [])
  const [consent, setConsent] = useLocal<string>('consent', '')
  const [collapsed, setCollapsed] = useLocal<boolean>('sidebar-collapsed', false)
  const [catOverrides, setCatOverrides] = useLocal<Record<string, string>>('admin-categories', {})
  const all = useMemo(() => [...custom, ...catalog].filter(g => g.status === 'approved')
    .map(g => catOverrides[g.slug] ? { ...g, categories: [catOverrides[g.slug], ...g.categories.filter(c => c !== catOverrides[g.slug])] } : g),
  [custom, catOverrides])
  const visible = useMemo(() => all.filter(g => !disabled.includes(g.slug)), [all, disabled])
  useEffect(() => { const f = () => { setPath(route()); setMenu(false) }; addEventListener('popstate', f); return () => removeEventListener('popstate', f) }, [])
  useEffect(() => { if (searchFocus) searchRef.current?.focus() }, [searchFocus])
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
  // evento de pesquisa (debounce, termo com 3+ caracteres)
  useEffect(() => {
    if (query.trim().length < 3) return
    const t = setTimeout(() => track('pesquisa', { search_term: query.trim() }), 800)
    return () => clearTimeout(t)
  }, [query])

  const toggleFav = (slug: string) => {
    const adding = !favs.includes(slug)
    if (adding) track('favorito', { jogo: slug })
    setFavs(f => f.includes(slug) ? f.filter(s => s !== slug) : [slug, ...f])
  }
  const onPlay = (g: Game) => {
    track('inicio_jogo', { jogo: g.slug, titulo: g.title, categoria: g.categories[0] })
    setPlays(p => ({ ...p, [g.slug]: (p[g.slug] || 0) + 1 }))
    setRecent(r => [g.slug, ...r.filter(s => s !== g.slug)].slice(0, 12))
  }
  const ctx = { visible, all, favs, toggleFav, recent, plays, onPlay, query, setQuery, disabled, setDisabled, featuredExtra, setFeaturedExtra, custom, setCustom, catOverrides, setCatOverrides }

  let page: React.ReactNode
  const gameMatch = path.match(/^\/jogo\/([\w-]+)\/?$/)
  const catMatch = path.match(/^\/categoria\/([\w-]+)\/?$/)
  if (path === '/admin') page = <Admin {...ctx} />
  else if (gameMatch) page = <GamePage slug={gameMatch[1]} {...ctx} />
  else if (catMatch) page = <CategoryPage slug={catMatch[1]} {...ctx} />
  else if (['/sobre', '/contato', '/privacidade', '/cookies', '/termos'].includes(path)) page = <StaticPage path={path} />
  else if (path === '/historico') page = <ListPage title="Histórico" icon="history" path="/historico"
    games={recent.map(slug => visible.find(g => g.slug === slug)).filter(Boolean) as Game[]}
    empty="Você ainda não jogou nenhum jogo neste aparelho. Os jogos que você abrir aparecem aqui." {...ctx} />
  else if (path === '/favoritos') page = <ListPage title="Meus Favoritos" games={visible.filter(g => favs.includes(g.slug))}
    empty="Você ainda não favoritou nenhum jogo. Toque no coração de um jogo para ele aparecer aqui." {...ctx} />
  else if (path === '/') page = <Home {...ctx} />
  else page = <NotFound />

  const suggestions = query
    ? visible.filter(g => norm(g.title).includes(norm(query))).slice(0, 6) : []
  const catSuggestions = query
    ? categories.filter(c => norm(c.label).includes(norm(query)) || norm(c.seo).includes(norm(query))).slice(0, 3) : []

  const navLink = (active: boolean) =>
    `flex items-center gap-3 rounded-xl px-3 py-2 text-[14.5px] font-semibold transition-colors ${active
      ? 'bg-violet-500/15 text-white shadow-[inset_2px_0_0_#22E6A0]'
      : 'text-slate-300 hover:bg-white/[.06] hover:text-white'}`

  const sidebar = (mini: boolean) => (
    <nav aria-label="Navegação e categorias" className="space-y-0.5">
      <Link to="/" className={navLink(path === '/')} ariaLabel="Início">
        <HomeIcon className="w-[18px] h-[18px] shrink-0 text-[#22E6A0]" /> {!mini && 'Início'}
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
      {!mini && <p className="px-3 pt-4 pb-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-slate-500">Categorias</p>}
      {mini && <div className="mx-3 my-3 border-t border-white/10" />}
      {categories.map(c => {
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
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#090D18]/85 backdrop-blur-xl border-b border-white/[.07]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 h-16 flex items-center gap-3 sm:gap-5">
          <button aria-label="Abrir categorias" onClick={() => setMenu(true)}
            className="lg:hidden grid place-items-center w-10 h-10 rounded-xl hover:bg-white/[.06] text-slate-200">
            <Menu className="w-6 h-6" />
          </button>
          <Link to="/" className="shrink-0" ariaLabel="Joga no Clique — início"><Logo /></Link>
          <div className="flex-1 relative max-w-xl mx-auto w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400 pointer-events-none" />
            <input ref={searchRef} value={query} aria-label="Buscar jogos"
              onChange={e => { setQuery(e.target.value); if (path !== '/') go('/') }}
              placeholder="Buscar jogos grátis…"
              className="w-full rounded-full bg-white/[.06] border border-white/10 pl-11 pr-10 py-2.5 text-[15px] outline-none transition-colors focus:border-violet-400/70 focus:bg-white/[.08] placeholder:text-slate-500" />
            {query && (
              <button aria-label="Limpar busca" onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                <X className="w-4.5 h-4.5" />
              </button>
            )}
            {query && (
              <div className="absolute inset-x-0 top-full mt-2 rounded-2xl bg-[#141B2D] border border-white/10 shadow-2xl shadow-black/60 overflow-hidden z-50 fade-in">
                {catSuggestions.map(c => {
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
                {suggestions.map(g => (
                  <button key={g.slug} onClick={() => { setQuery(''); go('/jogo/' + g.slug) }}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-violet-500/15 text-left transition-colors">
                    <img src={g.thumbUrl} alt="" width="64" height="48" loading="lazy" className="rounded-lg object-cover w-16 h-12 shrink-0" />
                    <span className="min-w-0">
                      <span className="block font-bold truncate">{g.title}</span>
                      <span className="block text-xs font-semibold text-[#22E6A0]">{categoryLabel(g.categories[0])}</span>
                    </span>
                  </button>
                ))}
                {!suggestions.length && !catSuggestions.length && <p className="px-4 py-3.5 text-slate-300 text-sm">Nenhum jogo encontrado para “{query}”.</p>}
              </div>
            )}
          </div>
          <Link to="/historico" ariaLabel="Histórico de jogos"
            className="hidden md:flex shrink-0 items-center gap-2 rounded-full bg-white/[.06] border border-white/10 hover:border-sky-400/50 px-4 py-2.5 font-bold text-sm transition-colors">
            <History className="w-4.5 h-4.5 text-sky-300" /> Histórico
          </Link>
          <Link to="/favoritos"
            className="hidden sm:flex shrink-0 items-center gap-2 rounded-full bg-white/[.06] border border-white/10 hover:border-pink-400/50 px-4 py-2.5 font-bold text-sm transition-colors">
            <Heart className={`w-4.5 h-4.5 ${favs.length ? 'text-pink-400 fill-pink-400' : 'text-slate-300'}`} /> Favoritos
          </Link>
        </div>
      </header>

      {/* Mobile drawer */}
      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm fade-in" onClick={() => setMenu(false)} />
          <aside className="drawer-in absolute left-0 top-0 bottom-0 w-[280px] max-w-[85vw] bg-[#0D1322] border-r border-white/10 p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <Logo />
              <button aria-label="Fechar categorias" onClick={() => setMenu(false)}
                className="grid place-items-center w-9 h-9 rounded-xl hover:bg-white/[.06]"><X className="w-5 h-5" /></button>
            </div>
            {sidebar(false)}
          </aside>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto flex gap-6 px-3 sm:px-5">
        <aside className={`hidden lg:block shrink-0 py-5 transition-[width] duration-300 ${collapsed ? 'w-[68px]' : 'w-[228px]'}`}>
          <div className="sticky top-[84px]">
            <button onClick={() => setCollapsed(c => !c)} aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
              aria-expanded={!collapsed}
              className="mb-3 flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-slate-400 hover:bg-white/[.06] hover:text-white transition-colors">
              {collapsed ? <PanelLeftOpen className="w-[18px] h-[18px]" /> : <><PanelLeftClose className="w-[18px] h-[18px]" /> Recolher</>}
            </button>
            <div className="max-h-[calc(100vh-150px)] overflow-y-auto no-scrollbar pr-1">{sidebar(collapsed)}</div>
          </div>
        </aside>
        <main id="conteudo" className="flex-1 min-w-0 py-4 sm:py-5 pb-24 lg:pb-8">{page}</main>
      </div>

      <footer className="border-t border-white/[.07] bg-[#070B14] mb-16 lg:mb-0">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-8">
          <div className="flex flex-wrap items-start gap-x-10 gap-y-6">
            <div>
              <Logo />
              <p className="text-sm text-slate-400 mt-3 max-w-xs">Jogos online grátis, sem baixar, para celular e computador. Clicou, jogou, se divertiu.</p>
            </div>
            <nav className="flex flex-col gap-2 text-sm font-semibold text-slate-300" aria-label="Institucional">
              <Link to="/sobre" className="hover:text-[#22E6A0]">Sobre</Link>
              <Link to="/contato" className="hover:text-[#22E6A0]">Contato</Link>
              <Link to="/privacidade" className="hover:text-[#22E6A0]">Privacidade</Link>
              <Link to="/cookies" className="hover:text-[#22E6A0]">Cookies</Link>
              <Link to="/termos" className="hover:text-[#22E6A0]">Termos de Uso</Link>
            </nav>
            <nav className="flex flex-col gap-2 text-sm font-semibold text-slate-300" aria-label="Categorias populares">
              {['corrida', 'futebol', 'acao', 'aventura', 'dois-jogadores'].map(s => (
                <Link key={s} to={'/categoria/' + s} className="hover:text-[#22E6A0]">{categoryLabel(s)}</Link>
              ))}
            </nav>
          </div>
          <p className="text-xs text-slate-500 mt-7">Jogos fornecidos pela GameMonetize e seus desenvolvedores. Anúncios dentro dos jogos pertencem ao fornecedor.</p>
        </div>
      </footer>

      {/* Mobile bottom nav */}
      <nav aria-label="Navegação principal"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0D1322]/92 backdrop-blur-xl border-t border-white/10"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="grid grid-cols-4">
          {[
            { label: 'Início', icon: HomeIcon, active: path === '/', action: () => go('/') },
            { label: 'Categorias', icon: LayoutGrid, active: path.startsWith('/categoria'), action: () => setMenu(true) },
            { label: 'Busca', icon: Search, active: false, action: () => { if (path !== '/') go('/'); scrollTo({ top: 0 }); setSearchFocus(f => f + 1) } },
            { label: 'Favoritos', icon: Heart, active: path === '/favoritos', action: () => go('/favoritos') },
          ].map(item => (
            <button key={item.label} onClick={item.action} aria-label={item.label}
              className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold transition-colors ${item.active ? 'text-[#22E6A0]' : 'text-slate-400'}`}>
              <item.icon className={`w-[22px] h-[22px] ${item.label === 'Favoritos' && favs.length ? 'fill-pink-400 text-pink-400' : ''}`} />
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {!consent && (
        <div className="fixed bottom-20 lg:bottom-4 inset-x-3 sm:left-auto sm:right-4 sm:max-w-sm z-50 rounded-2xl bg-[#141B2D] border border-white/12 p-4 shadow-2xl shadow-black/60 rise">
          <p className="text-sm text-slate-200">Usamos cookies para melhorar sua experiência e, com seu consentimento, medir audiência. Veja a{' '}
            <Link to="/cookies" className="underline text-[#22E6A0] font-semibold">Política de Cookies</Link>.</p>
          <div className="flex gap-2 mt-3">
            <button className="flex-1 rounded-full bg-[#22E6A0] text-black font-bold py-2 hover:brightness-110 transition" onClick={() => setConsent('accepted')}>Aceitar</button>
            <button className="flex-1 rounded-full bg-white/10 font-bold py-2 hover:bg-white/15 transition" onClick={() => setConsent('declined')}>Recusar</button>
          </div>
        </div>
      )}
    </div>
  )
}

type Ctx = any

function Card({ g, favs, toggleFav, wide = false }: { g: Game; favs: string[]; toggleFav: (s: string) => void; wide?: boolean }) {
  const fav = favs.includes(g.slug)
  const [loaded, setLoaded] = useState(false)
  return (
    <article className={`card relative rounded-2xl overflow-hidden bg-[#141B2D] border border-white/[.08] ${wide ? 'col-span-2' : ''}`}>
      <Link to={'/jogo/' + g.slug} className="block" ariaLabel={'Jogar ' + g.title + ' online grátis'}>
        <span className="relative block overflow-hidden">
          {!loaded && <span aria-hidden="true" className="skeleton absolute inset-0 aspect-[4/3]" />}
          <img src={g.thumbUrl} alt={'Jogar ' + g.title + ' online grátis'} width="512" height="384"
            loading="lazy" decoding="async" onLoad={() => setLoaded(true)}
            className={`card-img relative w-full aspect-[4/3] object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`} />
          {isNewGame(g) && (
            <span className="absolute top-2 left-2 rounded-full bg-[#22E6A0] text-black text-[11px] font-extrabold px-2.5 py-1 shadow-lg">NOVO</span>
          )}
          <span className="play-overlay absolute inset-0 grid place-items-center bg-black/45">
            <span className="play-btn flex items-center gap-2 rounded-full bg-[#22E6A0] text-black font-extrabold text-sm pl-4 pr-5 py-2.5 shadow-[0_10px_30px_-8px_rgba(34,230,160,.9)]">
              <Play className="w-4 h-4 fill-black" /> Jogar
            </span>
          </span>
        </span>
        <span className="block px-3 py-2.5">
          <span className="block font-bold leading-tight text-[14.5px] truncate">{g.title}</span>
          <span className="block text-xs font-semibold text-violet-300/90 mt-0.5">{shortLabel(categoryLabel(g.categories[0]))}</span>
        </span>
      </Link>
      <button aria-label={fav ? 'Remover dos favoritos' : 'Favoritar ' + g.title} onClick={() => toggleFav(g.slug)}
        className={`absolute top-2 right-2 w-8 h-8 rounded-full grid place-items-center backdrop-blur transition-colors ${fav ? 'bg-pink-500 text-white' : 'bg-black/50 text-white/85 hover:bg-black/70'}`}>
        <Heart className={`w-4 h-4 ${fav ? 'fill-white' : ''}`} />
      </button>
    </article>
  )
}

const GRID = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-3.5'

function Section({ title, icon: Icon, games, ctx, link, id, subtitle, wideFirst = false }: {
  title: string; icon: LucideIcon; games: Game[]; ctx: Ctx; link?: string; id?: string; subtitle?: string; wideFirst?: boolean
}) {
  if (!games.length) return null
  return (
    <section id={id} className="mb-9 scroll-mt-24">
      <div className="flex items-center justify-between mb-3.5">
        <div>
          <h2 className="flex items-center gap-2.5 text-xl sm:text-2xl font-extrabold tracking-tight">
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
      <div className={GRID}>{games.map((g, i) => <Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav} wide={wideFirst && i === 0} />)}</div>
    </section>
  )
}

function Hero({ games, ctx }: { games: Game[]; ctx: Ctx }) {
  const featured = games.filter(g => g.featured || ctx.featuredExtra.includes(g.slug))
  const main = featured[0] || games[0]
  const collage = (featured.length > 4 ? featured.slice(1, 5) : games.slice(1, 5))
  if (!main) return null
  return (
    <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0D1322] mb-8 rise">
      <img src={main.thumbUrl} alt="" width="512" height="384" fetchPriority="high"
        className="hero-mask absolute inset-y-0 right-0 h-full w-full sm:w-[72%] object-cover opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#090D18] via-[#090D18]/82 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#090D18]/90 via-transparent to-transparent" />
      <div className="relative px-5 py-8 sm:px-9 sm:py-12 max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[.07] border border-white/12 px-3 py-1 text-xs font-bold text-slate-200">
          <Zap className="w-3.5 h-3.5 text-[#22E6A0] fill-[#22E6A0]" /> Grátis • sem baixar • direto no navegador
        </span>
        <h1 className="text-[34px] leading-[1.05] sm:text-5xl font-extrabold tracking-tight mt-4">
          Sua próxima diversão<br /><span className="text-[#22E6A0]">começa aqui.</span>
        </h1>
        <p className="text-slate-300 mt-3 text-[15px] sm:text-base max-w-md">
          Jogue online, sem baixar e sem complicação.
        </p>
        <div className="flex flex-wrap items-center gap-3 mt-6">
          <Link to={'/jogo/' + main.slug}
            className="inline-flex items-center gap-2 rounded-full bg-[#22E6A0] text-black font-extrabold px-6 py-3 shadow-[0_14px_36px_-10px_rgba(34,230,160,.8)] hover:brightness-110 hover:-translate-y-0.5 transition">
            <Play className="w-5 h-5 fill-black" /> Jogar agora
          </Link>
          <button onClick={() => goAnchor('todos-os-jogos')}
            className="inline-flex items-center gap-2 rounded-full bg-white/[.08] border border-white/15 font-extrabold px-6 py-3 hover:bg-white/[.14] hover:-translate-y-0.5 transition">
            <LayoutGrid className="w-5 h-5 text-[#22E6A0]" /> Explorar jogos
          </button>
        </div>
        <p className="text-sm font-semibold text-slate-400 mt-4">Em destaque: {main.title}</p>
      </div>
      <div className="hidden xl:grid grid-cols-2 gap-3 absolute right-8 top-1/2 -translate-y-1/2 w-[340px]">
        {collage.map((g, i) => (
          <Link key={g.slug} to={'/jogo/' + g.slug} ariaLabel={'Jogar ' + g.title}
            className={`group relative overflow-hidden rounded-2xl border border-white/15 shadow-2xl shadow-black/60 ${i % 2 ? 'translate-y-4' : ''}`}>
            <img src={g.thumbUrl} alt={g.title} width="512" height="384" loading="lazy"
              className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-500" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pt-6 pb-2 text-[13px] font-bold truncate">{g.title}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function CategoryShortcuts({ visible }: { visible: Game[] }) {
  return (
    <div>
      <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0 pb-1">
        {categories.map(c => {
          const rep = gamesIn(c.slug, visible)[0]
          const Icon = CATEGORY_ICONS[c.slug] || Gamepad2
          if (!rep) return null
          return (
            <Link key={c.slug} to={'/categoria/' + c.slug}
              className="group relative shrink-0 w-[132px] sm:w-[148px] overflow-hidden rounded-2xl border border-white/[.08] bg-[#141B2D]">
              <img src={rep.thumbUrl} alt="" width="512" height="384" loading="lazy"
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
  useEffect(() => setMeta('Joga no Clique — Jogos Online Grátis Sem Baixar',
    'Jogue jogos online grátis sem baixar: corrida, futebol, ação, aventura, jogos para celular e computador. Clicou, jogou, se divertiu.', '/'), [])
  const v: Game[] = ctx.visible
  const played = [...v].filter(g => (ctx.plays[g.slug] || 0) > 0)
    .sort((a, b) => (ctx.plays[b.slug] || 0) - (ctx.plays[a.slug] || 0))
  const recentGames = ctx.recent.map((s: string) => v.find(g => g.slug === s)).filter(Boolean) as Game[]
  const searched = ctx.query ? v.filter(g => norm(g.title).includes(norm(ctx.query)) || g.categories.some(c => norm(categoryLabel(c)).includes(norm(ctx.query)))) : null
  if (searched) return (
    <>
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-4">Resultados para “{ctx.query}”</h1>
      {searched.length
        ? <div className={GRID}>{searched.map(g => <Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav} />)}</div>
        : <p className="text-slate-300">Nenhum jogo encontrado. Tente outro nome ou navegue pelas categorias.</p>}
    </>
  )
  const featured = v.filter(g => g.featured || ctx.featuredExtra.includes(g.slug))
  const famosos = FAMOUS_SLUGS.map(s => v.find(g => g.slug === s)).filter(Boolean) as Game[]
  const novidades = [...v].slice(20).reverse().slice(0, 10)
  const recomendados = [...v]
    .filter(g => !featured.includes(g))
    .sort((a, b) => (b.categories.length - a.categories.length) || (a.feedOrder - b.feedOrder))
    .slice(0, 10)
  const editorial = [...famosos, ...featured].filter((g, i, a) => a.indexOf(g) === i).slice(0, 10)
  return (
    <>
      <Hero games={v} ctx={ctx} />
      <Section title="Jogos em destaque" icon={Crown} games={featured.slice(0, 10)} ctx={ctx} wideFirst />
      <Section title="Jogos famosos" icon={Star} games={famosos} ctx={ctx} />
      {played.length > 0
        ? <Section id="mais-jogados" title="Mais jogados" icon={Flame} games={played.slice(0, 10)} ctx={ctx}
            subtitle="Baseado nas partidas iniciadas neste aparelho." />
        : <Section id="mais-jogados" title="Mais jogados" icon={Flame} games={editorial} ctx={ctx}
            subtitle="Seleção editorial — ainda não há partidas registradas neste aparelho." />}
      <AdSlot position="entre-secoes" />
      <Section id="novidades" title="Novidades" icon={Sparkles} games={novidades} ctx={ctx}
        subtitle="Adicionados recentemente ao catálogo." />
      {recentGames.length > 0
        ? <Section title="Continue jogando" icon={History} games={recentGames} ctx={ctx} />
        : (
          <section className="mb-9">
            <h2 className="flex items-center gap-2.5 text-xl sm:text-2xl font-extrabold tracking-tight mb-3.5">
              <span className="grid place-items-center w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/25">
                <Clock className="w-5 h-5 text-[#22E6A0]" />
              </span>Continue jogando
            </h2>
            <p className="text-slate-400 text-sm">Você ainda não jogou nenhum jogo neste aparelho. Escolha um acima e comece agora.</p>
          </section>
        )}
      <section className="mb-9" aria-label="Categorias populares">
        <h2 className="flex items-center gap-2.5 text-xl sm:text-2xl font-extrabold tracking-tight mb-3.5">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/25">
            <LayoutGrid className="w-5 h-5 text-[#22E6A0]" />
          </span>Categorias populares
        </h2>
        <CategoryShortcuts visible={v} />
      </section>
      <Section title="Jogos de carros" icon={Car} games={gamesIn('carros', v).slice(0, 10)} ctx={ctx} link="/categoria/carros" />
      <Section title="Jogos de futebol" icon={Trophy} games={gamesIn('futebol', v).slice(0, 10)} ctx={ctx} link="/categoria/futebol" />
      <Section title="Jogos de ação" icon={Swords} games={gamesIn('acao', v).slice(0, 10)} ctx={ctx} link="/categoria/acao" />
      <Section title="Jogos de aventura" icon={Compass} games={gamesIn('aventura', v).slice(0, 10)} ctx={ctx} link="/categoria/aventura" />
      <Section title="Jogos para dois jogadores" icon={Users} games={gamesIn('dois-jogadores', v).slice(0, 10)} ctx={ctx} link="/categoria/dois-jogadores" />
      <Section title="Jogos de maquiagem" icon={Brush} games={gamesIn('maquiagem', v).slice(0, 10)} ctx={ctx} link="/categoria/maquiagem" />
      <Section title="Jogos de moda" icon={Shirt} games={gamesIn('moda', v).slice(0, 10)} ctx={ctx} link="/categoria/moda" />
      <Section title="Recomendados para você" icon={Rocket} games={recomendados} ctx={ctx} />
      <section id="todos-os-jogos" className="mb-9 scroll-mt-24">
        <h2 className="flex items-center gap-2.5 text-xl sm:text-2xl font-extrabold tracking-tight mb-3.5">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/25">
            <Gamepad2 className="w-5 h-5 text-[#22E6A0]" />
          </span>Todos os jogos
        </h2>
        <div className={GRID}>
          {v.slice(0, showAll).map(g => <Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav} />)}
        </div>
        {showAll < v.length && (
          <div className="text-center mt-6">
            <button onClick={() => setShowAll(n => n + 60)}
              className="rounded-full bg-white/[.07] border border-white/12 hover:border-[#22E6A0]/60 font-extrabold px-7 py-3 transition-colors">
              Mostrar mais jogos
            </button>
          </div>
        )}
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
  const list = cat ? gamesIn(slug, ctx.visible) : []
  useEffect(() => {
    if (cat) setMeta(`${cat.label} Online Grátis — Joga no Clique`,
      `Jogue ${cat.seo} sem baixar, no celular ou computador. Clicou, jogou, se divertiu.`,
      '/categoria/' + slug, list.length === 0)
  }, [slug])
  if (!cat) return <NotFound />
  const Icon = CATEGORY_ICONS[slug] || Gamepad2
  const rep = list[0]
  return (
    <>
      <header className="relative overflow-hidden rounded-[28px] border border-white/10 mb-7 rise">
        {rep && <img src={rep.thumbUrl} alt="" width="512" height="384" fetchPriority="high"
          className="hero-mask absolute inset-y-0 right-0 h-full w-full sm:w-[60%] object-cover opacity-60" />}
        <div className="absolute inset-0 bg-gradient-to-r from-[#090D18] via-[#090D18]/85 to-transparent" />
        <div className="relative px-5 py-7 sm:px-8 sm:py-9">
          <span className="grid place-items-center w-11 h-11 rounded-2xl bg-violet-500/15 border border-violet-400/30 mb-4">
            <Icon className="w-6 h-6 text-[#22E6A0]" />
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{cat.label}</h1>
          <p className="text-slate-300 mt-2 max-w-lg">Jogue {cat.seo} sem baixar, direto no navegador do celular ou do computador.</p>
        </div>
      </header>
      {list.length
        ? <div className={GRID}>{list.map(g => <Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav} />)}</div>
        : (
          <div className="rounded-[28px] bg-[#141B2D] border border-white/[.08] p-8 text-center">
            <p className="text-xl font-extrabold">Novos jogos em breve</p>
            <p className="text-slate-400 mt-2">Ainda não há jogos validados nesta categoria. Enquanto isso, veja os destaques da página inicial.</p>
            <Link to="/" className="inline-block mt-4 rounded-full bg-[#22E6A0] text-black font-extrabold px-5 py-2.5">Ver jogos em destaque</Link>
          </div>
        )}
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
        ? <div className={GRID}>{gs.map((g: Game) => <Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav} />)}</div>
        : <p className="text-slate-300">{empty}</p>}
    </>
  )
}

function GamePage({ slug, ...ctx }: Ctx) {
  const g = (ctx.visible as Game[]).find(x => x.slug === slug)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [frameLoaded, setFrameLoaded] = useState(false)
  const [copied, setCopied] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)
  useEffect(() => { setPlaying(false); setError(false); setFrameLoaded(false) }, [slug])
  useEffect(() => {
    if (!playing || frameLoaded) return
    const t = setTimeout(() => setError(true), 25000)
    return () => clearTimeout(t)
  }, [playing, frameLoaded, reloadKey])
  useEffect(() => {
    if (g) setMeta(`${g.title} — Jogar Online Grátis | Joga no Clique`,
      `Jogue ${g.title} online grátis sem baixar. ${g.descriptionPt}`.slice(0, 300), '/jogo/' + g.slug)
  }, [slug])
  if (!g) return <NotFound />
  const similar = ctx.visible.filter((x: Game) => x.slug !== g.slug && x.categories.some(c => g.categories.includes(c))).slice(0, 10)
  const shareUrl = SITE_URL + '/jogo/' + g.slug
  const start = () => { if (!isAllowedEmbed(g.embedUrl)) { setError(true); return } ctx.onPlay(g); setError(false); setFrameLoaded(false); setPlaying(true) }
  const restart = () => { setError(false); setFrameLoaded(false); setReloadKey(k => k + 1); if (!playing) start() }
  const fullscreen = () => { frameRef.current?.requestFullscreen?.().catch(() => {}) }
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
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">{g.title}</h1>
      <div ref={frameRef} className="relative rounded-[24px] overflow-hidden bg-black border border-white/12 aspect-video max-h-[78vh] w-full shadow-2xl shadow-black/60">
        {!playing && (
          <>
            <img src={g.thumbUrl} alt={'Imagem do jogo ' + g.title} width="512" height="384"
              className="absolute inset-0 w-full h-full object-cover opacity-75" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
            <button onClick={start} aria-label={'Jogar ' + g.title + ' agora'}
              className="group absolute inset-0 grid place-items-center">
              <span className="text-center">
                <span className="mx-auto grid place-items-center w-20 h-20 rounded-full bg-[#22E6A0] shadow-[0_18px_44px_-10px_rgba(34,230,160,.9)] group-hover:scale-110 transition-transform">
                  <Play className="w-9 h-9 text-black fill-black ml-1" />
                </span>
                <span className="block mt-4 text-xl font-extrabold tracking-tight">JOGAR AGORA</span>
                <span className="text-sm font-medium text-slate-300">Grátis • sem baixar</span>
              </span>
            </button>
          </>
        )}
        {playing && !error && (
          <iframe key={reloadKey} src={g.embedUrl} title={g.title} className="absolute inset-0 w-full h-full" allowFullScreen
            allow="autoplay; fullscreen; gamepad; pointer-lock"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-pointer-lock allow-modals"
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
        <button onClick={fullscreen} className={actionBtn}><Maximize className="w-4 h-4" /> Tela cheia</button>
        <button onClick={restart} className={actionBtn} aria-label="Reiniciar jogo"><RotateCcw className="w-4 h-4" /> Reiniciar</button>
        <button onClick={() => ctx.toggleFav(g.slug)} className={actionBtn}>
          <Heart className={`w-4 h-4 ${fav ? 'text-pink-400 fill-pink-400' : ''}`} /> {fav ? 'Favoritado' : 'Favoritar'}
        </button>
        <a className="inline-flex items-center gap-2 rounded-full bg-[#25d366] text-black px-4 py-2.5 font-bold text-sm hover:brightness-110 transition"
          target="_blank" rel="noreferrer"
          href={`https://wa.me/?text=${encodeURIComponent('Joga ' + g.title + ' grátis no Joga no Clique: ' + shareUrl)}`}>
          <MessageCircle className="w-4 h-4" /> WhatsApp
        </a>
        <button className={actionBtn} onClick={() => { navigator.clipboard?.writeText(shareUrl); setCopied(true) }}>
          {copied ? <Check className="w-4 h-4 text-[#22E6A0]" /> : <Link2 className="w-4 h-4" />}
          {copied ? 'Link copiado' : 'Copiar link'}
        </button>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-400 ml-1">
          <Share2 className="w-4 h-4" /> Compartilhe com amigos
        </span>
      </div>
      <div className="grid md:grid-cols-2 gap-4 mt-7">
        <section className="rounded-[24px] bg-[#141B2D] border border-white/[.08] p-5 sm:p-6">
          <h2 className="text-lg font-extrabold tracking-tight mb-2.5">Sobre o jogo</h2>
          <p className="text-slate-300 leading-relaxed">{g.descriptionPt}</p>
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
          <p className="text-slate-300 leading-relaxed">{g.instructionsPt}</p>
          <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-400">
            <Gamepad2 className="w-4.5 h-4.5 text-[#22E6A0]" /> Funciona no celular e no computador, sem baixar nada.
          </p>
        </section>
      </div>
      <div className="mt-10"><Section title="Jogos semelhantes" icon={Shapes} games={similar} ctx={ctx} /></div>
      <AdSlot position="pagina-jogo" />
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
    '/sobre': ['Sobre o Joga no Clique', ['O Joga no Clique é um portal brasileiro de jogos online gratuitos. Clicou, jogou, se divertiu: sem baixar, sem instalar, direto no navegador do celular ou do computador.', 'Os jogos são fornecidos pela GameMonetize e por seus desenvolvedores, incorporados por embed oficial com anúncios e créditos do fornecedor preservados.']],
    '/contato': ['Contato', ['Para falar com a equipe do Joga no Clique, use o e-mail de contato que será publicado aqui após a definição do domínio oficial. Não envie senhas ou dados sensíveis.', 'Se você é desenvolvedor ou detentor de direitos e quer tratar de um jogo do catálogo, identifique o jogo e a sua relação com ele na mensagem.']],
    '/privacidade': ['Política de Privacidade', ['Coletamos apenas os dados necessários para operar o portal. Favoritos, histórico e cliques de jogo desta prévia ficam no seu navegador (localStorage).', 'Quando o Google Analytics for conectado, com o seu consentimento, dados de audiência serão tratados conforme a política do Google. Anúncios dentro dos jogos são de responsabilidade do fornecedor do jogo (GameMonetize) e de suas redes.', 'Você pode recusar cookies não essenciais no banner de consentimento e limpar os dados locais nas configurações do navegador.']],
    '/cookies': ['Política de Cookies', ['Usamos armazenamento local para favoritos, jogos recentes e sua escolha de consentimento. Cookies de audiência e publicidade só são ativados após consentimento e quando os serviços correspondentes estiverem conectados.', 'Jogos incorporados de terceiros podem definir os próprios cookies conforme as políticas do fornecedor.']],
    '/termos': ['Termos de Uso', ['Ao usar o Joga no Clique, você concorda em jogar apenas para fins pessoais e não comerciais, sem tentar copiar, redistribuir ou contornar anúncios e proteções dos jogos.', 'Os jogos pertencem aos seus desenvolvedores e são disponibilizados por embed oficial. A disponibilidade de cada jogo pode mudar sem aviso.']],
  }
  const [title, paras] = pages[path]
  useEffect(() => setMeta(title + ' — Joga no Clique', paras[0].slice(0, 200), path), [path])
  return (
    <article className="max-w-3xl">
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-5">{title}</h1>
      {paras.map((p, i) => <p key={i} className="text-slate-300 mb-4 leading-relaxed">{p}</p>)}
    </article>
  )
}

function Admin(ctx: Ctx) {
  useEffect(() => setMeta('Admin — Joga no Clique', 'Painel administrativo.', '/admin', true), [])
  const [q, setQ] = useState('')
  const [form, setForm] = useState({ title: '', embedUrl: '', thumbUrl: '', category: 'acao' })
  const [msg, setMsg] = useState('')
  const [sessionStart] = useState(Date.now())
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(t) }, [])
  const totalPlays = Object.values(ctx.plays as Record<string, number>).reduce((a, b) => a + b, 0)
  const most = [...ctx.all].sort((a: Game, b: Game) => (ctx.plays[b.slug] || 0) - (ctx.plays[a.slug] || 0))
    .filter((g: Game) => (ctx.plays[g.slug] || 0) > 0).slice(0, 5)
  const catPlays: Record<string, number> = {}
  ctx.all.forEach((g: Game) => g.categories.forEach(c => catPlays[c] = (catPlays[c] || 0) + (ctx.plays[g.slug] || 0)))
  const topCats = Object.entries(catPlays).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const list = ctx.all.filter((g: Game) => g.title.toLowerCase().includes(q.toLowerCase()))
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
  const input = 'rounded-xl bg-white/[.06] border border-white/10 px-3.5 py-2.5 outline-none focus:border-violet-400/70 placeholder:text-slate-500'
  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight">Painel Administrativo</h1>
      <p className="text-slate-400 mt-2 mb-6 max-w-3xl">Prévia local — sem senha no código e sem estatísticas inventadas. Em produção, proteger com autenticação do dono (ex.: Supabase Auth ou Cloudflare Access + D1, planos gratuitos) antes de expor esta rota.</p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {stat('Visitantes hoje / 7d / 30d / total', '—', 'Google Analytics 4 (aguardando conexão)')}
        {stat('Jogos disponíveis', ctx.visible.length + ' / ' + ctx.all.length, 'catálogo local')}
        {stat('Partidas iniciadas', totalPlays, 'cliques em Jogar neste navegador')}
        {stat('Tempo nesta sessão', Math.floor((Date.now() - sessionStart) / 1000) + 's', 'relógio local da prévia')}
        {stat('Jogos indisponíveis', ctx.disabled.length, 'desativados pelo admin local')}
        {stat('Novos no catálogo', ctx.all.filter((g: Game) => isNewGame(g)).length, 'últimos adicionados (feedOrder)')}
        {stat('Categorias com jogos', categories.filter(c => gamesIn(c.slug, ctx.visible).length).length + ' / ' + categories.length, 'catálogo local')}
      </div>
      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <section className={panel}>
          <h2 className="font-extrabold text-lg mb-3">Mais acessados (neste navegador)</h2>
          {most.length
            ? most.map((g: Game) => <p key={g.slug} className="flex justify-between py-1.5 text-slate-200"><span>{g.title}</span><b>{ctx.plays[g.slug]} partidas</b></p>)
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
        <div className="divide-y divide-white/[.07]">
          {list.map((g: Game) => (
            <div key={g.slug} className="py-3 flex flex-wrap items-center gap-3">
              <img src={g.thumbUrl} alt="" width="64" height="48" loading="lazy" className="w-16 h-12 rounded-lg object-cover" />
              <span className="flex-1 min-w-40">
                <b className="block">{g.title}</b>
                <span className="text-xs text-slate-400">{g.categories.map(categoryLabel).join(' • ')} • embed HTTP {g.embedHttpStatus || 'não validado'}</span>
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
