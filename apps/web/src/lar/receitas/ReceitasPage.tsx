/**
 * Área Receitas: lista da casa, receita com nutrientes (TACO) e custo (memória de preços),
 * edição com ingredientes da TACO e "Mandar para a lista de compras".
 */
import { lazy, Suspense, useMemo, useState } from 'react';
import { Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChefHat, ChevronDown, ChevronUp, Clock, Flame, Heart, Lightbulb, Pencil, Plus, Search, ShoppingCart, Sparkles, Trash2, Users, Wallet, X } from 'lucide-react';
import { Botao, Estado } from '../../lib/ui';
import { categoria } from '../compras/catalogo';
import { novoId, useCompras } from '../compras/dados';
import { avisoDaLista, juntarNaLista } from '../compras/juntar';
import { precoLembrado, qtd, reais, semAcento } from '../compras/regras';
import { useAlimentos, useReceitas } from './dados';
import {
  CATEGORIAS_RECEITA, DIFICULDADES, ETIQUETAS, MEDIDAS, custo, custoIngrediente, divisaoCalorias, escalar, gramasDe, lerQuantidade, minutos,
  mostrarQuantidade, nomeCategoriaReceita, nomeDificuldade, nomeMedida, passos, porcentagemVD, tempoTotal,
  nutricao, paraLista, type Alimento, type Ingrediente, type ItemDeLista, type Receita,
} from './regras';
import { GRATIS, SoNoPago, usePago } from '../../lib/Premium';
import '../compras/compras.css';
import './receitas.css';
import './saudaveis.css';

const Saudaveis = lazy(() => import('./Saudaveis'));

export type Ctx = { r: ReturnType<typeof useReceitas>; a: ReturnType<typeof useAlimentos>; c: ReturnType<typeof useCompras> };

