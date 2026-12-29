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
  food_id?: number | null;     // alimento da TACO (quando escolhido da lista)
  base_qty?: number | null;    // conteúdo total comprado (g, ml ou un), vindo da nota fiscal
  base_unit?: 'g' | 'ml' | 'un' | null;
};

export const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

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

/** Opção que aparece enquanto a pessoa digita: alimento da TACO ou item de casa (limpeza, higiene...). */
export type Opcao = { nome: string; category: string; food_id: number | null };

/**
 * Busca as opções para o que foi digitado (ignora quantidade e acentos).
 * Primeiro as que começam com o texto, depois as que têm uma palavra começando com ele.
 */
export function buscarOpcoes(texto: string, opcoes: Opcao[], limite = 8): Opcao[] {
  const termo = semAcento(lerEntrada(texto).name).trim();
  if (termo.length < 2) return [];
  const comeca: Opcao[] = [], palavra: Opcao[] = [];
  const vistos = new Set<string>();
  for (const o of opcoes) {
    const n = semAcento(o.nome);
    if (vistos.has(n)) continue;
    if (n.startsWith(termo)) { comeca.push(o); vistos.add(n); }
    else if (n.split(/[\s,]+/).some((p) => p.startsWith(termo))) { palavra.push(o); vistos.add(n); }
  }
  const porTamanho = (a: Opcao, b: Opcao) => a.nome.length - b.nome.length || a.nome.localeCompare(b.nome, 'pt-BR');
  return [...comeca.sort(porTamanho), ...palavra.sort(porTamanho)].slice(0, limite);
}

/** Um preço pago no passado (para a memória de preços da casa). */
export type PrecoPago = { name: string; food_id: number | null; quantity: number; unit: string; paid_price: number; quando: string; base_qty?: number | null; base_unit?: string | null };

/**
 * Preço base (por g, ml ou unidade) da compra mais recente com o conteúdo conhecido (vindo da nota):
 * pelo alimento da TACO ou pelo nome. Ex.: cartela de 20 ovos por R$ 12,98 → R$ 0,65 por ovo.
 */
export function precoBase(historico: PrecoPago[], item: { name: string; food_id?: number | null }): { preco: number; unidade: string } | null {
  const nome = semAcento(item.name).trim();
  const h = historico
    .filter((x) => x.base_qty && x.base_qty > 0 && x.base_unit && ((item.food_id != null && x.food_id === item.food_id) || semAcento(x.name).trim() === nome))
    .sort((a, b) => b.quando.localeCompare(a.quando))[0];
  return h ? { preco: h.paid_price / h.base_qty!, unidade: h.base_unit! } : null;
}

/**
 * Memória de preços: o preço por unidade da última vez que a casa pagou este item
 * (mesmo alimento da TACO ou mesmo nome) na mesma unidade. null se nunca pagou.
 */
export function precoLembrado(historico: PrecoPago[], item: { name: string; food_id?: number | null; unit: string }): number | null {
  const nome = semAcento(item.name).trim();
  const iguais = historico
    .filter((h) => h.unit === item.unit && h.quantity > 0 && ((item.food_id != null && h.food_id === item.food_id) || semAcento(h.name).trim() === nome))
    .sort((a, b) => b.quando.localeCompare(a.quando));
  return iguais.length ? Math.round((iguais[0].paid_price / iguais[0].quantity) * 100) / 100 : null;
}

/** Soma por categoria do que ainda falta comprar (esperado). */
export function totalPorCategoria(itens: Item[]) {
  const m = new Map<string, number>();
  for (const i of itens) {
    if (i.in_cart) continue;
    const e = esperadoDoItem(i);
    if (e != null) m.set(i.category, Math.round(((m.get(i.category) ?? 0) + e) * 100) / 100);
  }
  return m;
}
