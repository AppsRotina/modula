/**
 * Dados da Lista de compras da casa ativa.
 * - Sincroniza entre os membros (tempo real quando o navegador deixa; senão, a cada 20 s).
 * - Funciona sem internet: a lista fica guardada no aparelho e as mudanças
 *   esperam numa fila até a conexão voltar (cada item tem id próprio, então
 *   reenviar não duplica).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useOrg } from '../../org/OrgProvider';
import type { Item, Opcao, PrecoPago } from './regras';
import { ITENS_CASA } from './catalogo';

export type Compra = { id: string; store: string | null; total_expected: number | null; total_paid: number | null; finished_at: string };

type Op = { tipo: 'salvar'; item: Item } | { tipo: 'apagar'; id: string };

const CAMPOS = 'id, name, category, quantity, unit, expected_price, paid_price, in_cart, note, food_id, base_qty, base_unit';

/** id novo no aparelho (funciona também em navegadores antigos). */
export function novoId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

const guardar = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem espaço ou bloqueado */ } };
const ler = <T,>(k: string, padrao: T): T => { try { const s = localStorage.getItem(k); return s ? (JSON.parse(s) as T) : padrao; } catch { return padrao; } };
const num = (v: unknown) => (v == null ? null : Number(v));
const normal = (i: Record<string, unknown>): Item => ({
  ...(i as unknown as Item), quantity: Number(i.quantity), expected_price: num(i.expected_price), paid_price: num(i.paid_price), base_qty: num(i.base_qty),
});

