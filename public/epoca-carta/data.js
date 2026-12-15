/* Carta de Época · tomada de epocacafe.co/pages/menu el 15 dic 2026 (misma carta en Arzobispado y Plaza 59). Precios en COP.
   Fotos: platos guardados en la base de Carta Viva (S) y fotos de la web de Época (W). */
const S = (f) => 'https://onhjkqcioduagxrawael.supabase.co/storage/v1/object/public/media/54bace35-9f5f-42af-9170-3a516838414c/carta/' + f;
const W = (f, w) => 'https://epocacafe.co/cdn/shop/files/' + f + '?width=' + (w || 900);

/* Item: n nombre · d descripción · p precio (o o: opciones [etiqueta, precio]) · a adiciones [nombre, precio] · f foto · t etiqueta corta
   e: [nombre en inglés o null, descripción en inglés] */
const CARTA = [
  { id: 'cafes', n: 'Nuestros cafés', en: 'Our coffees', nota: 'Café de especialidad tostado por Época. Pregunta por el café destacado de la semana.', notaEn: 'Specialty coffee roasted by Época. Ask about the coffee of the week.', tipo: 'origen', items: [
    { n: 'Chiquito Honey', d: 'Dosquebradas, Risaralda · Caturra · Honey · Tostión media.', notas: 'Cítrico · Miel · Floral', notasEn: 'Citrus · Honey · Floral', o: [['Filtrado para 2 tazas', 26000], ['Bolsa 340 g', 58000]], f: W('IMG_9610.jpg', 700), e: [null, 'Dosquebradas, Risaralda · Caturra · Honey process · Medium roast.'] },
    { n: 'Independencia Blend', d: 'Jericó, Antioquia · Lavado · Tostión media-oscura.', notas: 'Chocolate dulce · Frutas · Mandarina', notasEn: 'Sweet chocolate · Fruit · Tangerine', o: [['Filtrado para 2 tazas', 26000], ['Bolsa 340 g', 58000]], f: W('IMG_9611.jpg', 700), e: [null, 'Jericó, Antioquia · Washed · Medium-dark roast.'] },
    { n: 'Colonia Coco', t: 'Edición especial', d: 'Dosquebradas, Risaralda · Caturra · Culturing.', notas: 'Coco · Mantequilla · Chocolate', notasEn: 'Coconut · Butter · Chocolate', o: [['Filtrado para 2 tazas', 28000], ['Bolsa 250 g', 65000]], f: W('IMG_9608.jpg', 700), e: [null, 'Dosquebradas, Risaralda · Caturra · Culturing process.'] },
    { n: 'Coffee Flight Época', d: 'Degustación de 3 cafés de nuestra selección.', p: 48000, f: W('epoca-lattes.jpg', 700), e: [null, 'A tasting of 3 coffees from our selection.'] },
  ]},
  { id: 'brunch', n: 'Desayuno y brunch', en: 'Breakfast & brunch', nota: 'Las mañanas que valen la pena empiezan aquí.', notaEn: 'Mornings worth waking up for start here.', items: [
    { n: 'Açaí Bowl', d: 'Açaí con frutas y granola.', p: 36000, f: S('dfab033c-438c-4f9c-aa9f-f58ae8d23660.jpg'), e: [null, 'Açaí with fruit and granola.'] },
    { n: 'Parfait', d: 'Yogurt griego, granola y frutas de temporada.', p: 32000, f: S('2b12d333-2cdd-4ad1-ba0e-428be3f8ab56.jpg'), e: [null, 'Greek yogurt, granola and seasonal fruit.'] },
    { n: 'Why Not Pancakes', t: 'Sin azúcar añadida', d: 'Pancakes de avena con yogurt griego y mermelada de berries sin azúcar añadida.', p: 29000, f: W('epoca-pancakes.jpg', 900), e: [null, 'Oat pancakes with Greek yogurt and no-sugar-added berry jam.'], top: 1 },
    { n: 'Avo Toast', d: 'Aguacate, queso cottage y aceite de oliva sobre pan sourdough.', p: 30000, a: [['Salmón ahumado', 19000], ['Jamón de pavo', 12000], ['Huevos benedictinos', 8000]], f: S('dac619dd-0def-495f-a0dc-ecb30a49c3a2.jpg'), e: [null, 'Avocado, cottage cheese and olive oil on sourdough.'] },
    { n: 'Chilaquiles Divorciados', d: 'Totopos en salsa roja y verde con huevo frito.', p: 38000, a: [['Pollo', 8000]], f: S('dfa98641-6597-4830-92d2-dc0ae9ede256.jpg'), e: ['Chilaquiles “Divorciados”', 'Tortilla chips in red and green salsa with a fried egg.'] },
    { n: 'Huevos Shakshuka', d: 'Huevos en salsa de tomate especiada con pan sourdough.', p: 38000, a: [['1 huevo', 4000]], f: S('57c27576-8cab-478d-8363-3b2c7f772a6a.jpg'), e: ['Shakshuka Eggs', 'Eggs in spiced tomato sauce with sourdough.'] },
    { n: 'Calentado Época', d: 'Arroz, fríjol, plátano maduro y huevo frito.', p: 38000, a: [['Chicharrón', 12000], ['Steak de lomo', 12000], ['Pollo', 12000]], f: S('8bbf3fbe-6572-4cbd-8e23-8aaf524df0b7.jpg'), e: ['Calentado Época', 'Colombian rice and beans with sweet plantain and a fried egg.'] },
    { n: 'Época Breakfast', d: 'Huevos al gusto, tocineta, salchichitas, pancakes y hashbrown.', p: 49000, f: S('bcf34b44-712d-4180-b4c0-5ba6e01b556d.jpg'), e: [null, 'Eggs any style, bacon, sausages, pancakes and hash brown.'], top: 1 },
    { n: 'Waffle de Yuca', d: 'Con salmón ahumado o pavo, huevos pochados, aguacate y tomate.', p: 48000, f: S('880cb0a8-b061-4f74-a953-d73c13dddda6.jpg'), e: ['Cassava Waffle', 'With smoked salmon or turkey, poached eggs, avocado and tomato.'] },
    { n: 'Chicken & Waffle', d: 'Pollo crujiente con waffle.', p: 40000, f: S('dd608f12-3585-4313-9d59-8822a9d5f24f.jpg'), e: [null, 'Crispy chicken with waffle.'] },
    { n: 'Tostadas Francesas', t: 'El favorito del brunch', d: 'Pan brioche con toppings dulces.', p: 38000, f: W('epoca-tostadas-francesas.jpg', 900), e: ['French Toast', 'Brioche with sweet toppings.'], top: 1 },
    { n: 'Huevos Rotos', d: 'Sobre papas con prosciutto.', p: 38000, f: S('761ae72b-8792-4a51-b255-db9ae9305e0a.jpg'), e: ['Huevos Rotos', 'Broken eggs over fries with prosciutto.'] },
    { n: 'Huevos Rotos con Txistorra', d: 'Papas, ají dulce, txistorra, salsa taquera y tapenade de pimentón.', p: 46000, f: S('3abc4544-2bbc-460b-916d-10c2cb7d65ab.jpg'), e: ['Huevos Rotos with Txistorra', 'Fries, sweet pepper, txistorra sausage, taquera sauce and red pepper tapenade.'], top: 1 },
    { n: 'Cayeye de la Casa', d: 'Plátano majado, hogao, huevo y queso costeño.', p: 32000, a: [['Chicharrón', 12000]], f: S('7bb82b3f-ddfb-418b-8400-b463cb3d435c.jpg'), e: ['House Cayeye', 'Mashed green plantain, hogao, egg and costeño cheese.'] },
    { n: 'Fritos Bazurto', d: 'Mix costeño de fritos.', p: 48000, a: [['Chicharrón', 12000]], f: S('deb5ddd0-3699-4d73-b8db-bfd79537a8ec.png'), e: [null, 'A mix of Caribbean-coast fritters.'] },
    { n: 'Egg Sandwich', d: 'Tocineta, huevo, cheddar y hashbrown.', p: 43000, a: [['Tocino curado', 8000], ['Jamón de pavo', 8000]], f: S('7c954ff9-a874-4cb1-a7a9-ea663072e58a.jpg'), e: [null, 'Bacon, egg, cheddar and hash brown.'] },
    { n: 'Eggs Benedict', d: 'Huevos pochados con salmón o pavo.', p: 48000, f: S('6a690b44-33f7-497c-988b-bed4808bd7da.jpg'), e: [null, 'Poached eggs with salmon or turkey.'], top: 1 },
    { n: 'Steak & Huevos', d: 'Lomo fino, huevos y arepitas.', p: 69000, f: S('9c7a939e-4bd8-496b-8916-ca45365898da.jpg'), e: ['Steak & Eggs', 'Beef tenderloin, eggs and mini arepas.'] },
    { n: 'Morcilla con Huevos', d: 'Huevos al gusto acompañados con morcilla.', p: 42000, f: S('19eaf03c-c44f-48e4-b085-36d4573e0d5f.jpg'), e: ['Morcilla & Eggs', 'Eggs any style with blood sausage.'] },
    { n: 'Época Kids Breakfast', d: 'Mini pancakes o waffles, huevos, salchichas y fruta.', p: 34000, f: S('9bb9baa4-f71b-4385-83a3-618e22a8cfd6.jpg'), e: [null, 'Mini pancakes or waffles, eggs, sausages and fruit.'] },
  ]},
  { id: 'compartir', n: 'Para compartir', en: 'To share', nota: 'Hay momentos que no esperan una hora.', notaEn: 'Some moments don’t wait for the clock.', items: [
    { n: 'Carpaccio de Res', t: 'Todo el día', d: 'Rúgula, cebolla ocañera, lascas de parmesano, limón, aderezo césar y aceite de oliva.', p: 59000, f: W('epoca-carpaccio.jpg', 900), e: ['Beef Carpaccio', 'Arugula, Ocaña onion, shaved parmesan, lime, caesar dressing and olive oil.'], top: 1 },
    { n: 'Salmón Ahumado', t: 'Para compartir', d: 'Pan rústico, encurtidos y alcaparras.', p: 54000, f: W('epoca-salmon-brunch.jpg', 900), e: ['Smoked Salmon', 'Rustic bread, pickles and capers.'], top: 1 },
    { n: 'Chicharrón con Arepitas', d: 'Panceta crocante con arepitas.', p: 49000, e: ['Chicharrón & Arepitas', 'Crispy pork belly with mini arepas.'] },
    { n: 'Hummus Mediterráneo', d: '', p: 45000, e: ['Mediterranean Hummus', ''] },
    { n: 'Albóndigas al Pomodoro', d: 'Albóndigas en salsa de tomate.', p: 44000, e: ['Meatballs Pomodoro', 'Meatballs in tomato sauce.'] },
    { n: 'Tiradito Cítrico', d: 'Pesca blanca en cítricos.', p: 43000, f: S('6253b096-06d0-4404-872e-f595453f0ec4.jpg'), e: ['Citrus Tiradito', 'White fish cured in citrus.'] },
    { n: 'Tacos Crujientes de Camarón', d: '', p: 36000, e: ['Crispy Shrimp Tacos', ''] },
    { n: 'XL Fries', d: 'Trufadas o bravas.', p: 23000, e: [null, 'Truffled or bravas.'] },
    { n: 'Sopa de Tomate Rostizado', d: 'Sopa cremosa de tomate.', p: 21000, a: [['Pollo', 12000]], f: S('17b995ce-b5f0-4911-91bc-27cc82ef014c.jpg'), e: ['Roasted Tomato Soup', 'Creamy tomato soup.'] },
  ]},
  { id: 'sandwiches', n: 'Sándwiches', en: 'Sandwiches', nota: 'Todo el día.', notaEn: 'All day.', items: [
    { n: 'Roast Beef Caesar Sandwich', d: 'Rostbeef, parmesano y ensalada césar.', p: 58000, f: S('414bd883-d621-4975-833b-ea7e6dcfbcc2.jpg'), e: [null, 'Roast beef, parmesan and caesar salad.'], top: 1 },
    { n: 'Club Época', d: 'Pollo, pavo, lechuga, tomate, huevo y papas.', p: 56000, f: S('fdaa7bcc-fc7b-483e-9038-75023f0204bd.jpg'), e: [null, 'Chicken, turkey, lettuce, tomato, egg and fries.'] },
    { n: 'Época Cheeseburger', d: 'Carne Angus, queso, tomate, cebolla y papas.', p: 56000, f: S('72f161d6-3c5e-4c8c-8734-2f54a4358049.jpg'), e: [null, 'Angus beef, cheese, tomato, onion and fries.'] },
    { n: 'Roquefort Cheeseburger', d: '170 g de carne, brioche, mayo trufada, alcachofas crispy, queso azul y papas.', p: 56000, f: S('3fba2df2-2a2d-47fe-b865-d61ad127ab45.jpg'), e: [null, '170 g patty, brioche, truffle mayo, crispy artichokes, blue cheese and fries.'] },
    { n: 'Chicken Diablo Sandwich', d: 'Pollo, provolone y salsa picante.', p: 54000, f: S('b7812446-e64c-4f40-b39b-0db34025f451.jpg'), e: [null, 'Chicken, provolone and spicy sauce.'] },
    { n: 'Crispy Orange Chicken Sandwich', d: 'Pollo crispy, salsa asiática de naranja, slaw asiático y césar.', p: 54000, e: [null, 'Crispy chicken, Asian orange sauce, Asian slaw and caesar.'] },
    { n: 'Turkey Grilled Cheese', d: 'Mezcla de quesos, jamón de pavo, mayonesa trufada y papas.', p: 54000, f: S('8fdad852-534b-4f23-b323-554d41d03a49.jpg'), e: [null, 'Cheese blend, turkey ham, truffle mayo and fries.'] },
    { n: 'Sandwich Italiano Mozza', d: 'Ciabatta, pavo, pepperoni, salami, provolone, lechuga, cebolla roja, salsa de ajo, aderezo italiano y papas.', p: 54000, f: S('581829b2-03ca-485a-bc4f-ac2b6e3ca924.jpg'), e: ['Italian Mozza Sandwich', 'Ciabatta, turkey, pepperoni, salami, provolone, lettuce, red onion, garlic sauce, Italian dressing and fries.'] },
  ]},
  { id: 'bowls', n: 'Bowls y ensaladas', en: 'Bowls & salads', nota: 'Todo el día.', notaEn: 'All day.', items: [
    { n: 'Tuna Poke Salad', d: 'Atún sellado, quinoa, aguacate, mango y vinagreta asiática.', p: 54000, f: S('99bfd606-93d0-44af-af2c-1113adbfd2cc.jpg'), e: [null, 'Seared tuna, quinoa, avocado, mango and Asian vinaigrette.'], top: 1 },
    { n: 'Coconut Fish Curry Bowl', d: 'Pescado al curry con arroz de coco.', p: 52000, e: [null, 'Fish curry with coconut rice.'] },
    { n: 'Mediterranean Grain Salad', d: 'Quinoa, hummus, pepino y aguacate.', p: 52000, f: S('1a7c1770-5336-47dd-8294-9e50cd9e11ae.jpg'), e: [null, 'Quinoa, hummus, cucumber and avocado.'] },
    { n: 'Época Lunch Bowl', d: 'Pollo o lomo, arroz, maíz y spicy mayo.', p: 50000, f: S('ac64b284-cad1-4cb3-9a76-16dcbb3cca7e.jpg'), e: [null, 'Chicken or beef, rice, corn and spicy mayo.'] },
    { n: 'Orange Chicken Bowl', d: 'Pollo apanado, salsa asiática de naranja, arroz y zanahoria encurtida.', p: 50000, e: [null, 'Breaded chicken, Asian orange sauce, rice and pickled carrot.'] },
  ]},
  { id: 'fuertes', n: 'Fuertes', en: 'Mains', nota: 'Bon appétit.', notaEn: 'Bon appétit.', items: [
    { n: 'New York Butter & Fries', d: 'New York Angus certificado de 350 g con papas.', p: 165000, f: S('16820c02-3cad-4f1a-a640-ba6294e17999.jpg'), e: [null, 'Certified Angus New York strip, 350 g, with fries.'] },
    { n: 'Steak & Fries', d: 'Lomo de res con papas.', p: 69000, e: [null, 'Beef tenderloin with fries.'] },
    { n: 'Filete de Salmón', d: 'Salmón con vegetales.', p: 69000, f: S('ee76bc00-fb58-4e49-8be4-dc177ee5cf2d.jpg'), e: ['Salmon Fillet', 'Salmon with vegetables.'] },
    { n: 'Pork Chop Braseado', d: 'Cerdo con papas rostizadas.', p: 65000, f: S('253c0619-f84c-4db1-b090-63b17742eb00.jpg'), e: ['Braised Pork Chop', 'Pork with roasted potatoes.'] },
    { n: 'Milanesa de Pollo', d: 'Pollo empanizado con ensaladilla.', p: 59000, e: ['Chicken Milanese', 'Breaded chicken with a small salad.'] },
    { n: 'Coliflor Época Rostizada', d: 'Coliflor con tahini.', p: 48000, f: S('87c605e9-2eef-441a-88b8-72c15ee3337f.jpg'), e: ['Roasted Cauliflower Época', 'Cauliflower with tahini.'] },
  ]},
  { id: 'ninos', n: 'Para niños', en: 'For kids', items: [
    { n: 'Cheeseburger Sliders', d: 'Mini burgers con queso, papas y fresas con Nutella.', p: 36000, f: S('9414580e-0a76-4f22-a551-0f7064621fb6.jpg'), e: [null, 'Mini cheeseburgers, fries and strawberries with Nutella.'] },
    { n: 'Sandwich Pavo & Queso', d: 'Provolone, papas y fresas con Nutella.', p: 36000, f: S('ad015880-6e89-4b84-9620-ecbe77859357.jpg'), e: ['Turkey & Cheese Sandwich', 'Provolone, fries and strawberries with Nutella.'] },
    { n: 'Penne Pomodoro o Alfredo', d: 'Pasta con la salsa que elijas.', p: 34000, a: [['Pollo', 12000], ['Albóndigas', 12000], ['Camarón', 16000]], e: ['Penne Pomodoro or Alfredo', 'Pasta with the sauce of your choice.'] },
  ]},
  { id: 'postres', n: 'Postres', en: 'Desserts', nota: 'Para el gran final.', notaEn: 'For the grand finale.', items: [
    { n: 'The “Hot” Cookie', d: 'Galleta caliente con helado.', p: 36000, e: [null, 'Warm cookie with ice cream.'] },
    { n: 'Chocolate Fudge Cake', d: 'Torta de chocolate.', p: 28000, e: [null, 'Chocolate cake.'] },
    { n: 'Torta de Zanahoria', d: 'Carrot cake.', p: 28000, e: ['Carrot Cake', 'Carrot cake.'] },
  ]},
  { id: 'cafe', n: 'Café', en: 'Coffee', nota: 'Cada taza cuenta una historia que empieza mucho antes de llegar a ti.', notaEn: 'Every cup tells a story that begins long before it reaches you.', tipo: 'barra', items: [
    { n: 'Filtro V60', p: 26000, e: ['V60 Pour-over', ''] },
    { n: 'Latte', p: 16000, e: [null, ''] },
    { n: 'Cappuccino', p: 13000, e: [null, ''] },
    { n: 'Flat White', p: 13000, e: [null, ''] },
    { n: 'Cold Brew', p: 13000, e: [null, ''] },
    { n: 'Mocca', p: 12000, e: ['Mocha', ''] },
    { n: 'Espresso “Siempre Doble”', p: 11000, e: ['Espresso “Always Double”', ''] },
    { n: 'Americano', p: 11000, e: [null, ''] },
    { n: 'Macchiato', p: 10000, e: [null, ''] },
    { n: 'Frozen Mocca', p: 17000, e: ['Frozen Mocha', ''] },
    { n: 'Honey Iced Latte', p: 17000, e: [null, ''] },
    { n: 'Iced Caramel Cappuccino', p: 17000, e: [null, ''] },
  ], extras: [['Proteína Perfect 10', 12000, 'Perfect 10 protein'], ['Leche vegetal', 3500, 'Plant-based milk'], ['Shot extra de café', 5000, 'Extra coffee shot'], ['Shot de leche', 2000, 'Milk shot']] },
  { id: 'sincafe', n: 'Sin café', en: 'Coffee-free', nota: 'Para cada momento, otra forma de disfrutarlo.', notaEn: 'Another way to enjoy every moment.', tipo: 'barra', items: [
    { n: 'Tea Ritual', p: 26000, e: [null, ''] },
    { n: 'Milo', p: 19000, e: [null, ''] },
    { n: 'Matcha Latte', p: 17000, e: [null, ''] },
    { n: 'Chai Latte', p: 17000, e: [null, ''] },
    { n: 'Babyccino', p: 9000, e: [null, ''] },
  ]},
  { id: 'bebidas', n: 'Otras bebidas', en: 'Other drinks', tipo: 'barra', items: [
    { n: 'Sodas', d: 'Passion fruit o lychee-hierbabuena.', p: 18000, e: [null, 'Passion fruit or lychee-mint.'] },
    { n: 'Jugo fresco', d: 'Naranja, verde o corozo.', p: 16000, e: ['Fresh juice', 'Orange, green or corozo.'] },
    { n: 'Limonada', d: 'Natural o de coco.', p: 16000, e: ['Lemonade', 'Classic or coconut.'] },
    { n: 'Golden Shot', p: 12000, e: [null, ''] },
    { n: 'Agua manantial', p: 10000, e: ['Spring water', ''] },
    { n: 'Gaseosas', p: 10000, e: ['Sodas (soft drinks)', ''] },
    { n: 'Agua San Pellegrino 505 ml', p: 26000, e: ['San Pellegrino water 505 ml', ''] },
    { n: 'Agua Panna 505 ml', p: 26000, e: ['Acqua Panna water 505 ml', ''] },
    { n: 'Club Colombia Draft', p: 15000, e: [null, ''] },
    { n: 'Stella', p: 16000, e: [null, ''] },
  ]},
  { id: 'cocteles', n: 'Cócteles', en: 'Cocktails', tipo: 'barra', items: [
    { n: 'Negroni', p: 48000, e: [null, ''] },
    { n: 'Gin & Tonic', p: 48000, e: [null, ''] },
    { n: 'Espresso Martini', p: 46000, e: [null, ''] },
    { n: 'Carajillo Época', p: 46000, e: [null, ''] },
    { n: 'Venetian Spritz', p: 46000, e: [null, ''] },
    { n: 'Spicy Mezcal', p: 46000, e: [null, ''] },
    { n: 'Margarita', p: 42000, e: [null, ''] },
    { n: 'Bloody Mary', p: 38000, e: [null, ''] },
    { n: 'Mimosa', p: 38000, e: [null, ''] },
    { n: 'Mojito', p: 38000, e: [null, ''] },
  ]},
  { id: 'vinos', n: 'Vinos', en: 'Wine', tipo: 'barra', items: [
    { n: 'Vino de la casa', d: 'Tinto o blanco.', o: [['Copa', 28000], ['Botella', 140000]], e: ['House wine', 'Red or white.'] },
    { n: 'Ramón Bilbao Tempranillo', d: 'Tinto · España.', p: 180000, e: [null, 'Red · Spain.'] },
    { n: 'Alamos Bonarda', d: 'Tinto · Argentina.', p: 180000, e: [null, 'Red · Argentina.'] },
    { n: 'Ramón Bilbao Verdejo', d: 'Blanco · España.', p: 180000, e: [null, 'White · Spain.'] },
    { n: 'Mara Martin Godello', d: 'Blanco · España.', p: 180000, e: [null, 'White · Spain.'] },
    { n: 'B&G Partager Garnacha', d: 'Francia.', p: 140000, e: [null, 'France.'] },
    { n: 'Saint Louis Brut', d: 'Burbujas · Francia.', p: 140000, e: [null, 'Sparkling · France.'] },
    { n: 'Saint Louis Rosé', d: 'Burbujas · Francia.', p: 140000, e: [null, 'Sparkling · France.'] },
  ]},
];

