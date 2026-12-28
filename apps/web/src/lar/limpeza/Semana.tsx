/** Quadro da semana: uma coluna por dia, tarefas agrupadas por cômodo, com caixa de marcar, % e duração. */
import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useOrg } from '../../org/OrgProvider';
import { Estado } from '../../lib/ui';
import { corComodo, nomeComodo } from './catalogo';
import { doDia, duracao, fechado, hojeLocal, indexar, inicioDaSemana, somaDias } from './regras';
import type { Limpeza } from './LimpezaPage';

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export function Semana({ l }: { l: Limpeza }) {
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
