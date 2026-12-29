import type { Frequencia } from './regras';

/** Cômodos da casa, na ordem do filtro. A cor suave identifica o cômodo nos cartões (o nome sempre aparece junto). */
export const COMODOS: { key: string; nome: string; cor: string }[] = [
  { key: 'cozinha', nome: 'Cozinha', cor: '#fde7c8' },
  { key: 'sala', nome: 'Sala de estar', cor: '#d9ecfb' },
  { key: 'quarto', nome: 'Quarto', cor: '#ece3fb' },
  { key: 'banheiro', nome: 'Banheiro', cor: '#d5f3ef' },
  { key: 'infantil', nome: 'Quarto infantil', cor: '#fde2ee' },
  { key: 'jantar', nome: 'Sala de jantar', cor: '#fbe9d9' },
  { key: 'lavanderia', nome: 'Lavanderia', cor: '#e2f0d9' },
  { key: 'escritorio', nome: 'Escritório', cor: '#e6e8f5' },
  { key: 'externa', nome: 'Área externa', cor: '#dff3d8' },
  { key: 'casa', nome: 'Toda a casa', cor: '#f1ecf7' },
  { key: 'pets', nome: 'Pets', cor: '#fbefd5' },
];
export const nomeComodo = (k: string) => COMODOS.find((c) => c.key === k)?.nome ?? k;
export const corComodo = (k: string) => COMODOS.find((c) => c.key === k)?.cor ?? '#f1ecf7';

export interface TarefaCatalogo { key: string; room: string; name: string; frequency: Frequencia; weekdays?: number[]; popular?: boolean; estacao?: string }

const c = (key: string, room: string, name: string, frequency: Frequencia, extra: Partial<TarefaCatalogo> = {}): TarefaCatalogo =>
  ({ key, room, name, frequency, ...extra });

export const CATALOGO: TarefaCatalogo[] = [
  // Cozinha
  c('coz-louca', 'cozinha', 'Lavar a louça', 'daily', { popular: true }),
  c('coz-pia', 'cozinha', 'Limpar a pia e a bancada', 'daily', { popular: true }),
  c('coz-fogao', 'cozinha', 'Limpar o fogão', 'weekly', { popular: true }),
  c('coz-lixo', 'cozinha', 'Levar o lixo para fora', 'daily'),
  c('coz-chao', 'cozinha', 'Passar pano no chão', 'weekly'),
  c('coz-geladeira', 'cozinha', 'Limpar a geladeira por dentro', 'monthly'),
  c('coz-micro', 'cozinha', 'Limpar o micro-ondas', 'weekly'),
  c('coz-armarios', 'cozinha', 'Organizar os armários', 'monthly'),
  c('coz-forno', 'cozinha', 'Limpar o forno', 'monthly'),
  // Sala de estar
  c('sala-aspirar', 'sala', 'Aspirar ou varrer o chão', 'weekly', { popular: true }),
  c('sala-po', 'sala', 'Tirar o pó dos móveis', 'weekly'),
  c('sala-almofadas', 'sala', 'Arrumar sofá e almofadas', 'daily'),
  c('sala-janelas', 'sala', 'Limpar vidros e janelas', 'monthly'),
  c('sala-cortinas', 'sala', 'Lavar as cortinas', 'quarterly'),
  // Quarto
  c('qto-cama', 'quarto', 'Arrumar a cama', 'daily', { popular: true }),
  c('qto-lencol', 'quarto', 'Trocar a roupa de cama', 'weekly', { popular: true }),
  c('qto-aspirar', 'quarto', 'Aspirar o chão do quarto', 'weekly'),
  c('qto-guarda', 'quarto', 'Organizar o guarda-roupa', 'monthly'),
  c('qto-colchao', 'quarto', 'Virar e aspirar o colchão', 'quarterly'),
  // Banheiro
  c('ban-vaso', 'banheiro', 'Limpar o vaso sanitário', 'weekly', { popular: true }),
  c('ban-box', 'banheiro', 'Limpar o box e o chuveiro', 'weekly'),
  c('ban-pia', 'banheiro', 'Limpar a pia e o espelho', 'weekly'),
  c('ban-toalhas', 'banheiro', 'Trocar as toalhas', 'weekly'),
  c('ban-lixo', 'banheiro', 'Esvaziar o lixo do banheiro', 'weekly'),
  c('ban-rejunte', 'banheiro', 'Esfregar o rejunte', 'monthly'),
  // Quarto infantil
  c('inf-brinquedos', 'infantil', 'Guardar os brinquedos', 'daily'),
  c('inf-arejar', 'infantil', 'Arejar o quarto', 'daily'),
  c('inf-lavar', 'infantil', 'Higienizar os brinquedos', 'monthly'),
  // Sala de jantar
  c('jan-mesa', 'jantar', 'Limpar a mesa de jantar', 'daily', { popular: true }),
  c('jan-cadeiras', 'jantar', 'Limpar as cadeiras', 'weekly'),
  // Lavanderia
  c('lav-roupa', 'lavanderia', 'Lavar a roupa', 'weekly', { popular: true }),
  c('lav-separar', 'lavanderia', 'Separar a roupa suja', 'daily'),
  c('lav-passar', 'lavanderia', 'Passar e dobrar a roupa', 'weekly'),
  c('lav-maquina', 'lavanderia', 'Limpar a máquina de lavar', 'monthly'),
  // Escritório
  c('esc-mesa', 'escritorio', 'Organizar a escrivaninha', 'daily', { popular: true }),
  c('esc-papeis', 'escritorio', 'Organizar papéis e contas', 'weekly'),
  c('esc-eletronicos', 'escritorio', 'Limpar teclado e tela', 'weekly'),
  // Área externa
  c('ext-varrer', 'externa', 'Varrer a área externa', 'weekly'),
  c('ext-plantas', 'externa', 'Regar as plantas', 'daily', { popular: true }),
  c('ext-quintal', 'externa', 'Lavar o quintal ou a garagem', 'monthly'),
  // Toda a casa
  c('casa-lixos', 'casa', 'Recolher todos os lixos', 'weekly'),
  c('casa-macanetas', 'casa', 'Higienizar maçanetas e interruptores', 'weekly'),
  c('casa-faxina', 'casa', 'Faxina geral', 'monthly'),
  // Estações (clima do Brasil)
  c('est-ralos', 'externa', 'Limpar calhas e ralos antes das chuvas', 'yearly', { estacao: 'Verão' }),
  c('est-ventilador', 'casa', 'Limpar ventiladores e ar-condicionado', 'yearly', { estacao: 'Verão' }),
  c('est-mosquito', 'externa', 'Eliminar água parada (dengue)', 'weekly', { estacao: 'Verão' }),
  c('est-cobertores', 'quarto', 'Lavar cobertores antes de guardar', 'yearly', { estacao: 'Primavera' }),
  c('est-mofo', 'casa', 'Verificar mofo em armários e paredes', 'yearly', { estacao: 'Outono' }),
  c('est-edredom', 'quarto', 'Tirar e arejar edredons e mantas', 'yearly', { estacao: 'Inverno' }),
];

export const ESTACOES = ['Verão', 'Outono', 'Inverno', 'Primavera'];

/** Tom bem mais escuro da cor do cômodo, para barras de % aparecerem sobre a etiqueta clara. */
export const corForte = (key: string) => `color-mix(in srgb, ${corComodo(key)} 40%, #2b1640)`;
