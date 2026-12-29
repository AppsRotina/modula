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
  let s = ` ${t.toLowerCase().replace(/(\d)\s*v[ií]rgula\s*(\d)/g, '$1,$2').replace(/(\d) i (\d)/g, '$1 e $2').replace(/,(?=\d)/g, '.')} `;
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

export type Comprado = { name: string; quantity: number; unit: string; total: number };
const UNS = new Set(['kg', 'g', 'L', 'l', 'ml', 'un', 'pct', 'cx', 'dz']);
const PARADA = new Set(['e', 'de', 'do', 'da', 'por', 'reais', 'real', 'centavos', 'r$', 'paguei', 'custou', 'foi', 'deu']);

/**
 * O que foi comprado, falado: "acém 574 gramas 28 e 64, costelinha suína 1 quilo e 126 24,66, pão 8,50".
 * Para cada produto: nome, quantidade (opcional) e valor total pago. O preço por kg ou unidade o app calcula.
 */
export function compradosDaFala(fala: string): Comprado[] {
  let s = normalizarFala(fala)
    .replace(/r\$\s*/g, ' ')
    .replace(/\b(\d+) (kg|L) e (\d{3})\b/g, (_, a, u, b) => `${a}.${b} ${u}`)      // "1 quilo e 126" → 1.126 kg
    .replace(/\b(\d+) reais e (\d{1,2})( centavos)?\b/g, (_, a, b) => `${a}.${b.padStart(2, '0')}`)
    .replace(/\b(\d+) reais\b/g, '$1');
  s = s.replace(/,/g, ' ');
  const tk = s.split(/\s+/).filter(Boolean);
  const ehNum = (t?: string) => !!t && /^\d+(?:\.\d+)?$/.test(t);
  const out: Comprado[] = [];
  let i = 0;
  while (i < tk.length) {
    // quantidade antes do nome: "3 pacotes de macarrão 12 e 9"
    let pre: { q: number; u: string } | null = null;
    if (ehNum(tk[i]) && UNS.has(tk[i + 1])) { pre = { q: Number(tk[i]), u: tk[i + 1] === 'l' ? 'L' : tk[i + 1] }; i += 2; if (tk[i] === 'de') i++; }
    else if (ehNum(tk[i]) && /^\d+$/.test(tk[i]) && Number(tk[i]) < 50 && tk[i + 1] && !ehNum(tk[i + 1]) && !PARADA.has(tk[i + 1])) { pre = { q: Number(tk[i]), u: 'un' }; i++; }
    const nome: string[] = [];
    while (i < tk.length && !ehNum(tk[i])) { if (!(nome.length === 0 && PARADA.has(tk[i])) && tk[i] !== '.') nome.push(tk[i]); i++; }
    while (nome.length && PARADA.has(nome[nome.length - 1])) nome.pop();
    if (i >= tk.length) break;
    let quantity = 1, unit = 'un', total: number | null = null;
    const n1 = Number(tk[i]); i++;
    if (UNS.has(tk[i])) {
      quantity = n1; unit = tk[i] === 'l' ? 'L' : tk[i]; i++;
      if (tk[i] === 'de') i++;
    } else if (tk[i] === 'e' && ehNum(tk[i + 1]) && tk[i + 1].length <= 2) {
      total = Number(`${n1}.${tk[i + 1].padStart(2, '0')}`); i += 2;           // "28 e 64" → 28,64
    } else if (ehNum(tk[i])) {
      quantity = n1;                                                            // "leite 2 10,50": 2 un
    } else {
      total = n1;                                                               // "pão 8.50"
    }
    if (total == null && ehNum(tk[i])) {
      const a = Number(tk[i]); i++;
      if (tk[i] === 'e' && ehNum(tk[i + 1]) && tk[i + 1].length <= 2 && !UNS.has(tk[i + 2] ?? '')) { total = Number(`${a}.${tk[i + 1].padStart(2, '0')}`); i += 2; }
      else total = a;
    }
    if (pre && unit === 'un' && quantity === 1) { quantity = pre.q; unit = pre.u; }
    if (nome.length && total != null && total > 0) {
      const n = nome.join(' ');
      out.push({ name: n.charAt(0).toUpperCase() + n.slice(1), quantity, unit, total: Math.round(total * 100) / 100 });
    }
  }
  return out;
}

/** Chave de som: "a sem bovino" e "acém bovino" viram a mesma coisa. Corrige o que o reconhecedor escreve errado. */
export function chaveSom(t: string): string {
  return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '').replace(/h/g, '').replace(/ss|ç|c(?=[ei])|z/g, 's').replace(/qu|k/g, 'c').replace(/(.)\1+/g, '$1');
}
/** Troca o nome ouvido pelo nome conhecido que soa igual (catálogo, lista, compras anteriores). */
export function corrigirNome(nome: string, conhecidos: string[]): string {
  const k = chaveSom(nome);
  const igual = conhecidos.find((c) => chaveSom(c) === k);
  if (igual) return igual;
  // "sem bovino": o começo da palavra se perdeu → procura nome conhecido que termine igual
  const fim = conhecidos.filter((c) => k.length >= 6 && chaveSom(c).endsWith(k) && chaveSom(c).length - k.length <= 2);
  return fim.length === 1 ? fim[0] : nome;
}