/* Fotos del lugar (web de Época) */
const CASA = [
  [W('IMG_9615.jpg', 1400), 'Salón de Época Arzobispado, Centro Histórico de Cartagena', 'Época Arzobispado dining room, Cartagena'],
  [W('IMG_9622.jpg', 1100), 'Taza de café Época con el frasco de Chiquito Honey', 'An Época cup with a jar of Chiquito Honey'],
  [W('IMG_9635.jpg', 1100), 'Barra de Época Plaza 59 con la vitrina de pastelería', 'The bar at Época Plaza 59'],
  [W('epoca-lattes.jpg', 1100), 'Lattes de la casa', 'House lattes'],
  [W('IMG_9632.jpg', 1100), 'La entrada de Época', 'The entrance to Época'],
  [W('IMG_9623.jpg', 1100), 'Vinilos en Época Sound Bar', 'Vinyl night at Época Sound Bar'],
  [W('IMG_9630.jpg', 1100), 'Tornamesas de Época Sound Bar', 'Turntables at Época Sound Bar'],
];

/* Sedes · horario por día (0 domingo … 6 sábado): [abre, cierra] en horas decimales; dom y festivos usan el índice 0 */
const SEDES = {
  arzobispado: {
    n: 'Época Arzobispado', c: 'Cartagena · Centro Histórico', cEn: 'Cartagena · Historic Center',
    dir: 'Calle del Arzobispado, Cra. 5 #34-52',
    wa: '573158008072', tel: '+57 315 800 8072',
    mapa: 'https://maps.google.com/?cid=15622349940584074922',
    resena: 'https://g.page/r/CarOWw2AvM3YEAI/review',
    h: { 0: [7, 16.5], 1: [7, 17.5], 2: [7, 17.5], 3: [7, 17.5], 4: [7, 22], 5: [7, 22], 6: [7, 22] },
    hTxt: [['Lunes a miércoles', '7:00 a. m. – 5:30 p. m.', 'Monday to Wednesday', '7:00 a.m. – 5:30 p.m.'], ['Jueves a sábado', '7:00 a. m. – 10:00 p. m.', 'Thursday to Saturday', '7:00 a.m. – 10:00 p.m.'], ['Domingos y festivos', '7:00 a. m. – 4:30 p. m.', 'Sundays and holidays', '7:00 a.m. – 4:30 p.m.']],
    bueno: 'Aceptamos mascotas · Sin parqueadero propio · WiFi', buenoEn: 'Pets welcome · No private parking · WiFi',
    foto: W('IMG_9615.jpg', 900),
  },
  plaza59: {
    n: 'Época Plaza 59', c: 'Barranquilla · Riomar', cEn: 'Barranquilla · Riomar',
    dir: 'Calle 84 #58-47, Local 1',
    wa: '573180467999', tel: '+57 318 046 7999',
    mapa: 'https://maps.google.com/?cid=2922337940588602446',
    resena: 'https://g.page/r/CU4kbq7fOo4oEAI/review',
    h: { 0: [7.5, 13.5], 1: [7.5, 19.5], 2: [7.5, 19.5], 3: [7.5, 19.5], 4: [7.5, 19.5], 5: [7.5, 19.5], 6: [7.5, 19.5] },
    hTxt: [['Lunes a sábado', '7:30 a. m. – 7:30 p. m.', 'Monday to Saturday', '7:30 a.m. – 7:30 p.m.'], ['Domingos y festivos', '7:30 a. m. – 1:30 p. m.', 'Sundays and holidays', '7:30 a.m. – 1:30 p.m.']],
    bueno: 'Parqueadero gratis · Mascotas en terraza y salón · WiFi', buenoEn: 'Free parking · Pets on the terrace and inside · WiFi',
    foto: W('IMG_9635.jpg', 900),
  },
};

