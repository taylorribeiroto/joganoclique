import { useState, type FormEvent } from 'react'
import type { AccountReturn } from './account-service'
import type { usePlayerAccount } from './use-player-account'

type Mode = 'login' | 'register' | 'reset' | 'remove'
const field = 'w-full rounded-xl bg-[#1B2440] border border-white/15 px-3 py-2 text-base'
const btn = 'rounded-full bg-[#22E6A0] text-slate-950 font-bold px-4 py-2 disabled:opacity-50'
const link = 'text-sm font-semibold text-[#6DF7C0] hover:underline'
const knownErrors: Record<string, string> = {
  'auth/invalid-credential': 'E-mail ou senha inválidos.',
  'auth/wrong-password': 'Senha incorreta.',
  'auth/weak-password': 'Escolha uma senha com pelo menos 8 caracteres.',
  'auth/email-already-in-use': 'Não foi possível criar essa conta. Se você já tem cadastro, tente entrar ou redefinir a senha.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco antes de tentar outra vez.',
  'account/sync-pending': 'Aguarde a sincronização antes de sair ou excluir a conta.',
  'account/profile-exists': 'Essa conta já tem dados salvos. Não substituí os dados da conta.',
}
export default function AccountPanel({ account, target }: { account: ReturnType<typeof usePlayerAccount>; target?:AccountReturn }) {
  const [mode, setMode] = useState<Mode>('login')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  if (!account.enabled) return null
  const { user, service } = account
  const choose = (m: Mode) => { setMode(m); setStatus('') }
  const run = async (fn: () => Promise<unknown>, success = '') => {
    if (busy) return
    setBusy(true)
    setStatus('')
    try { await fn(); setStatus(success) }
    catch (e) {
      const err = e as { code?: string; message?: string }
      setStatus(knownErrors[err.code || err.message || ''] || 'Não consegui concluir. Confira a conexão e tente de novo.')
    } finally { setBusy(false) }
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email') ?? '').trim()
    const password = String(f.get('password') ?? '')
    if (mode === 'remove') {
      void run(async () => { await account.deleteAccount(password); setMode('login') }, 'Conta excluída.')
    } else if (service && mode === 'register') {
      void run(() => service.register(email, password, target), 'Enviamos um link de confirmação. Confira seu e-mail.')
    } else if (service && mode === 'reset') {
      void run(async () => {
        try { await service.resetPassword(email, target) }
        catch (err) { if ((err as { code?: string }).code !== 'auth/user-not-found') throw err }
      }, 'Se houver uma conta com esse e-mail, você receberá o link para redefinir a senha.')
    } else if (service) void run(() => service.logIn(email, password))
  }
  return (
    <section className="rounded-[22px] bg-[#141B2D] border border-violet-400/25 p-5 mb-5 max-w-2xl" aria-labelledby="player-account">
      <h2 id="player-account" className="text-lg font-extrabold">Conta do jogador</h2>
      <p className="text-sm text-slate-300 mt-1 mb-3">Jogue sem cadastro. {target==='history'?'Use a mesma conta do Profissional para consultar seu histórico em outros aparelhos.':'A conta guarda seu apelido, favoritos, jogos recentes e estatísticas em outros aparelhos.'}</p>
      {!service && (
        <p role="status" className="text-sm text-slate-400">{account.sync === 'error'
          ? 'Conta temporariamente indisponível. Você pode continuar jogando sem entrar.' : 'Carregando conta…'}</p>
      )}
      {service && !user && (
        <form className="grid gap-2.5 max-w-sm" key={mode} onSubmit={submit}>
          <label>E-mail<input className={field} type="email" name="email" autoComplete="email" required maxLength={254} /></label>
          {mode !== 'reset' && <label>Senha<input className={field} type="password" name="password"
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required
            minLength={mode === 'register' ? 8 : undefined} maxLength={128} /></label>}
          <button className={btn} disabled={busy}>{mode === 'register' ? 'Criar conta' : mode === 'reset' ? 'Enviar link' : 'Entrar'}</button>
          <div className="flex flex-wrap gap-3">
            {mode === 'login' ? <>
              <button type="button" className={link} onClick={() => choose('register')}>Criar conta</button>
              <button type="button" className={link} onClick={() => choose('reset')}>Esqueci minha senha</button>
            </> : <button type="button" className={link} onClick={() => choose('login')}>Voltar para entrar</button>}
          </div>
        </form>
      )}
      {service && user && <>
        <p className="mb-2 text-sm break-all">{user.email}</p>
        {!user.emailVerified ? (
          <>
            <p className="text-sm text-slate-300 mb-2">Confirme seu e-mail para começar a salvar na conta.</p>
            <div className="flex flex-wrap gap-3">
              <button className={link} disabled={busy} onClick={() => run(() => service.emailAgain(user, target), 'Link de confirmação reenviado.')}>Reenviar confirmação</button>
              <button className={link} disabled={busy} onClick={() => run(async () => {
                if (!await service.refreshAccount(user)) setStatus('Esse e-mail ainda não foi confirmado.')
              })}>Já confirmei</button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-slate-300 mb-2" role="status">{({
              off: '', loading: 'Carregando dados da conta…', ready: 'Dados da conta sincronizados.',
              saving: 'Salvando alterações…', error: 'Não deu para sincronizar. Tente novamente antes de fechar a página.',
            })[account.sync]}</p>
            {account.sync === 'error' && <button type="button" className={link} onClick={() => void account.retry()}>Tentar sincronizar agora</button>}
            {account.canImport && account.sync === 'ready' && <button type="button" className={link} disabled={busy} onClick={() => run(account.bringGuest, 'Dados deste aparelho copiados para sua conta.')}>Copiar dados deste aparelho para a conta</button>}
          </>
        )}
        <div className="flex flex-wrap gap-3 mt-3">
          <button className={link} disabled={busy} onClick={() => run(async () => { await account.signOut(); setMode('login') })}>Sair</button>
          {mode !== 'remove' && <button className="text-sm font-semibold text-red-300 hover:underline" onClick={() => choose('remove')}>Excluir conta</button>}
        </div>
        {mode === 'remove' && <form className="grid gap-2 max-w-sm mt-3" onSubmit={submit}>
          <p className="text-sm text-red-200">Isso apaga a conta e os dados salvos nela. O perfil visitante deste aparelho não será apagado.</p>
          <label>Confirme sua senha<input className={field} name="password" type="password" autoComplete="current-password" required /></label>
          <button type="submit" className="rounded-lg bg-red-800 px-3 py-2 font-bold" disabled={busy}>Excluir conta e dados</button>
          <button type="button" className={link} onClick={() => choose('login')}>Cancelar</button>
        </form>}
      </>}
      {status && <p className="mt-3 text-sm text-slate-200" role="status">{status}</p>}
    </section>
  )
}
