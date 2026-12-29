/**
 * Importar a nota fiscal (NFC-e) colando o texto da página da Fazenda.
 * A pessoa resolve o captcha, toca em Visualizar, copia tudo e cola no app.
 * Sem tela nem banco (testado em nota.test.ts).
 */
import { adivinharCategoria, semAcento, type Item } from './regras';

export type ItemNota = { nome: string; codigo: string; quantidade: number; unidade: string; total: number };

const num = (s: string) => Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s);

/** Lê as linhas "NOME (Código: 123) Qtde total de ítens: 1.000 UN: KG Valor total R$: R$ 28,64". */
export function lerNota(texto: string): ItemNota[] {
  const re = /([^\t\n\r]+?)\s*\(\s*C[óo]d(?:igo)?\.?:\s*([^)]*)\)\s*Qtde\.?\s*total de [íi]tens:\s*([\d.,]+)\s*UN:\s*([A-Za-zÀ-ú]+)\s*(?:Vl\.?|Valor)\s*total\s*R\$:\s*(?:R\$)?\s*([\d.,]+)/gi;
  const out: ItemNota[] = [];
  for (const m of texto.matchAll(re)) {
    const quantidade = Number(m[3].replace(',', '.'));
    const total = num(m[5]);
    if (!m[1].trim() || !Number.isFinite(quantidade) || !Number.isFinite(total)) continue;
    // colado numa linha só: tira o resto do item anterior
    const nome = m[1].replace(/^.*R\$\s*[\d.,]+\s*/, '').trim().replace(/\s+/g, ' ');
    if (!nome) continue;
    out.push({ nome, codigo: m[2].trim(), quantidade, unidade: m[4].toUpperCase(), total });
  }
  return out;
}

/** "OLEO GIRASSOL SINHA 900ML" → "Oleo girassol sinha 900ml" */
export const nomeBonito = (s: string) => { const t = s.toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };

const unidadeDe = (u: string) => (u === 'KG' ? 'kg' : u === 'G' ? 'g' : u === 'L' || u === 'LT' ? 'L' : u === 'ML' ? 'ml' : 'un');

/**
 * Item da lista que corresponde ao item da nota: todas as palavras do nome da lista
 * aparecem (como começo de palavra) no nome da nota. "Ovos" casa com "OVOS BRANCOS SABOROVO".
 */
export function itemDaLista(n: ItemNota, lista: Item[], usados: Set<string>): Item | null {
  const palavras = semAcento(n.nome).split(/[^a-z0-9]+/).filter(Boolean);
  let melhor: Item | null = null, tam = 0;
  for (const i of lista) {
    if (i.in_cart || usados.has(i.id)) continue;
    const ps = semAcento(i.name).split(/[^a-z0-9]+/).filter((p) => p.length > 1 && !['de', 'da', 'do', 'com'].includes(p));
    if (!ps.length) continue;
    const casa = ps.every((p) => palavras.some((w) => w.startsWith(p.slice(0, Math.max(3, p.length - 1)))));
    if (casa && ps.join('').length > tam) { melhor = i; tam = ps.join('').length; }
  }
  return melhor;
}

export type Importacao = { nota: ItemNota; item: Item | null };

/** Liga cada item da nota a um item da lista (ou a nenhum: vira item novo, já comprado). */
export function casarNota(nota: ItemNota[], lista: Item[]): Importacao[] {
  const usados = new Set<string>();
  return nota.map((n) => {
    const item = itemDaLista(n, lista, usados);
    if (item) usados.add(item.id);
    return { nota: n, item };
  });
}

