/**
 * Dicas do acompanhamento: junta o tempo estimado (catálogo) com o que a pessoa fez de verdade
 * no período e diz o que pode melhorar, em frases simples.
 */
import { nomeComodo } from './catalogo';
import { diaDaSemana, duracao, type Acompanhamento, type Registro, type Tarefa } from './regras';
import { ROTINA } from './rotinaCatalogo';

export type TipoDica = 'parabens' | 'atencao' | 'tempo' | 'dia';
export interface Dica { tipo: TipoDica; titulo: string; texto: string }

const ESTIMADO = new Map(ROTINA.map((l) => [l[0], l[6]]));
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const em = (d: number) => `${d === 0 || d === 6 ? 'no' : 'na'} ${DIAS[d]}`;
const para = (d: number) => `${d === 0 || d === 6 ? 'o' : 'a'} ${DIAS[d]}`;

/** Minutos estimados da tarefa, quando ela veio do catálogo novo (chave "r12", "r12#Banheiro 2"...). */
export function estimadoDe(t: Pick<Tarefa, 'catalog_key'>): number | null {
  const m = t.catalog_key?.match(/^r(\d+)/);
  return m ? ESTIMADO.get(+m[1]) ?? null : null;
}

const min = (m: number) => duracao(Math.round(m) * 60);

export function dicasDoPeriodo(a: Acompanhamento, tarefas: Tarefa[], regs: Registro[], de: string, ate: string): Dica[] {
  const dicas: Dica[] = [];
  if (a.previstas === 0) return dicas;
  const porId = new Map(tarefas.map((t) => [t.id, t]));

  // 1) visão geral
  if (a.taxa >= 80) dicas.push({ tipo: 'parabens', titulo: `Muito bem: ${a.taxa}% feito`, texto: 'Você deu conta de quase tudo o que estava previsto. Continue assim!' });
  else if (a.taxa < 50 && a.previstas >= 5) {
    dicas.push({ tipo: 'atencao', titulo: `Só ${a.taxa}% do previsto foi feito`, texto: 'A rotina pode estar maior do que o tempo que você tem. Vale tirar ou espaçar algumas tarefas (por exemplo, de semanal para a cada 15 dias) na Biblioteca.' });
  }

  // 2) tarefas que mais ficaram para trás
  const deixadas = a.porTarefa.filter((t) => t.pendentes >= 2 || (t.previstas >= 2 && t.taxa < 50)).sort((x, y) => y.pendentes - x.pendentes).slice(0, 3);
  if (deixadas.length) {
    const nomes = deixadas.map((t) => `${t.nome} (ficou sem fazer ${t.pendentes} de ${t.previstas} vezes)`).join('; ');
    dicas.push({
      tipo: 'atencao', titulo: 'Tarefas que você tem deixado de fazer',
      texto: `${nomes}. Está faltando tempo para elas? Tente mudar para um dia mais tranquilo, dividir com alguém da casa ou deixar menos vezes por semana.`,
    });
  }

  // 3) dia em que mais e menos se consegue fazer
  const porSemana = [0, 1, 2, 3, 4, 5, 6].map((d) => ({ d, prev: 0, feitas: 0 }));
  for (const x of a.porDia) { const s = porSemana[diaDaSemana(x.data)]; s.prev += x.previstas; s.feitas += x.feitas; }
  const comPrev = porSemana.filter((s) => s.prev >= 2);
  if (comPrev.length >= 3) {
    const taxa = (s: typeof porSemana[number]) => s.feitas / s.prev;
    const pior = comPrev.reduce((x, y) => (taxa(y) < taxa(x) ? y : x));
    const melhor = comPrev.reduce((x, y) => (taxa(y) > taxa(x) ? y : x));
    if (taxa(melhor) - taxa(pior) >= 0.3) {
      dicas.push({
        tipo: 'dia', titulo: `${DIAS[pior.d][0].toUpperCase()}${DIAS[pior.d].slice(1)} é o dia mais difícil`,
        texto: `${em(pior.d)[0].toUpperCase()}${em(pior.d).slice(1)} você fez ${pior.feitas} de ${pior.prev} tarefas, e ${em(melhor.d)} fez ${melhor.feitas} de ${melhor.prev}. Que tal passar algumas tarefas para ${para(melhor.d)}?`,
      });
    }
  }

  // 4) tempo real x estimado, por cômodo e por tarefa (só o que foi cronometrado)
  const real = new Map<string, number>(); const est = new Map<string, number>();
  const porTarefa = new Map<string, { nome: string; real: number; est: number; vezes: number }>();
  for (const r of regs) {
    if (r.status !== 'done' || !r.duration_seconds || r.due_date < de || r.due_date > ate) continue;
    const t = porId.get(r.task_id); if (!t) continue;
    const e = estimadoDe(t); if (!e) continue;
    const m = r.duration_seconds / 60;
    real.set(t.room, (real.get(t.room) ?? 0) + m); est.set(t.room, (est.get(t.room) ?? 0) + e);
    const p = porTarefa.get(t.id) ?? { nome: t.name, real: 0, est: 0, vezes: 0 };
    p.real += m; p.est += e; p.vezes++; porTarefa.set(t.id, p);
  }
  const comodos = [...real].map(([room, r]) => ({ room, real: r, est: est.get(room)! })).filter((c) => c.real - c.est >= 15 && c.real >= c.est * 1.3)
    .sort((x, y) => (y.real - y.est) - (x.real - x.est));
  if (comodos[0]) {
    const c = comodos[0];
    dicas.push({
      tipo: 'tempo', titulo: `Você gastou mais tempo em ${nomeComodo(c.room)}`,
      texto: `Foram ${min(c.real)}, e o previsto era ${min(c.est)}. Pode ser bagunça acumulada: fazer um pouco todo dia costuma deixar a limpeza da semana mais rápida.`,
    });
  }
  const demoradas = [...porTarefa.values()].filter((p) => p.real >= p.est * 1.5 && p.real - p.est >= 10).sort((x, y) => (y.real - y.est) - (x.real - x.est)).slice(0, 2);
  for (const p of demoradas) {
    dicas.push({ tipo: 'tempo', titulo: `${p.nome} está levando mais tempo`, texto: `Em média ${min(p.real / p.vezes)} por vez (previsto: ${min(p.est / p.vezes)}). Separar os produtos antes de começar ajuda a ganhar tempo.` });
  }
  const rapidas = [...porTarefa.values()].filter((p) => p.vezes >= 2 && p.real <= p.est * 0.6);
  if (rapidas.length) {
    dicas.push({ tipo: 'parabens', titulo: 'Mais rápida que o previsto', texto: `${rapidas.slice(0, 3).map((p) => p.nome).join(', ')}: você já faz em menos tempo do que o estimado.` });
  }
  if (!real.size && a.feitas >= 3) {
    dicas.push({ tipo: 'tempo', titulo: 'Quer saber para onde vai o seu tempo?', texto: 'Use Iniciar e Concluir nas tarefas. Assim o app compara o seu tempo de verdade com o previsto e mostra onde dá para ganhar tempo.' });
  }
  return dicas;
}
