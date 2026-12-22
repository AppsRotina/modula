import { useState } from 'react';
import { X } from 'lucide-react';
import { Botao, Campo } from '../../lib/ui';
import { COMODOS } from './catalogo';
import { hojeLocal, NOME_FREQUENCIA, type Frequencia, type Tarefa } from './regras';
import type { Membro } from './dados';

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export type Rascunho = Omit<Tarefa, 'id'> & { id?: string };

export function novaTarefa(p: Partial<Rascunho> = {}): Rascunho {
  return { room: 'cozinha', name: '', frequency: 'weekly', weekdays: [], start_date: hojeLocal(), reminder_time: null, assignee: null, catalog_key: null, ...p };
}

/** Painel que sobe de baixo para criar ou editar uma tarefa. */
export function TarefaForm({ inicial, membros, onSalvar, onRemover, onFechar }: {
  inicial: Rascunho;
  membros: Membro[];
  onSalvar: (t: Rascunho) => Promise<string | null>;
  onRemover?: () => Promise<string | null>;
  onFechar: () => void;
}) {
  const [t, setT] = useState<Rascunho>(inicial);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [confirmaRemover, setConfirmaRemover] = useState(false);
  const muda = (p: Partial<Rascunho>) => setT((x) => ({ ...x, ...p }));
  const usaDias = t.frequency === 'weekly' || t.frequency === 'biweekly';

  const salvar = async () => {
    if (!t.name.trim()) { setErro('Dê um nome à tarefa.'); return; }
    setSalvando(true);
    const e = await onSalvar({ ...t, name: t.name.trim(), weekdays: usaDias ? t.weekdays : [] });
    setSalvando(false);
    if (e) setErro(e); else onFechar();
  };

  return (
    <div className="lar-sheet__fundo" onClick={onFechar}>
      <div className="lar-sheet" role="dialog" aria-modal="true" aria-labelledby="tarefa-titulo" onClick={(e) => e.stopPropagation()}>
        <div className="lar-sheet__topo">
          <h2 id="tarefa-titulo">{t.id ? 'Editar tarefa' : 'Nova tarefa'}</h2>
          <button type="button" className="lar-icone-btn" aria-label="Fechar" onClick={onFechar}><X size={22} aria-hidden /></button>
        </div>
        <div className="lar-sheet__corpo">
          <Campo label="Tarefa">{(p) => <input {...p} maxLength={80} value={t.name} placeholder="Ex.: Limpar o fogão" onChange={(e) => muda({ name: e.target.value })} />}</Campo>
          <Campo label="Cômodo">{(p) => (
            <select {...p} value={t.room} onChange={(e) => muda({ room: e.target.value })}>
              {COMODOS.map((c) => <option key={c.key} value={c.key}>{c.nome}</option>)}
            </select>
          )}</Campo>
          <Campo label="Frequência">{(p) => (
            <select {...p} value={t.frequency} onChange={(e) => muda({ frequency: e.target.value as Frequencia })}>
              {(Object.keys(NOME_FREQUENCIA) as Frequencia[]).map((f) => <option key={f} value={f}>{NOME_FREQUENCIA[f]}</option>)}
            </select>
          )}</Campo>
          {usaDias && (
            <fieldset className="lar-dias">
              <legend>Em quais dias?</legend>
              {DIAS.map((d, i) => {
                const on = t.weekdays.includes(i);
                return (
                  <button key={d} type="button" className={`lar-chip${on ? ' lar-chip--on' : ''}`} aria-pressed={on}
                    onClick={() => muda({ weekdays: on ? t.weekdays.filter((x) => x !== i) : [...t.weekdays, i].sort() })}>{d}</button>
                );
              })}
              <p className="lar-dica">Sem dia marcado, repete no mesmo dia da semana do início.</p>
            </fieldset>
          )}
          <Campo label={t.frequency === 'once' ? 'Data' : 'Começa em'}>{(p) => <input {...p} type="date" value={t.start_date} onChange={(e) => muda({ start_date: e.target.value })} />}</Campo>
          <Campo label="Horário do lembrete (opcional)">{(p) => <input {...p} type="time" value={t.reminder_time ?? ''} onChange={(e) => muda({ reminder_time: e.target.value || null })} />}</Campo>
          <Campo label="Responsável (opcional)">{(p) => (
            <select {...p} value={t.assignee ?? ''} onChange={(e) => muda({ assignee: e.target.value || null })}>
              <option value="">Qualquer pessoa da casa</option>
              {membros.map((m) => <option key={m.user_id} value={m.user_id}>{m.display_name}</option>)}
            </select>
          )}</Campo>
          {erro && <p className="estado estado--erro" role="alert">{erro}</p>}
          <Botao variant="principal" disabled={salvando} onClick={salvar}>{t.id ? 'Salvar alterações' : 'Adicionar à rotina'}</Botao>
          {onRemover && (confirmaRemover ? (
            <div className="lar-confirma">
              <p>Remover esta tarefa da rotina? O histórico dela também sai das estatísticas.</p>
              <Botao onClick={async () => { const e = await onRemover(); if (e) setErro(e); else onFechar(); }}>Sim, remover</Botao>
              <Botao onClick={() => setConfirmaRemover(false)}>Manter</Botao>
            </div>
          ) : <button type="button" className="lar-link-perigo" onClick={() => setConfirmaRemover(true)}>Remover tarefa</button>)}
        </div>
      </div>
    </div>
  );
}
