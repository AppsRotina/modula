/**
 * Prato simples do dia a dia: a pessoa monta o prato escolhendo por grupo.
 * Cada alimento tem a quantidade típica por pessoa (cru/como se compra),
 * usada para a lista de compras, o custo e as calorias.
 */
import type { Alimento, Ingrediente } from '../receitas/regras';
import { semAcento } from '../compras/regras';

export type Grupo = 'carboidrato' | 'leguminosa' | 'proteina' | 'legume' | 'verdura' | 'bebida' | 'paes' | 'acompanha' | 'fruta' | 'extra';
/** g = quantidade por pessoa (ml quando ml); compra = nome que vai para a lista, quando é diferente. */
type Opcao = { nome: string; g: number; cat: string; ml?: boolean; compra?: string };
type GrupoDef = { key: Grupo; nome: string; dica: string; opcoes: Opcao[] };

export const GRUPOS: GrupoDef[] = [
  { key: 'carboidrato', nome: 'Carboidrato', dica: 'Arroz, massas, pães', opcoes: [
    { nome: 'Arroz', g: 80, cat: 'mercearia' }, { nome: 'Arroz integral', g: 80, cat: 'mercearia' },
    { nome: 'Macarrão', g: 100, cat: 'mercearia' }, { nome: 'Lasanha', g: 120, cat: 'mercearia' },
    { nome: 'Nhoque', g: 150, cat: 'mercearia' }, { nome: 'Pizza', g: 200, cat: 'padaria' },
    { nome: 'Pão', g: 50, cat: 'padaria' }, { nome: 'Cuscuz', g: 80, cat: 'mercearia' },
    { nome: 'Polenta', g: 70, cat: 'mercearia' }, { nome: 'Farofa', g: 30, cat: 'mercearia' },
    { nome: 'Mandioca', g: 150, cat: 'hortifruti' }, { nome: 'Batata-doce', g: 150, cat: 'hortifruti' },
    { nome: 'Purê de batata', g: 150, cat: 'hortifruti' },
  ] },
  { key: 'leguminosa', nome: 'Leguminosa', dica: 'Feijão, lentilha, grão-de-bico', opcoes: [
    { nome: 'Feijão carioca', g: 60, cat: 'mercearia' }, { nome: 'Feijão preto', g: 60, cat: 'mercearia' },
    { nome: 'Lentilha', g: 60, cat: 'mercearia' }, { nome: 'Grão-de-bico', g: 60, cat: 'mercearia' },
    { nome: 'Ervilha', g: 60, cat: 'mercearia' }, { nome: 'Feijão branco', g: 60, cat: 'mercearia' },
  ] },
  { key: 'proteina', nome: 'Proteína', dica: 'Carnes, frango, ovos, peixe', opcoes: [
    { nome: 'Frango', g: 150, cat: 'acougue' }, { nome: 'Peito de frango', g: 150, cat: 'acougue' },
    { nome: 'Coxa e sobrecoxa', g: 200, cat: 'acougue' }, { nome: 'Carne cozida', g: 150, cat: 'acougue' },
    { nome: 'Carne moída', g: 120, cat: 'acougue' }, { nome: 'Bife', g: 150, cat: 'acougue' },
    { nome: 'Linguiça', g: 120, cat: 'acougue' }, { nome: 'Pernil', g: 150, cat: 'acougue' },
    { nome: 'Lombo', g: 150, cat: 'acougue' }, { nome: 'Costela', g: 200, cat: 'acougue' },
    { nome: 'Peixe', g: 150, cat: 'acougue' }, { nome: 'Ovo', g: 100, cat: 'frios' },
    { nome: 'Salsicha', g: 100, cat: 'frios' },
  ] },
  { key: 'legume', nome: 'Legumes', dica: 'Batata, abóbora, cenoura', opcoes: [
    { nome: 'Batata', g: 150, cat: 'hortifruti' }, { nome: 'Abóbora', g: 120, cat: 'hortifruti' },
    { nome: 'Tomate', g: 80, cat: 'hortifruti' }, { nome: 'Cenoura', g: 80, cat: 'hortifruti' },
    { nome: 'Abobrinha', g: 100, cat: 'hortifruti' }, { nome: 'Chuchu', g: 100, cat: 'hortifruti' },
    { nome: 'Beterraba', g: 80, cat: 'hortifruti' }, { nome: 'Vagem', g: 80, cat: 'hortifruti' },
    { nome: 'Berinjela', g: 100, cat: 'hortifruti' }, { nome: 'Pepino', g: 80, cat: 'hortifruti' },
    { nome: 'Quiabo', g: 80, cat: 'hortifruti' }, { nome: 'Milho verde', g: 80, cat: 'hortifruti' },
  ] },
  { key: 'verdura', nome: 'Verduras', dica: 'Couve, alface, almeirão', opcoes: [
    { nome: 'Alface', g: 40, cat: 'hortifruti' }, { nome: 'Couve', g: 50, cat: 'hortifruti' },
    { nome: 'Almeirão', g: 40, cat: 'hortifruti' }, { nome: 'Rúcula', g: 30, cat: 'hortifruti' },
    { nome: 'Agrião', g: 30, cat: 'hortifruti' }, { nome: 'Repolho', g: 60, cat: 'hortifruti' },
    { nome: 'Brócolis', g: 80, cat: 'hortifruti' }, { nome: 'Couve-flor', g: 80, cat: 'hortifruti' },
    { nome: 'Espinafre', g: 50, cat: 'hortifruti' }, { nome: 'Acelga', g: 50, cat: 'hortifruti' },
  ] },
];

