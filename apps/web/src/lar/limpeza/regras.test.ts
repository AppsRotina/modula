import { describe, expect, it } from 'vitest';
import { atrasadas, doDia, duracao, estatisticas, mediasDaSemana, indexar, noPrazo, previstaEm, relogio, segundosDesde, type Registro, type Tarefa } from './regras';

const t = (p: Partial<Tarefa>): Tarefa => ({
  id: 'a', room: 'cozinha', name: 'Limpar fogão', frequency: 'daily', weekdays: [],
  start_date: '2026-12-01', reminder_time: null, assignee: null, catalog_key: null, ...p,
});
const reg = (p: Partial<Registro>): Registro => ({
  task_id: 'a', due_date: '2026-12-10', status: 'done', done_at: '2026-12-10T10:00:00Z', done_by: 'u1', on_time: true, ...p,
});
const semFerias = { inicio: null, fim: null };

describe('previstaEm', () => {
  it('diária vale todo dia a partir do início', () => {
    expect(previstaEm(t({}), '2026-11-30')).toBe(false);
    expect(previstaEm(t({}), '2026-12-01')).toBe(true);
    expect(previstaEm(t({}), '2027-03-15')).toBe(true);
  });
  it('semanal usa os dias escolhidos (2026-12-07 é segunda)', () => {
    const s = t({ frequency: 'weekly', weekdays: [1, 4] });
    expect(previstaEm(s, '2026-12-07')).toBe(true);
    expect(previstaEm(s, '2026-12-10')).toBe(true);
    expect(previstaEm(s, '2026-12-08')).toBe(false);
  });
  it('semanal sem dias escolhidos repete o dia da semana do início', () => {
    const s = t({ frequency: 'weekly', start_date: '2026-12-02' }); // quarta
    expect(previstaEm(s, '2026-12-09')).toBe(true);
    expect(previstaEm(s, '2026-12-10')).toBe(false);
  });
  it('quinzenal pula uma semana', () => {
    const q = t({ frequency: 'biweekly', weekdays: [1], start_date: '2026-12-07' });
    expect(previstaEm(q, '2026-12-07')).toBe(true);
    expect(previstaEm(q, '2026-12-14')).toBe(false);
    expect(previstaEm(q, '2026-12-21')).toBe(true);
  });
  it('mensal no dia 31 cai no último dia do mês curto', () => {
    const m = t({ frequency: 'monthly', start_date: '2026-01-31' });
    expect(previstaEm(m, '2026-02-28')).toBe(true);
    expect(previstaEm(m, '2026-03-31')).toBe(true);
    expect(previstaEm(m, '2026-03-30')).toBe(false);
  });
  it('trimestral e anual', () => {
    expect(previstaEm(t({ frequency: 'quarterly', start_date: '2026-01-15' }), '2026-04-15')).toBe(true);
    expect(previstaEm(t({ frequency: 'quarterly', start_date: '2026-01-15' }), '2026-02-15')).toBe(false);
    expect(previstaEm(t({ frequency: 'yearly', start_date: '2026-03-01' }), '2027-03-01')).toBe(true);
  });
  it('uma vez só no dia', () => {
    expect(previstaEm(t({ frequency: 'once', start_date: '2026-12-05' }), '2026-12-05')).toBe(true);
    expect(previstaEm(t({ frequency: 'once', start_date: '2026-12-05' }), '2026-12-06')).toBe(false);
  });
});

describe('atrasadas', () => {
  it('agrupa os dias em aberto da mesma tarefa e ignora os já feitos ou dispensados', () => {
    const regs = indexar([reg({ due_date: '2026-12-02' }), reg({ due_date: '2026-12-03', status: 'skipped' })]);
    const a = atrasadas([t({})], '2026-12-05', regs, semFerias);
    expect(a).toHaveLength(1);
    expect(a[0].datas).toEqual(['2026-12-01', '2026-12-04']);
  });
  it('o dia de hoje ainda não é atraso', () => {
    expect(atrasadas([t({ start_date: '2026-12-05' })], '2026-12-05', indexar([]), semFerias)).toEqual([]);
  });
  it('férias não contam como atraso', () => {
    const a = atrasadas([t({})], '2026-12-05', indexar([]), { inicio: '2026-12-02', fim: '2026-12-04' });
    expect(a[0].datas).toEqual(['2026-12-01']);
  });
  it('olha no máximo 30 dias para trás', () => {
    const a = atrasadas([t({ start_date: '2026-01-01' })], '2026-12-31', indexar([]), semFerias);
    expect(a[0].datas).toHaveLength(30);
  });
});

