/** Previsto x feito: semana ou mês, por dia, por tarefa e em grade (tarefa x dia). */
import { AlertTriangle, CalendarCheck, CheckCircle2, Clock, Lightbulb, PartyPopper, Trophy } from 'lucide-react';
import type { Dica } from './dicas';
import { corComodo, nomeComodo } from './catalogo';
import { duracao, type Acompanhamento, type Celula } from './regras';

const SEM = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const SEM_LONGO = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const sem = (d: string) => new Date(`${d}T12:00`).getDay();
const TXT: Record<Exclude<Celula, null>, string> = {
  feita: 'Feita', dispensada: 'Dispensada', pendente: 'Não feita', hoje: 'Para hoje', futura: 'Prevista', ferias: 'Férias',
};
const SIMBOLO: Record<Exclude<Celula, null>, string> = { feita: '✓', dispensada: '–', pendente: '✕', hoje: '•', futura: '', ferias: '' };

const ICONE = { parabens: PartyPopper, atencao: AlertTriangle, tempo: Clock, dia: CalendarCheck };

export function Acompanhar({ a, curto, dicas = [] }: { a: Acompanhamento; curto: boolean; dicas?: Dica[] }) {
  if (a.previstas === 0 && a.feitas === 0) {
    return <div className="lar-vazio"><h2>Nada previsto neste período</h2><p>Crie tarefas com dias da semana e o acompanhamento aparece aqui.</p></div>;
  }
  const maxDia = Math.max(1, ...a.porDia.map((d) => Math.max(d.previstas, d.feitas)));
  const comTempo = a.porDiaSemana.filter((d) => d.segundos > 0);
  const maxSeg = Math.max(1, ...a.porDiaSemana.map((d) => d.segundos));
  const maisTempo = comTempo.length ? comTempo.reduce((x, y) => (y.segundos > x.segundos ? y : x)) : null;
  const menosTempo = comTempo.length > 1 ? comTempo.reduce((x, y) => (y.segundos < x.segundos ? y : x)) : null;
  const melhores = a.porTarefa.filter((t) => t.feitas > 0).slice(0, 5);
  const pendentes = [...a.porTarefa].filter((t) => t.pendentes > 0).sort((x, y) => y.pendentes - x.pendentes || x.taxa - y.taxa).slice(0, 5);

  return (
    <div className="lar-ac">
      <div className="lar-indicadores">
        <div className="lar-ind lar-ind--largo">
          <span className="lar-ac__anel" style={{ ['--p' as string]: a.taxa }} aria-hidden><b>{a.taxa}%</b></span>
          <span>{a.feitas} de {a.previstas} tarefas previstas foram feitas</span>
        </div>
        <div className="lar-ind"><CheckCircle2 size={26} aria-hidden /><b>{a.feitas}</b><span>Feitas</span></div>
        <div className="lar-ind lar-ind--alerta"><AlertTriangle size={26} aria-hidden /><b>{a.pendentes}</b><span>Ficaram pendentes</span></div>
      </div>

      {dicas.length > 0 && (
        <section className="lar-grafico lar-ac__dicas" aria-labelledby="ac-dicas">
          <h2 id="ac-dicas"><Lightbulb size={20} aria-hidden /> O que você pode melhorar</h2>
          <ul>
            {dicas.map((d) => { const I = ICONE[d.tipo]; return (
              <li key={d.titulo} className={`lar-ac__dica lar-ac__dica--${d.tipo}`}><I size={22} aria-hidden /><span><b>{d.titulo}</b>{d.texto}</span></li>
            ); })}
          </ul>
        </section>
      )}

      <section className="lar-grafico" aria-labelledby="ac-dia">
        <h2 id="ac-dia">Previsto x feito por dia</h2>
        <div className="lar-barras" style={{ ['--n' as string]: a.porDia.length }}>
          {a.porDia.map((d) => (
            <div key={d.data} className="lar-barra" title={`${d.data.slice(8)}/${d.data.slice(5, 7)}: ${d.feitas} de ${d.previstas}`}>
              <span className="lar-barra__valor">{curto && d.previstas ? `${d.feitas}/${d.previstas}` : ''}</span>
              <span className="lar-ac__par">
                <span className="lar-ac__prev" style={{ height: `${(d.previstas / maxDia) * 100}%` }} />
                <span className="lar-ac__feito" style={{ height: `${(d.feitas / maxDia) * 100}%` }} />
              </span>
              <span className="lar-barra__rot">{curto ? SEM[sem(d.data)] : (+d.data.slice(8) % 5 === 1 ? +d.data.slice(8) : '')}</span>
            </div>
          ))}
        </div>
        <p className="lar-ac__legenda"><i className="lar-ac__prev" /> Previstas <i className="lar-ac__feito" /> Feitas</p>
      </section>

      <section className="lar-grafico" aria-labelledby="ac-grade">
        <h2 id="ac-grade"><CalendarCheck size={20} aria-hidden /> Tarefa por dia</h2>
        <div className="lar-ac__grade-rolo">
          <table className="lar-ac__grade">
            <thead><tr><th scope="col">Tarefa</th>{a.porDia.map((d) => <th key={d.data} scope="col">{curto ? SEM[sem(d.data)] : +d.data.slice(8)}</th>)}</tr></thead>
            <tbody>
              {a.porTarefa.map((t) => (
                <tr key={t.id}>
                  <th scope="row"><span className="lar-ac__ponto" style={{ background: corComodo(t.comodo) }} />{t.nome}</th>
                  {t.celulas.map((c, i) => (
                    <td key={i} className={c ? `lar-ac__c lar-ac__c--${c}` : 'lar-ac__c'} title={c ? TXT[c] : 'Não prevista'}>
                      {c ? <><span aria-hidden>{SIMBOLO[c]}</span><span className="sr-only">{TXT[c]}</span></> : null}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="lar-ac__legenda">
          <i className="lar-ac__c--feita">✓</i> Feita <i className="lar-ac__c--pendente">✕</i> Não feita <i className="lar-ac__c--dispensada">–</i> Dispensada <i className="lar-ac__c--futura" /> Prevista
        </p>
      </section>

      {pendentes.length > 0 && (
        <section className="lar-grafico" aria-labelledby="ac-pend">
          <h2 id="ac-pend"><AlertTriangle size={20} aria-hidden /> Mais deixadas pendentes</h2>
          {pendentes.map((t) => (
            <div key={t.id} className="lar-hbar">
              <span>{t.nome}<small className="lar-ac__sub2">{nomeComodo(t.comodo)}</small></span>
              <span className="lar-hbar__trilho lar-ac__trilho-pend"><span style={{ width: `${(t.pendentes / Math.max(1, t.previstas)) * 100}%` }} /></span>
              <b>{t.pendentes}x</b>
            </div>
          ))}
        </section>
      )}

      {melhores.length > 0 && (
        <section className="lar-grafico" aria-labelledby="ac-top">
          <h2 id="ac-top"><Trophy size={20} aria-hidden /> Mais concluídas</h2>
          {melhores.map((t) => (
            <div key={t.id} className="lar-hbar">
              <span>{t.nome}<small className="lar-ac__sub2">{t.feitas} de {t.previstas}</small></span>
              <span className="lar-hbar__trilho"><span style={{ width: `${t.taxa}%`, background: corComodo(t.comodo) }} /></span>
              <b>{t.taxa}%</b>
            </div>
          ))}
        </section>
      )}

      <section className="lar-grafico" aria-labelledby="ac-tempo">
        <h2 id="ac-tempo">Tempo por dia da semana</h2>
        {comTempo.length === 0 ? <p className="lar-dica">Use Iniciar e Concluir nas tarefas para ver em que dias você teve mais tempo.</p> : (
          <>
            {maisTempo && <p className="lar-apoio">Mais tempo: <b>{SEM_LONGO[maisTempo.dia]}</b> ({duracao(maisTempo.segundos)}){menosTempo && <> · Menos tempo: <b>{SEM_LONGO[menosTempo.dia]}</b> ({duracao(menosTempo.segundos)})</>}</p>}
            {a.porDiaSemana.map((d) => (
              <div key={d.dia} className="lar-hbar">
                <span>{SEM_LONGO[d.dia]}</span>
                <span className="lar-hbar__trilho"><span style={{ width: `${(d.segundos / maxSeg) * 100}%` }} /></span>
                <b className="lar-hbar__tempo">{d.segundos ? duracao(d.segundos) : '—'}</b>
              </div>
            ))}
          </>
        )}
      </section>
    </div>
  );
}