/** Café da manhã, lanche e ceia: opções leves e saudáveis. */
export const GRUPOS_LANCHE: GrupoDef[] = [
  { key: 'bebida', nome: 'Bebidas', dica: 'Café, leite, suco, chá', opcoes: [
    { nome: 'Café', g: 10, cat: 'mercearia', compra: 'Café em pó' }, { nome: 'Leite', g: 200, cat: 'frios', ml: true },
    { nome: 'Café com leite', g: 150, cat: 'frios', ml: true, compra: 'Leite' }, { nome: 'Suco natural', g: 250, cat: 'hortifruti', compra: 'Laranja' },
    { nome: 'Chá', g: 2, cat: 'mercearia' }, { nome: 'Vitamina de frutas', g: 120, cat: 'hortifruti', compra: 'Banana' },
    { nome: 'Iogurte natural', g: 170, cat: 'frios' }, { nome: 'Água de coco', g: 300, cat: 'bebidas', ml: true },
  ] },
  { key: 'paes', nome: 'Pães e salgados', dica: 'Sanduíche, tapioca, torta', opcoes: [
    { nome: 'Sanduíche natural', g: 50, cat: 'padaria', compra: 'Pão de forma integral' }, { nome: 'Pão francês', g: 50, cat: 'padaria' },
    { nome: 'Pão integral', g: 50, cat: 'padaria' }, { nome: 'Tapioca', g: 60, cat: 'mercearia', compra: 'Goma de tapioca' },
    { nome: 'Crepioca', g: 30, cat: 'mercearia', compra: 'Goma de tapioca' }, { nome: 'Cuscuz', g: 60, cat: 'mercearia', compra: 'Flocão de milho' },
    { nome: 'Torta salgada', g: 120, cat: 'padaria' }, { nome: 'Bolinho de carne', g: 80, cat: 'acougue', compra: 'Carne moída' },
    { nome: 'Bolo caseiro', g: 60, cat: 'padaria' }, { nome: 'Panqueca de banana', g: 60, cat: 'hortifruti', compra: 'Banana' },
    { nome: 'Biscoito integral', g: 30, cat: 'mercearia' }, { nome: 'Wrap integral', g: 40, cat: 'padaria' },
  ] },
  { key: 'acompanha', nome: 'Proteínas e recheios', dica: 'Ovo, queijo, frango', opcoes: [
    { nome: 'Omelete', g: 100, cat: 'frios', compra: 'Ovo' }, { nome: 'Ovo mexido', g: 100, cat: 'frios', compra: 'Ovo' },
    { nome: 'Ovo cozido', g: 50, cat: 'frios', compra: 'Ovo' }, { nome: 'Queijo branco', g: 30, cat: 'frios' },
    { nome: 'Ricota', g: 30, cat: 'frios' }, { nome: 'Requeijão', g: 20, cat: 'frios' },
    { nome: 'Peito de peru', g: 30, cat: 'frios' }, { nome: 'Frango desfiado', g: 50, cat: 'acougue', compra: 'Peito de frango' },
    { nome: 'Atum', g: 40, cat: 'mercearia' }, { nome: 'Pasta de amendoim', g: 15, cat: 'mercearia' },
  ] },
  { key: 'fruta', nome: 'Frutas', dica: 'Banana, mamão, maçã', opcoes: [
    { nome: 'Banana', g: 100, cat: 'hortifruti' }, { nome: 'Maçã', g: 130, cat: 'hortifruti' },
    { nome: 'Mamão', g: 150, cat: 'hortifruti' }, { nome: 'Laranja', g: 150, cat: 'hortifruti' },
    { nome: 'Melancia', g: 200, cat: 'hortifruti' }, { nome: 'Melão', g: 150, cat: 'hortifruti' },
    { nome: 'Morango', g: 100, cat: 'hortifruti' }, { nome: 'Uva', g: 100, cat: 'hortifruti' },
    { nome: 'Abacate', g: 80, cat: 'hortifruti' }, { nome: 'Manga', g: 150, cat: 'hortifruti' },
    { nome: 'Pera', g: 130, cat: 'hortifruti' }, { nome: 'Abacaxi', g: 120, cat: 'hortifruti' },
  ] },
  { key: 'extra', nome: 'Extras', dica: 'Aveia, granola, castanhas', opcoes: [
    { nome: 'Aveia', g: 20, cat: 'mercearia' }, { nome: 'Granola', g: 30, cat: 'mercearia' },
    { nome: 'Chia', g: 10, cat: 'mercearia' }, { nome: 'Mel', g: 10, cat: 'mercearia' },
    { nome: 'Castanhas', g: 20, cat: 'mercearia' }, { nome: 'Linhaça', g: 10, cat: 'mercearia' },
  ] },
];

