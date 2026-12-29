/**
 * Importar nota fiscal: a pessoa cola o texto da consulta da NFC-e e o app marca o que comprou, com o preço pago.
 * Cada produto é ligado a um alimento (TACO) e ao tamanho da embalagem, para dar o preço por kg, litro ou unidade.
 * As ligações ficam lembradas para as próximas notas (lar_product_links).
 */
import { useEffect, useMemo, useState } from 'react';
import { Check, ClipboardPaste, Pencil, Plus, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Botao } from '../../lib/ui';
import { novoId, useOpcoes, type useCompras } from './dados';
import { casarNota, chaveProduto, conteudoTotal, embalagemDoNome, itemImportado, lerNota, nomeBonito, sugerirAlimento, type Embalagem, type Importacao } from './nota';
import { buscarOpcoes, reais, type Opcao } from './regras';

export type Ligacao = { food_id: number | null; nomeAlimento: string | null; emb: Embalagem | null };
type Link = { product_key: string; food_id: number | null; pack_qty: number | null; pack_unit: 'g' | 'ml' | 'un' | null };

const UNID: Record<string, string> = { g: 'g', ml: 'ml', un: 'un' };
const mostra = (q: number, u: string) => (u === 'g' && q >= 1000 ? `${(q / 1000).toLocaleString('pt-BR')} kg` : u === 'ml' && q >= 1000 ? `${(q / 1000).toLocaleString('pt-BR')} L` : `${q.toLocaleString('pt-BR')} ${UNID[u]}`);
const precoBaseTxt = (total: number, q: number, u: string) => (u === 'un' ? `${reais(total / q)} cada` : u === 'g' ? `${reais((total / q) * 1000)}/kg` : `${reais((total / q) * 1000)}/L`);

