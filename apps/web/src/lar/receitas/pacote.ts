/**
 * Pacote "Receitas Saudáveis": vitrine (todos veem), conteúdo (só a casa que comprou)
 * e compra única pelo Mercado Pago (Edge Function buy-pack).
 */
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useOrg } from '../../org/OrgProvider';
import type { Ingrediente } from './regras';

export const PACOTE = 'receitas_saudaveis';

export type ReceitaPacote = {
  id: string; name: string; category: string; servings: number; prep_minutes: number | null; cook_minutes: number | null;
  difficulty: string | null; tags: string[]; summary: string | null; kcal_portion: number | null;
};
export type ConteudoPacote = { recipe_id: string; steps: string; tips: string | null; ingredients: Ingrediente[] };

/** Separa as dicas de armazenamento (Como guardar / Congelar) das outras dicas. */
export function separarDicas(tips: string | null) {
  const linhas = (tips ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
  const guardar = linhas.filter((l) => /^(como guardar|congelar)/i.test(l));
  return { dicas: linhas.filter((l) => !guardar.includes(l)), guardar };
}

export function usePacote() {
  const casa = useOrg().activeOrgId;
  const [preco, setPreco] = useState<number | null>(null);
  const [vitrine, setVitrine] = useState<ReceitaPacote[]>([]);
  const [conteudo, setConteudo] = useState<Map<string, ConteudoPacote>>(new Map());
  const [tem, setTem] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    if (!casa) return;
    const [v, p, o] = await Promise.all([
      supabase.from('lar_pack_recipes').select('id, name, category, servings, prep_minutes, cook_minutes, difficulty, tags, summary, kcal_portion')
        .eq('product', PACOTE).order('position'),
      supabase.from('lar_products').select('price').eq('key', PACOTE).maybeSingle(),
      supabase.rpc('lar_owns', { _organization_id: casa, _product: PACOTE }),
    ]);
    if (v.error) setErro(`Não foi possível carregar as receitas saudáveis. Detalhe: ${v.error.message}`);
    setVitrine((v.data ?? []) as ReceitaPacote[]);
    setPreco(p.data ? Number(p.data.price) : null);
    const comprou = o.data === true;
    setTem(comprou);
    if (comprou) {
      const c = await supabase.from('lar_pack_recipe_content').select('recipe_id, steps, tips, ingredients');
      if (!c.error) setConteudo(new Map((c.data as ConteudoPacote[]).map((x) => [x.recipe_id, x])));
    }
    setCarregando(false);
  }, [casa]);

  useEffect(() => { carregar(); }, [carregar]);

  /** Abre o pagamento do Mercado Pago (sai do app e volta em /receitas/saudaveis). */
  const comprar = useCallback(async () => {
    if (!casa) return 'Nenhuma casa ativa.';
    const r = await supabase.functions.invoke('buy-pack', { body: { organizationId: casa, product: PACOTE, action: 'create' } });
    const url = (r.data as { init_point?: string } | null)?.init_point;
    if (url) { window.location.href = url; return ''; }
    const msg = (r.data as { error?: string } | null)?.error;
    return msg || 'Não foi possível abrir o pagamento agora. Tente de novo em instantes.';
  }, [casa]);

  /** Confere no Mercado Pago se o pagamento já foi aprovado (ao voltar do pagamento). */
  const conferir = useCallback(async () => {
    if (!casa) return null;
    const r = await supabase.functions.invoke('buy-pack', { body: { organizationId: casa, product: PACOTE, action: 'check' } });
    await carregar();
    return (r.data as { status?: string | null } | null)?.status ?? null;
  }, [casa, carregar]);

  return { preco, vitrine, conteudo, tem, carregando, erro, comprar, conferir };
}
