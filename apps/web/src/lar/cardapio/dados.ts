/**
 * Dados do Cardápio da casa ativa (sincroniza entre os membros).
 */
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useOrg } from '../../org/OrgProvider';
import { somaDias } from '../limpeza/regras';
import type { Entrada } from './regras';

export function useCardapio(inicio: string, ate?: string) {
  const casa = useOrg().activeOrgId;
  const [entradas, setEntradas] = useState<Entrada[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  // carrega a semana pedida e a anterior (para "Repetir semana passada")
  const carregar = useCallback(async () => {
    if (!casa) return;
    const r = await supabase.from('meal_plan').select('id, day, meal, recipe_id, free_text, servings, items')
      .eq('organization_id', casa).gte('day', somaDias(inicio, -7)).lte('day', ate ?? somaDias(inicio, 6)).order('created_at');
    if (r.error) {
      if (!/fetch|network|Load failed/i.test(r.error.message)) setErro(`Não foi possível carregar o cardápio. Detalhe: ${r.error.message}`);
    } else { setEntradas((r.data ?? []) as Entrada[]); setErro(''); }
    setCarregando(false);
  }, [casa, inicio, ate]);

  useEffect(() => {
    setCarregando(true);
    carregar();
    if (!casa) return;
    let canal: ReturnType<typeof supabase.channel> | null = null;
    try {
      canal = supabase.channel(`cardapio-${casa}-${Math.random().toString(36).slice(2)}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'meal_plan', filter: `organization_id=eq.${casa}` }, () => carregar())
        .subscribe();
    } catch { canal = null; }
    const visivel = () => { if (document.visibilityState === 'visible') carregar(); };
    document.addEventListener('visibilitychange', visivel);
    const intervalo = canal ? null : setInterval(carregar, 20000);
    return () => {
      document.removeEventListener('visibilitychange', visivel);
      if (intervalo) clearInterval(intervalo);
      if (canal) { try { supabase.removeChannel(canal); } catch { /* ok */ } }
    };
  }, [casa, carregar]);

  const salvar = useCallback(async (e: Omit<Entrada, 'id'> & { id?: string }) => {
    if (!casa) return 'Nenhuma casa ativa.';
    const linha = { ...e, organization_id: casa };
    const r = e.id
      ? await supabase.from('meal_plan').update(linha).eq('id', e.id)
      : await supabase.from('meal_plan').insert(linha);
    if (r.error) return `Não foi possível salvar. Detalhe: ${r.error.message}`;
    await carregar();
    return '';
  }, [casa, carregar]);

  const salvarVarias = useCallback(async (lista: Omit<Entrada, 'id'>[]) => {
    if (!casa || !lista.length) return '';
    const r = await supabase.from('meal_plan').insert(lista.map((e) => ({ ...e, organization_id: casa })));
    if (r.error) return `Não foi possível copiar. Detalhe: ${r.error.message}`;
    await carregar();
    return '';
  }, [casa, carregar]);

  const remover = useCallback(async (id: string) => {
    setEntradas((l) => l.filter((x) => x.id !== id));
    const r = await supabase.from('meal_plan').delete().eq('id', id);
    if (r.error) setErro(`Não foi possível remover. Detalhe: ${r.error.message}`);
    carregar();
  }, [carregar]);

  return { entradas, carregando, erro, salvar, salvarVarias, remover };
}