export function ImportarNota({ c, onFechar, onPronto }: { c: ReturnType<typeof useCompras>; onFechar: () => void; onPronto: (msg: string) => void }) {
  const opcoes = useOpcoes();
  const [texto, setTexto] = useState('');
  const [lidos, setLidos] = useState<Importacao[] | null>(null);
  const [fora, setFora] = useState<Set<number>>(new Set());
  const [lig, setLig] = useState<Map<number, Ligacao>>(new Map());
  const [editando, setEditando] = useState<number | null>(null);
  const [links, setLinks] = useState<Map<string, Link>>(new Map());
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!c.casa) return;
    supabase.from('lar_product_links').select('product_key, food_id, pack_qty, pack_unit').eq('organization_id', c.casa)
      .then((r) => { if (!r.error) setLinks(new Map(((r.data ?? []) as Link[]).map((l) => [l.product_key, { ...l, pack_qty: l.pack_qty == null ? null : Number(l.pack_qty) }]))); });
  }, [c.casa]);
  const nomeDoAlimento = useMemo(() => new Map(opcoes.filter((o) => o.food_id != null).map((o) => [o.food_id!, o.nome])), [opcoes]);

  const ler = (t = texto) => {
    const n = lerNota(t);
    if (!n.length) { setErro('Não encontrei produtos nesse texto. Confira se copiou a página toda depois de tocar em Visualizar.'); return; }
    const imps = casarNota(n, c.itens);
    const m = new Map<number, Ligacao>();
    imps.forEach((x, i) => {
      const l = links.get(chaveProduto(x.nota.nome));
      const sug = l?.food_id != null ? null : sugerirAlimento(x.nota.nome, opcoes);
      const food_id = l?.food_id ?? x.item?.food_id ?? sug?.food_id ?? null;
      const emb = l?.pack_qty && l.pack_unit ? { qtd: l.pack_qty, unidade: l.pack_unit } : embalagemDoNome(x.nota.nome);
      m.set(i, { food_id, nomeAlimento: food_id != null ? nomeDoAlimento.get(food_id) ?? sug?.nome ?? null : null, emb });
    });
    setErro(''); setFora(new Set()); setLig(m); setLidos(imps);
  };
  const colar = async () => {
    try { const t = await navigator.clipboard.readText(); setTexto(t); ler(t); }
    catch { setErro('O celular não deixou colar direto. Toque e segure na caixa de texto e escolha Colar.'); }
  };
  const confirmar = async () => {
    const escolhidos = lidos!.map((imp, i) => ({ imp, i })).filter(({ i }) => !fora.has(i));
    const novosLinks: Record<string, unknown>[] = [];
    for (const { imp, i } of escolhidos) {
      const l = lig.get(i)!;
      c.salvar(itemImportado(imp, novoId, { food_id: l.food_id, base: conteudoTotal(imp.nota, l.emb) }));
      if (l.food_id != null || l.emb) novosLinks.push({ organization_id: c.casa, product_key: chaveProduto(imp.nota.nome), food_id: l.food_id, pack_qty: l.emb?.qtd ?? null, pack_unit: l.emb?.unidade ?? null, updated_at: new Date().toISOString() });
    }
    if (novosLinks.length) await supabase.from('lar_product_links').upsert(novosLinks, { onConflict: 'organization_id,product_key' });
    const marcados = escolhidos.filter((x) => x.imp.item).length;
    onPronto(`${escolhidos.length} produto(s) da nota foram para a cesta${marcados ? ` (${marcados} já estavam na lista)` : ''}. Os preços ficam guardados ao finalizar a compra.`);
  };
  const mudar = (i: number, p: Partial<Ligacao>) => setLig(new Map(lig).set(i, { ...lig.get(i)!, ...p }));
  const total = lidos ? lidos.reduce((s, x, i) => s + (fora.has(i) ? 0 : x.nota.total), 0) : 0;

  return (
    <div className="lar-sheet__fundo" onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <div className="lar-sheet" role="dialog" aria-modal="true" aria-labelledby="nota-tit">
        <div className="lar-sheet__topo">
          <h2 id="nota-tit">{lidos ? 'Conferir produtos' : 'Importar nota fiscal'}</h2>
          <button type="button" className="lar-icone-btn" aria-label="Fechar" onClick={onFechar}><X size={22} aria-hidden /></button>
        </div>
        <div className="lar-sheet__corpo">
          {!lidos ? (
            <>
              <ol className="lar-nota__passos">
                <li>Aponte a <b>câmera do celular</b> para o QR Code do cupom e abra o link.</li>
                <li>Marque <b>“Não sou um robô”</b> e toque em <b>Visualizar</b>.</li>
                <li>Segure o dedo no texto, toque em <b>Selecionar tudo</b> e depois em <b>Copiar</b>.</li>
                <li>Volte aqui e toque em <b>Colar a nota</b>.</li>
              </ol>
              <Botao variant="principal" icon={ClipboardPaste} onClick={colar}>Colar a nota</Botao>
              <label className="fin-field">
                <span className="fin-field__label">Ou cole aqui</span>
                <textarea className="fin-input lar-nota__texto" rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Cole o texto da página da nota" />
              </label>
              {texto.trim() && <Botao onClick={() => ler()}>Ler o texto</Botao>}
            </>
          ) : (
            <>
              <p className="lar-apoio"><b>{lidos.length - fora.size}</b> de {lidos.length} produtos · <b>{reais(total)}</b>. Confira o alimento e o tamanho da embalagem: é o que dá o preço por kg, litro ou unidade nas receitas.</p>
              <ul className="lar-nota__lista">
                {lidos.map((x, i) => {
                  const on = !fora.has(i);
                  const l = lig.get(i)!;
                  const cont = conteudoTotal(x.nota, l.emb);
                  return (
                    <li key={i}>
                      <label>
                        <input type="checkbox" checked={on} onChange={() => { const s = new Set(fora); if (on) s.add(i); else s.delete(i); setFora(s); }} />
                        <span>
                          <b>{nomeBonito(x.nota.nome)}</b>
                          <small>{x.nota.quantidade.toLocaleString('pt-BR', { maximumFractionDigits: 3 })} {x.nota.unidade.toLowerCase()} · {reais(x.nota.total)}</small>
                          <small className={x.item ? 'lar-nota__casou' : 'lar-nota__novo'}>
                            {x.item ? <><Check size={13} aria-hidden /> marca “{x.item.name}” da lista</> : <><Plus size={13} aria-hidden /> entra como item novo</>}
                          </small>
                        </span>
                      </label>
                      <div className="lar-nota__liga">
                        <span>
                          {l.nomeAlimento ? <>É <b>{l.nomeAlimento}</b></> : <i>Sem alimento</i>}
                          {cont ? <> · {mostra(cont.qtd, cont.unidade)} · <b>{precoBaseTxt(x.nota.total, cont.qtd, cont.unidade)}</b></> : <> · <i>tamanho da embalagem?</i></>}
                        </span>
                        <button type="button" className="lar-mini lar-mini--quieto" onClick={() => setEditando(editando === i ? null : i)}><Pencil size={14} aria-hidden /> {editando === i ? 'Pronto' : 'Ajustar'}</button>
                      </div>
                      {editando === i && <Ajustar l={l} pesado={x.nota.unidade === 'KG'} opcoes={opcoes} onMudar={(p) => mudar(i, p)} />}
                    </li>
                  );
                })}
              </ul>
              <Botao variant="principal" disabled={fora.size === lidos.length} onClick={confirmar}>Colocar na cesta</Botao>
              <button type="button" className="lar-link" onClick={() => setLidos(null)}>Colar outra nota</button>
            </>
          )}
          {erro && <p className="estado estado--erro" role="alert">{erro}</p>}
        </div>
      </div>
    </div>
  );
}

