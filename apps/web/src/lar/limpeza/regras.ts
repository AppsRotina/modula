/**
 * Regras da Limpeza, sem nada de tela ou banco (testadas em regras.test.ts).
 *
 * Datas são texto 'AAAA-MM-DD' no fuso da pessoa: a conta de dias é feita em UTC
 * só como calendário, então horário de verão e fuso nunca mudam o dia.
 */

export type Frequencia = 'once' | 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';

export interface Tarefa {
  id: string;
  room: string;
  name: string;
  frequency: Frequencia;
  weekdays: number[];       // 0 = domingo ... 6 = sábado
  start_date: string;
  reminder_time: string | null;
  assignee: string | null;
  catalog_key: string | null;
}

export interface Registro {
  task_id: string;
  due_date: string;
  status: 'doing' | 'done' | 'skipped';   // doing = cronômetro correndo
  started_at?: string | null;
  duration_seconds?: number | null;
  done_at: string;
  done_by: string | null;
  on_time: boolean;
}

export interface Ferias { inicio: string | null; fim: string | null }

export const NOME_FREQUENCIA: Record<Frequencia, string> = {
  once: 'Uma vez', daily: 'Diariamente', weekly: 'Toda semana', biweekly: 'A cada 2 semanas',
  monthly: 'Todo mês', quarterly: 'A cada 3 meses', yearly: 'Todo ano',
};

const DIA = 86_400_000;
const ms = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
const txt = (t: number) => new Date(t).toISOString().slice(0, 10);

