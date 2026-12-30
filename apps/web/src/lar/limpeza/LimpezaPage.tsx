/**
 * Área Limpeza: Hoje (dias da semana, tarefas do dia e atrasadas), Biblioteca e Estatísticas.
 */
import { useEffect, useMemo, useState } from 'react';
import { NavLink, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom';
import { BarChart3, CalendarDays, ListChecks, Lock, Sun } from 'lucide-react';
import { AlertCircle, Bell,Check, ChevronLeft, ChevronRight, Palmtree, Pencil, Play, Plus, Square, Timer, Search, SlidersHorizontal, X } from 'lucide-react';
import { useOrg } from '../../org/OrgProvider';
import { Botao, Estado } from '../../lib/ui';
import { SoNoPago, usePago } from '../../lib/Premium';
import { COMODOS, corComodo, corForte, nomeComodo } from './catalogo';
import { IconeComodo } from './icones';
import { iniciais, useLimpeza } from './dados';
import { atrasadas, diaDaSemana, doDia, duracao, mediasDaSemana, emFerias, fechado, hojeLocal, indexar, inicioDaSemana, relogio, segundosDesde, somaDias, type Registro, type Tarefa } from './regras';
import { novaTarefa, TarefaForm, type Rascunho } from './TarefaForm';
import { Biblioteca } from './Biblioteca';
import { Estatisticas } from './Estatisticas';
import { Montar } from './Montar';
import { Semana } from './Semana';
import './limpeza.css';

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const SEMANA = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
export const dataBR = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

export type Limpeza = ReturnType<typeof useLimpeza>;

export default function LimpezaPage() {
  const l = useLimpeza();
  const [editando, setEditando] = useState<Rascunho | null>(null);
  const pago = usePago();
  return (
    <div className="lar-pagina lar-limpeza">
      <nav className="lar-abas-icone" aria-label="Limpeza">
        <NavLink end to="/limpeza"><Sun size={22} aria-hidden /><span>Hoje</span></NavLink>
        <NavLink to="/limpeza/semana"><CalendarDays size={22} aria-hidden /><span>Agenda</span></NavLink>
        <NavLink to="/limpeza/biblioteca"><ListChecks size={22} aria-hidden /><span>Tarefas</span></NavLink>
        <NavLink to="/limpeza/estatisticas"><BarChart3 size={22} aria-hidden /><span>Progresso</span>{!pago && <Lock size={12} className="lar-abas-icone__cadeado" aria-label="plano completo" />}</NavLink>
      </nav>
      {l.erro && <p className="estado estado--erro" role="alert">{l.erro}</p>}
      <Routes>
        <Route index element={<Hoje l={l} editar={setEditando} />} />
        <Route path="biblioteca" element={<Biblioteca l={l} editar={setEditando} />} />
        <Route path="estatisticas" element={pago ? <Estatisticas l={l} /> : <SoNoPago titulo="Progresso" texto="Veja quanto tempo a casa leva em cada tarefa, quem fez o quê e dicas para a semana. Faz parte do plano completo." />} />
        <Route path="semana" element={<Semana l={l} />} />
        <Route path="montar" element={pago ? <Montar l={l} /> : <SoNoPago titulo="Montar cronograma automático" texto="O app monta todas as tarefas de cada cômodo para você. No plano grátis, adicione as tarefas uma por uma em Tarefas." />} />
      </Routes>
      {editando && (
        <TarefaForm inicial={editando} membros={l.membros} onFechar={() => setEditando(null)}
          onSalvar={l.salvarTarefa}
          onRemover={editando.id ? () => l.removerTarefa(editando.id!) : undefined} />
      )}
    </div>
  );
}

function Hoje({ l, editar }: { l: Limpeza; editar: (t: Rascunho) => void }) {
  const org = useOrg();
  const navigate = useNavigate();
  const hoje = hojeLocal();
  const [qs] = useSearchParams();
  const [dia, setDia] = useState(() => (/^\d{4}-\d{2}-\d{2}$/.test(qs.get('dia') ?? '') ? qs.get('dia')! : hoje));
  const [filtroAberto, setFiltroAberto] = useState(false);
  const [tempoDe, setTempoDe] = useState<{ id: string; nome: string; min: string } | null>(null);
  const [comodos, setComodos] = useState<string[]>([]);
  const [busca, setBusca] = useState('');
  const [confirmaDispensa, setConfirmaDispensa] = useState(false);
  const ferias ={ inicio: org.active?.vacation_start ?? null, fim: org.active?.vacation_end ?? null };

  const visiveis = useMemo(() => l.tarefas.filter((t) =>
    (!comodos.length || comodos.includes(t.room)) && (!busca.trim() || t.name.toLowerCase().includes(busca.trim().toLowerCase()))),
  [l.tarefas, comodos, busca]);
  const regs = useMemo(() => indexar(l.registros), [l.registros]);
  const itens = doDia(visiveis, dia, regs, ferias);
  const pendentes = itens.filter((i) => !fechado(i.registro));
  const feitas = itens.filter((i) => fechado(i.registro));
  // média de tempo dos últimos 7 dias, por tarefa
  const medias = useMemo(() => mediasDaSemana(l.registros, hoje), [l.registros, hoje]);
  const atrasos = dia === hoje ? atrasadas(visiveis, hoje, regs, ferias) : [];
  const semana = Array.from({ length: 7 }, (_, i) => somaDias(inicioDaSemana(dia), i));
  const nomeDe = (id: string | null) => l.membros.find((m) => m.user_id === id)?.display_name ?? '';

  if (l.carregando) return <Estado kind="carregando">Carregando as tarefas...</Estado>;

  return (
    <>
      <div className="lar-cal">
        <div className="lar-cal__topo">
          <button type="button" className="lar-icone-btn" aria-label="Semana anterior" onClick={() => setDia(somaDias(dia, -7))}><ChevronLeft size={22} aria-hidden /></button>
          <strong>{MESES[+dia.slice(5, 7) - 1]} de {dia.slice(0, 4)}</strong>
          <button type="button" className="lar-icone-btn" aria-label="Próxima semana" onClick={() => setDia(somaDias(dia, 7))}><ChevronRight size={22} aria-hidden /></button>
        </div>
        <div className="lar-cal__dias" role="group" aria-label="Dias da semana">
          {semana.map((d) => (
            <button key={d} type="button" className={`lar-dia${d === dia ? ' lar-dia--sel' : ''}${d === hoje ? ' lar-dia--hoje' : ''}`}
              aria-pressed={d === dia} aria-label={`${SEMANA[diaDaSemana(d)]} ${+d.slice(8, 10)}${d === hoje ? ', hoje' : ''}`} onClick={() => setDia(d)}>
              <span>{SEMANA[diaDaSemana(d)]}</span><b>{+d.slice(8, 10)}</b>
            </button>
          ))}
        </div>
        <div className="lar-cal__acoes">
          {dia !== hoje && <button type="button" className="lar-link" onClick={() => setDia(hoje)}>Voltar para hoje</button>}
          <button type="button" className={`lar-filtro-btn${comodos.length || busca ? ' lar-filtro-btn--on' : ''}`} onClick={() => setFiltroAberto(true)}>
            <SlidersHorizontal size={18} aria-hidden /> Filtrar{comodos.length ? ` (${comodos.length})` : ''}
          </button>
        </div>
      </div>

      {emFerias(dia, ferias) && (
        <div className="lar-aviso"><Palmtree size={22} aria-hidden /> Modo férias até {dataBR(ferias.fim!)}. Nenhuma tarefa conta como atraso.</div>
      )}

      {emFerias(dia, ferias) && l.tarefas.length > 0 ? (
        <div className="lar-vazio">
          <h2>Casa em férias</h2>
          <p>As tarefas voltam a aparecer depois de {dataBR(ferias.fim!)}. Para ver a rotina antes disso, desligue o modo férias no Perfil.</p>
          <Botao onClick={() => navigate('/perfil')}>Ir para o Perfil</Botao>
        </div>
      ) : !l.tarefas.length ? (
        <div className="lar-vazio">
          <h2>Sua rotina de limpeza está vazia</h2>
          <p>Responda algumas perguntas sobre a sua casa e o app monta o cronograma da semana para você.</p>
          <Botao variant='principal' onClick={() => navigate('/limpeza/montar')}>Montar minha rotina</Botao>
          <p className='lar-dica'>Ou escolha tarefas uma a uma na Biblioteca.</p>
        </div>
      ) : (
        <>
          {itens.length > 0 && <ResumoDia total={itens.length} feitas={feitas.length}
            estimado={pendentes.reduce((s, i) => s + (medias.get(i.tarefa.id)?.medio ?? 0), 0)}
            gasto={feitas.reduce((s, i) => s + (typeof i.registro?.duration_seconds === 'number' ? i.registro.duration_seconds : 0), 0)} />}

          <h2 className="lar-secao">{dia === hoje ? 'Tarefas de hoje' : `Tarefas de ${dataBR(dia)}`}</h2>
          {pendentes.length ? (
            <div className="lar-comodos-dia">
              {porComodoDoDia(pendentes).map(([room, lista]) => {
                const doComodo = itens.filter((i) => i.tarefa.room === room);
                return (
                  <section key={room} className="lar-comodo-box" style={{ ['--comodo' as string]: corComodo(room), ['--comodo-forte' as string]: corForte(room) }} aria-label={nomeComodo(room)}>
                    <header className="lar-comodo-box__topo">
                      <span className="lar-comodo-box__icone"><IconeComodo comodo={room} /></span>
                      <h3>{nomeComodo(room)}</h3>
                      <span className="lar-comodo-box__conta">{doComodo.length - lista.length}/{doComodo.length}</span>
                    </header>
                    <ul className="lar-cartoes">
                      {lista.map((i) => (
                        <CartaoTarefa key={i.tarefa.id} t={i.tarefa} responsavel={nomeDe(i.tarefa.assignee)} media={medias.get(i.tarefa.id)} onAbrir={() => editar(i.tarefa)}
                          registro={i.registro} podeConcluir={dia <= hoje} onConcluir={() => l.registrar(i.tarefa.id, [dia], 'done')}
                          onIniciar={() => l.iniciar(i.tarefa.id, dia)} onCancelar={() => l.desfazer(i.tarefa.id, dia)} />
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="lar-vazio lar-vazio--leve">
              <p>{dia > hoje ? 'Nada previsto para este dia.' : feitas.length ? 'Tudo feito por hoje. Bom trabalho!' : 'Nenhuma tarefa prevista para este dia.'}</p>
            </div>
          )}

          {atrasos.length > 0 && (
            <>
              <div className="lar-secao-linha">
                <h2 className="lar-secao lar-secao--atraso">{atrasos.length === 1 ? '1 tarefa atrasada' : `${atrasos.length} tarefas atrasadas`}</h2>
                {atrasos.length > 1 && (confirmaDispensa ? (
                  <span className="lar-secao-linha__acoes">
                    <button type="button" className="lar-mini" onClick={() => { atrasos.forEach((a) => l.registrar(a.tarefa.id, a.datas, 'skipped')); setConfirmaDispensa(false); }}>Sim, dispensar</button>
                    <button type="button" className="lar-mini lar-mini--quieto" onClick={() => setConfirmaDispensa(false)}>Não</button>
                  </span>
                ) : (
                  <button type="button" className="lar-mini lar-mini--quieto" onClick={() => setConfirmaDispensa(true)}>Dispensar todas</button>
                ))}
              </div>
              {confirmaDispensa && <p className="lar-dica">Elas saem da lista e contam como “dispensadas” no Progresso (não como feitas).</p>}
              <ul className="lar-cartoes">
                {atrasos.map((a) => (
                  <li key={a.tarefa.id} className="lar-cartao" style={{ ['--comodo' as string]: corComodo(a.tarefa.room) }}>
                    <button type="button" className="lar-cartao__corpo" onClick={() => editar(a.tarefa)}>
                      <span className="lar-cartao__nome">{a.tarefa.name}</span>
                      <span className="lar-cartao__info">
                        <span className="lar-tag">{nomeComodo(a.tarefa.room)}</span>
                        <span className="lar-atraso"><AlertCircle size={16} aria-hidden />
                          {a.datas.length === 1 ? `Atrasada desde ${dataBR(a.datas[0])}` : `${a.datas.length} vezes, desde ${dataBR(a.datas[0])}`}</span>
                      </span>
                    </button>
                    <div className="lar-cartao__acoes">
                      <button type="button" className="lar-mini" onClick={() => l.registrar(a.tarefa.id, a.datas, 'done')}>{a.datas.length > 1 ? 'Concluir todas' : 'Concluir'}</button>
                      <button type="button" className="lar-mini lar-mini--quieto" onClick={() => l.registrar(a.tarefa.id, a.datas, 'skipped')}>Dispensar</button>
                      <button type="button" className="lar-icone-btn" aria-label={`Editar ou remover ${a.tarefa.name}`} onClick={() => editar(a.tarefa)}><Pencil size={20} aria-hidden /></button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          {feitas.length > 0 && (
            <>
              <h2 className="lar-secao">{feitas.length === 1 ? '1 feita' : `${feitas.length} feitas`}</h2>
              <ul className="lar-cartoes">
                {feitas.map((i) => (
                  <li key={i.tarefa.id} className="lar-cartao lar-cartao--feita">
                    <div className="lar-cartao__corpo">
                      <span className="lar-cartao__nome">{i.tarefa.name}</span>
                      <span className="lar-cartao__info">
                        <span className="lar-tag">{nomeComodo(i.tarefa.room)}</span>
                        {i.registro!.status === 'skipped' ? 'Dispensada' : `Feita${nomeDe(i.registro!.done_by) ? ` por ${nomeDe(i.registro!.done_by)}` : ''}`}
                      </span>
                      {i.registro!.status === 'done' && (
                        <button type="button" className="lar-tempo-btn"
                          onClick={() => setTempoDe({ id: i.tarefa.id, nome: i.tarefa.name, min: typeof i.registro!.duration_seconds === 'number' ? String(Math.round(i.registro!.duration_seconds / 60)) : '' })}>
                          <Timer size={15} aria-hidden />
                          {typeof i.registro!.duration_seconds === 'number' ? `${duracao(i.registro!.duration_seconds)} · alterar` : 'Informar tempo'}
                        </button>
                      )}
                    </div>
                    <button type="button" className="lar-icone-btn" aria-label={`Editar ou remover ${i.tarefa.name}`} onClick={() => editar(i.tarefa)}><Pencil size={20} aria-hidden /></button>
                    <button type="button" className="lar-check lar-check--on" aria-label={`Desmarcar ${i.tarefa.name}`} onClick={() => l.desfazer(i.tarefa.id, dia)}>
                      <Check size={20} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}

      <button type="button" className="lar-fab lar-fab--texto" onClick={() => navigate('/limpeza/biblioteca')}><Plus size={24} aria-hidden /> Adicionar</button>

      {tempoDe && (
        <div className="lar-sheet__fundo" onClick={(e) => { if (e.target === e.currentTarget) setTempoDe(null); }}>
          <form className="lar-sheet" role="dialog" aria-modal="true" aria-labelledby="tempo-tit"
            onSubmit={(e) => {
              e.preventDefault();
              const n = Number(tempoDe.min.replace(',', '.'));
              l.ajustarTempo(tempoDe.id, dia, tempoDe.min.trim() === '' || !(n >= 0) ? null : Math.round(n * 60));
              setTempoDe(null);
            }}>
            <div className="lar-sheet__topo">
              <h2 id="tempo-tit">Quanto tempo levou?</h2>
              <button type="button" className="lar-icone-btn" aria-label="Fechar" onClick={() => setTempoDe(null)}><X size={22} aria-hidden /></button>
            </div>
            <div className="lar-sheet__corpo">
              <p className="lar-apoio">{tempoDe.nome} · {dataBR(dia)}</p>
              <div className="lar-chips">
                {[5, 10, 15, 20, 30, 45, 60].map((m) => (
                  <button key={m} type="button" className={`lar-chip${tempoDe.min === String(m) ? ' lar-chip--on' : ''}`} onClick={() => setTempoDe({ ...tempoDe, min: String(m) })}>
                    {m === 60 ? '1 h' : `${m} min`}
                  </button>
                ))}
              </div>
              <label className="fin-field">
                <span className="fin-field__label">Ou digite os minutos</span>
                <input className="fin-input" inputMode="decimal" value={tempoDe.min} placeholder="Ex.: 25" onChange={(e) => setTempoDe({ ...tempoDe, min: e.target.value })} />
              </label>
              <Botao variant="principal" type="submit">Salvar tempo</Botao>
              {tempoDe.min !== '' && <button type="button" className="lar-link-perigo" onClick={() => { l.ajustarTempo(tempoDe.id, dia, null); setTempoDe(null); }}>Apagar o tempo</button>}
            </div>
          </form>
        </div>
      )}

      {filtroAberto && (
        <div className="lar-sheet__fundo" onClick={() => setFiltroAberto(false)}>
          <div className="lar-sheet" role="dialog" aria-modal="true" aria-labelledby="filtro-titulo" onClick={(e) => e.stopPropagation()}>
            <div className="lar-sheet__topo">
              <h2 id="filtro-titulo">Filtro</h2>
              <button type="button" className="lar-icone-btn" aria-label="Fechar" onClick={() => setFiltroAberto(false)}><X size={22} aria-hidden /></button>
            </div>
            <div className="lar-sheet__corpo">
              <label className="lar-busca"><Search size={18} aria-hidden />
                <input type="search" placeholder="Buscar tarefa" aria-label="Buscar tarefa" value={busca} onChange={(e) => setBusca(e.target.value)} />
              </label>
              <p className="lar-rotulo">Cômodos</p>
              <div className="lar-chips">
                {COMODOS.map((c) => {
                  const on = comodos.includes(c.key);
                  return <button key={c.key} type="button" className={`lar-chip${on ? ' lar-chip--on' : ''}`} aria-pressed={on}
                    onClick={() => setComodos(on ? comodos.filter((x) => x !== c.key) : [...comodos, c.key])}>{c.nome}</button>;
                })}
              </div>
              <Botao variant="principal" onClick={() => setFiltroAberto(false)}>Aplicar</Botao>
              {(comodos.length > 0 || busca) && <Botao onClick={() => { setComodos([]); setBusca(''); }}>Limpar filtro</Botao>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** Agrupa as tarefas do dia por cômodo, na ordem dos cômodos do app. */
function porComodoDoDia<T extends { tarefa: Tarefa }>(lista: T[]): [string, T[]][] {
  const m = new Map<string, T[]>();
  for (const i of lista) m.set(i.tarefa.room, [...(m.get(i.tarefa.room) ?? []), i]);
  const ordem = (k: string) => { const n = COMODOS.findIndex((c) => c.key === k); return n < 0 ? 99 : n; };
  return [...m].sort((a, b) => ordem(a[0]) - ordem(b[0]));
}

/** Quadro colorido do dia: anel de progresso, quanto falta e o tempo. */
function ResumoDia({ total, feitas, estimado, gasto }: { total: number; feitas: number; estimado: number; gasto: number }) {
  const faltam = total - feitas;
  const p = total ? Math.round((feitas / total) * 100) : 0;
  return (
    <div className="lar-resumo-dia" role="status">
      <span className="lar-resumo-dia__anel" style={{ ['--p' as string]: p }} aria-label={`${feitas} de ${total} feitas`}><b>{feitas}/{total}</b></span>
      <div className="lar-resumo-dia__txt">
        <strong>{faltam === 0 ? 'Tudo feito!' : faltam === 1 ? 'Falta 1 tarefa' : `Faltam ${faltam} tarefas`}</strong>
        {faltam > 0 && estimado > 0 && <span>Cerca de {duracao(estimado)} no total</span>}
        {gasto > 0 && <span className="lar-resumo-dia__selo">Tempo hoje: {duracao(gasto)}</span>}
      </div>
    </div>
  );
}

/** Tempo correndo, atualizado a cada segundo. Conta a partir do início salvo no banco. */
function Cronometro({ inicio }: { inicio: string }) {
  const [, tique] = useState(0);
  useEffect(() => { const id = setInterval(() => tique((n) => n + 1), 1000); return () => clearInterval(id); }, []);
  return <span className="lar-cronometro" role="timer" aria-live="off"><Timer size={16} aria-hidden />{relogio(segundosDesde(inicio))}</span>;
}

function CartaoTarefa({ t, responsavel, media, registro, onAbrir, onConcluir, onIniciar, onCancelar, podeConcluir }: {
  t: Tarefa; responsavel: string; media?: { medio: number; vezes: number }; registro: Registro | null; onAbrir: () => void; onConcluir: () => void;
  onIniciar: () => void; onCancelar: () => void; podeConcluir: boolean;
}) {
  const rodando = registro?.status === 'doing' && registro.started_at ? registro.started_at : null;
  return (
    <li className={`lar-cartao${rodando ? ' lar-cartao--rodando' : ''}`} style={{ ['--comodo' as string]: corComodo(t.room) }}>
      <button type="button" className="lar-cartao__corpo" onClick={onAbrir}>
        <span className="lar-cartao__nome">{t.name}{responsavel && <span className="lar-avatar" title={responsavel} aria-label={`Responsável: ${responsavel}`}>{iniciais(responsavel)}</span>}</span>
        <span className="lar-cartao__info">
          <span className="lar-tag">{nomeComodo(t.room)}</span>
          {t.reminder_time && <span className="lar-hora"><Bell size={15} aria-hidden />{t.reminder_time}</span>}
          {rodando && <Cronometro inicio={rodando} />}
          {!rodando && media && <span className="lar-hora" title={`Média de ${media.vezes} vez(es) nos últimos 7 dias`}><Timer size={15} aria-hidden />média {duracao(media.medio)}</span>}
        </span>
      </button>
      <button type="button" className="lar-icone-btn" aria-label={`Editar ou remover ${t.name}`} onClick={onAbrir}><Pencil size={20} aria-hidden /></button>
      {!rodando && (
        <button type="button" className="lar-check" aria-label={`Concluir ${t.name} sem marcar tempo`} disabled={!podeConcluir}
          title={podeConcluir ? 'Concluir sem marcar tempo' : 'Só dá para concluir quando chegar o dia'} onClick={onConcluir} />
      )}
      {podeConcluir && (
        <div className="lar-cartao__acoes">
          {rodando ? (
            <>
              <button type="button" className="lar-mini lar-mini--quieto" onClick={onCancelar}><X size={16} aria-hidden /> Cancelar</button>
              <button type="button" className="lar-mini" onClick={onConcluir}><Square size={14} aria-hidden /> Concluir</button>
            </>
          ) : (
            <button type="button" className="lar-mini lar-mini--quieto" onClick={onIniciar}><Play size={16} aria-hidden /> Iniciar</button>
          )}
        </div>
      )}
    </li>
  );
}
