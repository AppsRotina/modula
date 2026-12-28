/**
 * Dados da Limpeza da casa ativa: tarefas, registros e membros.
 * Quando outra pessoa da casa conclui ou muda algo, a tela atualiza sozinha (Supabase Realtime).
 */
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useOrg } from '../../org/OrgProvider';
import { hojeLocal, noPrazo, segundosDesde, somaDias, type Registro, type Tarefa } from './regras';

export interface Membro { user_id: string; display_name: string }

/** Quanto do histórico a tela Hoje carrega (atrasos olham 30 dias; o resto serve à faixa de dias). */
const HISTORICO_DIAS = 70;

export function useLimpeza() {
  const org = useOrg();
  const casa = org.activeOrgId;
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [membros, setMembros] = useState<Membro[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    if (!casa) return;
    const desde = somaDias(hojeLocal(), -HISTORICO_DIAS);
    const [t, r, m] = await Promise.all([
      supabase.from('cleaning_tasks').select('id, room, name, frequency, weekdays, start_date, reminder_time, assignee, catalog_key').eq('organization_id', casa).order('created_at'),
      supabase.from('cleaning_occurrences').select('task_id, due_date, status, done_at, done_by, on_time, started_at, duration_seconds').eq('organization_id', casa).gte('due_date', desde),
      supabase.rpc('lar_house_members', { _organization_id: casa }),
    ]);
    if (t.error || r.error) setErro('Não foi possível carregar as tarefas. Confira a internet e tente de novo.');
    else setErro('');
    setTarefas(((t.data ?? []) as Tarefa[]).map((x) => ({ ...x, reminder_time: x.reminder_time?.slice(0, 5) ?? null })));
    setRegistros((r.data ?? []) as Registro[]);
    setMembros((m.data ?? []) as Membro[]);
    setCarregando(false);
  }, [casa]);

  useEffect(() => {
    setCarregando(true);
    carregar();
    if (!casa) return;
    // Tempo real usa WebSocket. Alguns navegadores bloqueiam (Safari com proteção avançada / Modo de Isolamento).
    // Nesse caso o app segue funcionando e atualiza a cada 20 s e ao voltar para a tela.
    let canal: ReturnType<typeof supabase.channel> | null = null;
    try {
      canal = supabase.channel(`limpeza-${casa}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'cleaning_tasks', filter: `organization_id=eq.${casa}` }, () => carregar())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'cleaning_occurrences', filter: `organization_id=eq.${casa}` }, () => carregar())
        .subscribe();
    } catch (e) {
      console.warn('tempo real indisponível', e);
      canal = null;
    }
    const aoVoltar = () => { if (document.visibilityState === 'visible') carregar(); };
    document.addEventListener('visibilitychange', aoVoltar);
    const intervalo = canal ? null : setInterval(carregar, 20000);
    return () => {
      document.removeEventListener('visibilitychange', aoVoltar);
      if (intervalo) clearInterval(intervalo);
      if (canal) { try { supabase.removeChannel(canal); } catch { /* sem tempo real */ } }
    };
  }, [casa, carregar]);

  /** Conclui (ou dispensa) os dias informados de uma tarefa. */
  const registrar = useCallback(async (taskId: string, datas: string[], status: 'done' | 'skipped') => {
    if (!casa || !datas.length) return;
    const hoje = hojeLocal();
    const agora = new Date();
    // se o cronômetro estava correndo, o fim é agora e a duração fica guardada
    const linhas = datas.map((d) => {
      const rodando = registros.find((x) => x.task_id === taskId && x.due_date === d && x.status === 'doing' && x.started_at);
      return {
        organization_id: casa, task_id: taskId, due_date: d, status, on_time: status === 'done' && noPrazo(d, hoje),
        done_at: agora.toISOString(), started_at: rodando?.started_at ?? null,
        duration_seconds: status === 'done' && rodando ? segundosDesde(rodando.started_at!, agora) : null,
      };
    });
    // mostra na hora; o banco confirma em seguida
    setRegistros((rs) => [...rs.filter((x) => !(x.task_id === taskId && datas.includes(x.due_date))),
      ...linhas.map((l) => ({ task_id: taskId, due_date: l.due_date, status, done_at: l.done_at, done_by: null, on_time: l.on_time, started_at: l.started_at, duration_seconds: l.duration_seconds }))]);
    const r = await supabase.from('cleaning_occurrences').upsert(linhas, { onConflict: 'task_id,due_date' });
    if (r.error) setErro('Não foi possível salvar. Tente de novo.');
    carregar();
  }, [casa, carregar, registros]);

  /** Iniciar: o cronômetro começa agora e fica salvo (continua correndo mesmo se fechar o app). */
  const iniciar = useCallback(async (taskId: string, data: string) => {
    if (!casa) return;
    const agora = new Date().toISOString();
    setRegistros((rs) => [...rs.filter((x) => !(x.task_id === taskId && x.due_date === data)),
      { task_id: taskId, due_date: data, status: 'doing', done_at: agora, done_by: null, on_time: false, started_at: agora, duration_seconds: null }]);
    const r = await supabase.from('cleaning_occurrences').upsert(
      { organization_id: casa, task_id: taskId, due_date: data, status: 'doing', started_at: agora, done_at: agora, on_time: false, duration_seconds: null },
      { onConflict: 'task_id,due_date' });
    if (r.error) setErro(`Não foi possível iniciar. Detalhe: ${r.error.message}`);
    carregar();
  }, [casa, carregar]);

  /** Corrige à mão quanto tempo a tarefa levou (null apaga o tempo). */
  const ajustarTempo = useCallback(async (taskId: string, data: string, segundos: number | null) => {
    setRegistros((rs) => rs.map((x) => (x.task_id === taskId && x.due_date === data ? { ...x, duration_seconds: segundos } : x)));
    const r = await supabase.from('cleaning_occurrences').update({ duration_seconds: segundos }).eq('task_id', taskId).eq('due_date', data);
    if (r.error) setErro(`Não foi possível salvar o tempo. Detalhe: ${r.error.message}`);
    carregar();
  }, [carregar]);

  /** Desfaz um registro (desmarcar a tarefa do dia). */
  const desfazer = useCallback(async (taskId: string, data: string) => {
    setRegistros((rs) => rs.filter((x) => !(x.task_id === taskId && x.due_date === data)));
    await supabase.from('cleaning_occurrences').delete().eq('task_id', taskId).eq('due_date', data);
    carregar();
  }, [carregar]);

  const salvarTarefa = useCallback(async (t: Omit<Tarefa, 'id'> & { id?: string }) => {
    if (!casa) return 'Nenhuma casa ativa.';
    const linha = { ...t, organization_id: casa, reminder_time: t.reminder_time || null, assignee: t.assignee || null };
    const r = t.id
      ? await supabase.from('cleaning_tasks').update(linha).eq('id', t.id)
      : await supabase.from('cleaning_tasks').insert(linha);
    if (r.error) { console.error('salvar tarefa', r.error); return `Não foi possível salvar a tarefa. Detalhe: ${r.error.message}`; }
    await carregar();
    return null;
  }, [casa, carregar]);

  /** Cria várias tarefas de uma vez (cronograma montado pelo questionário). */
  const criarVarias = useCallback(async (ts: Omit<Tarefa, 'id'>[]) => {
    if (!casa) return 'Nenhuma casa ativa.';
    for (let i = 0; i < ts.length; i += 100) {
      const r = await supabase.from('cleaning_tasks').insert(ts.slice(i, i + 100).map((t) => ({ ...t, organization_id: casa })));
      if (r.error) { console.error('criar tarefas', r.error); await carregar(); return `Não foi possível criar as tarefas. Detalhe: ${r.error.message}`; }
    }
    await carregar();
    return null;
  }, [casa, carregar]);

  const removerTarefa = useCallback(async (id: string) => {
    const r = await supabase.from('cleaning_tasks').delete().eq('id', id);
    await carregar();
    return r.error ? 'Não foi possível remover. Tente de novo.' : null;
  }, [carregar]);

  return { casa, tarefas, registros, membros, carregando, erro, registrar, iniciar, ajustarTempo, desfazer, salvarTarefa, criarVarias, removerTarefa, recarregar: carregar };
}

/** Registros de um período qualquer (estatísticas). */
export async function registrosDoPeriodo(casa: string, de: string, ate: string): Promise<Registro[]> {
  const r = await supabase.from('cleaning_occurrences').select('task_id, due_date, status, done_at, done_by, on_time, started_at, duration_seconds')
    .eq('organization_id', casa).gte('due_date', de).lte('due_date', ate);
  return (r.data ?? []) as Registro[];
}

export const iniciais = (nome: string) => nome.split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('');
