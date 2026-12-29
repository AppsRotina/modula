import { describe, expect, it } from 'vitest';
import { agoraNoFuso, avisoLista, avisoManha, avisoNoite, avisoTeste, previstaEm as previstaServidor, type TarefaAviso } from '../../../../supabase/functions/_shared/avisos';
import { previstaEm as previstaApp, somaDias, type Tarefa } from './limpeza/regras';

const t = (frequency: TarefaAviso['frequency'], weekdays: number[] = [], start_date = '2026-12-01'): TarefaAviso => ({ id: frequency + weekdays.join(), room: 'cozinha', name: `Tarefa ${frequency}`, frequency, weekdays, start_date });

describe('avisos no celular', () => {
  it('a regra do servidor é igual à da Limpeza em 120 dias', () => {
    const ts = [t('daily'), t('weekly', [1, 4]), t('biweekly', [2]), t('monthly', [], '2026-01-31'), t('quarterly'), t('yearly'), t('once', [], '2026-12-10')];
    for (const x of ts) for (let i = 0; i < 120; i++) {
      const d = somaDias('2026-12-01', i);
      expect(previstaServidor(x, d)).toBe(previstaApp({ ...x, reminder_time: null, assignee: null, catalog_key: null } as Tarefa, d));
    }
  });
  it('hora local de São Paulo', () => {
    expect(agoraNoFuso(new Date('2026-12-29T10:30:00Z'), 'America/Sao_Paulo')).toEqual({ dia: '2026-12-29', hora: 7 });
    expect(agoraNoFuso(new Date('2026-12-30T02:00:00Z'), 'America/Sao_Paulo')).toEqual({ dia: '2026-12-29', hora: 23 });
  });
  it('manhã: só o que falta, nada nas férias', () => {
    const ts = [t('daily'), t('weekly', [2])];
    expect(avisoManha(ts, new Set(), '2026-12-29', { inicio: null, fim: null })?.titulo).toBe('Hoje: 2 tarefas de limpeza');
    expect(avisoManha(ts, new Set([ts[0].id]), '2026-12-29', { inicio: null, fim: null })?.titulo).toBe('Hoje: 1 tarefa de limpeza');
    expect(avisoManha(ts, new Set(), '2026-12-29', { inicio: '2026-12-28', fim: '2027-01-02' })).toBeNull();
  });
  it('noite, lista e teste grátis', () => {
    expect(avisoNoite([{ meal: 'jantar', nome: 'Sopa' }, { meal: 'almoco', nome: 'Strogonoff' }], '2026-12-30')?.texto).toBe('Almoço: Strogonoff · Jantar: Sopa');
    expect(avisoNoite([], '2026-12-30')).toBeNull();
    expect(avisoLista([{ name: 'Leite', quem: 'Pedro' }, { name: 'Pão', quem: 'Pedro' }])?.titulo).toBe('Pedro colocou 2 itens na lista');
    const agora = new Date('2026-12-29T12:00:00Z');
    expect(avisoTeste('2026-12-31T10:00:00Z', 'trial', agora)?.titulo).toBe('Seu teste grátis acaba em 2 dias');
    expect(avisoTeste('2027-01-05T10:00:00Z', 'trial', agora)).toBeNull();
    expect(avisoTeste('2026-12-31T10:00:00Z', 'active', agora)).toBeNull();
  });
});
