/** Ícone de cada cômodo (sempre com o nome junto). */
import { Baby, Bath, BedDouble, CookingPot, House, Monitor, PawPrint, Sofa, Trees, Utensils, WashingMachine, type LucideIcon } from 'lucide-react';

const ICONES: Record<string, LucideIcon> = {
  cozinha: CookingPot, sala: Sofa, quarto: BedDouble, banheiro: Bath, infantil: Baby, jantar: Utensils,
  lavanderia: WashingMachine, escritorio: Monitor, externa: Trees, casa: House, pets: PawPrint,
};

export function IconeComodo({ comodo, size = 20 }: { comodo: string; size?: number }) {
  const I = ICONES[comodo] ?? House;
  return <I size={size} aria-hidden />;
}
