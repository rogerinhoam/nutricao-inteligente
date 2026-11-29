/* =====================================================================
   Nutrição Inteligente — BASE DE DADOS (zero peixe, referência TACO/UNICAMP)
   Todo o conteúdo do plano fica aqui, separado da lógica do app.
   ===================================================================== */
window.NI_DATA = (function () {
  'use strict';

  /* ---------------- RECEITAS DO CRONOGRAMA ---------------- */
  const RECIPES = {
    // --- CAFÉ DA MANHÃ ---
    cafe_a: {
      id: 'cafe_a',
      badge: 'Café da Manhã • Opção A',
      title: 'Pão francês com 2 ovos mexidos + Café com leite',
      shortDesc: '1 pão francês (50g) + 2 ovos mexidos + café c/ leite (200ml)',
      time: '6 min',
      yieldText: '1 porção individual',
      cost: 'Estimativa: R$ 2,80 – R$ 4,00',
      macros: { kcal: 420, c: 40, p: 22, g: 18.5, f: 1.2 },
      ingredients: [
        '1 pão francês médio (50 g)',
        '2 ovos inteiros médios (100 g)',
        '1 fio mínimo de óleo ou ponta de faca de manteiga para untar (2 g)',
        '1 copo de café com leite integral (200 ml — ex.: 150 ml leite + 50 ml café)',
        '1 pitada rasa de açúcar (opcional, aprox. 4 g) e sal a gosto',
      ],
      steps: [
        'Aqueça a frigideira em fogo baixo e passe apenas um fio mínimo de óleo ou manteiga com papel-toalha.',
        'Quebre os 2 ovos direto na frigideira, tempere com uma pitada de sal e mexa suavemente com espátula até ficarem cremosos (não secos).',
        'Abra o pão francês, coloque os ovos mexidos dentro e sirva acompanhado do seu café com leite.',
      ],
      substitutions: 'Se estiver sem pão francês, use 2 fatias de pão de forma comum ou 4 col. de sopa de cuscuz cozido. Para reduzir gordura, use leite desnatado ou semidesnatado.',
      storage: 'Consumir na hora para manter o pão crocante e os ovos macios. Para ganhar tempo na correria, deixe 2 ovos já cozidos na geladeira (duram até 5 dias com casca) e amasse com um garfo para rechear o pão.',
    },
    cafe_b: {
      id: 'cafe_b',
      badge: 'Café da Manhã • Opção B (Mais Econômica)',
      title: 'Cuscuz de flocão de milho com 2 ovos + Café com leite',
      shortDesc: 'Cuscuz cozido (100g) + 2 ovos + café c/ leite (200ml)',
      time: '10 min',
      yieldText: '1 porção individual',
      cost: 'Estimativa: R$ 2,30 – R$ 3,40',
      macros: { kcal: 385, c: 39, p: 20.5, g: 16.5, f: 1.5 },
      ingredients: [
        '4 colheres de sopa de flocão de milho seco (~45 g, que rende ~100 g cozido)',
        '4 colheres de sopa de água filtrada + 1 pitada de sal',
        '2 ovos inteiros médios (100 g)',
        '1 copo de café com leite integral (200 ml) + pitada de açúcar opcional',
      ],
      steps: [
        'Em uma tigela, misture o flocão de milho com a água e o sal. Deixe hidratar por 5 minutos.',
        'Cozinhe na cuscuzeira por cerca de 5 a 7 minutos após ferver (ou em uma xícara tampada no micro-ondas por 2 minutos).',
        'Enquanto o cuscuz cozinha, prepare os 2 ovos mexidos ou cozidos.',
        'Sirva o cuscuz quentinho com os ovos por cima e o café com leite.',
      ],
      substitutions: 'Se tiver frango desfiado pronto na geladeira, pode usar 3 colheres de sopa (60 g) de frango no lugar dos ovos. Se preferir sem leite no café, tome café puro e adicione 1 banana.',
      storage: 'Você pode hidratar o flocão na noite anterior em pote tampado na geladeira para só cozinhar de manhã. Cuscuz pronto dura até 3 dias refrigerado.',
    },
    cafe_c: {
      id: 'cafe_c',
      badge: 'Café da Manhã • Opção C (Doce que Sustenta)',
      title: 'Mingau reforçado de aveia com banana + 1 ovo cozido',
      shortDesc: 'Aveia (30g) + leite (200ml) + 1 banana + canela + 1 ovo cozido',
      time: '6 min',
      yieldText: '1 porção individual',
      cost: 'Estimativa: R$ 2,80 – R$ 3,90',
      macros: { kcal: 385, c: 48, p: 18, g: 14, f: 4.1 },
      ingredients: [
        '1 copo americano de leite integral ou semidesnatado (200 ml)',
        '2 colheres de sopa cheias de aveia em flocos (30 g)',
        '1 banana prata madura média (70 g — metade amassada, metade em rodelas)',
        'Canela em pó a gosto',
        '1 ovo cozido já pronto da geladeira (50 g) para comer junto e reforçar proteína',
      ],
      steps: [
        'Misture o leite frio, a aveia e metade da banana bem amassada em uma panela pequena.',
        'Leve ao fogo baixo mexendo sempre por 3 a 4 minutos até engrossar.',
        'Despeje na tigela, coloque o restante da banana em rodelas e polvilhe canela.',
        'Coma acompanhado de 1 ovo cozido (deixar ovos já cozidos na geladeira facilita muito).',
      ],
      substitutions: 'Sem leite líquido? Bata 2 col. de sopa de leite em pó em 200 ml de água. Se quiser sabor chocolate, acrescente 1 col. chá de cacau em pó 100%.',
      storage: 'Mingau é melhor consumido na hora (se guardar na geladeira por até 1 dia, adicione um pouco de leite ao aquecer). Ovos cozidos com casca duram até 5 dias na geladeira.',
    },

    // --- PAUSA DA MANHÃ ---
    pausa_a: {
      id: 'pausa_a',
      badge: 'Pausa da Manhã • Opção A (Opcional)',
      title: 'Fruta prática + Copo grande de água',
      shortDesc: '1 banana prata (70g) ou 1 maçã média (130g) + água',
      time: '1 min',
      yieldText: '1 porção',
      cost: 'Estimativa: R$ 0,60 – R$ 1,30',
      macros: { kcal: 70, c: 18, p: 0.9, g: 0.1, f: 1.5 },
      ingredients: [
        '1 banana prata média (70 g) OU 1 maçã média com casca (130 g)',
        '1 copo grande de água (300 ml)',
      ],
      steps: [
        'Antes de comer, beba o copo de água e cheque se há fome física real (só coma se realmente sentir fome).',
        'Consuma a fruta com calma, mastigando bem (a casca da maçã aumenta as fibras).',
      ],
      substitutions: 'Troque por 1 laranja pêra com bagaço ou 1 fatia média de mamão conforme a oferta da semana.',
      storage: 'Frutas inteiras podem ser levadas facilmente na mochila para o trabalho sem refrigeração no mesmo dia.',
    },
    pausa_b: {
      id: 'pausa_b',
      badge: 'Pausa da Manhã • Opção B (Mais Saciedade)',
      title: '1 Ovo cozido + 1 Laranja pêra com bagaço',
      shortDesc: '1 ovo cozido (50g) + 1 laranja pêra (130g)',
      time: '2 min',
      yieldText: '1 porção',
      cost: 'Estimativa: R$ 1,20 – R$ 2,00',
      macros: { kcal: 120, c: 12.5, p: 7.5, g: 5, f: 2.5 },
      ingredients: [
        '1 ovo cozido médio (50 g) com uma pitada de sal',
        '1 laranja pêra média descascada mantendo o bagaço branco (130 g)',
      ],
      steps: [
        'Descasque o ovo já cozido previamente e tempere com uma pitada de sal.',
        'Coma a laranja em gomos com o bagaço (nunca apenas o suco coado, pois o bagaço tem as fibras que seguram a fome).',
      ],
      substitutions: 'Pode trocar a laranja por 1 maçã ou 1 banana pequena se for mais prático no trabalho.',
      storage: 'Ovos cozidos com casca duram até 5 dias na geladeira; leve em pote fechado se o trabalho for fora.',
    },

    // --- ALMOÇO ---
    almoco_a: {
      id: 'almoco_a',
      badge: 'Almoço • Opção A (Clássico Proteico)',
      title: 'Arroz, Feijão, Peito de Frango e Repolho com Cenoura',
      shortDesc: 'Arroz (100g) + Feijão (80g) + Peito de frango (120g) + Legumes (100g)',
      time: '20 min (ou 5 min se pré-pronto)',
      yieldText: '1 prato completo',
      cost: 'Estimativa: R$ 5,50 – R$ 8,00',
      macros: { kcal: 455, c: 46, p: 45.5, g: 8, f: 11 },
      ingredients: [
        '4 colheres de sopa de arroz branco cozido (100 g)',
        '1 concha média de feijão carioca ou preto cozido com caldo (80 g)',
        '1 filé médio de peito de frango grelhado OU 6 col. sopa de frango desfiado (120 g pronto)',
        '1 porção generosa de repolho fatiado e cenoura ralada refogados ou crus (100 g)',
        'Temperos naturais: alho, cebola, sal, limão ou vinagre e 1 fio mínimo de óleo (3 ml)',
      ],
      steps: [
        'Se já seguiu o Guia Panela Única, basta aquecer o arroz, o feijão e o frango desfiado.',
        'Se for fazer na hora: grelhe o peito de frango temperado com alho, sal e limão em frigideira quente (3 a 4 min de cada lado).',
        'Refogue rapidamente o repolho e a cenoura na mesma frigideira com alho ou sirva como salada crua bem temperada.',
        'Monte o prato com bastante cor e coma devagar, mastigando bem para a saciedade chegar.',
      ],
      substitutions: 'Troque o peito de frango por sobrecoxa sem pele (mais barata) ou carne moída. Troque o repolho/cenoura por chuchu, abóbora ou tomate.',
      storage: 'Marmita montada dura até 3 dias bem tampada na geladeira ou até 60 dias congelada (deixe salada crua à parte).',
    },
    almoco_b: {
      id: 'almoco_b',
      badge: 'Almoço • Opção B (Frango Econômico)',
      title: 'Arroz, Feijão, Sobrecoxa sem Pele e Abóbora ou Chuchu',
      shortDesc: 'Arroz (100g) + Feijão (80g) + Sobrecoxa s/ pele (120g) + Legume (100g)',
      time: '30 min (ou 5 min pré-pronto)',
      yieldText: '1 prato completo',
      cost: 'Estimativa: R$ 4,50 – R$ 6,80',
      macros: { kcal: 470, c: 47, p: 38, g: 13, f: 10 },
      ingredients: [
        '4 colheres de sopa de arroz cozido (100 g)',
        '1 concha média de feijão cozido (80 g)',
        '1 unidade grande de sobrecoxa de frango assada ou cozida SEM PELE (~120 g de carne limpa)',
        '4 colheres de sopa de abóbora cabotiá ou chuchu refogado com alho (100 g)',
      ],
      steps: [
        'Retire a pele da sobrecoxa antes de cozinhar ou assar para reduzir excesso de gordura mantendo a carne suculenta.',
        'Cozinhe na panela de pressão com alho, cebola, colorau e 1/2 xícara de água por 15 min (ou asse no forno por 35 min).',
        'Na mesma panela ou frigideira, refogue a abóbora ou chuchu em cubinhos até ficar macio.',
        'Sirva com arroz e feijão quentinhos.',
      ],
      substitutions: 'Pode usar coxa de frango sem pele. Se abóbora/chuchu estiverem caros, use repolho refogado ou cenoura.',
      storage: 'Sobrecoxa cozida dura até 3 dias refrigerada ou 60 dias congelada em potes porcionados.',
    },
    almoco_c: {
      id: 'almoco_c',
      badge: 'Almoço • Opção C (Panela Prática)',
      title: 'Carne Moída com Chuchu e Cenoura + Arroz e Feijão',
      shortDesc: 'Carne moída acém/músculo (100g) + legumes (100g) + arroz + feijão',
      time: '20 min',
      yieldText: '1 prato (receita fácil de multiplicar para 4 dias)',
      cost: 'Estimativa: R$ 5,50 – R$ 8,50',
      macros: { kcal: 440, c: 46, p: 33, g: 12, f: 10.5 },
      ingredients: [
        '4 colheres de sopa cheias de carne moída refogada — acém ou músculo (100 g pronta)',
        '100 g de chuchu e cenoura picados em cubinhos (cozidos junto com a carne)',
        '4 colheres de sopa de arroz cozido (100 g)',
        '1 concha média de feijão cozido (80 g)',
        'Alho, cebola, sal, páprica ou colorau e cheiro-verde',
      ],
      steps: [
        'Refogue alho e cebola em uma panela com 1 fio mínimo de óleo.',
        'Adicione a carne moída e mexa bem em fogo médio-alto até soltar e dourar.',
        'Junte o chuchu e a cenoura picadinhos, tempere, coloque 1/2 copo de água, tampe e cozinhe por 10 minutos até os legumes ficarem macios.',
        'Sirva sobre o arroz com feijão.',
      ],
      substitutions: 'Se a carne moída subir de preço na semana, faça exatamente o mesmo refogado usando frango desfiado ou cubos de sobrecoxa.',
      storage: 'Excelente para marmitas: dura até 3 dias na geladeira ou 60 dias no congelador em porções individuais.',
    },
    almoco_d: {
      id: 'almoco_d',
      badge: 'Almoço • Opção D (Super Econômica)',
      title: 'Arroz, Feijão, 3 Ovos Mexidos c/ Tomate + Salada',
      shortDesc: 'Arroz (100g) + Feijão (80g) + 3 ovos c/ tomate e cebola + repolho/cenoura',
      time: '10 min',
      yieldText: '1 prato completo',
      cost: 'Estimativa: R$ 3,50 – R$ 5,20',
      macros: { kcal: 455, c: 44, p: 26.5, g: 18, f: 10.5 },
      ingredients: [
        '4 colheres de sopa de arroz cozido (100 g)',
        '1 concha média de feijão cozido (80 g)',
        '3 ovos inteiros médios (150 g) + 1/2 tomate e cebola picados',
        '1 prato pequeno de salada crua de repolho e cenoura ralada (80 g)',
      ],
      steps: [
        'Refogue rapidamente a cebola e o tomate picados na frigideira com um fio mínimo de óleo.',
        'Quebre os 3 ovos por cima, tempere com sal e orégano e mexa até firmar no ponto que você gosta.',
        'Sirva junto com o arroz, o feijão e a salada temperada com limão ou vinagre.',
      ],
      substitutions: 'Se o tomate estiver caro, faça os ovos mexidos com repolho picado bem fininho e cebola — fica ótimo e aumenta o volume do prato.',
      storage: 'Ovos mexidos ficam melhores preparados na hora; arroz, feijão e salada já podem ficar prontos na geladeira por até 3 dias.',
    },

    // --- LANCHE DA TARDE ---
    lanche_a: {
      id: 'lanche_a',
      badge: 'Lanche da Tarde • Opção A (Escudo Proteico)',
      title: 'Pão francês com Frango Desfiado + 1 Fruta',
      shortDesc: 'Pão francês (50g) + frango desfiado (60g) + 1 banana ou laranja',
      time: '3 min',
      yieldText: '1 lanche completo',
      cost: 'Estimativa: R$ 2,50 – R$ 3,80',
      macros: { kcal: 315, c: 47, p: 24, g: 3, f: 2.6 },
      ingredients: [
        '1 pão francês médio (50 g)',
        '3 colheres de sopa cheias de frango desfiado temperado (60 g)',
        'Opcional: 1 colher de sopa de cenoura ralada ou tomate picado para dar umidade',
        '1 banana prata média (70 g) OU 1 laranja pêra',
      ],
      steps: [
        'Aqueça rapidamente o frango desfiado já pronto da geladeira (ou use em temperatura ambiente se levar para o trabalho).',
        'Recheie o pão francês (pode adicionar um pouco de tomate ou cenoura ralada para não ficar seco).',
        'Coma o sanduíche acompanhado da fruta no meio da tarde para não chegar faminto à noite.',
      ],
      substitutions: 'Sem frango pronto? Recheie o pão com 2 ovos mexidos ou cozidos amassados. Pode trocar o pão por 4 col. de sopa de cuscuz.',
      storage: 'Se levar para o trabalho, monte o sanduíche em papel-alumínio ou pote fechado e mantenha em local fresco/geladeira por até 8 horas.',
    },
    lanche_b: {
      id: 'lanche_b',
      badge: 'Lanche da Tarde • Opção B (Mata Vontade de Doce)',
      title: 'Panqueca de Banana, Ovo e Aveia',
      shortDesc: '1 banana (70g) + 1 ovo (50g) + 2 col. sopa aveia (30g) + canela',
      time: '6 min',
      yieldText: '1 panqueca grande (1 porção)',
      cost: 'Estimativa: R$ 1,80 – R$ 2,80',
      macros: { kcal: 260, c: 39, p: 11.5, g: 7.5, f: 4 },
      ingredients: [
        '1 banana prata ou nanica madura média (70 g)',
        '1 ovo inteiro médio (50 g)',
        '2 colheres de sopa de aveia em flocos (30 g)',
        'Canela em pó a gosto (opcional: 1 col. chá de cacau em pó 100%)',
      ],
      steps: [
        'Amasse bem a banana em um prato fundo com um garfo até virar purê.',
        'Junte o ovo e bata bem com o garfo.',
        'Misture a aveia e a canela (ou cacau) até ficar homogêneo.',
        'Despeje em frigideira antiaderente em fogo bem baixo (passe apenas um pingo de óleo se grudar), tampe por 2 a 3 min, vire e doure o outro lado por 1 a 2 min.',
      ],
      substitutions: 'Sem aveia? Use 2 col. de sopa de flocão de milho hidratado em 2 col. de água por 5 min antes de misturar.',
      storage: 'Pode guardar em pote bem fechado na geladeira por até 2 dias — ótima para levar pronta para o trabalho.',
    },
    lanche_c: {
      id: 'lanche_c',
      badge: 'Lanche da Tarde • Opção C (Raiz Econômica)',
      title: 'Mandioca (ou Batata) Cozida com 2 Ovos',
      shortDesc: 'Mandioca cozida (100g) ou batata (150g) + 2 ovos (100g)',
      time: '10 min (ou 3 min se pré-cozida)',
      yieldText: '1 porção que sustenta muito',
      cost: 'Estimativa: R$ 2,00 – R$ 3,00',
      macros: { kcal: 285, c: 31, p: 13.5, g: 12, f: 1.6 },
      ingredients: [
        '1 pedaço médio de mandioca cozida (100 g) OU 1 batata inglesa média cozida (150 g)',
        '2 ovos cozidos ou mexidos (100 g)',
        'Sal e orégano a gosto',
      ],
      steps: [
        'Aqueça a mandioca ou batata já cozida (ou cozinhe em água com sal até ficar macia).',
        'Sirva com 2 ovos cozidos cortados ao meio ou mexidos com orégano.',
      ],
      substitutions: 'Se tiver frango desfiado sobrando, use 3 col. de sopa (60 g) de frango com a mandioca no lugar dos ovos.',
      storage: 'Mandioca ou batata cozida dura até 3 dias em pote fechado na geladeira.',
    },

    // --- JANTAR ---
    jantar_a: {
      id: 'jantar_a',
      badge: 'Jantar • Opção A (Prática e Econômica)',
      title: 'Repetir a Comida de Panela do Almoço',
      shortDesc: 'Arroz (80–100g) + Feijão (80g) + Frango ou carne moída (100g) + Legumes',
      time: '5 min (aquecer)',
      yieldText: '1 prato completo',
      cost: 'Estimativa: R$ 4,50 – R$ 7,50',
      macros: { kcal: 430, c: 42, p: 38, g: 10, f: 10 },
      ingredients: [
        '3 a 4 colheres de sopa de arroz cozido (80 a 100 g)',
        '1 concha média de feijão cozido (80 g)',
        '100 g de frango (peito/sobrecoxa) OU carne moída pronta',
        '1 porção de legumes ou salada (repolho, cenoura, chuchu ou abóbora)',
      ],
      steps: [
        'Aqueça a mesma comida de verdade do almoço na panela ou micro-ondas.',
        'Coma sentado, sem celular na mão, pelo menos 1h30 antes de deitar.',
      ],
      substitutions: 'Sem carne/frango à noite? Use 3 ovos cozidos ou mexidos com o arroz, feijão e salada.',
      storage: 'Economiza gás, tempo e louça. Marmitas montadas duram até 3 dias na geladeira.',
    },
    jantar_b: {
      id: 'jantar_b',
      badge: 'Jantar • Opção B (Rápida — 8 min)',
      title: 'Omeletão Proteico de 3 Ovos com Legumes e Frango',
      shortDesc: '3 ovos (150g) + repolho/tomate (80g) + 2 col. frango (40g) + pão/mandioca',
      time: '8 min',
      yieldText: '1 refeição grande',
      cost: 'Estimativa: R$ 3,50 – R$ 5,50',
      macros: { kcal: 455, c: 33, p: 36, g: 18, f: 3 },
      ingredients: [
        '3 ovos inteiros médios (150 g)',
        '1 punhado de repolho picado bem fino e 1/2 tomate picado (80 g)',
        '2 colheres de sopa de frango desfiado pronto (40 g)',
        '1 pão francês (50 g) OU 80 g de mandioca cozida para acompanhar',
        'Sal, orégano e cebola picada a gosto',
      ],
      steps: [
        'Bata os 3 ovos em uma tigela com sal e orégano.',
        'Misture o repolho picado, o tomate e o frango desfiado nos ovos batidos.',
        'Despeje em frigideira antiaderente untada com 1 pingo de óleo em fogo baixo, tampe por 4 minutos até firmar embaixo, vire e doure por mais 2 minutos.',
        'Sirva acompanhado do pão ou da mandioca cozida.',
      ],
      substitutions: 'Se estiver sem frango desfiado, faça apenas com os 3 ovos e capriche nos legumes (repolho, cenoura ralada, cebola).',
      storage: 'Melhor comer na hora; sobras podem ir à geladeira por até 24h em pote fechado.',
    },
    jantar_c: {
      id: 'jantar_c',
      badge: 'Jantar • Opção C (Confortável e Acolhedor)',
      title: 'Caldo Grosso de Frango com Legumes da Estação',
      shortDesc: 'Frango desfiado (120g) + batata (100g) + abóbora (100g) + cenoura + chuchu',
      time: '25 min (rende várias porções)',
      yieldText: '1 tigela bem cheia (receita fácil de multiplicar)',
      cost: 'Estimativa: R$ 4,00 – R$ 6,00',
      macros: { kcal: 355, c: 35, p: 40, g: 6, f: 5.5 },
      ingredients: [
        '120 g de peito ou sobrecoxa de frango cozido e desfiado',
        '100 g de batata inglesa descascada em cubos',
        '100 g de abóbora em cubos',
        '50 g de cenoura + 80 g de chuchu picados',
        'Alho, cebola, sal, cheiro-verde e 400 ml de água (ou caldo do cozimento do frango)',
      ],
      steps: [
        'Refogue alho e cebola na panela, junte todos os legumes picados e cubra com água e sal.',
        'Cozinhe por 15 minutos até os legumes ficarem bem macios.',
        'Amasse parte da batata e da abóbora com um garfo na própria panela para deixar o caldo cremoso (não precisa de liquidificador).',
        'Misture o frango desfiado, ferva mais 3 minutos, finalize com cheiro-verde e sirva bem quentinho.',
      ],
      substitutions: 'Troque batata por mandioca. Se faltar algum legume, use o que já tiver na geladeira (cenoura + repolho funcionam muito bem).',
      storage: 'Dura até 3 dias na geladeira em pote fechado ou até 60 dias congelado em porções individuais.',
    },

    // --- PRÉ-SONO ---
    presono_a: {
      id: 'presono_a',
      badge: 'Pré-Sono • Opção A (Ritual de Calma)',
      title: 'Chá Quente Sem Açúcar + Desacelerar Telas',
      shortDesc: '1 xícara de camomila, erva-cidreira, hortelã ou maracujá (0 kcal)',
      time: '5 min',
      yieldText: '1 xícara (200 ml)',
      cost: 'Estimativa: R$ 0,30 – R$ 0,80',
      macros: { kcal: 0, c: 0, p: 0, g: 0, f: 0 },
      ingredients: [
        '1 sachê ou 1 colher de sopa de erva seca/fresca (camomila, erva-cidreira, hortelã ou folha de maracujá)',
        '200 ml de água quente (sem açúcar)',
      ],
      steps: [
        'Ferva a água, desligue o fogo, adicione a erva e tampe a xícara por 5 minutos.',
        'Tome devagar em ambiente com luz baixa e celular longe da cama para sinalizar ao cérebro que o dia terminou.',
      ],
      substitutions: 'Água morna com casca de maçã e um pedaço de canela em pau também funciona como bebida quente aconchegante sem cafeína.',
      storage: 'Preparar na hora; evite chá preto, verde ou mate à noite pois contêm cafeína e pioram ansiedade/sono.',
    },
    presono_b: {
      id: 'presono_b',
      badge: 'Pré-Sono • Opção B (Só se houver fome física real)',
      title: 'Copo de Leite Morno com Canela',
      shortDesc: '200 ml de leite integral/semidesnatado morno + pitada de canela',
      time: '3 min',
      yieldText: '1 copo (200 ml)',
      cost: 'Estimativa: R$ 1,00 – R$ 1,50',
      macros: { kcal: 122, c: 10, p: 6.4, g: 6.4, f: 0 },
      ingredients: [
        '1 copo americano de leite integral ou semidesnatado (200 ml)',
        '1 pitada de canela em pó (sem açúcar adicionado)',
      ],
      steps: [
        'Aqueça o leite sem deixar ferver (no fogão ou 1 min no micro-ondas).',
        'Polvilhe canela, mexa e tome devagar.',
      ],
      substitutions: '2 colheres de sopa de leite em pó diluídas em 200 ml de água morna com canela.',
      storage: 'Consumir na hora.',
    },

    // --- MADRUGADA (APENAS FOME FÍSICA REAL) ---
    mad_a: {
      id: 'mad_a',
      badge: 'Madrugada • Apenas se estômago roncar de fome real',
      title: '1 Ovo Cozido (Já pronto na geladeira)',
      shortDesc: '1 ovo cozido (50g) — proteína pura sem disparar gatilho de doce',
      time: '1 min',
      yieldText: '1 unidade',
      cost: 'Estimativa: R$ 0,70 – R$ 1,10',
      macros: { kcal: 73, c: 0.6, p: 6.5, g: 5, f: 0 },
      ingredients: [
        '1 ovo cozido médio já pronto na geladeira (50 g)',
        '1 pitada de sal + 1 copo de água',
      ],
      steps: [
        'Primeiro beba 1 copo de água e aguarde 2 minutos.',
        'Se o estômago continuar roncando de fome física real, descasque 1 ovo cozido, coma sem acender luzes fortes nem mexer no celular e volte para a cama.',
      ],
      substitutions: '1 copo de leite puro (sem açúcar e sem achocolatado).',
      storage: 'Deixe 4 a 6 ovos cozidos com casca em pote fechado na geladeira (duram até 5 dias).',
    },
    mad_b: {
      id: 'mad_b',
      badge: 'Madrugada • Apenas se estômago roncar de fome real',
      title: '1 Copo de Leite Puro (Sem Açúcar)',
      shortDesc: '200 ml de leite puro — acalma o estômago sem ativar compulsão por doce',
      time: '1 min',
      yieldText: '1 copo (200 ml)',
      cost: 'Estimativa: R$ 1,00 – R$ 1,50',
      macros: { kcal: 122, c: 10, p: 6.4, g: 6.4, f: 0 },
      ingredients: ['1 copo americano de leite puro (200 ml)'],
      steps: [
        'Sirva o leite puro (sem achocolatado, sem açúcar e sem biscoito junto).',
        'Tome devagar e volte direto para a cama sem olhar telas.',
      ],
      substitutions: '1 ovo cozido da geladeira.',
      storage: 'Manter a caixa aberta na geladeira por até 3 dias.',
    },
  };

  /* ---------------- DOCE INTELIGENTE (6 RECEITAS) ---------------- */
  const SWEETS = [
    {
      id: 'sweet_1',
      badge: 'Doce Inteligente #1 • Mais Barato',
      title: 'Banana Quente com Aveia e Canela (ou Cacau)',
      shortDesc: 'O calor realça a doçura natural da banana em 3 minutos.',
      tags: ['ate-5-min', 'mais-baratos'],
      time: '3 min',
      yieldText: '1 porção',
      cost: 'Estimativa: R$ 0,80 – R$ 1,50',
      macros: { kcal: 130, c: 28, p: 3, g: 1.4, f: 2.8 },
      ingredients: [
        '1 banana prata ou nanica madura média (70 g)',
        '1 colher de sopa rasa de aveia em flocos (15 g)',
        'Canela em pó a gosto (opcional: 1 col. chá rasa de cacau em pó 100%)',
      ],
      steps: [
        'Descasque a banana e corte em rodelas ou amasse grosseiramente em um prato.',
        'Aqueça por 40 segundos a 1 minuto no micro-ondas OU doure por 2 minutos em frigideira antiaderente em fogo baixo sem óleo.',
        'Polvilhe a aveia e a canela (ou cacau) por cima e coma ainda morna.',
      ],
      substitutions: 'Se a banana estiver cara, faça o mesmo com 1 maçã picada cozida na frigideira com 2 col. de água e canela. Para mais proteína, adicione 2 col. de sopa de leite em pó ou iogurte natural.',
      storage: 'Consumir na hora, pois a banana escurece e solta água rapidamente.',
    },
    {
      id: 'sweet_2',
      badge: 'Doce Inteligente #2 • Super Saciedade',
      title: 'Panqueca de Banana, Ovo e Aveia',
      shortDesc: 'Troca perfeita para rosquinhas ou bolo no lanche da tarde e à noite.',
      tags: ['mais-baratos'],
      time: '6 min',
      yieldText: '1 panqueca grande (1 porção)',
      cost: 'Estimativa: R$ 1,80 – R$ 2,80',
      macros: { kcal: 260, c: 39, p: 11.5, g: 7.5, f: 4 },
      ingredients: [
        '1 banana prata ou nanica madura média (70 g)',
        '1 ovo inteiro médio (50 g)',
        '2 colheres de sopa de aveia em flocos (30 g)',
        'Canela em pó a gosto (opcional: 1 col. chá de cacau 100%)',
      ],
      steps: [
        'Amasse bem a banana em um prato fundo com garfo até virar purê.',
        'Misture o ovo, a aveia e a canela até formar massa homogênea.',
        'Despeje em frigideira antiaderente em fogo baixo (tampe por 2 a 3 min), vire com espátula e doure o outro lado por 1 a 2 min.',
      ],
      substitutions: 'Sem aveia? Use 2 col. de sopa de flocão de milho hidratado em 2 col. de água por 5 min.',
      storage: 'Guarde em pote fechado na geladeira por até 2 dias; pode levar para o trabalho e aquecer rapidinho.',
    },
    {
      id: 'sweet_3',
      badge: 'Doce Inteligente #3 • Quentinho',
      title: 'Mingau Cremoso de Aveia com Banana e Canela',
      shortDesc: 'Conforto físico para dias tensos, pronto em 5 minutos.',
      tags: ['ate-5-min', 'mais-baratos'],
      time: '5 min',
      yieldText: '1 tigela (1 porção)',
      cost: 'Estimativa: R$ 1,50 – R$ 2,30',
      macros: { kcal: 270, c: 42, p: 10, g: 7.5, f: 3.5 },
      ingredients: [
        '1 copo americano de leite integral ou desnatado (200 ml)',
        '2 colheres de sopa cheias de aveia em flocos (30 g)',
        '1/2 banana madura bem amassada (35 g — adoça naturalmente)',
        'Canela em pó a gosto',
      ],
      steps: [
        'Em uma panela pequena, misture o leite frio, a aveia e a meia banana amassada.',
        'Leve ao fogo baixo mexendo sem parar por 3 a 4 minutos até engrossar.',
        'Passe para uma tigela e polvilhe bastante canela.',
      ],
      substitutions: 'Sem leite líquido? Use 2 col. de sopa de leite em pó batidas em 200 ml de água. Adicione 1 col. chá de cacau 100% para versão chocolate.',
      storage: 'Melhor na hora; na geladeira dura até 1 dia (adicione um pouco de leite ao aquecer para voltar a ficar cremoso).',
    },
    {
      id: 'sweet_4',
      badge: 'Doce Inteligente #4 • Sem Fogão',
      title: 'Creme Caseiro de Cacau com Banana',
      shortDesc: 'Textura de sobremesa de chocolate de colher sem fogão e sem liquidificador.',
      tags: ['sem-fogao', 'ate-5-min', 'mais-baratos'],
      time: '3 min',
      yieldText: '1 porção',
      cost: 'Estimativa: R$ 1,70 – R$ 2,70',
      macros: { kcal: 185, c: 26, p: 7, g: 6, f: 3 },
      ingredients: [
        '1 banana nanica ou prata bem madura (70 g)',
        '2 colheres de sopa de leite em pó integral ou desnatado (20 g)',
        '1 colher de chá cheia de cacau em pó 100% (5 g)',
        '1 a 2 colheres de sopa de água filtrada (apenas para dar ponto de creme)',
      ],
      steps: [
        'Amasse a banana com um garfo em uma tigela até virar um purê bem lisinho.',
        'Junte o leite em pó e o cacau em pó e misture bem.',
        'Pingue a água aos poucos (1 colher por vez) mexendo até formar um creme brilhante. Se puder, gele por 10 minutos antes de comer.',
      ],
      substitutions: 'Se tiver iogurte natural, misture a banana e o cacau direto no iogurte (sem leite em pó/água). Se achar o cacau 100% forte, troque por canela em pó.',
      storage: 'Melhor na hora; sobras bem tampadas duram até 12 horas na geladeira (a banana pode escurecer um pouco naturalmente).',
    },
    {
      id: 'sweet_5',
      badge: 'Doce Inteligente #5 • Gelado e Rápido',
      title: 'Iogurte Natural (ou Leite) com Banana/Mamão, Aveia e Canela',
      shortDesc: 'Pronto em 2 minutos pós-almoço, com opção econômica de leite.',
      tags: ['sem-fogao', 'ate-5-min'],
      time: '2 min',
      yieldText: '1 porção',
      cost: 'Estimativa: R$ 3,40 – R$ 4,50 (iogurte) | R$ 1,50 – R$ 2,20 (c/ leite)',
      macros: { kcal: 235, c: 36, p: 9.5, g: 7, f: 2.8 },
      ingredients: [
        '1 pote de iogurte natural integral sem açúcar (170 g — apenas leite e fermento)',
        '1 banana madura (70 g) OU 1 fatia média de mamão (100 g)',
        '1 colher de sopa de aveia em flocos (15 g)',
        'Canela em pó a gosto (opcional: 1 col. chá de cacau 100%)',
      ],
      steps: [
        'Em uma tigela, amasse metade da fruta para misturar o sabor doce em todo o pote e pique a outra metade.',
        'Adicione o iogurte, a aveia e a canela e misture bem.',
      ],
      substitutions: 'ECONOMIA (Semana Apertada): troque o pote de iogurte por 100 ml de leite gelado (ou 2 col. sopa de leite em pó + água gelada) bem misturado com a banana amassada e aveia (~185 kcal estimadas, custo R$ 1,50–2,20).',
      storage: 'Para levar ao trabalho, monte em pote bem tampado sem amassar toda a fruta e mantenha refrigerado por até 12 horas.',
    },
    {
      id: 'sweet_6',
      badge: 'Doce Inteligente #6 • Bolo Rápido',
      title: 'Bolinho Econômico de Caneca (Banana, Aveia e Cacau)',
      shortDesc: 'Mata a vontade de bolo de chocolate em 3 minutos (micro-ondas ou frigideira).',
      tags: ['ate-5-min', 'mais-baratos'],
      time: '3 min',
      yieldText: '1 bolinho individual',
      cost: 'Estimativa: R$ 2,00 – R$ 3,00',
      macros: { kcal: 275, c: 40, p: 12, g: 8, f: 4.8 },
      ingredients: [
        '1 banana bem madura amassada (70 g)',
        '1 ovo inteiro médio (50 g)',
        '2 colheres de sopa de aveia em flocos finos (30 g)',
        '1 colher de chá cheia de cacau em pó 100% (5 g)',
        '1 colher de chá rasa de fermento químico em pó (3 g)',
      ],
      steps: [
        'Em uma caneca grande (ou tigelinha), amasse bem a banana com um garfo.',
        'Adicione o ovo e misture bem. Junte a aveia e o cacau e mexa até ficar uniforme.',
        'Por último, misture delicadamente o fermento.',
        'Micro-ondas: leve por 1 min 40 s a 2 min em potência alta. Sem micro-ondas: despeje em frigideira pequena tampada em fogo bem baixo (3 min de cada lado).',
      ],
      substitutions: 'Se não tiver cacau, use 1/2 colher de chá de canela em pó para fazer bolinho de banana com canela.',
      storage: 'Melhor quentinho na hora; pode guardar tampado por até 2 dias na geladeira e aquecer por 20 segundos antes de comer.',
    },
  ];

  const SWEET_FILTERS = [
    { id: 'todos', label: 'Todos (6)' },
    { id: 'sem-fogao', label: '❄️ Sem fogão' },
    { id: 'ate-5-min', label: '⚡ Até 5 min' },
    { id: 'mais-baratos', label: '💰 Mais baratos' },
  ];

  /* ---------------- 8 BLOCOS DO CRONOGRAMA ---------------- */
  // startOffset / endOffset = minutos depois do horário em que você acorda
  const BLOCKS = [
    {
      id: 'cafe', pillar: true, shortName: 'Café',
      title: 'Café da Manhã',
      startOffset: 0, endOffset: 60,
      purpose: 'Quebra o jejum com proteína logo cedo para evitar a queda de energia que vira agitação e fome exagerada mais tarde.',
      options: ['cafe_a', 'cafe_b', 'cafe_c'],
    },
    {
      id: 'pausa', pillar: false, badgeText: 'Opcional',
      title: 'Pausa da Manhã',
      startOffset: 210, endOffset: 240,
      purpose: 'Hidratação no trabalho ativo. Só coma se sentir fome física real — nunca por obrigação.',
      options: ['pausa_a', 'pausa_b'],
    },
    {
      id: 'almoco', pillar: true, shortName: 'Almoço',
      title: 'Almoço + Estratégia Anti-Doce',
      startOffset: 360, endOffset: 420,
      purpose: 'Arroz + feijão + proteína + fibras desaceleram a digestão e freiam o pedido urgente por açúcar logo após comer.',
      options: ['almoco_a', 'almoco_b', 'almoco_c', 'almoco_d'],
      extraNote: '📌 Linguiça calabresa: deixe como exceção eventual (1x/sem), em menor porção e sempre com feijão e salada. • Doce pós-almoço: teste primeiro 1 fruta ou Doce Inteligente; se quiser doce convencional, coma porção individual no prato imediatamente após o almoço completo, nunca direto do pacote.',
    },
    {
      id: 'lanche', pillar: true, shortName: 'Lanche', badgeText: 'OBRIGATÓRIO',
      title: 'Lanche da Tarde',
      startOffset: 570, endOffset: 630,
      purpose: 'Seu principal escudo contra a fome forte do fim do dia e a perda de controle à noite.',
      options: ['lanche_a', 'lanche_b', 'lanche_c'],
    },
    {
      id: 'virada', pillar: true, shortName: 'Virada', specialType: 'virada', badgeText: '0 kcal • Anti-estresse',
      title: 'Virada de Chave (ao chegar do trabalho)',
      startOffset: 720, endOffset: 750,
      purpose: 'Antes de abrir a geladeira ou armário, corte o piloto automático de usar comida como alívio imediato para o estresse.',
    },
    {
      id: 'jantar', pillar: true, shortName: 'Jantar',
      title: 'Jantar',
      startOffset: 780, endOffset: 840,
      purpose: 'Escudo contra a madrugada: comida de verdade com proteína e fibra para o estômago não acordar você às 2h da manhã.',
      options: ['jantar_a', 'jantar_b', 'jantar_c'],
    },
    {
      id: 'presono', pillar: false, badgeText: 'Desacelerar',
      title: 'Pré-Sono',
      startOffset: 900, endOffset: 930,
      purpose: 'Sinaliza descanso para a mente ansiosa e ajuda a consolidar um sono contínuo.',
      options: ['presono_a', 'presono_b'],
    },
    {
      id: 'madrugada', pillar: false, specialType: 'madrugada', badgeText: 'Se acordar',
      title: 'Madrugada (Emergência)',
      fixedTimeLabel: 'Se acordar à noite',
      purpose: 'Evitar o gatilho de "comer um docinho pequeno para enganar o cérebro" — que treina o despertar noturno e solta o freio.',
      options: ['mad_a', 'mad_b'],
    },
  ];

  const VIRADA_ITEMS = [
    { key: 'banho', label: 'Banho morno' },
    { key: 'roupa', label: 'Trocar de roupa' },
    { key: 'agua', label: "1 copo d'água" },
    { key: 'resp', label: 'Respirar 2 min' },
  ];

  /* ---------------- LISTA DE COMPRAS (SEM PEIXE) ---------------- */
  const SHOPPING = [
    {
      cat: 'Base & Carboidratos', icon: '🍚',
      items: [
        { id: 'sh_arroz', name: 'Arroz branco ou parboilizado (1 a 2 kg)', mode: 'both', note: 'Base barata e nutritiva' },
        { id: 'sh_feijao', name: 'Feijão carioca ou preto (1 kg)', mode: 'both', note: 'Essencial pelas fibras anti-fome' },
        { id: 'sh_aveia', name: 'Aveia em flocos (1 pacote 200g–500g)', mode: 'both', note: 'Para mingau, panqueca e doces' },
        { id: 'sh_flocao', name: 'Flocão de milho p/ cuscuz (500g)', mode: 'apertada', note: 'Destaque Semana Apertada: rende muito' },
        { id: 'sh_pao', name: 'Pão francês (comprar fresco a cada 2 dias)', mode: 'both', note: 'Café da manhã e lanche da tarde' },
        { id: 'sh_mandioca', name: 'Mandioca ou batata inglesa (1 kg)', mode: 'folga', note: 'Alternativa ótima para lanche e caldo' },
      ],
    },
    {
      cat: 'Proteínas (Zero Peixe)', icon: '🥚',
      items: [
        { id: 'sh_ovos', name: 'Bandeja com 30 ovos', mode: 'both', note: 'Menor custo por proteína; base da semana' },
        { id: 'sh_sobrecoxa', name: 'Sobrecoxa ou coxa de frango (1,5 kg)', mode: 'apertada', note: 'Destaque Semana Apertada: retirar pele antes' },
        { id: 'sh_peito', name: 'Peito de frango (1 kg para desfiar)', mode: 'folga', note: 'Prático para 4 refeições diferentes' },
        { id: 'sh_carne', name: 'Carne moída — acém ou músculo (500 g)', mode: 'folga', note: 'Quando couber no orçamento da semana' },
      ],
    },
    {
      cat: 'Hortifrúti (Feira / Dia de Oferta)', icon: '🥬',
      items: [
        { id: 'sh_banana', name: '1 dúzia de bananas (metade madura, metade de vez)', mode: 'both', note: 'Base dos Doces Inteligentes' },
        { id: 'sh_laranja', name: 'Laranja pêra ou maçã em oferta (1 kg)', mode: 'both', note: 'Lanche prático para o trabalho' },
        { id: 'sh_mamao', name: '1 mamão formosa ou papaia', mode: 'folga', note: 'Ótimo com aveia/iogurte' },
        { id: 'sh_repolho', name: '1 repolho pequeno (dura +7 dias)', mode: 'both', note: 'Campeão de economia e volume' },
        { id: 'sh_cenoura', name: '3 cenouras médias', mode: 'both', note: 'Crua na salada ou na carne moída' },
        { id: 'sh_chuchu', name: '2 chuchus ou 1 pedaço de abóbora', mode: 'both', note: 'Fibras baratas para almoço e caldo' },
        { id: 'sh_tomate', name: 'Tomate, cebola e alho', mode: 'both', note: 'Se tomate subir, foque em repolho e cenoura' },
      ],
    },
    {
      cat: 'Laticínios, Chás & Temperos', icon: '🥛',
      items: [
        { id: 'sh_leite', name: 'Leite integral ou semidesnatado (2 L) ou Leite em pó', mode: 'both', note: 'Café, mingau, creme de cacau e emergência' },
        { id: 'sh_iogurte', name: 'Iogurte natural sem açúcar (2 potes de 170g)', mode: 'folga', note: 'Opcional — conferir rótulo: só leite e fermento' },
        { id: 'sh_cafe', name: 'Café em pó + Canela em pó', mode: 'both', note: 'Canela realça doçura sem açúcar' },
        { id: 'sh_cacau', name: 'Cacau em pó 100% (pacote pequeno, dura meses)', mode: 'both', note: 'Para creme de cacau e bolinho de caneca' },
        { id: 'sh_cha', name: 'Chá de camomila, erva-cidreira ou hortelã', mode: 'both', note: 'Ritual pré-sono anti-ansiedade' },
        { id: 'sh_fermento', name: 'Fermento químico, sal, colorau/orégano e óleo', mode: 'both', note: 'Itens de despensa (repor só se acabar)' },
      ],
    },
  ];

  const SWAPS = [
    ['Peito de frango', 'Sobrecoxa/coxa sem pele ou ovos (bandeja de 30)'],
    ['Carne moída', 'Sobrecoxa desfiada ou 3 ovos mexidos com legumes'],
    ['Batata inglesa', 'Mandioca cozida, arroz ou flocão de milho (cuscuz)'],
    ['Tomate / folhas', 'Repolho (rende muito e dura +7 dias), cenoura, chuchu ou abóbora'],
    ['Iogurte natural', 'Leite integral/desnatado ou leite em pó batido com água'],
    ['Banana', 'Maçã cozida com canela, mamão ou laranja da safra'],
  ];

  /* ---------------- SOS ---------------- */
  const MIDNIGHT_STEPS = [
    { id: 's1', num: '1', title: 'Sente na cama por 1 minuto', desc: 'Respire fundo para sair do modo sonolento/piloto automático antes de levantar.' },
    { id: 's2', num: '2', title: 'Beba 1 copo grande de água gelada', desc: 'Boca seca e sede leve à noite muitas vezes imitam sensação de fome.' },
    { id: 's3', num: '3', title: 'Cheque se o estômago realmente ronca', desc: 'Se for fome física real: coma apenas 1 ovo cozido ou 1 copo de leite puro. Zero doces.' },
    { id: 's4', num: '4', title: 'Volte para a cama sem olhar o celular', desc: 'A luz da tela desperta o cérebro e piora a ansiedade e a compulsão noturna.' },
  ];

  // Perguntas do Teste da Fome (contêm HTML confiável de negrito)
  const HUNGER_QUESTIONS = [
    {
      q: 'Se você comesse agora um prato simples de <strong>arroz, feijão e ovo</strong>, isso resolveria sua vontade?',
      yes: 'Sim, resolveria', no: 'Não, quero algo específico', yesCls: 'btn-primary',
    },
    {
      q: 'Essa vontade apareceu de repente logo após <strong>estresse, ansiedade, cansaço ou tédio</strong> (ou ao chegar em casa)?',
      yes: 'Sim, estou tenso/cansado', no: 'Não, veio por hábito/vontade', yesCls: 'btn-cool',
    },
    {
      q: 'Você sente urgência intensa, sensação de <strong>"não vou conseguir parar depois da primeira mordida"</strong> ou está na madrugada?',
      yes: 'Sim, sinto perda de freio', no: 'Não, consigo escolher', yesCls: 'btn-warm',
    },
  ];

  const HUNGER_RESULTS = {
    impulso: {
      tone: 'warm',
      title: '🚨 Sinal de Perda de Controle / Impulso Forte',
      desc: 'Seu cérebro está em modo de urgência (comum com ansiedade alta, cansaço acumulado ou privação alimentar). Não enfrente um pacote aberto agora.',
      action: '1) Saia da cozinha imediatamente. 2) Beba 1 copo grande de água gelada. 3) Ative o Timer de 10 minutos e faça 2 minutos de respiração 4-6. Se estiver com fome real após a pausa, faça uma refeição de verdade (proteína + fibra).',
      buttons: [
        { label: '⏱ Iniciar a pausa de 10 min agora', go: 'pause', cls: 'btn-warm' },
        { label: '🌬️ Respirar 2 minutos', go: 'breath', cls: 'btn-cool' },
      ],
    },
    fisica: {
      tone: 'brand',
      title: '🍽️ Fome Física Real',
      desc: 'Seu corpo precisa de energia de verdade (provavelmente pelo trabalho ativo ou intervalo longo desde a última refeição).',
      action: 'Faça a próxima refeição estruturada do Cronograma (com proteína e fibra) — não tente enganar a fome com doce ou biscoito.',
      buttons: [{ label: '🕒 Ver minha próxima refeição', go: 'schedule', cls: 'btn-primary' }],
    },
    emocional: {
      tone: 'cool',
      title: '💭 Fome Emocional (Alívio de Estresse/Ansiedade)',
      desc: 'Seu cérebro não está pedindo calorias — está pedindo descanso mental e alívio rápido da tensão.',
      action: 'Faça 2 minutos de Respiração 4-6, tome um banho morno ou um chá quente sem açúcar. Se a vontade continuar depois de 10 minutos, prepare uma porção do Doce Inteligente.',
      buttons: [
        { label: '🌬️ Respirar 2 minutos', go: 'breath', cls: 'btn-cool' },
        { label: '🍌 Ver Doces Inteligentes', go: 'sweets', cls: 'btn-soft' },
      ],
    },
    habito: {
      tone: 'note',
      title: '🍌 Vontade Específica / Hábito',
      desc: 'É um desejo específico (ex.: doce após o almoço), sem emergência física.',
      action: 'Use uma opção do Doce Inteligente (como Banana quente com aveia e canela). Se escolher um doce convencional, coma porção individual no prato após refeição completa.',
      buttons: [{ label: '🍌 Ver Doces Inteligentes', go: 'sweets', cls: 'btn-primary' }],
    },
  };

  const TRIGGER_OPTIONS = [
    { value: 'Estresse do trabalho', label: 'Estresse do trabalho' },
    { value: 'Ansiedade alta', label: 'Ansiedade alta' },
    { value: 'Cansaço extremo', label: 'Cansaço extremo' },
    { value: 'Pulei lanche / fome acumulada', label: 'Pulei lanche / fome' },
    { value: 'Pacote de doce em casa', label: 'Pacote em casa' },
    { value: 'Acordei na madrugada', label: 'Madrugada' },
  ];

  /* ---------------- CHECK-IN DIÁRIO ---------------- */
  const CHECKIN_FIELDS = [
    {
      key: 'reg', label: 'Regularidade alimentar hoje', hint: '1 = muito fora • 5 = cumpriu os pilares',
      options: [1, 2, 3, 4, 5].map((v) => ({ value: v, label: String(v) })),
    },
    {
      key: 'sweet', label: 'Vontade de doce',
      options: [{ value: 'Baixa', label: 'Baixa' }, { value: 'Média', label: 'Média' }, { value: 'Alta', label: 'Alta' }],
    },
    {
      key: 'stress', label: 'Estresse / ansiedade',
      options: [{ value: 'Baixo', label: 'Baixo' }, { value: 'Médio', label: 'Médio' }, { value: 'Alto', label: 'Alto' }],
    },
    {
      key: 'midnight', label: 'Controle na madrugada',
      options: [
        { value: 'Dormiu bem', label: 'Dormi bem' },
        { value: 'Acordou e usou protocolo', label: 'Usei o protocolo' },
        { value: 'Perdeu controle', label: 'Perdi o controle' },
      ],
    },
    {
      key: 'sleep', label: 'Sono e disposição',
      options: [{ value: 'Boa', label: 'Boa' }, { value: 'Regular', label: 'Regular' }, { value: 'Cansado', label: 'Cansado' }],
    },
  ];

  return {
    RECIPES, SWEETS, SWEET_FILTERS, BLOCKS, VIRADA_ITEMS, SHOPPING, SWAPS,
    MIDNIGHT_STEPS, HUNGER_QUESTIONS, HUNGER_RESULTS, TRIGGER_OPTIONS, CHECKIN_FIELDS,
  };
})();