export function useCompras() {
  const casa = useOrg().activeOrgId;
  const kItens = `lar-compras-${casa}`;
  const kFila = `lar-compras-fila-${casa}`;
  const kLista = `lar-compras-lista-${casa}`;
  const [listaId, setListaId] = useState<string | null>(() => ler(kLista, null));
  const [itens, setItens] = useState<Item[]>(() => ler(kItens, []));
  const [historico, setHistorico] = useState<Compra[]>([]);
  const kPrecos = `lar-compras-precos-${casa}`;
  const [precos, setPrecos] = useState<PrecoPago[]>(() => ler(kPrecos, []));
  const [carregando, setCarregando] = useState(() => !ler<Item[] | null>(kItens, null));
  const [offline, setOffline] = useState(typeof navigator !== 'undefined' && !navigator.onLine);
  const [pendentes, setPendentes] = useState(() => ler<Op[]>(kFila, []).length);
  const [erro, setErro] = useState('');
  const enviando = useRef(false);

  /** Garante a lista aberta da casa (cria se não existir). */
  const listaAberta = useCallback(async (): Promise<string | null> => {
    if (!casa) return null;
    const r = await supabase.from('shopping_lists').select('id').eq('organization_id', casa).eq('status', 'open').maybeSingle();
    if (r.error) throw r.error;
    if (r.data) return r.data.id as string;
    const n = await supabase.from('shopping_lists').insert({ organization_id: casa }).select('id').single();
    if (n.error) {
      // outra pessoa criou ao mesmo tempo: busca de novo
      const de = await supabase.from('shopping_lists').select('id').eq('organization_id', casa).eq('status', 'open').single();
      if (de.error) throw de.error;
      return de.data.id as string;
    }
    return n.data.id as string;
  }, [casa]);

  /** Manda a fila de mudanças guardadas para o banco. */
  const enviarFila = useCallback(async () => {
    if (!casa || enviando.current) return;
    let fila = ler<Op[]>(kFila, []);
    if (!fila.length) return;
    enviando.current = true;
    try {
      const lista = await listaAberta();
      while (fila.length) {
        const op = fila[0];
        const r = op.tipo === 'salvar'
          ? await supabase.from('shopping_items').upsert({ ...op.item, organization_id: casa, list_id: lista }, { onConflict: 'id' })
          : await supabase.from('shopping_items').delete().eq('id', op.id);
        if (r.error) {
          // erro de rede: tenta depois; erro do banco: descarta para não travar a fila
          if (/fetch|network|Failed/i.test(r.error.message)) break;
          setErro(`Uma mudança não foi salva. Detalhe: ${r.error.message}`);
        }
        // relê a fila guardada: itens podem ter entrado enquanto este era enviado
        fila = ler<Op[]>(kFila, []).slice(1);
        guardar(kFila, fila);
      }
    } catch { /* sem conexão: fica para a próxima */ }
    enviando.current = false;
    setPendentes(ler<Op[]>(kFila, []).length);
  }, [casa, kFila, listaAberta]);

  const carregar = useCallback(async () => {
    if (!casa) return;
    try {
      await enviarFila();
      const lista = await listaAberta();
      const [i, h, p] = await Promise.all([
        supabase.from('shopping_items').select(CAMPOS).eq('list_id', lista!).order('created_at'),
        supabase.from('shopping_lists').select('id, store, total_expected, total_paid, finished_at')
          .eq('organization_id', casa).eq('status', 'done').order('finished_at', { ascending: false }).limit(24),
        // memória de preços: o que a casa já pagou (mais recentes primeiro)
        supabase.from('shopping_items').select('name, food_id, quantity, unit, paid_price, created_at, base_qty, base_unit').eq('organization_id', casa)
          .not('paid_price', 'is', null).order('created_at', { ascending: false }).limit(600),
      ]);
      if (i.error) throw i.error;
      // mudanças ainda na fila continuam valendo por cima do que veio do banco
      const fila = ler<Op[]>(kFila, []);
      let lista2 = (i.data ?? []).map((x) => normal(x as Record<string, unknown>));
      for (const op of fila) {
        lista2 = op.tipo === 'salvar' ? [...lista2.filter((x) => x.id !== op.item.id), op.item] : lista2.filter((x) => x.id !== op.id);
      }
      setItens(lista2); guardar(kItens, lista2);
      setListaId(lista); guardar(kLista, lista);
      setHistorico(((h.data ?? []) as Compra[]).map((c) => ({ ...c, total_expected: num(c.total_expected), total_paid: num(c.total_paid) })));
      if (!p.error) { const lista3 = ((p.data ?? []) as Record<string, unknown>[]).map((x) => ({ name: x.name as string, food_id: (x.food_id as number | null) ?? null, quantity: Number(x.quantity), unit: x.unit as string, paid_price: Number(x.paid_price), quando: x.created_at as string, base_qty: x.base_qty == null ? null : Number(x.base_qty), base_unit: (x.base_unit as string | null) ?? null })); setPrecos(lista3); guardar(kPrecos, lista3); }
      setOffline(false); setErro('');
    } catch (e) {
      const msg = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
      if (/fetch|network|Failed|Load failed/i.test(msg) || !navigator.onLine) setOffline(true);
      else setErro(`Não foi possível carregar a lista. Detalhe: ${msg}`);
    }
    setCarregando(false);
  }, [casa, enviarFila, listaAberta, kItens, kLista, kFila, kPrecos]);

  useEffect(() => {
    setItens(ler(kItens, [])); setListaId(ler(kLista, null)); setPendentes(ler<Op[]>(kFila, []).length);
    carregar();
    if (!casa) return;
    let canal: ReturnType<typeof supabase.channel> | null = null;
    try {
      canal = supabase.channel(`compras-${casa}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'shopping_items', filter: `organization_id=eq.${casa}` }, () => carregar())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'shopping_lists', filter: `organization_id=eq.${casa}` }, () => carregar())
        .subscribe();
    } catch { canal = null; }
    const volta = () => carregar();
    const visivel = () => { if (document.visibilityState === 'visible') carregar(); };
    const sai = () => setOffline(true);
    window.addEventListener('online', volta);
    window.addEventListener('offline', sai);
    document.addEventListener('visibilitychange', visivel);
    const intervalo = setInterval(carregar, canal ? 60000 : 20000);
    return () => {
      window.removeEventListener('online', volta);
      window.removeEventListener('offline', sai);
      document.removeEventListener('visibilitychange', visivel);
      clearInterval(intervalo);
      if (canal) { try { supabase.removeChannel(canal); } catch { /* ok */ } }
    };
  }, [casa, carregar, kItens, kLista, kFila]);

  /** Muda na tela na hora, guarda no aparelho e põe na fila para o banco. */
  const aplicar = useCallback((op: Op) => {
    setItens((atual) => {
      const novo = op.tipo === 'salvar' ? [...atual.filter((x) => x.id !== op.item.id), op.item] : atual.filter((x) => x.id !== op.id);
      guardar(kItens, novo);
      return novo;
    });
    const fila = [...ler<Op[]>(kFila, []), op];
    guardar(kFila, fila);
    setPendentes(fila.length);
    enviarFila();
  }, [kItens, kFila, enviarFila]);

  const salvar = useCallback((item: Item) => aplicar({ tipo: 'salvar', item }), [aplicar]);
  const apagar = useCallback((id: string) => aplicar({ tipo: 'apagar', id }), [aplicar]);

  /** Fecha a compra: guarda os totais no histórico e leva o que faltou para a próxima lista. */
  const finalizar = useCallback(async (loja: string) => {
    if (!casa) return 'Nenhuma casa ativa.';
    await enviarFila();
    if (ler<Op[]>(kFila, []).length) return 'Sem internet agora. Finalize quando a conexão voltar.';
    const r = await supabase.rpc('lar_finish_shopping', { _organization_id: casa, _store: loja || null });
    if (r.error) return `Não foi possível finalizar. Detalhe: ${r.error.message}`;
    await carregar();
    return '';
  }, [casa, enviarFila, carregar, kFila]);

  return { casa, listaId, itens, historico, precos, carregando, offline, pendentes, erro, salvar, apagar, finalizar, recarregar: carregar };
}

/**
 * Opções para a busca da lista: alimentos da TACO (nome simples de compra) + itens de casa.
 * Os alimentos são os mesmos para todos, então ficam guardados no aparelho.
 */
export function useOpcoes(): Opcao[] {
  const chave = 'lar-alimentos-v1';
  const [alimentos, setAlimentos] = useState<Opcao[]>(() => ler<Opcao[]>(chave, []));
  useEffect(() => {
    if (alimentos.length) return;
    supabase.from('lar_foods').select('id, shopping_name, shop_category').not('shopping_name', 'is', null).order('id')
      .then(({ data, error }) => {
        if (error || !data) return;
        const lista = data.map((f) => ({ nome: f.shopping_name as string, category: (f.shop_category as string) ?? 'outros', food_id: f.id as number }));
        setAlimentos(lista);
        guardar(chave, lista);
      });
  }, [alimentos.length]);
  return useMemo(() => [...alimentos, ...ITENS_CASA.map((i) => ({ ...i, food_id: null }))], [alimentos]);
}
