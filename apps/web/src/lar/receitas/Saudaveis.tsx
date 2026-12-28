/**
 * Receitas Saudáveis (pacote pago uma vez, liberado para a casa toda).
 * Sem compra: vitrine com nomes, calorias e etiquetas + botão de compra.
 * Com compra: receitas completas, "Salvar nas minhas receitas" e "Mandar para a lista".
 */
import { useEffect, useMemo, useState } from 'react';
import { Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy, QrCode, CreditCard, ChefHat, Clock, Flame, Lightbulb, Lock, Refrigerator, Search, ShoppingCart, Snowflake, Sparkles, Users } from 'lucide-react';
import { Botao, Estado } from '../../lib/ui';
import { reais, semAcento } from '../compras/regras';
import { CATEGORIAS_RECEITA, escalar, minutos, mostrarQuantidade, nomeCategoriaReceita, nomeDificuldade, nomeMedida, nutricao, passos, type Receita } from './regras';
import { Mandar, Nutricional, type Ctx } from './ReceitasPage';
import { separarDicas, usePacote, type Pix, type ReceitaPacote } from './pacote';
import './saudaveis.css';

type P = ReturnType<typeof usePacote>;

export default function Saudaveis({ ctx }: { ctx: Ctx }) {
  const p = usePacote();
  if (p.carregando) return <Estado kind="carregando">Carregando as receitas saudáveis...</Estado>;
  return (
    <Routes>
      <Route index element={<Vitrine p={p} />} />
      <Route path="guia" element={<Guia />} />
      <Route path=":id" element={<Detalhe p={p} ctx={ctx} />} />
    </Routes>
  );
}

const pctDia = (k: number | null) => (k ? Math.round((k / 2000) * 100) : null);
const tempo = (x: ReceitaPacote) => (x.prep_minutes ?? 0) + (x.cook_minutes ?? 0) || null;
const FILTROS = [['', 'Todas'], ...CATEGORIAS_RECEITA.map((c) => [c.key, c.nome]), ['Sem glúten', 'Sem glúten'], ['Sem lactose', 'Sem lactose'],
  ['Vegetariana', 'Vegetariana'], ['Vegana', 'Vegana'], ['Para congelar', 'Para congelar'], ['Rápida', 'Rápidas']];

