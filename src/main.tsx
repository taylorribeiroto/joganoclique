import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>)

// PWA: registra o service worker apenas em produção. updateViaCache
// 'none' + update() garantem que um sw.js novo nunca fica preso em cache
// HTTP; quando ele assume, recarrega uma vez para sair de assets antigos.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const hadController = !!navigator.serviceWorker.controller
  let reloaded = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloaded) return
    reloaded = true
    location.reload()
  })
  addEventListener('load', () => {
    navigator.serviceWorker
      .register(import.meta.env.BASE_URL + 'sw.js', { updateViaCache: 'none' })
      .then(reg => reg.update())
      .catch(() => {})
  })
}