/** O item como ele fica salvo: na cesta, com o total pago (vira memória de preços ao finalizar). */
export function itemImportado(imp: Importacao, novoId: () => string, extra: { food_id?: number | null; base?: { qtd: number; unidade: 'g' | 'ml' | 'un' } | null } = {}): Item {
  const unit = unidadeDe(imp.nota.unidade);
  const base = { base_qty: extra.base?.qtd ?? null, base_unit: extra.base?.unidade ?? null };
  if (imp.item) {
    return { ...imp.item, ...base, food_id: imp.item.food_id ?? extra.food_id ?? null, in_cart: true, paid_price: imp.nota.total, quantity: imp.item.unit === unit ? imp.nota.quantidade : imp.item.quantity };
  }
  const name = nomeBonito(imp.nota.nome);
  return {
    id: novoId(), name, category: adivinharCategoria(name), food_id: extra.food_id ?? null, ...base, quantity: imp.nota.quantidade, unit,
    expected_price: null, paid_price: imp.nota.total, in_cart: true, note: null,
  };
}

/** Conteúdo de 1 embalagem lido do nome: "ARROZ 5K" → 5000 g; "OLEO 900ML" → 900 ml; "OVOS C 20" → 20 un. */
export type Embalagem = { qtd: number; unidade: 'g' | 'ml' | 'un' };
export function embalagemDoNome(nome: string): Embalagem | null {
  const n = ` ${nome.toUpperCase().replace(',', '.')} `;
  const pega = (re: RegExp) => { const m = n.match(re); return m ? Number(m[1]) : null; };
  let v: number | null;
  if ((v = pega(/[\s\d](\d+(?:\.\d+)?)\s*(?:KG|K|KILO)\b/)) || (v = pega(/\s(\d+(?:\.\d+)?)\s*(?:KG|K)\b/))) return { qtd: v * 1000, unidade: 'g' };
  if ((v = pega(/(\d+(?:\.\d+)?)\s*(?:G|GR|GRS)\b/))) return { qtd: v, unidade: 'g' };
  if ((v = pega(/(\d+(?:\.\d+)?)\s*ML\b/))) return { qtd: v, unidade: 'ml' };
  if ((v = pega(/(\d+(?:\.\d+)?)\s*(?:L|LT|LTS|LITRO|LITROS)\b/))) return { qtd: v * 1000, unidade: 'ml' };
  if ((v = pega(/\bC\s*\/?\s*(\d+)\b/)) || (v = pega(/(\d+)\s*(?:UN|UND|UNID|UNIDADES)\b/))) return { qtd: v, unidade: 'un' };
  return null;
}

/** Conteúdo total comprado: pesados (KG na nota) vêm em kg; o resto é quantidade × embalagem. */
export function conteudoTotal(n: ItemNota, emb: Embalagem | null): { qtd: number; unidade: 'g' | 'ml' | 'un' } | null {
  if (n.unidade === 'KG') return { qtd: Math.round(n.quantidade * 1000), unidade: 'g' };
  if (n.unidade === 'G') return { qtd: n.quantidade, unidade: 'g' };
  if (n.unidade === 'L' || n.unidade === 'LT') return { qtd: n.quantidade * 1000, unidade: 'ml' };
  if (!emb) return null;
  return { qtd: Math.round(n.quantidade * emb.qtd * 1000) / 1000, unidade: emb.unidade };
}

/** Chave do produto da nota (para lembrar a ligação com o alimento). */
export const chaveProduto = (nome: string) => semAcento(nome).replace(/\s+/g, ' ').trim();

/** Alimento sugerido para o produto da nota: o de nome mais comprido cujas palavras aparecem no nome da nota. */
export function sugerirAlimento<T extends { nome: string; food_id: number | null }>(nomeNota: string, opcoes: T[]): T | null {
  const palavras = semAcento(nomeNota).split(/[^a-z0-9]+/).filter(Boolean);
  let melhor: T | null = null, tam = 0;
  for (const o of opcoes) {
    if (o.food_id == null) continue;
    const ps = semAcento(o.nome).split(/[^a-z0-9]+/).filter((p) => p.length > 2 && !['com', 'sem', 'para'].includes(p));
    if (!ps.length) continue;
    const ok = ps.every((p) => palavras.some((w) => w.startsWith(p.slice(0, Math.max(3, p.length - 1)))));
    if (ok && ps.join('').length > tam) { melhor = o; tam = ps.join('').length; }
  }
  return melhor;
}
