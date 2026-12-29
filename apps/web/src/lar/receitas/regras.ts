/**
 * Regras das Receitas, sem tela nem banco (testadas em regras.test.ts):
 * medidas caseiras em gramas, nutrientes (TACO, por 100 g), custo pela memória
 * de preços da casa e conversão dos ingredientes em itens da lista de compras.
 */
import { precoBase, precoLembrado, semAcento, type PrecoPago } from '../compras/regras';

/** Alimento da TACO (valores por 100 g). */
export type Alimento = {
  id: number; name: string; shopping_name: string | null; shop_category: string | null;
  kcal: number | null; protein: number | null; lipids: number | null; carbohydrates: number | null; fiber: number | null; sodium: number | null;
};

export type Ingrediente = {
  food_id: number | null;
  name: string;
  quantity: number;
  unit: string;
  grams: number | null; // peso total informado pela pessoa (sobrepõe a medida caseira)
  note: string | null;
};

export type Receita = {
  id: string; name: string; category: string; servings: number; prep_minutes: number | null;
  cook_minutes: number | null; difficulty: 'facil' | 'media' | 'dificil' | null; tips: string | null; tags: string[];
  steps: string | null; favorite: boolean; ingredientes: Ingrediente[];
};

/** Medidas: quantos gramas (ou ml) vale 1. null = depende do alimento (a pessoa informa o peso). */
export const MEDIDAS: { key: string; nome: string; gramas: number | null }[] = [
  { key: 'g', nome: 'g', gramas: 1 },
  { key: 'kg', nome: 'kg', gramas: 1000 },
  { key: 'ml', nome: 'ml', gramas: 1 },
  { key: 'L', nome: 'litro', gramas: 1000 },
  { key: 'xicara', nome: 'xícara', gramas: 160 },
  { key: 'colher_sopa', nome: 'colher de sopa', gramas: 15 },
  { key: 'colher_cha', nome: 'colher de chá', gramas: 5 },
  { key: 'copo', nome: 'copo (200 ml)', gramas: 200 },
  { key: 'un', nome: 'unidade', gramas: null },
  { key: 'dente', nome: 'dente', gramas: 5 },
  { key: 'fatia', nome: 'fatia', gramas: 25 },
  { key: 'lata', nome: 'lata', gramas: 350 },
  { key: 'pitada', nome: 'pitada', gramas: 0.5 },
  { key: 'gosto', nome: 'a gosto', gramas: 0 },
];
const MEDIDA = new Map(MEDIDAS.map((m) => [m.key, m]));
export const nomeMedida = (k: string) => MEDIDA.get(k)?.nome ?? k;

export const CATEGORIAS_RECEITA = [
  { key: 'cafe', nome: 'Café da manhã' }, { key: 'principal', nome: 'Prato principal' }, { key: 'acompanhamento', nome: 'Acompanhamento' },
  { key: 'salada', nome: 'Salada' }, { key: 'sopa', nome: 'Sopa' }, { key: 'lanche', nome: 'Lanche' }, { key: 'sobremesa', nome: 'Sobremesa' },
  { key: 'bebida', nome: 'Bebida' },
];
export const nomeCategoriaReceita = (k: string) => CATEGORIAS_RECEITA.find((c) => c.key === k)?.nome ?? 'Outras';

const arred = (n: number, casas = 2) => Math.round(n * 10 ** casas) / 10 ** casas;

/** Peso total em gramas do ingrediente (null quando não dá para saber). */
export function gramasDe(i: Pick<Ingrediente, 'quantity' | 'unit' | 'grams'>): number | null {
  if (i.grams != null) return i.grams;
  const m = MEDIDA.get(i.unit);
  if (!m || m.gramas == null) return null;
  return arred(i.quantity * m.gramas);
}

export type Nutricao = { kcal: number; protein: number; lipids: number; carbohydrates: number; fiber: number; sodium: number };
const ZERO: Nutricao = { kcal: 0, protein: 0, lipids: 0, carbohydrates: 0, fiber: 0, sodium: 0 };

/**
 * Nutrientes da receita inteira e por porção. Ingredientes sem alimento da TACO ou
 * sem peso não entram na conta e são contados em "faltando".
 */
