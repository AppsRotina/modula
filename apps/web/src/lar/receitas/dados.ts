/**
 * Dados das Receitas da casa ativa e dos alimentos da TACO.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useOrg } from '../../org/OrgProvider';
import type { Alimento, Ingrediente, Receita } from './regras';

const ler = <T,>(k: string, padrao: T): T => { try { const s = localStorage.getItem(k); return s ? (JSON.parse(s) as T) : padrao; } catch { return padrao; } };
const guardar = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem espaço */ } };
const num = (v: unknown) => (v == null ? null : Number(v));

/** Todos os alimentos da TACO com os nutrientes principais (guardados no aparelho). */
export function useAlimentos() {
  const chave = 'lar-taco-v1';
  const [lista, setLista] = useState<Alimento[]>(() => ler<Alimento[]>(chave, []));
  useEffect(() => {
    if (lista.length) return;
    supabase.from('lar_foods').select('id, name, shopping_name, shop_category, kcal, protein, lipids, carbohydrates, fiber, sodium').order('id')
      .then(({ data, error }) => {
        if (error || !data) return;
        const l = data.map((a) => ({
          ...(a as unknown as Alimento), kcal: num(a.kcal), protein: num(a.protein), lipids: num(a.lipids),
          carbohydrates: num(a.carbohydrates), fiber: num(a.fiber), sodium: num(a.sodium),
        }));
        setLista(l); guardar(chave, l);
      });
  }, [lista.length]);
  const mapa = useMemo(() => new Map(lista.map((a) => [a.id, a])), [lista]);
  return { lista, mapa };
}

export function useReceitas() {
  const casa = useOrg().activeOrgId;
  const chave = `lar-receitas-${casa}`;
  const [receitas, setReceitas] = useState<Receita[]>(() => ler<Receita[]>(chave, []));
  const [carregando, setCarregando] = useState(() => !ler<Receita[] | null>(chave, null));
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    if (!casa) return;
    const r = await supabase.from('recipes')
      .select('id, name, category, servings, prep_minutes, cook_minutes, difficulty, tips, tags, steps, favorite, recipe_ingredients(food_id, name, quantity, unit, grams, note, position)')
      .eq('organization_id', casa).order('name');
    if (r.error) {
      if (!/fetch|network|Load failed/i.test(r.error.message)) setErro(`Não foi possível carregar as receitas. Detalhe: ${r.error.message}`);
    } else {
      const l: Receita[] = (r.data ?? []).map((x) => {
        const { recipe_ingredients: ings, ...resto } = x as unknown as Omit<Receita, 'ingredientes'> & { recipe_ingredients: (Ingrediente & { position: number })[] };
        return {
          ...resto, tags: resto.tags ?? [], cook_minutes: resto.cook_minutes ?? null, difficulty: resto.difficulty ?? null, tips: resto.tips ?? null,
          ingredientes: [...(ings ?? [])].sort((a, b) => a.position - b.position)
            .map(({ position: _p, ...i }) => ({ ...i, quantity: Number(i.quantity), grams: num(i.grams) })),
        };
      });
      setReceitas(l); guardar(chave, l); setErro('');
    }
    setCarregando(false);
  }, [casa, chave]);

  useEffect(() => {
    setReceitas(ler(chave, []));
    carregar();
    const visivel = () => { if (document.visibilityState === 'visible') carregar(); };
    document.addEventListener('visibilitychange', visivel);
    return () => document.removeEventListener('visibilitychange', visivel);
  }, [carregar, chave]);

  const salvar = useCallback(async (r: Omit<Receita, 'id'> & { id?: string }): Promise<{ id?: string; erro?: string }> => {
    if (!casa) return { erro: 'Nenhuma casa ativa.' };
    const { ingredientes, ...rec } = r;
    const res = await supabase.rpc('lar_save_recipe', { _organization_id: casa, _recipe: rec, _ingredients: ingredientes });
    if (res.error) return { erro: `Não foi possível salvar a receita. Detalhe: ${res.error.message}` };
    await carregar();
    return { id: res.data as string };
  }, [casa, carregar]);

  const remover = useCallback(async (id: string) => {
    const res = await supabase.from('recipes').delete().eq('id', id);
    if (res.error) return `Não foi possível remover. Detalhe: ${res.error.message}`;
    setReceitas((l) => l.filter((x) => x.id !== id));
    return '';
  }, []);

  const favoritar = useCallback(async (r: Receita) => {
    setReceitas((l) => l.map((x) => (x.id === r.id ? { ...x, favorite: !x.favorite } : x)));
    await supabase.from('recipes').update({ favorite: !r.favorite }).eq('id', r.id);
  }, []);

  return { casa, receitas, carregando, erro, salvar, remover, favoritar, recarregar: carregar };
}
