/**
 * Categorias da lista de compras (cores suaves, sempre com o nome junto)
 * e palavras que ajudam a adivinhar a categoria de um item digitado.
 */
export type Categoria = { key: string; nome: string; cor: string; palavras: string[] };

export const CATEGORIAS: Categoria[] = [
  { key: 'hortifruti', nome: 'Frutas, verduras e legumes', cor: '#d9f2d0', palavras: ['banana', 'maçã', 'maca', 'laranja', 'limão', 'limao', 'mamão', 'mamao', 'melancia', 'melão', 'uva', 'morango', 'abacaxi', 'manga', 'pera', 'tomate', 'cebola', 'alho', 'batata', 'cenoura', 'alface', 'couve', 'repolho', 'brócolis', 'brocolis', 'abobrinha', 'abóbora', 'pepino', 'pimentão', 'pimentao', 'chuchu', 'mandioca', 'aipim', 'beterraba', 'cheiro-verde', 'salsinha', 'coentro', 'rúcula', 'espinafre', 'abacate', 'mexerica', 'tangerina', 'goiaba', 'maracujá', 'quiabo', 'jiló', 'inhame', 'gengibre'] },
  { key: 'acougue', nome: 'Carnes e peixes', cor: '#ffd9d6', palavras: ['carne', 'frango', 'peito', 'coxa', 'sobrecoxa', 'patinho', 'acém', 'alcatra', 'picanha', 'costela', 'moída', 'moida', 'linguiça', 'linguica', 'bacon', 'peixe', 'tilápia', 'tilapia', 'salmão', 'sardinha', 'camarão', 'porco', 'lombo', 'bisteca', 'hambúrguer', 'hamburguer', 'filé', 'file', 'músculo', 'fígado', 'salsicha'] },
  { key: 'frios', nome: 'Frios e laticínios', cor: '#fff3c4', palavras: ['leite', 'queijo', 'mussarela', 'muçarela', 'presunto', 'iogurte', 'manteiga', 'margarina', 'requeijão', 'requeijao', 'creme de leite', 'nata', 'ricota', 'peito de peru', 'mortadela', 'salame', 'ovo', 'ovos', 'leite condensado', 'coalhada'] },
  { key: 'padaria', nome: 'Padaria', cor: '#f6e3cf', palavras: ['pão', 'pao', 'pães', 'bisnaguinha', 'torrada', 'bolo', 'rosca', 'biscoito', 'bolacha', 'croissant', 'sonho', 'pão de forma', 'pao de forma'] },
  { key: 'mercearia', nome: 'Mercearia', cor: '#e8def8', palavras: ['arroz', 'feijão', 'feijao', 'macarrão', 'macarrao', 'espaguete', 'farinha', 'fubá', 'fuba', 'açúcar', 'acucar', 'sal', 'óleo', 'oleo', 'azeite', 'vinagre', 'café', 'cafe', 'achocolatado', 'aveia', 'granola', 'milho', 'ervilha', 'extrato', 'molho', 'maionese', 'ketchup', 'mostarda', 'tempero', 'caldo', 'fermento', 'gelatina', 'lentilha', 'grão-de-bico', 'atum', 'pipoca', 'chá', 'cha', 'mel', 'geleia', 'cereal', 'tapioca', 'polvilho', 'farofa'] },
  { key: 'bebidas', nome: 'Bebidas', cor: '#d3ecf7', palavras: ['água', 'agua', 'suco', 'refrigerante', 'refri', 'cerveja', 'vinho', 'energético', 'isotônico', 'água de coco', 'chá gelado'] },
  { key: 'congelados', nome: 'Congelados', cor: '#dbe7ff', palavras: ['sorvete', 'pizza', 'lasanha', 'nuggets', 'empanado', 'congelado', 'polpa', 'pão de queijo', 'batata frita', 'gelo'] },
  { key: 'limpeza', nome: 'Limpeza', cor: '#cfeee9', palavras: ['detergente', 'sabão', 'sabao', 'amaciante', 'água sanitária', 'agua sanitaria', 'desinfetante', 'multiuso', 'esponja', 'saco de lixo', 'lixo', 'vassoura', 'rodo', 'pano', 'álcool', 'alcool', 'limpa vidro', 'lustra', 'cloro', 'tira manchas', 'luva'] },
  { key: 'higiene', nome: 'Higiene e beleza', cor: '#fde0ef', palavras: ['papel higiênico', 'papel higienico', 'sabonete', 'shampoo', 'xampu', 'condicionador', 'creme dental', 'pasta de dente', 'escova de dente', 'fio dental', 'desodorante', 'absorvente', 'fralda', 'lenço', 'algodão', 'cotonete', 'protetor solar', 'barbeador', 'hidratante', 'enxaguante'] },
  { key: 'pet', nome: 'Pet', cor: '#efe4d8', palavras: ['ração', 'racao', 'areia', 'petisco', 'sachê'] },
  { key: 'outros', nome: 'Outros', cor: '#ecebf0', palavras: [] },
];

