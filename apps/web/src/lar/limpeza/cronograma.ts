/**
 * Monta o cronograma da casa a partir das respostas do questionário.
 * - Diárias: todo dia.
 * - Semanais: agrupadas por cômodo; cada dia recebe 1 ou 2 cômodos (3 só se faltar dia),
 *   e os dias com mais tempo livre recebem mais.
 * - Quinzenais: no mesmo dia do cômodo, a cada 2 semanas.
 * - Mensais, trimestrais, semestrais e anuais: espalhadas pelas semanas, nos dias com mais tempo.
 * - Roupa ("por carga"): nos dias de lavar roupa.
 */
import { ROTINA, type LinhaRotina } from './rotinaCatalogo';
import { diaDaSemana, somaDias, type Frequencia, type Tarefa } from './regras';

export interface Respostas {
  comodos: Record<'cozinha' | 'sala' | 'lavanderia' | 'externa', boolean>;
  quartos: number;            // 0 a 5
  banheiros: number;          // 0 a 4
  tempo: number[];            // minutos livres por dia, 0 = domingo
  diasRoupa: number[];        // dias de lavar roupa
  cachorro: boolean;
  gato: boolean;
  administracao: boolean;     // contas, compras, cardápio
  diariasDesligadas: number[]; // ids do catálogo que a pessoa tirou
}

export const RESPOSTAS_INICIAIS: Respostas = {
  comodos: { cozinha: true, sala: true, lavanderia: true, externa: false },
  quartos: 1, banheiros: 1,
  tempo: [120, 60, 60, 60, 60, 60, 180],
  diasRoupa: [6],
  cachorro: false, gato: false, administracao: true,
  // começa só com as diárias de prioridade alta (sem preparar refeições) (a pessoa pode ligar)
  diariasDesligadas: ROTINA.filter((l) => l[5] === 'd' && (l[4] < 3 || l[3].startsWith('Preparar'))).map((l) => l[0]),
};

export type NovaTarefa = Omit<Tarefa, 'id'>;
export interface Item { tarefa: NovaTarefa; minutos: number; lugar: string }
export interface Cronograma {
  itens: Item[];
  porDia: { dia: number; lugares: string[]; minutos: number; livre: number }[];
  minutosDiarios: number;
  espacadas: number;          // tarefas que ficaram quinzenais ou mensais para caber no tempo
}

/** Instâncias de cada ambiente: "Banheiro 1", "Banheiro 2"... */
interface Lugar { room: string; nome: string; sufixo: string }
const lugaresDe = (room: string, n: number, nome: string): Lugar[] =>
  Array.from({ length: n }, (_, i) => ({ room, nome: n > 1 ? `${nome} ${i + 1}` : nome, sufixo: n > 1 ? ` (${nome} ${i + 1})` : '' }));

const LAVAR = /^(Separar roupas sujas|Colocar roupas na máquina|Estender roupas|Recolher roupas secas|Dobrar roupas|Guardar roupas)$/;
/** Tarefas de roupa que vão para o dia de lavar; as outras (organizar, limpar a máquina) viram mensais. */
const ROUPA_DIA = /^(Separar roupas brancas|Separar roupas coloridas|Verificar bolsos|Colocar roupas na máquina|Estender roupas|Recolher roupas|Dobrar roupas|Guardar roupas)$/;
const PET_DIARIA = /^(Alimentar animais|Trocar água|Recolher fezes|Limpar caixa de areia)$/;
const PET_MENSAL = /^(Dar banho|Comprar produtos)/;
const PET_ANUAL = /^(Agendar vacinação|Agendar consulta)/;
const SO_GATO = /areia/i;
const SO_CACHORRO = /fezes|Dar banho/i;

/** Tarefas diárias que entram, para a pessoa poder tirar algumas no questionário. */
export function diariasPossiveis(r: Respostas): LinhaRotina[] {
  return ROTINA.filter((l) => l[5] === 'd' && temAmbiente(l[2], r) && !(r.diasRoupa.length && l[2] === 'lavanderia' && LAVAR.test(l[3]))
    && !(l[3] === 'Recolher sujeiras de animais' && !r.cachorro && !r.gato));
}

function temAmbiente(amb: string, r: Respostas): boolean {
  if (amb === 'quarto') return r.quartos > 0;
  if (amb === 'banheiro') return r.banheiros > 0;
  if (amb === 'quarto_sala') return r.quartos > 0 || r.comodos.sala;
  if (amb === 'pets') return r.cachorro || r.gato;
  if (amb === 'casa') return true;
  return !!r.comodos[amb as keyof Respostas['comodos']];
}

