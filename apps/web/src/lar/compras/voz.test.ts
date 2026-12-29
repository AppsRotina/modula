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
