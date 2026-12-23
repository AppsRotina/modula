/**
 * Regras do Cardápio, sem tela nem banco (testadas em regras.test.ts).
 */
import type { PrecoPago } from '../compras/regras';
import { custo, escalar, nutricao, paraLista, type Alimento, type Ingrediente, type ItemDeLista, type Receita } from '../receitas/regras';
import { categoriaSimples, ingredientesSimples } from './simples';

export type Refeicao = 'cafe' | 'almoco' | 'lanche' | 'jantar' | 'ceia';
export const REFEICOES: { key: Refeicao; nome: string }[] = [
  { key: 'cafe', nome: 'Café da manhã' }, { key: 'almoco', nome: 'Almoço' }, { key: 'lanche', nome: 'Lanche' },
  { key: 'jantar', nome: 'Jantar' }, { key: 'ceia', nome: 'Ceia' },
];


/** Os 7 dias da semana que começa em `inicio` (AAAA-MM-DD). */
export function diasDaSemana(inicio: string): string[] {
  const [a, m, d] = inicio.split('-').map(Number);
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(a, m - 1, d + i);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  });
}

export type Entrada = { id: string; day: string; meal: Refeicao; recipe_id: string | null; free_text: string | null; servings: number; items?: string[] | null };

/** É um prato simples (montado por grupos)? */
export const ehSimples = (e: Pick<Entrada, 'recipe_id' | 'items'>) => !e.recipe_id && !!e.items?.length;

/** Ingredientes da refeição na quantidade planejada (receita ajustada às porções ou prato simples por pessoa). */
function ingredientesDe(e: Entrada, receitas: Map<string, Receita>, alimentos: Map<number, Alimento>): Ingrediente[] | null {
  if (ehSimples(e)) return ingredientesSimples(e.items!, e.servings, alimentos);
  const r = e.recipe_id ? receitas.get(e.recipe_id) : undefined;
  if (!r) return null;
  return e.servings === r.servings ? r.ingredientes : escalar(r.ingredientes, r.servings, e.servings);
}

/**
 * Lista de compras do período: soma os ingredientes de todas as receitas planejadas,
 * já ajustados pelas porções (junta repetidos e passa para g/kg, ml/L).
 */
export function listaDoPeriodo(entradas: Entrada[], receitas: Map<string, Receita>, alimentos: Map<number, Alimento>): ItemDeLista[] {
  const todos = entradas.flatMap((e) => ingredientesDe(e, receitas, alimentos) ?? []);
  return paraLista(todos, alimentos).map((i) => (i.category === 'outros' ? { ...i, category: categoriaSimples(i.name) ?? 'outros' } : i));
}

/** Custo do período pela memória de preços e quantas refeições ficaram sem preço completo. */
export function custoDoPeriodo(entradas: Entrada[], receitas: Map<string, Receita>, alimentos: Map<number, Alimento>, precos: PrecoPago[]) {
  let total = 0, incompletas = 0;
  for (const e of entradas) {
    const ing = ingredientesDe(e, receitas, alimentos);
    if (!ing) continue;
    const c = custo(ing, alimentos, precos, e.servings);
    total += c.total;
    if (c.semPreco) incompletas++;
  }
  return { total: Math.round(total * 100) / 100, incompletas };
}

/** Calorias de uma refeição planejada, por pessoa (uma porção). null quando não dá para calcular. */
export function kcalPorPessoa(e: Entrada, receitas: Map<string, Receita>, alimentos: Map<number, Alimento>): number | null {
  if (ehSimples(e)) {
    const k = nutricao(ingredientesSimples(e.items!, 1, alimentos), alimentos, 1).porPorcao.kcal;
    return k ? Math.round(k) : null;
  }
  const r = e.recipe_id ? receitas.get(e.recipe_id) : undefined;
  if (!r) return null;
  const k = nutricao(r.ingredientes, alimentos, r.servings).porPorcao.kcal;
  return k ? Math.round(k) : null;
}

/** Copia as refeições de uma semana para outra (mesmo dia da semana, mesma refeição). */
export function copiarSemana(entradas: Entrada[], deInicio: string, paraInicio: string): Omit<Entrada, 'id'>[] {
  const de = diasDaSemana(deInicio), para = diasDaSemana(paraInicio);
  return entradas.filter((e) => de.includes(e.day))
    .map(({ id: _id, ...e }) => ({ ...e, day: para[de.indexOf(e.day)] }));
}
