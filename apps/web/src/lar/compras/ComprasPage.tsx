/**
 * Área Compras: lista da casa por categoria (pílulas coloridas), cesta,
 * esperado x pago, finalizar compra e histórico.
 */
import { useMemo, useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { ChevronDown, CloudOff, Receipt, Pencil, Plus, ShoppingBasket, Undo2, Trash2, X } from 'lucide-react';
import { Botao, Estado } from '../../lib/ui';
import { CATEGORIAS, categoria, UNIDADES } from './catalogo';
import { novoId, useCompras, useOpcoes } from './dados';
import { adivinharCategoria, buscarOpcoes, esperadoDoItem, precoLembrado, totalPorCategoria, lerEntrada, lerValor, porCategoria, qtd, reais, semAcento, totais, type Item, type Opcao } from './regras';
import { ImportarNota } from './ImportarNota';
import './compras.css';

type Compras = ReturnType<typeof useCompras>;

export default function ComprasPage() {
  const c = useCompras();
  return (
    <div className="lar-pagina lar-compras">
      <nav className="lar-seg lar-seg--2" aria-label="Seções de Compras">
        <NavLink to="/compras" end>Lista</NavLink>
        <NavLink to="/compras/historico">Histórico</NavLink>
      </nav>
      {c.offline && (
        <p className="lar-aviso lar-aviso--offline" role="status"><CloudOff size={20} aria-hidden />
          Sem internet. Pode continuar usando a lista{c.pendentes ? `: ${c.pendentes} mudança(s) serão salvas quando a conexão voltar` : ''}.
        </p>
      )}
      {c.erro && <p className="estado estado--erro" role="alert">{c.erro}</p>}
      <Routes>
        <Route index element={<Lista c={c} />} />
        <Route path="historico" element={<Historico c={c} />} />
      </Routes>
    </div>
  );
}

function Lista({ c }: { c: Compras }) {
  const [texto, setTexto] = useState('');
  const [editando, setEditando] = useState<Item | null>(null);
  const [finalizando, setFinalizando] = useState(false);
  const [importando, setImportando] = useState(false);
  const [avisoNota, setAvisoNota] = useState('');
  const [fechadas, setFechadas] = useState<Set<string>>(new Set());
  const opcoes = useOpcoes();
  const t = useMemo(() => totais(c.itens), [c.itens]);
  const grupos = useMemo(() => porCategoria(c.itens), [c.itens]);
  const porCat = useMemo(() => totalPorCategoria(c.itens), [c.itens]);
  const cesta = useMemo(() => c.itens.filter((i) => i.in_cart).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')), [c.itens]);
  const achados = useMemo(() => buscarOpcoes(texto, opcoes), [texto, opcoes]);

  if (c.carregando) return <Estado kind="carregando">Carregando a lista...</Estado>;

  /** Põe na lista: com uma opção escolhida usa o nome e a categoria dela; senão, o que foi digitado. */
  const incluir = (escolha?: Opcao) => {
    if (!texto.trim() && !escolha) return;
    const lido = lerEntrada(texto);
    const nome = escolha ? escolha.nome : lido.name;
    const igual = c.itens.find((i) => !i.in_cart && i.name.toLowerCase() === nome.toLowerCase());
    if (igual) c.salvar({ ...igual, quantity: igual.unit === lido.unit ? igual.quantity + lido.quantity : lido.quantity, unit: lido.unit });
    else c.salvar({
      id: novoId(), name: nome, quantity: lido.quantity, unit: lido.unit,
      category: escolha ? escolha.category : adivinharCategoria(nome), food_id: escolha?.food_id ?? null,
      expected_price: precoLembrado(c.precos, { name: nome, food_id: escolha?.food_id ?? null, unit: lido.unit }), paid_price: null, in_cart: false, note: null,
    });
    setTexto('');
  };
  const adicionar = (e: React.FormEvent) => {
    e.preventDefault();
    // Enter: se o digitado é igual a uma opção, usa ela (fica ligada à TACO)
    const exata = achados.find((o) => semAcento(o.nome) === semAcento(lerEntrada(texto).name));
    incluir(exata);
  };
  const alternar = (k: string) => setFechadas((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  return (
    <>
      <h1>Lista de compras</h1>

      <form className="lar-add-item" onSubmit={adicionar}>
        <label className="sr-only" htmlFor="novo-item">Adicionar item</label>
        <input id="novo-item" className="fin-input" value={texto} onChange={(e) => setTexto(e.target.value)}
          placeholder="Ex.: arroz, 2 kg feijão" autoComplete="off" enterKeyHint="done"
          role="combobox" aria-expanded={achados.length > 0} aria-controls="opcoes-item" aria-autocomplete="list" />
        <button type="submit" className="lar-add" aria-label="Adicionar item"><Plus size={24} aria-hidden /></button>
      </form>
      {achados.length > 0 ? (
        <ul id="opcoes-item" className="lar-opcoes" role="listbox" aria-label="Escolha o item">
          {achados.map((o) => (
            <li key={`${o.food_id ?? 'c'}-${o.nome}`} role="option" aria-selected={false}>
              <button type="button" onClick={() => incluir(o)} style={{ ['--cat' as string]: categoria(o.category).cor }}>
                <span className="lar-cat__bola" aria-hidden />
                <span>{o.nome}</span>
                <small>{categoria(o.category).nome}</small>
              </button>
            </li>
          ))}
          {!achados.some((o) => semAcento(o.nome) === semAcento(lerEntrada(texto).name)) && (
            <li role="option" aria-selected={false}>
              <button type="button" className="lar-opcoes__livre" onClick={() => incluir()}>
                <Plus size={16} aria-hidden /> Adicionar “{lerEntrada(texto).name}”
              </button>
            </li>
          )}
        </ul>
      ) : <p className="lar-dica">Comece a digitar e escolha o item. Para mais de um, escreva a quantidade antes: “2 kg arroz”.</p>}

      {(t.esperadoLista > 0 || t.naCesta > 0) && (
        <div className="lar-resumo" aria-label="Resumo da compra">
          <div><span>Lista toda</span><b>{reais(t.esperadoLista)}</b>{t.semPreco > 0 && <small>{t.semPreco} sem preço</small>}</div>
          <div><span>Esperado na cesta</span><b>{reais(t.esperadoCesta)}</b></div>
          <div><span>Pago na cesta</span><b>{reais(t.pagoCesta)}</b>
            {t.naCesta > 0 && t.esperadoCesta > 0 && t.diferenca !== 0 && (
              <small className={t.diferenca > 0 ? 'lar-mais' : 'lar-menos'}>{t.diferenca > 0 ? `${reais(t.diferenca)} acima` : `${reais(-t.diferenca)} abaixo`}</small>
            )}
          </div>
        </div>
      )}

      <button type="button" className="lar-nota__abrir" onClick={() => setImportando(true)}><Receipt size={20} aria-hidden /> Importar nota fiscal</button>
      {avisoNota && <p className="lar-toast" role="status" onClick={() => setAvisoNota('')}>{avisoNota}</p>}
      {importando && <ImportarNota c={c} onFechar={() => setImportando(false)} onPronto={(m) => { setImportando(false); setAvisoNota(m); }} />}

      {!c.itens.length && (
        <div className="lar-vazio">
          <ShoppingBasket size={40} aria-hidden />
          <h2>Sua lista está vazia</h2>
          <p>Adicione o que precisa comprar. Todos da casa veem a mesma lista.</p>
        </div>
      )}

      {grupos.length > 0 && <p className="lar-dica lar-dica--marcar">Toque no item quando ele for para o carrinho. Ele vai para “Já comprados”.</p>}
      {grupos.map((g) => {
        const cat = categoria(g.key);
        const aberta = !fechadas.has(g.key);
        return (
          <section key={g.key} className="lar-cat" style={{ ['--cat' as string]: cat.cor }}>
            <button type="button" className="lar-cat__topo" aria-expanded={aberta} onClick={() => alternar(g.key)}>
              <span className="lar-cat__bola" aria-hidden />
              <span className="lar-cat__nome">{cat.nome}</span>
              {porCat.get(g.key) != null && <span className="lar-cat__valor">{reais(porCat.get(g.key)!)}</span>}
              <span className="lar-cat__n" aria-label={`${g.itens.length} itens`}>{g.itens.length}</span>
              <ChevronDown size={20} aria-hidden className={aberta ? 'lar-gira' : ''} />
            </button>
            {aberta && (
              <ul className="lar-pilulas">
                {g.itens.map((i) => (
                  <li key={i.id} className="lar-pilula">
                    <button type="button" className="lar-pilula__corpo" onClick={() => c.salvar({ ...i, in_cart: true })} aria-label={`Colocar ${i.name} na cesta`}>
                      <span className="lar-pilula__marca" aria-hidden />
                      <span>{i.name}</span>
                      {(i.quantity !== 1 || i.unit !== 'un') && <b>{qtd(i)}</b>}
                      {esperadoDoItem(i) != null && <small>{reais(esperadoDoItem(i)!)}</small>}
                    </button>
                    <button type="button" className="lar-pilula__editar" aria-label={`Editar ${i.name}`} onClick={() => setEditando(i)}><Pencil size={16} aria-hidden /></button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}

      {cesta.length > 0 && (
        <section className="lar-cesta" aria-labelledby="cesta-tit">
          <h2 id="cesta-tit" className="lar-secao"><ShoppingBasket size={20} aria-hidden /> Já comprados, na cesta ({cesta.length})</h2>
          <ul className="lar-cartoes">
            {cesta.map((i) => (
              <li key={i.id} className="lar-cesta__item" style={{ ['--cat' as string]: categoria(i.category).cor }}>
                <button type="button" className="lar-check lar-check--on" aria-label={`Tirar ${i.name} da cesta`} onClick={() => c.salvar({ ...i, in_cart: false })}>✓</button>
                <button type="button" className="lar-cesta__corpo" onClick={() => setEditando(i)}>
                  <span className="lar-cesta__nome">{i.name}{(i.quantity !== 1 || i.unit !== 'un') && <b> · {qtd(i)}</b>}</span>
                  <span className="lar-cesta__valor">
                    {i.paid_price != null ? `Pago ${reais(i.paid_price)}` : esperadoDoItem(i) != null ? `Esperado ${reais(esperadoDoItem(i)!)}` : 'Informar valor'}
                  </span>
                </button>
                <button type="button" className="lar-cesta__voltar" aria-label={`Voltar ${i.name} para a lista`} onClick={() => c.salvar({ ...i, in_cart: false })}>
                  <Undo2 size={16} aria-hidden /> Voltar
                </button>
              </li>
            ))}
          </ul>
          <Botao variant="principal" onClick={() => setFinalizando(true)}>Finalizar compra</Botao>
        </section>
      )}

      <p className="lar-fonte">Nomes dos alimentos: TACO, NEPA/UNICAMP.</p>

      {editando && <ItemForm item={editando} onFechar={() => setEditando(null)} onSalvar={(i) => { c.salvar(i); setEditando(null); }} onApagar={() => { c.apagar(editando.id); setEditando(null); }} />}
      {finalizando && <Finalizar c={c} t={t} onFechar={() => setFinalizando(false)} />}
    </>
  );
}

function ItemForm({ item, onFechar, onSalvar, onApagar }: { item: Item; onFechar: () => void; onSalvar: (i: Item) => void; onApagar: () => void }) {
  const [f, setF] = useState({
    name: item.name, category: item.category, quantity: String(item.quantity).replace('.', ','), unit: item.unit,
    expected: item.expected_price == null ? '' : String(item.expected_price).replace('.', ','),
    paid: item.paid_price == null ? '' : String(item.paid_price).replace('.', ','),
    note: item.note ?? '',
  });
  const [erro, setErro] = useState('');
  const salvar = (e: React.FormEvent) => {
    e.preventDefault();
    const q = lerValor(f.quantity), ex = lerValor(f.expected), pg = lerValor(f.paid);
    if (!f.name.trim()) return setErro('Escreva o nome do item.');
    if (!q) return setErro('A quantidade precisa ser um número maior que zero.');
    if (ex === undefined || pg === undefined) return setErro('Confira os valores: use só números, como 12,90.');
    onSalvar({ ...item, name: f.name.trim(), category: f.category, quantity: q, unit: f.unit, expected_price: ex, paid_price: pg, note: f.note.trim() || null });
  };
  const total = (() => { const q = lerValor(f.quantity), ex = lerValor(f.expected); return q && ex ? reais(Math.round(q * ex * 100) / 100) : null; })();
  return (
    <div className="lar-sheet__fundo" onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <form className="lar-sheet" role="dialog" aria-modal="true" aria-labelledby="item-tit" onSubmit={salvar}>
        <div className="lar-sheet__topo">
          <h2 id="item-tit">Editar item</h2>
          <button type="button" className="lar-icone-btn" aria-label="Fechar" onClick={onFechar}><X size={22} aria-hidden /></button>
        </div>
        <div className="lar-sheet__corpo">
          <label className="fin-field"><span className="fin-field__label">Item</span>
            <input className="fin-input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={80} /></label>
          <div className="lar-duas">
            <label className="fin-field"><span className="fin-field__label">Quantidade</span>
              <input className="fin-input" inputMode="decimal" value={f.quantity} onChange={(e) => setF({ ...f, quantity: e.target.value })} /></label>
            <label className="fin-field"><span className="fin-field__label">Unidade</span>
              <select className="fin-input" value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value })}>
                {UNIDADES.map((u) => <option key={u} value={u}>{u}</option>)}
              </select></label>
          </div>
          <label className="fin-field"><span className="fin-field__label">Categoria</span>
            <select className="fin-input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
              {CATEGORIAS.map((cat) => <option key={cat.key} value={cat.key}>{cat.nome}</option>)}
            </select></label>
          <div className="lar-duas">
            <label className="fin-field"><span className="fin-field__label">Preço esperado (por {f.unit})</span>
              <input className="fin-input" inputMode="decimal" placeholder="R$ 0,00" value={f.expected} onChange={(e) => setF({ ...f, expected: e.target.value })} /></label>
            <label className="fin-field"><span className="fin-field__label">Valor pago (total)</span>
              <input className="fin-input" inputMode="decimal" placeholder="R$ 0,00" value={f.paid} onChange={(e) => setF({ ...f, paid: e.target.value })} /></label>
          </div>
          {total && <p className="lar-dica">Esperado para este item: {total}</p>}
          <label className="fin-field"><span className="fin-field__label">Observação</span>
            <input className="fin-input" value={f.note} maxLength={120} placeholder="Ex.: marca preferida" onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
          {erro && <p className="estado estado--erro" role="alert">{erro}</p>}
          <Botao variant="principal" type="submit">Salvar</Botao>
          <button type="button" className="lar-link-perigo" onClick={onApagar}><Trash2 size={16} aria-hidden /> Tirar da lista</button>
        </div>
      </form>
    </div>
  );
}

function Finalizar({ c, t, onFechar }: { c: Compras; t: ReturnType<typeof totais>; onFechar: () => void }) {
  const [loja, setLoja] = useState('');
  const [msg, setMsg] = useState('');
  const [enviando, setEnviando] = useState(false);
  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    const r = await c.finalizar(loja.trim());
    setEnviando(false);
    if (r) setMsg(r); else onFechar();
  };
  return (
    <div className="lar-sheet__fundo" onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <form className="lar-sheet" role="dialog" aria-modal="true" aria-labelledby="fim-tit" onSubmit={enviar}>
        <div className="lar-sheet__topo">
          <h2 id="fim-tit">Finalizar compra</h2>
          <button type="button" className="lar-icone-btn" aria-label="Fechar" onClick={onFechar}><X size={22} aria-hidden /></button>
        </div>
        <div className="lar-sheet__corpo">
          <div className="lar-resumo lar-resumo--2">
            <div><span>Esperado</span><b>{reais(t.esperadoCesta)}</b></div>
            <div><span>Pago</span><b>{reais(t.pagoCesta)}</b></div>
          </div>
          <p className="lar-apoio">
            {t.naCesta} item(ns) da cesta vão para o histórico.
            {t.faltam > 0 && ` Os ${t.faltam} que ficaram de fora continuam na lista para a próxima compra.`}
          </p>
          <label className="fin-field"><span className="fin-field__label">Onde comprou (opcional)</span>
            <input className="fin-input" value={loja} maxLength={60} placeholder="Ex.: Mercado do bairro" onChange={(e) => setLoja(e.target.value)} /></label>
          {msg && <p className="estado estado--erro" role="alert">{msg}</p>}
          <Botao variant="principal" type="submit" disabled={enviando}>{enviando ? 'Finalizando...' : 'Finalizar compra'}</Botao>
        </div>
      </form>
    </div>
  );
}

function Historico({ c }: { c: Compras }) {
  if (c.carregando) return <Estado kind="carregando">Carregando...</Estado>;
  const mes = (d: string) => new Date(d).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const porMes = new Map<string, typeof c.historico>();
  for (const h of c.historico) porMes.set(mes(h.finished_at), [...(porMes.get(mes(h.finished_at)) ?? []), h]);
  return (
    <>
      <h1>Histórico de compras</h1>
      {!c.historico.length ? (
        <div className="lar-vazio"><h2>Nenhuma compra finalizada</h2><p>Quando você finalizar uma compra, ela aparece aqui com o esperado e o pago.</p></div>
      ) : [...porMes].map(([m, lista]) => {
        const pago = lista.reduce((s, h) => s + (h.total_paid ?? 0), 0);
        return (
          <section key={m} className="lar-grafico">
            <h2 className="lar-hist__mes"><span>{m}</span><b>{reais(pago)}</b></h2>
            <ul className="lar-hist__lista">
              {lista.map((h) => (
                <li key={h.id} className="lar-hist">
                  <span>{new Date(h.finished_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}{h.store ? ` · ${h.store}` : ''}</span>
                  <span className="lar-hist__valores">
                    <b>{reais(h.total_paid ?? 0)}</b>
                    {h.total_expected != null && <small>esperado {reais(h.total_expected)}</small>}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
