// Valida HTTP de embed + thumbnail de cada jogo do catálogo.
import { readFileSync, writeFileSync } from 'node:fs'
const games = JSON.parse(readFileSync('src/data/games.json','utf8'))
const rows=[]
for (const g of games){
  const check = async url => { try { const r=await fetch(url,{headers:{'user-agent':'Mozilla/5.0'}}); await r.arrayBuffer(); return r.status } catch { return 0 } }
  const [embed,thumb]=[await check(g.embedUrl), await check(g.thumbUrl)]
  rows.push({id:g.id,title:g.title,slug:g.slug,embedUrl:g.embedUrl,embedHttpStatus:embed,thumbHttpStatus:thumb,ok:embed===200&&thumb===200})
  console.log(g.title, embed, thumb)
}
writeFileSync('VALIDATION.json', JSON.stringify({validatedAt:new Date().toISOString(),total:rows.length,ok:rows.filter(r=>r.ok).length,games:rows},null,2))
console.log(`${rows.filter(r=>r.ok).length}/${rows.length} OK -> VALIDATION.json`)
