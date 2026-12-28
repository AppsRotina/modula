/** Questionário que monta o cronograma da casa: cômodos, tempo por dia, roupa, diárias e prévia. */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Minus, Plus } from 'lucide-react';
import { Botao } from '../../lib/ui';
import { corComodo, nomeComodo } from './catalogo';
import { diariasPossiveis, montarCronograma, RESPOSTAS_INICIAIS, type Respostas } from './cronograma';
import { duracao, hojeLocal } from './regras';
import type { Limpeza } from './LimpezaPage';

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const TEMPOS: [number, string][] = [[0, 'Folga'], [30, '30 min'], [60, '1 h'], [120, '2 h'], [180, '3 h+']];
const PASSOS = ['Sua casa', 'Seu tempo', 'Roupas', 'Todo dia', 'Seu cronograma'];
const min = (m: number) => duracao(m * 60);

export function Montar({ l }: { l: Limpeza }) {
  const navigate = useNavigate();
  const [passo, setPasso] = useState(0);
  const [r, setR] = useState<Respostas>(RESPOSTAS_INICIAIS);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const hoje = hojeLocal();
  const set = <K extends keyof Respostas>(k: K, v: Respostas[K]) => setR((x) => ({ ...x, [k]: v }));

  const crono = useMemo(() => montarCronograma(r, hoje), [r, hoje]);
  const existentes = new Set(l.tarefas.map((t) => t.catalog_key));
  const novos = crono.itens.filter((i) => !existentes.has(i.tarefa.catalog_key));

  const criar = async () => {
    setSalvando(true); setErro('');
    const e = await l.criarVarias(novos.map((i) => i.tarefa));
    setSalvando(false);
    if (e) setErro(e); else navigate('/limpeza');
  };

  return (
    <div className="lar-montar">
      <div className="lar-rec__topo">
        <button type="button" className="lar-icone-btn" aria-label="Voltar" onClick={() => (passo ? setPasso(passo - 1) : navigate(-1))}><ArrowLeft size={22} aria-hidden /></button>
        <span className="lar-apoio">Passo {passo + 1} de {PASSOS.length}</span>
      </div>
      <div className="lar-montar__barra" aria-hidden><span style={{ width: `${((passo + 1) / PASSOS.length) * 100}%` }} /></div>
      <h1>{PASSOS[passo]}</h1>

      {passo === 0 && (
        <>
          <p className="lar-apoio">Quais cômodos a sua casa tem?</p>
          <div className="lar-chips">
            {(['cozinha', 'sala', 'lavanderia', 'externa'] as const).map((k) => (
              <button key={k} type="button" className={`lar-chip${r.comodos[k] ? ' lar-chip--on' : ''}`} aria-pressed={r.comodos[k]}
                onClick={() => set('comodos', { ...r.comodos, [k]: !r.comodos[k] })}>
                {r.comodos[k] && <Check size={16} aria-hidden />} {k === 'lavanderia' ? 'Área de serviço' : nomeComodo(k)}
              </button>
            ))}
          </div>
          <Contador rotulo="Quartos" valor={r.quartos} max={5} onMudar={(v) => set('quartos', v)} />
          <Contador rotulo="Banheiros" valor={r.banheiros} max={4} onMudar={(v) => set('banheiros', v)} />
          <p className="lar-apoio">Tem animais em casa?</p>
          <div className="lar-chips">
            <button type="button" className={`lar-chip${r.cachorro ? ' lar-chip--on' : ''}`} aria-pressed={r.cachorro} onClick={() => set('cachorro', !r.cachorro)}>Cachorro</button>
            <button type="button" className={`lar-chip${r.gato ? ' lar-chip--on' : ''}`} aria-pressed={r.gato} onClick={() => set('gato', !r.gato)}>Gato</button>
          </div>
          <label className="lar-montar__check">
            <input type="checkbox" checked={r.administracao} onChange={(e) => set('administracao', e.target.checked)} />
            Incluir tarefas de organização da casa (contas, compras, cardápio, estoque)
          </label>
        </>
      )}

      {passo === 1 && (
        <>
          <p className="lar-apoio">Quanto tempo você tem para a casa em cada dia? Nos dias com mais tempo, o app coloca mais cômodos.</p>
          {DIAS.map((nome, d) => (
            <div key={d} className="lar-montar__dia">
              <b>{nome}</b>
              <div className="lar-chips">
                {TEMPOS.map(([m, t]) => (
                  <button key={m} type="button" className={`lar-chip${r.tempo[d] === m ? ' lar-chip--on' : ''}`} aria-pressed={r.tempo[d] === m}
                    onClick={() => set('tempo', r.tempo.map((x, i) => (i === d ? m : x)))}>{t}</button>
                ))}
              </div>
            </div>
          ))}
        </>
      )}

      {passo === 2 && (
        <>
          <p className="lar-apoio">Em quais dias você lava roupa? As tarefas de separar, estender, recolher e dobrar vão para esses dias.</p>
          <div className="lar-chips">
            {CURTO.map((n, d) => (
              <button key={d} type="button" className={`lar-chip${r.diasRoupa.includes(d) ? ' lar-chip--on' : ''}`} aria-pressed={r.diasRoupa.includes(d)}
                onClick={() => set('diasRoupa', r.diasRoupa.includes(d) ? r.diasRoupa.filter((x) => x !== d) : [...r.diasRoupa, d].sort())}>{n}</button>
            ))}
          </div>
          <p className="lar-dica">Não marcou nenhum dia? As tarefas de roupa entram como tarefas do dia a dia da área de serviço.</p>
        </>
      )}

      {passo === 3 && <Diarias r={r} set={set} total={crono.minutosDiarios} />}

      {passo === 4 && (
        <>
          <p className="lar-apoio">Todo dia: <b>{min(crono.minutosDiarios)}</b> de tarefas diárias. Os cômodos de cada dia ficam assim:</p>
          <ul className="lar-montar__semana">
            {crono.porDia.map((d) => {
              const passa = d.livre > 0 && d.minutos > d.livre;
              return (
                <li key={d.dia} className={passa ? 'lar-montar__passa' : ''}>
                  <div><b>{DIAS[d.dia]}</b><small>{d.livre ? `você tem ${min(d.livre)}` : 'folga'}</small></div>
                  <div className="lar-montar__lugares">
                    {d.lugares.length ? d.lugares.map((x) => <span key={x} className="lar-montar__lugar">{x}</span>) : <span className="lar-dica">Só as diárias</span>}
                  </div>
                  <b className="lar-montar__min">{min(d.minutos)}</b>
                </li>
              );
            })}
          </ul>
          {crono.espacadas > 0 && (
            <p className='lar-aviso'>Para caber no seu tempo, <b>{crono.espacadas}</b> tarefas semanais ficaram a cada 2 semanas ou uma vez por mês. Quer fazer mais vezes? Aumente o tempo dos dias ou tire algumas tarefas diárias.</p>
          )}
          {crono.porDia.some((d) => d.livre > 0 && d.minutos > d.livre) && (
            <p className="lar-aviso">Em alguns dias só as tarefas de todo dia (e a roupa) já passam do tempo que você tem. Volte e tire algumas tarefas diárias ou aumente o tempo do dia.</p>
          )}
          <p className="lar-dica">Também entram as tarefas quinzenais (no dia do cômodo) e as mensais, trimestrais e anuais, espalhadas nos dias com mais tempo. Depois você pode editar ou apagar qualquer tarefa.</p>
          <p className="lar-apoio"><b>{novos.length}</b> tarefas serão criadas{crono.itens.length > novos.length ? ` (${crono.itens.length - novos.length} já estavam na sua rotina)` : ''}.</p>
          {erro && <p className="estado estado--erro" role="alert">{erro}</p>}
        </>
      )}

      <div className="lar-montar__acoes">
        {passo < PASSOS.length - 1
          ? <Botao variant="principal" disabled={passo === 0 && !Object.values(r.comodos).some(Boolean) && !r.quartos && !r.banheiros} onClick={() => setPasso(passo + 1)}>Continuar</Botao>
          : <Botao variant="principal" disabled={salvando || !novos.length} onClick={criar}>{salvando ? 'Criando...' : 'Criar meu cronograma'}</Botao>}
      </div>
    </div>
  );
}

