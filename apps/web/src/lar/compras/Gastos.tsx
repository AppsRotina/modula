/**
 * Histórico e controle de gastos: cada compra com os produtos e preços,
 * quanto foi gasto por mês e por categoria, e o preço de cada produto ao longo do tempo.
 */
import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Search, TrendingDown, TrendingUp } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Estado } from '../../lib/ui';
import { categoria } from './catalogo';
import type { Compra, useCompras } from './dados';
import { qtd, reais, semAcento } from './regras';
import '../limpeza/limpeza.css';

type Linha = { list_id: string; name: string; category: string; quantity: number; unit: string; paid_price: number | null; expected_price: number | null };
const valor = (l: Linha) => l.paid_price ?? (l.expected_price != null ? Math.round(l.quantity * l.expected_price * 100) / 100 : 0);
const unitario = (l: Linha) => (l.quantity > 0 ? valor(l) / l.quantity : valor(l));
const chaveMes = (d: string) => d.slice(0, 7);
const nomeMes = (k: string, curto = false) => new Date(`${k}-15T12:00`).toLocaleDateString('pt-BR', curto ? { month: 'short' } : { month: 'long', year: 'numeric' });
const dia = (d: string) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
const precoUn = (l: Linha) => `${reais(unitario(l))}/${l.unit === 'un' ? 'un' : l.unit}`;

export function Gastos({ c }: { c: ReturnType<typeof useCompras> }) {
  const [linhas, setLinhas] = useState<Linha[] | null>(null);
  const [aba, setAba] = useState<'compras' | 'categorias' | 'produtos'>('compras');
  const [aberta, setAberta] = useState<string | null>(null);
  const ids = c.historico.map((h) => h.id).join(',');

  useEffect(() => {
    if (!ids) { setLinhas([]); return; }
    let vivo = true;
    supabase.from('shopping_items').select('list_id, name, category, quantity, unit, paid_price, expected_price')
      .in('list_id', ids.split(',')).eq('in_cart', true)
      .then((r) => { if (vivo) setLinhas(((r.data ?? []) as Record<string, unknown>[]).map((x) => ({ ...(x as Linha), quantity: Number(x.quantity), paid_price: x.paid_price == null ? null : Number(x.paid_price), expected_price: x.expected_price == null ? null : Number(x.expected_price) }))); });
    return () => { vivo = false; };
  }, [ids]);

  const compraDe = useMemo(() => new Map(c.historico.map((h) => [h.id, h])), [c.historico]);
  const meses = useMemo(() => {
    const m = new Map<string, number>();
    for (const h of c.historico) m.set(chaveMes(h.finished_at), (m.get(chaveMes(h.finished_at)) ?? 0) + (h.total_paid ?? 0));
    return [...m].sort((a, b) => a[0].localeCompare(b[0]));
  }, [c.historico]);

  if (c.carregando || linhas === null) return <Estado kind="carregando">Carregando...</Estado>;
  if (!c.historico.length) {
    return (<><h1>Gastos e histórico</h1><div className="lar-vazio"><h2>Nenhuma compra finalizada</h2><p>Quando você finalizar uma compra, ela aparece aqui com cada produto e o valor pago.</p></div></>);
  }

  const atual = meses[meses.length - 1];
  const anterior = meses[meses.length - 2];
  const max = Math.max(1, ...meses.slice(-6).map((m) => m[1]));
  const variacao = atual && anterior && anterior[1] ? Math.round(((atual[1] - anterior[1]) / anterior[1]) * 100) : null;

  return (
    <>
      <h1>Gastos e histórico</h1>
      <div className="lar-resumo lar-resumo--2">
        <div><span>Gasto em {atual ? nomeMes(atual[0]).split(' ')[0] : 'este mês'}</span><b>{reais(atual?.[1] ?? 0)}</b>
          {variacao != null && <small className={variacao > 0 ? 'lar-mais' : 'lar-menos'}>{variacao > 0 ? <TrendingUp size={13} aria-hidden /> : <TrendingDown size={13} aria-hidden />} {Math.abs(variacao)}% {variacao > 0 ? 'a mais' : 'a menos'} que o mês anterior</small>}
        </div>
        <div><span>Média por compra</span><b>{reais(c.historico.reduce((s, h) => s + (h.total_paid ?? 0), 0) / c.historico.length)}</b><small>{c.historico.length} compra(s)</small></div>
      </div>

      <section className="lar-grafico" aria-labelledby="g-meses">
        <h2 id="g-meses">Gasto por mês</h2>
        <div className="lar-gastos__barras">
          {meses.slice(-6).map(([k, v]) => (
            <div key={k} className="lar-gastos__barra" title={`${nomeMes(k)}: ${reais(v)}`}>
              <small>{v >= 1000 ? `${Math.round(v / 100) / 10} mil` : Math.round(v)}</small>
              <span style={{ height: `${(v / max) * 100}%` }} />
              <b>{nomeMes(k, true).replace('.', '')}</b>
            </div>
          ))}
        </div>
      </section>

      <div className="lar-chips lar-chips--abas" role="tablist" aria-label="Ver por">
        {([['compras', 'Compras'], ['categorias', 'Por categoria'], ['produtos', 'Preço dos produtos']] as const).map(([k, n]) => (
          <button key={k} type="button" role="tab" aria-selected={aba === k} className={`lar-chip${aba === k ? ' lar-chip--on' : ''}`} onClick={() => setAba(k)}>{n}</button>
        ))}
      </div>

      {aba === 'compras' && <Compras historico={c.historico} linhas={linhas} aberta={aberta} setAberta={setAberta} />}
      {aba === 'categorias' && <Categorias meses={meses.map((m) => m[0])} linhas={linhas} compraDe={compraDe} />}
      {aba === 'produtos' && <Produtos linhas={linhas} compraDe={compraDe} />}
    </>
  );
}

