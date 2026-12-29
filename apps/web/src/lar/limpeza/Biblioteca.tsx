import { useState } from 'react';
import { Check, Pencil, Plus, Wand2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Botao } from '../../lib/ui';
import { CATALOGO, COMODOS, corComodo, ESTACOES, nomeComodo, type TarefaCatalogo } from './catalogo';
import { NOME_FREQUENCIA } from './regras';
import { novaTarefa, type Rascunho } from './TarefaForm';
import type { Limpeza } from './LimpezaPage';

type Aba = 'popular' | 'comodos' | 'estacoes' | 'minhas';

/** A pessoa escolhe quais tarefas entram na rotina. Tarefa já adicionada aparece marcada. */
export function Biblioteca({ l, editar }: { l: Limpeza; editar: (t: Rascunho) => void }) {
  const navigate = useNavigate();
  const [aba, setAba] = useState<Aba>('popular');
  const [comodo, setComodo] = useState(COMODOS[0].key);
  const [estacao, setEstacao] = useState(ESTACOES[0]);
  const adicionadas = new Set(l.tarefas.map((t) => t.catalog_key).filter(Boolean));

  const lista: TarefaCatalogo[] =
    aba === 'popular' ? CATALOGO.filter((c) => c.popular)
      : aba === 'comodos' ? CATALOGO.filter((c) => c.room === comodo && !c.estacao)
        : CATALOGO.filter((c) => c.estacao === estacao);

  const abrir = (c: TarefaCatalogo) => editar(novaTarefa({ room: c.room, name: c.name, frequency: c.frequency, weekdays: c.weekdays ?? [], catalog_key: c.key }));

  return (
    <>
      <h1>Biblioteca de tarefas</h1>
      <p className="lar-apoio">Escolha uma tarefa pronta e toque em + para colocar na sua rotina. Não achou a que queria? Crie a sua.</p>
      <div className='lar-acoes-bib'>
        <Botao variant='principal' icon={Wand2} onClick={() => navigate('/limpeza/montar')}>Montar cronograma</Botao>
        <Botao icon={Plus} onClick={() => editar(novaTarefa())}>Criar tarefa nova</Botao>
      </div>
      <div className="lar-chips lar-chips--abas" role="tablist" aria-label="Seções da biblioteca">
        {([['popular', 'Popular'], ['comodos', 'Cômodos'], ['estacoes', 'Estações'], ['minhas', 'Minhas tarefas']] as [Aba, string][]).map(([k, n]) => (
          <button key={k} type="button" role="tab" aria-selected={aba === k} className={`lar-chip${aba === k ? ' lar-chip--on' : ''}`} onClick={() => setAba(k)}>{n}</button>
        ))}
      </div>

      {aba === 'comodos' && (
        <div className="lar-comodos">
          {COMODOS.map((c) => (
            <button key={c.key} type="button" className={`lar-comodo${comodo === c.key ? ' lar-comodo--on' : ''}`} style={{ background: c.cor }}
              aria-pressed={comodo === c.key} onClick={() => setComodo(c.key)}>{c.nome}</button>
          ))}
        </div>
      )}
      {aba === 'estacoes' && (
        <div className="lar-chips">
          {ESTACOES.map((e) => <button key={e} type="button" className={`lar-chip${estacao === e ? ' lar-chip--on' : ''}`} aria-pressed={estacao === e} onClick={() => setEstacao(e)}>{e}</button>)}
        </div>
      )}

      {aba === 'minhas' ? (
        <>
          {l.tarefas.length ? (
            <ul className="lar-cartoes">
              {l.tarefas.map((t) => (
                <li key={t.id} className="lar-cartao" style={{ ['--comodo' as string]: corComodo(t.room) }}>
                  <button type="button" className="lar-cartao__corpo" onClick={() => editar(t)}>
                    <span className="lar-cartao__sup">{nomeComodo(t.room)}</span>
                    <span className="lar-cartao__nome">{t.name}</span>
                    <span className="lar-cartao__info">{NOME_FREQUENCIA[t.frequency]}{t.reminder_time ? ` · ${t.reminder_time}` : ''}</span>
                  </button>
                  <button type="button" className="lar-mini lar-mini--quieto" onClick={() => editar(t)}><Pencil size={16} aria-hidden /> Editar</button>
                </li>
              ))}
            </ul>
          ) : <p className="lar-apoio">Você ainda não tem tarefas na rotina.</p>}
          <Botao variant="principal" icon={Plus} onClick={() => editar(novaTarefa())}>Criar tarefa própria</Botao>
        </>
      ) : (
        <ul className="lar-cartoes">
          {lista.map((c) => {
            const ja = adicionadas.has(c.key);
            return (
              <li key={c.key} className="lar-cartao" style={{ ['--comodo' as string]: corComodo(c.room) }}>
                <div className="lar-cartao__corpo">
                  <span className="lar-cartao__sup">{nomeComodo(c.room)}</span>
                  <span className="lar-cartao__nome">{c.name}</span>
                  <span className="lar-cartao__info">{NOME_FREQUENCIA[c.frequency]}</span>
                </div>
                {ja
                  ? <span className="lar-check lar-check--on" role="img" aria-label="Já está na sua rotina"><Check size={20} aria-hidden /></span>
                  : <button type="button" className="lar-add" aria-label={`Adicionar ${c.name}`} onClick={() => abrir(c)}><Plus size={22} aria-hidden /></button>}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
