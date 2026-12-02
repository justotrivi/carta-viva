/* Carta Viva · Dra. Mayra Carrillo — datos editables.
   Fuentes: manual de marca (dic 2026) e Instagram @mayracarrillo.cartagena.
   POR CONFIRMAR CON LA CLÍNICA: precios, promos de diciembre, dirección exacta, horario y datos de Sincelejo. */
window.MC = {
  supabase: { url: 'https://onhjkqcioduagxrawael.supabase.co', key: 'sb_publishable_8WnFO_pDY-9HDHrtfsBIxQ_eMrxoHzv' },
  lema: 'Lo hacemos por tu piel',
  mision: 'Atención dermatológica y estética de excelencia, respaldada por tecnología de última generación y un enfoque humano.',
  instagram: 'mayracarrillo.cartagena',
  sedes: {
    cartagena: { nombre: 'Cartagena', clientId: '348fa600-02eb-497b-90f8-4845ba1c74ae', wa: '573105062066',
      direccion: 'La Plazuela, Cartagena', mapa: 'https://maps.google.com/?q=Centro+Comercial+La+Plazuela+Cartagena', horario: '' },
    sincelejo: { nombre: 'Sincelejo', clientId: '6b84c375-412c-49af-ac1f-1b0793b75bb7', wa: '573105062066',
      direccion: 'Sincelejo', mapa: '', horario: '' }
  },
  categorias: ['Consulta', 'Facial', 'Láser', 'Piel', 'Corporal', 'Bienestar'],
  /* img: foto en /mayra/f/ (por ahora, fotos del manual de marca; cambiar por fotos reales del consultorio).
     precio: '' = "Te lo confirma el equipo". solo: ['cartagena'] si un tratamiento no está en todas las sedes. */
  tratamientos: [
    { id: 'val', img: 'sol', c: 'Consulta', n: 'Valoración dermatológica', s: 'El primer paso', top: true,
      d: 'La Dra. conoce tu piel, escucha tus objetivos y te orienta sobre los tratamientos más adecuados para ti. Sales con una rutina personalizada.' },
    { id: 'clin', c: 'Consulta', n: 'Dermatología clínica', s: 'Tu piel, sana',
      d: 'Consulta para el cuidado y las condiciones de tu piel, con un plan según tu caso.' },
    { id: 'tox', img: 'labios', c: 'Facial', n: 'Toxina botulínica', s: 'Líneas de expresión', top: true,
      d: 'Para suavizar las líneas de expresión sin perder tu gesto. La aplica la Dra. después de una valoración médica.' },
    { id: 'fill', img: 'cuello', c: 'Facial', n: 'Rellenos faciales', s: 'Fillers',
      d: 'Devuelven volumen y armonía al rostro de forma natural, en las zonas que se definan en tu valoración.' },
    { id: 'rejuv', img: 'labios', c: 'Facial', n: 'Rejuvenecimiento facial', s: 'Protocolo',
      d: 'Un protocolo que combina tecnología y tratamientos para la firmeza, la luminosidad y la textura de tu piel.' },
    { id: 'prp', img: 'serum', c: 'Facial', n: 'Plasma rico en plaquetas', s: 'PRP',
      d: 'Aprovecha componentes de tu propia sangre, las plaquetas y sus factores de crecimiento, dentro de protocolos de medicina estética.' },
    { id: 'nano', c: 'Facial', n: 'Nanopore', s: 'Textura y poros',
      d: 'Tratamiento facial para trabajar la textura de la piel y el aspecto de los poros, dentro de un protocolo personalizado.' },
    { id: 'f3', img: 'sol', c: 'Facial', n: 'Facial 3 en 1', s: 'Glow',
      d: 'Limpieza facial, hidratación y masaje facial: una experiencia para consentir tu piel y devolverle frescura.' },
    { id: 'limp', img: 'piel', c: 'Facial', n: 'Limpieza facial', s: 'Según tu tipo de piel',
      d: 'Cuida la barrera de tu piel y evita la acumulación de grasa e impurezas.' },
    { id: 'depil', c: 'Láser', n: 'Depilación láser', s: 'Por zonas', top: true,
      d: 'Con un plan de sesiones según tu piel y tu vello.' },
    { id: 'lman', img: 'piel', c: 'Láser', n: 'Láser para manchas', s: 'Tono parejo',
      d: 'Tecnología láser para manchas y tono desigual, dentro de un plan que cuida tu piel bajo el sol de la costa.' },
    { id: 'lcic', c: 'Láser', n: 'Láser para cicatrices', s: 'Textura',
      d: 'Para mejorar el aspecto de las cicatrices, según tu valoración.' },
    { id: 'desp', img: 'piel', c: 'Piel', n: 'Despigmentación', s: 'Manchas y melasma',
      d: 'Un plan para manchas y tono desigual, pensado para la piel que vive bajo el sol.' },
    { id: 'prot', img: 'serum', c: 'Piel', n: 'Protocolos según tu tipo de piel', s: 'Personalizado',
      d: 'Tu rutina y tus tratamientos armados para tu piel, no para la de nadie más.' },
    { id: 'tensa', c: 'Corporal', n: 'Tensamax corporal', s: 'Paquetes de 8 sesiones', top: true,
      d: 'Tecnología que se integra a protocolos estéticos personalizados para trabajar tus objetivos corporales: brazos, espalda, papada y cuello o piernas.' },
    { id: 'corp', c: 'Corporal', n: 'Procedimientos corporales estéticos', s: 'Corporal',
      d: 'Tratamientos corporales con tecnología de última generación, según tus objetivos.' },
    { id: 'ases', c: 'Bienestar', n: 'Asesoría en bienestar y prevención', s: 'Prevención',
      d: 'Cómo cuidar tu piel todos los días: protección solar, rutina y hábitos para prevenir.' }
  ],
  /* Promos: se ocultan solas cuando pasa la fecha "hasta". */
  promos: [],
  /* Jornadas y eventos: igual, se ocultan solos. */
  eventos: [],
  glow: {
    nombre: 'GLOW POINTS',
    pasos: [['Únete', 'Déjanos tus datos y te inscribimos en tu próxima cita.'],
            ['Suma', 'Cada cita y cada tratamiento suma puntos.'],
            ['Disfruta', 'Cambia tus puntos por beneficios para tu piel.']],
    nota: 'Los beneficios y el valor de los puntos te los cuenta el equipo en tu cita.'
  },
  faq: [
    ['¿Necesito valoración antes de un tratamiento?', 'Sí. Todo tratamiento empieza con una valoración de la Dra., para saber qué es lo más adecuado para tu piel.'],
    ['¿Cómo agendo?', 'Toca "Agendar", déjanos tu nombre y celular, y el equipo te escribe por WhatsApp para darte el día y la hora.'],
    ['¿Cuánto cuesta?', 'Depende del tratamiento y de tu valoración. El equipo te da el valor exacto por WhatsApp.'],
    ['¿Tienen otra sede?', 'Sí: la Dra. Mayra atiende en Cartagena y en Sincelejo. Cada sede tiene su propia carta y su WhatsApp.']
  ]
};