/** Grupos que aparecem para cada refeição. */
export const gruposDa = (meal: string) => (meal === 'cafe' || meal === 'lanche' || meal === 'ceia' ? GRUPOS_LANCHE : GRUPOS);

const TODAS = new Map([...GRUPOS, ...GRUPOS_LANCHE].flatMap((gr) => gr.opcoes.map((o) => [semAcento(o.nome), o] as const)));

const COMPRA = new Map([...GRUPOS, ...GRUPOS_LANCHE].flatMap((gr) => gr.opcoes.filter((o) => o.compra).map((o) => [semAcento(o.compra!), o.cat] as const)));

/** Categoria do mercado de um alimento do prato simples (null se não for do catálogo). */
export const categoriaSimples = (nome: string) => TODAS.get(semAcento(nome))?.cat ?? COMPRA.get(semAcento(nome)) ?? null;

/** Texto curto do prato: "Arroz, Feijão carioca e Frango". */
export function resumoPrato(itens: string[]): string {
  if (itens.length <= 1) return itens[0] ?? '';
  return `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`;
}

/** Acha o alimento da TACO pelo nome de compra (para calorias e preço). */
function acharAlimento(nome: string, alimentos: Map<number, Alimento>): number | null {
  const t = semAcento(nome);
  for (const a of alimentos.values()) if (a.shopping_name && semAcento(a.shopping_name) === t) return a.id;
  return null;
}

/** Ingredientes do prato simples para N pessoas, na quantidade típica de cada alimento. */
export function ingredientesSimples(itens: string[], pessoas: number, alimentos: Map<number, Alimento>): Ingrediente[] {
  return itens.map((nome) => {
    const o = TODAS.get(semAcento(nome));
    const compra = o?.compra ?? nome;
    return { food_id: acharAlimento(compra, alimentos), name: compra, quantity: (o?.g ?? 100) * pessoas, unit: o?.ml ? 'ml' : 'g', grams: null, note: null };
  });
}
