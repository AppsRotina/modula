/**
 * Plano grátis x pago.
 * Depois dos 7 dias de teste, sem assinatura, a casa continua no plano grátis (o básico).
 * As partes pagas mostram <SoNoPago> com o botão para assinar.
 */
import { Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useOrg } from '../org/OrgProvider';
import { Botao } from './ui';

/** Limites do plano grátis. */
export const GRATIS = { receitas: 5 } as const;

/** true: teste em andamento ou assinatura ativa. */
export function usePago(): boolean {
  return useOrg().pago;
}

export function SoNoPago({ titulo, texto }: { titulo: string; texto?: string }) {
  const navigate = useNavigate();
  return (
    <div className="lar-pago" role="note">
      <Lock size={24} aria-hidden />
      <h2>{titulo}</h2>
      <p>{texto ?? 'Isso faz parte do plano completo.'}</p>
      <Botao variant="principal" onClick={() => navigate('/assinatura')}>Assinar por R$ 29,90/mês</Botao>
    </div>
  );
}
