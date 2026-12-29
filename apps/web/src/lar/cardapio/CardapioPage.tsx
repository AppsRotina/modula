/**
 * Área Cardápio: a semana da casa com as refeições (receitas ou texto livre),
 * custo estimado e "Gerar lista de compras" com os ingredientes somados.
 */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronLeft, ChevronRight, Copy, Flame, Pencil, Plus, Search, ShoppingCart, Trash2, Users, Wallet, X } from 'lucide-react';
import { Botao, Estado } from '../../lib/ui';
import { categoria } from '../compras/catalogo';
import { useCompras } from '../compras/dados';
import { avisoDaLista, juntarNaLista } from '../compras/juntar';
import { qtd, reais, semAcento } from '../compras/regras';
import { hojeLocal, inicioDaSemana, somaDias } from '../limpeza/regras';
import { useAlimentos, useReceitas } from '../receitas/dados';
import { nomeCategoriaReceita } from '../receitas/regras';
import { useCardapio } from './dados';
import { MesCardapio } from './MesCardapio';
import { gruposDa, resumoPrato } from './simples';
import { copiarSemana, custoDoPeriodo, diasDaSemana, kcalPorPessoa, listaDoPeriodo, REFEICOES, type Entrada, type Refeicao } from './regras';
import '../compras/compras.css';
import '../receitas/receitas.css';
import './cardapio.css';

const SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const dataCurta = (d: string) => { const [, m, dia] = d.split('-'); return `${dia}/${m}`; };
const nomeRefeicao = (k: Refeicao) => REFEICOES.find((r) => r.key === k)!.nome;