export default function ReceitasPage() {
  const ctx: Ctx = { r: useReceitas(), a: useAlimentos(), c: useCompras() };
  const pago = usePago();
  return (
    <div className="lar-pagina lar-receitas">
      {ctx.r.erro && <p className="estado estado--erro" role="alert">{ctx.r.erro}</p>}
      <Routes>
        <Route index element={<Lista ctx={ctx} />} />
        <Route path="saudaveis/*" element={<Suspense fallback={<Estado kind="carregando">Carregando...</Estado>}><Saudaveis ctx={ctx} /></Suspense>} />
        <Route path="nova" element={!pago && !ctx.r.carregando && ctx.r.receitas.length >= GRATIS.receitas
          ? <SoNoPago titulo={`Você já tem ${GRATIS.receitas} receitas`} texto={`No plano grátis cabem até ${GRATIS.receitas} receitas. Assine para guardar quantas quiser, ou apague uma para criar outra.`} />
          : <Editar ctx={ctx} />} />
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
  const pago = usePago();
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
      <button type="button" className="lar-saud-banner" onClick={() => navigate('/receitas/saudaveis')}>
        <Sparkles size={26} aria-hidden />
        <span><b>Receitas Saudáveis</b><small>150 receitas fáceis e gostosas, com calorias e guia de congelamento</small></span>
      </button>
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
                    {tempoTotal(x) != null && <span className="lar-hora"><Clock size={15} aria-hidden />{minutos(tempoTotal(x)!)}</span>}
                    {nomeDificuldade(x.difficulty) && <span>{nomeDificuldade(x.difficulty)}</span>}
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
      {!pago && <p className="lar-dica">Plano grátis: {Math.min(r.receitas.length, GRATIS.receitas)} de {GRATIS.receitas} receitas.</p>}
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
  const [porcoes, setPorcoes] = useState<number | null>(null);
  const [feitosIng, setFeitosIng] = useState<Set<number>>(new Set());
  const [feitosPasso, setFeitosPasso] = useState<Set<number>>(new Set());
  const x = r.receitas.find((y) => y.id === id);
  if (!x) return r.carregando ? <Estado kind="carregando">Carregando...</Estado> : <Estado kind="vazio">Receita não encontrada.</Estado>;
  const p = porcoes ?? x.servings;
  const ings = p === x.servings ? x.ingredientes : escalar(x.ingredientes, x.servings, p);
  const n = nutricao(x.ingredientes, a.mapa, x.servings);
  const cu = custo(ings, a.mapa, c.precos, p);
  const total = tempoTotal(x);
  const lista = passos(x.steps);
  const marca = (s: Set<number>, k: number) => { const m = new Set(s); if (m.has(k)) m.delete(k); else m.add(k); return m; };
  return (
    <>
      <div className="lar-rec__topo">
        <button type="button" className="lar-icone-btn" aria-label="Voltar para as receitas" onClick={() => navigate('/receitas')}><ArrowLeft size={22} aria-hidden /></button>
        <div className="lar-rec__acoes">
          <button type="button" className={`lar-icone-btn lar-fav${x.favorite ? ' lar-fav--on' : ''}`} aria-pressed={x.favorite}
            aria-label={x.favorite ? 'Tirar das favoritas' : 'Favoritar'} onClick={() => r.favoritar(x)}><Heart size={22} aria-hidden /></button>
          <button type="button" className="lar-mini lar-mini--quieto" onClick={() => navigate(`/receitas/${x.id}/editar`)}><Pencil size={16} aria-hidden /> Editar</button>
        </div>
      </div>
      <p className="lar-cartao__sup">{nomeCategoriaReceita(x.category)}</p>
      <h1>{x.name}</h1>
      {x.tags.length > 0 && <ul className="lar-tags">{x.tags.map((t) => <li key={t}>{t}</li>)}</ul>}

      <dl className="lar-fichas">
        {total != null && <div><dt><Clock size={18} aria-hidden /> Tempo total</dt><dd>{minutos(total)}</dd>
          {x.prep_minutes != null && x.cook_minutes != null && <small>{x.prep_minutes} preparo + {x.cook_minutes} cozimento</small>}</div>}
        {nomeDificuldade(x.difficulty) && <div><dt><ChefHat size={18} aria-hidden /> Dificuldade</dt><dd>{nomeDificuldade(x.difficulty)}</dd></div>}
        <div><dt><Flame size={18} aria-hidden /> Por porção</dt><dd>{n.porPorcao.kcal ? `${Math.round(n.porPorcao.kcal)} kcal` : '—'}</dd></div>
        <div><dt><Wallet size={18} aria-hidden /> Custo</dt><dd>{cu.total ? reais(cu.total) : '—'}</dd>
          {cu.total > 0 && <small>{reais(cu.porPorcao)} por porção{cu.semPreco ? ` · ${cu.semPreco} sem preço` : ''}</small>}</div>
      </dl>

      <section className="lar-grafico" aria-labelledby="ing-tit">
        <div className="lar-rec__secao">
          <h2 id="ing-tit">Ingredientes</h2>
          <div className="lar-vezes__ctl" aria-label="Porções">
            <button type="button" className="lar-chip" aria-label="Menos uma porção" onClick={() => setPorcoes(Math.max(1, p - 1))}>−</button>
            <b aria-live="polite">{p} porç{p === 1 ? 'ão' : 'ões'}</b>
            <button type="button" className="lar-chip" aria-label="Mais uma porção" onClick={() => setPorcoes(Math.min(100, p + 1))}>+</button>
          </div>
        </div>
        {p !== x.servings && <p className="lar-dica">Quantidades ajustadas de {x.servings} para {p} porções.</p>}
        <ul className="lar-ings">
          {ings.map((i, k) => {
            const ci = custoIngrediente(i, a.mapa, c.precos);
            return (
              <li key={k} className={feitosIng.has(k) ? 'lar-feito' : ''}>
                <label>
                  <input type="checkbox" checked={feitosIng.has(k)} onChange={() => setFeitosIng((s) => marca(s, k))} />
                  <span>{i.unit === 'gosto' ? <><b>{i.name}</b> a gosto</> : <><b>{mostrarQuantidade(i.quantity)} {nomeMedida(i.unit)}</b> de {i.name}</>}{i.note ? ` (${i.note})` : ''}</span>
                </label>
                {ci != null && ci > 0 && <small>{reais(ci)}</small>}
              </li>
            );
          })}
        </ul>
        <Botao variant="principal" icon={ShoppingCart} onClick={() => setMandar(true)}>Mandar para a lista de compras</Botao>
      </section>

      <section className="lar-grafico" aria-labelledby="modo-tit">
        <h2 id="modo-tit">Modo de preparo</h2>
        {lista.length ? (
          <ol className="lar-passos">
            {lista.map((s, k) => (
              <li key={k} className={feitosPasso.has(k) ? 'lar-feito' : ''}>
                <button type="button" onClick={() => setFeitosPasso((v) => marca(v, k))} aria-pressed={feitosPasso.has(k)}>
                  <span className="lar-passo__n" aria-hidden>{feitosPasso.has(k) ? '✓' : k + 1}</span>
                  <span>{s}</span>
                </button>
              </li>
            ))}
          </ol>
        ) : <p className="lar-apoio">Sem modo de preparo. <button type="button" className="lar-link" onClick={() => navigate(`/receitas/${x.id}/editar`)}>Escrever agora</button></p>}
        {lista.length > 0 && <p className="lar-dica">Toque no passo para marcar como feito enquanto cozinha.</p>}
      </section>

      {x.tips && (
        <section className="lar-grafico lar-dicas" aria-labelledby="dicas-tit">
          <h2 id="dicas-tit"><Lightbulb size={20} aria-hidden /> Dicas</h2>
          <p>{x.tips}</p>
        </section>
      )}

      <Nutricional n={n} />

      {mandar && <Mandar ctx={ctx} receita={{ ...x, ingredientes: ings }} onFechar={() => setMandar(false)} onFeito={(m) => { setMandar(false); setAviso(m); }} />}
      {aviso && <p className="lar-toast" role="status" onClick={() => setAviso('')}>{aviso}</p>}
    </>
  );
}

/** Informação nutricional visual: calorias, de onde vêm (anel) e % do valor diário. */
export function Nutricional({ n }: { n: ReturnType<typeof nutricao> }) {
  const pp = n.porPorcao;
  const vd = porcentagemVD(pp);
  const d = divisaoCalorias(pp);
  const linhas: { k: keyof typeof vd; nome: string; valor: string; cor?: string }[] = [
    { k: 'carbohydrates', nome: 'Carboidratos', valor: `${pp.carbohydrates} g`, cor: 'var(--lar-carb)' },
    { k: 'protein', nome: 'Proteínas', valor: `${pp.protein} g`, cor: 'var(--lar-prot)' },
    { k: 'lipids', nome: 'Gorduras', valor: `${pp.lipids} g`, cor: 'var(--lar-gord)' },
    { k: 'fiber', nome: 'Fibras', valor: `${pp.fiber} g` },
    { k: 'sodium', nome: 'Sódio', valor: `${Math.round(pp.sodium)} mg` },
  ];
  if (!pp.kcal) {
    return (
      <section className="lar-grafico" aria-labelledby="nut-tit">
        <h2 id="nut-tit">Informação nutricional</h2>
        <p className="lar-apoio">Adicione ingredientes da TACO com peso para ver as calorias e os nutrientes.</p>
      </section>
    );
  }
  return (
    <section className="lar-grafico lar-nutri" aria-labelledby="nut-tit">
      <h2 id="nut-tit">Informação nutricional <small>por porção</small></h2>
      <div className="lar-nutri__topo">
        <div className="lar-anel" role="img"
          aria-label={`${Math.round(pp.kcal)} calorias: ${d.carbohydrates}% de carboidratos, ${d.protein}% de proteínas e ${d.lipids}% de gorduras`}
          style={{ background: `conic-gradient(var(--lar-carb) 0 ${d.carbohydrates}%, var(--lar-prot) 0 ${d.carbohydrates + d.protein}%, var(--lar-gord) 0 100%)` }}>
          <div><b>{Math.round(pp.kcal)}</b><span>kcal</span></div>
        </div>
        <ul className="lar-legenda">
          <li><i style={{ background: 'var(--lar-carb)' }} />Carboidratos <b>{d.carbohydrates}%</b></li>
          <li><i style={{ background: 'var(--lar-prot)' }} />Proteínas <b>{d.protein}%</b></li>
          <li><i style={{ background: 'var(--lar-gord)' }} />Gorduras <b>{d.lipids}%</b></li>
          <li className="lar-legenda__vd">{vd.kcal}% das calorias do dia</li>
        </ul>
      </div>
      <ul className="lar-vd">
        {linhas.map((l) => (
          <li key={l.k}>
            <div><span>{l.nome}</span><b>{l.valor}</b><small>{vd[l.k]}% VD</small></div>
            <span className="lar-vd__trilho" aria-hidden><span style={{ width: `${Math.min(100, vd[l.k])}%`, background: l.cor }} /></span>
          </li>
        ))}
      </ul>
      {n.faltando > 0 && <p className="lar-dica">{n.faltando} ingrediente(s) sem peso ou fora da TACO não entraram na conta.</p>}
      <p className="lar-dica">%VD: valor diário de referência para uma dieta de 2.000 kcal (ANVISA). Valores aproximados, calculados pela TACO (NEPA/UNICAMP). Não substituem orientação de nutricionista.</p>
    </section>
  );
}

export function Mandar({ ctx, receita, onFechar, onFeito }: { ctx: Ctx; receita: Receita; onFechar: () => void; onFeito: (m: string) => void }) {
  const [vezes, setVezes] = useState(1);
  const itens = useMemo(() => paraLista(receita.ingredientes, ctx.a.mapa, vezes), [receita, ctx.a.mapa, vezes]);
  const [fora, setFora] = useState<Set<string>>(new Set());
  const escolhidos = itens.filter((i) => !fora.has(i.name));
  const enviar = () => {
    const r = juntarNaLista(ctx.c, escolhidos);
    onFeito(avisoDaLista(r));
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
type Passo = { chave: string; texto: string };

function Editar({ ctx }: { ctx: Ctx }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const atual = ctx.r.receitas.find((y) => y.id === id);
  const [f, setF] = useState(() => ({
    name: atual?.name ?? '', category: atual?.category ?? 'principal', servings: String(atual?.servings ?? 4),
    prep: atual?.prep_minutes ? String(atual.prep_minutes) : '', cook: atual?.cook_minutes ? String(atual.cook_minutes) : '',
    difficulty: atual?.difficulty ?? '', tips: atual?.tips ?? '', tags: atual?.tags ?? [], favorite: atual?.favorite ?? false,
  }));
  const [linhas, setLinhas] = useState<Linha[]>(() => (atual?.ingredientes ?? []).map(linhaDe));
  const [lista, setLista] = useState<Passo[]>(() => {
    const p = passos(atual?.steps ?? null).map((texto) => ({ chave: novoId(), texto }));
    return p.length ? p : [{ chave: novoId(), texto: '' }];
  });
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
  const mudaPasso = (chave: string, texto: string) => setLista((l) => l.map((p) => (p.chave === chave ? { ...p, texto } : p)));
  const moverPasso = (k: number, d: -1 | 1) => setLista((l) => {
    const n = [...l]; const j = k + d;
    if (j < 0 || j >= n.length) return l;
    [n[k], n[j]] = [n[j], n[k]];
    return n;
  });
  const alternarTag = (t: string) => setF((v) => ({ ...v, tags: v.tags.includes(t) ? v.tags.filter((x) => x !== t) : [...v.tags, t] }));
  const minutoValido = (s: string) => !s || (Number.isInteger(Number(s)) && Number(s) >= 1 && Number(s) <= 1440);

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    const porcoes = Number(f.servings);
    if (!f.name.trim()) return setErro('Escreva o nome da receita.');
    if (!Number.isInteger(porcoes) || porcoes < 1 || porcoes > 100) return setErro('Rendimento: um número de porções de 1 a 100.');
    if (!minutoValido(f.prep) || !minutoValido(f.cook)) return setErro('Tempos em minutos, de 1 a 1440.');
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
      id: atual?.id, name: f.name.trim(), category: f.category, servings: porcoes,
      prep_minutes: f.prep ? Number(f.prep) : null, cook_minutes: f.cook ? Number(f.cook) : null,
      difficulty: (f.difficulty || null) as Receita['difficulty'], tips: f.tips.trim() || null, tags: f.tags,
      steps: lista.map((p) => p.texto.trim()).filter(Boolean).join('\n') || null, favorite: f.favorite, ingredientes,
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

      <fieldset className="lar-bloco">
        <legend>Sobre a receita</legend>
        <label className="fin-field"><span className="fin-field__label">Nome</span>
          <input className="fin-input" value={f.name} maxLength={100} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Ex.: Arroz com feijão" /></label>
        <label className="fin-field"><span className="fin-field__label">Tipo</span>
          <select className="fin-input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
            {CATEGORIAS_RECEITA.map((x) => <option key={x.key} value={x.key}>{x.nome}</option>)}
          </select></label>
        <div className="lar-tres">
          <label className="fin-field"><span className="fin-field__label">Rendimento (porções)</span>
            <input className="fin-input" inputMode="numeric" value={f.servings} onChange={(e) => setF({ ...f, servings: e.target.value })} /></label>
          <label className="fin-field"><span className="fin-field__label">Preparo (min)</span>
            <input className="fin-input" inputMode="numeric" value={f.prep} placeholder="Ex.: 15" onChange={(e) => setF({ ...f, prep: e.target.value })} /></label>
          <label className="fin-field"><span className="fin-field__label">Cozimento (min)</span>
            <input className="fin-input" inputMode="numeric" value={f.cook} placeholder="Ex.: 30" onChange={(e) => setF({ ...f, cook: e.target.value })} /></label>
        </div>
        {(f.prep || f.cook) && minutoValido(f.prep) && minutoValido(f.cook) && (
          <p className="lar-dica">Tempo total: {minutos(Number(f.prep || 0) + Number(f.cook || 0))}</p>
        )}
        <div>
          <p className="lar-rotulo">Dificuldade</p>
          <div className="lar-chips">
            {DIFICULDADES.map((d) => (
              <button key={d.key} type="button" className={`lar-chip${f.difficulty === d.key ? ' lar-chip--on' : ''}`} aria-pressed={f.difficulty === d.key}
                onClick={() => setF({ ...f, difficulty: f.difficulty === d.key ? '' : d.key })}>{d.nome}</button>
            ))}
          </div>
        </div>
        <div>
          <p className="lar-rotulo">Etiquetas</p>
          <div className="lar-chips">
            {ETIQUETAS.map((t) => (
              <button key={t} type="button" className={`lar-chip${f.tags.includes(t) ? ' lar-chip--on' : ''}`} aria-pressed={f.tags.includes(t)} onClick={() => alternarTag(t)}>{t}</button>
            ))}
          </div>
        </div>
      </fieldset>

      <fieldset className="lar-bloco">
        <legend>Ingredientes</legend>
        {!linhas.length && <p className="lar-apoio">Nenhum ingrediente ainda.</p>}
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
                <label className="fin-field"><span className="fin-field__label">Observação</span>
                  <input className="fin-input" value={l.note ?? ''} maxLength={120} placeholder="Ex.: picado, sem pele" onChange={(e) => muda(l.chave, { note: e.target.value })} /></label>
                {precisaPeso && !l.gramasTexto && <p className="lar-dica">Informe o peso para calcular nutrientes e custo (ex.: 1 ovo ≈ 50 g).</p>}
              </li>
            );
          })}
        </ul>
        <Botao icon={Plus} onClick={() => setBuscando(true)}>Adicionar ingrediente</Botao>
      </fieldset>

      <fieldset className="lar-bloco">
        <legend>Modo de preparo</legend>
        <ol className="lar-passos-edit">
          {lista.map((p, k) => (
            <li key={p.chave}>
              <span className="lar-passo__n" aria-hidden>{k + 1}</span>
              <label className="sr-only" htmlFor={`passo-${p.chave}`}>Passo {k + 1}</label>
              <textarea id={`passo-${p.chave}`} className="fin-input lar-textarea lar-textarea--passo" rows={2} maxLength={1000} value={p.texto}
                placeholder={k === 0 ? 'Ex.: Lave o arroz e deixe escorrer.' : 'Próximo passo'} onChange={(e) => mudaPasso(p.chave, e.target.value)} />
              <div className="lar-passos-edit__acoes">
                <button type="button" className="lar-icone-btn" aria-label={`Subir passo ${k + 1}`} disabled={k === 0} onClick={() => moverPasso(k, -1)}><ChevronUp size={18} aria-hidden /></button>
                <button type="button" className="lar-icone-btn" aria-label={`Descer passo ${k + 1}`} disabled={k === lista.length - 1} onClick={() => moverPasso(k, 1)}><ChevronDown size={18} aria-hidden /></button>
                <button type="button" className="lar-icone-btn" aria-label={`Apagar passo ${k + 1}`} disabled={lista.length === 1}
                  onClick={() => setLista((l) => l.filter((x) => x.chave !== p.chave))}><Trash2 size={18} aria-hidden /></button>
              </div>
            </li>
          ))}
        </ol>
        <Botao icon={Plus} onClick={() => setLista((l) => [...l, { chave: novoId(), texto: '' }])}>Adicionar passo</Botao>
      </fieldset>

      <fieldset className="lar-bloco">
        <legend>Dicas (opcional)</legend>
        <label className="sr-only" htmlFor="dicas">Dicas</label>
        <textarea id="dicas" className="fin-input lar-textarea" rows={3} maxLength={2000} value={f.tips}
          placeholder="Ex.: Fica melhor no dia seguinte. Dá para congelar por 3 meses." onChange={(e) => setF({ ...f, tips: e.target.value })} />
      </fieldset>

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
