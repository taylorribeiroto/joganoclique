// Gera uma prévia HTML de arquivo único a partir do componente REAL.
// É um build independente do portal, sem deploy de produção.
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
const outDir = 'preview-dist'
await build({
  configFile: false,
  publicDir: false,
  plugins: [react(), tailwindcss()],
  base: './',
  build: {
    outDir,
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: 'src/vida-de-craque/preview-entry.tsx',
      name: 'VidaDeCraquePreview',
      formats: ['iife'],
      fileName: 'vida-de-craque',
    },
    minify: true,
  },
})
const files = readdirSync(outDir).map(f=>join(outDir,f))
const jsFile=files.find(f=>f.endsWith('.iife.js'))
const cssFile=files.find(f=>f.endsWith('.css'))
if(!jsFile || !cssFile)throw Error('Bundle standalone incompleto')
const js=readFileSync(jsFile,'utf8')
let css=readFileSync(cssFile,'utf8')
// Fontes serão opcionais no preview de arquivo único (fallback system font).
// A fonte local será ignorada se indisponível na prévia.
const html=`<!doctype html>
<html lang="pt-BR"><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<meta name="robots" content="noindex,nofollow"/>
<meta name="theme-color" content="#090D18"/>
<title>Vida de Craque — Prévia Jogável | Joga no Clique</title>
<meta name="description" content="Prévia independente do simulador Vida de Craque, sem cadastro e sem custo.">
<style>${css}</style></head><body><div id="root"></div>
<script>${js}</script></body></html>`
mkdirSync('preview-dist',{recursive:true})
writeFileSync('preview-dist/preview.html',html)
console.log('Prévia HTML autônoma:',html.length,'bytes', 'JS:',js.length)
