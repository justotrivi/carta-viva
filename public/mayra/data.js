/* Carta Viva · Dra. Mayra Carrillo — datos editables (una carta por sede: /mayra-cartagena y /mayra-sincelejo).
   Fuentes: manual de marca (dic 2026), primera carta (nov 2026) e Instagram @mayracarrillo.cartagena.
   POR CONFIRMAR CON LA CLÍNICA: precios vigentes, promos y jornadas de diciembre, dirección exacta y datos de Sincelejo.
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
      direccion: 'Centro Comercial La Plazuela, Local 19', ciudad: 'Cartagena',
      mapa: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Centro Comercial La Plazuela Local 19 Cartagena'), horario: 'Atención con cita previa' },
    sincelejo: { nombre: 'Sincelejo', clientId: '6b84c375-412c-49af-ac1f-1b0793b75bb7', wa: '573105062066', waTxt: '310 506 2066',
      direccion: 'Sede Sincelejo', ciudad: 'Sincelejo', mapa: '', horario: 'Atención con cita previa' }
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
      d: 'Cómo cuidar tu piel todos los días: protección solar, rutina y hábitos para prevenir.' }
  ],
  /* Promos y jornadas: se ocultan solas cuando pasa la fecha "hasta"/"iso". Ejemplos:
     promos: { k: 'Promo de diciembre', h: 'Facial 3 en 1', p: 'Limpieza, hidratación y masaje facial.', precio: '$250.000', antes: '$350.000',
       cond: 'Promoción de diciembre.', hasta: '2026-12-31T23:59:00-05:00', trat: 'f3', solo: ['cartagena'] }
     eventos: { d: '12', m: 'dic', iso: '2026-12-12T20:00:00-05:00', h: 'Jornada de valoración', p: '...', solo: ['sincelejo'] } */
  promos: [],
  eventos: [],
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
