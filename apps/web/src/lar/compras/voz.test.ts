import { describe, expect, it } from 'vitest';
import { itensDaFala } from './voz';

describe('lista falada', () => {
  it('separa itens com quantidade e unidade', () => {
    expect(itensDaFala('dois quilos de arroz, um leite e meia dúzia de ovos')).toEqual([
      { name: 'Arroz', quantity: 2, unit: 'kg' },
      { name: 'Leite', quantity: 1, unit: 'un' },
      { name: 'Ovos', quantity: 0.5, unit: 'dz' },
    ]);
  });
  it('entende "mais", "e meio" e números ditados', () => {
    expect(itensDaFala('um quilo e meio de carne moída mais 3 pacotes de macarrão')).toEqual([
      { name: 'Carne moída', quantity: 1.5, unit: 'kg' },
      { name: 'Macarrão', quantity: 3, unit: 'pct' },
    ]);
  });
  it('item sem quantidade e frase de comando', () => {
    expect(itensDaFala('Adicionar café, açúcar e papel higiênico')).toEqual([
      { name: 'Café', quantity: 1, unit: 'un' },
      { name: 'Açúcar', quantity: 1, unit: 'un' },
      { name: 'Papel higiênico', quantity: 1, unit: 'un' },
    ]);
  });
});

import { compradosDaFala } from './voz';
describe('o que comprei, falado', () => {
  it('nome, quantidade e valor total em vários jeitos de falar', () => {
    expect(compradosDaFala('acém 574 gramas 28 e 64, costelinha suína 1 quilo e 126 24,66')).toEqual([
      { name: 'Acém', quantity: 574, unit: 'g', total: 28.64 },
      { name: 'Costelinha suína', quantity: 1.126, unit: 'kg', total: 24.66 },
    ]);
  });
  it('sem quantidade, com "reais" e unidades', () => {
    expect(compradosDaFala('pão 8,50 e leite 2 unidades 10 reais e 50 centavos, três pacotes de macarrão 12 e 9')).toEqual([
      { name: 'Pão', quantity: 1, unit: 'un', total: 8.5 },
      { name: 'Leite', quantity: 2, unit: 'un', total: 10.5 },
      { name: 'Macarrão', quantity: 3, unit: 'pct', total: 12.09 },
    ]);
  });
});

import { corrigirNome } from './voz';
describe('correção do que o celular ouviu errado', () => {
  it('a sem bovino / sem bovino → acém bovino; 28 i 64 → 28,64', () => {
    const conhecidos = ['Acém bovino', 'Costelinha suína', 'Arroz'];
    expect(corrigirNome('A sem bovino', conhecidos)).toBe('Acém bovino');
    expect(corrigirNome('Sem bovino', conhecidos)).toBe('Acém bovino');
    expect(corrigirNome('Feijão', conhecidos)).toBe('Feijão');
    expect(compradosDaFala('acém 574 gramas 28 i 64, pão 8 vírgula 50')).toEqual([
      { name: 'Acém', quantity: 574, unit: 'g', total: 28.64 },
      { name: 'Pão', quantity: 1, unit: 'un', total: 8.5 },
    ]);
  });
});
