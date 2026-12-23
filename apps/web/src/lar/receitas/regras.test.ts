import { describe, expect, it } from 'vitest';
import type { PrecoPago } from '../compras/regras';
import { custo, custoIngrediente, divisaoCalorias, escalar, gramasDe, lerQuantidade, minutos, mostrarQuantidade, nutricao, paraLista, passos, porcentagemVD, tempoTotal, type Alimento, type Ingrediente } from './regras';

const ali = (p: Partial<Alimento>): Alimento => ({
  id: 1, name: 'Arroz, tipo 1, cru', shopping_name: 'Arroz', shop_category: 'mercearia',
  kcal: 358, protein: 7.2, lipids: 0.3, carbohydrates: 78.8, fiber: 1.6, sodium: 1, ...p,
});
const ing = (p: Partial<Ingrediente>): Ingrediente => ({ food_id: 1, name: 'Arroz', quantity: 1, unit: 'xicara', grams: null, note: null, ...p });
const alimentos = new Map<number, Alimento>([
  [1, ali({})],
  [2, ali({ id: 2, name: 'Ovo, de galinha, inteiro, cru', shopping_name: 'Ovo', shop_category: 'frios', kcal: 143, protein: 13, lipids: 8.9, carbohydrates: 1.6, fiber: 0, sodium: 168 })],
  [3, ali({ id: 3, name: 'Arroz, tipo 1, cozido', shopping_name: 'Arroz', kcal: 128 })],
  [4, ali({ id: 4, name: 'Leite, de vaca, integral', shopping_name: 'Leite', shop_category: 'frios', kcal: 61 })],
]);

describe('medidas', () => {
  it('converte medidas caseiras em gramas e respeita o peso informado', () => {
    expect(gramasDe({ quantity: 2, unit: 'xicara', grams: null })).toBe(320);
    expect(gramasDe({ quantity: 3, unit: 'colher_sopa', grams: null })).toBe(45);
    expect(gramasDe({ quantity: 2, unit: 'un', grams: null })).toBeNull();
    expect(gramasDe({ quantity: 2, unit: 'un', grams: 100 })).toBe(100);
  });
  it('lê e mostra frações', () => {
    expect(lerQuantidade('1/2')).toBe(0.5);
    expect(lerQuantidade('1 1/2')).toBe(1.5);
    expect(lerQuantidade('2,5')).toBe(2.5);
    expect(lerQuantidade('0')).toBeNull();
    expect(mostrarQuantidade(0.5)).toBe('1/2');
    expect(mostrarQuantidade(1.5)).toBe('1 1/2');
    expect(mostrarQuantidade(2)).toBe('2');
  });
});

describe('nutrientes', () => {
  it('soma pela TACO e divide por porção; o que não tem peso fica de fora', () => {
    const n = nutricao([
      ing({ quantity: 1, unit: 'xicara' }),          // 160 g de arroz cru = 572,8 kcal
      ing({ food_id: 2, name: 'Ovo', quantity: 2, unit: 'un', grams: 100 }), // 143 kcal
      ing({ food_id: null, name: 'Tempero', unit: 'colher_cha' }),       // sem TACO
      ing({ food_id: 1, unit: 'gosto' }),                               // a gosto: ignora
    ], alimentos, 4);
    expect(n.total.kcal).toBe(715.8);
    expect(n.porPorcao.kcal).toBe(179);
    expect(n.faltando).toBe(1);
  });
});

describe('custo pela memória de preços', () => {
  const precos: PrecoPago[] = [
    { name: 'Arroz', food_id: 99, quantity: 5, unit: 'kg', paid_price: 25, quando: '2026-12-20' },  // R$ 5/kg
    { name: 'Ovo', food_id: null, quantity: 12, unit: 'un', paid_price: 18, quando: '2026-12-20' }, // R$ 1,50/un
  ];
  it('usa o nome de compra (cru e cozido são o mesmo "Arroz") e converte kg para g', () => {
    expect(custoIngrediente(ing({ food_id: 3, quantity: 500, unit: 'g' }), alimentos, precos)).toBe(2.5);
  });
  it('ovo por unidade; o que nunca foi comprado fica sem preço', () => {
    const c = custo([
      ing({ quantity: 1, unit: 'kg' }),                                  // R$ 5
      ing({ food_id: 2, name: 'Ovo', quantity: 3, unit: 'un' }),         // R$ 4,50
      ing({ food_id: 4, name: 'Leite', quantity: 1, unit: 'copo' }),      // sem preço
      ing({ food_id: 1, unit: 'gosto' }),                                // a gosto: R$ 0
    ], alimentos, precos, 2);
    expect(c).toEqual({ total: 9.5, porPorcao: 4.75, semPreco: 1 });
  });
});

