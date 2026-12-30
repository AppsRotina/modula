/** Quadro da semana: uma coluna por dia, tarefas agrupadas por cômodo, com caixa de marcar, % e duração. */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useOrg } from '../../org/OrgProvider';
import { Estado } from '../../lib/ui';
import { SoNoPago, usePago } from '../../lib/Premium';
import { corComodo, corForte, nomeComodo } from './catalogo';
import { doDia, duracao, fechado, hojeLocal, indexar, inicioDaSemana, somaDias } from './regras';
import type { Limpeza } from './LimpezaPage';
import { registrosDoPeriodo } from './dados';
import type { Registro } from './regras';

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export function Semana({ l }: { l: Limpeza }) {
  const pago = usePago();
  // plano grátis abre no Mês (a Semana é do plano completo)
  const [vista, setVista] = useState<'semana' | 'mes'>(() => (!pago || localStorage.getItem('lar-limpeza-vista') === 'mes' ? 'mes' : 'semana'));
  const mudar = (v: 'semana' | 'mes') => { setVista(v); localStorage.setItem('lar-limpeza-vista', v); };
  const abas = (
    <div className="lar-chips" role="tablist" aria-label="Visualização">
      <button type="button" role="tab" aria-selected={vista === 'semana'} className={`lar-chip${vista === 'semana' ? ' lar-chip--on' : ''}`} onClick={() => mudar('semana')}>Semana</button>
      <button type="button" role="tab" aria-selected={vista === 'mes'} className={`lar-chip${vista === 'mes' ? ' lar-chip--on' : ''}`} onClick={() => mudar('mes')}>Mês</button>
    </div>
  );
  if (vista === 'mes') return <>{abas}<Mes l={l} /></>;
  return <>{abas}{pago ? <QuadroSemana l={l} /> : <SoNoPago titulo="Calendário da semana" texto="Veja cada dia da semana com as tarefas por cômodo. No plano grátis, use a visão do Mês." />}</>;
}