export function nutricao(ingredientes: Ingrediente[], alimentos: Map<number, Alimento>, porcoes: number) {
  const total = { ...ZERO };
  let faltando = 0;
  for (const i of ingredientes) {
    if (i.unit === 'gosto') continue;
    const a = i.food_id != null ? alimentos.get(i.food_id) : undefined;
    const g = gramasDe(i);
    if (!a || g == null) { faltando++; continue; }
    for (const k of Object.keys(ZERO) as (keyof Nutricao)[]) total[k] += ((a[k] ?? 0) * g) / 100;
  }
  const p = Math.max(1, porcoes);
  const porPorcao = Object.fromEntries((Object.keys(ZERO) as (keyof Nutricao)[]).map((k) => [k, arred(total[k] / p, 1)])) as Nutricao;
  const inteira = Object.fromEntries((Object.keys(ZERO) as (keyof Nutricao)[]).map((k) => [k, arred(total[k], 1)])) as Nutricao;
  return { total: inteira, porPorcao, faltando };
}

/** Nome do item na lista de compras para este ingrediente. */
export function nomeDeCompra(i: Ingrediente, alimentos: Map<number, Alimento>) {
  const a = i.food_id != null ? alimentos.get(i.food_id) : undefined;
  return a?.shopping_name ?? i.name;
}

/**
 * Custo do ingrediente pela memória de preços: o que a casa pagou por kg, g, L, ml
 * ou unidade. null quando a casa ainda não pagou este item.
 */
export function custoIngrediente(i: Ingrediente, alimentos: Map<number, Alimento>, precos: PrecoPago[]): number | null {
  if (i.unit === 'gosto') return 0;
  const name = nomeDeCompra(i, alimentos);
  const g = gramasDe(i);
  // 1º: preço base da nota (por ovo, por g, por ml), pelo alimento da TACO
  const b = precoBase(precos, { name, food_id: i.food_id });
  if (b) {
    if (b.unidade === 'un' && i.unit === 'un') return arred(b.preco * i.quantity);
    if ((b.unidade === 'g' || b.unidade === 'ml') && g != null) return arred(b.preco * g);
  }
  if (i.unit === 'un') {
    const p = precoLembrado(precos, { name, unit: 'un' });
    if (p != null) return arred(p * i.quantity);
  }
  if (g != null) {
    for (const [unit, fator] of [['kg', 1000], ['g', 1], ['L', 1000], ['ml', 1]] as const) {
      const p = precoLembrado(precos, { name, unit });
      if (p != null) return arred((p * g) / fator);
    }
  }
  return null;
}

/** Custo da receita, por porção, e quantos ingredientes ficaram sem preço. */
export function custo(ingredientes: Ingrediente[], alimentos: Map<number, Alimento>, precos: PrecoPago[], porcoes: number) {
  let total = 0, semPreco = 0;
  for (const i of ingredientes) {
    const c = custoIngrediente(i, alimentos, precos);
    if (c == null) semPreco++;
    else total += c;
  }
  return { total: arred(total), porPorcao: arred(total / Math.max(1, porcoes)), semPreco };
}

export type ItemDeLista = { name: string; category: string; food_id: number | null; quantity: number; unit: string };

/**
 * Converte ingredientes em itens da lista de compras: junta os repetidos, passa
 * medidas caseiras para g ou kg e ignora o que é "a gosto". `fator` multiplica
 * (por exemplo, fazer a receita 2 vezes).
 */
export function paraLista(ingredientes: Ingrediente[], alimentos: Map<number, Alimento>, fator = 1): ItemDeLista[] {
  const juntos = new Map<string, ItemDeLista & { gramas?: number }>();
  for (const i of ingredientes) {
    if (i.unit === 'gosto' || i.unit === 'pitada') continue;
    const a = i.food_id != null ? alimentos.get(i.food_id) : undefined;
    const name = nomeDeCompra(i, alimentos);
    const category = a?.shop_category ?? 'outros';
    const chave = semAcento(name);
    const g = gramasDe(i);
    const atual = juntos.get(chave);
    if (i.unit === 'un' && i.grams == null) {
      const q = i.quantity * fator;
      if (atual && atual.unit === 'un') atual.quantity += q;
      else if (!atual) juntos.set(chave, { name, category, food_id: i.food_id, quantity: q, unit: 'un' });
      continue;
    }
    if (g == null) continue;
    const liquido = i.unit === 'ml' || i.unit === 'L' || i.unit === 'copo';
    const soma = (atual?.gramas ?? 0) + g * fator;
    juntos.set(chave, { name, category, food_id: i.food_id, quantity: 0, unit: liquido ? 'ml' : 'g', gramas: soma });
  }
  return [...juntos.values()].map(({ gramas, ...it }) => {
    if (gramas == null) return { ...it, quantity: arred(it.quantity, 3) };
    const grande = gramas >= 1000;
    return { ...it, quantity: arred(grande ? gramas / 1000 : gramas, 3), unit: it.unit === 'ml' ? (grande ? 'L' : 'ml') : (grande ? 'kg' : 'g') };
  });
}