const POR_KEY = new Map(CATEGORIAS.map((c) => [c.key, c]));
export const categoria = (key: string) => POR_KEY.get(key) ?? POR_KEY.get('outros')!;

/** Itens sugeridos ao começar a digitar (os mais comuns na lista brasileira). */
export const SUGESTOES = [
  'Arroz', 'Feijão', 'Café', 'Açúcar', 'Leite', 'Ovos', 'Pão de forma', 'Manteiga', 'Queijo mussarela', 'Presunto',
  'Banana', 'Tomate', 'Cebola', 'Alho', 'Batata', 'Alface', 'Frango', 'Carne moída', 'Macarrão', 'Óleo',
  'Sal', 'Molho de tomate', 'Papel higiênico', 'Sabonete', 'Creme dental', 'Detergente', 'Sabão em pó', 'Amaciante', 'Água sanitária', 'Saco de lixo',
];

export const UNIDADES = ['un', 'kg', 'g', 'L', 'ml', 'pct', 'cx', 'dz'];

/** Itens de casa que não são alimento (a TACO só tem alimentos). */
export const ITENS_CASA: { nome: string; category: string }[] = [
  ...['Detergente', 'Sabão em pó', 'Sabão líquido', 'Sabão em barra', 'Amaciante', 'Água sanitária', 'Desinfetante', 'Multiuso', 'Limpa vidros', 'Lustra-móveis',
    'Esponja', 'Palha de aço', 'Pano de chão', 'Pano multiuso', 'Saco de lixo', 'Álcool 70%', 'Tira-manchas', 'Limpador de banheiro', 'Luva de limpeza', 'Vassoura', 'Rodo',
    'Papel toalha', 'Guardanapo', 'Papel alumínio', 'Filme plástico', 'Filtro de café', 'Fósforo', 'Pilha', 'Lâmpada']
    .map((nome) => ({ nome, category: nome.startsWith('Papel toalha') || ['Guardanapo', 'Papel alumínio', 'Filme plástico', 'Filtro de café', 'Fósforo', 'Pilha', 'Lâmpada'].includes(nome) ? 'outros' : 'limpeza' })),
  ...['Papel higiênico', 'Sabonete', 'Sabonete líquido', 'Shampoo', 'Condicionador', 'Creme dental', 'Escova de dente', 'Fio dental', 'Enxaguante bucal', 'Desodorante',
    'Absorvente', 'Fralda', 'Lenço umedecido', 'Algodão', 'Cotonete', 'Protetor solar', 'Aparelho de barbear', 'Hidratante']
    .map((nome) => ({ nome, category: 'higiene' })),
  ...['Ração de cachorro', 'Ração de gato', 'Areia de gato', 'Petisco pet'].map((nome) => ({ nome, category: 'pet' })),
];
