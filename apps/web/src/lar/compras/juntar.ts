/**
 * Põe itens (de receitas ou do cardápio) na lista de compras:
 * soma quando o item já está lá na mesma unidade e já preenche o preço lembrado.
 */
import type { ItemDeLista } from '../receitas/regras';
import { novoId, type useCompras } from './dados';
import { precoLembrado, semAcento } from './regras';

export function juntarNaLista(c: ReturnType<typeof useCompras>, itens: ItemDeLista[]) {
  let novos = 0, somados = 0;
  for (const it of itens) {
    const igual = c.itens.find((i) => !i.in_cart && semAcento(i.name) === semAcento(it.name));
    if (igual && igual.unit === it.unit) {
      c.salvar({ ...igual, quantity: Math.round((igual.quantity + it.quantity) * 1000) / 1000 });
      somados++;
    } else if (igual) {
      somados++; // unidade diferente: mantém o que já estava (a pessoa ajusta)
    } else {
      c.salvar({
        id: novoId(), name: it.name, category: it.category, food_id: it.food_id, quantity: it.quantity, unit: it.unit,
        expected_price: precoLembrado(c.precos, it), paid_price: null, in_cart: false, note: null,
      });
      novos++;
    }
  }
  return { novos, somados };
}

/** Texto do aviso depois de mandar para a lista. */
export const avisoDaLista = (r: { novos: number; somados: number }) =>
  `${r.novos} item(ns) novo(s) na lista${r.somados ? `, ${r.somados} já estava(m) e foi(ram) somado(s)` : ''}.`;