function instancias(amb: string, r: Respostas): Lugar[] {
  switch (amb) {
    case 'quarto': return lugaresDe('quarto', r.quartos, 'Quarto');
    case 'banheiro': return lugaresDe('banheiro', r.banheiros, 'Banheiro');
    case 'quarto_sala': return [...lugaresDe('quarto', r.quartos, 'Quarto'), ...(r.comodos.sala ? lugaresDe('sala', 1, 'Sala') : [])];
    case 'cozinha': return lugaresDe('cozinha', 1, 'Cozinha');
    case 'sala': return lugaresDe('sala', 1, 'Sala');
    case 'lavanderia': return lugaresDe('lavanderia', 1, 'Área de serviço');
    case 'externa': return lugaresDe('externa', 1, 'Área externa');
    case 'pets': return lugaresDe('pets', 1, 'Pets');
    default: return lugaresDe('casa', 1, 'Casa');
  }
}

/** Próxima data (a partir de hoje) que cai no dia da semana, somando `semanas`. */
const proxima = (hoje: string, dia: number, semanas = 0) => somaDias(hoje, ((dia - diaDaSemana(hoje) + 7) % 7) + semanas * 7);

export function montarCronograma(r: Respostas, hoje: string): Cronograma {
  const itens: Item[] = [];
  const add = (l: LinhaRotina, lugar: Lugar, frequency: Frequencia, weekdays: number[], start: string) => itens.push({
    minutos: l[6], lugar: lugar.nome,
    tarefa: { room: lugar.room, name: l[3] + lugar.sufixo, frequency, weekdays, start_date: start, reminder_time: null, assignee: null, catalog_key: `r${l[0]}${lugar.sufixo ? `#${lugar.nome}` : ''}` },
  });
  const pets = (l: LinhaRotina) => l[2] !== 'pets' || ((r.gato || !SO_GATO.test(l[3])) && (r.cachorro || !SO_CACHORRO.test(l[3])));

  // 1) diárias
  const desligadas = new Set(r.diariasDesligadas);
  let minutosDiarios = 0;
  for (const l of diariasPossiveis(r)) {
    if (desligadas.has(l[0])) continue;
    for (const lug of instancias(l[2], r)) { add(l, lug, 'daily', [], hoje); minutosDiarios += l[6]; }
  }
  for (const l of ROTINA.filter((x) => x[2] === 'pets' && x[5] === 'p' && PET_DIARIA.test(x[3]) && temAmbiente('pets', r) && pets(x))) {
    if (desligadas.has(l[0])) continue;
    add(l, instancias('pets', r)[0], 'daily', [], hoje); minutosDiarios += l[6];
  }

  // 2) semanais agrupadas por lugar
  const grupos = new Map<string, { lugar: Lugar; linhas: LinhaRotina[]; minutos: number }>();
  const noGrupo = (l: LinhaRotina, lug: Lugar) => {
    const g = grupos.get(lug.nome) ?? { lugar: lug, linhas: [], minutos: 0 };
    g.linhas.push(l); g.minutos += l[6]; grupos.set(lug.nome, g);
  };
  for (const l of ROTINA) {
    if (!temAmbiente(l[2], r) || !pets(l)) continue;
    const semanal = l[5] === 's' && (l[1] !== 'Administração' || r.administracao);
    const petSemanal = l[2] === 'pets' && l[5] === 'p' && !PET_DIARIA.test(l[3]) && !PET_MENSAL.test(l[3]) && !PET_ANUAL.test(l[3]);
    if (semanal || petSemanal) for (const lug of instancias(l[2], r)) noGrupo(l, lug);
  }

  const dias = [0, 1, 2, 3, 4, 5, 6].map((dia) => ({ dia, lugares: [] as string[], minutos: minutosDiarios, livre: r.tempo[dia] }));
  // roupa nos dias de lavar (entra antes, para os cômodos irem para os outros dias)
  if (r.diasRoupa.length) {
    for (const l of ROTINA.filter((x) => x[5] === 'c' && ROUPA_DIA.test(x[3]))) {
      add(l, { room: 'lavanderia', nome: 'Lavanderia', sufixo: '' }, 'weekly', [...r.diasRoupa], proxima(hoje, r.diasRoupa[0]));
      for (const d of r.diasRoupa) dias[d].minutos += l[6];
    }
  }

  // Semanais: cada cômodo vai inteiro para o dia com mais tempo sobrando (no máximo 2 cômodos por dia).
  // O que não cabe no tempo do dia vai para outro dia; se não couber em nenhum, a tarefa fica
  // a cada 2 semanas, e depois mensal. Assim nenhum dia passa do tempo que a pessoa disse ter.
  const comTempo = dias.filter((d) => r.tempo[d.dia] > 0);
  const candidatos = comTempo.length ? comTempo : dias;
  const sobra = (d: typeof dias[number]) => d.livre - d.minutos;
  const melhor = (ok: (d: typeof dias[number]) => boolean) => candidatos.filter(ok).sort((x, y) => sobra(y) - sobra(x))[0];
  const marca = (d: typeof dias[number], nome: string) => { if (!d.lugares.includes(nome)) d.lugares.push(nome); };
  const diaDoLugar = new Map<string, number>();
  let espacadas = 0;
  const encaixa = (l: LinhaRotina, lug: Lugar, base?: typeof dias[number]) => {
    const custo = l[6];
    const cabe = (c: number) => (d: typeof dias[number]) => sobra(d) >= c && (d.lugares.includes(lug.nome) || d.lugares.length < 2);
    let d = base && cabe(custo)(base) ? base : melhor(cabe(custo));
    if (d) { d.minutos += custo; marca(d, lug.nome); add(l, lug, 'weekly', [d.dia], proxima(hoje, d.dia)); return d; }
    d = melhor(cabe(custo / 2));
    if (d) { d.minutos += custo / 2; marca(d, lug.nome); espacadas++; add(l, lug, 'biweekly', [d.dia], proxima(hoje, d.dia)); return null; }
    d = melhor(() => true);
    espacadas++;
    add(l, lug, 'monthly', [], proxima(hoje, d.dia, espacadas % 4));
    return null;
  };
  for (const g of [...grupos.values()].sort((x, y) => y.minutos - x.minutos)) {
    let base = melhor((d) => d.lugares.length < 2) ?? melhor(() => true);
    for (const l of [...g.linhas].sort((x, y) => y[4] - x[4] || x[6] - y[6])) {
      const d = encaixa(l, g.lugar, base);
      if (d) { base = d; if (!diaDoLugar.has(g.lugar.nome)) diaDoLugar.set(g.lugar.nome, d.dia); }
    }
  }

  // quinzenais: no dia do cômodo se couber (contam meia semana)
  const ordemTempo = [...candidatos].sort((x, y) => r.tempo[y.dia] - r.tempo[x.dia]).map((d) => d.dia);
  for (const l of ROTINA.filter((x) => x[5] === 'q' && temAmbiente(x[2], r))) {
    for (const lug of instancias(l[2], r)) {
      const pref = dias[diaDoLugar.get(lug.nome) ?? ordemTempo[0]];
      const d = sobra(pref) >= l[6] / 2 ? pref : melhor((x) => sobra(x) >= l[6] / 2);
      if (d) { d.minutos += l[6] / 2; add(l, lug, 'biweekly', [d.dia], proxima(hoje, d.dia, 1)); }
      else { espacadas++; add(l, lug, 'monthly', [], proxima(hoje, pref.dia, espacadas % 4)); }
    }
  }

  // 5) mensais e mais espaçadas: espalhadas pelas semanas, nos dias com mais tempo
  let i = 0;
  const espalha = () => { const dia = ordemTempo[i % Math.min(2, ordemTempo.length)]; const sem = Math.floor(i / 2) % 4; i++; return proxima(hoje, dia, sem); };
  for (const l of ROTINA) {
    if (!temAmbiente(l[2], r) || !pets(l)) continue;
    const per = l[2] === 'pets' && l[5] === 'p' ? (PET_MENSAL.test(l[3]) ? 'm' : PET_ANUAL.test(l[3]) ? 'a' : null)
      : l[5] === 'c' ? (ROUPA_DIA.test(l[3]) ? null : 'm') : l[5];
    if (per === 'm') for (const lug of instancias(l[2], r)) add(l, lug, 'monthly', [], espalha());
    if (per === 't') for (const lug of instancias(l[2], r)) add(l, lug, 'quarterly', [], espalha());
    if (per === 'a') for (const lug of instancias(l[2], r)) add(l, lug, 'yearly', [], espalha());
    if (per === 'x') for (const lug of instancias(l[2], r)) {
      const s = espalha();
      add(l, lug, 'yearly', [], s);
      itens.push({ ...itens[itens.length - 1], tarefa: { ...itens[itens.length - 1].tarefa, start_date: somaDias(s, 182), catalog_key: `${itens[itens.length - 1].tarefa.catalog_key}~2` } });
    }
  }

  return { itens, porDia: dias.map((d) => ({ ...d, minutos: Math.round(d.minutos) })), minutosDiarios, espacadas };
}