/* Festivos de Colombia (para el horario de domingo) */
const FESTIVOS = ['2026-12-08', '2026-12-25', '2027-01-01', '2027-01-11', '2027-03-22', '2027-03-25', '2027-03-26', '2027-05-01', '2027-05-10', '2027-05-31', '2027-06-07', '2027-07-05', '2027-07-20', '2027-08-07', '2027-08-16', '2027-10-18', '2027-11-01', '2027-11-15', '2027-12-08', '2027-12-25'];

const LINKS = {
  rappi: 'https://www.rappi.com.co/restaurantes/delivery/3052-epoca',
  instagram: 'https://www.instagram.com/weare.epoca/',
  web: 'https://epocacafe.co/',
  tienda: 'https://epocacafe.co/collections/all',
  tarjeta: '/epocacafe/tarjeta',
};

/* Portada: cuando llegue el video, ponerlo en PORTADA.video (ruta del mp4). Mientras tanto se usa la foto. */
const PORTADA = { video: '/epoca-carta/portada.mp4', foto: '/epoca-carta/portada.jpg' };

/* Promociones · solo: ['arzobispado'] o ['plaza59'] para una sola sede; hasta: fecha en que se ocultan solas.
   Fuente: epocacafe.co (15 dic 2026). Agregar aquí las promos que mande Época. */
const PROMOS = [
  { k: 'Navidad en Época', kEn: 'Christmas at Época', h: 'Regala Época', hEn: 'Give Época',
    p: 'Tarjetas de regalo para usar en las tres casas y café de toda Colombia para llevar a casa.',
    pEn: 'Gift cards for all three houses and coffee from all over Colombia to take home.',
    f: W('IMG_9611.jpg', 900), hasta: '2026-12-31',
    btns: [['Tarjeta de regalo', 'Gift card', 'https://epocacafe.co/products/tarjeta-de-regalo'], ['Café para regalar', 'Coffee to give', 'https://epocacafe.co/collections/all']] },
];

/* Tarjeta Época: la tarjeta de fidelización de Carta Viva (tenant epocacafe). Regalos tal como están configurados en el panel. */
const TARJETA = {
  slug: 'epocacafe', sellos: 10,
  regalos: [[3, 'Espresso “siempre doble”', 'Espresso “always double”'], [5, 'Latte o cold brew', 'Latte or cold brew'], [7, 'Carrot cake', 'Carrot cake'], [10, 'Café Independencia Blend para llevar', 'Independencia Blend coffee to take home']],
};