export function Ajustar({ l, pesado, opcoes, onMudar }: { l: Ligacao; pesado: boolean; opcoes: Opcao[]; onMudar: (p: Partial<Ligacao>) => void }) {
  const [busca, setBusca] = useState('');
  const achados = buscarOpcoes(busca, opcoes.filter((o) => o.food_id != null), 6);
  return (
    <div className="lar-nota__ajuste">
      <label className="fin-field">
        <span className="fin-field__label">Que alimento é? {l.nomeAlimento && <>(agora: {l.nomeAlimento})</>}</span>
        <input className="fin-input" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Ex.: ovos, arroz, farinha de trigo" />
      </label>
      {achados.length > 0 && (
        <div className="lar-chips">
          {achados.map((o) => <button key={o.food_id} type="button" className="lar-chip" onClick={() => { onMudar({ food_id: o.food_id, nomeAlimento: o.nome }); setBusca(''); }}>{o.nome}</button>)}
        </div>
      )}
      {l.food_id != null && <button type="button" className="lar-link" onClick={() => onMudar({ food_id: null, nomeAlimento: null })}>Não ligar a nenhum alimento</button>}
      {!pesado && (
        <div className="lar-nota__emb">
          <span className="fin-field__label">Quanto vem em 1 embalagem?</span>
          <input className="fin-input" inputMode="decimal" aria-label="Quantidade na embalagem" value={l.emb ? (l.emb.unidade === 'g' && l.emb.qtd >= 1000 ? l.emb.qtd / 1000 : l.emb.unidade === 'ml' && l.emb.qtd >= 1000 ? l.emb.qtd / 1000 : l.emb.qtd) : ''}
            onChange={(e) => {
              const n = Number(e.target.value.replace(',', '.'));
              const u = l.emb?.unidade ?? 'un';
              const grande = l.emb && l.emb.qtd >= 1000 && u !== 'un';
              onMudar({ emb: n > 0 ? { qtd: grande ? n * 1000 : n, unidade: u } : null });
            }} />
          <select className="fin-input" aria-label="Unidade da embalagem" value={!l.emb ? 'un' : l.emb.unidade === 'g' ? (l.emb.qtd >= 1000 ? 'kg' : 'g') : l.emb.unidade === 'ml' ? (l.emb.qtd >= 1000 ? 'L' : 'ml') : 'un'}
            onChange={(e) => {
              const v = e.target.value;
              const atual = l.emb ? (l.emb.qtd >= 1000 && l.emb.unidade !== 'un' ? l.emb.qtd / 1000 : l.emb.qtd) : 1;
              const emb: Embalagem = v === 'kg' ? { qtd: atual * 1000, unidade: 'g' } : v === 'L' ? { qtd: atual * 1000, unidade: 'ml' } : { qtd: atual, unidade: v as Embalagem['unidade'] };
              onMudar({ emb });
            }}>
            <option value="un">unidades</option><option value="g">g</option><option value="kg">kg</option><option value="ml">ml</option><option value="L">litros</option>
          </select>
        </div>
      )}
    </div>
  );
}
