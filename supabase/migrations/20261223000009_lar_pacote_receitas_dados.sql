-- =============================================================================
-- LAR: CONTEÚDO DO PACOTE "RECEITAS SAUDÁVEIS" (150 receitas)
-- Gerado automaticamente. Ingredientes ligados à TACO (lar_foods) para calorias, custo e lista.
-- Pode rodar de novo: atualiza as receitas sem duplicar.
-- =============================================================================

-- calorias do leite líquido que faltam na TACO (aproximadas, TBCA)
UPDATE public.lar_foods SET kcal = 61, protein = 3.2, lipids = 3.3, carbohydrates = 4.7 WHERE id = 458 AND kcal IS NULL;
UPDATE public.lar_foods SET kcal = 35, protein = 3.4, lipids = 0.2, carbohydrates = 5 WHERE id = 457 AND kcal IS NULL;

INSERT INTO public.lar_pack_recipes (id, product, position, name, category, servings, prep_minutes, cook_minutes, difficulty, tags, summary, kcal_portion) VALUES
('rs-001', 'receitas_saudaveis', 1, 'Omelete de forno no pote', 'cafe', 1, 3, 2, 'facil', ARRAY['Sem glúten', 'Low carb', 'Rápida', 'Vegetariana']::text[], 'Omelete fofinha feita no micro-ondas em 2 minutos, sem sujar panela.', 230),
('rs-002', 'receitas_saudaveis', 2, 'Tapioca com ovo mexido e queijo', 'cafe', 1, 3, 6, 'facil', ARRAY['Sem glúten', 'Rápida', 'Vegetariana']::text[], 'A tapioca mais pedida do café, recheada com ovo cremoso.', 273),
('rs-003', 'receitas_saudaveis', 3, 'Ovo mexido cremoso de restaurante', 'cafe', 2, 2, 4, 'facil', ARRAY['Sem glúten', 'Low carb', 'Rápida', 'Vegetariana']::text[], 'O segredo é fogo baixo e tirar da panela ainda úmido.', 183),
('rs-004', 'receitas_saudaveis', 4, 'Pão de queijo de frigideira em 5 minutos', 'cafe', 1, 2, 6, 'facil', ARRAY['Sem glúten', 'Vegetariana', 'Rápida']::text[], 'Com 4 ingredientes, tem gosto de pão de queijo mineiro.', 246),
('rs-005', 'receitas_saudaveis', 5, 'Pão de queijo de air fryer de 3 ingredientes', 'cafe', 8, 5, 12, 'facil', ARRAY['Sem glúten', 'Vegetariana', 'Para congelar']::text[], 'Bolinhas sequinhas por fora e puxa-puxa por dentro.', 97),
('rs-006', 'receitas_saudaveis', 6, 'Pão de air fryer recheado de frango', 'cafe', 2, 10, 12, 'facil', ARRAY['Marmita']::text[], 'Pãozinho de massa de iogurte, sem fermento biológico, recheado na hora.', 340),
('rs-007', 'receitas_saudaveis', 7, 'Cuscuz recheado de ovo e queijo', 'cafe', 2, 5, 10, 'facil', ARRAY['Sem glúten', 'Econômica', 'Vegetariana']::text[], 'Cuscuz nordestino macio com ovo e queijo derretido no meio.', 348),
('rs-008', 'receitas_saudaveis', 8, 'Crepioca de frango com requeijão', 'cafe', 1, 3, 5, 'facil', ARRAY['Sem glúten', 'Rápida']::text[], 'Massa de ovo e tapioca, macia e proteica.', 269),
('rs-009', 'receitas_saudaveis', 9, 'Overnight oats de morango com chocolate', 'cafe', 1, 5, NULL, 'facil', ARRAY['Vegetariana', 'Fit']::text[], 'Gosto de bombom de morango, pronto quando você acorda.', 421),
('rs-010', 'receitas_saudaveis', 10, 'Overnight oats de banana e pasta de amendoim', 'cafe', 1, 5, NULL, 'facil', ARRAY['Vegetariana', 'Fit']::text[], 'Cremoso, doce na medida e com gordura boa.', 486),
('rs-011', 'receitas_saudaveis', 11, 'Panqueca de banana de 3 ingredientes', 'cafe', 2, 5, 10, 'facil', ARRAY['Vegetariana', 'Sem lactose', 'Infantil']::text[], 'Sem farinha e sem açúcar, as crianças amam.', 278),
('rs-012', 'receitas_saudaveis', 12, 'Mingau proteico de aveia e cacau', 'cafe', 1, 2, 5, 'facil', ARRAY['Vegetariana', 'Fit']::text[], 'Mingau quentinho com gosto de brigadeiro.', 403),
('rs-013', 'receitas_saudaveis', 13, 'Tapioca de banana, canela e queijo', 'cafe', 1, 3, 5, 'facil', ARRAY['Sem glúten', 'Vegetariana', 'Rápida']::text[], 'O doce e salgado que lembra cartola nordestina.', 316),
('rs-014', 'receitas_saudaveis', 14, 'Muffin de ovo de forno', 'cafe', 6, 10, 20, 'facil', ARRAY['Sem glúten', 'Low carb', 'Para congelar', 'Marmita', 'Vegetariana']::text[], 'Omeletes individuais para a semana toda.', 106),
('rs-015', 'receitas_saudaveis', 15, 'Torrada francesa fit', 'cafe', 2, 5, 6, 'facil', ARRAY['Vegetariana']::text[], 'Rabanada de café da manhã, sem fritura e sem açúcar.', 273),
('rs-016', 'receitas_saudaveis', 16, 'Sanduíche de ovo na frigideira', 'cafe', 1, 3, 5, 'facil', ARRAY['Rápida', 'Vegetariana']::text[], 'O pão frita no próprio ovo: crocante e pronto em 5 minutos.', 322),
('rs-017', 'receitas_saudaveis', 17, 'Bowl de iogurte com granola caseira', 'cafe', 1, 5, NULL, 'facil', ARRAY['Vegetariana', 'Rápida']::text[], 'Crocante, colorido e saciante.', 375),
('rs-018', 'receitas_saudaveis', 18, 'Bowl de açaí caseiro sem açúcar', 'cafe', 1, 5, NULL, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Açaí puro batido com banana congelada, cremoso como de açaiteria.', 220),
('rs-019', 'receitas_saudaveis', 19, 'Torrada de abacate com ovo', 'cafe', 1, 5, 5, 'facil', ARRAY['Vegetariana', 'Rápida']::text[], 'Gordura boa e proteína, pronta em 10 minutos.', 304),
('rs-020', 'receitas_saudaveis', 20, 'Pão de batata-doce de frigideira', 'cafe', 2, 5, 8, 'facil', ARRAY['Sem glúten', 'Vegetariana']::text[], 'Pão sem farinha, feito com sobra de batata-doce.', 144),
('rs-021', 'receitas_saudaveis', 21, 'Bolo de caneca de banana', 'cafe', 1, 3, 2, 'facil', ARRAY['Vegetariana', 'Sem lactose', 'Rápida']::text[], 'Bolinho de micro-ondas, sem farinha branca e sem açúcar.', 342),
('rs-022', 'receitas_saudaveis', 22, 'Iogurte com geleia de morango de chia', 'cafe', 2, 5, 10, 'facil', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Geleia caseira em 10 minutos, sem açúcar refinado.', 173),
('rs-023', 'receitas_saudaveis', 23, 'Coxinha fit de batata-doce e frango', 'lanche', 12, 30, 20, 'media', ARRAY['Sem glúten', 'Sem lactose', 'Para congelar', 'Marmita']::text[], 'Massa de batata-doce, recheio de frango e casquinha crocante na air fryer.', 104),
('rs-024', 'receitas_saudaveis', 24, 'Coxinha de frango sem massa', 'lanche', 10, 20, 18, 'facil', ARRAY['Sem glúten', 'Low carb', 'Para congelar']::text[], 'A massa é o próprio frango: só proteína, sem farinha.', 103),
('rs-025', 'receitas_saudaveis', 25, 'Empadinha fit de frango', 'lanche', 12, 25, 25, 'media', ARRAY['Para congelar', 'Marmita']::text[], 'Massa de aveia que derrete na boca, sem margarina.', 126),
('rs-026', 'receitas_saudaveis', 26, 'Empadinha de palmito sem glúten', 'lanche', 10, 25, 25, 'media', ARRAY['Sem glúten', 'Vegetariana', 'Para congelar']::text[], 'Massa de polvilho e recheio cremoso de palmito.', 123),
('rs-027', 'receitas_saudaveis', 27, 'Pastel de forno de frango com massa pronta', 'lanche', 10, 15, 15, 'facil', ARRAY['Marmita']::text[], 'Massa de pastel de rolo, assada, crocante e sem óleo.', 142),
('rs-028', 'receitas_saudaveis', 28, 'Pastel assado de carne moída', 'lanche', 10, 20, 15, 'facil', ARRAY['Para congelar']::text[], 'O pastel de feira sem fritura.', 145),
('rs-029', 'receitas_saudaveis', 29, 'Enroladinho de frango e queijo na air fryer', 'lanche', 10, 15, 10, 'facil', ARRAY['Infantil', 'Para congelar']::text[], 'Massa de pastel enrolada com frango e queijo, crocante em 10 minutos.', 107),
('rs-030', 'receitas_saudaveis', 30, 'Esfirra fit de carne', 'lanche', 12, 30, 20, 'media', ARRAY['Para congelar']::text[], 'Massa macia de iogurte, sem fermento biológico e sem espera.', 157),
('rs-031', 'receitas_saudaveis', 31, 'Esfirra aberta de frango', 'lanche', 12, 25, 15, 'facil', ARRAY['Para congelar']::text[], 'Versão aberta, mais rápida de montar.', 137),
('rs-032', 'receitas_saudaveis', 32, 'Pizza de frigideira', 'lanche', 1, 5, 10, 'facil', ARRAY['Rápida', 'Vegetariana']::text[], 'Pizza individual sem forno, com massa pronta em 1 minuto.', 381),
('rs-033', 'receitas_saudaveis', 33, 'Pizza de massa de iogurte na air fryer', 'lanche', 2, 10, 10, 'facil', ARRAY['Vegetariana']::text[], 'Massa de 2 ingredientes que fica crocante na air fryer.', 367),
('rs-034', 'receitas_saudaveis', 34, 'Pizza low carb de massa de frango', 'lanche', 2, 10, 25, 'facil', ARRAY['Sem glúten', 'Low carb']::text[], 'A massa é frango moído: proteica e sem farinha.', 397),
('rs-035', 'receitas_saudaveis', 35, 'Mini pizza de pão sírio', 'lanche', 2, 5, 8, 'facil', ARRAY['Rápida', 'Infantil', 'Vegetariana']::text[], 'Lanche da tarde pronto em 10 minutos.', 280),
('rs-036', 'receitas_saudaveis', 36, 'Hambúrguer caseiro de patinho', 'lanche', 4, 15, 10, 'facil', ARRAY['Sem glúten', 'Sem lactose', 'Para congelar']::text[], 'Hambúrguer suculento sem conservantes.', 175),
('rs-037', 'receitas_saudaveis', 37, 'Hambúrguer de frango', 'lanche', 4, 15, 12, 'facil', ARRAY['Sem lactose', 'Para congelar']::text[], 'Leve, temperado e que não desmancha.', 200),
('rs-038', 'receitas_saudaveis', 38, 'Hambúrguer de grão-de-bico', 'lanche', 6, 20, 20, 'facil', ARRAY['Vegana', 'Sem lactose', 'Para congelar']::text[], 'Vegano, crocante por fora e cremoso por dentro.', 224),
('rs-039', 'receitas_saudaveis', 39, 'Nugget de frango assado', 'lanche', 4, 20, 15, 'facil', ARRAY['Infantil', 'Sem lactose', 'Para congelar']::text[], 'Crocante na air fryer, sem fritura e sem conservantes.', 257),
('rs-040', 'receitas_saudaveis', 40, 'Nugget de frango com cenoura', 'lanche', 4, 20, 15, 'facil', ARRAY['Infantil', 'Para congelar']::text[], 'O nugget que esconde legume para as crianças.', 269),
('rs-041', 'receitas_saudaveis', 41, 'Pão recheado de carne moída', 'lanche', 10, 30, 30, 'media', ARRAY['Para congelar']::text[], 'Pão caseiro macio, enrolado com carne moída temperada.', 247),
('rs-042', 'receitas_saudaveis', 42, 'Torta de frango de liquidificador', 'lanche', 8, 15, 40, 'facil', ARRAY['Para congelar', 'Marmita']::text[], 'Massa leve de aveia e recheio de frango com legumes.', 189),
('rs-043', 'receitas_saudaveis', 43, 'Torta de atum de liquidificador', 'lanche', 8, 15, 40, 'facil', ARRAY['Para congelar', 'Econômica']::text[], 'Torta prática com atum, tomate e milho.', 195),
('rs-044', 'receitas_saudaveis', 44, 'Torta cremosa de frango de travessa', 'lanche', 8, 25, 35, 'media', ARRAY['Para congelar', 'Marmita']::text[], 'Recheio cremoso de frango com requeijão e massa de aveia dourada.', 188),
('rs-045', 'receitas_saudaveis', 45, 'Tortinha individual de frango', 'lanche', 6, 20, 25, 'facil', ARRAY['Para congelar', 'Marmita']::text[], 'Tortinhas assadas em forminha de muffin, perfeitas para a marmita.', 142),
('rs-046', 'receitas_saudaveis', 46, 'Tortinha individual de atum', 'lanche', 6, 15, 25, 'facil', ARRAY['Para congelar', 'Econômica']::text[], 'Versão de atum das tortinhas de forminha.', 138),
('rs-047', 'receitas_saudaveis', 47, 'Muffin salgado de frango com cenoura', 'lanche', 8, 15, 25, 'facil', ARRAY['Para congelar', 'Marmita']::text[], 'Bolinhos salgados fofinhos para levar na bolsa.', 155),
('rs-048', 'receitas_saudaveis', 48, 'Muffin de atum com milho', 'lanche', 8, 15, 25, 'facil', ARRAY['Para congelar']::text[], 'Muffin salgado de atum, prático e econômico.', 158),
('rs-049', 'receitas_saudaveis', 49, 'Quiche fit de alho-poró', 'lanche', 8, 25, 35, 'media', ARRAY['Vegetariana', 'Para congelar']::text[], 'Massa de aveia crocante e recheio cremoso de alho-poró.', 185),
('rs-050', 'receitas_saudaveis', 50, 'Bolinho de carne assado', 'lanche', 4, 15, 25, 'facil', ARRAY['Para congelar', 'Infantil', 'Sem lactose']::text[], 'Almôndegas de forno, macias e sem fritura.', 206),
('rs-051', 'receitas_saudaveis', 51, 'Kibe assado fit', 'lanche', 8, 20, 35, 'media', ARRAY['Sem lactose', 'Para congelar']::text[], 'Kibe de forno com trigo para kibe e patinho.', 190),
('rs-052', 'receitas_saudaveis', 52, 'Sanduíche natural de frango', 'lanche', 2, 10, NULL, 'facil', ARRAY['Marmita']::text[], 'O clássico com recheio leve de iogurte.', 249),
('rs-053', 'receitas_saudaveis', 53, 'Sanduíche natural de atum', 'lanche', 2, 10, NULL, 'facil', ARRAY['Rápida']::text[], 'Recheio cremoso de atum com ricota.', 280),
('rs-054', 'receitas_saudaveis', 54, 'Wrap de frango com folhas', 'lanche', 2, 10, 10, 'facil', ARRAY['Marmita']::text[], 'Rap de frango grelhado com folhas e molho de iogurte.', 256),
('rs-055', 'receitas_saudaveis', 55, 'Bombom de morango no pote fit', 'lanche', 4, 20, 10, 'facil', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Creme branco de leite em pó, morangos e cobertura de chocolate meio amargo.', 265),
('rs-056', 'receitas_saudaveis', 56, 'Copo de iogurte trufado', 'lanche', 2, 10, NULL, 'facil', ARRAY['Vegetariana', 'Sem glúten', 'Rápida']::text[], 'Iogurte firme com chocolate derretido que endurece em casquinha.', 215),
('rs-057', 'receitas_saudaveis', 57, 'Gelatina cremosa de iogurte', 'lanche', 6, 10, NULL, 'facil', ARRAY['Sem glúten']::text[], 'Gelatina batida com iogurte, cremosa como mousse.', 40),
('rs-058', 'receitas_saudaveis', 58, 'Mosaico de gelatina com iogurte', 'lanche', 8, 20, NULL, 'facil', ARRAY['Sem glúten', 'Festa', 'Infantil']::text[], 'Cubinhos coloridos em creme de iogurte: festa sem açúcar.', 63),
('rs-059', 'receitas_saudaveis', 59, 'Morango com chocolate meio amargo', 'lanche', 4, 15, NULL, 'facil', ARRAY['Vegana', 'Sem glúten', 'Festa']::text[], 'Morangos mergulhados em chocolate 70%, doce que cabe na dieta.', 118),
('rs-060', 'receitas_saudaveis', 60, 'Banana assada com canela e chocolate', 'lanche', 2, 3, 10, 'facil', ARRAY['Vegana', 'Sem glúten', 'Rápida']::text[], 'Sobremesa quentinha de air fryer com 3 ingredientes.', 136),
('rs-061', 'receitas_saudaveis', 61, 'Maçã assada na air fryer', 'lanche', 2, 5, 15, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Cheirinho de torta de maçã, sem massa e sem açúcar.', 197),
('rs-062', 'receitas_saudaveis', 62, 'Muffin de banana e aveia', 'lanche', 10, 10, 25, 'facil', ARRAY['Vegetariana', 'Sem lactose', 'Para congelar', 'Infantil']::text[], 'Muffin doce sem açúcar, adoçado só com banana.', 135),
('rs-063', 'receitas_saudaveis', 63, 'Muffin de cacau com gotas de chocolate', 'lanche', 10, 10, 25, 'facil', ARRAY['Vegetariana', 'Para congelar']::text[], 'Muffin de chocolate fofinho, com farinha de aveia.', 176),
('rs-064', 'receitas_saudaveis', 64, 'Muffin de maçã e canela', 'lanche', 10, 15, 25, 'facil', ARRAY['Vegetariana', 'Para congelar']::text[], 'Pedacinhos de maçã e canela em massa integral.', 160),
('rs-065', 'receitas_saudaveis', 65, 'Cookies de aveia e banana', 'lanche', 12, 10, 15, 'facil', ARRAY['Vegetariana', 'Sem lactose', 'Infantil']::text[], 'Dois ingredientes base, sem açúcar e sem farinha.', 67),
('rs-066', 'receitas_saudaveis', 66, 'Cookie de pasta de amendoim', 'lanche', 10, 5, 12, 'facil', ARRAY['Sem glúten', 'Vegetariana', 'Sem lactose']::text[], 'Três ingredientes e muito sabor.', 171),
('rs-067', 'receitas_saudaveis', 67, 'Barrinha de cereal caseira', 'lanche', 10, 15, 20, 'facil', ARRAY['Vegetariana', 'Sem lactose']::text[], 'Aveia, castanhas e mel, firme e crocante.', 131),
('rs-068', 'receitas_saudaveis', 68, 'Trufa de banana e cacau', 'lanche', 12, 15, NULL, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Bolinhas de chocolate de geladeira, sem fogo.', 60),
('rs-069', 'receitas_saudaveis', 69, 'Pudim de chia com cacau', 'lanche', 2, 5, NULL, 'facil', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Pudim de geladeira, sem fogo e cheio de fibras.', 270),
('rs-070', 'receitas_saudaveis', 70, 'Iogurte grego caseiro', 'lanche', 4, 10, NULL, 'facil', ARRAY['Vegetariana', 'Sem glúten', 'Econômica']::text[], 'Iogurte natural coado vira grego, cremoso e proteico.', 110),
('rs-071', 'receitas_saudaveis', 71, 'Bolo de banana sem açúcar', 'lanche', 10, 15, 35, 'facil', ARRAY['Vegetariana', 'Sem lactose', 'Para congelar', 'Infantil']::text[], 'Doce só com a fruta, úmido e cheiroso.', 218),
('rs-072', 'receitas_saudaveis', 72, 'Bolo de cenoura fit com cobertura de cacau', 'lanche', 12, 15, 40, 'facil', ARRAY['Vegetariana', 'Sem lactose', 'Para congelar']::text[], 'O bolo de cenoura de vó, com farinha de aveia.', 216),
('rs-073', 'receitas_saudaveis', 73, 'Bolo de chocolate fit', 'lanche', 12, 15, 35, 'facil', ARRAY['Vegetariana', 'Para congelar']::text[], 'Chocolate de verdade, fofinho e sem farinha branca.', 176),
('rs-074', 'receitas_saudaveis', 74, 'Bolo de laranja integral', 'lanche', 12, 15, 40, 'facil', ARRAY['Vegetariana', 'Sem lactose', 'Para congelar']::text[], 'Laranja inteira batida, com casca: perfumado e úmido.', 188),
('rs-075', 'receitas_saudaveis', 75, 'Bolo de maçã com canela', 'lanche', 12, 15, 40, 'facil', ARRAY['Vegetariana', 'Para congelar']::text[], 'Pedaços de maçã caramelizada em massa integral.', 206),
('rs-076', 'receitas_saudaveis', 76, 'Bolo de fubá fit', 'lanche', 12, 10, 40, 'facil', ARRAY['Sem glúten', 'Vegetariana', 'Para congelar']::text[], 'Bolo de fubá cremoso de liquidificador.', 208),
('rs-077', 'receitas_saudaveis', 77, 'Bolo de coco fit', 'lanche', 12, 10, 35, 'facil', ARRAY['Vegetariana', 'Sem glúten', 'Para congelar']::text[], 'Coco ralado e leite de coco, sem farinha de trigo.', 134),
('rs-078', 'receitas_saudaveis', 78, 'Bolo de limão com iogurte', 'lanche', 12, 15, 35, 'facil', ARRAY['Vegetariana', 'Para congelar']::text[], 'Bolo fofinho e azedinho, com calda de limão.', 201),
('rs-079', 'receitas_saudaveis', 79, 'Bolo de milho verde de liquidificador', 'lanche', 12, 10, 40, 'facil', ARRAY['Sem glúten', 'Vegetariana', 'Para congelar']::text[], 'Bolo cremoso de milho, sem farinha.', 136),
('rs-080', 'receitas_saudaveis', 80, 'Bolo de beterraba com cacau', 'lanche', 12, 15, 40, 'facil', ARRAY['Vegetariana', 'Sem lactose', 'Para congelar']::text[], 'A beterraba deixa o bolo de chocolate úmido e roxinho.', 177),
('rs-081', 'receitas_saudaveis', 81, 'Bolo de iogurte fit', 'lanche', 12, 10, 35, 'facil', ARRAY['Vegetariana', 'Para congelar']::text[], 'O pote de iogurte é a medida: fácil de lembrar.', 189),
('rs-082', 'receitas_saudaveis', 82, 'Bolo de amendoim', 'lanche', 12, 15, 35, 'facil', ARRAY['Vegetariana', 'Sem glúten', 'Para congelar']::text[], 'Gosto de paçoca em bolo.', 189),
('rs-083', 'receitas_saudaveis', 83, 'Bolo de caneca de chocolate com whey', 'lanche', 1, 3, 2, 'facil', ARRAY['Vegetariana', 'Rápida']::text[], 'Bolinho proteico de micro-ondas em 2 minutos.', 273),
('rs-084', 'receitas_saudaveis', 84, 'Bolo de mandioca fit', 'lanche', 12, 15, 45, 'facil', ARRAY['Sem glúten', 'Vegetariana', 'Para congelar']::text[], 'Bolo cremoso de mandioca crua ralada, sem farinha.', 158),
('rs-085', 'receitas_saudaveis', 85, 'Bolo de pote de chocolate com morango', 'lanche', 6, 25, 35, 'media', ARRAY['Vegetariana', 'Festa']::text[], 'Massa fit de chocolate, creme de iogurte e morango em camadas.', 381),
('rs-086', 'receitas_saudaveis', 86, 'Sorvete de banana de 1 ingrediente', 'sobremesa', 2, 5, NULL, 'facil', ARRAY['Vegana', 'Sem glúten', 'Econômica']::text[], 'Banana congelada batida vira sorvete cremoso de verdade.', 132),
('rs-087', 'receitas_saudaveis', 87, 'Sorvete de chocolate com banana', 'sobremesa', 2, 5, NULL, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Gosto de sorvete de chocolate, sem leite condensado.', 211),
('rs-088', 'receitas_saudaveis', 88, 'Sorvete de morango com iogurte', 'sobremesa', 4, 10, NULL, 'facil', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Frozen yogurt caseiro em 5 minutos.', 67),
('rs-089', 'receitas_saudaveis', 89, 'Sorvete de manga com coco', 'sobremesa', 4, 10, NULL, 'facil', ARRAY['Vegana', 'Sem glúten', 'Sem lactose']::text[], 'Tropical, cremoso e sem lactose.', 117),
('rs-090', 'receitas_saudaveis', 90, 'Sorvete de açaí com banana', 'sobremesa', 2, 5, NULL, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Açaí puro, sem xarope de guaraná.', 146),
('rs-091', 'receitas_saudaveis', 91, 'Picolé de frutas com iogurte', 'sobremesa', 6, 10, NULL, 'facil', ARRAY['Vegetariana', 'Sem glúten', 'Infantil']::text[], 'Picolé cremoso com pedaços de fruta.', 57),
('rs-092', 'receitas_saudaveis', 92, 'Picolé de limão e hortelã', 'sobremesa', 6, 10, NULL, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Refrescante, sem leite e com pouco açúcar.', 40),
('rs-093', 'receitas_saudaveis', 93, 'Picolé de abacaxi com hortelã', 'sobremesa', 6, 10, NULL, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Fruta batida pura, sem açúcar.', 40),
('rs-094', 'receitas_saudaveis', 94, 'Sorvete de abacate com limão', 'sobremesa', 4, 10, NULL, 'facil', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Cremoso como gelato, com gordura boa.', 152),
('rs-095', 'receitas_saudaveis', 95, 'Sorvete de pasta de amendoim', 'sobremesa', 4, 10, NULL, 'facil', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Gosto de paçoca gelada.', 137),
('rs-096', 'receitas_saudaveis', 96, 'Sorvete proteico de chocolate com whey', 'sobremesa', 2, 5, NULL, 'facil', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Sobremesa pós-treino gelada.', 163),
('rs-097', 'receitas_saudaveis', 97, 'Granita de melancia', 'sobremesa', 4, 10, NULL, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Raspadinha natural, só fruta.', 53),
('rs-098', 'receitas_saudaveis', 98, 'Mousse de maracujá fit', 'sobremesa', 6, 15, NULL, 'facil', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Leve, aerada e azedinha, sem leite condensado.', 72),
('rs-099', 'receitas_saudaveis', 99, 'Mousse de chocolate com abacate', 'sobremesa', 4, 10, NULL, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Ninguém percebe o abacate: só chocolate cremoso.', 177),
('rs-100', 'receitas_saudaveis', 100, 'Brigadeiro fit de colher', 'sobremesa', 4, 5, 10, 'facil', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Cremoso de leite em pó e cacau, sem leite condensado.', 148),
('rs-101', 'receitas_saudaveis', 101, 'Pudim fit de leite em pó', 'sobremesa', 8, 15, 50, 'media', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Pudim liso de forno, sem leite condensado.', 138),
('rs-102', 'receitas_saudaveis', 102, 'Gelatina de morango com chantilly de iogurte', 'sobremesa', 6, 15, NULL, 'facil', ARRAY['Sem glúten']::text[], 'Duas camadas, sem açúcar.', 34),
('rs-103', 'receitas_saudaveis', 103, 'Pavê de morango fit no pote', 'sobremesa', 4, 20, 10, 'facil', ARRAY['Vegetariana']::text[], 'Creme branco, biscoito de aveia e morango.', 192),
('rs-104', 'receitas_saudaveis', 104, 'Cheesecake de pote de frutas vermelhas', 'sobremesa', 4, 15, NULL, 'facil', ARRAY['Vegetariana']::text[], 'Base crocante, creme de ricota e geleia de frutas.', 190),
('rs-105', 'receitas_saudaveis', 105, 'Arroz-doce fit', 'sobremesa', 6, 5, 35, 'facil', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Cremoso, com canela e sem leite condensado.', 126),
('rs-106', 'receitas_saudaveis', 106, 'Pera cozida com canela', 'sobremesa', 4, 5, 20, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Sobremesa elegante e leve.', 103),
('rs-107', 'receitas_saudaveis', 107, 'Doce de abóbora sem açúcar', 'sobremesa', 8, 10, 40, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Doce de vó com cravo e canela, adoçado com mel.', 72),
('rs-108', 'receitas_saudaveis', 108, 'Romeu e julieta fit', 'sobremesa', 2, 5, NULL, 'facil', ARRAY['Vegetariana', 'Sem glúten', 'Rápida']::text[], 'Queijo branco com geleia de goiaba caseira.', 236),
('rs-109', 'receitas_saudaveis', 109, 'Vitamina de banana com aveia', 'bebida', 2, 5, NULL, 'facil', ARRAY['Vegetariana', 'Rápida', 'Infantil']::text[], 'Café da manhã de copo, que sustenta até o almoço.', 269),
('rs-110', 'receitas_saudaveis', 110, 'Vitamina de morango com iogurte', 'bebida', 2, 5, NULL, 'facil', ARRAY['Vegetariana', 'Sem glúten', 'Rápida']::text[], 'Rosinha, cremosa e azedinha.', 146),
('rs-111', 'receitas_saudaveis', 111, 'Vitamina de abacate com cacau', 'bebida', 2, 5, NULL, 'facil', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Cremosa como milk-shake de chocolate.', 210),
('rs-112', 'receitas_saudaveis', 112, 'Vitamina de mamão com laranja', 'bebida', 2, 5, NULL, 'facil', ARRAY['Vegana', 'Sem glúten', 'Rápida']::text[], 'Clássica para o intestino.', 109),
('rs-113', 'receitas_saudaveis', 113, 'Vitamina proteica de banana com whey', 'bebida', 1, 3, NULL, 'facil', ARRAY['Vegetariana', 'Rápida']::text[], 'Pós-treino em 3 minutos.', 449),
('rs-114', 'receitas_saudaveis', 114, 'Vitamina de frutas vermelhas sem lactose', 'bebida', 2, 5, NULL, 'facil', ARRAY['Vegana', 'Sem lactose', 'Sem glúten']::text[], 'Com bebida vegetal, para quem não toma leite.', 125),
('rs-115', 'receitas_saudaveis', 115, 'Suco verde detox', 'bebida', 2, 5, NULL, 'facil', ARRAY['Vegana', 'Sem glúten', 'Rápida']::text[], 'Couve, limão e maçã, refrescante.', 60),
('rs-116', 'receitas_saudaveis', 116, 'Suco de laranja com cenoura', 'bebida', 2, 5, NULL, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Docinho e cheio de vitamina A.', 104),
('rs-117', 'receitas_saudaveis', 117, 'Suco de melancia com gengibre', 'bebida', 4, 5, NULL, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Refrescante, sem açúcar e sem água.', 69),
('rs-118', 'receitas_saudaveis', 118, 'Café gelado proteico', 'bebida', 1, 5, NULL, 'facil', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Cafeteria em casa, sem açúcar.', 155),
('rs-119', 'receitas_saudaveis', 119, 'Chocolate quente fit', 'bebida', 2, 2, 5, 'facil', ARRAY['Vegetariana', 'Sem glúten']::text[], 'Cremoso, engrossado com amido.', 221),
('rs-120', 'receitas_saudaveis', 120, 'Chá gelado de hibisco com laranja', 'bebida', 4, 5, 5, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Refrescante, sem açúcar.', 28),
('rs-121', 'receitas_saudaveis', 121, 'Água saborizada de limão, pepino e hortelã', 'bebida', 4, 5, NULL, 'facil', ARRAY['Vegana', 'Sem glúten', 'Econômica']::text[], 'Para quem esquece de beber água.', 9),
('rs-122', 'receitas_saudaveis', 122, 'Limonada suíça leve', 'bebida', 4, 5, NULL, 'facil', ARRAY['Vegana', 'Sem glúten']::text[], 'Cremosa sem leite condensado.', 48),
('rs-123', 'receitas_saudaveis', 123, 'Frango cremoso de panela única', 'principal', 4, 10, 25, 'facil', ARRAY['Sem glúten', 'Marmita', 'Para congelar']::text[], 'Frango em molho de requeijão com legumes, tudo na mesma panela.', 220),
('rs-124', 'receitas_saudaveis', 124, 'Strogonoff fit de frango', 'principal', 4, 10, 20, 'facil', ARRAY['Sem glúten', 'Marmita', 'Para congelar']::text[], 'Cremoso com iogurte no lugar do creme de leite.', 201),
('rs-125', 'receitas_saudaveis', 125, 'Escondidinho de batata-doce com carne moída', 'principal', 6, 20, 25, 'facil', ARRAY['Sem glúten', 'Para congelar', 'Marmita']::text[], 'Purê de batata-doce e carne moída gratinada.', 296),
('rs-126', 'receitas_saudaveis', 126, 'Escondidinho de frango com mandioca', 'principal', 6, 20, 25, 'facil', ARRAY['Sem glúten', 'Para congelar', 'Marmita']::text[], 'Purê de mandioca cremoso e frango desfiado.', 283),
('rs-127', 'receitas_saudaveis', 127, 'Panqueca de frango com massa de aveia', 'principal', 4, 20, 20, 'media', ARRAY['Para congelar']::text[], 'Massa sem farinha branca, molho de tomate caseiro.', 322),
('rs-128', 'receitas_saudaveis', 128, 'Lasanha de abobrinha', 'principal', 6, 25, 30, 'media', ARRAY['Sem glúten', 'Low carb', 'Para congelar']::text[], 'Fatias de abobrinha no lugar da massa.', 233),
('rs-129', 'receitas_saudaveis', 129, 'Macarrão integral à bolonhesa', 'principal', 4, 10, 25, 'facil', ARRAY['Para congelar', 'Econômica']::text[], 'O clássico de domingo, com massa integral.', 418),
('rs-130', 'receitas_saudaveis', 130, 'Macarrão de panela única com frango', 'principal', 4, 5, 20, 'facil', ARRAY['Econômica', 'Rápida']::text[], 'O macarrão cozinha no próprio molho: uma panela só.', 361),
('rs-131', 'receitas_saudaveis', 131, 'Arroz de forno com frango e legumes', 'principal', 6, 15, 20, 'facil', ARRAY['Sem glúten', 'Marmita', 'Para congelar']::text[], 'Aproveita sobra de arroz.', 242),
('rs-132', 'receitas_saudaveis', 132, 'Frango assado com batata-doce na air fryer', 'principal', 2, 10, 25, 'facil', ARRAY['Sem glúten', 'Sem lactose', 'Marmita']::text[], 'Almoço completo na cesta da air fryer.', 475),
('rs-133', 'receitas_saudaveis', 133, 'Peixe assado com legumes no papelote', 'principal', 2, 10, 20, 'facil', ARRAY['Sem glúten', 'Sem lactose', 'Low carb']::text[], 'Peixe suculento, sem cheiro na cozinha.', 270),
('rs-134', 'receitas_saudaveis', 134, 'Tilápia empanada na air fryer', 'principal', 2, 10, 12, 'facil', ARRAY['Sem lactose']::text[], 'Crocante sem fritura.', 386),
('rs-135', 'receitas_saudaveis', 135, 'Carne de panela com legumes', 'principal', 6, 15, 45, 'media', ARRAY['Sem glúten', 'Sem lactose', 'Para congelar', 'Marmita']::text[], 'Carne macia na pressão com cenoura e batata.', 251),
('rs-136', 'receitas_saudaveis', 136, 'Omelete de forno com legumes', 'principal', 6, 15, 30, 'facil', ARRAY['Sem glúten', 'Vegetariana', 'Low carb', 'Marmita']::text[], 'Jantar rápido que rende marmitas.', 153),
('rs-137', 'receitas_saudaveis', 137, 'Arroz integral com lentilha (mujadara)', 'principal', 6, 10, 40, 'facil', ARRAY['Vegana', 'Sem glúten', 'Econômica']::text[], 'Prato árabe completo: arroz, lentilha e cebola dourada.', 275),
('rs-138', 'receitas_saudaveis', 138, 'Feijoada vegetariana leve', 'principal', 6, 15, 40, 'facil', ARRAY['Vegana', 'Sem glúten', 'Para congelar']::text[], 'Feijão preto com abóbora e couve.', 228),
('rs-139', 'receitas_saudaveis', 139, 'Quibe de abóbora assado', 'principal', 8, 20, 35, 'media', ARRAY['Vegana', 'Para congelar']::text[], 'Versão vegana do quibe, com recheio de espinafre.', 133),
('rs-140', 'receitas_saudaveis', 140, 'Bife acebolado de alcatra', 'principal', 4, 10, 10, 'facil', ARRAY['Sem glúten', 'Sem lactose', 'Rápida']::text[], 'Bife macio com cebola caramelizada.', 230),
('rs-141', 'receitas_saudaveis', 141, 'Frango xadrez fit', 'principal', 4, 15, 15, 'facil', ARRAY['Sem lactose', 'Marmita']::text[], 'Pimentões, frango e shoyu em 15 minutos.', 232),
('rs-142', 'receitas_saudaveis', 142, 'Salpicão leve', 'principal', 6, 20, NULL, 'facil', ARRAY['Sem glúten', 'Marmita']::text[], 'Maionese trocada por iogurte.', 126),
('rs-143', 'receitas_saudaveis', 143, 'Salada completa de grão-de-bico', 'principal', 4, 15, NULL, 'facil', ARRAY['Vegana', 'Sem glúten', 'Marmita']::text[], 'Salada que é refeição: proteína vegetal e crocância.', 357),
('rs-144', 'receitas_saudaveis', 144, 'Salada no pote de frango', 'principal', 1, 10, NULL, 'facil', ARRAY['Sem glúten', 'Marmita']::text[], 'A ordem das camadas mantém as folhas crocantes até o almoço.', 198),
('rs-145', 'receitas_saudaveis', 145, 'Sopa de abóbora com gengibre', 'principal', 4, 10, 25, 'facil', ARRAY['Vegana', 'Sem glúten', 'Para congelar']::text[], 'Creme aveludado e reconfortante.', 93),
('rs-146', 'receitas_saudaveis', 146, 'Caldo verde fit', 'principal', 4, 15, 25, 'facil', ARRAY['Sem glúten', 'Para congelar']::text[], 'Batata e couve, com linguiça de frango.', 198),
('rs-147', 'receitas_saudaveis', 147, 'Sopa de legumes com frango', 'principal', 6, 15, 30, 'facil', ARRAY['Sem glúten', 'Sem lactose', 'Para congelar']::text[], 'A sopa de vó que cura tudo.', 120),
('rs-148', 'receitas_saudaveis', 148, 'Creme de ervilha com hortelã', 'principal', 4, 10, 25, 'facil', ARRAY['Vegana', 'Sem glúten', 'Para congelar', 'Econômica']::text[], 'Sopa verdinha, cheia de proteína vegetal.', 110),
('rs-149', 'receitas_saudaveis', 149, 'Charutinho de repolho com carne', 'principal', 6, 30, 30, 'media', ARRAY['Sem lactose', 'Para congelar']::text[], 'Folhas de repolho recheadas, em molho de tomate.', 156),
('rs-150', 'receitas_saudaveis', 150, 'Abobrinha recheada com carne', 'principal', 4, 15, 25, 'facil', ARRAY['Sem glúten', 'Low carb']::text[], 'Barquinhas de abobrinha gratinadas.', 177)
ON CONFLICT (id) DO UPDATE SET position = EXCLUDED.position, name = EXCLUDED.name, category = EXCLUDED.category, servings = EXCLUDED.servings,
  prep_minutes = EXCLUDED.prep_minutes, cook_minutes = EXCLUDED.cook_minutes, difficulty = EXCLUDED.difficulty, tags = EXCLUDED.tags,
  summary = EXCLUDED.summary, kcal_portion = EXCLUDED.kcal_portion;

INSERT INTO public.lar_pack_recipe_content (recipe_id, steps, tips, ingredients) VALUES
('rs-001', 'Unte uma caneca grande ou um pote de vidro com um fio de azeite.
Quebre os ovos dentro, coloque o sal e bata com um garfo por 30 segundos, até a clara e a gema se misturarem bem.
Junte o queijo, o tomate e o orégano e mexa.
Leve ao micro-ondas por 1 minuto. Abra, mexa rapidamente com o garfo e volte por mais 40 a 60 segundos, até firmar.
Espere 1 minuto antes de comer: ela termina de cozinhar com o próprio calor.', 'Use um pote 2 vezes maior que a mistura: o ovo cresce bastante no micro-ondas.
Como guardar: na geladeira, em pote fechado, por até 2 dias. Aqueça 30 segundos.', '[{"food_id":489,"name":"Ovo","quantity":2,"unit":"un","grams":100,"note":null},{"food_id":461,"name":"Queijo minas frescal","quantity":30,"unit":"g","grams":null,"note":"em cubinhos"},{"food_id":157,"name":"Tomate","quantity":0.5,"unit":"un","grams":50,"note":"sem sementes, picado"},{"food_id":null,"name":"Sal","quantity":1,"unit":"pitada","grams":null,"note":null},{"food_id":null,"name":"Orégano","quantity":1,"unit":"gosto","grams":null,"note":null}]'::jsonb),
('rs-002', 'Mexa o ovo com o sal em uma frigideira pequena untada, em fogo baixo, por 1 a 2 minutos, até ficar cremoso. Reserve.
Limpe a frigideira com papel. Peneire a goma diretamente sobre ela, ainda fria, formando um disco fino e uniforme.
Ligue o fogo médio. Em cerca de 1 minuto as bolinhas grudam e o disco se solta quando você chacoalha a frigideira.
Vire o disco com uma espátula e espere mais 30 segundos.
Coloque o ovo mexido e o queijo em metade, dobre e aperte levemente para o queijo derreter.', 'Se a goma estiver empedrada, esfarele com as mãos antes de peneirar.
Como guardar: tapioca pronta endurece. A goma hidratada dura 7 dias na geladeira, em pote fechado.', '[{"food_id":124,"name":"Goma de tapioca","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":461,"name":"Queijo minas frescal","quantity":20,"unit":"g","grams":null,"note":null},{"food_id":null,"name":"Sal","quantity":1,"unit":"pitada","grams":null,"note":null}]'::jsonb),
('rs-003', 'Bata os ovos com o sal em uma tigela só até misturar.
Derreta a manteiga em frigideira antiaderente no fogo mais baixo.
Despeje os ovos e espere 20 segundos sem mexer.
Com uma espátula, puxe o ovo das bordas para o centro, devagar, formando dobras. Repita sem parar por 2 a 3 minutos.
Quando ainda estiver brilhante e úmido, desligue e misture o requeijão.
Finalize com a cebolinha e sirva na hora.', 'Fogo alto deixa o ovo borrachudo e soltando água.
Como guardar: melhor comer na hora. Se sobrar, até 1 dia na geladeira.', '[{"food_id":489,"name":"Ovo","quantity":4,"unit":"un","grams":200,"note":null},{"food_id":262,"name":"Manteiga","quantity":1,"unit":"colher_cha","grams":null,"note":null},{"food_id":468,"name":"Requeijão light","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Sal","quantity":1,"unit":"pitada","grams":null,"note":null},{"food_id":108,"name":"Cebolinha","quantity":1,"unit":"colher_sopa","grams":null,"note":"picada"}]'::jsonb),
('rs-004', 'Em uma tigela, misture o ovo, a goma, o iogurte e o queijo até virar um creme liso.
Unte uma frigideira pequena (de 14 a 16 cm) e aqueça em fogo baixo.
Despeje a massa, tampe e deixe 3 minutos, até a superfície firmar.
Vire com uma espátula e doure o outro lado por mais 2 minutos com a frigideira destampada.
Corte ao meio e recheie como quiser ou coma puro.', 'Recheio sugerido: frango desfiado, requeijão light ou peito de peru.
Como guardar: até 2 dias na geladeira. Volte à frigideira para ficar crocante de novo.', '[{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":124,"name":"Goma de tapioca","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":464,"name":"Queijo parmesão ralado","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-005', 'Coloque todos os ingredientes em uma tigela.
Misture com uma colher e depois com as mãos até formar uma massa que não gruda (se grudar, mais 1 colher de goma).
Faça 8 bolinhas do tamanho de uma noz.
Coloque na cesta da air fryer com espaço entre elas.
Asse a 180 °C por 12 minutos, até dourar por baixo.', 'Congelar: congele as bolinhas cruas em uma bandeja, depois passe para um saco. Duram 3 meses. Asse direto do congelador, por 15 minutos.
Como guardar assado: 2 dias em pote fechado. Aqueça 3 minutos na air fryer.', '[{"food_id":124,"name":"Goma de tapioca","quantity":1,"unit":"xicara","grams":140,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":464,"name":"Queijo parmesão ralado","quantity":50,"unit":"g","grams":null,"note":null},{"food_id":null,"name":"Sal","quantity":1,"unit":"pitada","grams":null,"note":null}]'::jsonb),
('rs-006', 'Misture a farinha, o fermento e o sal. Junte o iogurte e misture até formar uma massa macia.
Polvilhe farinha na bancada e sove por 1 minuto. Divida em 2 bolas.
Misture o frango com o requeijão.
Abra cada bola com as mãos, coloque o recheio no centro e feche, juntando as bordas como uma trouxinha.
Coloque com a emenda para baixo na air fryer e asse a 180 °C por 12 minutos.', 'Varie o recheio: atum com milho, ricota com espinafre ou carne moída.
Como guardar: 3 dias na geladeira. Congelar: até 2 meses, embalado um a um. Aqueça 6 minutos na air fryer.', '[{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":35,"name":"Farinha de trigo","quantity":1,"unit":"xicara","grams":120,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_cha","grams":null,"note":null},{"food_id":null,"name":"Sal","quantity":1,"unit":"pitada","grams":null,"note":null},{"food_id":409,"name":"Peito de frango","quantity":100,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":468,"name":"Requeijão light","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-007', 'Misture o flocão, a água e o sal com as mãos até ficar úmido por igual. Deixe descansar 10 minutos.
Coloque água no fundo da cuscuzeira, até a marca, e leve ao fogo.
Coloque metade do flocão, depois o queijo e cubra com o resto, sem apertar.
Tampe e cozinhe por 10 minutos depois que a água ferver.
Enquanto isso, frite ou mexa os ovos. Sirva o cuscuz com os ovos por cima.', 'Sem cuscuzeira: micro-ondas em pote tampado com 2 colheres de água, por 3 minutos.
Como guardar: 3 dias na geladeira. Aqueça com um respingo de água.', '[{"food_id":33,"name":"Flocão de milho","quantity":1,"unit":"xicara","grams":120,"note":null},{"food_id":null,"name":"Água","quantity":120,"unit":"ml","grams":null,"note":null},{"food_id":null,"name":"Sal","quantity":1,"unit":"pitada","grams":null,"note":null},{"food_id":489,"name":"Ovo","quantity":2,"unit":"un","grams":100,"note":null},{"food_id":463,"name":"Queijo mozarela light","quantity":40,"unit":"g","grams":null,"note":null}]'::jsonb),
('rs-008', 'Bata o ovo, a goma e o sal com um garfo até não ter grumos.
Despeje em frigideira antiaderente untada, em fogo médio, e espalhe girando a frigideira.
Quando as bordas soltarem (cerca de 1 minuto), vire.
Coloque o frango e o requeijão em metade, dobre e deixe mais 1 minuto.', 'Para versão doce: troque o recheio por banana e canela.
Como guardar: melhor na hora. A massa crua não deve ser guardada.', '[{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":124,"name":"Goma de tapioca","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":409,"name":"Peito de frango","quantity":50,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":468,"name":"Requeijão light","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Sal","quantity":1,"unit":"pitada","grams":null,"note":null}]'::jsonb),
('rs-009', 'Em um pote de vidro com tampa, coloque a aveia, o cacau e o mel.
Junte o iogurte e o leite e misture até não ver pó de cacau.
Cubra com o morango picado.
Tampe e leve à geladeira por no mínimo 4 horas (o ideal é de um dia para o outro).
Coma gelado, direto do pote.', 'Monte 3 potes no domingo e tenha café pronto até terça.
Como guardar: até 3 dias na geladeira, bem tampado. Não congele.', '[{"food_id":7,"name":"Aveia em flocos","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":458,"name":"Leite","quantity":50,"unit":"ml","grams":null,"note":null},{"food_id":null,"name":"Cacau em pó 100%","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_cha","grams":null,"note":null},{"food_id":239,"name":"Morango","quantity":5,"unit":"un","grams":60,"note":"picado"}]'::jsonb),
('rs-010', 'Amasse a banana com um garfo dentro do pote.
Junte a aveia, o leite e a canela e misture bem.
Coloque a pasta de amendoim por cima, sem misturar.
Tampe e deixe na geladeira de um dia para o outro.', 'Sem lactose: use bebida vegetal de amêndoas ou aveia.
Como guardar: até 3 dias na geladeira.', '[{"food_id":7,"name":"Aveia em flocos","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":458,"name":"Leite","quantity":120,"unit":"ml","grams":null,"note":null},{"food_id":182,"name":"Banana prata","quantity":1,"unit":"un","grams":90,"note":"amassada"},{"food_id":null,"name":"Pasta de amendoim integral","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Canela","quantity":1,"unit":"pitada","grams":null,"note":null}]'::jsonb),
('rs-011', 'Amasse as bananas com um garfo até virar um purê com poucos pedaços.
Junte os ovos e a aveia e misture bem. Deixe descansar 5 minutos para a aveia hidratar.
Aqueça uma frigideira antiaderente untada em fogo baixo.
Coloque 2 colheres de sopa de massa por panqueca, sem espalhar.
Quando aparecerem furinhos em cima (cerca de 2 minutos), vire com cuidado e doure mais 1 minuto.', 'Fogo baixo é essencial: a banana queima rápido.
Como guardar: 3 dias na geladeira. Congelar: até 2 meses, com papel-manteiga entre elas. Aqueça na frigideira.', '[{"food_id":182,"name":"Banana prata","quantity":2,"unit":"un","grams":180,"note":"bem madura, com pintinhas"},{"food_id":489,"name":"Ovo","quantity":2,"unit":"un","grams":100,"note":null},{"food_id":7,"name":"Aveia em flocos","quantity":4,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-012', 'Coloque o leite, a aveia, o leite em pó e o cacau em uma panela pequena e misture frio.
Leve ao fogo baixo mexendo sem parar.
Em 3 a 5 minutos ele engrossa. Desligue quando estiver cremoso, ele firma mais ao esfriar.
Adoce com o mel e sirva.', 'Com whey: tire do fogo e misture 1 dosador de whey de chocolate no lugar do leite em pó.
Como guardar: 2 dias na geladeira. Aqueça com um pouco de leite.', '[{"food_id":7,"name":"Aveia em flocos","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":458,"name":"Leite","quantity":200,"unit":"ml","grams":null,"note":null},{"food_id":456,"name":"Leite em pó desnatado","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Cacau em pó 100%","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_cha","grams":null,"note":null}]'::jsonb),
('rs-013', 'Peneire a goma na frigideira fria e espalhe em disco.
Leve ao fogo médio até grudar, cerca de 1 minuto, e vire.
Coloque o queijo e a banana em metade e polvilhe canela.
Dobre e deixe mais 1 minuto para o queijo amolecer.', 'Como guardar: melhor na hora.', '[{"food_id":124,"name":"Goma de tapioca","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":182,"name":"Banana prata","quantity":1,"unit":"un","grams":90,"note":"em rodelas"},{"food_id":461,"name":"Queijo minas frescal","quantity":30,"unit":"g","grams":null,"note":"em fatias"},{"food_id":null,"name":"Canela","quantity":1,"unit":"pitada","grams":null,"note":null}]'::jsonb),
('rs-014', 'Ligue o forno a 180 °C. Unte 6 forminhas de muffin (ou use forminhas de silicone).
Bata os ovos com o sal.
Distribua a cenoura, o espinafre e o queijo nas forminhas.
Complete com os ovos batidos até 3/4 da altura.
Asse por 20 minutos, até firmar no centro. Espere 5 minutos para desenformar.', 'Na air fryer: forminhas de silicone, 160 °C por 12 minutos.
Como guardar: 4 dias na geladeira. Congelar: até 2 meses. Aqueça 1 minuto no micro-ondas.', '[{"food_id":489,"name":"Ovo","quantity":6,"unit":"un","grams":300,"note":null},{"food_id":110,"name":"Cenoura","quantity":1,"unit":"un","grams":120,"note":"ralada fina"},{"food_id":119,"name":"Espinafre","quantity":1,"unit":"xicara","grams":30,"note":"picado"},{"food_id":461,"name":"Queijo minas frescal","quantity":60,"unit":"g","grams":null,"note":"em cubos"},{"food_id":null,"name":"Sal","quantity":1,"unit":"pitada","grams":null,"note":null}]'::jsonb),
('rs-015', 'Bata os ovos, o leite e a canela em um prato fundo.
Passe cada fatia de pão rapidamente dos dois lados, sem encharcar.
Doure em frigideira antiaderente untada, em fogo médio, por 2 minutos de cada lado.
Sirva com rodelas de banana e um fio de mel, se quiser.', 'Na air fryer: 180 °C por 6 minutos, virando na metade.
Como guardar: 2 dias na geladeira. Congelar: até 1 mês. Aqueça na torradeira ou air fryer.', '[{"food_id":52,"name":"Pão de forma integral","quantity":4,"unit":"fatia","grams":null,"note":null},{"food_id":489,"name":"Ovo","quantity":2,"unit":"un","grams":100,"note":null},{"food_id":458,"name":"Leite","quantity":100,"unit":"ml","grams":null,"note":null},{"food_id":null,"name":"Canela","quantity":1,"unit":"colher_cha","grams":null,"note":null},{"food_id":182,"name":"Banana prata","quantity":1,"unit":"un","grams":90,"note":"para servir"}]'::jsonb),
('rs-016', 'Bata os ovos com o sal.
Despeje na frigideira untada em fogo médio e coloque logo as 2 fatias de pão lado a lado sobre o ovo cru.
Quando o ovo firmar (1 minuto), vire tudo de uma vez com uma espátula larga.
Dobre as sobras de ovo para dentro sobre os pães, coloque o queijo sobre uma fatia e feche com a outra.
Deixe mais 1 minuto de cada lado.', 'Como guardar: coma na hora.', '[{"food_id":489,"name":"Ovo","quantity":2,"unit":"un","grams":100,"note":null},{"food_id":52,"name":"Pão de forma integral","quantity":2,"unit":"fatia","grams":null,"note":null},{"food_id":461,"name":"Queijo minas frescal","quantity":20,"unit":"g","grams":null,"note":null},{"food_id":null,"name":"Sal","quantity":1,"unit":"pitada","grams":null,"note":null}]'::jsonb),
('rs-017', 'Toste a aveia em frigideira seca, em fogo médio, mexendo por 2 a 3 minutos até dourar e cheirar.
Coloque o iogurte em uma tigela.
Cubra com a aveia tostada, a castanha e a banana.
Finalize com o mel.', 'Toste 1 xícara de aveia de uma vez: dura 15 dias em pote de vidro fechado.', '[{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":7,"name":"Aveia em flocos","quantity":3,"unit":"colher_sopa","grams":null,"note":"tostada"},{"food_id":589,"name":"Castanha-do-pará","quantity":2,"unit":"un","grams":8,"note":"picada"},{"food_id":182,"name":"Banana prata","quantity":0.5,"unit":"un","grams":45,"note":"em rodelas"},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_cha","grams":null,"note":null}]'::jsonb),
('rs-018', 'Deixe a polpa 5 minutos fora do congelador e quebre em pedaços.
Bata no liquidificador com metade da banana e a água, parando para mexer com uma colher, até ficar grosso.
Coloque em uma tigela gelada.
Cubra com o resto da banana, o morango e a aveia.', 'Congele bananas maduras em rodelas: duram 3 meses e deixam tudo cremoso.', '[{"food_id":168,"name":"Polpa de açaí pura (sem xarope)","quantity":100,"unit":"g","grams":null,"note":null},{"food_id":182,"name":"Banana prata","quantity":1,"unit":"un","grams":90,"note":"congelada em rodelas"},{"food_id":null,"name":"Água","quantity":30,"unit":"ml","grams":null,"note":null},{"food_id":239,"name":"Morango","quantity":4,"unit":"un","grams":50,"note":null},{"food_id":7,"name":"Aveia em flocos","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-019', 'Cozinhe o ovo em água fervente por 8 minutos, passe para água fria e descasque.
Toste o pão.
Amasse o abacate com o limão e o sal.
Espalhe nas torradas e cubra com o ovo em rodelas.', 'Como guardar: o abacate amassado escurece. Guarde com plástico encostado na superfície, por até 1 dia.', '[{"food_id":52,"name":"Pão de forma integral","quantity":2,"unit":"fatia","grams":null,"note":null},{"food_id":163,"name":"Abacate","quantity":0.25,"unit":"un","grams":100,"note":null},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":220,"name":"Limão","quantity":0.5,"unit":"un","grams":30,"note":null},{"food_id":null,"name":"Sal","quantity":1,"unit":"pitada","grams":null,"note":null}]'::jsonb),
('rs-020', 'Amasse bem a batata-doce cozida.
Misture com o ovo, a goma e o sal até virar uma massa homogênea.
Despeje em frigideira untada, em fogo baixo, tampe e cozinhe 4 minutos.
Vire e doure mais 3 minutos.
Corte e recheie com frango, queijo ou ovo.', 'Como guardar: 3 dias na geladeira.', '[{"food_id":89,"name":"Batata-doce","quantity":0.5,"unit":"un","grams":100,"note":"cozida e amassada"},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":124,"name":"Goma de tapioca","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Sal","quantity":1,"unit":"pitada","grams":null,"note":null}]'::jsonb),
('rs-021', 'Amasse a banana na própria caneca.
Junte o ovo e bata com um garfo.
Misture a aveia e a canela e por último o fermento, mexendo de leve.
Leve ao micro-ondas por 1 minuto e 30 segundos. Espete um palito: se sair limpo, está pronto.', 'Use caneca grande, ele cresce.', '[{"food_id":182,"name":"Banana prata","quantity":1,"unit":"un","grams":90,"note":"madura"},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":7,"name":"Aveia em flocos","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_cha","grams":null,"note":null},{"food_id":null,"name":"Canela","quantity":1,"unit":"pitada","grams":null,"note":null}]'::jsonb),
('rs-022', 'Pique os morangos e leve ao fogo baixo com o mel, amassando com um garfo.
Cozinhe por 8 minutos, até soltar o caldo e ficar pastoso.
Desligue, misture a chia e espere esfriar: ela vai engrossar a geleia.
Monte copos com iogurte e geleia em camadas.', 'Como guardar a geleia: 7 dias na geladeira em vidro fechado. Congelar: até 3 meses em forminhas de gelo.', '[{"food_id":239,"name":"Morango","quantity":15,"unit":"un","grams":180,"note":null},{"food_id":null,"name":"Chia","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":2,"unit":"un","grams":340,"note":null}]'::jsonb),
('rs-023', 'Recheio: refogue a cebola e o alho em um fio de azeite, junte o frango, o sal e o cheiro-verde e deixe 3 minutos. Espere esfriar.
Massa: amasse a batata-doce ainda morna até ficar lisa, junte a goma e uma pitada de sal e misture até desgrudar das mãos.
Pegue uma bola de massa do tamanho de um limão, abra na palma da mão, coloque 1 colher de recheio e feche puxando a massa para cima, no formato de coxinha.
Passe cada coxinha na água e depois na aveia, cobrindo bem.
Asse na air fryer a 200 °C por 18 a 20 minutos, ou no forno a 200 °C por 25 minutos, até dourar.', 'Se a massa grudar nas mãos, molhe as mãos ou junte mais 1 colher de goma.
Congelar: congele as coxinhas cruas e empanadas em bandeja, depois passe para um saco. Duram 3 meses. Asse direto do congelador, com 5 minutos a mais.
Como guardar assadas: 3 dias na geladeira.', '[{"food_id":89,"name":"Batata-doce","quantity":2,"unit":"un","grams":400,"note":"cozida e amassada"},{"food_id":124,"name":"Goma de tapioca","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":409,"name":"Peito de frango","quantity":300,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":107,"name":"Cebola","quantity":0.5,"unit":"un","grams":60,"note":"picada"},{"food_id":82,"name":"Alho","quantity":2,"unit":"dente","grams":null,"note":"picado"},{"food_id":7,"name":"Aveia em flocos finos","quantity":4,"unit":"colher_sopa","grams":null,"note":"para empanar"},{"food_id":null,"name":"Sal e cheiro-verde","quantity":1,"unit":"gosto","grams":null,"note":null}]'::jsonb),
('rs-024', 'Triture o frango cozido no processador ou desfie bem fino com dois garfos.
Misture o frango com o alho amassado, o sal e a salsinha.
Pegue uma porção, abra na mão, coloque um pouquinho de requeijão e feche em formato de coxinha.
Passe no ovo batido e depois na aveia.
Asse na air fryer a 200 °C por 15 a 18 minutos.', 'Congelar: cruas e empanadas, até 3 meses.
Como guardar: 3 dias na geladeira. Aqueça 5 minutos na air fryer para voltar a ficar crocante.', '[{"food_id":409,"name":"Peito de frango","quantity":500,"unit":"g","grams":null,"note":"cozido"},{"food_id":468,"name":"Requeijão light","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":82,"name":"Alho","quantity":2,"unit":"dente","grams":null,"note":null},{"food_id":7,"name":"Aveia em flocos finos","quantity":4,"unit":"colher_sopa","grams":null,"note":"para empanar"},{"food_id":null,"name":"Sal e salsinha","quantity":1,"unit":"gosto","grams":null,"note":null}]'::jsonb),
('rs-025', 'Massa: misture as farinhas e o sal, junte a manteiga em pedaços e esfarele com as pontas dos dedos até parecer areia.
Junte o iogurte e amasse só até unir. Embrulhe em plástico e leve à geladeira por 15 minutos.
Recheio: misture o frango, o requeijão e sal a gosto.
Forre forminhas de empada com a massa, apertando no fundo e nas laterais. Recheie.
Cubra com um disquinho de massa, aperte as bordas e pincele gema.
Asse a 180 °C por 25 minutos, até dourar.', 'Sem glúten: use só farinha de aveia sem glúten e 2 colheres de goma de tapioca no lugar do trigo.
Congelar: assadas, até 3 meses. Aqueça 10 minutos no forno ou 6 na air fryer.', '[{"food_id":7,"name":"Farinha de aveia","quantity":1.5,"unit":"xicara","grams":135,"note":null},{"food_id":35,"name":"Farinha de trigo","quantity":0.5,"unit":"xicara","grams":60,"note":null},{"food_id":262,"name":"Manteiga","quantity":3,"unit":"colher_sopa","grams":null,"note":"gelada"},{"food_id":448,"name":"Iogurte natural","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Sal","quantity":1,"unit":"pitada","grams":null,"note":null},{"food_id":409,"name":"Peito de frango","quantity":250,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":468,"name":"Requeijão light","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":489,"name":"Gema de ovo","quantity":1,"unit":"un","grams":20,"note":"para pincelar"}]'::jsonb),
('rs-026', 'Misture o polvilho, a farinha, a manteiga, o ovo e uma pitada de sal até formar massa lisa. Se esfarelar, 1 colher de água.
Refogue o palmito e o tomate por 3 minutos e misture o requeijão.
Forre as forminhas com a massa, recheie e cubra com mais massa.
Asse a 180 °C por 25 minutos.', 'Congelar: assadas, até 3 meses.', '[{"food_id":146,"name":"Polvilho doce","quantity":1,"unit":"xicara","grams":140,"note":null},{"food_id":7,"name":"Farinha de aveia sem glúten","quantity":0.5,"unit":"xicara","grams":45,"note":null},{"food_id":262,"name":"Manteiga","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":139,"name":"Palmito pupunha","quantity":200,"unit":"g","grams":null,"note":"picado"},{"food_id":468,"name":"Requeijão light","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":"picado sem semente"}]'::jsonb),
('rs-027', 'Misture o frango, o requeijão, o milho e sal a gosto.
Corte a massa em retângulos de 10 cm.
Coloque 1 colher de recheio em metade, dobre e aperte as bordas com um garfo.
Pincele ovo batido por cima.
Asse na air fryer a 200 °C por 10 a 12 minutos ou no forno a 200 °C por 15 minutos, até dourar e formar bolhas.', 'Não exagere no recheio: a massa abre no forno.
Congelar: crus, separados com plástico, até 3 meses. Asse direto do congelador.', '[{"food_id":59,"name":"Massa de pastel em rolo","quantity":300,"unit":"g","grams":null,"note":null},{"food_id":409,"name":"Peito de frango","quantity":250,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":468,"name":"Requeijão light","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":45,"name":"Milho verde","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":"para pincelar"}]'::jsonb),
('rs-028', 'Refogue a cebola e o alho, junte a carne e cozinhe mexendo até perder a cor rosada e secar a água.
Junte o tomate e sal e cozinhe mais 3 minutos. Espere esfriar totalmente.
Recheie os quadrados de massa, feche com um garfo e pincele ovo.
Asse a 200 °C por 12 a 15 minutos.', 'Recheio quente rasga a massa: espere esfriar.
Congelar: crus até 3 meses; recheio separado também congela por 3 meses.', '[{"food_id":59,"name":"Massa de pastel em rolo","quantity":300,"unit":"g","grams":null,"note":null},{"food_id":376,"name":"Carne moída (patinho)","quantity":300,"unit":"g","grams":null,"note":null},{"food_id":107,"name":"Cebola","quantity":0.5,"unit":"un","grams":60,"note":"picada"},{"food_id":82,"name":"Alho","quantity":2,"unit":"dente","grams":null,"note":null},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":"picado"},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null}]'::jsonb),
('rs-029', 'Corte a massa em tiras de 5 cm de largura.
Coloque frango e queijo em uma ponta e enrole.
Pincele ovo.
Asse na air fryer a 200 °C por 8 a 10 minutos.', 'Congelar: crus, até 3 meses.', '[{"food_id":59,"name":"Massa de pastel em rolo","quantity":200,"unit":"g","grams":null,"note":null},{"food_id":409,"name":"Peito de frango","quantity":150,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":463,"name":"Queijo mozarela light","quantity":60,"unit":"g","grams":null,"note":"ralado"},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null}]'::jsonb),
('rs-030', 'Recheio cru: misture a carne, o tomate, a cebola, o suco de limão, sal e hortelã ou salsinha.
Massa: misture as farinhas, o fermento e o sal. Junte o iogurte e o azeite e amasse até ficar macia e lisa (se grudar, mais farinha).
Divida em 12 bolinhas e abra cada uma em disco de 10 cm.
Coloque 1 colher de recheio no centro e feche em triângulo, puxando 3 pontas e apertando bem.
Asse a 200 °C por 20 minutos ou na air fryer a 180 °C por 12 minutos.', 'A carne vai crua: assa junto com a massa e fica suculenta.
Congelar: assadas, até 3 meses. Aqueça 6 minutos na air fryer.', '[{"food_id":35,"name":"Farinha de trigo","quantity":2,"unit":"xicara","grams":240,"note":null},{"food_id":32,"name":"Farinha de trigo integral","quantity":0.5,"unit":"xicara","grams":60,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":260,"name":"Azeite","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":376,"name":"Carne moída (patinho)","quantity":300,"unit":"g","grams":null,"note":null},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":"picado"},{"food_id":107,"name":"Cebola","quantity":0.5,"unit":"un","grams":60,"note":"picada"},{"food_id":220,"name":"Limão","quantity":0.5,"unit":"un","grams":40,"note":"suco"}]'::jsonb),
('rs-031', 'Faça a massa como na esfirra fechada: farinha, fermento, sal, iogurte e azeite, até ficar lisa.
Abra discos de 8 cm e faça uma borda apertando com os dedos.
Misture o frango com o requeijão e espalhe no centro de cada disco.
Asse a 200 °C por 15 minutos.', 'Congelar: até 3 meses.', '[{"food_id":35,"name":"Farinha de trigo","quantity":2,"unit":"xicara","grams":240,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":260,"name":"Azeite","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":409,"name":"Peito de frango","quantity":250,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":468,"name":"Requeijão light","quantity":3,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-032', 'Misture o ovo, a aveia, o iogurte, o fermento e uma pitada de sal.
Despeje em frigideira pequena untada, em fogo baixo, tampe e deixe 4 minutos.
Vire o disco.
Espalhe o molho, o queijo, o tomate e orégano.
Tampe e deixe mais 4 minutos, até o queijo derreter.', 'Como guardar: 1 dia na geladeira. Aqueça na frigideira tampada.', '[{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":7,"name":"Farinha de aveia","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":513,"name":"Fermento químico","quantity":0.5,"unit":"colher_cha","grams":null,"note":null},{"food_id":160,"name":"Molho de tomate","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":463,"name":"Queijo mozarela light","quantity":30,"unit":"g","grams":null,"note":null},{"food_id":157,"name":"Tomate","quantity":0.5,"unit":"un","grams":50,"note":"em rodelas"}]'::jsonb),
('rs-033', 'Misture a farinha e o iogurte até formar uma massa macia que não gruda. Se usar farinha comum, junte 1 colher de chá de fermento.
Divida em 2 e abra cada parte no tamanho da cesta da air fryer, em cima de papel-manteiga.
Asse só a massa a 200 °C por 4 minutos.
Cubra com molho, queijo e temperos e volte por mais 5 minutos.', 'Congelar: discos pré-assados (passo 3), separados por papel-manteiga, até 2 meses.', '[{"food_id":35,"name":"Farinha de trigo com fermento","quantity":1,"unit":"xicara","grams":120,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":160,"name":"Molho de tomate","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":463,"name":"Queijo mozarela light","quantity":60,"unit":"g","grams":null,"note":null},{"food_id":null,"name":"Orégano e manjericão","quantity":1,"unit":"gosto","grams":null,"note":null}]'::jsonb),
('rs-034', 'Misture o frango moído, o ovo, o parmesão, sal e orégano.
Espalhe em assadeira com papel-manteiga formando um disco fino (cerca de 1 cm).
Asse a 200 °C por 15 minutos.
Cubra com molho, mozarela e tomate e volte ao forno por 10 minutos.', 'Como guardar: 2 dias na geladeira.', '[{"food_id":409,"name":"Peito de frango moído cru","quantity":300,"unit":"g","grams":null,"note":null},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":464,"name":"Queijo parmesão ralado","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":160,"name":"Molho de tomate","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":463,"name":"Queijo mozarela light","quantity":60,"unit":"g","grams":null,"note":null},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":null}]'::jsonb),
('rs-035', 'Espalhe o molho sobre os pães.
Cubra com o queijo, o tomate e o orégano.
Leve à air fryer a 180 °C por 6 a 8 minutos ou ao forno até o queijo derreter.', NULL, '[{"food_id":null,"name":"Pão sírio integral","quantity":2,"unit":"un","grams":120,"note":null},{"food_id":160,"name":"Molho de tomate","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":463,"name":"Queijo mozarela light","quantity":60,"unit":"g","grams":null,"note":null},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":"em rodelas"},{"food_id":null,"name":"Orégano","quantity":1,"unit":"gosto","grams":null,"note":null}]'::jsonb),
('rs-036', 'Misture a carne com a cebola, o alho e os temperos com as mãos, sem apertar demais.
Divida em 4 bolas e achate em discos de 1,5 cm, fazendo uma covinha no centro com o polegar (assim não estufa).
Grelhe em frigideira bem quente untada, 4 minutos de cada lado, sem apertar.
Sirva no pão integral com alface e tomate.', 'Congelar: crus, separados por papel-manteiga, até 3 meses. Grelhe ainda congelados, com 2 minutos a mais de cada lado.', '[{"food_id":376,"name":"Carne moída (patinho)","quantity":500,"unit":"g","grams":null,"note":null},{"food_id":107,"name":"Cebola","quantity":0.5,"unit":"un","grams":60,"note":"ralada"},{"food_id":82,"name":"Alho","quantity":2,"unit":"dente","grams":null,"note":"amassado"},{"food_id":null,"name":"Sal, pimenta e páprica","quantity":1,"unit":"gosto","grams":null,"note":null}]'::jsonb),
('rs-037', 'Misture todos os ingredientes. A aveia segura a massa.
Com as mãos molhadas, forme 4 discos.
Grelhe em frigideira untada, em fogo médio, 5 a 6 minutos de cada lado, até não ficar rosado por dentro.', 'Air fryer: 180 °C por 12 minutos, virando na metade.
Congelar: crus, até 3 meses.', '[{"food_id":409,"name":"Peito de frango moído cru","quantity":500,"unit":"g","grams":null,"note":null},{"food_id":7,"name":"Aveia em flocos","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":107,"name":"Cebola","quantity":0.5,"unit":"un","grams":60,"note":"ralada"},{"food_id":108,"name":"Cebolinha","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Sal e páprica","quantity":1,"unit":"gosto","grams":null,"note":null}]'::jsonb),
('rs-038', 'Amasse o grão-de-bico com um garfo ou bata no processador com pulsos, deixando alguns pedaços.
Junte a cebola e o alho picados, a salsa, a aveia e os temperos.
Forme 6 discos.
Asse a 200 °C por 20 minutos, virando na metade, ou doure na frigideira 4 minutos de cada lado.', 'Se a massa ficar mole, mais 1 colher de aveia.
Congelar: crus, até 3 meses.', '[{"food_id":575,"name":"Grão-de-bico","quantity":300,"unit":"g","grams":null,"note":"cozido e escorrido"},{"food_id":7,"name":"Aveia em flocos","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":107,"name":"Cebola","quantity":0.5,"unit":"un","grams":60,"note":null},{"food_id":82,"name":"Alho","quantity":2,"unit":"dente","grams":null,"note":null},{"food_id":153,"name":"Salsa","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Sal e cominho","quantity":1,"unit":"gosto","grams":null,"note":null}]'::jsonb),
('rs-039', 'Bata o frango cru no processador com o ovo, o alho, o sal e a páprica até virar uma pasta.
Com as mãos molhadas, modele nuggets de 1 cm de espessura.
Passe cada um na aveia, apertando para grudar.
Asse na air fryer a 200 °C por 12 a 15 minutos, virando na metade.', 'Para empanar mais crocante: aveia misturada com 2 colheres de farinha de milho flocada.
Congelar: crus e empanados, em bandeja e depois em saco, até 3 meses. Asse direto do congelador.', '[{"food_id":409,"name":"Peito de frango","quantity":500,"unit":"g","grams":null,"note":"cru, em cubos"},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":82,"name":"Alho","quantity":1,"unit":"dente","grams":null,"note":null},{"food_id":7,"name":"Aveia em flocos finos","quantity":1,"unit":"xicara","grams":90,"note":"para empanar"},{"food_id":null,"name":"Sal e páprica","quantity":1,"unit":"gosto","grams":null,"note":null}]'::jsonb),
('rs-040', 'Triture o frango cozido.
Misture com a cenoura, o ovo, o queijo esfarelado e sal.
Modele os nuggets e empane na aveia.
Asse na air fryer a 200 °C por 12 minutos.', 'Congelar: até 3 meses.', '[{"food_id":409,"name":"Peito de frango","quantity":400,"unit":"g","grams":null,"note":"cozido"},{"food_id":110,"name":"Cenoura","quantity":1,"unit":"un","grams":120,"note":"ralada fina"},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":461,"name":"Queijo minas frescal","quantity":50,"unit":"g","grams":null,"note":null},{"food_id":7,"name":"Aveia em flocos finos","quantity":1,"unit":"xicara","grams":90,"note":null}]'::jsonb),
('rs-041', 'Recheio: refogue a cebola, junte a carne e cozinhe até secar. Acrescente o tomate e sal e deixe esfriar.
Massa: misture o leite morno, o fermento, o óleo, o ovo e 1 colher de chá de sal. Junte a farinha aos poucos e sove por 5 minutos até ficar lisa.
Cubra e deixe descansar 30 minutos, até dobrar de tamanho.
Abra a massa em retângulo, espalhe o recheio e enrole como rocambole. Corte em 10 fatias.
Coloque em forma untada, deixe crescer mais 15 minutos e asse a 180 °C por 30 minutos.', 'Congelar: assado, até 3 meses. Aqueça no forno 10 minutos.', '[{"food_id":35,"name":"Farinha de trigo","quantity":3,"unit":"xicara","grams":360,"note":null},{"food_id":458,"name":"Leite","quantity":200,"unit":"ml","grams":null,"note":"morno"},{"food_id":268,"name":"Óleo","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":514,"name":"Fermento biológico seco","quantity":10,"unit":"g","grams":null,"note":null},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":376,"name":"Carne moída (patinho)","quantity":400,"unit":"g","grams":null,"note":null},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":null},{"food_id":107,"name":"Cebola","quantity":0.5,"unit":"un","grams":60,"note":null}]'::jsonb),
('rs-042', 'Ligue o forno a 180 °C e unte uma forma de 20 cm.
Bata no liquidificador os ovos, o iogurte, o óleo, a aveia e 1 colher de chá de sal por 1 minuto.
Junte o fermento e mexa com uma colher.
Misture o frango, a cenoura e o milho em uma tigela com sal.
Coloque metade da massa na forma, espalhe o recheio e cubra com o resto da massa.
Asse por 40 minutos, até dourar e um palito sair seco.', 'Congelar: em fatias, embaladas uma a uma, até 3 meses. Aqueça 3 minutos no micro-ondas ou 8 na air fryer.
Como guardar: 4 dias na geladeira.', '[{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":268,"name":"Óleo","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":7,"name":"Aveia em flocos","quantity":1,"unit":"xicara","grams":90,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":409,"name":"Peito de frango","quantity":300,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":110,"name":"Cenoura","quantity":1,"unit":"un","grams":120,"note":"ralada"},{"food_id":45,"name":"Milho verde","quantity":3,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-043', 'Bata os ovos, o leite, o óleo, a aveia e o sal no liquidificador.
Misture o fermento com uma colher.
Misture o atum, o tomate e o milho.
Monte em forma untada: metade da massa, o recheio e o resto da massa.
Asse a 180 °C por 40 minutos.', 'Atum em água tem menos calorias que em óleo.
Congelar: em fatias, até 3 meses.', '[{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":458,"name":"Leite","quantity":1,"unit":"xicara","grams":200,"note":null},{"food_id":268,"name":"Óleo","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":7,"name":"Aveia em flocos","quantity":1,"unit":"xicara","grams":90,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":277,"name":"Atum","quantity":2,"unit":"lata","grams":240,"note":"escorrido"},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":"picado"},{"food_id":45,"name":"Milho verde","quantity":3,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-044', 'Creme: dissolva o amido no leite frio, leve ao fogo mexendo até engrossar e misture o requeijão, o frango, o milho e sal.
Massa: misture a farinha de aveia, a manteiga, o ovo e uma pitada de sal até formar uma farofa úmida.
Coloque o creme de frango em uma travessa.
Espalhe a farofa de aveia por cima, apertando levemente.
Asse a 200 °C por 25 a 35 minutos, até dourar.', 'Congelar: em potes individuais, até 3 meses.', '[{"food_id":409,"name":"Peito de frango","quantity":400,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":468,"name":"Requeijão light","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":458,"name":"Leite","quantity":200,"unit":"ml","grams":null,"note":null},{"food_id":42,"name":"Amido de milho","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":45,"name":"Milho verde","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":7,"name":"Farinha de aveia","quantity":1,"unit":"xicara","grams":90,"note":null},{"food_id":262,"name":"Manteiga","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null}]'::jsonb),
('rs-045', 'Misture os ovos, o iogurte, a farinha de aveia e sal. Junte o fermento.
Misture o frango e o tomate na massa.
Distribua em 6 forminhas de muffin untadas.
Asse a 180 °C por 25 minutos ou na air fryer a 160 °C por 15 minutos.', 'Congelar: até 3 meses.', '[{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":7,"name":"Farinha de aveia","quantity":6,"unit":"colher_sopa","grams":null,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_cha","grams":null,"note":null},{"food_id":409,"name":"Peito de frango","quantity":200,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":"picado"}]'::jsonb),
('rs-046', 'Misture os ovos, o iogurte, a farinha de aveia, sal e o fermento.
Junte o atum e o milho.
Coloque em forminhas de muffin untadas e asse a 180 °C por 25 minutos.', 'Congelar: até 3 meses.', '[{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":7,"name":"Farinha de aveia","quantity":6,"unit":"colher_sopa","grams":null,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_cha","grams":null,"note":null},{"food_id":277,"name":"Atum","quantity":1,"unit":"lata","grams":120,"note":"escorrido"},{"food_id":45,"name":"Milho verde","quantity":2,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-047', 'Misture os ovos, o leite, o óleo e sal.
Junte a farinha e misture até não ter grumos. Por último, o fermento.
Acrescente o frango e a cenoura.
Distribua em 8 forminhas e asse a 180 °C por 25 minutos.', 'Congelar: até 3 meses.', '[{"food_id":489,"name":"Ovo","quantity":2,"unit":"un","grams":100,"note":null},{"food_id":458,"name":"Leite","quantity":100,"unit":"ml","grams":null,"note":null},{"food_id":268,"name":"Óleo","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":32,"name":"Farinha de trigo integral","quantity":1,"unit":"xicara","grams":120,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":409,"name":"Peito de frango","quantity":150,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":110,"name":"Cenoura","quantity":1,"unit":"un","grams":120,"note":"ralada"}]'::jsonb),
('rs-048', 'Misture os líquidos e o sal, junte a farinha e depois o fermento.
Acrescente o atum e o milho.
Distribua em forminhas e asse a 180 °C por 25 minutos.', 'Congelar: até 3 meses.', '[{"food_id":489,"name":"Ovo","quantity":2,"unit":"un","grams":100,"note":null},{"food_id":458,"name":"Leite","quantity":100,"unit":"ml","grams":null,"note":null},{"food_id":268,"name":"Óleo","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":32,"name":"Farinha de trigo integral","quantity":1,"unit":"xicara","grams":120,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":277,"name":"Atum","quantity":1,"unit":"lata","grams":120,"note":null},{"food_id":45,"name":"Milho verde","quantity":3,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-049', 'Massa: misture a farinha de aveia, a manteiga, 1 ovo e sal até formar massa. Forre o fundo e a lateral de uma forma de 22 cm e asse 10 minutos a 180 °C.
Refogue o alho-poró em um fio de azeite por 5 minutos.
Bata 3 ovos com a ricota, o leite e sal.
Espalhe o alho-poró sobre a massa e cubra com o creme.
Asse a 180 °C por 25 minutos, até firmar no centro.', 'Congelar: em fatias, até 2 meses.', '[{"food_id":7,"name":"Farinha de aveia","quantity":1.5,"unit":"xicara","grams":135,"note":null},{"food_id":262,"name":"Manteiga","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":489,"name":"Ovo","quantity":4,"unit":"un","grams":200,"note":null},{"food_id":83,"name":"Alho-poró","quantity":1,"unit":"un","grams":150,"note":"em rodelas finas"},{"food_id":469,"name":"Ricota","quantity":150,"unit":"g","grams":null,"note":null},{"food_id":458,"name":"Leite","quantity":100,"unit":"ml","grams":null,"note":null}]'::jsonb),
('rs-050', 'Misture tudo com as mãos até dar liga.
Faça bolinhas do tamanho de uma noz.
Asse a 200 °C por 25 minutos, virando na metade, ou na air fryer a 180 °C por 15 minutos.', 'Congelar: assados ou crus, até 3 meses.', '[{"food_id":376,"name":"Carne moída (patinho)","quantity":400,"unit":"g","grams":null,"note":null},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":7,"name":"Aveia em flocos","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":107,"name":"Cebola","quantity":0.5,"unit":"un","grams":60,"note":"ralada"},{"food_id":82,"name":"Alho","quantity":2,"unit":"dente","grams":null,"note":null},{"food_id":153,"name":"Salsa","quantity":2,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-051', 'Deixe o trigo de molho em água por 30 minutos e esprema bem com as mãos.
Misture o trigo, a carne, a cebola, a hortelã e sal até formar massa.
Espalhe em forma untada, alise e risque losangos com faca.
Regue com o azeite e asse a 200 °C por 35 minutos.', 'Congelar: assado e cortado, até 3 meses.', '[{"food_id":null,"name":"Trigo para kibe","quantity":1,"unit":"xicara","grams":160,"note":null},{"food_id":376,"name":"Carne moída (patinho)","quantity":500,"unit":"g","grams":null,"note":null},{"food_id":107,"name":"Cebola","quantity":1,"unit":"un","grams":120,"note":"ralada"},{"food_id":null,"name":"Hortelã","quantity":3,"unit":"colher_sopa","grams":null,"note":"picada"},{"food_id":260,"name":"Azeite","quantity":2,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-052', 'Misture o frango, a cenoura, o iogurte e sal.
Monte com a alface e o recheio.
Embrulhe em filme.', 'Como guardar: até 2 dias na geladeira. Leve em bolsa térmica.', '[{"food_id":52,"name":"Pão de forma integral","quantity":4,"unit":"fatia","grams":null,"note":null},{"food_id":409,"name":"Peito de frango","quantity":150,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":110,"name":"Cenoura","quantity":1,"unit":"un","grams":120,"note":"ralada"},{"food_id":448,"name":"Iogurte natural","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":78,"name":"Folha de alface","quantity":2,"unit":"un","grams":20,"note":null}]'::jsonb),
('rs-053', 'Amasse o atum com a ricota e misture o milho e sal.
Recheie o pão com a pasta e rodelas de tomate.', 'Como guardar: recheio 3 dias na geladeira; sanduíche montado, 1 dia.', '[{"food_id":52,"name":"Pão de forma integral","quantity":4,"unit":"fatia","grams":null,"note":null},{"food_id":277,"name":"Atum","quantity":1,"unit":"lata","grams":120,"note":"escorrido"},{"food_id":469,"name":"Ricota","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":45,"name":"Milho verde","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":null}]'::jsonb),
('rs-054', 'Tempere o frango com sal e páprica e grelhe em frigideira.
Espalhe o iogurte no wrap, coloque as folhas, o tomate e o frango.
Dobre as laterais e enrole bem apertado.', 'Como guardar: 1 dia na geladeira, embrulhado em filme.', '[{"food_id":null,"name":"Pão folha (wrap) integral","quantity":2,"unit":"un","grams":80,"note":null},{"food_id":409,"name":"Peito de frango","quantity":200,"unit":"g","grams":null,"note":"em tiras"},{"food_id":78,"name":"Folha de alface","quantity":4,"unit":"un","grams":40,"note":null},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":2,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-055', 'Creme: em uma panela, misture frio o leite, o leite em pó, o amido e o mel até dissolver.
Leve ao fogo baixo mexendo sem parar até engrossar como mingau firme (cerca de 6 minutos). Desligue.
Coloque o creme em 4 potinhos e cubra com os morangos cortados ao meio.
Cobertura: derreta o chocolate no micro-ondas em intervalos de 30 segundos, mexendo entre eles. Misture o iogurte até ficar brilhante.
Espalhe a cobertura sobre os morangos e leve à geladeira por 2 horas.', 'Com whey: troque o leite em pó por 1 dosador de whey de baunilha, misturado depois de desligar o fogo.
Como guardar: até 3 dias na geladeira, tampado. Não congele (o morango solta água).', '[{"food_id":458,"name":"Leite","quantity":300,"unit":"ml","grams":null,"note":null},{"food_id":456,"name":"Leite em pó desnatado","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":42,"name":"Amido de milho","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":239,"name":"Morango","quantity":15,"unit":"un","grams":180,"note":null},{"food_id":498,"name":"Chocolate meio amargo (70%)","quantity":80,"unit":"g","grams":null,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":3,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-056', 'Misture o iogurte com o mel.
Divida em 2 copos e coloque os morangos picados.
Derreta o chocolate no micro-ondas, de 30 em 30 segundos.
Despeje o chocolate quente sobre o iogurte gelado: ele endurece e vira uma casquinha.
Leve 10 minutos à geladeira e quebre a casquinha com a colher.', 'O iogurte precisa estar bem gelado para a casquinha firmar.
Como guardar: 2 dias na geladeira.', '[{"food_id":448,"name":"Iogurte natural","quantity":2,"unit":"un","grams":340,"note":null},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":498,"name":"Chocolate meio amargo (70%)","quantity":40,"unit":"g","grams":null,"note":null},{"food_id":239,"name":"Morango","quantity":6,"unit":"un","grams":70,"note":null}]'::jsonb),
('rs-057', 'Dissolva a gelatina na água quente, mexendo por 2 minutos.
Espere amornar (5 minutos) e bata no liquidificador com o iogurte por 1 minuto.
Distribua em 6 potinhos com o morango picado.
Leve à geladeira por 3 horas, até firmar.', 'Varie o sabor: gelatina de uva, limão ou maracujá.
Como guardar: até 4 dias na geladeira. Não congele.', '[{"food_id":515,"name":"Gelatina zero de morango (pacote)","quantity":1,"unit":"un","grams":10,"note":null},{"food_id":null,"name":"Água quente","quantity":250,"unit":"ml","grams":null,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":2,"unit":"un","grams":340,"note":null},{"food_id":239,"name":"Morango","quantity":8,"unit":"un","grams":100,"note":"picado"}]'::jsonb),
('rs-058', 'Prepare cada gelatina colorida com 250 ml de água quente, em potes separados. Leve à geladeira por 3 horas.
Corte as gelatinas firmes em cubinhos.
Hidrate a gelatina incolor conforme a embalagem e derreta no micro-ondas por 15 segundos.
Misture o iogurte, o mel e a gelatina incolor derretida.
Em uma forma, junte os cubinhos e o creme de iogurte. Leve à geladeira por 4 horas e corte em quadrados.', 'Como guardar: 4 dias na geladeira.', '[{"food_id":515,"name":"Gelatina zero (sabores diferentes)","quantity":3,"unit":"un","grams":30,"note":null},{"food_id":null,"name":"Água quente","quantity":750,"unit":"ml","grams":null,"note":null},{"food_id":null,"name":"Gelatina incolor sem sabor (pacote)","quantity":1,"unit":"un","grams":12,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":3,"unit":"un","grams":510,"note":null},{"food_id":507,"name":"Mel","quantity":2,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-059', 'Lave os morangos com o cabinho e seque muito bem com papel (água estraga o chocolate).
Derreta o chocolate no micro-ondas, de 30 em 30 segundos, mexendo.
Segure pelo cabinho e mergulhe 2/3 do morango no chocolate.
Passe na castanha picada, se quiser, e coloque em papel-manteiga.
Leve à geladeira por 15 minutos para firmar.', 'Como guardar: coma no mesmo dia ou no dia seguinte.', '[{"food_id":239,"name":"Morango","quantity":20,"unit":"un","grams":240,"note":"lavado e bem seco"},{"food_id":498,"name":"Chocolate meio amargo (70%)","quantity":60,"unit":"g","grams":null,"note":null},{"food_id":588,"name":"Castanha-de-caju","quantity":20,"unit":"g","grams":null,"note":"picada"}]'::jsonb),
('rs-060', 'Corte as bananas ao meio no comprimento, com casca.
Polvilhe canela e coloque o chocolate picado por cima.
Asse na air fryer a 180 °C por 8 a 10 minutos, até a banana ficar macia e o chocolate derreter.
Coma com colher, direto da casca.', 'Fica ótima com 1 colher de iogurte gelado por cima.', '[{"food_id":182,"name":"Banana prata","quantity":2,"unit":"un","grams":180,"note":null},{"food_id":null,"name":"Canela","quantity":1,"unit":"colher_cha","grams":null,"note":null},{"food_id":498,"name":"Chocolate meio amargo (70%)","quantity":20,"unit":"g","grams":null,"note":"picado"}]'::jsonb),
('rs-061', 'Corte as maçãs ao meio e tire as sementes com uma colher, formando uma cavidade.
Misture a aveia, o mel, a canela e as nozes.
Recheie as maçãs com a mistura.
Asse na air fryer a 180 °C por 15 minutos.', 'Como guardar: 2 dias na geladeira. Aqueça 3 minutos.', '[{"food_id":222,"name":"Maçã","quantity":2,"unit":"un","grams":300,"note":null},{"food_id":7,"name":"Aveia em flocos","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Canela","quantity":1,"unit":"colher_cha","grams":null,"note":null},{"food_id":597,"name":"Noz","quantity":2,"unit":"un","grams":10,"note":"picada"}]'::jsonb),
('rs-062', 'Ligue o forno a 180 °C.
Amasse as bananas e misture os ovos e o óleo.
Junte a aveia e a canela. Por último, o fermento.
Distribua em 10 forminhas de muffin e asse por 25 minutos.', 'Congelar: até 3 meses, em saco fechado. Descongele em temperatura ambiente ou 30 segundos no micro-ondas.
Como guardar: 4 dias em pote fechado.', '[{"food_id":182,"name":"Banana prata","quantity":3,"unit":"un","grams":270,"note":"madura"},{"food_id":489,"name":"Ovo","quantity":2,"unit":"un","grams":100,"note":null},{"food_id":268,"name":"Óleo","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":7,"name":"Aveia em flocos","quantity":1.5,"unit":"xicara","grams":135,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Canela","quantity":1,"unit":"colher_cha","grams":null,"note":null}]'::jsonb),
('rs-063', 'Misture os ovos, o iogurte, o óleo e o açúcar.
Junte a farinha de aveia e o cacau peneirados. Misture até ficar liso.
Acrescente o fermento e metade do chocolate picado.
Distribua nas forminhas e coloque o resto do chocolate por cima.
Asse a 180 °C por 25 minutos.', 'Com whey: troque 3 colheres de farinha de aveia por 1 dosador de whey de chocolate.
Congelar: até 3 meses.', '[{"food_id":489,"name":"Ovo","quantity":2,"unit":"un","grams":100,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":268,"name":"Óleo","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":7,"name":"Farinha de aveia","quantity":1.5,"unit":"xicara","grams":135,"note":null},{"food_id":null,"name":"Cacau em pó 100%","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":498,"name":"Chocolate meio amargo picado","quantity":40,"unit":"g","grams":null,"note":null}]'::jsonb),
('rs-064', 'Misture os ovos, o leite, o óleo e o açúcar.
Junte a farinha e a canela e misture até ficar liso.
Acrescente a maçã e por último o fermento.
Asse em forminhas a 180 °C por 25 minutos.', 'Congelar: até 3 meses.', '[{"food_id":489,"name":"Ovo","quantity":2,"unit":"un","grams":100,"note":null},{"food_id":458,"name":"Leite","quantity":100,"unit":"ml","grams":null,"note":null},{"food_id":268,"name":"Óleo","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":32,"name":"Farinha de trigo integral","quantity":1.5,"unit":"xicara","grams":180,"note":null},{"food_id":222,"name":"Maçã","quantity":1,"unit":"un","grams":150,"note":"em cubinhos"},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Canela","quantity":1,"unit":"colher_cha","grams":null,"note":null}]'::jsonb),
('rs-065', 'Ligue o forno a 180 °C e forre uma assadeira com papel-manteiga.
Amasse as bananas e misture a aveia, a uva-passa e a canela.
Faça bolinhas com 1 colher de sopa de massa e achate com as costas da colher.
Asse por 15 minutos, até dourar por baixo.', 'Ficam macios. Para crocantes, deixe 5 minutos a mais com o forno a 160 °C.
Como guardar: 4 dias em pote fechado. Congelar: até 2 meses.', '[{"food_id":182,"name":"Banana prata","quantity":2,"unit":"un","grams":180,"note":"madura"},{"food_id":7,"name":"Aveia em flocos","quantity":1.5,"unit":"xicara","grams":135,"note":null},{"food_id":null,"name":"Uva-passa","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Canela","quantity":1,"unit":"pitada","grams":null,"note":null}]'::jsonb),
('rs-066', 'Misture os três ingredientes até virar uma massa.
Faça bolinhas e achate com um garfo, fazendo um xadrez.
Asse a 180 °C por 10 a 12 minutos. Eles endurecem ao esfriar.', 'Como guardar: 5 dias em pote fechado.', '[{"food_id":null,"name":"Pasta de amendoim integral","quantity":1,"unit":"xicara","grams":250,"note":null},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":3,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-067', 'Misture tudo até formar uma massa grudenta.
Espalhe em forma forrada com papel-manteiga, apertando bem com as costas de uma colher.
Asse a 180 °C por 20 minutos.
Espere esfriar completamente antes de cortar.', 'Como guardar: 7 dias em pote fechado, separadas por papel-manteiga.', '[{"food_id":7,"name":"Aveia em flocos","quantity":2,"unit":"xicara","grams":180,"note":null},{"food_id":507,"name":"Mel","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":588,"name":"Castanha-de-caju","quantity":50,"unit":"g","grams":null,"note":"picada"},{"food_id":null,"name":"Uva-passa","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":489,"name":"Clara de ovo","quantity":1,"unit":"un","grams":30,"note":null}]'::jsonb),
('rs-068', 'Amasse a banana muito bem.
Junte a farinha de aveia, o cacau e a pasta de amendoim até formar massa de enrolar.
Faça 12 bolinhas e passe no coco ralado.
Leve à geladeira por 30 minutos.', 'Como guardar: 5 dias na geladeira. Congelar: 2 meses.', '[{"food_id":182,"name":"Banana prata","quantity":1,"unit":"un","grams":90,"note":"madura"},{"food_id":7,"name":"Farinha de aveia","quantity":1,"unit":"xicara","grams":90,"note":null},{"food_id":null,"name":"Cacau em pó 100%","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Pasta de amendoim integral","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":590,"name":"Coco ralado sem açúcar","quantity":2,"unit":"colher_sopa","grams":null,"note":"para enrolar"}]'::jsonb),
('rs-069', 'Misture o leite, o cacau e o mel até dissolver.
Junte a chia e mexa bem. Espere 5 minutos e mexa de novo para não empelotar.
Leve à geladeira por 4 horas ou de um dia para o outro.
Sirva com banana em rodelas.', 'Sem lactose: use bebida vegetal.
Como guardar: 4 dias na geladeira.', '[{"food_id":null,"name":"Chia","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":458,"name":"Leite","quantity":250,"unit":"ml","grams":null,"note":null},{"food_id":null,"name":"Cacau em pó 100%","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":182,"name":"Banana prata","quantity":1,"unit":"un","grams":90,"note":"para servir"}]'::jsonb),
('rs-070', 'Forre uma peneira com um pano de prato limpo ou filtro de café de papel e apoie sobre uma tigela.
Coloque o iogurte na peneira, cubra e leve à geladeira por 6 a 8 horas.
Descarte o soro (ou use em bolos) e guarde o iogurte firme.
Sirva com mel, frutas ou granola.', 'Como guardar: 5 dias na geladeira.', '[{"food_id":448,"name":"Iogurte natural","quantity":4,"unit":"un","grams":680,"note":null},{"food_id":507,"name":"Mel","quantity":2,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-071', 'Ligue o forno a 180 °C e unte uma forma de bolo inglês.
Bata no liquidificador 3 bananas, os ovos e o óleo.
Despeje em uma tigela e misture a aveia, a uva-passa e a canela.
Junte o fermento e coloque na forma. Cubra com a última banana em rodelas.
Asse por 35 minutos, até um palito sair limpo.', 'Congelar: em fatias, até 3 meses.
Como guardar: 4 dias em pote fechado.', '[{"food_id":182,"name":"Banana prata","quantity":4,"unit":"un","grams":360,"note":"bem madura"},{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":268,"name":"Óleo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":7,"name":"Aveia em flocos","quantity":2,"unit":"xicara","grams":180,"note":null},{"food_id":null,"name":"Uva-passa","quantity":0.5,"unit":"xicara","grams":60,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Canela","quantity":1,"unit":"colher_cha","grams":null,"note":null}]'::jsonb),
('rs-072', 'Ligue o forno a 180 °C e unte uma forma.
Bata no liquidificador as cenouras, os ovos, o óleo e o açúcar até ficar bem liso.
Despeje em uma tigela e misture a farinha de aveia. Junte o fermento.
Asse por 40 minutos.
Cobertura: derreta o chocolate com a água quente e espalhe sobre o bolo ainda morno.', 'Congelar: sem cobertura, em fatias, até 3 meses.', '[{"food_id":110,"name":"Cenoura","quantity":3,"unit":"un","grams":360,"note":"em pedaços"},{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":268,"name":"Óleo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.75,"unit":"xicara","grams":120,"note":null},{"food_id":7,"name":"Farinha de aveia","quantity":2,"unit":"xicara","grams":180,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":498,"name":"Chocolate meio amargo","quantity":80,"unit":"g","grams":null,"note":"para a cobertura"},{"food_id":null,"name":"Água quente","quantity":3,"unit":"colher_sopa","grams":null,"note":"para a cobertura"}]'::jsonb),
('rs-073', 'Misture os ovos, o iogurte, o óleo e o açúcar.
Peneire a farinha de aveia e o cacau e misture até ficar liso.
Junte o fermento.
Asse a 180 °C por 35 minutos.', 'Com whey: troque meia xícara de farinha de aveia por 2 dosadores de whey de chocolate.
Congelar: em fatias, até 3 meses.', '[{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":268,"name":"Óleo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.75,"unit":"xicara","grams":120,"note":null},{"food_id":7,"name":"Farinha de aveia","quantity":1.5,"unit":"xicara","grams":135,"note":null},{"food_id":null,"name":"Cacau em pó 100%","quantity":0.5,"unit":"xicara","grams":50,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-074', 'Lave bem a laranja, corte em 8 pedaços e tire as sementes e o miolo branco do centro.
Bata no liquidificador a laranja, os ovos, o óleo e o açúcar por 2 minutos.
Misture a farinha em uma tigela e junte o fermento.
Asse a 180 °C por 40 minutos.', 'Congelar: até 3 meses.', '[{"food_id":214,"name":"Laranja","quantity":1,"unit":"un","grams":200,"note":"inteira, com casca, sem sementes"},{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":268,"name":"Óleo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.75,"unit":"xicara","grams":120,"note":null},{"food_id":32,"name":"Farinha de trigo integral","quantity":2,"unit":"xicara","grams":240,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-075', 'Corte 1 maçã em cubos e a outra em fatias finas.
Bata os ovos, o leite, o óleo e o açúcar.
Misture a farinha e a canela, depois os cubos de maçã e o fermento.
Coloque na forma e cubra com as fatias de maçã polvilhadas com canela.
Asse a 180 °C por 40 minutos.', 'Congelar: até 3 meses.', '[{"food_id":222,"name":"Maçã","quantity":2,"unit":"un","grams":300,"note":null},{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":458,"name":"Leite","quantity":1,"unit":"xicara","grams":200,"note":null},{"food_id":268,"name":"Óleo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.75,"unit":"xicara","grams":120,"note":null},{"food_id":32,"name":"Farinha de trigo integral","quantity":2,"unit":"xicara","grams":240,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Canela","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-076', 'Bata tudo no liquidificador, menos o fermento, por 2 minutos.
Junte o fermento e misture com colher.
Asse em forma untada a 180 °C por 40 minutos.', 'A massa é bem mole mesmo: é ela que forma a camada cremosa.
Congelar: até 2 meses.', '[{"food_id":43,"name":"Fubá","quantity":1.5,"unit":"xicara","grams":210,"note":null},{"food_id":458,"name":"Leite","quantity":2,"unit":"xicara","grams":400,"note":null},{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":268,"name":"Óleo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.75,"unit":"xicara","grams":120,"note":null},{"food_id":464,"name":"Queijo parmesão ralado","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-077', 'Bata os ovos, o leite de coco e o açúcar.
Misture o coco ralado e a farinha de aveia.
Junte o fermento e asse a 180 °C por 35 minutos.', 'Congelar: até 3 meses.', '[{"food_id":489,"name":"Ovo","quantity":4,"unit":"un","grams":200,"note":null},{"food_id":523,"name":"Leite de coco light","quantity":200,"unit":"ml","grams":null,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":590,"name":"Coco ralado sem açúcar","quantity":1,"unit":"xicara","grams":80,"note":null},{"food_id":7,"name":"Farinha de aveia sem glúten","quantity":1,"unit":"xicara","grams":90,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-078', 'Misture os ovos, o iogurte, o óleo, o açúcar e as raspas dos limões.
Junte a farinha e o fermento.
Asse a 180 °C por 35 minutos.
Calda: misture o suco dos limões com o mel e regue o bolo ainda quente, furado com garfo.', 'Congelar: até 3 meses.', '[{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":268,"name":"Óleo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.75,"unit":"xicara","grams":120,"note":null},{"food_id":32,"name":"Farinha de trigo integral","quantity":2,"unit":"xicara","grams":240,"note":null},{"food_id":220,"name":"Limão","quantity":2,"unit":"un","grams":160,"note":"raspas e suco"},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":2,"unit":"colher_sopa","grams":null,"note":"para a calda"}]'::jsonb),
('rs-079', 'Bata o milho, o leite, os ovos, o óleo e o açúcar por 3 minutos.
Junte o fubá e bata mais um pouco. Misture o fermento.
Asse a 180 °C por 40 minutos.', 'Congelar: até 2 meses.', '[{"food_id":45,"name":"Milho verde","quantity":2,"unit":"lata","grams":400,"note":"escorrido"},{"food_id":458,"name":"Leite","quantity":1,"unit":"xicara","grams":200,"note":null},{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":268,"name":"Óleo","quantity":0.25,"unit":"xicara","grams":40,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":43,"name":"Fubá","quantity":0.5,"unit":"xicara","grams":70,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-080', 'Bata a beterraba, os ovos, o óleo e o açúcar até ficar liso.
Misture a farinha de aveia e o cacau.
Junte o fermento e asse a 180 °C por 40 minutos.', 'Congelar: até 3 meses.', '[{"food_id":98,"name":"Beterraba","quantity":1,"unit":"un","grams":150,"note":"crua em pedaços"},{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":268,"name":"Óleo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.75,"unit":"xicara","grams":120,"note":null},{"food_id":7,"name":"Farinha de aveia","quantity":1.5,"unit":"xicara","grams":135,"note":null},{"food_id":null,"name":"Cacau em pó 100%","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-081', 'Misture o iogurte, os ovos, o óleo e o açúcar.
Junte a farinha e o fermento.
Asse a 180 °C por 35 minutos.', 'Varie: raspas de laranja, cacau ou frutas vermelhas na massa.
Congelar: até 3 meses.', '[{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":268,"name":"Óleo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.75,"unit":"xicara","grams":120,"note":null},{"food_id":32,"name":"Farinha de trigo integral","quantity":2,"unit":"xicara","grams":240,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-082', 'Bata o amendoim, os ovos, o leite, o óleo e o açúcar até ficar cremoso.
Misture a farinha de aveia e o fermento.
Asse a 180 °C por 35 minutos.', 'Congelar: até 3 meses.', '[{"food_id":557,"name":"Amendoim torrado sem pele","quantity":1,"unit":"xicara","grams":140,"note":null},{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":458,"name":"Leite","quantity":1,"unit":"xicara","grams":200,"note":null},{"food_id":268,"name":"Óleo","quantity":0.25,"unit":"xicara","grams":40,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.75,"unit":"xicara","grams":120,"note":null},{"food_id":7,"name":"Farinha de aveia sem glúten","quantity":1,"unit":"xicara","grams":90,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-083', 'Misture o ovo, o whey, a aveia e o leite na caneca.
Junte o fermento e mexa de leve.
Micro-ondas por 1 minuto e 10 segundos.', 'Sem whey: 2 colheres de leite em pó e 1 de cacau.', '[{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":null,"name":"Whey protein de chocolate (dosador)","quantity":1,"unit":"un","grams":30,"note":null},{"food_id":7,"name":"Farinha de aveia","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":458,"name":"Leite","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_cha","grams":null,"note":null}]'::jsonb),
('rs-084', 'Ligue o forno a 180 °C e unte uma forma.
Rale a mandioca crua no lado fino do ralador e esprema levemente em um pano para tirar o excesso de líquido.
Misture os ovos, o leite de coco, o açúcar, a manteiga e o coco ralado.
Junte a mandioca e misture bem (não leva fermento).
Asse por 45 minutos, até dourar bem por cima.', 'Mandioca congelada já descascada economiza tempo: descongele e rale.
Congelar: em fatias, até 3 meses.', '[{"food_id":130,"name":"Mandioca","quantity":500,"unit":"g","grams":null,"note":"crua e ralada fina"},{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":523,"name":"Leite de coco light","quantity":200,"unit":"ml","grams":null,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":590,"name":"Coco ralado sem açúcar","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":262,"name":"Manteiga","quantity":1,"unit":"colher_sopa","grams":null,"note":"derretida"}]'::jsonb),
('rs-085', 'Massa: misture os ovos, 1 iogurte, o óleo e o açúcar. Junte a farinha de aveia e o cacau, depois o fermento.
Asse em forma retangular a 180 °C por 35 minutos. Espere esfriar e esfarele ou corte em cubos.
Creme: misture os 2 iogurtes com o mel.
Em 6 potes, faça camadas: bolo, creme, morango picado. Repita e termine com morango.
Gele por 2 horas antes de servir.', 'Como guardar: 3 dias na geladeira. A massa sozinha congela por 3 meses.', '[{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":268,"name":"Óleo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":7,"name":"Farinha de aveia","quantity":1.5,"unit":"xicara","grams":135,"note":null},{"food_id":null,"name":"Cacau em pó 100%","quantity":0.5,"unit":"xicara","grams":50,"note":null},{"food_id":513,"name":"Fermento químico","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":448,"name":"Iogurte natural (para o creme)","quantity":2,"unit":"un","grams":340,"note":null},{"food_id":507,"name":"Mel","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":239,"name":"Morango","quantity":15,"unit":"un","grams":180,"note":null}]'::jsonb),
('rs-086', 'Descasque bananas bem maduras, corte em rodelas e congele em saco por pelo menos 6 horas.
Coloque as rodelas no processador ou liquidificador potente.
Bata, parando a cada 20 segundos para raspar as laterais com uma espátula.
Primeiro vira farofa, depois pasta e, de repente, fica cremoso como sorvete. Pare aí.
Sirva na hora (textura de sorvete italiano) ou leve 1 hora ao congelador para ficar firme.', 'Só funciona com banana bem madura e bem congelada.
Congelar: até 1 mês em pote fechado. Deixe 10 minutos fora antes de servir.', '[{"food_id":182,"name":"Banana prata","quantity":3,"unit":"un","grams":270,"note":"madura, congelada em rodelas"}]'::jsonb),
('rs-087', 'Bata a banana congelada no processador até ficar cremosa, raspando as laterais.
Junte o cacau e a pasta de amendoim e bata mais 20 segundos.
Sirva na hora ou congele por 1 hora.', 'Congelar: até 1 mês.', '[{"food_id":182,"name":"Banana prata","quantity":3,"unit":"un","grams":270,"note":"congelada"},{"food_id":null,"name":"Cacau em pó 100%","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Pasta de amendoim integral","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-088', 'Coloque o morango congelado, o iogurte e o mel no processador.
Bata até ficar cremoso, raspando as laterais.
Sirva na hora ou leve ao congelador por 1 hora.', 'Congelar: até 1 mês. Deixe 15 minutos fora antes de servir.', '[{"food_id":239,"name":"Morango congelado","quantity":300,"unit":"g","grams":null,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":507,"name":"Mel","quantity":2,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-089', 'Congele a manga em cubos por 6 horas.
Bata com o leite de coco e o mel até ficar cremoso.
Sirva na hora ou congele 1 hora.', 'Congelar: até 1 mês.', '[{"food_id":231,"name":"Manga","quantity":2,"unit":"un","grams":500,"note":"em cubos congelados"},{"food_id":523,"name":"Leite de coco light","quantity":100,"unit":"ml","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-090', 'Quebre a polpa congelada em pedaços.
Bata com a banana no processador até ficar firme e cremoso.
Sirva com morango e aveia.', 'Congelar: até 1 mês.', '[{"food_id":168,"name":"Polpa de açaí pura","quantity":200,"unit":"g","grams":null,"note":null},{"food_id":182,"name":"Banana prata","quantity":2,"unit":"un","grams":180,"note":"congelada"}]'::jsonb),
('rs-091', 'Bata o iogurte, a banana e o mel.
Coloque pedaços de morango nas forminhas de picolé.
Complete com o creme e coloque os palitos.
Congele por pelo menos 6 horas.
Para desenformar, passe a forminha por água morna por 10 segundos.', 'Congelar: até 2 meses.', '[{"food_id":448,"name":"Iogurte natural","quantity":2,"unit":"un","grams":340,"note":null},{"food_id":239,"name":"Morango","quantity":10,"unit":"un","grams":120,"note":null},{"food_id":182,"name":"Banana prata","quantity":1,"unit":"un","grams":90,"note":null},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-092', 'Misture o suco de limão, a água e o mel até dissolver.
Coloque uma folha de hortelã em cada forminha.
Complete com o líquido e coloque os palitos.
Congele por 6 horas.', 'Congelar: até 2 meses.', '[{"food_id":220,"name":"Limão","quantity":4,"unit":"un","grams":320,"note":"suco"},{"food_id":null,"name":"Água","quantity":400,"unit":"ml","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Folha de hortelã","quantity":6,"unit":"un","grams":3,"note":null}]'::jsonb),
('rs-093', 'Bata o abacaxi, a hortelã e a água.
Coloque nas forminhas com os palitos.
Congele por 6 horas.', 'Congelar: até 2 meses.', '[{"food_id":164,"name":"Abacaxi","quantity":500,"unit":"g","grams":null,"note":"em pedaços"},{"food_id":null,"name":"Folha de hortelã","quantity":6,"unit":"un","grams":3,"note":null},{"food_id":null,"name":"Água","quantity":100,"unit":"ml","grams":null,"note":null}]'::jsonb),
('rs-094', 'Bata o abacate, o limão, o mel e o leite até ficar bem liso.
Coloque em pote e congele por 2 horas, mexendo com garfo a cada 40 minutos.', 'Congelar: até 1 mês.', '[{"food_id":163,"name":"Abacate","quantity":1,"unit":"un","grams":400,"note":null},{"food_id":220,"name":"Limão","quantity":1,"unit":"un","grams":80,"note":"suco"},{"food_id":507,"name":"Mel","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":458,"name":"Leite","quantity":100,"unit":"ml","grams":null,"note":null}]'::jsonb),
('rs-095', 'Bata a banana congelada até ficar cremosa.
Junte a pasta de amendoim e o leite em pó e bata mais 20 segundos.
Sirva na hora ou congele 1 hora.', 'Congelar: até 1 mês.', '[{"food_id":182,"name":"Banana prata","quantity":3,"unit":"un","grams":270,"note":"congelada"},{"food_id":null,"name":"Pasta de amendoim integral","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":456,"name":"Leite em pó desnatado","quantity":2,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-096', 'Bata a banana congelada com o leite até ficar cremosa.
Junte o whey e bata mais 20 segundos.
Sirva na hora.', 'Congelar: até 1 mês.', '[{"food_id":182,"name":"Banana prata","quantity":2,"unit":"un","grams":180,"note":"congelada"},{"food_id":null,"name":"Whey protein de chocolate (dosador)","quantity":1,"unit":"un","grams":30,"note":null},{"food_id":458,"name":"Leite","quantity":50,"unit":"ml","grams":null,"note":null}]'::jsonb),
('rs-097', 'Bata a melancia com o limão e a hortelã.
Despeje em uma forma rasa e leve ao congelador.
A cada 30 minutos, raspe com um garfo, por 3 horas, até virar cristais.', 'Congelar: até 1 mês. Raspe de novo antes de servir.', '[{"food_id":235,"name":"Melancia","quantity":600,"unit":"g","grams":null,"note":"sem sementes"},{"food_id":220,"name":"Limão","quantity":0.5,"unit":"un","grams":40,"note":"suco"},{"food_id":null,"name":"Folha de hortelã","quantity":4,"unit":"un","grams":2,"note":null}]'::jsonb),
('rs-098', 'Hidrate a gelatina incolor conforme a embalagem e derreta no micro-ondas por 15 segundos.
Bata no liquidificador o iogurte, a polpa, o mel e a gelatina por 2 minutos, até espumar.
Distribua em 6 taças e leve à geladeira por 3 horas.', 'Como guardar: 3 dias na geladeira.', '[{"food_id":448,"name":"Iogurte natural","quantity":2,"unit":"un","grams":340,"note":null},{"food_id":233,"name":"Polpa de maracujá","quantity":200,"unit":"g","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Gelatina incolor sem sabor (pacote)","quantity":1,"unit":"un","grams":12,"note":null}]'::jsonb),
('rs-099', 'Bata no processador o abacate, o cacau, o mel e o sal até ficar totalmente liso.
Prove e ajuste o doce.
Distribua em taças e gele por 1 hora.', 'Como guardar: 2 dias na geladeira, com plástico encostado na superfície.', '[{"food_id":163,"name":"Abacate","quantity":1,"unit":"un","grams":400,"note":"maduro"},{"food_id":null,"name":"Cacau em pó 100%","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Sal","quantity":1,"unit":"pitada","grams":null,"note":null}]'::jsonb),
('rs-100', 'Misture tudo frio em uma panela até dissolver.
Leve ao fogo baixo mexendo sem parar.
Em 8 a 10 minutos fica cremoso e começa a desgrudar do fundo.
Coloque em potinhos e gele por 1 hora.', 'Com whey: troque o leite em pó por 1 dosador de whey de chocolate, fora do fogo.
Como guardar: 4 dias na geladeira.', '[{"food_id":458,"name":"Leite","quantity":200,"unit":"ml","grams":null,"note":null},{"food_id":456,"name":"Leite em pó desnatado","quantity":5,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Cacau em pó 100%","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":42,"name":"Amido de milho","quantity":1,"unit":"colher_cha","grams":null,"note":null}]'::jsonb),
('rs-101', 'Calda: derreta 2 colheres de açúcar mascavo com 2 de água em uma forma de pudim e espalhe.
Bata no liquidificador o leite, o leite em pó, os ovos, o resto do açúcar e a baunilha.
Despeje na forma e cubra com papel-alumínio.
Asse em banho-maria a 180 °C por 50 minutos.
Espere esfriar e leve à geladeira por 4 horas antes de desenformar.', 'Como guardar: 4 dias na geladeira.', '[{"food_id":458,"name":"Leite","quantity":500,"unit":"ml","grams":null,"note":null},{"food_id":456,"name":"Leite em pó desnatado","quantity":1,"unit":"xicara","grams":100,"note":null},{"food_id":489,"name":"Ovo","quantity":3,"unit":"un","grams":150,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Essência de baunilha","quantity":1,"unit":"colher_cha","grams":null,"note":null}]'::jsonb),
('rs-102', 'Prepare a gelatina conforme a embalagem e distribua em 6 copos com morango picado.
Leve à geladeira por 2 horas.
Bata o iogurte com o mel até ficar aerado e cubra a gelatina.', 'Como guardar: 3 dias na geladeira.', '[{"food_id":515,"name":"Gelatina zero de morango (pacote)","quantity":1,"unit":"un","grams":10,"note":null},{"food_id":null,"name":"Água","quantity":500,"unit":"ml","grams":null,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":239,"name":"Morango","quantity":8,"unit":"un","grams":100,"note":null}]'::jsonb),
('rs-103', 'Faça o creme: leite, leite em pó, amido e mel no fogo baixo, mexendo até engrossar.
Em potinhos, alterne biscoito quebrado, creme e morango.
Gele por 2 horas.', 'Como guardar: 3 dias na geladeira.', '[{"food_id":458,"name":"Leite","quantity":300,"unit":"ml","grams":null,"note":null},{"food_id":456,"name":"Leite em pó desnatado","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":42,"name":"Amido de milho","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":239,"name":"Morango","quantity":12,"unit":"un","grams":150,"note":null},{"food_id":8,"name":"Biscoito de maisena integral","quantity":8,"unit":"un","grams":40,"note":null}]'::jsonb),
('rs-104', 'Base: misture a aveia com metade do mel e coloque no fundo de 4 potes.
Creme: bata a ricota, o iogurte e o resto do mel até ficar liso.
Geleia: cozinhe os morangos amassados por 5 minutos e misture a chia.
Monte: base, creme e geleia por cima. Gele por 2 horas.', 'Como guardar: 3 dias na geladeira.', '[{"food_id":7,"name":"Aveia em flocos","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":469,"name":"Ricota","quantity":200,"unit":"g","grams":null,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":239,"name":"Morango","quantity":10,"unit":"un","grams":120,"note":null},{"food_id":null,"name":"Chia","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-105', 'Cozinhe o arroz na água com a canela em pau até secar (15 minutos).
Junte o leite e o açúcar e cozinhe em fogo baixo mexendo de vez em quando por 20 minutos, até ficar cremoso.
Sirva morno ou gelado com canela em pó.', 'Como guardar: 4 dias na geladeira.', '[{"food_id":4,"name":"Arroz","quantity":0.5,"unit":"xicara","grams":80,"note":null},{"food_id":null,"name":"Água","quantity":400,"unit":"ml","grams":null,"note":null},{"food_id":458,"name":"Leite","quantity":500,"unit":"ml","grams":null,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Canela em pau","quantity":1,"unit":"un","grams":2,"note":null}]'::jsonb),
('rs-106', 'Descasque as peras mantendo o cabinho.
Ferva a água com o mel e a canela, junte as peras e cozinhe em fogo baixo por 20 minutos.
Sirva com um pouco da calda e iogurte.', 'Como guardar: 4 dias na geladeira, na calda.', '[{"food_id":243,"name":"Pera","quantity":4,"unit":"un","grams":600,"note":null},{"food_id":null,"name":"Água","quantity":500,"unit":"ml","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Canela em pau","quantity":2,"unit":"un","grams":4,"note":null}]'::jsonb),
('rs-107', 'Cozinhe a abóbora com meio copo de água, o cravo e a canela em fogo baixo, tampado, por 20 minutos.
Amasse e junte o mel.
Cozinhe destampado mexendo até ficar pastoso e desgrudar do fundo.', 'Como guardar: 7 dias na geladeira em vidro. Congelar: 3 meses.', '[{"food_id":65,"name":"Abóbora cabotiá","quantity":1,"unit":"kg","grams":null,"note":"em cubos"},{"food_id":507,"name":"Mel","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Cravo-da-índia","quantity":4,"unit":"un","grams":1,"note":null},{"food_id":null,"name":"Canela em pau","quantity":1,"unit":"un","grams":2,"note":null}]'::jsonb),
('rs-108', 'Pique a goiaba e cozinhe com o mel e 2 colheres de água por 10 minutos, amassando.
Sirva o queijo em fatias com a geleia por cima.', 'Geleia: 7 dias na geladeira.', '[{"food_id":461,"name":"Queijo minas frescal","quantity":100,"unit":"g","grams":null,"note":null},{"food_id":200,"name":"Goiaba vermelha","quantity":2,"unit":"un","grams":300,"note":null},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-109', 'Coloque tudo no liquidificador.
Bata por 1 minuto, até ficar cremoso.
Sirva na hora.', 'Use banana congelada para ficar com textura de milk-shake e dispensar o gelo.
Como guardar: até 12 horas na geladeira, em garrafa fechada. Bata ou agite antes de beber.', '[{"food_id":182,"name":"Banana prata","quantity":2,"unit":"un","grams":180,"note":null},{"food_id":458,"name":"Leite","quantity":400,"unit":"ml","grams":null,"note":null},{"food_id":7,"name":"Aveia em flocos","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Canela","quantity":1,"unit":"pitada","grams":null,"note":null}]'::jsonb),
('rs-110', 'Bata tudo no liquidificador por 1 minuto.
Sirva gelado.', 'Morango congelado deixa a vitamina mais grossa.', '[{"food_id":239,"name":"Morango","quantity":10,"unit":"un","grams":120,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":458,"name":"Leite","quantity":200,"unit":"ml","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-111', 'Bata tudo por 1 minuto.
Sirva com gelo.', 'Como guardar: beba na hora, o abacate escurece.', '[{"food_id":163,"name":"Abacate","quantity":0.25,"unit":"un","grams":100,"note":null},{"food_id":458,"name":"Leite","quantity":400,"unit":"ml","grams":null,"note":null},{"food_id":null,"name":"Cacau em pó 100%","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-112', 'Bata tudo no liquidificador.
Sirva na hora.', NULL, '[{"food_id":226,"name":"Mamão papaia","quantity":0.5,"unit":"un","grams":150,"note":null},{"food_id":215,"name":"Suco de laranja","quantity":300,"unit":"ml","grams":null,"note":null},{"food_id":7,"name":"Aveia em flocos","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-113', 'Bata tudo por 1 minuto.
Beba na hora.', 'Sem whey: 2 colheres de sopa de leite em pó desnatado.', '[{"food_id":182,"name":"Banana prata","quantity":1,"unit":"un","grams":90,"note":"congelada"},{"food_id":458,"name":"Leite","quantity":250,"unit":"ml","grams":null,"note":null},{"food_id":null,"name":"Whey protein (dosador)","quantity":1,"unit":"un","grams":30,"note":null},{"food_id":null,"name":"Pasta de amendoim integral","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-114', 'Bata tudo até ficar liso.
Sirva gelado.', NULL, '[{"food_id":239,"name":"Morango congelado","quantity":150,"unit":"g","grams":null,"note":null},{"food_id":182,"name":"Banana prata","quantity":1,"unit":"un","grams":90,"note":null},{"food_id":582,"name":"Bebida de soja","quantity":300,"unit":"ml","grams":null,"note":null}]'::jsonb),
('rs-115', 'Lave bem a couve e tire o talo grosso.
Bata tudo no liquidificador por 1 minuto.
Beba sem coar para aproveitar as fibras.', 'Como guardar: beba em até 30 minutos (perde vitaminas).', '[{"food_id":115,"name":"Folha de couve","quantity":2,"unit":"un","grams":40,"note":null},{"food_id":222,"name":"Maçã","quantity":1,"unit":"un","grams":150,"note":null},{"food_id":220,"name":"Limão","quantity":1,"unit":"un","grams":80,"note":"suco"},{"food_id":null,"name":"Água gelada","quantity":400,"unit":"ml","grams":null,"note":null},{"food_id":null,"name":"Folha de hortelã","quantity":4,"unit":"un","grams":2,"note":null}]'::jsonb),
('rs-116', 'Esprema as laranjas.
Bata o suco com a cenoura picada.
Coe se preferir e sirva gelado.', NULL, '[{"food_id":214,"name":"Laranja","quantity":3,"unit":"un","grams":450,"note":"suco"},{"food_id":110,"name":"Cenoura","quantity":1,"unit":"un","grams":120,"note":null}]'::jsonb),
('rs-117', 'Bata a melancia com o gengibre e o limão.
Sirva com gelo.', NULL, '[{"food_id":235,"name":"Melancia","quantity":800,"unit":"g","grams":null,"note":null},{"food_id":null,"name":"Gengibre (pedaço de 2 cm)","quantity":1,"unit":"un","grams":10,"note":null},{"food_id":220,"name":"Limão","quantity":0.5,"unit":"un","grams":40,"note":"suco"}]'::jsonb),
('rs-118', 'Bata o café, o leite e o leite em pó com o gelo por 30 segundos, até espumar.
Sirva em copo alto.', 'Com whey de baunilha fica com gosto de frappuccino.', '[{"food_id":471,"name":"Café forte","quantity":100,"unit":"ml","grams":null,"note":"frio"},{"food_id":458,"name":"Leite","quantity":150,"unit":"ml","grams":null,"note":null},{"food_id":456,"name":"Leite em pó desnatado","quantity":1,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Pedras de gelo","quantity":4,"unit":"un","grams":100,"note":null}]'::jsonb),
('rs-119', 'Misture tudo frio em uma panela.
Leve ao fogo baixo mexendo até ferver e engrossar levemente.
Sirva com canela.', NULL, '[{"food_id":458,"name":"Leite","quantity":400,"unit":"ml","grams":null,"note":null},{"food_id":null,"name":"Cacau em pó 100%","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":493,"name":"Açúcar mascavo","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":42,"name":"Amido de milho","quantity":1,"unit":"colher_cha","grams":null,"note":null}]'::jsonb),
('rs-120', 'Ferva a água, desligue e deixe o hibisco em infusão por 10 minutos.
Coe, junte as rodelas de laranja e leve à geladeira.
Sirva com gelo.', 'Como guardar: 3 dias na geladeira.', '[{"food_id":null,"name":"Água","quantity":1,"unit":"L","grams":null,"note":null},{"food_id":null,"name":"Hibisco seco","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":214,"name":"Laranja","quantity":2,"unit":"un","grams":300,"note":"em rodelas"}]'::jsonb),
('rs-121', 'Coloque tudo em uma jarra.
Deixe 1 hora na geladeira antes de beber.', 'Como guardar: 1 dia na geladeira. Tire o limão depois de 4 horas para não amargar.', '[{"food_id":null,"name":"Água gelada","quantity":1,"unit":"L","grams":null,"note":null},{"food_id":142,"name":"Pepino","quantity":0.5,"unit":"un","grams":100,"note":"em rodelas"},{"food_id":220,"name":"Limão","quantity":1,"unit":"un","grams":80,"note":"em rodelas"},{"food_id":null,"name":"Folha de hortelã","quantity":6,"unit":"un","grams":3,"note":null}]'::jsonb),
('rs-122', 'Lave bem os limões, corte em 4 e tire o miolo branco.
Bata com a água e o mel por apenas 10 segundos (mais que isso amarga).
Coe e sirva com gelo na hora.', NULL, '[{"food_id":220,"name":"Limão","quantity":2,"unit":"un","grams":160,"note":"com casca"},{"food_id":null,"name":"Água gelada","quantity":800,"unit":"ml","grams":null,"note":null},{"food_id":507,"name":"Mel","quantity":3,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-123', 'Tempere o frango com sal e páprica.
Em panela grande com um fio de azeite, doure o frango em fogo alto por 5 minutos, sem mexer muito.
Junte a cebola e o alho e refogue 2 minutos.
Acrescente o brócolis e meia xícara de água, tampe e cozinhe 8 minutos.
Desligue, misture o requeijão e o leite até ficar cremoso.', 'Sirva com arroz integral ou purê de batata-doce.
Como guardar: 3 dias na geladeira. Congelar: até 3 meses em potes individuais.', '[{"food_id":409,"name":"Peito de frango","quantity":500,"unit":"g","grams":null,"note":"em cubos"},{"food_id":107,"name":"Cebola","quantity":1,"unit":"un","grams":120,"note":"picada"},{"food_id":82,"name":"Alho","quantity":2,"unit":"dente","grams":null,"note":null},{"food_id":101,"name":"Brócolis","quantity":2,"unit":"xicara","grams":200,"note":"em buquês"},{"food_id":468,"name":"Requeijão light","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":458,"name":"Leite","quantity":100,"unit":"ml","grams":null,"note":null},{"food_id":null,"name":"Sal e páprica","quantity":1,"unit":"gosto","grams":null,"note":null}]'::jsonb),
('rs-124', 'Doure o frango temperado com sal em um fio de azeite.
Junte a cebola e o alho e refogue até murchar.
Acrescente o extrato, a mostarda, o champignon e meia xícara de água. Cozinhe 10 minutos.
Desligue o fogo, espere 2 minutos e misture o iogurte (com fogo ligado ele talha).', 'Como guardar: 3 dias na geladeira. Congelar: 2 meses (pode separar um pouco ao descongelar; misture bem).', '[{"food_id":409,"name":"Peito de frango","quantity":500,"unit":"g","grams":null,"note":"em tiras"},{"food_id":107,"name":"Cebola","quantity":1,"unit":"un","grams":120,"note":null},{"food_id":82,"name":"Alho","quantity":2,"unit":"dente","grams":null,"note":null},{"food_id":158,"name":"Extrato de tomate","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Champignon fatiado","quantity":150,"unit":"g","grams":null,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":null,"name":"Mostarda","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-125', 'Amasse a batata-doce com o leite e sal até virar purê.
Refogue a cebola, junte a carne e cozinhe até secar. Acrescente o tomate e cozinhe 5 minutos.
Em um refratário, coloque a carne, cubra com o purê e o queijo.
Gratine no forno a 200 °C por 15 minutos.', 'Congelar: em potes individuais, até 3 meses. Aqueça no forno ou micro-ondas.', '[{"food_id":89,"name":"Batata-doce","quantity":3,"unit":"un","grams":600,"note":"cozida"},{"food_id":458,"name":"Leite","quantity":100,"unit":"ml","grams":null,"note":null},{"food_id":376,"name":"Carne moída (patinho)","quantity":500,"unit":"g","grams":null,"note":null},{"food_id":107,"name":"Cebola","quantity":1,"unit":"un","grams":120,"note":null},{"food_id":157,"name":"Tomate","quantity":2,"unit":"un","grams":200,"note":null},{"food_id":463,"name":"Queijo mozarela light","quantity":80,"unit":"g","grams":null,"note":null}]'::jsonb),
('rs-126', 'Bata a mandioca cozida com o leite e sal até ficar liso.
Refogue o frango com o tomate e o requeijão.
Monte em refratário: frango e purê por cima.
Gratine a 200 °C por 15 minutos.', 'Congelar: até 3 meses.', '[{"food_id":130,"name":"Mandioca","quantity":600,"unit":"g","grams":null,"note":"cozida"},{"food_id":458,"name":"Leite","quantity":150,"unit":"ml","grams":null,"note":null},{"food_id":409,"name":"Peito de frango","quantity":500,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":157,"name":"Tomate","quantity":2,"unit":"un","grams":200,"note":null},{"food_id":468,"name":"Requeijão light","quantity":2,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-127', 'Bata os ovos, o leite, a aveia e sal no liquidificador.
Faça discos finos em frigideira antiaderente untada, 1 minuto de cada lado.
Recheie com frango, enrole e coloque em refratário.
Cubra com molho e queijo e leve ao forno por 10 minutos.', 'Congelar: as massas, separadas com papel-manteiga, por 3 meses.', '[{"food_id":489,"name":"Ovo","quantity":2,"unit":"un","grams":100,"note":null},{"food_id":458,"name":"Leite","quantity":250,"unit":"ml","grams":null,"note":null},{"food_id":7,"name":"Farinha de aveia","quantity":1,"unit":"xicara","grams":90,"note":null},{"food_id":409,"name":"Peito de frango","quantity":300,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":160,"name":"Molho de tomate","quantity":300,"unit":"g","grams":null,"note":null},{"food_id":463,"name":"Queijo mozarela light","quantity":60,"unit":"g","grams":null,"note":null}]'::jsonb),
('rs-128', 'Grelhe as fatias de abobrinha em frigideira seca, 1 minuto de cada lado, para tirar a água.
Refogue a carne com sal e junte o molho.
Tempere a ricota com sal e ervas.
Monte camadas: molho, abobrinha, ricota, carne. Termine com molho e mozarela.
Asse a 200 °C por 30 minutos.', 'Grelhar a abobrinha antes impede a lasanha de virar sopa.
Congelar: até 2 meses.', '[{"food_id":71,"name":"Abobrinha","quantity":3,"unit":"un","grams":750,"note":"em fatias finas no comprimento"},{"food_id":376,"name":"Carne moída (patinho)","quantity":400,"unit":"g","grams":null,"note":null},{"food_id":160,"name":"Molho de tomate","quantity":400,"unit":"g","grams":null,"note":null},{"food_id":469,"name":"Ricota","quantity":200,"unit":"g","grams":null,"note":null},{"food_id":463,"name":"Queijo mozarela light","quantity":100,"unit":"g","grams":null,"note":null}]'::jsonb),
('rs-129', 'Refogue a cebola e o alho, junte a carne e cozinhe até secar.
Acrescente a cenoura ralada e o molho e cozinhe 15 minutos em fogo baixo.
Cozinhe o macarrão em água fervente com sal pelo tempo da embalagem.
Misture o molho ao macarrão escorrido.', 'A cenoura ralada some no molho e deixa mais docinho.
Congelar: o molho por 3 meses.', '[{"food_id":40,"name":"Macarrão integral","quantity":250,"unit":"g","grams":null,"note":null},{"food_id":376,"name":"Carne moída (patinho)","quantity":400,"unit":"g","grams":null,"note":null},{"food_id":107,"name":"Cebola","quantity":1,"unit":"un","grams":120,"note":null},{"food_id":82,"name":"Alho","quantity":2,"unit":"dente","grams":null,"note":null},{"food_id":160,"name":"Molho de tomate","quantity":400,"unit":"g","grams":null,"note":null},{"food_id":110,"name":"Cenoura","quantity":1,"unit":"un","grams":120,"note":"ralada"}]'::jsonb),
('rs-130', 'Doure o frango com sal em uma panela grande.
Junte o molho, a água e o macarrão cru.
Cozinhe em fogo médio mexendo de vez em quando, até a massa ficar al dente e o caldo engrossar (cerca de 12 minutos).
Desligue e misture o requeijão.', 'Como guardar: 3 dias na geladeira.', '[{"food_id":40,"name":"Macarrão integral","quantity":250,"unit":"g","grams":null,"note":null},{"food_id":409,"name":"Peito de frango","quantity":300,"unit":"g","grams":null,"note":"em cubos"},{"food_id":160,"name":"Molho de tomate","quantity":300,"unit":"g","grams":null,"note":null},{"food_id":null,"name":"Água","quantity":600,"unit":"ml","grams":null,"note":null},{"food_id":468,"name":"Requeijão light","quantity":2,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-131', 'Misture o arroz, o frango, a cenoura, o milho e o requeijão.
Coloque em refratário e cubra com o queijo.
Asse a 200 °C por 20 minutos.', 'Congelar: até 3 meses.', '[{"food_id":3,"name":"Arroz cozido","quantity":3,"unit":"xicara","grams":480,"note":null},{"food_id":409,"name":"Peito de frango","quantity":300,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":110,"name":"Cenoura","quantity":1,"unit":"un","grams":120,"note":"ralada"},{"food_id":45,"name":"Milho verde","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":468,"name":"Requeijão light","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":463,"name":"Queijo mozarela light","quantity":80,"unit":"g","grams":null,"note":null}]'::jsonb),
('rs-132', 'Tempere o frango com alho, limão e sal e deixe 15 minutos.
Misture a batata-doce com azeite e sal.
Coloque o frango na air fryer a 200 °C por 10 minutos.
Junte a batata-doce e asse mais 15 minutos, chacoalhando na metade.', 'Como guardar: 3 dias na geladeira.', '[{"food_id":399,"name":"Coxa de frango sem pele","quantity":4,"unit":"un","grams":400,"note":null},{"food_id":89,"name":"Batata-doce","quantity":1,"unit":"un","grams":250,"note":"em cubos"},{"food_id":82,"name":"Alho","quantity":3,"unit":"dente","grams":null,"note":null},{"food_id":220,"name":"Limão","quantity":1,"unit":"un","grams":80,"note":"suco"},{"food_id":260,"name":"Azeite","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-133', 'Tempere o peixe com limão e sal.
Corte os legumes em rodelas finas.
Em papel-alumínio, monte legumes, peixe e regue com azeite. Feche bem.
Asse a 200 °C por 20 minutos.', 'Como guardar: 2 dias na geladeira.', '[{"food_id":307,"name":"Filé de pescada","quantity":300,"unit":"g","grams":null,"note":null},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":null},{"food_id":107,"name":"Cebola","quantity":0.5,"unit":"un","grams":60,"note":null},{"food_id":71,"name":"Abobrinha","quantity":0.5,"unit":"un","grams":120,"note":null},{"food_id":220,"name":"Limão","quantity":1,"unit":"un","grams":80,"note":null},{"food_id":260,"name":"Azeite","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-134', 'Tempere o peixe com limão e sal.
Passe no ovo batido e depois na aveia.
Asse na air fryer a 200 °C por 12 minutos, virando na metade.', NULL, '[{"food_id":307,"name":"Filé de peixe branco","quantity":300,"unit":"g","grams":null,"note":null},{"food_id":489,"name":"Ovo","quantity":1,"unit":"un","grams":50,"note":null},{"food_id":7,"name":"Aveia em flocos finos","quantity":6,"unit":"colher_sopa","grams":null,"note":null},{"food_id":220,"name":"Limão","quantity":1,"unit":"un","grams":80,"note":null}]'::jsonb),
('rs-135', 'Doure a carne em panela de pressão com um fio de azeite, em partes.
Junte cebola, alho e tomate e refogue.
Cubra com água, feche e cozinhe 30 minutos após pegar pressão.
Tire a pressão, junte cenoura e batata e cozinhe mais 10 minutos sem pressão, até ficarem macias.', 'Congelar: até 3 meses.', '[{"food_id":372,"name":"Músculo","quantity":800,"unit":"g","grams":null,"note":"em cubos"},{"food_id":107,"name":"Cebola","quantity":1,"unit":"un","grams":120,"note":null},{"food_id":82,"name":"Alho","quantity":3,"unit":"dente","grams":null,"note":null},{"food_id":157,"name":"Tomate","quantity":2,"unit":"un","grams":200,"note":null},{"food_id":110,"name":"Cenoura","quantity":2,"unit":"un","grams":240,"note":null},{"food_id":92,"name":"Batata","quantity":2,"unit":"un","grams":300,"note":null}]'::jsonb),
('rs-136', 'Bata os ovos com sal.
Misture os legumes e o queijo.
Asse em forma untada a 180 °C por 30 minutos.', 'Como guardar: 4 dias na geladeira.', '[{"food_id":489,"name":"Ovo","quantity":8,"unit":"un","grams":400,"note":null},{"food_id":101,"name":"Brócolis","quantity":1,"unit":"xicara","grams":100,"note":null},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":null},{"food_id":110,"name":"Cenoura","quantity":1,"unit":"un","grams":120,"note":"ralada"},{"food_id":461,"name":"Queijo minas frescal","quantity":100,"unit":"g","grams":null,"note":null}]'::jsonb),
('rs-137', 'Cozinhe a lentilha em água por 15 minutos e escorra.
Doure a cebola no azeite em fogo baixo por 15 minutos, até caramelizar.
Junte metade da cebola, o arroz, a lentilha, o cominho e 3 xícaras de água. Cozinhe tampado 25 minutos.
Sirva com o resto da cebola por cima.', 'Congelar: até 3 meses.', '[{"food_id":2,"name":"Arroz integral","quantity":1,"unit":"xicara","grams":180,"note":null},{"food_id":578,"name":"Lentilha","quantity":1,"unit":"xicara","grams":190,"note":null},{"food_id":107,"name":"Cebola","quantity":2,"unit":"un","grams":240,"note":"em meia-lua"},{"food_id":260,"name":"Azeite","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":null,"name":"Sal e cominho","quantity":1,"unit":"gosto","grams":null,"note":null}]'::jsonb),
('rs-138', 'Cozinhe o feijão na pressão com água por 25 minutos.
Refogue cebola e alho e junte ao feijão com a abóbora. Cozinhe 15 minutos.
Sirva com couve refogada.', 'Congelar: até 3 meses.', '[{"food_id":568,"name":"Feijão preto","quantity":2,"unit":"xicara","grams":360,"note":"de molho por 8 horas"},{"food_id":65,"name":"Abóbora","quantity":300,"unit":"g","grams":null,"note":"em cubos"},{"food_id":107,"name":"Cebola","quantity":1,"unit":"un","grams":120,"note":null},{"food_id":82,"name":"Alho","quantity":3,"unit":"dente","grams":null,"note":null},{"food_id":115,"name":"Folha de couve","quantity":4,"unit":"un","grams":80,"note":null}]'::jsonb),
('rs-139', 'Hidrate o trigo por 30 minutos e esprema.
Misture com a abóbora, metade da cebola e sal.
Refogue o espinafre com o resto da cebola.
Monte em forma: metade da massa, espinafre e o resto da massa. Regue com azeite.
Asse a 200 °C por 35 minutos.', 'Congelar: até 3 meses.', '[{"food_id":null,"name":"Trigo para quibe","quantity":1,"unit":"xicara","grams":160,"note":null},{"food_id":65,"name":"Abóbora","quantity":500,"unit":"g","grams":null,"note":"cozida e amassada"},{"food_id":107,"name":"Cebola","quantity":1,"unit":"un","grams":120,"note":null},{"food_id":119,"name":"Espinafre","quantity":2,"unit":"xicara","grams":60,"note":null},{"food_id":260,"name":"Azeite","quantity":2,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-140', 'Tempere os bifes com alho, sal e pimenta.
Grelhe em frigideira bem quente, 2 minutos de cada lado. Reserve.
Na mesma frigideira, refogue a cebola com um pouco de água até dourar.
Volte os bifes e sirva.', NULL, '[{"food_id":369,"name":"Alcatra","quantity":500,"unit":"g","grams":null,"note":"em bifes finos"},{"food_id":107,"name":"Cebola","quantity":2,"unit":"un","grams":240,"note":"em rodelas"},{"food_id":82,"name":"Alho","quantity":2,"unit":"dente","grams":null,"note":null},{"food_id":null,"name":"Sal e pimenta","quantity":1,"unit":"gosto","grams":null,"note":null}]'::jsonb),
('rs-141', 'Doure o frango em frigideira bem quente.
Junte a cebola e os pimentões em cubos e salteie 3 minutos (ficam crocantes).
Dissolva o amido no shoyu com meia xícara de água e junte, mexendo até engrossar.
Finalize com amendoim.', 'Sem glúten: use shoyu sem glúten (tamari).
Congelar: até 2 meses.', '[{"food_id":409,"name":"Peito de frango","quantity":500,"unit":"g","grams":null,"note":"em cubos"},{"food_id":143,"name":"Pimentão amarelo","quantity":1,"unit":"un","grams":150,"note":null},{"food_id":145,"name":"Pimentão vermelho","quantity":1,"unit":"un","grams":150,"note":null},{"food_id":107,"name":"Cebola","quantity":1,"unit":"un","grams":120,"note":null},{"food_id":518,"name":"Shoyu light","quantity":3,"unit":"colher_sopa","grams":null,"note":null},{"food_id":42,"name":"Amido de milho","quantity":1,"unit":"colher_cha","grams":null,"note":null},{"food_id":557,"name":"Amendoim torrado","quantity":30,"unit":"g","grams":null,"note":null}]'::jsonb),
('rs-142', 'Misture o iogurte com a mostarda e sal.
Junte o frango, a cenoura, o milho e a maçã.
Gele por 30 minutos antes de servir.', 'Como guardar: 3 dias na geladeira. Não congele.', '[{"food_id":409,"name":"Peito de frango","quantity":400,"unit":"g","grams":null,"note":"cozido e desfiado"},{"food_id":110,"name":"Cenoura","quantity":1,"unit":"un","grams":120,"note":"ralada"},{"food_id":45,"name":"Milho verde","quantity":4,"unit":"colher_sopa","grams":null,"note":null},{"food_id":222,"name":"Maçã","quantity":1,"unit":"un","grams":150,"note":"em cubos"},{"food_id":448,"name":"Iogurte natural","quantity":1,"unit":"un","grams":170,"note":null},{"food_id":null,"name":"Mostarda","quantity":1,"unit":"colher_sopa","grams":null,"note":null}]'::jsonb),
('rs-143', 'Pique os legumes em cubos.
Misture com o grão-de-bico.
Tempere com azeite, limão, sal e salsinha.', 'Como guardar: 3 dias na geladeira, sem tempero; tempere na hora.', '[{"food_id":575,"name":"Grão-de-bico","quantity":300,"unit":"g","grams":null,"note":"cozido"},{"food_id":157,"name":"Tomate","quantity":2,"unit":"un","grams":200,"note":null},{"food_id":142,"name":"Pepino","quantity":1,"unit":"un","grams":200,"note":null},{"food_id":107,"name":"Cebola roxa","quantity":0.5,"unit":"un","grams":60,"note":null},{"food_id":260,"name":"Azeite","quantity":2,"unit":"colher_sopa","grams":null,"note":null},{"food_id":220,"name":"Limão","quantity":1,"unit":"un","grams":80,"note":null}]'::jsonb),
('rs-144', 'No fundo do pote, coloque o molho.
Depois os itens mais firmes: cenoura e tomate.
Em seguida o frango.
Por último as folhas, no topo, longe do molho.
Na hora de comer, vire em um prato e misture.', 'Como guardar: até 4 dias na geladeira.', '[{"food_id":409,"name":"Peito de frango","quantity":120,"unit":"g","grams":null,"note":"grelhado em cubos"},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":null},{"food_id":110,"name":"Cenoura","quantity":0.5,"unit":"un","grams":60,"note":"ralada"},{"food_id":78,"name":"Folha de alface","quantity":4,"unit":"un","grams":40,"note":null},{"food_id":448,"name":"Iogurte natural","quantity":2,"unit":"colher_sopa","grams":null,"note":"molho"}]'::jsonb),
('rs-145', 'Refogue a cebola, o alho e o gengibre em um fio de azeite.
Junte a abóbora e a água, tampe e cozinhe 20 minutos.
Bata no liquidificador (cuidado: sopa quente, encha só até a metade) e acerte o sal.', 'Congelar: até 3 meses em potes.', '[{"food_id":65,"name":"Abóbora cabotiá","quantity":800,"unit":"g","grams":null,"note":"em cubos"},{"food_id":107,"name":"Cebola","quantity":1,"unit":"un","grams":120,"note":null},{"food_id":82,"name":"Alho","quantity":2,"unit":"dente","grams":null,"note":null},{"food_id":null,"name":"Gengibre (pedaço de 2 cm)","quantity":1,"unit":"un","grams":10,"note":null},{"food_id":null,"name":"Água","quantity":800,"unit":"ml","grams":null,"note":null}]'::jsonb),
('rs-146', 'Cozinhe as batatas com a cebola na água por 20 minutos e bata no liquidificador.
Doure a linguiça em rodelas.
Volte o creme ao fogo, junte a couve e a linguiça e cozinhe 3 minutos.', 'Congelar: sem a couve, até 3 meses.', '[{"food_id":92,"name":"Batata","quantity":4,"unit":"un","grams":600,"note":null},{"food_id":107,"name":"Cebola","quantity":1,"unit":"un","grams":120,"note":null},{"food_id":115,"name":"Folha de couve","quantity":6,"unit":"un","grams":120,"note":"em tiras finas"},{"food_id":418,"name":"Linguiça de frango","quantity":150,"unit":"g","grams":null,"note":null},{"food_id":null,"name":"Água","quantity":1,"unit":"L","grams":null,"note":null}]'::jsonb),
('rs-147', 'Refogue a cebola e o frango.
Junte os legumes em cubos e a água.
Cozinhe 25 minutos e acerte o sal.', 'Congelar: até 3 meses.', '[{"food_id":409,"name":"Peito de frango","quantity":300,"unit":"g","grams":null,"note":"em cubos"},{"food_id":92,"name":"Batata","quantity":2,"unit":"un","grams":300,"note":null},{"food_id":110,"name":"Cenoura","quantity":2,"unit":"un","grams":240,"note":null},{"food_id":113,"name":"Chuchu","quantity":1,"unit":"un","grams":250,"note":null},{"food_id":107,"name":"Cebola","quantity":1,"unit":"un","grams":120,"note":null},{"food_id":null,"name":"Água","quantity":1.5,"unit":"L","grams":null,"note":null}]'::jsonb),
('rs-148', 'Refogue a cebola, junte a batata, a ervilha e a água.
Cozinhe 20 minutos e bata com a hortelã.', 'Congelar: até 3 meses.', '[{"food_id":560,"name":"Ervilha congelada ou cozida","quantity":400,"unit":"g","grams":null,"note":null},{"food_id":107,"name":"Cebola","quantity":1,"unit":"un","grams":120,"note":null},{"food_id":92,"name":"Batata","quantity":1,"unit":"un","grams":150,"note":null},{"food_id":null,"name":"Água","quantity":800,"unit":"ml","grams":null,"note":null},{"food_id":null,"name":"Folha de hortelã","quantity":6,"unit":"un","grams":3,"note":null}]'::jsonb),
('rs-149', 'Escalde as folhas de repolho em água fervente por 2 minutos.
Misture a carne crua, o arroz, a cebola e sal.
Enrole porções nas folhas, dobrando as laterais.
Arrume em panela, cubra com o molho e cozinhe tampado 30 minutos.', 'Congelar: até 3 meses.', '[{"food_id":149,"name":"Folha de repolho","quantity":12,"unit":"un","grams":360,"note":null},{"food_id":376,"name":"Carne moída (patinho)","quantity":400,"unit":"g","grams":null,"note":null},{"food_id":3,"name":"Arroz cozido","quantity":1,"unit":"xicara","grams":160,"note":null},{"food_id":160,"name":"Molho de tomate","quantity":400,"unit":"g","grams":null,"note":null},{"food_id":107,"name":"Cebola","quantity":0.5,"unit":"un","grams":60,"note":null}]'::jsonb),
('rs-150', 'Corte as abobrinhas ao meio no comprimento e retire o miolo com colher.
Refogue a carne com o miolo picado, o tomate e sal.
Recheie as abobrinhas e cubra com queijo.
Asse a 200 °C por 25 minutos.', 'Como guardar: 3 dias na geladeira.', '[{"food_id":71,"name":"Abobrinha","quantity":2,"unit":"un","grams":500,"note":null},{"food_id":376,"name":"Carne moída (patinho)","quantity":300,"unit":"g","grams":null,"note":null},{"food_id":157,"name":"Tomate","quantity":1,"unit":"un","grams":100,"note":null},{"food_id":463,"name":"Queijo mozarela light","quantity":60,"unit":"g","grams":null,"note":null}]'::jsonb)
ON CONFLICT (recipe_id) DO UPDATE SET steps = EXCLUDED.steps, tips = EXCLUDED.tips, ingredients = EXCLUDED.ingredients;
