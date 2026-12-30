/** Perfil → Avisos no celular: ligar, escolher quais avisos e os horários, mandar um teste. */
import { useEffect, useState } from 'react';
import { useOrg } from '../org/OrgProvider';
import { Botao } from '../lib/ui';
import { carregarInscricao, desligarAvisos, ehIphoneNoNavegador, enviarTeste, ligarAvisos, salvarEscolhas, suportaAvisos, type Escolhas, type Inscricao } from '../lib/avisos';

const TIPOS: { k: keyof Escolhas; nome: string; quando: string }[] = [
  { k: 'manha', nome: 'Tarefas do dia', quando: 'de manhã, só se tiver tarefa' },
  { k: 'noite', nome: 'Cardápio de amanhã', quando: 'à noite' },
  { k: 'lista', nome: 'Itens novos na lista', quando: 'quando alguém da casa adiciona' },
  { k: 'teste', nome: 'Fim do teste grátis', quando: '2 dias antes' },
];
const HORAS = Array.from({ length: 24 }, (_, h) => h);

export function Avisos({ onAviso }: { onAviso: (m: string) => void }) {
  const org = useOrg();
  const [ins, setIns] = useState<Inscricao | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => { carregarInscricao().then(setIns).catch(() => undefined).finally(() => setCarregando(false)); }, []);

  if (ehIphoneNoNavegador()) return <p className="lar-dica lar-avisos__nota">No iPhone, os avisos só funcionam com o Lar Planejado instalado: no Safari, toque em Compartilhar → <b>Adicionar à Tela de Início</b> e abra pelo ícone.</p>;
  if (!suportaAvisos()) return <p className="lar-dica lar-avisos__nota">Este aparelho ou navegador não recebe avisos. No Android, use o Chrome com o app instalado.</p>;
  if (carregando) return <p className="lar-dica lar-avisos__nota">Carregando…</p>;

  const rodar = async (f: () => Promise<void>) => { setErro(''); setOcupado(true); try { await f(); } catch (e) { setErro((e as Error).message); } finally { setOcupado(false); } };
  const mudar = (m: Partial<Inscricao>) => { if (!ins) return; const novo = { ...ins, ...m }; setIns(novo); rodar(() => salvarEscolhas(ins.id, m)); };

  if (!ins) {
    return (
      <div className="lar-avisos">
        <p className="lar-dica">Receba no celular as tarefas do dia, o cardápio de amanhã e os itens novos da lista, mesmo com o app fechado.</p>
        <Botao variant="principal" disabled={ocupado || !org.activeOrgId} onClick={() => rodar(async () => { setIns(await ligarAvisos(org.activeOrgId!)); onAviso('Avisos ligados neste celular.'); })}>{ocupado ? 'Ligando…' : 'Ligar avisos neste celular'}</Botao>
        {erro && <p className="estado estado--erro" role="alert">{erro}</p>}
      </div>
    );
  }

  return (
    <div className="lar-avisos">
      <ul className="lar-avisos__tipos">
        {TIPOS.map((t) => (
          <li key={t.k}>
            <label>
              <input type="checkbox" checked={!!ins.avisos[t.k]} onChange={(e) => mudar({ avisos: { ...ins.avisos, [t.k]: e.target.checked } })} />
              <span><b>{t.nome}</b><small>{t.quando}</small></span>
            </label>
            {t.k === 'manha' && ins.avisos.manha && <select aria-label="Horário das tarefas" value={ins.hora_manha} onChange={(e) => mudar({ hora_manha: Number(e.target.value) })}>{HORAS.map((h) => <option key={h} value={h}>{h}h</option>)}</select>}
            {t.k === 'noite' && ins.avisos.noite && <select aria-label="Horário do cardápio" value={ins.hora_noite} onChange={(e) => mudar({ hora_noite: Number(e.target.value) })}>{HORAS.map((h) => <option key={h} value={h}>{h}h</option>)}</select>}
          </li>
        ))}
      </ul>
      <div className="lar-avisos__acoes">
        <Botao disabled={ocupado} onClick={() => rodar(async () => { await enviarTeste(ins.endpoint); onAviso('Aviso de teste enviado. Ele chega em alguns segundos.'); })}>Mandar um aviso de teste</Botao>
        <button type="button" className="lar-link-perigo" disabled={ocupado} onClick={() => rodar(async () => { await desligarAvisos(); setIns(null); onAviso('Avisos desligados neste celular.'); })}>Desligar avisos</button>
      </div>
      {erro && <p className="estado estado--erro" role="alert">{erro}</p>}
    </div>
  );
}
