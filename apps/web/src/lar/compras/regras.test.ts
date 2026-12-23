import { describe, expect, it } from 'vitest';
import { adivinharCategoria, buscarOpcoes, lerEntrada, lerValor, porCategoria, precoLembrado, qtd, totais, totalPorCategoria, type Item, type Opcao, type PrecoPago } from './regras';

const item = (p: Partial<Item>): Item => ({
  id: Math.random().toString(36), name: 'Arroz', category: 'mercearia', quantity: 1, unit: 'un',
  expected_price: null, paid_price: null, in_cart: false, note: null, ...p,
});

describe('categoria automática', () => {
  it('reconhece itens comuns, com e sem acento e no plural', () => {
    expect(adivinharCategoria('Bananas')).toBe('hortifruti');
    expect(adivinharCategoria('feijao carioca')).toBe('mercearia');
    expect(adivinharCategoria('Papel higiênico 12 rolos')).toBe('higiene');
    expect(adivinharCategoria('Peito de frango')).toBe('acougue');
    expect(adivinharCategoria('Agua sanitaria')).toBe('limpeza');
  });
  it('a palavra mais específica vence ("leite condensado" e "pão de queijo")', () => {
    expect(adivinharCategoria('Leite condensado')).toBe('frios');
    expect(adivinharCategoria('Pão de queijo')).toBe('congelados');
  });
  it('não acha parte de outra palavra ("sal" não casa com "salsicha" errado)', () => {
    expect(adivinharCategoria('Salsicha')).toBe('acougue');
    expect(adivinharCategoria('Coisa qualquer')).toBe('outros');
  });
});

describe('leitura do que foi digitado', () => {
  it('quantidade e unidade no começo ou no fim', () => {
    expect(lerEntrada('2 kg arroz')).toEqual({ name: 'Arroz', quantity: 2, unit: 'kg' });
    expect(lerEntrada('arroz 5kg')).toEqual({ name: 'Arroz', quantity: 5, unit: 'kg' });
    expect(lerEntrada('3 leite')).toEqual({ name: 'Leite', quantity: 3, unit: 'un' });
    expect(lerEntrada('1,5 kg de carne moída')).toEqual({ name: 'Carne moída', quantity: 1.5, unit: 'kg' });
    expect(lerEntrada('  detergente ')).toEqual({ name: 'Detergente', quantity: 1, unit: 'un' });
  });
  it('mostra a quantidade sem "un"', () => {
    expect(qtd({ quantity: 3, unit: 'un' })).toBe('3');
    expect(qtd({ quantity: 1.5, unit: 'kg' })).toBe('1,5 kg');
  });
});

describe('valores', () => {
  it('lê reais com vírgula, ponto de milhar e R$', () => {
    expect(lerValor('12,50')).toBe(12.5);
    expect(lerValor('R$ 1.234,56')).toBe(1234.56);
    expect(lerValor('7.9')).toBe(7.9);
    expect(lerValor('')).toBeNull();
    expect(lerValor('abc')).toBeUndefined();
    expect(lerValor('-3')).toBeUndefined();
  });
});

describe('esperado x pago', () => {
  it('soma o esperado da lista, o da cesta e o pago, com a diferença', () => {
    const t = totais([
      item({ quantity: 2, expected_price: 5, in_cart: true, paid_price: 12 }), // esperado 10, pago 12
      item({ quantity: 1, expected_price: 8, in_cart: true }),                 // sem pago: conta o esperado
      item({ quantity: 3, expected_price: 2 }),                                // falta comprar
      item({}),                                                                // sem preço
    ]);
    expect(t).toEqual({ esperadoLista: 24, esperadoCesta: 18, pagoCesta: 20, diferenca: 2, semPreco: 1, naCesta: 2, faltam: 2 });
  });
  it('agrupa o que falta por categoria na ordem certa e em ordem alfabética', () => {
    const g = porCategoria([
      item({ name: 'Sabão', category: 'limpeza' }), item({ name: 'Tomate', category: 'hortifruti' }),
      item({ name: 'Banana', category: 'hortifruti' }), item({ name: 'Arroz', in_cart: true }),
    ]);
    expect(g.map((x) => x.key)).toEqual(['hortifruti', 'limpeza']);
    expect(g[0].itens.map((i) => i.name)).toEqual(['Banana', 'Tomate']);
  });
});

describe('busca de alimentos', () => {
  const opcoes: Opcao[] = [
    { nome: 'Arroz integral', category: 'mercearia', food_id: 1 },
    { nome: 'Arroz tipo 1', category: 'mercearia', food_id: 3 },
    { nome: 'Arroz', category: 'mercearia', food_id: 5 },
    { nome: 'Feijão carioca', category: 'mercearia', food_id: 9 },
    { nome: 'Farinha de arroz', category: 'mercearia', food_id: 7 },
    { nome: 'Feijao carioca', category: 'mercearia', food_id: 10 },
    { nome: 'Detergente', category: 'limpeza', food_id: null },
  ];
  it('mostra primeiro o que começa com o texto, o mais curto antes', () => {
    expect(buscarOpcoes('arr', opcoes).map((o) => o.nome)).toEqual(['Arroz', 'Arroz tipo 1', 'Arroz integral', 'Farinha de arroz']);
  });
  it('ignora acento, quantidade e nomes repetidos', () => {
    expect(buscarOpcoes('2 kg feija', opcoes).map((o) => o.nome)).toEqual(['Feijão carioca']);
    expect(buscarOpcoes('deter', opcoes)[0]).toEqual({ nome: 'Detergente', category: 'limpeza', food_id: null });
  });
  it('não sugere nada com menos de 2 letras', () => {
    expect(buscarOpcoes('a', opcoes)).toEqual([]);
  });
});

describe('memória de preços', () => {
  const h: PrecoPago[] = [
    { name: 'Arroz', food_id: 5, quantity: 5, unit: 'kg', paid_price: 25, quando: '2026-12-01' },
    { name: 'Arroz', food_id: 5, quantity: 5, unit: 'kg', paid_price: 30, quando: '2026-12-15' },
    { name: 'Arroz', food_id: 5, quantity: 2, unit: 'un', paid_price: 14, quando: '2026-12-20' },
    { name: 'Detergente', food_id: null, quantity: 3, unit: 'un', paid_price: 7.5, quando: '2026-12-10' },
  ];
  it('usa o último preço pago, por unidade, na mesma unidade', () => {
    expect(precoLembrado(h, { name: 'Arroz', food_id: 5, unit: 'kg' })).toBe(6);
    expect(precoLembrado(h, { name: 'Arroz', food_id: 5, unit: 'un' })).toBe(7);
  });
  it('acha pelo nome quando não tem alimento da TACO', () => {
    expect(precoLembrado(h, { name: 'detergente', unit: 'un' })).toBe(2.5);
  });
  it('sem histórico, não inventa preço', () => {
    expect(precoLembrado(h, { name: 'Feijão', food_id: 9, unit: 'kg' })).toBeNull();
  });
});

describe('total por categoria', () => {
  it('soma o esperado do que falta, por categoria', () => {
    const m = totalPorCategoria([
      item({ category: 'mercearia', quantity: 2, expected_price: 5 }),
      item({ category: 'mercearia', quantity: 1, expected_price: 3.5 }),
      item({ category: 'limpeza', expected_price: 4, in_cart: true }),
      item({ category: 'limpeza' }),
    ]);
    expect(Object.fromEntries(m)).toEqual({ mercearia: 13.5 });
  });
});
