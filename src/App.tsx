import { useEffect, useMemo, useRef, useState } from 'react'
import { games as catalog, categories, categoryLabel, gamesIn, isAllowedEmbed, SITE_URL, type Game } from './catalog'

const BASE = import.meta.env.BASE_URL.replace(/\/$/,'')
const ls = {
  get<T>(k:string, d:T):T { try { const v=localStorage.getItem('jnc:'+k); return v?JSON.parse(v):d } catch { return d } },
  set(k:string,v:unknown){ try{localStorage.setItem('jnc:'+k,JSON.stringify(v))}catch{} }
}
function route(){ const p=location.pathname.replace(BASE,'')||'/'; return p }
function go(path:string){ history.pushState({},'',BASE+path); dispatchEvent(new PopStateEvent('popstate')); scrollTo({top:0}) }
const Link=({to,className,children}:{to:string,className?:string,children:React.ReactNode})=>(
  <a href={BASE+to} className={className} onClick={e=>{e.preventDefault();go(to)}}>{children}</a>)

function useLocal<T>(key:string, init:T){
  const [v,setV]=useState<T>(()=>ls.get(key,init))
  const set=(n:T|((p:T)=>T))=>setV(prev=>{const next=typeof n==='function'?(n as (p:T)=>T)(prev):n; ls.set(key,next); return next})
  return [v,set] as const
}
function setMeta(title:string,desc:string,path:string,noindex=false){
  document.title=title
  const set=(sel:string,attr:string,val:string)=>{let el=document.head.querySelector(sel); if(!el){el=document.createElement(sel.startsWith('link')?'link':'meta'); document.head.appendChild(el)} el.setAttribute(attr,val)}
  set('meta[name="description"]','content',desc)
  set('meta[name="robots"]','content',noindex?'noindex,nofollow':'index,follow')
  set('meta[property="og:title"]','content',title); set('meta[property="og:description"]','content',desc)
  let c=document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement|null
  if(!c){c=document.createElement('link');c.rel='canonical';document.head.appendChild(c)}
  c.href=SITE_URL+path
}

