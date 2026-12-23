/**
 * Regras do Cardápio, sem tela nem banco (testadas em regras.test.ts).
 */
import type { PrecoPago } from '../compras/regras';
import { custo, escalar, nutricao, paraLista, type Alimento, type ItemDeLista, type Receita } from '../receitas/regras';

export type Refeicao = 'cafe' | 'almoco' | 'lanche' | 'jantar' | 'ceia';
export const REFEICOES: { key: Refeicao; nome: string }[] = [
  { key: 'cafe', nome: 'Café da manhã' }, { key: 'almoco', nome: 'Almoço' }, { key: 'lanche', nome: 'Lanche' },
  { key: 'jantar', nome: 'Jantar' }, { key: 'ceia', nome: 'Ceia' },
];

export type Entrada = { id: string; day: string; meal: Refeicao; recipe_id: string | null; free_text: string | null; servings: number };

/** Os 7 dias da semana que começa em `inicio` (AAAA-MM-DD). */
export function diasDaSemana(inicio: string): string[] {
  const [a, m, d] = inicio.split('-').map(Number);
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(a, m - 1, d + i);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  });
}

/** Ingredientes da receita na quantidade planejada (porções do cardápio ÷ porções da receita). */
const ingredientesDa = (e: Entrada, r: Receita) => (e.servings === r.servings ? r.ingredientes : escalar(r.ingredientes, r.servings, e.servings));

/**
 * Lista de compras do período: soma os ingredientes de todas as receitas planejadas,
 * já ajustados pelas porções (junta repetidos e passa para g/kg, ml/L).
 */
export function listaDoPeriodo(entradas: Entrada[], receitas: Map<string, Receita>, alimentos: Map<number, Alimento>): ItemDeLista[] {
  const todos = entradas.flatMap((e) => {
    const r = e.recipe_id ? receitas.get(e.recipe_id) : undefined;
    return r ? ingredientesDa(e, r) : [];
  });
  return paraLista(todos, alimentos);
}

/** Custo do período pela memória de preços e quantas refeições ficaram sem preço completo. */
export function custoDoPeriodo(entradas: Entrada[], receitas: Map<string, Receita>, alimentos: Map<number, Alimento>, precos: PrecoPago[]) {
  let total = 0, incompletas = 0;
  for (const e of entradas) {
    const r = e.recipe_id ? receitas.get(e.recipe_id) : undefined;
    if (!r) continue;
    const c = custo(ingredientesDa(e, r), alimentos, precos, e.servings);
    total += c.total;
    if (c.semPreco) incompletas++;
  }
  return { total: Math.round(total * 100) / 100, incompletas };
}

/** Calorias de uma refeição planejada, por pessoa (uma porção). null quando não dá para calcular. */
export function kcalPorPessoa(e: Entrada, receitas: Map<string, Receita>, alimentos: Map<number, Alimento>): number | null {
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
