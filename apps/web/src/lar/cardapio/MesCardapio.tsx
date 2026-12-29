/** Calendário do mês do Cardápio: em cada dia, as refeições com a cor de cada uma. Tocar no dia abre a semana dele. */
import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Estado } from '../../lib/ui';
import { hojeLocal, somaDias } from '../limpeza/regras';
import { useReceitas } from '../receitas/dados';
import { useCardapio } from './dados';
import { REFEICOES } from './regras';
import { resumoPrato } from './simples';
import '../limpeza/limpeza.css';

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const CAB = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const ordem = (m: string) => REFEICOES.findIndex((r) => r.key === m);
const nome = (m: string) => REFEICOES.find((r) => r.key === m)?.nome ?? m;

export function MesCardapio({ onAbrirDia }: { onAbrirDia: (d: string) => void }) {
  const hoje = hojeLocal();
  const [mes, setMes] = useState(hoje.slice(0, 7));
  const primeiro = `${mes}-01`;
  const ultimo = somaDias(`${somaDias(`${mes}-28`, 4).slice(0, 7)}-01`, -1);
  const ini = somaDias(primeiro, -new Date(`${primeiro}T12:00`).getDay());
  const fim = somaDias(ultimo, 6 - new Date(`${ultimo}T12:00`).getDay());
  // o hook carrega desde 7 dias antes do início
  const card = useCardapio(somaDias(ini, 7), fim);
  const rec = useReceitas();
  const nomes = useMemo(() => new Map(rec.receitas.map((r) => [r.id, r.name])), [rec.receitas]);
  const dias: string[] = [];
  for (let d = ini; d <= fim; d = somaDias(d, 1)) dias.push(d);
  const mover = (n: number) => { const d = new Date(`${primeiro}T12:00`); d.setMonth(d.getMonth() + n); setMes(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`); };

  return (
    <>
      <div className="lar-cal__topo">
        <button type="button" className="lar-icone-btn" aria-label="Mês anterior" onClick={() => mover(-1)}><ChevronLeft size={22} aria-hidden /></button>
        <strong>{MESES[+mes.slice(5) - 1]} de {mes.slice(0, 4)}</strong>
        <button type="button" className="lar-icone-btn" aria-label="Próximo mês" onClick={() => mover(1)}><ChevronRight size={22} aria-hidden /></button>
      </div>
      {mes !== hoje.slice(0, 7) && <div className="lar-cal__acoes"><button type="button" className="lar-link" onClick={() => setMes(hoje.slice(0, 7))}>Voltar para este mês</button></div>}
      {card.carregando ? <Estado kind="carregando">Carregando o cardápio...</Estado> : (
        <div className="lar-mes" role="grid" aria-label={`${MESES[+mes.slice(5) - 1]} de ${mes.slice(0, 4)}`}>
          {CAB.map((c) => <span key={c} className="lar-mes__cab" role="columnheader">{c}</span>)}
          {dias.map((d) => {
            const fora = d.slice(0, 7) !== mes;
            const doDia = fora ? [] : card.entradas.filter((e) => e.day === d).sort((a, b) => ordem(a.meal) - ordem(b.meal));
            return (
              <button key={d} type="button" role="gridcell" disabled={fora}
                className={`lar-mes__dia${fora ? ' lar-mes__dia--fora' : ''}${d === hoje ? ' lar-mes__dia--hoje' : ''}`}
                aria-label={`${+d.slice(8)} de ${MESES[+d.slice(5, 7) - 1]}: ${doDia.length ? doDia.map((e) => nome(e.meal)).join(', ') : 'nada planejado'}`}
                onClick={() => onAbrirDia(d)}>
                <span className="lar-mes__num">{+d.slice(8)}</span>
                {doDia.map((e) => {
                  const prato = e.recipe_id ? nomes.get(e.recipe_id) : e.items?.length ? resumoPrato(e.items) : e.free_text;
                  return (
                    <span key={e.id} className={`lar-mes__ref lar-ref--${e.meal}`}>
                      <b>{nome(e.meal)}</b>{prato && <small>{prato}</small>}
                    </span>
                  );
                })}
              </button>
            );
          })}
        </div>
      )}
      <p className="lar-dica">Toque em um dia para ver e editar a semana dele.</p>
    </>
  );
}