export default function App(){
  const [path,setPath]=useState(route())
  const [query,setQuery]=useState('')
  const [menu,setMenu]=useState(false)
  const [favs,setFavs]=useLocal<string[]>('favorites',[])
  const [recent,setRecent]=useLocal<string[]>('recent',[])
  const [plays,setPlays]=useLocal<Record<string,number>>('plays',{})
  const [disabled,setDisabled]=useLocal<string[]>('admin-disabled',[])
  const [featuredExtra,setFeaturedExtra]=useLocal<string[]>('admin-featured',[])
  const [custom,setCustom]=useLocal<Game[]>('admin-custom-games',[])
  const [consent,setConsent]=useLocal<string>('consent','')
  const all = useMemo(()=>[...custom,...catalog].filter(g=>g.status==='approved'),[custom])
  const visible = useMemo(()=>all.filter(g=>!disabled.includes(g.slug)),[all,disabled])
  useEffect(()=>{const f=()=>setPath(route()); addEventListener('popstate',f); return ()=>removeEventListener('popstate',f)},[])
  useEffect(()=>{ // GA4 only with real ID from env + consent
    const id=import.meta.env.VITE_GA4_ID as string|undefined
    if(id && consent==='accepted' && !document.querySelector('script[data-ga4]')){
      const s=document.createElement('script'); s.async=true; s.dataset.ga4='1'
      s.src=`https://www.googletagmanager.com/gtag/js?id=${id}`; document.head.appendChild(s)
    }
  },[consent])

  const toggleFav=(slug:string)=>setFavs(f=>f.includes(slug)?f.filter(s=>s!==slug):[slug,...f])
  const onPlay=(g:Game)=>{ setPlays(p=>({...p,[g.slug]:(p[g.slug]||0)+1})); setRecent(r=>[g.slug,...r.filter(s=>s!==g.slug)].slice(0,12)) }
  const ctx={visible,all,favs,toggleFav,recent,plays,onPlay,query,setQuery,disabled,setDisabled,featuredExtra,setFeaturedExtra,custom,setCustom}

  let page:React.ReactNode
  const gameMatch=path.match(/^\/jogo\/([\w-]+)\/?$/)
  const catMatch=path.match(/^\/categoria\/([\w-]+)\/?$/)
  if(path==='/admin') page=<Admin {...ctx}/>
  else if(gameMatch) page=<GamePage slug={gameMatch[1]} {...ctx}/>
  else if(catMatch) page=<CategoryPage slug={catMatch[1]} {...ctx}/>
  else if(['/sobre','/contato','/privacidade','/cookies','/termos'].includes(path)) page=<StaticPage path={path}/>
  else if(path==='/favoritos') page=<ListPage title="Meus Favoritos" games={visible.filter(g=>favs.includes(g.slug))} empty="Você ainda não favoritou nenhum jogo. Toque no coração de um jogo para ele aparecer aqui." {...ctx}/>
  else page=<Home {...ctx}/>

  return <div className="min-h-screen bg-[#070b24]">
    <header className="sticky top-0 z-40 backdrop-blur bg-[#070b24]/90 border-b border-violet-500/30">
      <div className="max-w-7xl mx-auto px-3 py-2.5 flex items-center gap-3">
        <button aria-label="Abrir categorias" className="lg:hidden text-2xl px-1" onClick={()=>setMenu(!menu)}>☰</button>
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="grid place-items-center w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 shadow-lg shadow-violet-600/50">
            <svg width="20" height="20" viewBox="0 0 24 24"><path d="M7 4l14 8-14 8z" fill="#39ff88"/></svg></span>
          <span className="leading-none"><span className="block font-black italic tracking-tight text-lg sm:text-xl">JOGA <span className="text-[#39ff88]">NO</span> CLIQUE</span>
          <span className="hidden sm:block text-[11px] text-violet-300">Clicou, jogou, se divertiu.</span></span>
        </Link>
        <div className="flex-1 relative">
          <input value={query} onChange={e=>{setQuery(e.target.value); if(path!=='/')go('/')}} placeholder="Buscar jogos grátis…"
            className="w-full rounded-full bg-white/10 border border-violet-400/40 px-4 py-2.5 outline-none focus:border-[#39ff88] placeholder:text-slate-400"/>
          {query && <div className="absolute inset-x-0 top-full mt-2 rounded-2xl bg-[#141b42] border border-violet-500/40 shadow-2xl overflow-hidden z-50">
            {visible.filter(g=>g.title.toLowerCase().includes(query.toLowerCase())).slice(0,6).map(g=>
              <button key={g.slug} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-violet-600/30 text-left" onClick={()=>{setQuery('');go('/jogo/'+g.slug)}}>
                <img src={g.thumbUrl} alt="" width="64" height="48" className="rounded-lg object-cover w-16 h-12" loading="lazy"/><span className="font-semibold">{g.title}</span></button>)}
            {!visible.some(g=>g.title.toLowerCase().includes(query.toLowerCase())) && <p className="px-4 py-3 text-slate-300">Nenhum jogo encontrado para “{query}”.</p>}
          </div>}
        </div>
        <Link to="/favoritos" className="shrink-0 rounded-full bg-violet-600 hover:bg-violet-500 px-3 py-2 font-bold">♥ <span className="hidden sm:inline">Favoritos</span></Link>
      </div>
    </header>
    <div className="max-w-7xl mx-auto flex gap-5 px-3">
      <aside className={`${menu?'block':'hidden'} lg:block w-52 shrink-0 py-4`}>
        <nav className="lg:sticky lg:top-20 rounded-2xl bg-[#101736] border border-violet-500/25 p-2 space-y-0.5" aria-label="Categorias">
          <Link to="/" className="block rounded-xl px-3 py-2 font-bold hover:bg-violet-600/30">🏠 Início</Link>
          {categories.map(c=>{const n=gamesIn(c.slug,visible).length; return (
            <Link key={c.slug} to={'/categoria/'+c.slug} className="flex justify-between rounded-xl px-3 py-1.5 hover:bg-violet-600/30 text-[15px]">
              <span>{c.label.replace('Jogos ','').replace('Jogos','Jogos')}</span>{n>0&&<span className="text-xs bg-white/10 rounded-full px-2 py-0.5">{n}</span>}</Link>)})}
        </nav>
      </aside>
      <main className="flex-1 min-w-0 py-4">{page}</main>
    </div>
    <footer className="border-t border-violet-500/25 mt-8">
      <div className="max-w-7xl mx-auto px-3 py-6 text-sm text-slate-400 flex flex-wrap gap-x-5 gap-y-2">
        <span className="font-black text-white italic">JOGA NO CLIQUE</span><span>Clicou, jogou, se divertiu.</span>
        <Link to="/sobre" className="hover:text-[#39ff88]">Sobre</Link><Link to="/contato" className="hover:text-[#39ff88]">Contato</Link>
        <Link to="/privacidade" className="hover:text-[#39ff88]">Privacidade</Link><Link to="/cookies" className="hover:text-[#39ff88]">Cookies</Link>
        <Link to="/termos" className="hover:text-[#39ff88]">Termos de Uso</Link>
        <span className="w-full">Jogos fornecidos pela GameMonetize e seus desenvolvedores. Anúncios dentro dos jogos pertencem ao fornecedor.</span>
      </div>
    </footer>
    {!consent && <div className="fixed bottom-3 inset-x-3 sm:left-auto sm:right-4 sm:max-w-sm z-50 rounded-2xl bg-[#141b42] border border-violet-400/50 p-4 shadow-2xl pop">
      <p className="text-sm">Usamos cookies para melhorar sua experiência e, com seu consentimento, medir audiência. Veja a <Link to="/cookies" className="underline text-[#39ff88]">Política de Cookies</Link>.</p>
      <div className="flex gap-2 mt-3">
        <button className="flex-1 rounded-full bg-[#39ff88] text-black font-bold py-2" onClick={()=>setConsent('accepted')}>Aceitar</button>
        <button className="flex-1 rounded-full bg-white/10 font-bold py-2" onClick={()=>setConsent('declined')}>Recusar</button>
      </div></div>}
  </div>
}