function Contador({ rotulo, valor, max, onMudar }: { rotulo: string; valor: number; max: number; onMudar: (v: number) => void }) {
  return (
    <div className="lar-montar__cont">
      <span>{rotulo}</span>
      <button type="button" className="lar-icone-btn" aria-label={`Menos ${rotulo.toLowerCase()}`} disabled={valor <= 0} onClick={() => onMudar(valor - 1)}><Minus size={20} aria-hidden /></button>
      <b aria-live="polite">{valor}</b>
      <button type="button" className="lar-icone-btn" aria-label={`Mais ${rotulo.toLowerCase()}`} disabled={valor >= max} onClick={() => onMudar(valor + 1)}><Plus size={20} aria-hidden /></button>
    </div>
  );
}

function Diarias({ r, set, total }: { r: Respostas; set: <K extends keyof Respostas>(k: K, v: Respostas[K]) => void; total: number }) {
  const lista = diariasPossiveis(r);
  const off = new Set(r.diariasDesligadas);
  const grupos = new Map<string, typeof lista>();
  for (const x of lista) grupos.set(x[2], [...(grupos.get(x[2]) ?? []), x]);
  const vezes = (amb: string) => (amb === 'quarto' ? r.quartos : amb === 'banheiro' ? r.banheiros : 1);
  return (
    <>
      <p className="lar-apoio">Estas tarefas aparecem <b>todos os dias</b>. Desmarque o que você não faz. Total: <b>{min(total)}</b> por dia.</p>
      {[...grupos].map(([amb, ls]) => (
        <section key={amb} className="lar-grafico" style={{ borderLeft: `6px solid ${corComodo(amb)}` }}>
          <h2>{nomeComodo(amb === 'lavanderia' ? 'lavanderia' : amb)}{vezes(amb) > 1 ? ` (x${vezes(amb)})` : ''}</h2>
          {ls.map((x) => (
            <label key={x[0]} className="lar-montar__check">
              <input type="checkbox" checked={!off.has(x[0])}
                onChange={() => set('diariasDesligadas', off.has(x[0]) ? r.diariasDesligadas.filter((i) => i !== x[0]) : [...r.diariasDesligadas, x[0]])} />
              <span>{x[3]}</span><small>{x[6]} min</small>
            </label>
          ))}
        </section>
      ))}
    </>
  );
}
