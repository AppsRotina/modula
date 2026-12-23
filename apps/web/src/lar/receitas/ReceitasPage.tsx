/**
 * Área Receitas: lista da casa, receita com nutrientes (TACO) e custo (memória de preços),
 * edição com ingredientes da TACO e "Mandar para a lista de compras".
 */
import { useMemo, useState } from 'react';
import { Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Heart, Pencil, Plus, Search, ShoppingCart, Trash2, Users, X } from 'lucide-react';
import { Botao, Estado } from '../../lib/ui';
import { categoria } from '../compras/catalogo';
import { novoId, useCompras } from '../compras/dados';
import { precoLembrado, qtd, reais, semAcento } from '../compras/regras';
import { useAlimentos, useReceitas } from './dados';
import {
  CATEGORIAS_RECEITA, MEDIDAS, custo, custoIngrediente, gramasDe, lerQuantidade, mostrarQuantidade, nomeCategoriaReceita, nomeMedida,
  nutricao, paraLista, type Alimento, type Ingrediente, type ItemDeLista, type Receita,
} from './regras';
import '../compras/compras.css';
import './receitas.css';

type Ctx = { r: ReturnType<typeof useReceitas>; a: ReturnType<typeof useAlimentos>; c: ReturnType<typeof useCompras> };

export default function ReceitasPage() {
  const ctx: Ctx = { r: useReceitas(), a: useAlimentos(), c: useCompras() };
  return (
    <div className="lar-pagina lar-receitas">
      {ctx.r.erro && <p className="estado estado--erro" role="alert">{ctx.r.erro}</p>}
      <Routes>
        <Route index element={<Lista ctx={ctx} />} />
        <Route path="nova" element={<Editar ctx={ctx} />} />
        <Route path=":id" element={<Ver ctx={ctx} />} />
        <Route path=":id/editar" element={<Editar ctx={ctx} />} />
      </Routes>
    </div>
  );
}

/* ---------- lista ---------- */