function QuadroSemana({ l }: { l: Limpeza }) {
  const org = useOrg();
  const hoje = hojeLocal();
  const [ini, setIni] = useState(inicioDaSemana(hoje));
  const ferias = { inicio: org.active?.vacation_start ?? null, fim: org.active?.vacation_end ?? null };
  const regs = useMemo(() => indexar(l.registros), [l.registros]);
  // começa na segunda, igual ao quadro em papel
  const dias = Array.from({ length: 7 }, (_, i) => somaDias(ini, i + 1));

  if (l.carregando) return <Estado kind="carregando">Carregando as tarefas...</Estado>;

  return (
    <>
      <div className="lar-cal__topo">
        <button type="button" className="lar-icone-btn" aria-label="Semana anterior" onClick={() => setIni(somaDias(ini, -7))}><ChevronLeft size={22} aria-hidden /></button>
        <strong>{dias[0].slice(8)}/{dias[0].slice(5, 7)} a {dias[6].slice(8)}/{dias[6].slice(5, 7)}</strong>
        <button type="button" className="lar-icone-btn" aria-label="Próxima semana" onClick={() => setIni(somaDias(ini, 7))}><ChevronRight size={22} aria-hidden /></button>
      </div>
      <div className="lar-quadro" role="list">
        {dias.map((d) => {
          const itens = doDia(l.tarefas, d, regs, ferias);
          const grupos = new Map<string, typeof itens>();
          for (const i of itens) grupos.set(i.tarefa.room, [...(grupos.get(i.tarefa.room) ?? []), i]);
          const pode = d <= hoje;
          return (
            <section key={d} role="listitem" className={`lar-quadro__col${d === hoje ? ' lar-quadro__col--hoje' : ''}`} aria-label={DIAS[new Date(`${d}T12:00`).getDay()]}>
              <h2 className="lar-quadro__dia">{DIAS[new Date(`${d}T12:00`).getDay()]} <small>{d.slice(8)}/{d.slice(5, 7)}</small></h2>
              {!itens.length && <p className="lar-dica">Nada previsto.</p>}
              {[...grupos].map(([room, ls]) => {
                const feitas = ls.filter((i) => i.registro?.status === 'done').length;
                const p = Math.round((ls.filter((i) => fechado(i.registro)).length / ls.length) * 100);
                const seg = ls.reduce((s, i) => s + (i.registro?.status === 'done' ? i.registro.duration_seconds ?? 0 : 0), 0);
                return (
                  <div key={room} className="lar-quadro__grupo">
                    <span className="lar-quadro__tag" style={{ background: corComodo(room) }}>{nomeComodo(room)}</span>
                    {ls.map((i) => {
                      const on = fechado(i.registro);
                      return (
                        <label key={i.tarefa.id} className={`lar-quadro__item${on ? ' lar-quadro__item--on' : ''}`}>
                          <input type="checkbox" checked={on} disabled={!pode}
                            onChange={() => (on ? l.desfazer(i.tarefa.id, d) : l.registrar(i.tarefa.id, [d], 'done'))} />
                          <span>{i.tarefa.name}</span>
                        </label>
                      );
                    })}
                    <div className="lar-quadro__prog" aria-label={`${feitas} de ${ls.length} feitas`}><b>{p}%</b><span><span style={{ width: `${p}%` }} /></span></div>
                    <small className="lar-quadro__dur">Duração: {seg ? duracao(seg) : '—'}</small>
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
    </>
  );
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
// nome curto para caber no celular: Cozinha → COZ, Área de serviço → ÁRE, Banheiro 2 → BAN2
const curto = (n: string) => n.replace(/\s+\d+$/, '').slice(0, 3) + (n.match(/\d+$/)?.[0] ?? '');
const CAB = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

/** Calendário do mês: em cada dia, os cômodos previstos com a % feita. Tocar no dia abre o Hoje daquele dia. */
function Mes({ l }: { l: Limpeza }) {
  const org = useOrg();
  const navigate = useNavigate();
  const hoje = hojeLocal();
  const [mes, setMes] = useState(hoje.slice(0, 7));
  const [extra, setExtra] = useState<Registro[]>([]);
  const ferias = { inicio: org.active?.vacation_start ?? null, fim: org.active?.vacation_end ?? null };
  const primeiro = `${mes}-01`;
  const ultimo = somaDias(`${somaDias(`${mes}-28`, 4).slice(0, 7)}-01`, -1);
  // meses antigos: busca os registros que não vieram no carregamento normal
  useEffect(() => {
    let vivo = true;
    if (l.casa) registrosDoPeriodo(l.casa, primeiro, ultimo).then((r) => { if (vivo) setExtra(r); });
    return () => { vivo = false; };
  }, [l.casa, primeiro, ultimo]);
  const regs = useMemo(() => indexar([...extra, ...l.registros]), [extra, l.registros]);
  const ini = somaDias(primeiro, -new Date(`${primeiro}T12:00`).getDay());
  const fim = somaDias(ultimo, 6 - new Date(`${ultimo}T12:00`).getDay());
  const dias: string[] = [];
  for (let d = ini; d <= fim; d = somaDias(d, 1)) dias.push(d);
  const mover = (n: number) => { const d = new Date(`${primeiro}T12:00`); d.setMonth(d.getMonth() + n); setMes(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`); };

  if (l.carregando) return <Estado kind="carregando">Carregando as tarefas...</Estado>;
  return (
    <>
      <div className="lar-cal__topo">
        <button type="button" className="lar-icone-btn" aria-label="Mês anterior" onClick={() => mover(-1)}><ChevronLeft size={22} aria-hidden /></button>
        <strong>{MESES[+mes.slice(5) - 1]} de {mes.slice(0, 4)}</strong>
        <button type="button" className="lar-icone-btn" aria-label="Próximo mês" onClick={() => mover(1)}><ChevronRight size={22} aria-hidden /></button>
      </div>
      {mes !== hoje.slice(0, 7) && <div className="lar-cal__acoes"><button type="button" className="lar-link" onClick={() => setMes(hoje.slice(0, 7))}>Voltar para este mês</button></div>}
      <div className="lar-mes" role="grid" aria-label={`${MESES[+mes.slice(5) - 1]} de ${mes.slice(0, 4)}`}>
        {CAB.map((c) => <span key={c} className="lar-mes__cab" role="columnheader">{c}</span>)}
        {dias.map((d) => {
          const fora = d.slice(0, 7) !== mes;
          const itens = fora ? [] : doDia(l.tarefas, d, regs, ferias);
          const grupos = new Map<string, { total: number; feitas: number }>();
          for (const i of itens) { const g = grupos.get(i.tarefa.room) ?? { total: 0, feitas: 0 }; g.total++; if (fechado(i.registro)) g.feitas++; grupos.set(i.tarefa.room, g); }
          const tot = itens.length, feitas = itens.filter((i) => fechado(i.registro)).length;
          return (
            <button key={d} type="button" role="gridcell" disabled={fora}
              className={`lar-mes__dia${fora ? ' lar-mes__dia--fora' : ''}${d === hoje ? ' lar-mes__dia--hoje' : ''}`}
              aria-label={`${+d.slice(8)} de ${MESES[+d.slice(5, 7) - 1]}: ${tot ? `${feitas} de ${tot} tarefas feitas` : 'nada previsto'}`}
              onClick={() => navigate(`/limpeza?dia=${d}`)}>
              <span className="lar-mes__num">{+d.slice(8)}</span>
              {[...grupos].map(([room, g]) => {
                const p = Math.round((g.feitas / g.total) * 100);
                return (
                  <span key={room} className="lar-mes__grupo">
                    <span className="lar-mes__tag" style={{ background: corComodo(room) }}><span className="lar-mes__longo">{nomeComodo(room)}</span><span className="lar-mes__curto" aria-hidden>{curto(nomeComodo(room))}</span></span>
                    <span className="lar-mes__barra"><span style={{ width: `${p}%`, background: corForte(room) }} /></span>
                    <small>{p}%</small>
                  </span>
                );
              })}
            </button>
          );
        })}
      </div>
      <p className="lar-mes__legenda">
        {[...new Set(l.tarefas.map((t) => t.room))].map((r) => <span key={r}><i style={{ background: corComodo(r) }}>{curto(nomeComodo(r))}</i> {nomeComodo(r)}</span>)}
      </p>
      <p className="lar-dica">Toque em um dia para ver e marcar as tarefas dele.</p>
    </>
  );
}
