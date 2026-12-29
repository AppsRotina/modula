import { describe, expect, it } from 'vitest';
import { casarNota, itemImportado, lerNota } from './nota';
import type { Item } from './regras';

const TEXTO = `ACEM BOVINO PECA (Código: 49733)	Qtde total de ítens: 0.574	UN: KG	Valor total R$: R$ 28,64
COSTELINHA SUINA (Código: 109505)	Qtde total de ítens: 1.126	UN: KG	Valor total R$: R$ 24,66
OVOS BRANCOS SABOROVO CARTELA C 20 (Código: 18191)	Qtde total de ítens: 3.000	UN: UN	Valor total R$: R$ 38,94
REFRIG ANTARCTICA GUARANA 1L (Código: 39567)	Qtde total de ítens: 1.000	UN: UN	Valor total R$: R$ 1.003,99
PAPEL ALUMINIO GLOBOPACK 30CMX4M (Código: 771337)	Qtde total de ítens: 1.000	UN: UN	Valo`;

const item = (id: string, name: string, unit = 'un', in_cart = false): Item =>
  ({ id, name, category: 'outros', quantity: 1, unit, expected_price: null, paid_price: null, in_cart, note: null });

describe('importar nota fiscal', () => {
  it('lê nome, quantidade, unidade e total; ignora a linha cortada', () => {
    const n = lerNota(TEXTO);
    expect(n).toHaveLength(4);
    expect(n[0]).toEqual({ nome: 'ACEM BOVINO PECA', codigo: '49733', quantidade: 0.574, unidade: 'KG', total: 28.64 });
    expect(n[2].quantidade).toBe(3);
    expect(n[3].total).toBe(1003.99);
  });

  it('liga aos itens da lista e cria os que não estavam', () => {
    const lista = [item('a', 'Ovos'), item('b', 'Costelinha suína', 'kg'), item('c', 'Leite')];
    const imp = casarNota(lerNota(TEXTO), lista);
    expect(imp[2].item?.id).toBe('a');
    expect(imp[1].item?.id).toBe('b');
    expect(imp[0].item).toBeNull();
    const novo = itemImportado(imp[0], () => 'x');
    expect(novo).toMatchObject({ id: 'x', name: 'Acem bovino peca', unit: 'kg', quantity: 0.574, paid_price: 28.64, in_cart: true });
    const ovos = itemImportado(imp[2], () => 'y');
    expect(ovos).toMatchObject({ id: 'a', in_cart: true, paid_price: 38.94, quantity: 3 });
  });

  it('não liga a item que já está na cesta', () => {
    const imp = casarNota(lerNota(TEXTO), [item('a', 'Ovos', 'un', true)]);
    expect(imp[2].item).toBeNull();
  });
});

describe('nota colada numa linha só', () => {
  it('separa os itens mesmo sem quebra de linha', () => {
    const n = lerNota(TEXTO.replace(/[\t\n]/g, ' '));
    expect(n.map((x) => x.nome)).toEqual(['ACEM BOVINO PECA', 'COSTELINHA SUINA', 'OVOS BRANCOS SABOROVO CARTELA C 20', 'REFRIG ANTARCTICA GUARANA 1L']);
  });
});
