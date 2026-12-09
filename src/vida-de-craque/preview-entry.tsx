import React from 'react'
import { createRoot } from 'react-dom/client'
import VidaDeCraque from './VidaDeCraque'
import '../index.css'

// Prévia isolada: usa exatamente a UI/motor do jogo do PR.
// Voltar ao portal abre a versão pública, sem mudar a branch principal.
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <VidaDeCraque goHome={() => window.location.assign('https://joganoclique.top/')} />
  </React.StrictMode>
)