type Ctx=any
function Card({g,favs,toggleFav}:{g:Game,favs:string[],toggleFav:(s:string)=>void}){
  return <article className="card pop relative rounded-2xl overflow-hidden bg-[#141b42] border border-white/10">
    <Link to={'/jogo/'+g.slug} className="block">
      <img src={g.thumbUrl} alt={'Jogar '+g.title+' online grátis'} width="512" height="384" loading="lazy" decoding="async" className="w-full aspect-[4/3] object-cover"/>
      <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent"/>
      <span className="absolute bottom-0 p-2.5"><span className="block font-extrabold leading-tight text-[15px] drop-shadow">{g.title}</span>
      <span className="text-xs text-[#39ff88] font-semibold">{categoryLabel(g.categories[0])}</span></span>
    </Link>
    <button aria-label={favs.includes(g.slug)?'Remover dos favoritos':'Favoritar'} onClick={()=>toggleFav(g.slug)}
      className={`absolute top-2 right-2 w-8 h-8 rounded-full grid place-items-center ${favs.includes(g.slug)?'bg-pink-500':'bg-black/55'} text-white`}>♥</button>
  </article>
}
function Section({title,games,ctx,link}:{title:string,games:Game[],ctx:Ctx,link?:string}){
  if(!games.length) return null
  return <section className="mb-7"><div className="flex items-end justify-between mb-2.5">
    <h2 className="text-xl sm:text-2xl font-black italic">{title}</h2>
    {link&&<Link to={link} className="text-sm font-bold text-[#39ff88]">Ver todos →</Link>}</div>
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">{games.map(g=><Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav}/>)}</div></section>
}
function Home(ctx:Ctx){
  useEffect(()=>setMeta('Joga no Clique — Jogos Online Grátis Sem Baixar','Jogue jogos online grátis sem baixar: corrida, futebol, ação, aventura, jogos para celular e computador. Clicou, jogou, se divertiu.','/'),[])
  const v:Game[]=ctx.visible
  const byPlays=[...v].sort((a,b)=>(ctx.plays[b.slug]||0)-(ctx.plays[a.slug]||0))
  const recentGames=ctx.recent.map((s:string)=>v.find(g=>g.slug===s)).filter(Boolean) as Game[]
  const searched=ctx.query? v.filter(g=>g.title.toLowerCase().includes(ctx.query.toLowerCase())):null
  if(searched) return <><h1 className="text-2xl font-black italic mb-3">Resultados para “{ctx.query}”</h1>
    {searched.length?<div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">{searched.map(g=><Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav}/>)}</div>
    :<p className="text-slate-300">Nenhum jogo encontrado. Tente outro nome ou navegue pelas categorias.</p>}</>
  return <>
    <div className="rounded-3xl p-4 sm:p-5 mb-6 bg-gradient-to-r from-violet-700 via-fuchsia-600 to-violet-800 pop">
      <h1 className="text-2xl sm:text-3xl font-black italic">Jogos online grátis, sem baixar</h1>
      <p className="text-violet-100 mt-1">Clicou, jogou, se divertiu. {v.length} jogos validados para celular e computador — e o catálogo está só começando.</p>
    </div>
    <Section title="🔥 Destaques" games={v.filter(g=>g.featured||ctx.featuredExtra.includes(g.slug)).slice(0,8)} ctx={ctx}/>
    <Section title="⭐ Populares neste aparelho" games={byPlays.filter(g=>(ctx.plays[g.slug]||0)>0).slice(0,8)} ctx={ctx}/>
    <Section title="🆕 Novos jogos" games={[...v].sort((a,b)=>a.feedOrder-b.feedOrder).slice(0,8)} ctx={ctx}/>
    <Section title="🎯 Recomendados" games={[...v].sort((a,b)=>b.feedOrder-a.feedOrder).slice(0,8)} ctx={ctx}/>
    <Section title="🏎️ Jogos de Corrida" games={gamesIn('corrida',v)} ctx={ctx} link="/categoria/corrida"/>
    <Section title="⚽ Jogos de Futebol" games={gamesIn('futebol',v)} ctx={ctx} link="/categoria/futebol"/>
    <Section title="👥 Para Dois Jogadores" games={gamesIn('dois-jogadores',v)} ctx={ctx} link="/categoria/dois-jogadores"/>
    <Section title="💥 Jogos de Ação" games={gamesIn('acao',v)} ctx={ctx} link="/categoria/acao"/>
    <Section title="🗺️ Jogos de Aventura" games={gamesIn('aventura',v)} ctx={ctx} link="/categoria/aventura"/>
    {recentGames.length>0
      ? <Section title="🕘 Jogados recentemente" games={recentGames} ctx={ctx}/>
      : <section className="mb-7"><h2 className="text-xl font-black italic mb-2">🕘 Jogados recentemente</h2>
        <p className="text-slate-400">Você ainda não jogou nenhum jogo neste aparelho. Escolha um acima e comece agora!</p></section>}
    <AdSlot/>
  </>
}
function AdSlot(){
  if(import.meta.env.VITE_ADSENSE_ENABLED!=='true') return null // placeholders off by default; no fake publisher ID
  return <div className="rounded-2xl border border-dashed border-white/20 p-6 text-center text-slate-400 mb-6">Espaço publicitário</div>
}
function CategoryPage({slug,...ctx}:Ctx){
  const cat=categories.find(c=>c.slug===slug)
  const list=cat?gamesIn(slug,ctx.visible):[]
  useEffect(()=>{ if(cat) setMeta(`${cat.label} Online Grátis — Joga no Clique`,
    `Jogue ${cat.seo} sem baixar, no celular ou computador. Clicou, jogou, se divertiu.`,
    '/categoria/'+slug, list.length===0) },[slug])
  if(!cat) return <NotFound/>
  return <><h1 className="text-3xl font-black italic mb-1">{cat.label}</h1>
    <p className="text-slate-300 mb-5">Jogue {cat.seo} sem baixar, direto no navegador.</p>
    {list.length
      ? <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">{list.map(g=><Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav}/>)}</div>
      : <div className="rounded-3xl bg-[#101736] border border-violet-500/25 p-8 text-center">
          <p className="text-xl font-bold">Novos jogos em breve 🚧</p>
          <p className="text-slate-400 mt-2">Ainda não há jogos validados nesta categoria. Enquanto isso, veja os destaques da página inicial.</p>
          <Link to="/" className="inline-block mt-4 rounded-full bg-[#39ff88] text-black font-bold px-5 py-2.5">Ver jogos em destaque</Link></div>}
  </>
}
function ListPage({title,games:gs,empty,...ctx}:Ctx){
  useEffect(()=>setMeta(title+' — Joga no Clique',title+' no Joga no Clique.','/favoritos',true),[])
  return <><h1 className="text-3xl font-black italic mb-4">{title}</h1>
    {gs.length?<div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">{gs.map((g:Game)=><Card key={g.slug} g={g} favs={ctx.favs} toggleFav={ctx.toggleFav}/>)}</div>
    :<p className="text-slate-300">{empty}</p>}</>
}
function GamePage({slug,...ctx}:Ctx){
  const g=(ctx.visible as Game[]).find(x=>x.slug===slug)
  const [playing,setPlaying]=useState(false); const [error,setError]=useState(false); const [copied,setCopied]=useState(false)
  const frameRef=useRef<HTMLDivElement>(null)
  useEffect(()=>{setPlaying(false);setError(false)},[slug])
  useEffect(()=>{ if(g) setMeta(`${g.title} — Jogar Online Grátis | Joga no Clique`,
    `Jogue ${g.title} online grátis sem baixar. ${g.descriptionPt}`.slice(0,300),'/jogo/'+g.slug) },[slug])
  if(!g) return <NotFound/>
  const similar=ctx.visible.filter((x:Game)=>x.slug!==g.slug && x.categories.some(c=>g.categories.includes(c))).slice(0,8)
  const shareUrl=SITE_URL+'/jogo/'+g.slug
  const start=()=>{ if(!isAllowedEmbed(g.embedUrl)){setError(true);return} ctx.onPlay(g); setPlaying(true) }
  const fullscreen=()=>{ frameRef.current?.requestFullscreen?.().catch(()=>{}) }
  return <article>
    <nav className="text-sm text-slate-400 mb-2"><Link to="/" className="hover:text-[#39ff88]">Início</Link> ›{' '}
      <Link to={'/categoria/'+g.categories[0]} className="hover:text-[#39ff88]">{categoryLabel(g.categories[0])}</Link> › {g.title}</nav>
    <h1 className="text-3xl sm:text-4xl font-black italic mb-3">{g.title}</h1>
    <div ref={frameRef} className="relative rounded-3xl overflow-hidden bg-black border border-violet-500/40 aspect-video max-h-[78vh] w-full">
      {!playing && <>
        <img src={g.thumbUrl} alt={'Imagem do jogo '+g.title} width="512" height="384" className="absolute inset-0 w-full h-full object-cover opacity-80"/>
        <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"/>
        <button onClick={start} className="absolute inset-0 grid place-items-center group" aria-label={'Jogar '+g.title+' agora'}>
          <span className="text-center"><span className="mx-auto grid place-items-center w-20 h-20 rounded-full bg-[#39ff88] text-black text-3xl shadow-[0_0_40px_rgba(57,255,136,.7)] group-hover:scale-110 transition">▶</span>
          <span className="block mt-3 text-xl font-black">JOGAR AGORA</span><span className="text-sm text-slate-300">Grátis • sem baixar</span></span>
        </button></>}
      {playing && !error && <iframe src={g.embedUrl} title={g.title} className="absolute inset-0 w-full h-full" allowFullScreen
        allow="autoplay; fullscreen; gamepad; pointer-lock" sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-pointer-lock allow-modals"
        onError={()=>setError(true)}/>}
      {error && <div className="absolute inset-0 grid place-items-center p-6 text-center">
        <div><p className="text-xl font-bold">Este jogo está indisponível no momento 😕</p>
        <p className="text-slate-400 mt-2">Tente novamente ou escolha um jogo semelhante abaixo.</p>
        <button className="mt-4 rounded-full bg-violet-600 px-5 py-2.5 font-bold" onClick={()=>{setError(false);setPlaying(false)}}>Tentar de novo</button></div></div>}
    </div>
    <div className="flex flex-wrap gap-2 mt-3">
      <button onClick={fullscreen} className="rounded-full bg-violet-600 hover:bg-violet-500 px-4 py-2 font-bold">⛶ Tela cheia</button>
      <button onClick={()=>ctx.toggleFav(g.slug)} className="rounded-full bg-white/10 hover:bg-pink-500 px-4 py-2 font-bold">{ctx.favs.includes(g.slug)?'♥ Favoritado':'♡ Favoritar'}</button>
      <a className="rounded-full bg-[#25d366] text-black px-4 py-2 font-bold" target="_blank" rel="noreferrer"
        href={`https://wa.me/?text=${encodeURIComponent('Joga '+g.title+' grátis no Joga no Clique: '+shareUrl)}`}>Compartilhar no WhatsApp</a>
      <button className="rounded-full bg-white/10 px-4 py-2 font-bold" onClick={()=>{navigator.clipboard?.writeText(shareUrl);setCopied(true)}}>{copied?'Link copiado ✓':'Copiar link'}</button>
    </div>
    <div className="grid md:grid-cols-2 gap-4 mt-6">
      <section className="rounded-3xl bg-[#101736] border border-white/10 p-5">
        <h2 className="text-xl font-black italic mb-2">Sobre o jogo</h2><p className="text-slate-200">{g.descriptionPt}</p>
        <p className="mt-3 text-sm text-slate-400">Categorias: {g.categories.map((c:string)=>
          <Link key={c} to={'/categoria/'+c} className="text-[#39ff88] font-semibold mr-2">{categoryLabel(c)}</Link>)}</p>
      </section>
      <section className="rounded-3xl bg-[#101736] border border-white/10 p-5">
        <h2 className="text-xl font-black italic mb-2">Como jogar</h2><p className="text-slate-200">{g.instructionsPt}</p>
        <p className="mt-3 text-sm text-slate-400">Funciona no celular e no computador, direto no navegador, sem baixar nada.</p>
      </section>
    </div>
    <div className="mt-8"><Section title="🎮 Jogos semelhantes" games={similar} ctx={ctx}/></div>
    <AdSlot/>
  </article>
}
function NotFound(){ useEffect(()=>setMeta('Página não encontrada — Joga no Clique','Página não encontrada.','/',true),[])
  return <div className="text-center py-16"><h1 className="text-3xl font-black italic">Página não encontrada</h1>
  <Link to="/" className="inline-block mt-4 rounded-full bg-[#39ff88] text-black font-bold px-5 py-2.5">Voltar aos jogos</Link></div> }