describe('para a lista de compras', () => {
  it('junta repetidos, passa para g/kg ou ml/L e ignora "a gosto"', () => {
    const l = paraLista([
      ing({ food_id: 1, quantity: 2, unit: 'xicara' }),             // 320 g
      ing({ food_id: 3, quantity: 800, unit: 'g' }),                // + 800 g = 1,12 kg de Arroz
      ing({ food_id: 2, name: 'Ovo', quantity: 3, unit: 'un' }),
      ing({ food_id: 4, name: 'Leite', quantity: 2, unit: 'copo' }), // 400 ml
      ing({ food_id: null, name: 'Sal', unit: 'gosto' }),
    ], alimentos);
    expect(l).toEqual([
      { name: 'Arroz', category: 'mercearia', food_id: 3, quantity: 1.12, unit: 'kg' },
      { name: 'Ovo', category: 'frios', food_id: 2, quantity: 3, unit: 'un' },
      { name: 'Leite', category: 'frios', food_id: 4, quantity: 400, unit: 'ml' },
    ]);
  });
  it('multiplica quando a receita é feita mais vezes', () => {
    expect(paraLista([ing({ food_id: 2, name: 'Ovo', quantity: 3, unit: 'un' })], alimentos, 2)[0].quantity).toBe(6);
  });
});

describe('detalhes da receita', () => {
  it('soma preparo e cozimento e escreve o tempo', () => {
    expect(tempoTotal({ prep_minutes: 15, cook_minutes: 30 })).toBe(45);
    expect(tempoTotal({ prep_minutes: null, cook_minutes: null })).toBeNull();
    expect(minutos(45)).toBe('45 min');
    expect(minutos(90)).toBe('1 h 30 min');
    expect(minutos(120)).toBe('2 h');
  });
  it('separa os passos e tira a numeração digitada', () => {
    expect(passos('1. Lave o arroz\n\n2) Refogue o alho\nCozinhe')).toEqual(['Lave o arroz', 'Refogue o alho', 'Cozinhe']);
  });
  it('ajusta as quantidades para outro número de porções', () => {
    const e = escalar([ing({ quantity: 2, unit: 'xicara' }), ing({ quantity: 3, unit: 'un', grams: 150 })], 4, 6);
    expect(e.map((i) => [i.quantity, i.grams])).toEqual([[3, null], [4.5, 225]]);
  });
  it('% do valor diário e de onde vêm as calorias', () => {
    const n = { kcal: 500, carbohydrates: 60, protein: 25, lipids: 18, fiber: 5, sodium: 600 };
    expect(porcentagemVD(n)).toEqual({ kcal: 25, carbohydrates: 20, protein: 50, lipids: 28, fiber: 20, sodium: 30 });
    expect(divisaoCalorias(n)).toEqual({ carbohydrates: 48, protein: 20, lipids: 32 }); // 240 + 100 + 162 kcal
  });
});

describe('pacote de receitas saudáveis', () => {
  it('separa as dicas de como guardar das outras dicas', async () => {
    const { separarDicas } = await import('./pacote');
    expect(separarDicas('Use banana madura.\nComo guardar: 3 dias.\nCongelar: até 3 meses.')).toEqual({
      dicas: ['Use banana madura.'], guardar: ['Como guardar: 3 dias.', 'Congelar: até 3 meses.'],
    });
    expect(separarDicas(null)).toEqual({ dicas: [], guardar: [] });
  });
});