function Compras({ historico, linhas, aberta, setAberta }: { historico: Compra[]; linhas: Linha[]; aberta: string | null; setAberta: (s: string | null) => void }) {
  const porMes = new Map<string, Compra[]>();
  for (const h of historico) porMes.set(chaveMes(h.finished_at), [...(porMes.get(chaveMes(h.finished_at)) ?? []), h]);
  return (
    <>
      {[...porMes].map(([m, lista]) => (
        <section key={m} className="lar-grafico">
          <h2 className="lar-hist__mes"><span>{nomeMes(m)}</span><b>{reais(lista.reduce((s, h) => s + (h.total_paid ?? 0), 0))}</b></h2>
          <ul className="lar-hist__lista">
            {lista.map((h) => {
              const itens = linhas.filter((l) => l.list_id === h.id).sort((a, b) => valor(b) - valor(a));
              const on = aberta === h.id;
              return (
                <li key={h.id} className="lar-hist lar-hist--compra">
                  <button type="button" className="lar-hist__topo" aria-expanded={on} onClick={() => setAberta(on ? null : h.id)}>
                    <span>{dia(h.finished_at)}{h.store ? ` · ${h.store}` : ''}<small>{itens.length} produto(s)</small></span>
                    <span className="lar-hist__valores"><b>{reais(h.total_paid ?? 0)}</b>{h.total_expected != null && <small>esperado {reais(h.total_expected)}</small>}</span>
                    <ChevronDown size={18} aria-hidden className={on ? 'lar-gira' : ''} />
                  </button>
                  {on && (
                    <ul className="lar-gastos__itens">
                      {itens.map((l, i) => (
                        <li key={i} style={{ ['--cat' as string]: categoria(l.category).cor }}>
                          <span>{l.name}<small>{qtd(l)} · {precoUn(l)}</small></span>
                          <b>{reais(valor(l))}</b>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

function Categorias({ meses, linhas, compraDe }: { meses: string[]; linhas: Linha[]; compraDe: Map<string, Compra> }) {
  const [mes, setMes] = useState(meses[meses.length - 1]);
  const doMes = linhas.filter((l) => compraDe.get(l.list_id) && chaveMes(compraDe.get(l.list_id)!.finished_at) === mes);
  const total = doMes.reduce((s, l) => s + valor(l), 0);
  const cats = new Map<string, number>();
  for (const l of doMes) cats.set(l.category, (cats.get(l.category) ?? 0) + valor(l));
  const lista = [...cats].sort((a, b) => b[1] - a[1]);
  return (
    <section className="lar-grafico">
      <div className="lar-chips lar-chips--abas" aria-label="Mês">
        {[...meses].reverse().map((m) => <button key={m} type="button" aria-pressed={mes === m} className={`lar-chip${mes === m ? ' lar-chip--on' : ''}`} onClick={() => setMes(m)}>{nomeMes(m)}</button>)}
      </div>
      <p className="lar-apoio">Total: <b>{reais(total)}</b></p>
      {lista.map(([k, v]) => (
        <div key={k} className="lar-hbar">
          <span>{categoria(k).nome}<small className="lar-ac__sub2">{total ? Math.round((v / total) * 100) : 0}%</small></span>
          <span className="lar-hbar__trilho"><span style={{ width: `${total ? (v / total) * 100 : 0}%`, background: `color-mix(in srgb, ${categoria(k).cor} 45%, #2b1640)` }} /></span>
          <b>{reais(v)}</b>
        </div>
      ))}
    </section>
  );
}

function Produtos({ linhas, compraDe }: { linhas: Linha[]; compraDe: Map<string, Compra> }) {
  const [busca, setBusca] = useState('');
  const [aberto, setAberto] = useState<string | null>(null);
  const grupos = useMemo(() => {
    const m = new Map<string, Linha[]>();
    for (const l of linhas) { const k = `${semAcento(l.name).trim()}|${l.unit}`; m.set(k, [...(m.get(k) ?? []), l]); }
    return [...m].map(([k, ls]) => {
      const ord = [...ls].sort((a, b) => (compraDe.get(b.list_id)?.finished_at ?? '').localeCompare(compraDe.get(a.list_id)?.finished_at ?? ''));
      const us = ord.map(unitario);
      return { k, nome: ord[0].name, ls: ord, ultimo: ord[0], min: Math.min(...us), max: Math.max(...us), gasto: ord.reduce((s, l) => s + valor(l), 0) };
    }).sort((a, b) => b.gasto - a.gasto);
  }, [linhas, compraDe]);
  const t = semAcento(busca.trim());
  const vis = grupos.filter((g) => !t || semAcento(g.nome).includes(t));
  return (
    <section className="lar-grafico">
      <label className="lar-busca"><Search size={18} aria-hidden /><input type="search" placeholder="Buscar produto: arroz, ovos..." aria-label="Buscar produto" value={busca} onChange={(e) => setBusca(e.target.value)} /></label>
      <p className="lar-dica">Do que você mais gastou para o que menos gastou. Toque para ver o preço em cada compra.</p>
      <ul className="lar-gastos__produtos">
        {vis.slice(0, 80).map((g) => {
          const on = aberto === g.k;
          return (
            <li key={g.k}>
              <button type="button" aria-expanded={on} onClick={() => setAberto(on ? null : g.k)}>
                <span><b>{g.nome}</b><small>{g.ls.length}x · último {precoUn(g.ultimo)}{g.ls.length > 1 && g.min !== g.max ? ` · de ${reais(g.min)} a ${reais(g.max)}` : ''}</small></span>
                <b>{reais(g.gasto)}</b>
              </button>
              {on && (
                <ul className="lar-gastos__itens">
                  {g.ls.map((l, i) => { const h = compraDe.get(l.list_id); return (
                    <li key={i}><span>{h ? dia(h.finished_at) : ''}{h?.store ? ` · ${h.store}` : ''}<small>{qtd(l)} · {reais(valor(l))}</small></span><b>{precoUn(l)}</b></li>
                  ); })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