describe('doDia', () => {
  it('mostra feitas e por fazer; nas férias, nada', () => {
    const regs = indexar([reg({ due_date: '2026-12-10' })]);
    const itens = doDia([t({}), t({ id: 'b', frequency: 'weekly', weekdays: [0] })], '2026-12-10', regs, semFerias);
    expect(itens.map((i) => [i.tarefa.id, !!i.registro])).toEqual([['a', true]]);
    expect(doDia([t({})], '2026-12-10', regs, { inicio: '2026-12-09', fim: '2026-12-11' })).toEqual([]);
  });
});

describe('noPrazo e estatísticas', () => {
  it('no prazo é no próprio dia', () => {
    expect(noPrazo('2026-12-10', '2026-12-10')).toBe(true);
    expect(noPrazo('2026-12-10', '2026-12-11')).toBe(false);
  });
  it('conta concluídas, % no prazo, mais popular e por cômodo', () => {
    const tarefas = [t({}), t({ id: 'b', name: 'Lavar banheiro', room: 'banheiro' })];
    const regs = [
      reg({ due_date: '2026-12-07' }), reg({ due_date: '2026-12-08', on_time: false }),
      reg({ task_id: 'b', due_date: '2026-12-08', done_by: 'u2' }),
      reg({ due_date: '2026-12-09', status: 'skipped' }),
      reg({ due_date: '2026-11-30' }),
    ];
    const e = estatisticas(tarefas, regs, '2026-12-07', '2026-12-13');
    expect(e.concluidas).toBe(3);
    expect(e.noPrazoPct).toBe(67);
    expect(e.maisPopular).toEqual({ nome: 'Limpar fogão', vezes: 2 });
    expect(e.porDia).toHaveLength(7);
    expect(e.porComodo[0]).toEqual({ comodo: 'cozinha', total: 2 });
    expect(e.porPessoa).toEqual([{ pessoa: 'u1', total: 2 }, { pessoa: 'u2', total: 1 }]);
  });
  it('sem dados, zero e sem mais popular', () => {
    const e = estatisticas([], [], '2026-12-07', '2026-12-13');
    expect(e).toMatchObject({ concluidas: 0, noPrazoPct: 0, maisPopular: null });
  });
});

describe('controle de tempo', () => {
  it('cronômetro correndo num dia passado continua atrasado', () => {
    const regs = indexar([reg({ due_date: '2026-12-04', status: 'doing', started_at: '2026-12-04T10:00:00Z' })]);
    expect(atrasadas([t({ start_date: '2026-12-04' })], '2026-12-05', regs, semFerias)[0].datas).toEqual(['2026-12-04']);
  });
  it('relógio e duração em texto', () => {
    expect(relogio(75)).toBe('1:15');
    expect(relogio(3725)).toBe('1:02:05');
    expect(duracao(30)).toBe('30 s');
    expect(duracao(90)).toBe('1 min 30 s');
    expect(duracao(600)).toBe('10 min');
    expect(duracao(3900)).toBe('1 h 5 min');
    expect(duracao(7200)).toBe('2 h');
  });
  it('segundos desde o início, nunca negativo', () => {
    expect(segundosDesde('2026-12-10T10:00:00Z', new Date('2026-12-10T10:15:30Z'))).toBe(930);
    expect(segundosDesde('2026-12-10T10:00:00Z', new Date('2026-12-10T09:00:00Z'))).toBe(0);
  });
  it('estatística soma só as concluídas cronometradas', () => {
    const regs = [
      reg({ due_date: '2026-12-07', duration_seconds: 600 }), reg({ due_date: '2026-12-08', duration_seconds: 1200 }),
      reg({ due_date: '2026-12-09' }), reg({ due_date: '2026-12-10', status: 'doing', duration_seconds: null }),
    ];
    const e = estatisticas([t({})], regs, '2026-12-07', '2026-12-13');
    expect(e.concluidas).toBe(3);
    expect(e.tempoTotal).toBe(1800);
    expect(e.tempoMedio).toBe(900);
    expect(e.porTarefaTempo).toEqual([{ nome: 'Limpar fogão', vezes: 2, medio: 900 }]);
  });
});

