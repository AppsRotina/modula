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
export function itemImportado(imp: Importacao, novoId: () => string): Item {
  const unit = unidadeDe(imp.nota.unidade);
  if (imp.item) {
    return { ...imp.item, in_cart: true, paid_price: imp.nota.total, quantity: imp.item.unit === unit ? imp.nota.quantidade : imp.item.quantity };
  }
  const name = nomeBonito(imp.nota.nome);
  return {
    id: novoId(), name, category: adivinharCategoria(name), food_id: null, quantity: imp.nota.quantidade, unit,
    expected_price: null, paid_price: imp.nota.total, in_cart: true, note: null,
  };
}