export default function CardapioPage() {
  const navigate = useNavigate();
  const hoje = hojeLocal();
  const [inicio, setInicio] = useState(() => inicioDaSemana(hoje));
  const card = useCardapio(inicio);
  const rec = useReceitas();
  const ali = useAlimentos();
  const compras = useCompras();
  const [editando, setEditando] = useState<(Omit<Entrada, 'id'> & { id?: string }) | null>(null);
  const [gerando, setGerando] = useState(false);
  const [aviso, setAviso] = useState('');
  type Vista = 'quadro' | 'mes' | 'lista';
  const [vista, setVista] = useState<Vista>(() => { const v = localStorage.getItem('lar-cardapio-vista'); return v === 'lista' || v === 'mes' ? v : 'quadro'; });
  const mudarVista = (v: Vista) => { setVista(v); localStorage.setItem('lar-cardapio-vista', v); };
  const quadro = vista === 'quadro';

  const dias = useMemo(() => diasDaSemana(inicio), [inicio]);
  const daSemana = useMemo(() => card.entradas.filter((e) => dias.includes(e.day)), [card.entradas, dias]);
  const passada = useMemo(() => copiarSemana(card.entradas, somaDias(inicio, -7), inicio), [card.entradas, inicio]);
  const mapaRec = useMemo(() => new Map(rec.receitas.map((r) => [r.id, r])), [rec.receitas]);
  const cu = useMemo(() => custoDoPeriodo(daSemana, mapaRec, ali.mapa, compras.precos), [daSemana, mapaRec, ali.mapa, compras.precos]);
  const comReceita = daSemana.filter((e) => e.recipe_id || e.items?.length).length;

  const ordemRefeicao = (m: Refeicao) => REFEICOES.findIndex((r) => r.key === m);
  const titulo = `${dataCurta(dias[0])} a ${dataCurta(dias[6])}`;

  return (
    <div className="lar-pagina lar-cardapio lar-receitas">
      <h1>Cardápio</h1>
      <div className="lar-cal__topo lar-semana">
        <button type="button" className="lar-icone-btn" aria-label="Semana anterior" onClick={() => setInicio(somaDias(inicio, -7))}><ChevronLeft size={22} aria-hidden /></button>
        <strong aria-live="polite">{inicio === inicioDaSemana(hoje) ? 'Esta semana' : 'Semana'} · {titulo}</strong>
        <button type="button" className="lar-icone-btn" aria-label="Próxima semana" onClick={() => setInicio(somaDias(inicio, 7))}><ChevronRight size={22} aria-hidden /></button>
      </div>
      {inicio !== inicioDaSemana(hoje) && (
        <div className="lar-cal__acoes"><button type="button" className="lar-link" onClick={() => setInicio(inicioDaSemana(hoje))}>Voltar para esta semana</button></div>
      )}
      {card.erro && <p className="estado estado--erro" role="alert">{card.erro}</p>}

      <div className="lar-resumo lar-resumo--2">
        <div><span>Refeições planejadas</span><b>{daSemana.length}</b><small>{comReceita} entram na lista</small></div>
        <div><span>Custo estimado</span><b>{cu.total ? reais(cu.total) : '—'}</b>
          {cu.incompletas > 0 && <small>parcial: {cu.incompletas} sem preço completo</small>}</div>
      </div>
      <div className="lar-cardapio__acoes">
        <Botao variant="principal" icon={ShoppingCart} disabled={!comReceita} onClick={() => setGerando(true)}>Gerar lista de compras</Botao>
        {!daSemana.length && passada.length > 0 && (
          <Botao icon={Copy} onClick={async () => { const m = await card.salvarVarias(passada); setAviso(m || `${passada.length} refeição(ões) copiada(s) da semana passada.`); }}>
            Repetir a semana passada
          </Botao>
        )}
      </div>

      <div className="lar-chips" role="tablist" aria-label="Visualização">
        {([['quadro', 'Semana'], ['mes', 'Mês'], ['lista', 'Lista']] as [Vista, string][]).map(([k, n]) => (
          <button key={k} type="button" role="tab" aria-selected={vista === k} className={`lar-chip${vista === k ? ' lar-chip--on' : ''}`} onClick={() => mudarVista(k)}>{n}</button>
        ))}
      </div>

      {vista === "mes" ? <MesCardapio onAbrirDia={(d) => { setInicio(inicioDaSemana(d)); mudarVista("quadro"); }} /> : card.carregando ? <Estado kind="carregando">Carregando o cardápio...</Estado> : (
        <ol className={`lar-dias-cardapio${quadro ? " lar-dias-cardapio--quadro" : ""}`}>
          {dias.map((d, i) => {
            const doDia = daSemana.filter((e) => e.day === d).sort((a, b) => ordemRefeicao(a.meal) - ordemRefeicao(b.meal));
            return (
              <li key={d} className={`lar-dia-card${d === hoje ? ' lar-dia-card--hoje' : ''}`}>
                <div className="lar-dia-card__topo">
                  <h2>{SEMANA[i]} <span>{dataCurta(d)}</span></h2>
                  {d === hoje && <span className="lar-selo-hoje">Hoje</span>}
                </div>
                {doDia.length > 0 && (
                  <ul className="lar-refeicoes">
                    {doDia.map((e) => {
                      const r = e.recipe_id ? mapaRec.get(e.recipe_id) : undefined;
                      const k = kcalPorPessoa(e, mapaRec, ali.mapa);
                      return (
                        <li key={e.id} className={`lar-ref--${e.meal}`}>
                          <span className="lar-refeicao__tipo">{nomeRefeicao(e.meal)}</span>
                          {r ? (
                            <button type="button" className="lar-refeicao__nome" onClick={() => navigate(`/receitas/${r.id}`)}>{r.name}</button>
                          ) : <span className="lar-refeicao__nome">{e.free_text ?? 'Receita removida'}</span>}
                          <span className="lar-refeicao__info">
                            {(r || !!e.items?.length) && <span className="lar-hora"><Users size={14} aria-hidden />{e.servings}</span>}
                            {k != null && <span className="lar-hora"><Flame size={14} aria-hidden />{k} kcal</span>}
                          </span>
                          <span className="lar-refeicao__acoes">
                            <button type="button" className="lar-icone-btn" aria-label={`Editar ${nomeRefeicao(e.meal)} de ${SEMANA[i]}`} onClick={() => setEditando(e)}><Pencil size={18} aria-hidden /></button>
                            <button type="button" className="lar-icone-btn" aria-label={`Tirar ${nomeRefeicao(e.meal)} de ${SEMANA[i]}`} onClick={() => card.remover(e.id)}><Trash2 size={18} aria-hidden /></button>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <button type="button" className="lar-dia-card__add"
                  onClick={() => setEditando({ day: d, meal: proximaRefeicao(doDia.map((x) => x.meal)), recipe_id: null, free_text: null, items: null, servings: 4 })}>
                  <Plus size={18} aria-hidden /> Adicionar refeição
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {editando && (
        <RefeicaoForm valor={editando} dias={dias} receitas={rec.receitas} onFechar={() => setEditando(null)}
          onNovaReceita={() => navigate('/receitas/nova')}
          onSalvar={async (v) => { const m = await card.salvar(v); if (m) return m; setEditando(null); return ''; }} />
      )}
      {gerando && (
        <GerarLista itens={listaDoPeriodo(daSemana, mapaRec, ali.mapa)} titulo={titulo} onFechar={() => setGerando(false)}
          onConfirmar={(itens) => { const r = juntarNaLista(compras, itens); setGerando(false); setAviso(avisoDaLista(r)); }} />
      )}
      {aviso && <p className="lar-toast" role="status" onClick={() => setAviso('')}>{aviso}</p>}
    </div>
  );
}

/** Sugere a próxima refeição ainda vazia do dia (almoço primeiro). */
function proximaRefeicao(usadas: Refeicao[]): Refeicao {
  return (['almoco', 'jantar', 'cafe', 'lanche', 'ceia'] as Refeicao[]).find((m) => !usadas.includes(m)) ?? 'almoco';
}

function RefeicaoForm({ valor, dias, receitas, onFechar, onSalvar, onNovaReceita }: {
  valor: Omit<Entrada, 'id'> & { id?: string }; dias: string[]; receitas: ReturnType<typeof useReceitas>['receitas'];
  onFechar: () => void; onSalvar: (v: Omit<Entrada, 'id'> & { id?: string }) => Promise<string>; onNovaReceita: () => void;
}) {
  const [v, setV] = useState(valor);
  const [modo, setModo] = useState<'receita' | 'simples' | 'livre'>(valor.items?.length ? 'simples' : valor.free_text ? 'livre' : 'receita');
  const [prato, setPrato] = useState<string[]>(valor.items ?? []);
  const alternar = (nome: string) => setPrato((p) => (p.includes(nome) ? p.filter((x) => x !== nome) : [...p, nome]));
  const [busca, setBusca] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const achadas = useMemo(() => {
    const t = semAcento(busca.trim());
    return receitas.filter((r) => !t || semAcento(r.name).includes(t))
      .sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.name.localeCompare(b.name, 'pt-BR'));
  }, [busca, receitas]);
  const escolhida = receitas.find((r) => r.id === v.recipe_id);

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (modo === 'receita' && !v.recipe_id) return setErro('Escolha uma receita.');
    if (modo === 'simples' && !prato.length) return setErro('Escolha pelo menos um alimento do prato.');
    if (modo === 'livre' && !v.free_text?.trim()) return setErro('Escreva o que vai ter nesta refeição.');
    setSalvando(true);
    const m = await onSalvar(
      modo === 'receita' ? { ...v, free_text: null, items: null }
        : modo === 'simples' ? { ...v, recipe_id: null, items: prato, free_text: resumoPrato(prato).slice(0, 80) }
          : { ...v, recipe_id: null, items: null, free_text: v.free_text!.trim(), servings: 1 });
    setSalvando(false);
    if (m) setErro(m);
  };

  return (
    <div className="lar-sheet__fundo" onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <form className="lar-sheet" role="dialog" aria-modal="true" aria-labelledby="ref-tit" onSubmit={salvar}>
        <div className="lar-sheet__topo">
          <h2 id="ref-tit">{valor.id ? 'Editar refeição' : 'Adicionar refeição'}</h2>
          <button type="button" className="lar-icone-btn" aria-label="Fechar" onClick={onFechar}><X size={22} aria-hidden /></button>
        </div>
        <div className="lar-sheet__corpo">
          <label className="fin-field"><span className="fin-field__label">Dia</span>
            <select className="fin-input" value={v.day} onChange={(e) => setV({ ...v, day: e.target.value })}>
              {dias.map((d, i) => <option key={d} value={d}>{SEMANA[i]}, {dataCurta(d)}</option>)}
            </select></label>
          <div>
            <p className="lar-rotulo">Refeição</p>
            <div className="lar-chips">
              {REFEICOES.map((r) => (
                <button key={r.key} type="button" className={`lar-chip${v.meal === r.key ? ' lar-chip--on' : ''}`} aria-pressed={v.meal === r.key}
                  onClick={() => setV({ ...v, meal: r.key })}>{r.nome}</button>
              ))}
            </div>
          </div>
          <div className="lar-seg lar-seg--3 lar-seg--botoes" role="group" aria-label="O que vai ter">
            <button type="button" className={modo === 'simples' ? 'active' : ''} aria-pressed={modo === 'simples'} onClick={() => setModo('simples')}>Prato simples</button>
            <button type="button" className={modo === 'receita' ? 'active' : ''} aria-pressed={modo === 'receita'} onClick={() => setModo('receita')}>Receita</button>
            <button type="button" className={modo === 'livre' ? 'active' : ''} aria-pressed={modo === 'livre'} onClick={() => setModo('livre')}>Outro</button>
          </div>

          {modo === 'simples' ? (
            <>
              {prato.length > 0 && <p className="lar-prato-resumo" aria-live="polite"><b>Prato:</b> {resumoPrato(prato)}</p>}
              {gruposDa(v.meal).map((g) => {
                const n = g.opcoes.filter((o) => prato.includes(o.nome)).length;
                return (
                  <fieldset key={g.key} className="lar-grupo">
                    <legend>{g.nome}{n > 0 && <span className="lar-grupo__n">{n}</span>} <small>{g.dica}</small></legend>
                    <div className="lar-chips">
                      {g.opcoes.map((o) => (
                        <button key={o.nome} type="button" className={`lar-chip${prato.includes(o.nome) ? ' lar-chip--on' : ''}`}
                          aria-pressed={prato.includes(o.nome)} onClick={() => alternar(o.nome)}>{o.nome}</button>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
              <div className="lar-vezes">
                <span>Pessoas <small className="lar-dica">(para a lista de compras)</small></span>
                <div className="lar-vezes__ctl">
                  <button type="button" className="lar-chip" aria-label="Menos uma pessoa" onClick={() => setV({ ...v, servings: Math.max(1, v.servings - 1) })}>−</button>
                  <b aria-live="polite">{v.servings}</b>
                  <button type="button" className="lar-chip" aria-label="Mais uma pessoa" onClick={() => setV({ ...v, servings: Math.min(100, v.servings + 1) })}>+</button>
                </div>
              </div>
            </>
          ) : modo === 'receita' ? (
            <>
              {!receitas.length ? (
                <div className="lar-vazio lar-vazio--leve">
                  <p>Você ainda não tem receitas.</p>
                  <Botao icon={Plus} onClick={onNovaReceita}>Cadastrar receita</Botao>
                </div>
              ) : (
                <>
                  <label className="lar-busca"><Search size={20} aria-hidden />
                    <span className="sr-only">Buscar receita</span>
                    <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar receita" />
                  </label>
                  <ul className="lar-opcoes lar-opcoes--receitas" role="listbox" aria-label="Receitas">
                    {achadas.map((r) => (
                      <li key={r.id} role="option" aria-selected={v.recipe_id === r.id}>
                        <button type="button" className={v.recipe_id === r.id ? 'lar-opcao--on' : ''}
                          onClick={() => setV({ ...v, recipe_id: r.id, servings: v.recipe_id === r.id ? v.servings : r.servings })}>
                          <span className="lar-opcao__marca" aria-hidden>{v.recipe_id === r.id ? '✓' : ''}</span>
                          <span>{r.name}</span>
                          <small>{nomeCategoriaReceita(r.category)}</small>
                        </button>
                      </li>
                    ))}
                    {!achadas.length && <li className="lar-apoio">Nenhuma receita com esse nome.</li>}
                  </ul>
                </>
              )}
              {escolhida && (
                <div className="lar-vezes">
                  <span>Porções <small className="lar-dica">(a receita rende {escolhida.servings})</small></span>
                  <div className="lar-vezes__ctl">
                    <button type="button" className="lar-chip" aria-label="Menos uma porção" onClick={() => setV({ ...v, servings: Math.max(1, v.servings - 1) })}>−</button>
                    <b aria-live="polite">{v.servings}</b>
                    <button type="button" className="lar-chip" aria-label="Mais uma porção" onClick={() => setV({ ...v, servings: Math.min(100, v.servings + 1) })}>+</button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <label className="fin-field"><span className="fin-field__label">O que vai ter</span>
              <input className="fin-input" value={v.free_text ?? ''} maxLength={80} placeholder="Ex.: Pizza, Comer fora, Sobras"
                onChange={(e) => setV({ ...v, free_text: e.target.value })} /></label>
          )}

          {erro && <p className="estado estado--erro" role="alert">{erro}</p>}
          <Botao variant="principal" type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</Botao>
        </div>
      </form>
    </div>
  );
}

function GerarLista({ itens, titulo, onFechar, onConfirmar }: {
  itens: ReturnType<typeof listaDoPeriodo>; titulo: string; onFechar: () => void; onConfirmar: (i: ReturnType<typeof listaDoPeriodo>) => void;
}) {
  const [fora, setFora] = useState<Set<string>>(new Set());
  const escolhidos = itens.filter((i) => !fora.has(i.name));
  return (
    <div className="lar-sheet__fundo" onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <div className="lar-sheet" role="dialog" aria-modal="true" aria-labelledby="gerar-tit">
        <div className="lar-sheet__topo">
          <h2 id="gerar-tit">Lista da semana</h2>
          <button type="button" className="lar-icone-btn" aria-label="Fechar" onClick={onFechar}><X size={22} aria-hidden /></button>
        </div>
        <div className="lar-sheet__corpo">
          <p className="lar-apoio"><CalendarDays size={16} aria-hidden /> {titulo}. Ingredientes das receitas e pratos simples, já somados e ajustados às porções. Desmarque o que já tem em casa.</p>
          <ul className="lar-marcar">
            {itens.map((i) => (
              <li key={i.name}>
                <label style={{ ['--cat' as string]: categoria(i.category).cor }}>
                  <input type="checkbox" checked={!fora.has(i.name)}
                    onChange={() => setFora((s) => { const n = new Set(s); if (n.has(i.name)) n.delete(i.name); else n.add(i.name); return n; })} />
                  <span className="lar-cat__bola" aria-hidden />
                  <span>{i.name}</span>
                  <b>{qtd(i)}</b>
                </label>
              </li>
            ))}
          </ul>
          {!itens.length && <p className="lar-apoio">As refeições da semana não têm ingredientes para comprar.</p>}
          <Botao variant="principal" icon={Wallet} disabled={!escolhidos.length} onClick={() => onConfirmar(escolhidos)}>Adicionar {escolhidos.length} item(ns) à lista</Botao>
        </div>
      </div>
    </div>
  );
}