function StaticPage({path}:{path:string}){
  const pages:Record<string,[string,string[]]> = {
    '/sobre':['Sobre o Joga no Clique',['O Joga no Clique é um portal brasileiro de jogos online gratuitos. Clicou, jogou, se divertiu: sem baixar, sem instalar, direto no navegador do celular ou do computador.','Os jogos são fornecidos pela GameMonetize e por seus desenvolvedores, incorporados por embed oficial com anúncios e créditos do fornecedor preservados.']],
    '/contato':['Contato',['Para falar com a equipe do Joga no Clique, use o e-mail de contato que será publicado aqui após a definição do domínio oficial. Não envie senhas ou dados sensíveis.','Se você é desenvolvedor ou detentor de direitos e quer tratar de um jogo do catálogo, identifique o jogo e a sua relação com ele na mensagem.']],
    '/privacidade':['Política de Privacidade',['Coletamos apenas os dados necessários para operar o portal. Favoritos, histórico e cliques de jogo desta prévia ficam no seu navegador (localStorage).','Quando o Google Analytics for conectado, com o seu consentimento, dados de audiência serão tratados conforme a política do Google. Anúncios dentro dos jogos são de responsabilidade do fornecedor do jogo (GameMonetize) e de suas redes.','Você pode recusar cookies não essenciais no banner de consentimento e limpar os dados locais nas configurações do navegador.']],
    '/cookies':['Política de Cookies',['Usamos armazenamento local para favoritos, jogos recentes e sua escolha de consentimento. Cookies de audiência e publicidade só são ativados após consentimento e quando os serviços correspondentes estiverem conectados.','Jogos incorporados de terceiros podem definir os próprios cookies conforme as políticas do fornecedor.']],
    '/termos':['Termos de Uso',['Ao usar o Joga no Clique, você concorda em jogar apenas para fins pessoais e não comerciais, sem tentar copiar, redistribuir ou contornar anúncios e proteções dos jogos.','Os jogos pertencem aos seus desenvolvedores e são disponibilizados por embed oficial. A disponibilidade de cada jogo pode mudar sem aviso.']],
  }
  const [title,paras]=pages[path]
  useEffect(()=>setMeta(title+' — Joga no Clique',paras[0].slice(0,200),path),[path])
  return <article className="max-w-3xl"><h1 className="text-3xl font-black italic mb-4">{title}</h1>
    {paras.map((p,i)=><p key={i} className="text-slate-200 mb-3 leading-relaxed">{p}</p>)}</article>
}