/** Lê a quantidade digitada: "1/2" → 0,5; "1 1/2" → 1,5; "2,5" → 2,5. */
export function lerQuantidade(s: string): number | null {
  const t = s.trim().replace(',', '.');
  const misto = t.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (misto) return Number(misto[1]) + Number(misto[2]) / Number(misto[3]);
  const fr = t.match(/^(\d+)\/(\d+)$/);
  if (fr) return Number(fr[2]) ? Number(fr[1]) / Number(fr[2]) : null;
  const n = Number(t);
  return t && Number.isFinite(n) && n > 0 ? n : null;
}

/** 0,5 → "1/2"; 1,5 → "1 1/2"; 2 → "2"; 0,3 → "0,3". */
export function mostrarQuantidade(n: number): string {
  const inteiro = Math.floor(n), resto = arred(n - inteiro, 3);
  const fr: Record<string, string> = { '0.25': '1/4', '0.5': '1/2', '0.75': '3/4', '0.333': '1/3', '0.667': '2/3' };
  const f = fr[String(resto)];
  if (f) return inteiro ? `${inteiro} ${f}` : f;
  return n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

export const DIFICULDADES = [{ key: 'facil', nome: 'Fácil' }, { key: 'media', nome: 'Média' }, { key: 'dificil', nome: 'Difícil' }] as const;
export const nomeDificuldade = (k: string | null) => DIFICULDADES.find((d) => d.key === k)?.nome ?? null;

export const ETIQUETAS = [
  'Vegetariana', 'Vegana', 'Sem glúten', 'Sem lactose', 'Low carb', 'Fit', 'Econômica', 'Rápida',
  'Para congelar', 'Marmita', 'Infantil', 'Festa',
];

/** Tempo total (preparo + cozimento), em minutos; null se nenhum foi informado. */
export function tempoTotal(r: Pick<Receita, 'prep_minutes' | 'cook_minutes'>) {
  if (r.prep_minutes == null && r.cook_minutes == null) return null;
  return (r.prep_minutes ?? 0) + (r.cook_minutes ?? 0);
}

/** 45 → "45 min"; 90 → "1 h 30 min"; 120 → "2 h". */
export function minutos(m: number) {
  const h = Math.floor(m / 60), r = m % 60;
  if (!h) return `${r} min`;
  return r ? `${h} h ${r} min` : `${h} h`;
}

/** Passos do modo de preparo (um por linha, ignora linhas vazias e numeração digitada). */
export const passos = (steps: string | null) =>
  (steps ?? '').split(/\n+/).map((s) => s.trim().replace(/^\d+[.)-]\s*/, '')).filter(Boolean);

/** Ajusta as quantidades para outro número de porções. */
export function escalar(ingredientes: Ingrediente[], de: number, para: number): Ingrediente[] {
  const f = para / Math.max(1, de);
  return ingredientes.map((i) => ({ ...i, quantity: arred(i.quantity * f, 3), grams: i.grams == null ? null : arred(i.grams * f) }));
}

/** Valores diários de referência (ANVISA, RDC 429/2020, dieta de 2.000 kcal). */
export const VALOR_DIARIO: Nutricao = { kcal: 2000, carbohydrates: 300, protein: 50, lipids: 65, fiber: 25, sodium: 2000 };

/** % do valor diário de cada nutriente (arredondado). */
export const porcentagemVD = (n: Nutricao) =>
  Object.fromEntries((Object.keys(VALOR_DIARIO) as (keyof Nutricao)[]).map((k) => [k, Math.round((n[k] / VALOR_DIARIO[k]) * 100)])) as Record<keyof Nutricao, number>;

/** De onde vêm as calorias: % de carboidratos, proteínas e gorduras (4, 4 e 9 kcal por grama). */
export function divisaoCalorias(n: Nutricao) {
  const c = n.carbohydrates * 4, p = n.protein * 4, g = n.lipids * 9, t = c + p + g;
  if (!t) return { carbohydrates: 0, protein: 0, lipids: 0 };
  const carb = Math.round((c / t) * 100), prot = Math.round((p / t) * 100);
  return { carbohydrates: carb, protein: prot, lipids: 100 - carb - prot };
}