export const somaDias = (d: string, n: number) => txt(ms(d) + n * DIA);
export const diaDaSemana = (d: string) => new Date(ms(d)).getUTCDay();
export const diasEntre = (a: string, b: string) => Math.round((ms(b) - ms(a)) / DIA);
export const hojeLocal = (agora = new Date()) =>
  `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;

/** Domingo da semana do dia. */
export const inicioDaSemana = (d: string) => somaDias(d, -diaDaSemana(d));

const ultimoDiaDoMes = (ano: number, mes0: number) => new Date(Date.UTC(ano, mes0 + 1, 0)).getUTCDate();

/** Repetição mensal (a cada `passo` meses) no mesmo dia do início; no mês curto, cai no último dia. */
function caiNoMes(t: Tarefa, d: string, passo: number): boolean {
  const [ai, mi, di] = [+t.start_date.slice(0, 4), +t.start_date.slice(5, 7) - 1, +t.start_date.slice(8, 10)];
  const [a, m, dia] = [+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)];
  const meses = (a - ai) * 12 + (m - mi);
  if (meses < 0 || meses % passo !== 0) return false;
  return dia === Math.min(di, ultimoDiaDoMes(a, m));
}

/** A tarefa está prevista para este dia? (sem olhar férias nem registros) */
export function previstaEm(t: Tarefa, d: string): boolean {
  if (d < t.start_date) return false;
  const dias = t.weekdays.length ? t.weekdays : [diaDaSemana(t.start_date)];
  switch (t.frequency) {
    case 'once': return d === t.start_date;
    case 'daily': return true;
    case 'weekly': return dias.includes(diaDaSemana(d));
    case 'biweekly': {
      const semanas = Math.floor(diasEntre(inicioDaSemana(t.start_date), inicioDaSemana(d)) / 7);
      return semanas % 2 === 0 && dias.includes(diaDaSemana(d));
    }
    case 'monthly': return caiNoMes(t, d, 1);
    case 'quarterly': return caiNoMes(t, d, 3);
    case 'yearly': return caiNoMes(t, d, 12);
  }
}

export const emFerias = (d: string, f: Ferias) => !!(f.inicio && f.fim && d >= f.inicio && d <= f.fim);

const chave = (taskId: string, d: string) => `${taskId}|${d}`;
export const indexar = (regs: Registro[]) => new Map(regs.map((r) => [chave(r.task_id, r.due_date), r]));

export interface ItemDoDia { tarefa: Tarefa; data: string; registro: Registro | null }

/** Tarefas previstas para o dia (feitas e por fazer). Nas férias, nada é previsto. */
export function doDia(tarefas: Tarefa[], d: string, regs: Map<string, Registro>, f: Ferias): ItemDoDia[] {
  if (emFerias(d, f)) return [];
  return tarefas.filter((t) => previstaEm(t, d)).map((t) => ({ tarefa: t, data: d, registro: regs.get(chave(t.id, d)) ?? null }));
}

export interface Atrasada { tarefa: Tarefa; datas: string[] }  // datas em aberto, da mais antiga para a mais recente

/** Quanto tempo para trás o app procura atrasos (evita uma lista sem fim de tarefa diária esquecida). */
export const JANELA_ATRASO = 30;

/**
 * Ocorrências que já passaram sem ser feitas nem dispensadas, agrupadas por tarefa:
 * várias atrasadas da mesma tarefa viram um item só, com "concluir todas" ou "dispensar".
 * Dias de férias não contam como atraso.
 */
export function atrasadas(tarefas: Tarefa[], hoje: string, regs: Map<string, Registro>, f: Ferias): Atrasada[] {
  const lista: Atrasada[] = [];
  for (const t of tarefas) {
    const datas: string[] = [];
    const desde = [t.start_date, somaDias(hoje, -JANELA_ATRASO)].sort()[1];
    for (let d = desde; d < hoje; d = somaDias(d, 1)) {
      if (previstaEm(t, d) && !emFerias(d, f) && !fechado(regs.get(chave(t.id, d)))) datas.push(d);
    }
    if (datas.length) lista.push({ tarefa: t, datas });
  }
  return lista.sort((a, b) => a.datas[0].localeCompare(b.datas[0]));
}

/** Concluir no prazo = concluir no próprio dia previsto (ou antes). */
export const noPrazo = (previsto: string, concluidoEm: string) => concluidoEm <= previsto;

export interface Estatisticas {
  concluidas: number;
  noPrazoPct: number;          // 0 a 100
  maisPopular: { nome: string; vezes: number } | null;
  porDia: { data: string; total: number }[];
  porComodo: { comodo: string; total: number }[];
  porPessoa: { pessoa: string | null; total: number }[];
  tempoTotal: number;          // segundos, só das concluídas com cronômetro
  tempoMedio: number;          // segundos por tarefa cronometrada
  porTarefaTempo: { nome: string; medio: number; vezes: number }[];
}

/** Indicadores de um período [de, ate], só com o que foi concluído. */
export function estatisticas(tarefas: Tarefa[], regs: Registro[], de: string, ate: string): Estatisticas {
  const porId = new Map(tarefas.map((t) => [t.id, t]));
  const feitas = regs.filter((r) => r.status === 'done' && r.due_date >= de && r.due_date <= ate);
  const conta = <K,>(chaveDe: (r: Registro) => K) => {
    const m = new Map<K, number>();
    for (const r of feitas) m.set(chaveDe(r), (m.get(chaveDe(r)) ?? 0) + 1);
    return m;
  };
  const porNome = conta((r) => porId.get(r.task_id)?.name ?? 'Tarefa removida');
  let maisPopular: Estatisticas['maisPopular'] = null;
  for (const [nome, vezes] of porNome) if (!maisPopular || vezes > maisPopular.vezes) maisPopular = { nome, vezes };

  const porDiaMap = conta((r) => r.due_date);
  const porDia: Estatisticas['porDia'] = [];
  for (let d = de; d <= ate; d = somaDias(d, 1)) porDia.push({ data: d, total: porDiaMap.get(d) ?? 0 });

  const ordena = <T extends { total: number }>(l: T[]) => l.sort((a, b) => b.total - a.total);
  return {
    concluidas: feitas.length,
    noPrazoPct: feitas.length ? Math.round((feitas.filter((r) => r.on_time).length / feitas.length) * 100) : 0,
    maisPopular,
    porDia,
    porComodo: ordena([...conta((r) => porId.get(r.task_id)?.room ?? 'Outros')].map(([comodo, total]) => ({ comodo, total }))),
    porPessoa: ordena([...conta((r) => r.done_by)].map(([pessoa, total]) => ({ pessoa, total }))),
    ...tempos(feitas, porId),
  };
}

/** Registro que encerra o dia da tarefa (feita ou dispensada). Cronômetro correndo ainda não encerra. */
export const fechado = (r: Registro | undefined | null) => !!r && r.status !== 'doing';

/** Segundos entre o início e agora (ou o fim), nunca negativo. */
export const segundosDesde = (inicio: string, fim: Date = new Date()) => Math.max(0, Math.round((fim.getTime() - Date.parse(inicio)) / 1000));

/** 75 → "1:15"; 3725 → "1:02:05" */
export function relogio(s: number): string {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), seg = s % 60;
  const dd = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${dd(m)}:${dd(seg)}` : `${m}:${dd(seg)}`;
}

/** 90 → "2 min"; 3900 → "1 h 5 min"; menos de 1 minuto → "menos de 1 min" */
export function duracao(s: number): string {
  s = Math.max(0, Math.round(s));
  if (s < 60) return `${s} s`;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), seg = s % 60;
  if (h) return m ? `${h} h ${m} min` : `${h} h`;
  return seg ? `${m} min ${seg} s` : `${m} min`;
}

