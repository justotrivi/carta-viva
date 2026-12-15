/* Carta Viva · Dra. Mayra Carrillo — datos editables (una carta por sede: /mayra-cartagena y /mayra-sincelejo).
   Fuentes: manual de marca (dic 2026), primera carta (nov 2026) e Instagram @mayracarrillo.cartagena.
   Sincelejo: precios de la lista de la clínica (porSede, 3 dic 2026). Datos de Sincelejo y dirección de Cartagena confirmados por la clínica (9 dic 2026). Sin promos ni jornadas por ahora. POR CONFIRMAR: precios vigentes de Cartagena. Promos navideñas de Cartagena cargadas el 14 dic 2026 (piezas de la clínica).
   img: foto en /mayra/f/ (fotos del manual de marca; cambiar por fotos reales del consultorio).
   precio: '' = "Valor según tu valoración". solo: ['cartagena'] si algo no aplica en todas las sedes. */
window.MC = {
  supabase: { url: 'https://onhjkqcioduagxrawael.supabase.co', key: 'sb_publishable_8WnFO_pDY-9HDHrtfsBIxQ_eMrxoHzv' },
  lema: 'Lo hacemos por tu piel',
  frase: 'No es vanidad. Es el derecho a sentirte como eres.',
  mision: 'Atención dermatológica y estética de excelencia, respaldada por tecnología de última generación y un enfoque humano.',
  instagram: 'mayracarrillo.cartagena',
  sedes: {
    cartagena: { nombre: 'Cartagena', clientId: '348fa600-02eb-497b-90f8-4845ba1c74ae', wa: '573105062066', waTxt: '310 506 2066',
      direccion: 'Multicentro La Plazuela, Local 19', ciudad: 'Cartagena',
      mapa: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Multicentro La Plazuela Local 19 Cartagena'), horario: 'Atención con cita previa' },
    sincelejo: { nombre: 'Sincelejo', clientId: '6b84c375-412c-49af-ac1f-1b0793b75bb7', wa: '573015344736', waTxt: '301 534 4736',
      direccion: 'Transversal 28B #25-38, Barrio El Socorro', ciudad: 'Sincelejo',
      mapa: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Transversal 28B 25-38 El Socorro Sincelejo Sucre'),
      horario: 'Lunes a viernes de 8:00 a. m. a 12:00 m. y de 2:00 p. m. a 6:00 p. m. · Sábados de 8:00 a. m. a 12:00 m.' }
  },
  categorias: ['Consulta', 'Facial', 'Láser', 'Piel', 'Corporal', 'Bienestar'],
  tratamientos: [
    { id: 'prp', c: 'Facial', n: 'Plasma rico en plaquetas', s: 'Conoce a Perla · PRP', top: true, video: 'perla_prp', k: ['prp', 'plasma', 'plaqueta'],
      d: 'Aprovecha componentes de tu propia sangre, las plaquetas y sus factores de crecimiento, dentro de protocolos de medicina estética.' },
    { id: 'val', c: 'Consulta', n: 'Valoración dermatológica', s: 'El primer paso', top: true, img: 'sol', k: ['valoracion', 'consulta', 'rutina', 'general'],
      d: 'La Dra. conoce tu piel, escucha tus objetivos y te orienta sobre los tratamientos más adecuados para ti. Sales con una rutina personalizada.' },
    { id: 'f3', c: 'Facial', n: 'Facial 3 en 1', s: 'Glow', top: true, img: 'sol', k: ['3 en 1', 'tres en uno', 'masaje', 'hidrat'],
      d: 'Limpieza facial, hidratación y masaje facial: una experiencia para consentir tu piel y devolverle frescura y luminosidad.' },
    { id: 'tensa', c: 'Corporal', n: 'Tensamax corporal', s: 'Paquetes de 8 sesiones', top: true, k: ['tensamax', 'tensa', 'corporal', 'brazo', 'espalda', 'papada', 'pierna', 'flacidez'],
      d: 'Tecnología que se integra a protocolos estéticos personalizados para trabajar tus objetivos corporales.',
      paquetes: [['Brazos', 1300000], ['Espalda', 1200000], ['Papada y cuello', 800000], ['Piernas (ambas)', 1500000]], precio: 'Paquetes desde $800.000' },
    { id: 'tox', c: 'Facial', n: 'Toxina botulínica', s: 'Líneas de expresión', img: 'labios', k: ['botox', 'toxina', 'arruga', 'linea', 'expresion', 'frente', 'patas de gallo'],
      d: 'Para suavizar las líneas de expresión sin perder tu gesto. La aplica la Dra. después de una valoración médica.' },
    { id: 'fill', c: 'Facial', n: 'Rellenos faciales', s: 'Fillers', img: 'cuello', k: ['relleno', 'filler', 'acido hialuronico', 'labio', 'pomulo', 'ojera'],
      d: 'Devuelven volumen y armonía al rostro de forma natural, en las zonas que se definan en tu valoración.' },
    { id: 'rejuv', c: 'Facial', n: 'Rejuvenecimiento facial', s: 'Protocolo', img: 'labios', k: ['rejuven', 'firmeza'],
      d: 'Un protocolo que combina tecnología y tratamientos para la firmeza, la luminosidad y la textura de tu piel.' },
    { id: 'nano', c: 'Facial', n: 'Nanopore', s: 'Textura y poros', img: 'piel', k: ['nanopore', 'nano', 'poro', 'textura'],
      d: 'Tratamiento facial para trabajar la textura de la piel y el aspecto de los poros, dentro de un protocolo personalizado.' },
    { id: 'limp', c: 'Facial', n: 'Limpieza facial', s: 'Según tu tipo de piel', img: 'piel', k: ['limpieza', 'impureza', 'grasa', 'espinilla'],
      d: 'Cuida la barrera de tu piel y evita la acumulación de grasa e impurezas.' },
    { id: 'depil', c: 'Láser', n: 'Depilación láser', s: 'Por zonas', k: ['depil', 'vello', 'axila', 'bikini'],
      d: 'Con un plan de sesiones según tu piel y tu vello.' },
    { id: 'lman', c: 'Láser', n: 'Láser para manchas', s: 'Tono parejo', img: 'piel', k: ['laser manchas'],
      d: 'Tecnología láser para manchas y tono desigual, dentro de un plan que cuida tu piel bajo el sol de la costa.' },
    { id: 'lcic', c: 'Láser', n: 'Láser para cicatrices', s: 'Textura', k: ['cicatri'],
      d: 'Para mejorar el aspecto de las cicatrices, según tu valoración.' },
    { id: 'desp', c: 'Piel', n: 'Despigmentación', s: 'Manchas y melasma', img: 'piel', k: ['mancha', 'despigment', 'melasma', 'tono', 'paño'],
      d: 'Un plan para manchas y tono desigual, pensado para la piel que vive bajo el sol.' },
    { id: 'clin', c: 'Consulta', n: 'Dermatología clínica', s: 'Tu piel, sana', k: ['dermatolog', 'piel sensible'],
      d: 'Consulta para el cuidado y las condiciones de tu piel, con un plan según tu caso.' },
    { id: 'prot', c: 'Piel', n: 'Protocolos según tu tipo de piel', s: 'Personalizado', img: 'serum', k: ['protocolo', 'tipo de piel'],
      d: 'Tu rutina y tus tratamientos armados para tu piel, no para la de nadie más.' },
    { id: 'corp', c: 'Corporal', n: 'Procedimientos corporales estéticos', s: 'Corporal', k: ['cuerpo', 'abdomen', 'celulitis'],
      d: 'Tratamientos corporales con tecnología de última generación, según tus objetivos.' },
    { id: 'ases', c: 'Bienestar', n: 'Asesoría en bienestar y prevención', s: 'Prevención', k: ['bienestar', 'prevencion', 'protector', 'bloqueador'],
      d: 'Cómo cuidar tu piel todos los días: protección solar, rutina y hábitos para prevenir.' },
    { id: 'bio', c: 'Facial', n: 'Bioestimuladores', s: 'Colágeno propio', img: 'cuello', solo: ['sincelejo'], k: ['bioestimul', 'sculptra', 'radiesse', 'colageno'],
      d: 'Estimulan a tu piel para que produzca su propio colágeno y gane firmeza de forma progresiva y natural.' },
    { id: 'boost', c: 'Facial', n: 'Skinboosters', s: 'Hidratación profunda', img: 'serum', solo: ['sincelejo'], k: ['skinbooster', 'skinvive', 'nctf', 'ojera', 'hidratacion profunda'],
      d: 'Hidratación desde adentro para una piel más luminosa, suave y con mejor calidad.' }
  ],
  /* Precios por sede (fuente: lista de precios de la clínica, DERMATOLOGICA.xlsx, 3 dic 2026).
     Reemplazan precio/paquetes del tratamiento y agregan "lista": [servicio, valor, nota]. Valor '' = se cotiza en la valoración. */
  porSede: {
    sincelejo: {
      val: { precio: 'Primera vez $230.000', lista: [['Consulta de primera vez (particular)', 230000], ['Control a 1 mes', 70000], ['Control de 2 a 3 meses', 120000], ['Control de 4 a 6 meses', 170000]] },
      clin: { lista: [['Resección de lesiones', ''], ['Resección de tumor', ''], ['Infiltración con medicamento', ''], ['Biopsia de piel', ''], ['Cauterización de lesiones', ''], ['Lobuloplastia', 500000, 'Por oreja']] },
      tox: { precio: 'Desde $840.000', lista: [['Toxina baby', 840000], ['Toxina mujer', 980000, 'Retoque a los 20 días'], ['Toxina hombre', 1200000, 'Retoque a los 20 días']] },
      fill: { precio: 'Desde $800.000', lista: [['Ácido hialurónico mentón', '$800.000 / $1.000.000'], ['Perfilamiento e hidratación', 1200000], ['Ácido hialurónico volumen', 1300000], ['Rinomodelación', 1300000]] },
      bio: { precio: 'Desde $2.000.000', lista: [['Radiesse', 2000000], ['Sculptra', 2500000]] },
      boost: { precio: 'Desde $600.000', lista: [['Skinvive', 600000], ['Skinbooster', 700000], ['NCTF ojos', 1500000]] },
      nano: { precio: 'Desde $1.500.000', lista: [['Nanopore', 1500000, '5 sesiones'], ['Nanopore + O2toderm', 1600000, '5 sesiones'], ['Factor de crecimiento Nanopore', 1700000, '5 sesiones'], ['Nanopore + PDRN', 1800000, '3 sesiones']] },
      limp: { precio: 'Desde $110.000', lista: [['Limpieza facial estudiantil', 110000], ['Limpieza Fresh Skin', 145000], ['Limpieza Aqua Detox', 165000], ['Limpieza facial Golden', 205000],
        ['Calm & Repair', 250000], ['Radiance Antiox · efecto glow', 250000], ['Timeless Skin · antiedad', 250000], ['Clear Balance · piel con acné', 250000], ['Hydrash + Cicardia', 295000], ['CO2 facial O2toderm + Hydrash', 295000]] },
      rejuv: { precio: 'Desde $800.000', lista: [['Paquete estándar', 800000, '4 sesiones'], ['Yoga facial', 1200000, '8 sesiones'], ['Dermazoon cuello, papada y mejilla', 3500000, '3 sesiones'], ['Yoga facial + Dermazoon', 4000000, '8 de yoga y 3 de Dermazoon'], ['Endolifting', '']] },
      depil: { precio: 'Desde $120.000 la sesión', lista: [['Áreas pequeñas', 120000, 'Paquete $600.000'], ['Bikini Ágata', 180000, 'Paquete $1.030.000'], ['Axilas', 180000, 'Paquete $1.000.000'], ['Bikini Ámbar', 200000, 'Paquete $1.100.000'],
        ['Bikini Esmeralda', 230000, 'Paquete $1.200.000'], ['Media pierna', 230000, 'Paquete $1.200.000'], ['Barba o rostro', 230000, 'Paquete $1.200.000'], ['Glúteos', 280000, 'Paquete $1.000.000'], ['Piernas completas', 280000, 'Paquete $2.000.000']],
        nota: 'Valor por sesión. Paquete: 6 sesiones + 2 retoques gratis.' },
      desp: { precio: 'Desde $1.600.000', lista: [['Colormax axilas', 1600000, '5 sesiones + 5 de peeling'], ['Colormax entrepiernas', 1600000, '5 sesiones + 5 de peeling'], ['Colormax rodillas y codos', 1600000, '5 sesiones + 5 de peeling'], ['Colormax zonas íntimas', 1600000, '5 sesiones + 5 de peeling'], ['Colormax melasma', '']] },
      lman: { lista: [['Colormax para léntigos', ''], ['Colormax melasma', ''], ['Colormax vascular', ''], ['Colormax para rosácea', ''], ['iBlaze', '']] },
      lcic: { lista: [['Fixer', ''], ['Fraclight', ''], ['iBlaze', '']] },
      tensa: { paquetes: [['Brazos', 1000000], ['Abdomen', 1200000], ['Piernas', 1700000]], precio: 'Paquetes desde $1.000.000' }
    }
  },
  /* Promos y jornadas: se ocultan solas cuando pasa la fecha "hasta"/"iso". Ejemplos:
     promos: { k: 'Promo de diciembre', h: 'Facial 3 en 1', p: 'Limpieza, hidratación y masaje facial.', precio: '$250.000', antes: '$350.000',
       cond: 'Promoción de diciembre.', hasta: '2026-12-31T23:59:00-05:00', trat: 'f3', solo: ['cartagena'] }
     eventos: { d: '12', m: 'dic', iso: '2026-12-12T20:00:00-05:00', h: 'Jornada de valoración', p: '...', solo: ['sincelejo'] } */
  /* Promos navideñas de diciembre (piezas de la clínica que mandó Justo el 14 dic 2026). Solo sede Cartagena.
     imgs: piezas en /mayra/f/promo/. lista: [opción, precio, antes]. */
  promos: [
    { k: 'Promo navideña', h: 'Toxina botulínica · tercio superior', trat: 'tox', solo: ['cartagena'],
      p: 'Para suavizar las líneas de expresión del tercio superior del rostro. Incluye retoque y, de regalo, una limpieza facial estándar.',
      precio: '$1.200.000', imgs: ['tox-tercio', 'tox-antes-despues'],
      cond: 'Precio de diciembre para la jornada del 18 y 19 de diciembre en Cartagena. Requiere valoración médica previa. Los resultados varían en cada paciente.',
      hasta: '2026-12-19T23:59:00-05:00' },
    { k: 'Promo navideña', h: 'Baby Botox', solo: ['cartagena'],
      p: 'Una alternativa de tratamiento con toxina botulínica. Incluye de regalo una limpieza facial estándar. No incluye retoque.',
      precio: '$900.000', imgs: ['baby-botox'],
      cond: 'Precio de diciembre para la jornada del 18 y 19 de diciembre en Cartagena. Requiere valoración médica previa.',
      hasta: '2026-12-19T23:59:00-05:00' },
    { k: 'Promo navideña', h: 'Toxina para hombres', solo: ['cartagena'],
      p: 'El cuidado de la piel no tiene género. Incluye retoque.',
      precio: '$1.150.000', antes: '$1.300.000', imgs: ['tox-hombres'],
      cond: 'Precio de diciembre para la jornada del 18 y 19 de diciembre en Cartagena. Requiere valoración médica previa. Los resultados varían en cada paciente.',
      hasta: '2026-12-19T23:59:00-05:00' },
    { k: 'Promo navideña', h: 'Otras aplicaciones de toxina botulínica', solo: ['cartagena'],
      p: 'Bruxismo $1.100.000, con retoque y limpieza facial estándar de regalo. Hiperhidrosis $1.600.000.',
      lista: [['Bruxismo · incluye retoque y limpieza facial estándar de regalo', '$1.100.000'], ['Hiperhidrosis', '$1.600.000']],
      imgs: ['bruxismo-hiperhidrosis'],
      cond: 'Precios de diciembre para la jornada del 18 y 19 de diciembre en Cartagena. Requiere valoración médica previa.',
      hasta: '2026-12-19T23:59:00-05:00' },
    { k: 'Promo de diciembre · 40% OFF', h: 'Despigmentación axilas y bikini', trat: 'desp', solo: ['cartagena'],
      p: 'Tratamientos despigmentantes con y sin sesión de láser, con 40% de descuento. Sesión individual desde $180.000 (antes $300.000), paquete de 3 desde $480.000 y paquete de 6 desde $840.000.',
      precio: 'Desde $180.000', antes: '$300.000',
      lista: [['Sesión individual con láser', '$270.000', '$450.000'], ['Sesión individual sin láser', '$180.000', '$300.000'],
        ['Paquete de 3 sesiones con láser', '$720.000', '$1.200.000'], ['Paquete de 3 sesiones sin láser', '$480.000', '$800.000'],
        ['Paquete de 6 sesiones con láser', '$1.368.000', '$2.280.000'], ['Paquete de 6 sesiones sin láser', '$840.000', '$1.400.000']],
      imgs: ['desp-40', 'desp-individual', 'desp-3', 'desp-6', 'desp-piel'],
      cond: 'Promoción especial de diciembre en la sede Cartagena. Requiere valoración previa.',
      hasta: '2026-12-31T23:59:00-05:00' }
  ],
  eventos: [
    { d: '18', m: 'dic', iso: '2026-12-19T23:59:00-05:00', h: 'Última visita del año: Dra. Mayra en Cartagena', solo: ['cartagena'], img: 'jornada-dic',
      p: 'La Dra. Mayra Carrillo atiende en Cartagena el 18 y 19 de diciembre, en Multicentro La Plazuela, Local 19. Aparta tu cita para las promos navideñas.' }
  ],
  glow: {
    nombre: 'GLOW POINTS', bienvenida: 100,
    niveles: [['G', 'GLOW', 'Al unirte', '#C9B48A'], ['R', 'RADIANCE', 'Desde 300 puntos', '#988264'], ['L', 'LUMINANCE', 'Desde 800 puntos', '#3B322B']],
    nota: 'Los beneficios de cada nivel te los cuenta el equipo en tu cita.'
  },
  faq: [
    ['¿Necesito valoración antes de un tratamiento?', 'Sí. Todo tratamiento empieza con una valoración de la Dra., para saber qué es lo más adecuado para tu piel.'],
    ['¿Cómo agendo?', 'Toca "Agendar", déjanos tu nombre y celular, y el equipo te escribe por WhatsApp para darte el día y la hora. También puedes hablar con Perla.'],
    ['¿Cuánto cuesta?', 'Depende del tratamiento y de tu valoración, porque cada piel es distinta. El equipo te da el valor exacto por WhatsApp.'],
    ['¿Tienen otra sede?', 'Sí: la Dra. Mayra atiende en Cartagena y en Sincelejo. Cada sede tiene su propia carta y su agenda.']
  ]
};
