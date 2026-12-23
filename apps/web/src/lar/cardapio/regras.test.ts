import { describe, expect, it } from 'vitest';
import type { PrecoPago } from '../compras/regras';
import type { Alimento, Receita } from '../receitas/regras';
import { resumoPrato } from './simples';
import { copiarSemana, custoDoPeriodo, diasDaSemana, kcalPorPessoa, listaDoPeriodo, type Entrada } from './regras';

const alimentos = new Map<number, Alimento>([
  [1, { id: 1, name: 'Arroz, tipo 1, cru', shopping_name: 'Arroz', shop_category: 'mercearia', kcal: 358, protein: 7, lipids: 0.3, carbohydrates: 79, fiber: 1.6, sodium: 1 }],
  [2, { id: 2, name: 'Ovo, de galinha, inteiro, cru', shopping_name: 'Ovo', shop_category: 'frios', kcal: 143, protein: 13, lipids: 9, carbohydrates: 1.6, fiber: 0, sodium: 168 }],
]);
const rec = (p: Partial<Receita>): Receita => ({
  id: 'r1', name: 'Arroz', category: 'principal', servings: 4, prep_minutes: null, cook_minutes: null, difficulty: null, tips: null, tags: [],
  steps: null, favorite: false, ingredientes: [{ food_id: 1, name: 'Arroz', quantity: 400, unit: 'g', grams: null, note: null }], ...p,
});
const receitas = new Map<string, Receita>([
  ['r1', rec({})],
  ['r2', rec({ id: 'r2', name: 'Omelete', servings: 2, ingredientes: [{ food_id: 2, name: 'Ovo', quantity: 4, unit: 'un', grams: 200, note: null }] })],
]);
const ent = (p: Partial<Entrada>): Entrada => ({ id: Math.random().toString(36), day: '2026-12-21', meal: 'almoco', recipe_id: 'r1', free_text: null, servings: 4, ...p });

describe('semana', () => {
  it('lista os 7 dias, virando o mês e o ano', () => {
    expect(diasDaSemana('2026-12-27')).toEqual(['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
  });
  it('copia a semana para a seguinte no mesmo dia e refeição', () => {
    const c = copiarSemana([ent({ day: '2026-12-22', meal: 'jantar' }), ent({ day: '2026-12-01' })], '2026-12-20', '2026-12-27');
    expect(c).toEqual([{ day: '2026-12-29', meal: 'jantar', recipe_id: 'r1', free_text: null, servings: 4 }]);
  });
});

describe('lista do período', () => {
  it('soma as receitas ajustando as porções e ignora texto livre', () => {
    const l = listaDoPeriodo([
      ent({}),                                    // 400 g de arroz
      ent({ day: '2026-12-22', servings: 8 }),    // 800 g de arroz (dobro)
      ent({ recipe_id: 'r2', servings: 3 }),      // omelete de 2 porções para 3: 6 ovos (300 g)
      ent({ recipe_id: null, free_text: 'Pizza' }),
    ], receitas, alimentos);
    expect(l).toEqual([
      { name: 'Arroz', category: 'mercearia', food_id: 1, quantity: 1.2, unit: 'kg' },
      { name: 'Ovo', category: 'frios', food_id: 2, quantity: 300, unit: 'g' },
    ]);
  });
});

describe('custo e calorias', () => {
  const precos: PrecoPago[] = [{ name: 'Arroz', food_id: 1, quantity: 5, unit: 'kg', paid_price: 25, quando: '2026-12-20' }];
  it('custo pela memória de preços; refeição com ingrediente sem preço conta como incompleta', () => {
    expect(custoDoPeriodo([ent({}), ent({ servings: 8 }), ent({ recipe_id: 'r2', servings: 2 })], receitas, alimentos, precos))
      .toEqual({ total: 6, incompletas: 1 }); // 0,4 kg + 0,8 kg a R$ 5/kg
  });
  it('calorias por pessoa vêm da porção da receita', () => {
    expect(kcalPorPessoa(ent({}), receitas, alimentos)).toBe(358); // 400 g × 3,58 ÷ 4
    expect(kcalPorPessoa(ent({ recipe_id: null, free_text: 'Pizza' }), receitas, alimentos)).toBeNull();
  });
});

describe('prato simples', () => {
  const simples = (p: Partial<Entrada>) => ent({ recipe_id: null, free_text: 'Arroz, Ovo e Alface', items: ['Arroz', 'Ovo', 'Alface'], servings: 3, ...p });
  it('resume o prato em texto', () => {
    expect(resumoPrato(['Arroz', 'Feijão carioca', 'Frango'])).toBe('Arroz, Feijão carioca e Frango');
    expect(resumoPrato(['Arroz'])).toBe('Arroz');
  });
  it('entra na lista pela quantidade típica por pessoa e soma com receitas', () => {
    const l = listaDoPeriodo([simples({}), ent({})], receitas, alimentos);
    expect(l).toEqual([
      { name: 'Arroz', category: 'mercearia', food_id: 1, quantity: 640, unit: 'g' }, // 3 × 80 g + 400 g da receita
      { name: 'Ovo', category: 'frios', food_id: 2, quantity: 300, unit: 'g' },
      { name: 'Alface', category: 'hortifruti', food_id: null, quantity: 120, unit: 'g' }, // fora da TACO de teste: categoria do catálogo
    ]);
  });
  it('calorias por pessoa e custo do prato simples', () => {
    expect(kcalPorPessoa(simples({}), receitas, alimentos)).toBe(Math.round(80 * 3.58 + 100 * 1.43));
    const precos: PrecoPago[] = [{ name: 'Arroz', food_id: 1, quantity: 1, unit: 'kg', paid_price: 5, quando: '2026-12-20' }];
    expect(custoDoPeriodo([simples({ items: ['Arroz'] })], receitas, alimentos, precos)).toEqual({ total: 1.2, incompletas: 0 });
  });
});

describe('lanches', () => {
  it('café, lanche e ceia mostram opções leves; almoço e jantar o prato', async () => {
    const { gruposDa } = await import('./simples');
    expect(gruposDa('lanche').map((g) => g.nome)).toEqual(['Bebidas', 'Pães e salgados', 'Proteínas e recheios', 'Frutas', 'Extras']);
    expect(gruposDa('cafe')).toBe(gruposDa('ceia'));
    expect(gruposDa('almoco')[0].nome).toBe('Carboidrato');
  });
  it('itens preparados viram o que se compra (omelete → ovo, tapioca → goma, leite em ml)', () => {
    const l = listaDoPeriodo([ent({ meal: 'lanche', recipe_id: null, free_text: 'x', items: ['Omelete', 'Tapioca', 'Leite'], servings: 2 })], receitas, alimentos);
    expect(l).toEqual([
      { name: 'Ovo', category: 'frios', food_id: 2, quantity: 200, unit: 'g' },
      { name: 'Goma de tapioca', category: 'mercearia', food_id: null, quantity: 120, unit: 'g' },
      { name: 'Leite', category: 'frios', food_id: null, quantity: 400, unit: 'ml' },
    ]);
  });
});
