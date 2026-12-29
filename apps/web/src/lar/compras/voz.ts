/**
 * Lista falada: "dois quilos de arroz, um leite e meia dúzia de ovos" → itens.
 * Sem tela (testado em voz.test.ts). Depois cada pedaço passa por lerEntrada.
 */
import { lerEntrada } from './regras';

const NUMEROS: Record<string, number> = {
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, três: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10,
  onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, vinte: 20, trinta: 30, meio: 0.5, meia: 0.5,
};
const UNID: [RegExp, string][] = [
  [/\b(quilos?|kilos?|kg)\b/, 'kg'], [/\b(gramas?)\b/, 'g'], [/\b(litros?)\b/, 'L'], [/\b(mililitros?|ml)\b/, 'ml'],
  [/\b(pacotes?)\b/, 'pct'], [/\b(caixas?)\b/, 'cx'], [/\b(d[uú]zias?)\b/, 'dz'], [/\b(unidades?)\b/, 'un'],
];

/** Troca números falados por algarismos e unidades faladas pela sigla. "meia dúzia de ovos" → "0.5 dz de ovos". */
export function normalizarFala(t: string): string {
  let s = ` ${t.toLowerCase().replace(/,(?=\d)/g, '.')} `;
  // "um quilo e meio" → 1.5 kg
  s = s.replace(/\b(\d+|\p{L}+) (quilos?|kilos?|litros?) e meio\b/gu, (_, n, u) => `${(NUMEROS[n] ?? Number(n)) + 0.5} ${u}`);
  s = s.replace(/\p{L}+/gu, (w) => (w in NUMEROS && w !== 'uma' ? String(NUMEROS[w]) : w));
  s = s.replace(/\buma\b(?= (d[uú]zia|caixa|unidade|lata|garrafa))/g, '1');
  for (const [re, u] of UNID) s = s.replace(re, u);
  return s.replace(/\s+/g, ' ').trim();
}

/** Separa a fala em itens: por vírgula, "e", "mais", "também", "depois". */
export function itensDaFala(fala: string): { name: string; quantity: number; unit: string }[] {
  const partes = normalizarFala(fala)
    .replace(/^(adicionar|adiciona|coloca|colocar|comprar|preciso de|precisa de|lista)\s*:?\s*/i, '')
    .split(/\s*(?:,|;|\.(?!\d)|\be\b|\bmais\b|\btamb[eé]m\b|\bdepois\b)\s*/i)
    .map((p) => p.trim()).filter((p) => p.length > 1);
  return partes.map((p) => {
    const r = lerEntrada(p.replace(/^(\d+(?:\.\d+)?)\s*(un|kg|g|L|ml|pct|cx|dz)?\s*de\s+/i, (_, n, u) => `${n} ${u ?? ''} `));
    return { ...r, name: r.name.replace(/^de\s+/i, '').replace(/^\w/, (c) => c.toUpperCase()) };
  });
}