describe('média da semana', () => {
  it('usa só os últimos 7 dias com tempo', () => {
    const m = mediasDaSemana([
      reg({ due_date: '2026-12-10', duration_seconds: 600 }),
      reg({ due_date: '2026-12-12', duration_seconds: 1200 }),
      reg({ due_date: '2026-12-13' }),
      reg({ due_date: '2026-12-01', duration_seconds: 9999 }),
    ], '2026-12-13');
    expect(m.get('a')).toEqual({ medio: 900, vezes: 2 });
  });
});

describe('acompanhamento', () => {
  it('compara previsto com feito e acha pendências', async () => {
    const { acompanhamento } = await import('./regras');
    const t = { id: 'a', room: 'cozinha', name: 'Lavar louça', frequency: 'daily' as const, weekdays: [], start_date: '2026-12-01', reminder_time: null, assignee: null, catalog_key: null };
    const regs = [
      { task_id: 'a', due_date: '2026-12-01', status: 'done' as const, done_at: '', done_by: null, on_time: true, duration_seconds: 600 },
      { task_id: 'a', due_date: '2026-12-02', status: 'skipped' as const, done_at: '', done_by: null, on_time: false },
    ];
    const a = acompanhamento([t], regs, '2026-12-01', '2026-12-05', '2026-12-04', { inicio: null, fim: null });
    expect([a.previstas, a.feitas, a.dispensadas, a.pendentes, a.taxa]).toEqual([4, 1, 1, 1, 25]);
    expect(a.porTarefa[0].celulas).toEqual(['feita', 'dispensada', 'pendente', 'hoje', 'futura']);
    expect(a.porDia[0].segundos).toBe(600);
  });
});

describe('montar cronograma', () => {
  it('diárias todo dia, 1 ou 2 cômodos por dia e mais cômodos onde há mais tempo', async () => {
    const { montarCronograma, RESPOSTAS_INICIAIS } = await import('./cronograma');
    const r = { ...RESPOSTAS_INICIAIS, quartos: 2, banheiros: 2, tempo: [0, 200, 200, 200, 200, 200, 400] };
    const c = montarCronograma(r, '2026-12-28');
    expect(c.itens.filter((i) => i.tarefa.frequency === 'daily').length).toBeGreaterThan(8);
    expect(c.porDia[0].lugares).toEqual([]); // domingo sem tempo
    for (const d of c.porDia) expect(d.lugares.length).toBeLessThanOrEqual(2);
    for (const d of c.porDia) if (d.livre >= c.minutosDiarios) expect(d.minutos).toBeLessThanOrEqual(d.livre);
    expect(c.porDia[6].lugares.length).toBeGreaterThanOrEqual(1);
    expect(new Set(c.itens.map((i) => i.tarefa.catalog_key)).size).toBe(c.itens.length);
    for (const i of c.itens) expect(i.tarefa.start_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('dicas do acompanhamento', () => {
  it('aponta tarefa deixada de lado e cômodo que levou mais tempo', async () => {
    const { acompanhamento } = await import('./regras');
    const { dicasDoPeriodo } = await import('./dicas');
    const T = (id: string, name: string, room: string, key: string) => ({ id, name, room, frequency: 'daily' as const, weekdays: [], start_date: '2026-12-21', reminder_time: null, assignee: null, catalog_key: key });
    const ts = [T('a', 'Dobrar roupas', 'lavanderia', 'r47'), T('b', 'Limpar vaso sanitário', 'banheiro', 'r19')];
    const regs = ['2026-12-21', '2026-12-22', '2026-12-23'].map((d) => ({ task_id: 'b', due_date: d, status: 'done' as const, done_at: '', done_by: null, on_time: true, duration_seconds: 25 * 60 }));
    const a = acompanhamento(ts, regs, '2026-12-21', '2026-12-27', '2026-12-28', { inicio: null, fim: null });
    const d = dicasDoPeriodo(a, ts, regs, '2026-12-21', '2026-12-27');
    expect(d.some((x) => x.titulo === 'Tarefas que você tem deixado de fazer' && x.texto.includes('Dobrar roupas'))).toBe(true);
    expect(d.some((x) => x.titulo.includes('Banheiro'))).toBe(true);
  });
});
