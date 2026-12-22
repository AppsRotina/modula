/**
 * As 5 áreas da barra inferior do Lar. Cada área vira um módulo de verdade na
 * sua etapa; até lá, mostra o que vem e não deixa a tela vazia.
 */
import type { ComponentType } from 'react';
import { BookOpen, CalendarDays, ShoppingCart, Sparkles, UserRound } from 'lucide-react';

type IconT = ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;

export interface AreaLar {
  route: string;
  label: string;
  icon: IconT;
}

export const AREAS: AreaLar[] = [
  { route: '/limpeza', label: 'Limpeza', icon: Sparkles },
  { route: '/receitas', label: 'Receitas', icon: BookOpen },
  { route: '/cardapio', label: 'Cardápio', icon: CalendarDays },
  { route: '/compras', label: 'Compras', icon: ShoppingCart },
  { route: '/perfil', label: 'Perfil', icon: UserRound },
];

function EmBreve({ titulo, apoio, icon: I, oQueVem }: { titulo: string; apoio: string; icon: IconT; oQueVem: string }) {
  return (
    <div className="lar-pagina">
      <h1>{titulo}</h1>
      <p className="lar-apoio">{apoio}</p>
      <div className="lar-embreve">
        <span className="lar-embreve__icone"><I size={30} aria-hidden /></span>
        <h2>Chegando nas próximas versões</h2>
        <p>{oQueVem}</p>
      </div>
    </div>
  );
}

export function LimpezaPage() {
  return <EmBreve titulo="Limpeza" icon={Sparkles} apoio="O que limpar hoje, quem fez e se a casa está em dia."
    oQueVem="Tarefas do dia, atrasadas, biblioteca de tarefas por cômodo e estatísticas." />;
}
export function ReceitasPage() {
  return <EmBreve titulo="Receitas" icon={BookOpen} apoio="Suas receitas com calorias e nutrientes calculados."
    oQueVem="Cadastro de receitas, busca de alimentos com dados nutricionais e envio dos ingredientes para a lista." />;
}
export function CardapioPage() {
  return <EmBreve titulo="Cardápio" icon={CalendarDays} apoio="O que comer na semana e no mês."
    oQueVem="Refeições por dia, resumo de calorias e a lista de compras gerada sozinha." />;
}
export function ComprasPage() {
  return <EmBreve titulo="Compras" icon={ShoppingCart} apoio="Sua lista organizada, com o gasto esperado e o real."
    oQueVem="Lista por categoria, cesta de compras, valor esperado x pago e controle do mês." />;
}
