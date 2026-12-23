/**
 * Regras da Lista de compras, sem tela nem banco (testadas em regras.test.ts).
 */
import { CATEGORIAS, UNIDADES } from './catalogo';

export type Item = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  expected_price: number | null; // preço por unidade esperado
  paid_price: number | null;     // total pago pelo item
  in_cart: boolean;
  note: string | null;
};

const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Adivinha a categoria pelo nome: procura a palavra mais longa que aparece no nome. */
export function adivinharCategoria(nome: string): string {
  const n = ` ${semAcento(nome)} `;
  let melhor = { key: 'outros', tam: 0 };
  for (const c of CATEGORIAS) {
    for (const p of c.palavras) {
      const q = semAcento(p);
      // palavra inteira (ou começo de palavra, para plurais: "bananas")
      const achou = new RegExp(`(^|[^a-z])${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(n);
      if (achou && q.length > melhor.tam) melhor = { key: c.key, tam: q.length };
    }
  }
  return melhor.key;
}

/**
 * Lê o que a pessoa digitou: "2 kg arroz", "arroz 2kg", "3 leite", "leite".
 * Devolve nome, quantidade e unidade.
 */
export function lerEntrada(texto: string): { name: string; quantity: number; unit: string } {
  const t = texto.trim().replace(/\s+/g, ' ');
  const un = UNIDADES.map((u) => u.toLowerCase()).join('|');
  const num = '(\\d+(?:[.,]\\d+)?)';
  const inicio = new RegExp(`^${num}\\s*(${un})?\\b\\s*(?:de\\s+)?(.+)$`, 'i');
  const fim = new RegExp(`^(.+?)\\s+${num}\\s*(${un})?$`, 'i');
  const unidade = (u?: string) => (u ? UNIDADES.find((x) => x.toLowerCase() === u.toLowerCase())! : 'un');
  let m = t.match(inicio);
  if (m) return { name: maiuscula(m[3]), quantity: Number(m[1].replace(',', '.')), unit: unidade(m[2]) };
  m = t.match(fim);
  if (m) return { name: maiuscula(m[1]), quantity: Number(m[2].replace(',', '.')), unit: unidade(m[3]) };
  return { name: maiuscula(t), quantity: 1, unit: 'un' };
}

const maiuscula = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** Total esperado de um item (quantidade × preço esperado), ou null se não tem preço. */
export const esperadoDoItem = (i: Item) => (i.expected_price == null ? null : arred(i.quantity * i.expected_price));

const arred = (n: number) => Math.round(n * 100) / 100;

/** Totais da lista: esperado de tudo, esperado e pago do que está na cesta, e a diferença. */
export function totais(itens: Item[]) {
  let esperadoLista = 0, esperadoCesta = 0, pagoCesta = 0, semPreco = 0;
  for (const i of itens) {
    const e = esperadoDoItem(i);
    if (e == null) semPreco++;
    else esperadoLista += e;
    if (i.in_cart) {
      if (e != null) esperadoCesta += e;
      pagoCesta += i.paid_price ?? e ?? 0;
    }
  }
  return {
    esperadoLista: arred(esperadoLista),
    esperadoCesta: arred(esperadoCesta),
    pagoCesta: arred(pagoCesta),
    diferenca: arred(pagoCesta - esperadoCesta), // positivo = gastou mais que o esperado
    semPreco,
    naCesta: itens.filter((i) => i.in_cart).length,
    faltam: itens.filter((i) => !i.in_cart).length,
  };
}

/** Agrupa os itens que ainda faltam por categoria, na ordem das categorias. */
export function porCategoria(itens: Item[]) {
  const grupos = new Map<string, Item[]>();
  for (const i of itens.filter((x) => !x.in_cart)) grupos.set(i.category, [...(grupos.get(i.category) ?? []), i]);
  const ordem = CATEGORIAS.map((c) => c.key);
  return [...grupos].sort((a, b) => idx(ordem, a[0]) - idx(ordem, b[0]))
    .map(([key, lista]) => ({ key, itens: lista.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')) }));
}
const idx = (ordem: string[], k: string) => { const i = ordem.indexOf(k); return i < 0 ? ordem.length : i; };

/** "12,5" → 12.5; "" → null; texto inválido → undefined. */
export function lerValor(s: string): number | null | undefined {
  const t = s.trim().replace(/\s/g, '').replace(/^R\$/i, '');
  if (!t) return null;
  const n = Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t);
  return Number.isFinite(n) && n >= 0 ? arred(n) : undefined;
}

export const reais = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/** 1 → "1"; 1.5 → "1,5"; com a unidade: "2 kg", "3 un" vira "3". */
export function qtd(i: Pick<Item, 'quantity' | 'unit'>) {
  const n = i.quantity.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
  return i.unit === 'un' ? n : `${n} ${i.unit}`;
}
