/**
 * Perfil e configurações do Lar, em grupos de lista simples:
 * Gerenciamento, Conta e Geral, com a versão do app no final.
 */
import { useState, type ComponentType, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight, CreditCard, Download, FileText, Home, KeyRound, LogOut, Palmtree,
  Share2, ShieldCheck, Trash2, UserPlus, Users,
} from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { useOrg } from '../org/OrgProvider';
import { supabase } from '../lib/supabase';
import { Botao, Campo } from '../lib/ui';
import { Avisos } from './Avisos';
import { SoNoPago } from '../lib/Premium';

type IconT = ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;
const VERSAO = '0.2.0';

function Linha({ icon: I, children, extra, to, onClick, perigo }: {
  icon: IconT; children: ReactNode; extra?: ReactNode; to?: string; onClick?: () => void; perigo?: boolean;
}) {
  const conteudo = (
    <>
      <span className="lar-linha__icone"><I size={22} aria-hidden /></span>
      <span className="lar-linha__texto">{children}</span>
      {extra !== undefined && <span className="lar-linha__extra">{extra}</span>}
      {to && <ChevronRight size={18} aria-hidden />}
    </>
  );
  const cls = `lar-linha${perigo ? ' lar-linha--perigo' : ''}`;
  if (to) return <Link to={to} className={cls}>{conteudo}</Link>;
  return <button type="button" className={cls} onClick={onClick}>{conteudo}</button>;
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="lar-grupo" aria-labelledby={`g-${titulo}`}>
      <h2 id={`g-${titulo}`}>{titulo}</h2>
      <div className="lar-lista">{children}</div>
    </section>
  );
}

const dataBR = (d: string) => d.split('-').reverse().join('/');
const hoje = () => new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD no fuso do aparelho

/** Modo férias: pausa tarefas e lembretes da casa no período, sem contar como atraso. */
function ModoFerias() {
  const org = useOrg();
  const a = org.active;
  const podeEditar = org.can('core.organization.update');
  const ativo = !!(a?.vacation_start && a?.vacation_end && a.vacation_end >= hoje());
  const [aberto, setAberto] = useState(false);
  const [inicio, setInicio] = useState(a?.vacation_start ?? hoje());
  const [fim, setFim] = useState(a?.vacation_end ?? '');
  const [erro, setErro] = useState('');

  const salvar = async (valores: { vacation_start: string | null; vacation_end: string | null }) => {
    if (!a) return;
    setErro('');
    const r = await supabase.from('organizations').update(valores).eq('id', a.organizationId).select('id');
    if (r.error || !r.data?.length) { setErro('Não foi possível salvar. Só o dono ou um administrador da casa pode mudar o modo férias.'); return; }
    setAberto(false);
    org.reload();
  };

  const extra = ativo ? `até ${dataBR(a!.vacation_end!)}` : 'Desligado';
  return (
    <>
      <Linha icon={Palmtree} extra={extra} onClick={() => setAberto((v) => !v)}>Modo férias</Linha>
      {aberto && (
        <div className="lar-painel">
          <p className="lar-apoio" style={{ margin: 0 }}>Durante as férias, as tarefas e os lembretes da casa ficam pausados e nada conta como atraso.</p>
          {!podeEditar ? <p>Só o dono ou um administrador da casa pode mudar o modo férias.</p> : (
            <>
              <Campo label="Começa em">{(p) => <input {...p} type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} />}</Campo>
              <Campo label="Termina em" error={fim && fim < inicio ? 'A volta precisa ser depois do início.' : undefined}>
                {(p) => <input {...p} type="date" min={inicio} value={fim} onChange={(e) => setFim(e.target.value)} />}
              </Campo>
              {erro && <p className="estado estado--erro" role="alert">{erro}</p>}
              <Botao variant="principal" disabled={!inicio || !fim || fim < inicio} onClick={() => salvar({ vacation_start: inicio, vacation_end: fim })}>
                {ativo ? 'Salvar novas datas' : 'Ligar modo férias'}
              </Botao>
              {ativo && <Botao onClick={() => salvar({ vacation_start: null, vacation_end: null })}>Desligar agora</Botao>}
            </>
          )}
        </div>
      )}
    </>
  );
}

function Casas() {
  const org = useOrg();
  const casas = org.memberships.filter((m) => m.type !== 'personal');
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <Linha icon={Home} extra={org.active?.name} onClick={() => setAberto((v) => !v)}>Casas</Linha>
      {aberto && (
        <div className="lar-painel">
          {casas.map((c) => (
            <label key={c.organizationId} style={{ display: 'flex', gap: 12, alignItems: 'center', minHeight: 48 }}>
              <input type="radio" name="casa" checked={c.organizationId === org.activeOrgId} onChange={() => org.switchOrg(c.organizationId)} />
              <span>{c.name} <span className="lar-linha__extra">({c.roleName})</span></span>
            </label>
          ))}
        </div>
      )}
    </>
  );
}

export default function PerfilPage() {
  const { user, signOut, resetPassword } = useAuth();
  const [aviso, setAviso] = useState('');
  const { pago } = useOrg();

  const redefinirSenha = async () => {
    if (!user?.email) return;
    setAviso('Enviando o link...');
    const err = await resetPassword(user.email);
    setAviso(err ? 'Não foi possível enviar agora. Tente de novo em alguns minutos.' : `Enviamos um link para ${user.email}. Abra o e-mail para criar a nova senha.`);
  };

  const compartilhar = async () => {
    const dados = { title: 'Lar Planejado', text: 'Organize a limpeza, as refeições e as compras da casa.', url: window.location.origin };
    try {
      if (navigator.share) await navigator.share(dados);
      else { await navigator.clipboard.writeText(dados.url); setAviso('Link do app copiado.'); }
    } catch { /* a pessoa fechou o compartilhamento */ }
  };

  return (
    <div className="lar-pagina">
      <h1>Perfil</h1>
      <p className="lar-apoio">{user?.email}</p>
      {aviso && <p className="lar-toast" role="status" onClick={() => setAviso('')}>{aviso}</p>}

      <Grupo titulo="Gerenciamento">
        <ModoFerias />
        <Casas />
        <Linha icon={Users} to="/pessoas">Membros da casa</Linha>
        <Linha icon={UserPlus} to="/pessoas">Convidar membros</Linha>
      </Grupo>
      <Grupo titulo="Avisos no celular">
        {pago ? <Avisos onAviso={setAviso} /> : <SoNoPago titulo="Avisos no celular" texto="Receba de manhã as tarefas do dia, à noite o cardápio de amanhã e um aviso quando alguém mexer na lista. Faz parte do plano completo." />}
      </Grupo>

      <Grupo titulo="Conta">
        <Linha icon={CreditCard} to="/assinatura">Plano e assinatura</Linha>
        <Linha icon={Download} to="/meus-dados">Meus dados</Linha>
        <Linha icon={KeyRound} onClick={redefinirSenha}>Redefinir senha</Linha>
        <Linha icon={LogOut} onClick={signOut}>Sair</Linha>
        <Linha icon={Trash2} to="/meus-dados" perigo>Excluir minha conta</Linha>
      </Grupo>

      <Grupo titulo="Geral">
        <Linha icon={Share2} onClick={compartilhar}>Compartilhar o app</Linha>
        <Linha icon={ShieldCheck} to="/privacidade">Política de Privacidade</Linha>
        <Linha icon={FileText} to="/termos">Termos de Serviço</Linha>
      </Grupo>

      <p className="lar-versao">Lar Planejado · versão {VERSAO}</p>
    </div>
  );
}
