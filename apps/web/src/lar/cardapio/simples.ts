/**
 * Prato simples do dia a dia: a pessoa monta o prato escolhendo por grupo.
 * Cada alimento tem a quantidade típica por pessoa (cru/como se compra),
 * usada para a lista de compras, o custo e as calorias.
 */
import type { Alimento, Ingrediente } from '../receitas/regras';
import { semAcento } from '../compras/regras';

export type Grupo = 'carboidrato' | 'leguminosa' | 'proteina' | 'legume' | 'verdura';
type Opcao = { nome: string; g: number; cat: string; un?: boolean };

export const GRUPOS: { key: Grupo; nome: string; dica: string; opcoes: Opcao[] }[] = [
  { key: 'carboidrato', nome: 'Carboidrato', dica: 'Arroz, massas, pães', opcoes: [
    { nome: 'Arroz', g: 80, cat: 'mercearia' }, { nome: 'Arroz integral', g: 80, cat: 'mercearia' },
    { nome: 'Macarrão', g: 100, cat: 'mercearia' }, { nome: 'Lasanha', g: 120, cat: 'mercearia' },
    { nome: 'Nhoque', g: 150, cat: 'mercearia' }, { nome: 'Pizza', g: 200, cat: 'padaria' },
    { nome: 'Pão', g: 50, cat: 'padaria' }, { nome: 'Cuscuz', g: 80, cat: 'mercearia' },
    { nome: 'Polenta', g: 70, cat: 'mercearia' }, { nome: 'Farofa', g: 30, cat: 'mercearia' },
    { nome: 'Mandioca', g: 150, cat: 'hortifruti' }, { nome: 'Batata-doce', g: 150, cat: 'hortifruti' },
    { nome: 'Purê de batata', g: 150, cat: 'hortifruti' },
  ] },
  { key: 'leguminosa', nome: 'Leguminosa', dica: 'Feijão, lentilha, grão-de-bico', opcoes: [
    { nome: 'Feijão carioca', g: 60, cat: 'mercearia' }, { nome: 'Feijão preto', g: 60, cat: 'mercearia' },
    { nome: 'Lentilha', g: 60, cat: 'mercearia' }, { nome: 'Grão-de-bico', g: 60, cat: 'mercearia' },
    { nome: 'Ervilha', g: 60, cat: 'mercearia' }, { nome: 'Feijão branco', g: 60, cat: 'mercearia' },
  ] },
  { key: 'proteina', nome: 'Proteína', dica: 'Carnes, frango, ovos, peixe', opcoes: [
    { nome: 'Frango', g: 150, cat: 'acougue' }, { nome: 'Peito de frango', g: 150, cat: 'acougue' },
    { nome: 'Coxa e sobrecoxa', g: 200, cat: 'acougue' }, { nome: 'Carne cozida', g: 150, cat: 'acougue' },
    { nome: 'Carne moída', g: 120, cat: 'acougue' }, { nome: 'Bife', g: 150, cat: 'acougue' },
    { nome: 'Linguiça', g: 120, cat: 'acougue' }, { nome: 'Pernil', g: 150, cat: 'acougue' },
    { nome: 'Lombo', g: 150, cat: 'acougue' }, { nome: 'Costela', g: 200, cat: 'acougue' },
    { nome: 'Peixe', g: 150, cat: 'acougue' }, { nome: 'Ovo', g: 100, cat: 'frios' },
    { nome: 'Salsicha', g: 100, cat: 'frios' },
  ] },
  { key: 'legume', nome: 'Legumes', dica: 'Batata, abóbora, cenoura', opcoes: [
    { nome: 'Batata', g: 150, cat: 'hortifruti' }, { nome: 'Abóbora', g: 120, cat: 'hortifruti' },
    { nome: 'Tomate', g: 80, cat: 'hortifruti' }, { nome: 'Cenoura', g: 80, cat: 'hortifruti' },
    { nome: 'Abobrinha', g: 100, cat: 'hortifruti' }, { nome: 'Chuchu', g: 100, cat: 'hortifruti' },
    { nome: 'Beterraba', g: 80, cat: 'hortifruti' }, { nome: 'Vagem', g: 80, cat: 'hortifruti' },
    { nome: 'Berinjela', g: 100, cat: 'hortifruti' }, { nome: 'Pepino', g: 80, cat: 'hortifruti' },
    { nome: 'Quiabo', g: 80, cat: 'hortifruti' }, { nome: 'Milho verde', g: 80, cat: 'hortifruti' },
  ] },
  { key: 'verdura', nome: 'Verduras', dica: 'Couve, alface, almeirão', opcoes: [
    { nome: 'Alface', g: 40, cat: 'hortifruti' }, { nome: 'Couve', g: 50, cat: 'hortifruti' },
    { nome: 'Almeirão', g: 40, cat: 'hortifruti' }, { nome: 'Rúcula', g: 30, cat: 'hortifruti' },
    { nome: 'Agrião', g: 30, cat: 'hortifruti' }, { nome: 'Repolho', g: 60, cat: 'hortifruti' },
    { nome: 'Brócolis', g: 80, cat: 'hortifruti' }, { nome: 'Couve-flor', g: 80, cat: 'hortifruti' },
    { nome: 'Espinafre', g: 50, cat: 'hortifruti' }, { nome: 'Acelga', g: 50, cat: 'hortifruti' },
  ] },
];

const TODAS = new Map(GRUPOS.flatMap((gr) => gr.opcoes.map((o) => [semAcento(o.nome), o] as const)));

/** Categoria do mercado de um alimento do prato simples (null se não for do catálogo). */
export const categoriaSimples = (nome: string) => TODAS.get(semAcento(nome))?.cat ?? null;

/** Texto curto do prato: "Arroz, Feijão carioca e Frango". */
export function resumoPrato(itens: string[]): string {
  if (itens.length <= 1) return itens[0] ?? '';
  return `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`;
}

/** Acha o alimento da TACO pelo nome de compra (para calorias e preço). */
function acharAlimento(nome: string, alimentos: Map<number, Alimento>): number | null {
  const t = semAcento(nome);
  for (const a of alimentos.values()) if (a.shopping_name && semAcento(a.shopping_name) === t) return a.id;
  return null;
}

/** Ingredientes do prato simples para N pessoas, na quantidade típica de cada alimento. */
export function ingredientesSimples(itens: string[], pessoas: number, alimentos: Map<number, Alimento>): Ingrediente[] {
  return itens.map((nome) => {
    const o = TODAS.get(semAcento(nome));
    return { food_id: acharAlimento(nome, alimentos), name: nome, quantity: (o?.g ?? 100) * pessoas, unit: 'g', grams: null, note: null };
  });
}
