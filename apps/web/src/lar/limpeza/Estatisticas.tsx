import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, Flame, Timer } from 'lucide-react';
import { Campo, Estado } from '../../lib/ui';
import { corComodo, corForte, nomeComodo } from './catalogo';
import { registrosDoPeriodo } from './dados';
import { useOrg } from '../../org/OrgProvider';
import { Acompanhar } from './Acompanhar';
import { dicasDoPeriodo } from './dicas';
import { acompanhamento, duracao, estatisticas, hojeLocal, inicioDaSemana, somaDias, type Registro } from './regras';
import { dataBR, type Limpeza } from './LimpezaPage';

type Aba = 'semana' | 'mes' | 'periodo';
const SEM = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function Estatisticas({ l }: { l: Limpeza }) {
  const hoje = hojeLocal();
  const [aba, setAba] = useState<Aba>('semana');
  const [de, setDe] = useState(somaDias(hoje, -29));
  const [ate, setAte] = useState(hoje);
  const periodo = aba === 'semana' ? [inicioDaSemana(hoje), somaDias(inicioDaSemana(hoje), 6)]
    : aba === 'mes' ? [`${hoje.slice(0, 8)}01`, somaDias(`${somaDias(`${hoje.slice(0, 8)}28`, 4).slice(0, 8)}01`, -1)]
      : [de <= ate ? de : ate, de <= ate ? ate : de];
  const [regs, setRegs] = useState<Registro[] | null>(null);

  useEffect(() => {
    if (!l.casa) return;
    let ativo = true;
    setRegs(null);
    registrosDoPeriodo(l.casa, periodo[0], periodo[1]).then((r) => { if (ativo) setRegs(r); });
    return () => { ativo = false; };
  }, [l.casa, periodo[0], periodo[1], l.registros]); // l.registros: atualiza quando alguém conclui algo

  const e = useMemo(() => estatisticas(l.tarefas, regs ?? [], periodo[0], periodo[1]), [l.tarefas, regs, periodo[0], periodo[1]]);
  const org = useOrg();
  const ferias = { inicio: org.active?.vacation_start ?? null, fim: org.active?.vacation_end ?? null };
  const ac = useMemo(() => acompanhamento(l.tarefas, regs ?? [], periodo[0], periodo[1], hoje, ferias),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [l.tarefas, regs, periodo[0], periodo[1], hoje, ferias.inicio, ferias.fim]);
  const maxDia = Math.max(1, ...e.porDia.map((d) => d.total));
  const maxComodo = Math.max(1, ...e.porComodo.map((d) => d.total));
  const nomeDe = (id: string | null) => l.membros.find((m) => m.user_id === id)?.display_name ?? 'Pessoa que saiu da casa';

  return (
    <>
      <h1>Acompanhamento</h1>
      <p className="lar-apoio">{dataBR(periodo[0])} a {dataBR(periodo[1])}</p>
      <div className="lar-chips lar-chips--abas" role="tablist" aria-label="Período">
        {([['semana', 'Semana'], ['mes', 'Mês'], ['periodo', 'Selecionar']] as [Aba, string][]).map(([k, n]) => (
          <button key={k} type="button" role="tab" aria-selected={aba === k} className={`lar-chip${aba === k ? ' lar-chip--on' : ''}`} onClick={() => setAba(k)}>{n}</button>
        ))}
      </div>
      {aba === 'periodo' && (
        <div className="lar-duas">
          <Campo label="De">{(p) => <input {...p} type="date" value={de} max={hoje} onChange={(ev) => setDe(ev.target.value)} />}</Campo>
          <Campo label="Até">{(p) => <input {...p} type="date" value={ate} max={hoje} onChange={(ev) => setAte(ev.target.value)} />}</Campo>
        </div>
      )}

      {regs === null ? <Estado kind="carregando">Calculando...</Estado> : (
        <>
          <Acompanhar a={ac} curto={aba === 'semana'} dicas={dicasDoPeriodo(ac, l.tarefas, regs, periodo[0], periodo[1])} />
          <h2 className="lar-ac__sub">Mais números</h2>
          <div className="lar-indicadores">
            <div className="lar-ind"><CheckCircle2 size={28} aria-hidden /><b>{e.concluidas}</b><span>Tarefas concluídas</span></div>
            <div className="lar-ind"><Clock size={28} aria-hidden /><b>{e.noPrazoPct}%</b><span>Feitas no prazo</span></div>
            <div className="lar-ind"><Timer size={28} aria-hidden /><b>{e.tempoTotal ? duracao(e.tempoTotal) : '—'}</b><span>Tempo total</span></div>
            <div className="lar-ind"><Timer size={28} aria-hidden /><b>{e.tempoMedio ? duracao(e.tempoMedio) : '—'}</b><span>Média por tarefa</span></div>
            <div className="lar-ind lar-ind--largo"><Flame size={28} aria-hidden /><b>{e.maisPopular ? e.maisPopular.nome : '—'}</b>
              <span>Tarefa mais popular{e.maisPopular ? ` (${e.maisPopular.vezes}x)` : ''}</span></div>
          </div>

          {e.concluidas === 0 ? (
            <div className="lar-vazio"><h2>Ainda sem dados neste período</h2><p>Conclua tarefas na tela Hoje e o desempenho aparece aqui.</p></div>
          ) : (
            <>
              <section className="lar-grafico" aria-labelledby="g-dia">
                <h2 id="g-dia">Concluídas por dia</h2>
                <div className="lar-barras" style={{ ['--n' as string]: e.porDia.length }}>
                  {e.porDia.map((d) => (
                    <div key={d.data} className="lar-barra" title={`${dataBR(d.data)}: ${d.total}`}>
                      <span className="lar-barra__valor">{d.total || ''}</span>
                      <span className="lar-barra__col" style={{ height: `${(d.total / maxDia) * 100}%` }} />
                      <span className="lar-barra__rot">{e.porDia.length <= 7 ? SEM[new Date(`${d.data}T12:00`).getDay()] : (+d.data.slice(8) % 5 === 1 ? +d.data.slice(8) : '')}</span>
                    </div>
                  ))}
                </div>
              </section>
              <section className="lar-grafico" aria-labelledby="g-comodo">
                <h2 id="g-comodo">Por cômodo</h2>
                {e.porComodo.map((c) => (
                  <div key={c.comodo} className="lar-hbar">
                    <span>{nomeComodo(c.comodo)}</span>
                    <span className="lar-hbar__trilho"><span style={{ width: `${(c.total / maxComodo) * 100}%`, background: corForte(c.comodo) }} /></span>
                    <b>{c.total}</b>
                  </div>
                ))}
              </section>
              {e.porTarefaTempo.length > 0 && (
                <section className="lar-grafico" aria-labelledby="g-tempo">
                  <h2 id="g-tempo">Tempo médio por tarefa</h2>
                  {e.porTarefaTempo.map((x) => (
                    <div key={x.nome} className="lar-hbar">
                      <span>{x.nome}</span>
                      <span className="lar-hbar__trilho"><span style={{ width: `${(x.medio / e.porTarefaTempo[0].medio) * 100}%` }} /></span>
                      <b className="lar-hbar__tempo">{duracao(x.medio)}</b>
                    </div>
                  ))}
                  <p className="lar-dica">Conta só as tarefas feitas com Iniciar e Concluir.</p>
                </section>
              )}
              {l.membros.length > 1 && (
                <section className="lar-grafico" aria-labelledby="g-pessoa">
                  <h2 id="g-pessoa">Por pessoa</h2>
                  {e.porPessoa.map((p) => (
                    <div key={p.pessoa ?? '-'} className="lar-hbar">
                      <span>{nomeDe(p.pessoa)}</span>
                      <span className="lar-hbar__trilho"><span style={{ width: `${(p.total / e.concluidas) * 100}%` }} /></span>
                      <b>{p.total}</b>
                    </div>
                  ))}
                </section>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
