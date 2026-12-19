/* Carta Viva · Marazao Beach Hotel & Wellness (Tierra Bomba, Cartagena)
   Fuentes (19 dic 2026): Instagram @marazao_beach_hotel (bio, catálogo, posts), marazao.com, Google Maps, flyers de Noche Buena que mandó Justo.
   Precios en pesos colombianos. Lo que no está publicado (precios de habitaciones, qué incluye el pasadía) se confirma por WhatsApp. */
const W = (f) => 'https://marazao.com/wp-content/uploads/2026/10/' + f + '-Large.jpeg';

const D = {
  nombre: 'Marazao Beach Hotel & Wellness',
  logo: 'https://i0.wp.com/marazao.com/wp-content/uploads/2026/10/Logo-Marazao-1024.png?w=600',
  wa: {
    hotel: { num: '573126917742', txt: '312 691 7742' },   // Información y hospedaje (web y Google)
    eventos: { num: '573128557355', txt: '312 855 7355' }  // Pasadías, eventos y reservas (web, posts y flyers)
  },
  correo: 'mercadeo@marazao.com',
  instagram: 'marazao_beach_hotel',
  web: 'https://marazao.com',
  direccion: 'Calle 1 Kra 4-250, Punta Arena, Tierra Bomba',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Marazao+Beach+Hotel&query_place_id=ChIJuxKFzHUp9o4Rp0e8Q1anGk0',
  resena: 'https://search.google.com/local/writereview?placeid=ChIJuxKFzHUp9o4Rp0e8Q1anGk0',
  rating: '4,4',
  videoFaq: 'https://www.instagram.com/reel/Dc_P_gXRVD2/',
  fotos: {
    hero: W('DSC04874'), pasadia: W('DSC04119'), suite: W('DSC03996'), bungalow: W('DSC04123_HDR'),
    cena: W('DSC06111'), wellness: W('DSC04689'), bandera: W('DSC04406')
  },

  // Fechas especiales: se ocultan solas al pasar "hasta" (hora Colombia)
  temporada: [
    { id: 'nochebuena', fecha: '24 de diciembre', fechaEn: 'December 24', hasta: '2026-12-25T03:00:00-05:00',
      t: 'Noche Buena frente al mar', tEn: 'Christmas Eve by the sea',
      lugar: 'Restaurante Lamar', precio: 250000,
      d: 'Celébrala con Cartagena encendida al fondo.', dEn: 'Celebrate with Cartagena lit up on the horizon.',
      incluye: ['Cóctel de bienvenida', 'Cena de tres tiempos del chef Fran Torres', 'Orquesta en vivo', 'DJ', 'Brindis con champagne a medianoche'],
      incluyeEn: ['Welcome cocktail', 'Three-course dinner by chef Fran Torres', 'Live orchestra', 'DJ', 'Champagne toast at midnight'],
      menu: [['Entrada', 'Starter', 'Buñuelos navideños rellenos', 'Filled Christmas buñuelos'],
             ['Plato fuerte', 'Main', 'Pernil crocante, cremoso de papa criolla, salsa de uchuvas y ensalada', 'Crispy pork leg, creamy criolla potato, goldenberry sauce and salad'],
             ['Postre', 'Dessert', 'Torta de banano en tres leches con merengue de corozo', 'Banana tres leches cake with corozo meringue']],
      fotos: ['/marazao/f/nochebuena-lamar.jpg', '/marazao/f/nochebuena-menu.jpg'], cupos: true },
    { id: 'sansilvestre', fecha: '31 de diciembre', fechaEn: 'December 31', hasta: '2027-01-01T05:00:00-05:00',
      t: 'San Silvestre en Marazao', tEn: 'New Year’s Eve at Marazao',
      lugar: 'Restaurante Lamar', precio: 250000,
      d: 'Despide el año frente al mar, con Cartagena encendida al fondo.', dEn: 'Say goodbye to the year by the sea, with Cartagena lit up behind.',
      incluye: ['Cóctel de bienvenida', 'Menú del chef Fran Torres', 'Orquesta en vivo', 'DJ', 'Brindis a medianoche'],
      incluyeEn: ['Welcome cocktail', 'Menu by chef Fran Torres', 'Live orchestra', 'DJ', 'Midnight toast'],
      fotos: [W('DSC06111')] }
  ],

  // Fidelización: tenant "marazao" en la base de Carta Viva (5 sellos). Premios propuestos, pendientes de aprobación del hotel.
  tarjeta: { sellos: 5, premios: [ { v: 2, t: 'Un mojito frente al mar', en: 'A mojito by the sea' }, { v: 5, t: 'Un pasadía de regalo', en: 'A free day pass' } ] },

  // Videos que mandó Justo (19 dic 2026): portada "Conoce Marazao", cena romántica y la cata de vinos con Claudia Carrillo (sin los créditos del final)
  videos: { portada: '/marazao/v/portada.mp4', portadaPoster: '/marazao/v/portada.jpg', cena: '/marazao/v/cena.mp4', cenaPoster: '/marazao/v/cena.jpg', cata: '/marazao/v/cata.mp4', cataPoster: '/marazao/v/cata.jpg' },

  pasadia: { precio: 175000, foto: W('DSC04119') },

  habitaciones: [
    { id: 'suite', n: 'Suite con vista al mar', en: 'Sea-view suite', f: W('DSC03996'),
      d: 'Un refugio íntimo frente al mar: comodidad, diseño y detalles artesanales. Despiertas con la brisa del Caribe y la vista hacia Cartagena.',
      dEn: 'An intimate retreat by the sea: comfort, design and handcrafted details. Wake up to the Caribbean breeze and views of Cartagena.' },
    { id: 'familiar', n: 'Bungalow Familiar', en: 'Family bungalow', f: null,
      d: 'Para viajar de a tres sin terminar separados: un bungalow con espacio para todos.',
      dEn: 'Travelling as three without splitting up: a bungalow with room for everyone.' },
    { id: 'estandar', n: 'Bungalow Estándar', en: 'Standard bungalow', f: W('DSC04123_HDR'),
      d: 'Diseñado para la pareja: privacidad, tranquilidad y todo lo que necesitan para desconectarse de la rutina.',
      dEn: 'Designed for couples: privacy, calm and everything you need to switch off.' }
  ],

  experiencias: [
    { n: 'Piscinas', en: 'Pools', f: W('DSC04874'), d: 'De la suite a la piscina y cierras el día con un cóctel en la mano.', dEn: 'From your suite to the pool, ending the day with a cocktail in hand.' },
    { n: 'Spa & Wellness', en: 'Spa & Wellness', f: W('DSC04689'), d: 'Días para desconectarte, oír las olas y dejar que el tiempo pase a tu ritmo.', dEn: 'Days to unplug, listen to the waves and let time go at your pace.' },
    { n: 'Trabaja frente al mar', en: 'Work by the sea', f: W('DSC04119'), d: 'Menos oficina, más mar: tu escritorio de hoy puede estar en Tierra Bomba.', dEn: 'Less office, more sea: today your desk can be on Tierra Bomba.' }
  ]
};
