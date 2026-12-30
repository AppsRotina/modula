/**
 * Regras dos avisos, sem banco nem rede (testadas em apps/web/src/lar/avisos.test.ts).
 * previstaEm é cópia da Limpeza (apps/web/src/lar/limpeza/regras.ts); o teste garante que as duas batem.
 */

export type Frequencia = 'once' | 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';
export interface TarefaAviso { id: string; room: string; name: string; frequency: Frequencia; weekdays: number[]; start_date: string }

const DIA = 86_400_000;
const ms = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
const txt = (t: number) => new Date(t).toISOString().slice(0, 10);
export const somaDias = (d: string, n: number) => txt(ms(d) + n * DIA);
const diaDaSemana = (d: string) => new Date(ms(d)).getUTCDay();
const diasEntre = (a: string, b: string) => Math.round((ms(b) - ms(a)) / DIA);
const inicioDaSemana = (d: string) => somaDias(d, -diaDaSemana(d));
const ultimoDiaDoMes = (ano: number, mes0: number) => new Date(Date.UTC(ano, mes0 + 1, 0)).getUTCDate();
function caiNoMes(t: TarefaAviso, d: string, passo: number): boolean {
  const [ai, mi, di] = [+t.start_date.slice(0, 4), +t.start_date.slice(5, 7) - 1, +t.start_date.slice(8, 10)];
  const [a, m, dia] = [+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)];
  const meses = (a - ai) * 12 + (m - mi);
  if (meses < 0 || meses % passo !== 0) return false;
  return dia === Math.min(di, ultimoDiaDoMes(a, m));
}
export function previstaEm(t: TarefaAviso, d: string): boolean {
  if (d < t.start_date) return false;
  const dias = t.weekdays.length ? t.weekdays : [diaDaSemana(t.start_date)];
  switch (t.frequency) {
    case 'once': return d === t.start_date;
    case 'daily': return true;
    case 'weekly': return dias.includes(diaDaSemana(d));
    case 'biweekly': return Math.floor(diasEntre(inicioDaSemana(t.start_date), inicioDaSemana(d)) / 7) % 2 === 0 && dias.includes(diaDaSemana(d));
    case 'monthly': return caiNoMes(t, d, 1);
    case 'quarterly': return caiNoMes(t, d, 3);
    case 'yearly': return caiNoMes(t, d, 12);
  }
}

/** Data e hora locais da pessoa: { dia: 'AAAA-MM-DD', hora: 0..23 }. */
export function agoraNoFuso(agora: Date, fuso: string): { dia: string; hora: number } {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' })
    .formatToParts(agora).map((x) => [x.type, x.value]));
  return { dia: `${p.year}-${p.month}-${p.day}`, hora: Number(p.hour) % 24 };
}

const lista = (nomes: string[], max = 3) => {
  const n = nomes.slice(0, max);
  const resto = nomes.length - n.length;
  const base = n.length > 1 ? `${n.slice(0, -1).join(', ')} e ${n[n.length - 1]}` : n[0] ?? '';
  return resto > 0 ? `${n.join(', ')} e mais ${resto}` : base;
};

export interface Aviso { titulo: string; texto: string; url: string; tag: string }

/** Manhã: tarefas de hoje que ainda não foram feitas. Nada a fazer = nenhum aviso. */
export function avisoManha(tarefas: TarefaAviso[], feitas: Set<string>, dia: string, ferias: { inicio: string | null; fim: string | null }): Aviso | null {
  if (ferias.inicio && ferias.fim && dia >= ferias.inicio && dia <= ferias.fim) return null;
  const hoje = tarefas.filter((t) => previstaEm(t, dia) && !feitas.has(t.id));
  if (!hoje.length) return null;
  return { titulo: `Hoje: ${hoje.length} ${hoje.length === 1 ? 'tarefa' : 'tarefas'} de limpeza`, texto: lista(hoje.map((t) => t.name)), url: '/limpeza', tag: `manha-${dia}` };
}

const REFEICAO: Record<string, string> = { cafe: 'Café', almoco: 'Almoço', lanche: 'Lanche', jantar: 'Jantar', ceia: 'Ceia' };
const ORDEM = ['cafe', 'almoco', 'lanche', 'jantar', 'ceia'];

/** Noite: o cardápio de amanhã. */
export function avisoNoite(refeicoes: { meal: string; nome: string }[], amanha: string): Aviso | null {
  if (!refeicoes.length) return null;
  const ord = [...refeicoes].sort((a, b) => ORDEM.indexOf(a.meal) - ORDEM.indexOf(b.meal));
  return { titulo: 'Cardápio de amanhã', texto: ord.map((r) => `${REFEICAO[r.meal] ?? r.meal}: ${r.nome}`).join(' · '), url: '/cardapio', tag: `noite-${amanha}` };
}

/** Lista: itens novos que outra pessoa da casa colocou. */
export function avisoLista(itens: { name: string; quem: string | null }[]): Aviso | null {
  if (!itens.length) return null;
  const quem = [...new Set(itens.map((i) => i.quem).filter(Boolean))] as string[];
  const n = itens.length;
  return {
    titulo: `${quem.length === 1 ? quem[0] : 'Alguém da casa'} colocou ${n} ${n === 1 ? 'item' : 'itens'} na lista`,
    texto: lista(itens.map((i) => i.name), 5), url: '/compras', tag: 'lista',
  };
}

/** Teste grátis: avisa uma vez quando faltam 2 dias ou menos. */
export function avisoTeste(fimTeste: string | null, status: string | null, agora: Date): Aviso | null {
  if (!fimTeste || status === 'active') return null;
  const falta = (Date.parse(fimTeste) - agora.getTime()) / DIA;
  if (falta <= 0 || falta > 2) return null;
  const dias = Math.ceil(falta);
  return { titulo: `Seu teste grátis acaba em ${dias} ${dias === 1 ? 'dia' : 'dias'}`, texto: 'Assine para continuar usando o Lar Planejado sem perder nada.', url: '/assinatura', tag: 'teste' };
}