function Vitrine({ p }: { p: P }) {
  const navigate = useNavigate();
  const [qs, setQs] = useSearchParams();
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('');
  const [msg, setMsg] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [pix, setPix] = useState<Pix | null>(null);
  const [copiado, setCopiado] = useState(false);

  // com o Pix na tela, confere a cada 5 s se já caiu
  useEffect(() => {
    if (!pix || p.tem) return;
    const id = setInterval(async () => {
      const s = await p.conferir();
      if (s === 'approved') { setPix(null); setMsg('Pix recebido! As 150 receitas estão liberadas para a casa toda.'); }
    }, 5000);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pix, p.tem]);

  const pagarPix = async () => {
    setOcupado(true); setMsg('');
    const r = await p.gerarPix();
    setOcupado(false);
    if (r.pix) setPix(r.pix); else setMsg(r.erro ?? '');
  };
  const copiar = async () => {
    try { await navigator.clipboard.writeText(pix!.copia); setCopiado(true); setTimeout(() => setCopiado(false), 3000); }
    catch { setMsg('Não consegui copiar. Segure o código e copie à mão.'); }
  };

  // voltou do Mercado Pago: confere o pagamento
  useEffect(() => {
    if (qs.get('compra') !== 'retorno' || p.tem) return;
    setMsg('Conferindo o pagamento...');
    let tentativas = 0;
    const conferir = async () => {
      const s = await p.conferir();
      if (s === 'approved') { setMsg('Pagamento aprovado! As 150 receitas estão liberadas para a casa toda.'); setQs({}); return; }
      if (++tentativas < 4) setTimeout(conferir, 4000);
      else setMsg('Ainda não recebemos a confirmação do pagamento. Pix e cartão costumam confirmar em poucos minutos: volte aqui daqui a pouco.');
    };
    conferir();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lista = useMemo(() => {
    const t = semAcento(busca.trim());
    return p.vitrine
      .filter((x) => !filtro || x.category === filtro || x.tags.includes(filtro))
      .filter((x) => !t || semAcento(x.name).includes(t) || semAcento(x.summary ?? '').includes(t));
  }, [p.vitrine, busca, filtro]);

  const comprar = async () => {
    setOcupado(true);
    const e = await p.comprar();
    if (e) { setMsg(e); setOcupado(false); }
  };

  return (
    <div className="lar-saud">
      <div className="lar-rec__topo">
        <button type="button" className="lar-icone-btn" aria-label="Voltar para as receitas" onClick={() => navigate('/receitas')}><ArrowLeft size={22} aria-hidden /></button>
      </div>
      <h1>Receitas Saudáveis</h1>
      {p.erro && <p className="estado estado--erro" role="alert">{p.erro}</p>}
      {msg && <p className="lar-saud__aviso" role="status">{msg}</p>}

      {!p.tem ? (
        <section className="lar-saud__oferta" aria-labelledby="oferta-tit">
          <Sparkles size={28} aria-hidden />
          <h2 id="oferta-tit">{p.vitrine.length || 150} receitas fáceis, saudáveis e gostosas</h2>
          <ul>
            <li><Check size={18} aria-hidden /><span>Poucos ingredientes e passo a passo detalhado</span></li>
            <li><Check size={18} aria-hidden /><span>Calorias por porção e quanto do seu dia ela representa</span></li>
            <li><Check size={18} aria-hidden /><span>Como guardar e guia de congelamento</span></li>
            <li><Check size={18} aria-hidden /><span>Opções sem glúten, sem lactose, vegetarianas e veganas</span></li>
            <li><Check size={18} aria-hidden /><span>Ingredientes direto para a lista de compras e para o cardápio</span></li>
            <li><Check size={18} aria-hidden /><span>Pague uma vez: para sempre e para a casa toda</span></li>
          </ul>
          {pix ? (
            <div className="lar-saud__pix" aria-live="polite">
              <b>Pague o Pix de {p.preco ? reais(p.preco) : 'R$ 39,90'}</b>
              <img src={`data:image/png;base64,${pix.imagem}`} alt="QR Code do Pix" width={200} height={200} />
              <small>No app do seu banco, escolha Pix → Pix copia e cola, ou leia o QR Code de outro celular.</small>
              <code className="lar-saud__copia">{pix.copia}</code>
              <Botao variant="principal" icon={Copy} onClick={copiar}>{copiado ? 'Código copiado!' : 'Copiar código Pix'}</Botao>
              <p className="lar-saud__espera">Esperando o pagamento… as receitas liberam sozinhas assim que o Pix cair. O código vale 30 minutos.</p>
              <button type="button" className="lar-link" onClick={() => setPix(null)}>Escolher outra forma de pagamento</button>
            </div>
          ) : (
            <>
              <Botao variant="principal" icon={QrCode} disabled={ocupado} onClick={pagarPix}>
                {ocupado ? 'Gerando o Pix...' : `Pagar ${p.preco ? reais(p.preco) : 'R$ 39,90'} com Pix`}
              </Botao>
              <Botao icon={CreditCard} disabled={ocupado} onClick={comprar}>Cartão ou outras formas</Botao>
              <small>Pagamento único pelo Mercado Pago. Sem mensalidade.</small>
            </>
          )}
        </section>
      ) : (
        <button type="button" className="lar-saud__guia" onClick={() => navigate('/receitas/saudaveis/guia')}>
          <Snowflake size={22} aria-hidden /><span><b>Guia de congelamento inteligente</b><small>Como congelar, quanto dura e como descongelar</small></span>
        </button>
      )}

      <label className="lar-busca"><Search size={20} aria-hidden />
        <span className="sr-only">Buscar receita saudável</span>
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar: bolo, coxinha, sorvete..." />
      </label>
      <div className="lar-chips lar-chips--abas" aria-label="Filtrar">
        {FILTROS.map(([k, n]) => (
          <button key={k} type="button" className={`lar-chip${filtro === k ? ' lar-chip--on' : ''}`} aria-pressed={filtro === k} onClick={() => setFiltro(k)}>{n}</button>
        ))}
      </div>
      <p className="lar-apoio">{lista.length} receita(s)</p>

      <ul className="lar-cartoes">
        {lista.map((x) => (
          <li key={x.id} className="lar-cartao lar-rec">
            <button type="button" className="lar-cartao__corpo" onClick={() => (p.tem ? navigate(`/receitas/saudaveis/${x.id}`) : setMsg('Libere o pacote para ver o passo a passo desta receita.'))}>
              <span className="lar-cartao__sup">{nomeCategoriaReceita(x.category)}{x.tags.length ? ` · ${x.tags.slice(0, 2).join(' · ')}` : ''}</span>
              <span className="lar-cartao__nome">{!p.tem && <Lock size={15} aria-label="Bloqueada" />} {x.name}</span>
              {x.summary && <span className="lar-saud__resumo">{x.summary}</span>}
              <span className="lar-cartao__info">
                {tempo(x) && <span className="lar-hora"><Clock size={15} aria-hidden />{minutos(tempo(x)!)}</span>}
                {x.kcal_portion && <span className="lar-hora"><Flame size={15} aria-hidden />{x.kcal_portion} kcal · {pctDia(x.kcal_portion)}% do dia</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="lar-dica">“% do dia” considera uma dieta de 2.000 kcal (referência da ANVISA).</p>
    </div>
  );
}

function Detalhe({ p, ctx }: { p: P; ctx: Ctx }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const x = p.vitrine.find((v) => v.id === id);
  const c = id ? p.conteudo.get(id) : undefined;
  const [porcoes, setPorcoes] = useState<number | null>(null);
  const [feito, setFeito] = useState<Set<number>>(new Set());
  const [mandar, setMandar] = useState(false);
  const [aviso, setAviso] = useState('');
  const [salvando, setSalvando] = useState(false);

  if (!x || !c) {
    return (
      <div className="lar-vazio">
        <h2>{p.tem ? 'Receita não encontrada' : 'Receita bloqueada'}</h2>
        <Botao onClick={() => navigate('/receitas/saudaveis')}>Ver as receitas saudáveis</Botao>
      </div>
    );
  }
  const pp = porcoes ?? x.servings;
  const ings = pp === x.servings ? c.ingredients : escalar(c.ingredients, x.servings, pp);
  const n = nutricao(c.ingredients, ctx.a.mapa, x.servings);
  const { dicas, guardar } = separarDicas(c.tips);
  const receita: Receita = {
    id: x.id, name: x.name, category: x.category, servings: x.servings, prep_minutes: x.prep_minutes, cook_minutes: x.cook_minutes,
    difficulty: x.difficulty as Receita['difficulty'], tips: c.tips, tags: x.tags, steps: c.steps, favorite: false, ingredientes: c.ingredients,
  };
  const jaSalva = ctx.r.receitas.some((r) => r.name === x.name);

  const salvar = async () => {
    setSalvando(true);
    const { id: _id, ...nova } = receita;
    const r = await ctx.r.salvar(nova);
    setSalvando(false);
    setAviso(r.erro ?? 'Salva nas suas receitas: já aparece no Cardápio e dá para editar do seu jeito.');
  };

  return (
    <div className="lar-saud">
      <div className="lar-rec__topo">
        <button type="button" className="lar-icone-btn" aria-label="Voltar" onClick={() => navigate('/receitas/saudaveis')}><ArrowLeft size={22} aria-hidden /></button>
      </div>
      <p className="lar-cartao__sup">{nomeCategoriaReceita(x.category)}</p>
      <h1>{x.name}</h1>
      {x.summary && <p className="lar-apoio">{x.summary}</p>}
      {x.tags.length > 0 && <ul className="lar-tags">{x.tags.map((t) => <li key={t}>{t}</li>)}</ul>}

      <dl className="lar-fichas">
        {tempo(x) && <div><dt><Clock size={18} aria-hidden /> Tempo</dt><dd>{minutos(tempo(x)!)}</dd></div>}
        {nomeDificuldade(x.difficulty) && <div><dt><ChefHat size={18} aria-hidden /> Dificuldade</dt><dd>{nomeDificuldade(x.difficulty)}</dd></div>}
        <div><dt><Flame size={18} aria-hidden /> Por porção</dt><dd>{x.kcal_portion ? `${x.kcal_portion} kcal` : '—'}</dd>
          {x.kcal_portion && <small>{pctDia(x.kcal_portion)}% de um dia de 2.000 kcal</small>}</div>
        <div><dt><Users size={18} aria-hidden /> Rende</dt><dd>{x.servings} porç{x.servings === 1 ? 'ão' : 'ões'}</dd></div>
      </dl>

      <div className="lar-saud__acoes">
        <Botao variant="principal" icon={ShoppingCart} onClick={() => setMandar(true)}>Mandar para a lista de compras</Botao>
        <Botao disabled={salvando || jaSalva} onClick={salvar}>{jaSalva ? 'Já está nas suas receitas' : salvando ? 'Salvando...' : 'Salvar nas minhas receitas (e usar no Cardápio)'}</Botao>
      </div>

      <section className="lar-grafico" aria-labelledby="ing-tit">
        <div className="lar-rec__secao">
          <h2 id="ing-tit">Ingredientes</h2>
          <div className="lar-vezes__ctl" aria-label="Porções">
            <button type="button" className="lar-chip" aria-label="Menos uma porção" onClick={() => setPorcoes(Math.max(1, pp - 1))}>−</button>
            <b aria-live="polite">{pp} porç{pp === 1 ? 'ão' : 'ões'}</b>
            <button type="button" className="lar-chip" aria-label="Mais uma porção" onClick={() => setPorcoes(Math.min(100, pp + 1))}>+</button>
          </div>
        </div>
        <ul className="lar-ings">
          {ings.map((i, k) => (
            <li key={k}><span>{i.unit === 'gosto' ? <><b>{i.name}</b> a gosto</> : <><b>{mostrarQuantidade(i.quantity)} {nomeMedida(i.unit)}</b> de {i.name}</>}{i.note ? ` (${i.note})` : ''}</span></li>
          ))}
        </ul>
      </section>

      <section className="lar-grafico" aria-labelledby="modo-tit">
        <h2 id="modo-tit">Passo a passo</h2>
        <ol className="lar-passos">
          {passos(c.steps).map((s, k) => (
            <li key={k} className={feito.has(k) ? 'lar-feito' : ''}>
              <button type="button" aria-pressed={feito.has(k)} onClick={() => setFeito((v) => { const m = new Set(v); if (m.has(k)) m.delete(k); else m.add(k); return m; })}>
                <span className="lar-passo__n" aria-hidden>{feito.has(k) ? '✓' : k + 1}</span><span>{s}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {dicas.length > 0 && (
        <section className="lar-grafico lar-dicas" aria-labelledby="dicas-tit">
          <h2 id="dicas-tit"><Lightbulb size={20} aria-hidden /> Dicas</h2>
          <ul>{dicas.map((d, k) => <li key={k}>{d}</li>)}</ul>
        </section>
      )}
      {guardar.length > 0 && (
        <section className="lar-grafico lar-saud__guardar" aria-labelledby="guardar-tit">
          <h2 id="guardar-tit"><Refrigerator size={20} aria-hidden /> Como guardar</h2>
          <ul>{guardar.map((d, k) => <li key={k}>{d}</li>)}</ul>
        </section>
      )}

      <Nutricional n={n} />

      {mandar && <Mandar ctx={ctx} receita={{ ...receita, ingredientes: ings }} onFechar={() => setMandar(false)} onFeito={(m) => { setMandar(false); setAviso(m); }} />}
      {aviso && <p className="lar-toast" role="status" onClick={() => setAviso('')}>{aviso}</p>}
    </div>
  );
}

const GUIA: { titulo: string; itens: string[] }[] = [
  { titulo: 'Regras de ouro', itens: [
    'Espere esfriar antes de congelar, mas não deixe mais de 2 horas fora da geladeira.',
    'Congele em porções do tamanho que você vai usar: descongelar e recongelar não é seguro.',
    'Tire o ar dos saquinhos e use potes bem fechados: o ar causa a "queimadura de freezer".',
    'Etiquete com o nome e a data. Use fita crepe e caneta.',
    'Congele itens soltos (bolinhas, coxinhas, frutas) primeiro em bandeja, sem encostar, e só depois passe para o saco: assim não grudam.',
  ] },
  { titulo: 'Quanto tempo dura no congelador', itens: [
    'Salgados crus (coxinha, esfirra, pastel, pão de queijo, hambúrguer, nugget): até 3 meses.',
    'Tortas, muffins e bolos assados: até 3 meses, de preferência em fatias.',
    'Pratos com molho (strogonoff, bolonhesa, escondidinho): até 3 meses.',
    'Sopas e caldos: até 3 meses (sem batata em pedaços, que fica farinhenta).',
    'Sorvetes caseiros: até 1 mês. Frutas picadas: até 6 meses.',
    'Panquecas e massas de pizza pré-assadas: até 2 meses, separadas com papel-manteiga.',
  ] },
  { titulo: 'O que não congela bem', itens: [
    'Folhas cruas, pepino, tomate cru e saladas: ficam murchos.',
    'Pratos com iogurte, maionese ou creme de leite: podem talhar (misture bem depois de aquecer).',
    'Ovo cozido inteiro: a clara fica borrachuda.',
    'Gelatina e mousse: soltam água.',
  ] },
  { titulo: 'Como descongelar com segurança', itens: [
    'Do congelador para a geladeira, de um dia para o outro: é o jeito mais seguro.',
    'Salgados e pães: asse direto do congelador, com 5 minutos a mais.',
    'Marmitas: micro-ondas na função descongelar, depois aqueça bem até sair vapor.',
    'Nunca descongele carne ou frango em cima da pia, em temperatura ambiente.',
  ] },
  { titulo: 'Na geladeira (sem congelar)', itens: [
    'Pratos prontos: até 3 dias. Peixe: até 2 dias.',
    'Bolos e muffins: até 4 dias em pote fechado.',
    'Overnight oats e pudins: até 3 dias.',
    'Frango cozido desfiado: até 3 dias. Ovo cozido com casca: até 7 dias.',
  ] },
];

function Guia() {
  const navigate = useNavigate();
  return (
    <div className="lar-saud">
      <div className="lar-rec__topo">
        <button type="button" className="lar-icone-btn" aria-label="Voltar" onClick={() => navigate('/receitas/saudaveis')}><ArrowLeft size={22} aria-hidden /></button>
      </div>
      <h1><Snowflake size={24} aria-hidden /> Guia de congelamento inteligente</h1>
      <p className="lar-apoio">Cozinhe uma vez, coma a semana toda, sem desperdício.</p>
      {GUIA.map((g) => (
        <section key={g.titulo} className="lar-grafico lar-saud__guardar">
          <h2>{g.titulo}</h2>
          <ul>{g.itens.map((i) => <li key={i}>{i}</li>)}</ul>
        </section>
      ))}
    </div>
  );
}