function Lista({ ctx }: { ctx: Ctx }) {
  const navigate = useNavigate();
  const [busca, setBusca] = useState('');
  const [cat, setCat] = useState('');
  const { r, a, c } = ctx;
  const lista = useMemo(() => {
    const t = semAcento(busca.trim());
    return r.receitas
      .filter((x) => (!cat || (cat === 'fav' ? x.favorite : x.category === cat)))
      .filter((x) => !t || semAcento(x.name).includes(t) || x.ingredientes.some((i) => semAcento(i.name).includes(t)))
      .sort((x, y) => Number(y.favorite) - Number(x.favorite) || x.name.localeCompare(y.name, 'pt-BR'));
  }, [r.receitas, busca, cat]);

  if (r.carregando) return <Estado kind="carregando">Carregando as receitas...</Estado>;
  return (
    <>
      <h1>Receitas</h1>
      {r.receitas.length > 0 && (
        <>
          <label className="lar-busca"><Search size={20} aria-hidden />
            <span className="sr-only">Buscar receita</span>
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome ou ingrediente" />
          </label>
          <div className="lar-chips lar-chips--abas" aria-label="Filtrar receitas">
            {[['', 'Todas'], ['fav', 'Favoritas'], ...CATEGORIAS_RECEITA.map((x) => [x.key, x.nome])].map(([k, n]) => (
              <button key={k} type="button" className={`lar-chip${cat === k ? ' lar-chip--on' : ''}`} aria-pressed={cat === k} onClick={() => setCat(k)}>{n}</button>
            ))}
          </div>
        </>
      )}
      {!r.receitas.length ? (
        <div className="lar-vazio">
          <h2>Nenhuma receita ainda</h2>
          <p>Cadastre as receitas da casa. O app calcula calorias e nutrientes pela tabela TACO e o custo pelos preços que você já pagou.</p>
        </div>
      ) : !lista.length ? <p className="lar-apoio">Nenhuma receita encontrada.</p> : (
        <ul className="lar-cartoes">
          {lista.map((x) => {
            const n = nutricao(x.ingredientes, a.mapa, x.servings);
            const cu = custo(x.ingredientes, a.mapa, c.precos, x.servings);
            return (
              <li key={x.id} className="lar-cartao lar-rec">
                <button type="button" className="lar-cartao__corpo" onClick={() => navigate(`/receitas/${x.id}`)}>
                  <span className="lar-cartao__sup">{nomeCategoriaReceita(x.category)}</span>
                  <span className="lar-cartao__nome">{x.name}</span>
                  <span className="lar-cartao__info">
                    <span className="lar-hora"><Users size={15} aria-hidden />{x.servings} porç{x.servings === 1 ? 'ão' : 'ões'}</span>
                    {x.prep_minutes && <span className="lar-hora"><Clock size={15} aria-hidden />{x.prep_minutes} min</span>}
                    {n.porPorcao.kcal > 0 && <span>{Math.round(n.porPorcao.kcal)} kcal/porção</span>}
                    {cu.total > 0 && <span className="lar-rec__custo">{reais(cu.porPorcao)}/porção{cu.semPreco ? '*' : ''}</span>}
                  </span>
                </button>
                <button type="button" className={`lar-icone-btn lar-fav${x.favorite ? ' lar-fav--on' : ''}`} aria-pressed={x.favorite}
                  aria-label={x.favorite ? `Tirar ${x.name} das favoritas` : `Favoritar ${x.name}`} onClick={() => r.favoritar(x)}>
                  <Heart size={22} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {lista.some((x) => custo(x.ingredientes, a.mapa, c.precos, x.servings).semPreco > 0) && (
        <p className="lar-dica">* Custo parcial: alguns ingredientes ainda não têm preço. Ele fica completo quando você paga esses itens numa compra.</p>
      )}
      <button type="button" className="lar-fab lar-fab--texto" onClick={() => navigate('/receitas/nova')}><Plus size={24} aria-hidden /> Nova receita</button>
    </>
  );
}

/* ---------- ver ---------- */

function Ver({ ctx }: { ctx: Ctx }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { r, a, c } = ctx;
  const [mandar, setMandar] = useState(false);
  const [aviso, setAviso] = useState('');
  const x = r.receitas.find((y) => y.id === id);
  if (!x) return r.carregando ? <Estado kind="carregando">Carregando...</Estado> : <Estado kind="vazio">Receita não encontrada.</Estado>;
  const n = nutricao(x.ingredientes, a.mapa, x.servings);
  const cu = custo(x.ingredientes, a.mapa, c.precos, x.servings);
  return (
    <>
      <div className="lar-rec__topo">
        <button type="button" className="lar-icone-btn" aria-label="Voltar para as receitas" onClick={() => navigate('/receitas')}><ArrowLeft size={22} aria-hidden /></button>
        <button type="button" className="lar-mini lar-mini--quieto" onClick={() => navigate(`/receitas/${x.id}/editar`)}><Pencil size={16} aria-hidden /> Editar</button>
      </div>
      <p className="lar-cartao__sup">{nomeCategoriaReceita(x.category)}</p>
      <h1>{x.name}</h1>
      <p className="lar-cartao__info">
        <span className="lar-hora"><Users size={15} aria-hidden />{x.servings} porç{x.servings === 1 ? 'ão' : 'ões'}</span>
        {x.prep_minutes && <span className="lar-hora"><Clock size={15} aria-hidden />{x.prep_minutes} min</span>}
      </p>

      <div className="lar-resumo">
        <div><span>Calorias por porção</span><b>{n.porPorcao.kcal ? `${Math.round(n.porPorcao.kcal)} kcal` : '—'}</b></div>
        <div><span>Custo por porção</span><b>{cu.total ? reais(cu.porPorcao) : '—'}</b>{cu.semPreco > 0 && <small>{cu.semPreco} sem preço</small>}</div>
        <div><span>Custo da receita</span><b>{cu.total ? reais(cu.total) : '—'}</b></div>
      </div>

      <section className="lar-grafico" aria-labelledby="ing-tit">
        <h2 id="ing-tit">Ingredientes</h2>
        <ul className="lar-ings">
          {x.ingredientes.map((i, k) => {
            const ci = custoIngrediente(i, a.mapa, c.precos);
            return (
              <li key={k}>
                <span>{i.unit === 'gosto' ? `${i.name} a gosto` : `${mostrarQuantidade(i.quantity)} ${nomeMedida(i.unit)} de ${i.name}`}{i.note ? ` (${i.note})` : ''}</span>
                {ci != null && ci > 0 && <small>{reais(ci)}</small>}
              </li>
            );
          })}
        </ul>
        <Botao variant="principal" icon={ShoppingCart} onClick={() => setMandar(true)}>Mandar para a lista de compras</Botao>
      </section>

      {x.steps && (
        <section className="lar-grafico" aria-labelledby="modo-tit">
          <h2 id="modo-tit">Modo de preparo</h2>
          <ol className="lar-passos">{x.steps.split(/\n+/).filter((s) => s.trim()).map((s, k) => <li key={k}>{s.trim()}</li>)}</ol>
        </section>
      )}

      <section className="lar-grafico" aria-labelledby="nut-tit">
        <h2 id="nut-tit">Informação nutricional</h2>
        <table className="lar-nut">
          <thead><tr><th scope="col">Por porção</th><th scope="col">Quantidade</th></tr></thead>
          <tbody>
            <tr><th scope="row">Calorias</th><td>{Math.round(n.porPorcao.kcal)} kcal</td></tr>
            <tr><th scope="row">Carboidratos</th><td>{n.porPorcao.carbohydrates} g</td></tr>
            <tr><th scope="row">Proteínas</th><td>{n.porPorcao.protein} g</td></tr>
            <tr><th scope="row">Gorduras</th><td>{n.porPorcao.lipids} g</td></tr>
            <tr><th scope="row">Fibras</th><td>{n.porPorcao.fiber} g</td></tr>
            <tr><th scope="row">Sódio</th><td>{Math.round(n.porPorcao.sodium)} mg</td></tr>
          </tbody>
        </table>
        {n.faltando > 0 && <p className="lar-dica">{n.faltando} ingrediente(s) sem peso ou fora da TACO não entraram na conta.</p>}
        <p className="lar-dica">Valores aproximados, calculados pela TACO (NEPA/UNICAMP). Não substituem orientação de nutricionista.</p>
      </section>

      {mandar && <Mandar ctx={ctx} receita={x} onFechar={() => setMandar(false)} onFeito={(m) => { setMandar(false); setAviso(m); }} />}
      {aviso && <p className="lar-toast" role="status" onClick={() => setAviso('')}>{aviso}</p>}
    </>
  );
}

/** Junta os itens na lista de compras (soma se já existe com a mesma unidade). */
function juntarNaLista(c: Ctx['c'], itens: ItemDeLista[]) {
  let novos = 0, somados = 0;
  for (const it of itens) {
    const igual = c.itens.find((i) => !i.in_cart && semAcento(i.name) === semAcento(it.name));
    if (igual && igual.unit === it.unit) {
      c.salvar({ ...igual, quantity: Math.round((igual.quantity + it.quantity) * 1000) / 1000 });
      somados++;
    } else if (igual) {
      somados++; // unidade diferente: mantém o que já estava (a pessoa ajusta)
    } else {
      c.salvar({
        id: novoId(), name: it.name, category: it.category, food_id: it.food_id, quantity: it.quantity, unit: it.unit,
        expected_price: precoLembrado(c.precos, it), paid_price: null, in_cart: false, note: null,
      });
      novos++;
    }
  }
  return { novos, somados };
}

function Mandar({ ctx, receita, onFechar, onFeito }: { ctx: Ctx; receita: Receita; onFechar: () => void; onFeito: (m: string) => void }) {
  const [vezes, setVezes] = useState(1);
  const itens = useMemo(() => paraLista(receita.ingredientes, ctx.a.mapa, vezes), [receita, ctx.a.mapa, vezes]);
  const [fora, setFora] = useState<Set<string>>(new Set());
  const escolhidos = itens.filter((i) => !fora.has(i.name));
  const enviar = () => {
    const r = juntarNaLista(ctx.c, escolhidos);
    onFeito(`${r.novos} item(ns) novo(s) na lista${r.somados ? `, ${r.somados} já estava(m) e foi(ram) somado(s)` : ''}.`);
  };
  return (
    <div className="lar-sheet__fundo" onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <div className="lar-sheet" role="dialog" aria-modal="true" aria-labelledby="mandar-tit">
        <div className="lar-sheet__topo">
          <h2 id="mandar-tit">Mandar para a lista</h2>
          <button type="button" className="lar-icone-btn" aria-label="Fechar" onClick={onFechar}><X size={22} aria-hidden /></button>
        </div>
        <div className="lar-sheet__corpo">
          <div className="lar-vezes">
            <span>Quantas vezes vai fazer?</span>
            <div>
              <button type="button" className="lar-chip" aria-label="Menos uma vez" onClick={() => setVezes((v) => Math.max(1, v - 1))}>−</button>
              <b aria-live="polite">{vezes}×</b>
              <button type="button" className="lar-chip" aria-label="Mais uma vez" onClick={() => setVezes((v) => Math.min(20, v + 1))}>+</button>
            </div>
          </div>
          <p className="lar-apoio">Desmarque o que você já tem em casa.</p>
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
          {!itens.length && <p className="lar-apoio">Esta receita não tem ingredientes para comprar.</p>}
          <Botao variant="principal" disabled={!escolhidos.length} onClick={enviar}>Adicionar {escolhidos.length} item(ns)</Botao>
        </div>
      </div>
    </div>
  );
}

/* ---------- editar ---------- */

type Linha = Ingrediente & { chave: string; qtdTexto: string; gramasTexto: string };
const linhaDe = (i: Ingrediente): Linha => ({
  ...i, chave: novoId(), qtdTexto: mostrarQuantidade(i.quantity).replace('.', ','), gramasTexto: i.grams == null ? '' : String(i.grams).replace('.', ','),
});

function Editar({ ctx }: { ctx: Ctx }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const atual = ctx.r.receitas.find((y) => y.id === id);
  const [f, setF] = useState(() => ({
    name: atual?.name ?? '', category: atual?.category ?? 'principal', servings: String(atual?.servings ?? 4),
    prep: atual?.prep_minutes ? String(atual.prep_minutes) : '', steps: atual?.steps ?? '', favorite: atual?.favorite ?? false,
  }));
  const [linhas, setLinhas] = useState<Linha[]>(() => (atual?.ingredientes ?? []).map(linhaDe));
  const [buscando, setBuscando] = useState(false);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);

  if (id && !atual) return ctx.r.carregando ? <Estado kind="carregando">Carregando...</Estado> : <Estado kind="vazio">Receita não encontrada.</Estado>;

  const muda = (chave: string, p: Partial<Linha>) => setLinhas((l) => l.map((x) => (x.chave === chave ? { ...x, ...p } : x)));
  const adicionar = (a: Alimento | null, nome: string) => {
    setLinhas((l) => [...l, linhaDe({ food_id: a?.id ?? null, name: a ? (a.shopping_name ?? a.name.split(',')[0]) : nome, quantity: 1, unit: 'xicara', grams: null, note: null })]);
    setBuscando(false);
  };

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    const porcoes = Number(f.servings), prep = f.prep ? Number(f.prep) : null;
    if (!f.name.trim()) return setErro('Escreva o nome da receita.');
    if (!Number.isInteger(porcoes) || porcoes < 1 || porcoes > 100) return setErro('Porções: um número de 1 a 100.');
    if (prep != null && (!Number.isInteger(prep) || prep < 1 || prep > 1440)) return setErro('Tempo de preparo: em minutos, de 1 a 1440.');
    const ingredientes: Ingrediente[] = [];
    for (const l of linhas) {
      const q = l.unit === 'gosto' ? 1 : lerQuantidade(l.qtdTexto);
      if (!l.name.trim()) return setErro('Há um ingrediente sem nome.');
      if (q == null) return setErro(`Confira a quantidade de "${l.name}" (ex.: 2, 1/2, 1,5).`);
      const g = l.gramasTexto.trim() ? Number(l.gramasTexto.replace(',', '.')) : null;
      if (g != null && !(g >= 0)) return setErro(`Confira o peso de "${l.name}".`);
      ingredientes.push({ food_id: l.food_id, name: l.name.trim(), quantity: q, unit: l.unit, grams: g, note: l.note?.trim() || null });
    }
    setSalvando(true);
    const r = await ctx.r.salvar({
      id: atual?.id, name: f.name.trim(), category: f.category, servings: porcoes, prep_minutes: prep,
      steps: f.steps.trim() || null, favorite: f.favorite, ingredientes,
    });
    setSalvando(false);
    if (r.erro) return setErro(r.erro);
    navigate(`/receitas/${r.id}`, { replace: true });
  };

  return (
    <form onSubmit={salvar} className="lar-rec-form">
      <div className="lar-rec__topo">
        <button type="button" className="lar-icone-btn" aria-label="Voltar" onClick={() => navigate(atual ? `/receitas/${atual.id}` : '/receitas')}><ArrowLeft size={22} aria-hidden /></button>
      </div>
      <h1>{atual ? 'Editar receita' : 'Nova receita'}</h1>

      <label className="fin-field"><span className="fin-field__label">Nome</span>
        <input className="fin-input" value={f.name} maxLength={100} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Ex.: Arroz com feijão" /></label>
      <div className="lar-duas">
        <label className="fin-field"><span className="fin-field__label">Porções</span>
          <input className="fin-input" inputMode="numeric" value={f.servings} onChange={(e) => setF({ ...f, servings: e.target.value })} /></label>
        <label className="fin-field"><span className="fin-field__label">Preparo (min)</span>
          <input className="fin-input" inputMode="numeric" value={f.prep} placeholder="Opcional" onChange={(e) => setF({ ...f, prep: e.target.value })} /></label>
      </div>
      <label className="fin-field"><span className="fin-field__label">Tipo</span>
        <select className="fin-input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
          {CATEGORIAS_RECEITA.map((x) => <option key={x.key} value={x.key}>{x.nome}</option>)}
        </select></label>

      <h2 className="lar-secao">Ingredientes</h2>
      <ul className="lar-ing-edit">
        {linhas.map((l) => {
          const m = MEDIDAS.find((x) => x.key === l.unit);
          const g = gramasDe({ quantity: lerQuantidade(l.qtdTexto) ?? 0, unit: l.unit, grams: null });
          const precisaPeso = l.food_id != null && m?.gramas == null;
          return (
            <li key={l.chave}>
              <div className="lar-ing-edit__topo">
                <b>{l.name}</b>
                {l.food_id == null && <small className="lar-dica">fora da TACO</small>}
                <button type="button" className="lar-icone-btn" aria-label={`Tirar ${l.name}`} onClick={() => setLinhas((x) => x.filter((y) => y.chave !== l.chave))}><Trash2 size={18} aria-hidden /></button>
              </div>
              <div className="lar-ing-edit__campos">
                {l.unit !== 'gosto' && (
                  <label className="fin-field"><span className="fin-field__label">Qtd.</span>
                    <input className="fin-input" inputMode="decimal" value={l.qtdTexto} onChange={(e) => muda(l.chave, { qtdTexto: e.target.value })} /></label>
                )}
                <label className="fin-field"><span className="fin-field__label">Medida</span>
                  <select className="fin-input" value={l.unit} onChange={(e) => muda(l.chave, { unit: e.target.value })}>
                    {MEDIDAS.map((x) => <option key={x.key} value={x.key}>{x.nome}</option>)}
                  </select></label>
                {l.unit !== 'gosto' && l.unit !== 'g' && l.unit !== 'kg' && (
                  <label className="fin-field"><span className="fin-field__label">Peso total (g)</span>
                    <input className="fin-input" inputMode="decimal" value={l.gramasTexto} placeholder={g != null ? `≈ ${Math.round(g)}` : 'Ex.: 50'}
                      onChange={(e) => muda(l.chave, { gramasTexto: e.target.value })} /></label>
                )}
              </div>
              {precisaPeso && !l.gramasTexto && <p className="lar-dica">Informe o peso para calcular nutrientes e custo (ex.: 1 ovo ≈ 50 g).</p>}
            </li>
          );
        })}
      </ul>
      <Botao icon={Plus} onClick={() => setBuscando(true)}>Adicionar ingrediente</Botao>

      <label className="fin-field"><span className="fin-field__label">Modo de preparo</span>
        <textarea className="fin-input lar-textarea" rows={6} maxLength={8000} value={f.steps} onChange={(e) => setF({ ...f, steps: e.target.value })}
          placeholder={'Um passo por linha.\nEx.: Refogue o alho no óleo.'} /></label>

      {erro && <p className="estado estado--erro" role="alert">{erro}</p>}
      <Botao variant="principal" type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar receita'}</Botao>
      {atual && (confirmar ? (
        <div className="lar-confirma">
          <p>Remover “{atual.name}”? Não dá para desfazer.</p>
          <div className="lar-duas">
            <Botao onClick={() => setConfirmar(false)}>Cancelar</Botao>
            <Botao variant="principal" onClick={async () => { const m = await ctx.r.remover(atual.id); if (m) setErro(m); else navigate('/receitas', { replace: true }); }}>Remover</Botao>
          </div>
        </div>
      ) : <button type="button" className="lar-link-perigo" onClick={() => setConfirmar(true)}>Remover receita</button>)}

      {buscando && <BuscarAlimento alimentos={ctx.a.lista} onEscolher={adicionar} onFechar={() => setBuscando(false)} />}
    </form>
  );
}

function BuscarAlimento({ alimentos, onEscolher, onFechar }: { alimentos: Alimento[]; onEscolher: (a: Alimento | null, nome: string) => void; onFechar: () => void }) {
  const [t, setT] = useState('');
  const achados = useMemo(() => {
    const q = semAcento(t.trim());
    if (q.length < 2) return [];
    const palavras = q.split(/\s+/);
    return alimentos
      .filter((a) => { const n = semAcento(a.name); return palavras.every((p) => n.includes(p)); })
      .sort((x, y) => Number(!semAcento(y.name).startsWith(palavras[0])) - Number(!semAcento(x.name).startsWith(palavras[0])) || x.name.length - y.name.length)
      .slice(0, 30);
  }, [t, alimentos]);
  return (
    <div className="lar-sheet__fundo" onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <div className="lar-sheet" role="dialog" aria-modal="true" aria-labelledby="busca-tit">
        <div className="lar-sheet__topo">
          <h2 id="busca-tit">Escolher ingrediente</h2>
          <button type="button" className="lar-icone-btn" aria-label="Fechar" onClick={onFechar}><X size={22} aria-hidden /></button>
        </div>
        <div className="lar-sheet__corpo">
          <label className="lar-busca"><Search size={20} aria-hidden />
            <span className="sr-only">Buscar alimento</span>
            <input autoFocus value={t} onChange={(e) => setT(e.target.value)} placeholder="Ex.: arroz cru, frango peito" />
          </label>
          {!alimentos.length && <p className="lar-apoio">Carregando os alimentos da TACO...</p>}
          <ul className="lar-opcoes">
            {achados.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => onEscolher(a, a.name)} style={{ ['--cat' as string]: categoria(a.shop_category ?? 'outros').cor }}>
                  <span className="lar-cat__bola" aria-hidden />
                  <span>{a.name}</span>
                  {a.kcal != null && <small>{Math.round(a.kcal)} kcal/100 g</small>}
                </button>
              </li>
            ))}
            {t.trim().length >= 2 && (
              <li><button type="button" className="lar-opcoes__livre" onClick={() => onEscolher(null, t.trim().charAt(0).toUpperCase() + t.trim().slice(1))}>
                <Plus size={16} aria-hidden /> Usar “{t.trim()}” (fora da TACO)
              </button></li>
            )}
          </ul>
          <p className="lar-dica">Dica: escolha cru ou cozido conforme você mede o ingrediente na receita.</p>
        </div>
      </div>
    </div>
  );
}