function tempos(feitas: Registro[], porId: Map<string, Tarefa>) {
  const cronometradas = feitas.filter((r) => typeof r.duration_seconds === 'number');
  const tempoTotal = cronometradas.reduce((s, r) => s + (r.duration_seconds ?? 0), 0);
  const grupos = new Map<string, number[]>();
  for (const r of cronometradas) {
    const nome = porId.get(r.task_id)?.name ?? 'Tarefa removida';
    grupos.set(nome, [...(grupos.get(nome) ?? []), r.duration_seconds!]);
  }
  return {
    tempoTotal,
    tempoMedio: cronometradas.length ? Math.round(tempoTotal / cronometradas.length) : 0,
    porTarefaTempo: [...grupos].map(([nome, l]) => ({ nome, vezes: l.length, medio: Math.round(l.reduce((a, b) => a + b, 0) / l.length) }))
      .sort((a, b) => b.medio - a.medio),
  };
}

/** Média de tempo por tarefa nos últimos 7 dias (hoje incluído), só das feitas com tempo. */
export function mediasDaSemana(regs: Registro[], hoje: string) {
  const de = somaDias(hoje, -6);
  const soma = new Map<string, { total: number; vezes: number }>();
  for (const r of regs) {
    if (r.status !== 'done' || typeof r.duration_seconds !== 'number' || r.due_date < de || r.due_date > hoje) continue;
    const s = soma.get(r.task_id) ?? { total: 0, vezes: 0 };
    soma.set(r.task_id, { total: s.total + r.duration_seconds, vezes: s.vezes + 1 });
  }
  return new Map([...soma].map(([id, s]) => [id, { medio: Math.round(s.total / s.vezes), vezes: s.vezes }]));
}

export type Celula = 'feita' | 'dispensada' | 'pendente' | 'hoje' | 'futura' | 'ferias' | null;

export interface Acompanhamento {
  previstas: number;           // até hoje, sem contar férias
  feitas: number;
  dispensadas: number;
  pendentes: number;           // passaram sem ser feitas nem dispensadas
  taxa: number;                // % das previstas que foram feitas (0 a 100)
  porDia: { data: string; previstas: number; feitas: number; segundos: number }[];
  porDiaSemana: { dia: number; feitas: number; segundos: number }[];
  porTarefa: { id: string; nome: string; comodo: string; freq: Frequencia; previstas: number; feitas: number; pendentes: number; taxa: number; celulas: Celula[] }[];
}

/**
 * Previsto x feito no período [de, ate]: quais tarefas foram feitas, quais ficaram pendentes,
 * em que dias, e quanto tempo cada dia teve (só cronometradas). Dias depois de hoje não contam.
 */
export function acompanhamento(tarefas: Tarefa[], regs: Registro[], de: string, ate: string, hoje: string, f: Ferias): Acompanhamento {
  const idx = indexar(regs);
  const dias: string[] = [];
  for (let d = de; d <= ate; d = somaDias(d, 1)) dias.push(d);
  const porDia = dias.map((data) => ({ data, previstas: 0, feitas: 0, segundos: 0 }));
  const semana = [0, 1, 2, 3, 4, 5, 6].map((dia) => ({ dia, feitas: 0, segundos: 0 }));
  let previstas = 0, feitas = 0, dispensadas = 0, pendentes = 0;

  const porTarefa = tarefas.map((t) => {
    const lin = { id: t.id, nome: t.name, comodo: t.room, freq: t.frequency, previstas: 0, feitas: 0, pendentes: 0, taxa: 0, celulas: [] as Celula[] };
    dias.forEach((d, i) => {
      const r = idx.get(chave(t.id, d));
      const prev = previstaEm(t, d);
      let c: Celula = null;
      if (r?.status === 'done') c = 'feita';
      else if (r?.status === 'skipped') c = 'dispensada';
      else if (prev) c = emFerias(d, f) ? 'ferias' : d > hoje ? 'futura' : d === hoje ? 'hoje' : 'pendente';
      lin.celulas.push(c);
      if (prev && d <= hoje && !emFerias(d, f)) { lin.previstas++; porDia[i].previstas++; }
      if (c === 'feita') {
        lin.feitas++; porDia[i].feitas++;
        const s = r!.duration_seconds ?? 0;
        porDia[i].segundos += s;
        semana[diaDaSemana(d)].feitas++; semana[diaDaSemana(d)].segundos += s;
      }
      if (c === 'dispensada') dispensadas++;
      if (c === 'pendente') lin.pendentes++;
    });
    lin.taxa = lin.previstas ? Math.min(100, Math.round((lin.feitas / lin.previstas) * 100)) : 0;
    previstas += lin.previstas; feitas += lin.feitas; pendentes += lin.pendentes;
    return lin;
  }).filter((l) => l.previstas > 0 || l.feitas > 0);

  return {
    previstas, feitas, dispensadas, pendentes,
    taxa: previstas ? Math.min(100, Math.round((feitas / previstas) * 100)) : 0,
    porDia, porDiaSemana: semana,
    porTarefa: porTarefa.sort((a, b) => b.taxa - a.taxa || b.feitas - a.feitas),
  };
}