function Admin(ctx:Ctx){
  useEffect(()=>setMeta('Admin — Joga no Clique','Painel administrativo.','/admin',true),[])
  const [q,setQ]=useState(''); const [form,setForm]=useState({title:'',embedUrl:'',thumbUrl:'',category:'acao'})
  const [msg,setMsg]=useState(''); const [sessionStart]=useState(Date.now()); const [,tick]=useState(0)
  useEffect(()=>{const t=setInterval(()=>tick(x=>x+1),1000);return ()=>clearInterval(t)},[])
  const totalPlays=Object.values(ctx.plays as Record<string,number>).reduce((a,b)=>a+b,0)
  const most=[...ctx.all].sort((a:Game,b:Game)=>(ctx.plays[b.slug]||0)-(ctx.plays[a.slug]||0)).filter((g:Game)=>(ctx.plays[g.slug]||0)>0).slice(0,5)
  const catPlays:Record<string,number>={}
  ctx.all.forEach((g:Game)=>g.categories.forEach(c=>catPlays[c]=(catPlays[c]||0)+(ctx.plays[g.slug]||0)))
  const topCats=Object.entries(catPlays).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]).slice(0,5)
  const list=ctx.all.filter((g:Game)=>g.title.toLowerCase().includes(q.toLowerCase()))
  const addGame=()=>{
    if(!form.title||!isAllowedEmbed(form.embedUrl)){setMsg('Informe o título e uma URL de embed oficial GameMonetize (html5.gamemonetize.co).');return}
    const slug=form.title.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g,'').trim().replace(/\s+/g,'-')
    if(ctx.all.some((g:Game)=>g.slug===slug)){setMsg('Já existe um jogo com esse slug.');return}
    ctx.setCustom((c:Game[])=>[{id:'local-'+Date.now(),slug,title:form.title,descriptionPt:'Jogo adicionado pelo administrador.',descriptionOriginal:'',
      instructionsPt:'Use os controles indicados dentro do jogo.',instructionsOriginal:'',source:'gamemonetize',sourceCategory:'Manual',tags:[],
      categories:[form.category],embedUrl:form.embedUrl,thumbUrl:form.thumbUrl,width:960,height:540,status:'approved',featured:false,
      feedOrder:9999,validatedAt:'',embedHttpStatus:0,thumbHttpStatus:0},...c])
    setMsg('Jogo adicionado ao catálogo local desta prévia.'); setForm({title:'',embedUrl:'',thumbUrl:'',category:'acao'})
  }
  const stat=(label:string,value:React.ReactNode,source:string)=>(
    <div className="rounded-2xl bg-[#101736] border border-white/10 p-4"><p className="text-sm text-slate-400">{label}</p>
    <p className="text-2xl font-black mt-1">{value}</p><p className="text-xs text-slate-500 mt-1">Fonte: {source}</p></div>)
  return <div>
    <h1 className="text-3xl font-black italic">Painel Administrativo</h1>
    <p className="text-slate-400 mt-1 mb-5">Prévia local — sem senha no código e sem estatísticas inventadas. Em produção, proteger com autenticação do dono (ex.: Supabase Auth ou Cloudflare Access + D1, planos gratuitos) antes de expor esta rota.</p>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      {stat('Visitantes hoje / 7d / 30d / total','—','Google Analytics 4 (aguardando conexão)')}
      {stat('Jogos disponíveis',ctx.visible.length+' / '+ctx.all.length,'catálogo local')}
      {stat('Partidas iniciadas',totalPlays,'cliques em Jogar neste navegador')}
      {stat('Tempo nesta sessão',Math.floor((Date.now()-sessionStart)/1000)+'s','relógio local da prévia')}
      {stat('Jogos indisponíveis',ctx.disabled.length,'desativados pelo admin local')}
      {stat('Categorias com jogos',categories.filter(c=>gamesIn(c.slug,ctx.visible).length).length+' / '+categories.length,'catálogo local')}
    </div>
    <div className="grid md:grid-cols-2 gap-4 mb-6">
      <section className="rounded-3xl bg-[#101736] border border-white/10 p-5"><h2 className="font-black italic text-lg mb-2">Mais acessados (neste navegador)</h2>
        {most.length?most.map((g:Game)=><p key={g.slug} className="flex justify-between py-1"><span>{g.title}</span><b>{ctx.plays[g.slug]} partidas</b></p>)
        :<p className="text-slate-400">Nenhuma partida registrada ainda neste navegador.</p>}</section>
      <section className="rounded-3xl bg-[#101736] border border-white/10 p-5"><h2 className="font-black italic text-lg mb-2">Categorias populares (neste navegador)</h2>
        {topCats.length?topCats.map(([c,n])=><p key={c} className="flex justify-between py-1"><span>{categoryLabel(c)}</span><b>{n} partidas</b></p>)
        :<p className="text-slate-400">Sem dados locais ainda. Visitantes e permanência reais virão do GA4/Search Console.</p>}</section>
    </div>
    <section className="rounded-3xl bg-[#101736] border border-white/10 p-5 mb-6">
      <h2 className="font-black italic text-lg mb-3">Adicionar jogo (catálogo local da prévia)</h2>
      <div className="grid sm:grid-cols-2 gap-2">
        <input className="rounded-xl bg-white/10 px-3 py-2" placeholder="Título" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
        <input className="rounded-xl bg-white/10 px-3 py-2" placeholder="URL oficial do embed GameMonetize" value={form.embedUrl} onChange={e=>setForm({...form,embedUrl:e.target.value})}/>
        <input className="rounded-xl bg-white/10 px-3 py-2" placeholder="URL da imagem" value={form.thumbUrl} onChange={e=>setForm({...form,thumbUrl:e.target.value})}/>
        <select className="rounded-xl bg-[#1b2350] px-3 py-2" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
          {categories.map(c=><option key={c.slug} value={c.slug}>{c.label}</option>)}</select>
      </div>
      <button className="mt-3 rounded-full bg-[#39ff88] text-black font-bold px-5 py-2.5" onClick={addGame}>Adicionar jogo</button>
      {msg&&<p className="mt-2 text-sm text-violet-200">{msg}</p>}
    </section>
    <section className="rounded-3xl bg-[#101736] border border-white/10 p-5">
      <h2 className="font-black italic text-lg mb-3">Gerenciar catálogo</h2>
      <input className="w-full rounded-xl bg-white/10 px-3 py-2 mb-3" placeholder="Buscar no catálogo…" value={q} onChange={e=>setQ(e.target.value)}/>
      <div className="divide-y divide-white/10">{list.map((g:Game)=>(
        <div key={g.slug} className="py-2.5 flex flex-wrap items-center gap-2">
          <img src={g.thumbUrl} alt="" width="64" height="48" loading="lazy" className="w-16 h-12 rounded-lg object-cover"/>
          <span className="flex-1 min-w-40"><b className="block">{g.title}</b><span className="text-xs text-slate-400">{g.categories.map(categoryLabel).join(' • ')} • embed HTTP {g.embedHttpStatus||'não validado'}</span></span>
          <button className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold" onClick={()=>ctx.setFeaturedExtra((f:string[])=>f.includes(g.slug)?f.filter(s=>s!==g.slug):[...f,g.slug])}>
            {g.featured||ctx.featuredExtra.includes(g.slug)?'★ Destaque':'☆ Destacar'}</button>
          <button className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold" onClick={()=>ctx.setDisabled((d:string[])=>d.includes(g.slug)?d.filter(s=>s!==g.slug):[...d,g.slug])}>
            {ctx.disabled.includes(g.slug)?'Ativar':'Desativar'}</button>
          {g.id.startsWith('local-')&&<button className="rounded-full bg-red-500/80 px-3 py-1.5 text-sm font-bold" onClick={()=>ctx.setCustom((c:Game[])=>c.filter(x=>x.slug!==g.slug))}>Remover</button>}
        </div>))}</div>
    </section>
  </div>
}
