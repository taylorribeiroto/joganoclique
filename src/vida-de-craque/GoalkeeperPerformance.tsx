import {GOALKEEPER_SAMPLE_NOTE,type GoalkeeperRecord} from './goalkeeper-record'
import './goalkeeper-performance.css'

const number=new Intl.NumberFormat('pt-BR')

export default function GoalkeeperPerformance({record}:{record:GoalkeeperRecord}){
 return <section className="vc-goalkeeping" aria-label="Desempenho do goleiro na amostra registrada">
  {record?<><dl>
   <div><dt>Atuou e o time ficou sem sofrer gol</dt><dd>{number.format(record.teamShutouts)} de {number.format(record.matches)} jogos registrados</dd></div>
   {record.saves!==undefined&&<div><dt>Defesas individuais registradas</dt><dd>{number.format(record.saves)} em {number.format(record.matchesWithSaves)} {record.matchesWithSaves===1?'jogo':'jogos'}</dd></div>}
  </dl><p>{GOALKEEPER_SAMPLE_NOTE}</p></>:
  <p>O histórico não detalha defesas nem jogos sem sofrer gol atribuíveis ao atleta. Veja jogos e minutos registrados.</p>}
 </section>
}
