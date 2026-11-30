// Formulario de alta de Carta Viva: todo lo que el cliente envía para montar su app definitiva.
// Un solo esquema para el formulario del cliente (/alta/:token) y para ver las respuestas en el Centro de control.

export type Sector = "restaurante" | "bar" | "club de playa" | "hotel" | "salud" | "otro";
export type Field = {
  id: string; label: string; help?: string; req?: boolean; ph?: string;
  type?: "text" | "textarea" | "select" | "multi" | "file" | "check" | "email" | "tel" | "number";
  opts?: string[]; multiple?: boolean; accept?: string; only?: Sector[]; not?: Sector[];
};
export type Section = { id: string; title: string; intro: string; fields: Field[]; only?: Sector[] };

const HOSP: Sector[] = ["restaurante", "bar", "club de playa", "hotel", "otro"];
const COMIDA: Sector[] = ["restaurante", "bar", "club de playa", "otro"];
const IMG = "image/*,.pdf,.ai,.eps,.svg";

export const SECTORES: Sector[] = ["restaurante", "bar", "club de playa", "hotel", "salud", "otro"];

export const ALTA: Section[] = [
  { id: "negocio", title: "Tu negocio", intro: "Lo básico para que tu link y tu asistente digan lo correcto.", fields: [
    { id: "nombre_comercial", label: "Nombre comercial", req: true },
    { id: "sector", label: "Tipo de negocio", type: "select", opts: SECTORES, req: true },
    { id: "direccion", label: "Dirección", req: true, ph: "Calle, número, barrio" },
    { id: "ciudad", label: "Ciudad", req: true },
    { id: "como_llegar", label: "Indicaciones para llegar", type: "textarea", ph: "Ej.: frente al parque, segundo piso, parqueadero…" },
    { id: "google_maps", label: "Link de Google Maps", ph: "https://maps.app.goo.gl/…" },
    { id: "horario", label: "Horario de atención", type: "textarea", req: true, ph: "Lunes a jueves 12 m – 10 p. m.; viernes y sábado…" },
    { id: "whatsapp_negocio", label: "WhatsApp del negocio", type: "tel", req: true },
    { id: "instagram", label: "Instagram", ph: "@tunegocio" },
    { id: "web", label: "Página web" },
    { id: "contacto_nombre", label: "Persona de contacto con SOCIAL", req: true },
    { id: "contacto_cargo", label: "Cargo" },
    { id: "contacto_whatsapp", label: "WhatsApp de esa persona", type: "tel", req: true },
    { id: "contacto_correo", label: "Correo de esa persona", type: "email", req: true },
    { id: "aprueba", label: "¿Quién aprueba los textos, precios y promos?", help: "Nombre y WhatsApp, si es otra persona." },
  ] },
  { id: "marca", title: "Tu marca", intro: "Para que la app se vea 100% tuya.", fields: [
    { id: "logo", label: "Logo", type: "file", multiple: true, accept: IMG, req: true, help: "Ideal en PNG sin fondo, SVG o PDF. Si tienes versión clara y oscura, súbelas las dos." },
    { id: "manual_marca", label: "Manual de marca (si tienes)", type: "file", multiple: true, accept: IMG },
    { id: "colores", label: "Colores de marca", ph: "Códigos (#000000) o descripción" },
    { id: "tipografia", label: "Tipografías (si las conoces)" },
    { id: "descripcion", label: "¿Quiénes son? En 2 o 3 líneas", type: "textarea", req: true },
    { id: "diferencial", label: "¿Qué los hace únicos?", type: "textarea", ph: "Lo que siempre te dicen tus clientes" },
    { id: "tono", label: "¿Cómo le hablan a sus clientes?", type: "select", opts: ["Cercano y cálido", "Elegante", "Divertido", "Profesional"] },
    { id: "idiomas", label: "Idiomas de la app", type: "multi", opts: ["Español", "Inglés"], req: true },
  ] },
  { id: "carta", title: "Tu carta", intro: "Con precios actualizados. Lo que no esté aquí no sale en la app.", only: COMIDA, fields: [
    { id: "carta_archivo", label: "Carta completa con precios", type: "file", multiple: true, accept: "image/*,.pdf,.xlsx,.xls,.csv,.doc,.docx", req: true, help: "PDF, Excel o fotos claras. Si hay menú del día o corporativo, súbelo también." },
    { id: "impoconsumo", label: "¿Los precios de la carta incluyen el impuesto al consumo?", type: "select", opts: ["Sí, ya lo incluyen", "No, se suma aparte", "No aplica"], req: true },
    { id: "servicio", label: "¿Cobran servicio voluntario (propina)?", type: "select", opts: ["Sí, 10%", "Sí, otro porcentaje", "No"] },
    { id: "estrellas", label: "Platos o bebidas estrella", type: "textarea", req: true, help: "Los 5 a 10 que más venden o más quieres vender." },
    { id: "maridajes", label: "Recomendaciones para acompañar", type: "textarea", ph: "Ej.: con la picada, la limonada de coco" },
    { id: "patrocinios", label: "Marcas patrocinadoras que deben aparecer", ph: "Ej.: cerveza, licor, carne certificada" },
  ] },
  { id: "hotel", title: "Tu hotel", intro: "Habitaciones, experiencias y reglas de la casa.", only: ["hotel"], fields: [
    { id: "habitaciones", label: "Tipos de habitación", type: "textarea", req: true, ph: "Nombre, capacidad, cama, vista, amenidades" },
    { id: "tarifas", label: "Tarifas que se pueden publicar", type: "textarea", help: "Si no se publican, escribe “consultar”." },
    { id: "experiencias", label: "Experiencias y servicios", type: "textarea", ph: "Spa, tours, traslados, piscina, rooftop…" },
    { id: "politicas", label: "Políticas", type: "textarea", ph: "Check-in, check-out, mascotas, niños, cancelación" },
    { id: "carta_restaurante", label: "Carta del restaurante o bar del hotel", type: "file", multiple: true, accept: "image/*,.pdf,.xlsx,.doc,.docx" },
    { id: "motor_reservas", label: "Link de tu motor de reservas o Booking" },
  ] },
  { id: "servicios", title: "Tus tratamientos", intro: "Solo lo que se puede publicar. Nada de datos de pacientes.", only: ["salud"], fields: [
    { id: "tratamientos", label: "Lista de tratamientos o servicios", type: "textarea", req: true, help: "Nombre, para qué sirve en lenguaje sencillo y precio si se publica (si no, “requiere valoración”)." },
    { id: "tratamientos_archivo", label: "O súbela como archivo", type: "file", multiple: true, accept: "image/*,.pdf,.xlsx,.doc,.docx" },
    { id: "valoracion", label: "Valoración o consulta", type: "textarea", ph: "Duración, valor, qué incluye" },
    { id: "jornadas", label: "Jornadas o fechas especiales", type: "textarea" },
    { id: "no_publicar", label: "¿Qué NO se debe publicar ni prometer?", type: "textarea", help: "Ej.: resultados garantizados, antes y después sin autorización." },
  ] },
  { id: "media", title: "Fotos y videos", intro: "Es lo que más vende: el antojo entra por los ojos.", fields: [
    { id: "fotos", label: "Fotos", type: "file", multiple: true, accept: "image/*", req: true, help: "De los platos, habitaciones o tratamientos, del lugar y del equipo. Mínimo 10, en buena luz." },
    { id: "videos", label: "Videos verticales", type: "file", multiple: true, accept: "video/*", help: "Hasta 50 MB cada uno. Si pesan más, pon el link abajo." },
    { id: "link_drive", label: "Link de Drive o WeTransfer (para archivos pesados)" },
    { id: "produccion", label: "¿Quieres que SOCIAL produzca fotos y videos?", type: "select", opts: ["No, yo los entrego", "Sí, envíenme cotización"] },
  ] },
  { id: "promos", title: "Promos y eventos", intro: "Lo que sale en la sección Hoy y en el mensaje del mes.", fields: [
    { id: "promos", label: "Promociones vigentes o del próximo mes", type: "textarea", ph: "Qué es, días, horario y condiciones" },
    { id: "eventos", label: "Eventos del próximo mes", type: "textarea", ph: "Música en vivo, jornadas, fechas especiales…" },
    { id: "fechas_clave", label: "Fechas importantes del año para ustedes", type: "textarea", ph: "Aniversario, temporada alta, festivos" },
  ] },
  { id: "fidelizacion", title: "Tu programa de fidelización", intro: "Cómo premias a quien vuelve.", fields: [
    { id: "programa_nombre", label: "Nombre del programa", ph: "Ej.: Tarjeta de la casa, GLOW POINTS" },
    { id: "programa_tipo", label: "¿Sellos o puntos?", type: "select", opts: ["Sellos por visita", "Puntos por consumo o cita", "Recomiéndenme ustedes"] },
    { id: "visitas", label: "¿Cada cuántas visitas hay regalo?", type: "number", ph: "Ej.: 10", only: HOSP },
    { id: "regalos", label: "Regalos y en qué visita", type: "textarea", req: true, ph: "Visita 5: postre. Visita 10: plato fuerte" },
    { id: "consumo_minimo", label: "Consumo mínimo para que cuente (COP)", type: "number", only: COMIDA },
    { id: "dias_dobles", label: "Días en que la visita vale doble", type: "multi", opts: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], only: HOSP },
    { id: "cumple", label: "Beneficio de cumpleaños", req: true, ph: "Ej.: postre de la casa, 15% en tu tratamiento" },
    { id: "vencen", label: "¿En cuánto tiempo vencen los regalos?", type: "select", opts: ["30 días", "60 días", "90 días", "No vencen"] },
    { id: "personal", label: "Personas de tu equipo que sellarán o validarán", type: "textarea", help: "Solo nombres. Las claves se crean después, en persona." },
  ] },
  { id: "asistente", title: "WhatsApp y asistente", intro: "Para que el asistente responda como tu mejor recepcionista.", fields: [
    { id: "wa_asistente", label: "Número de WhatsApp que usará el asistente", type: "tel", req: true, help: "Debe estar a nombre del negocio." },
    { id: "wa_tipo", label: "Ese número hoy es…", type: "select", opts: ["WhatsApp normal", "WhatsApp Business (app)", "WhatsApp Business API", "No sé"], req: true },
    { id: "meta_business", label: "¿Tienes cuenta de Meta Business (Facebook) del negocio?", type: "select", opts: ["Sí, verificada", "Sí, sin verificar", "No", "No sé"], req: true },
    { id: "faq", label: "Las 10 preguntas que más les hacen, con su respuesta", type: "textarea", req: true, help: "Escríbelas como las responderías tú." },
    { id: "reservas", label: "¿Cómo funcionan las reservas?", type: "textarea", only: HOSP, req: true, ph: "Capacidad, anticipo, tiempo de espera, cancelación, grupos" },
    { id: "eventos_corp", label: "Eventos privados y corporativos", type: "textarea", only: HOSP, ph: "Capacidad, menús, valores, a quién se pasa" },
    { id: "citas", label: "¿Cómo se agenda una cita?", type: "textarea", only: ["salud"], req: true, ph: "Duración, valor de la valoración, anticipo, cancelación" },
    { id: "humano", label: "¿A quién le pasa el asistente las conversaciones?", req: true, ph: "Nombre, WhatsApp y horario" },
    { id: "no_responder", label: "¿Qué NUNCA debe responder o prometer?", type: "textarea", req: true },
  ] },
  { id: "google", title: "Google", intro: "Las reseñas y el mapa venden: los conectamos a tu link.", fields: [
    { id: "google_perfil", label: "Perfil de Google de tu negocio", type: "select", opts: ["Lo tengo y soy administrador", "Existe pero no tengo acceso", "No tengo", "No sé"], req: true },
    { id: "google_resenas", label: "Link para dejar reseña (si lo tienes)" },
    { id: "invitar", label: "Invitaré a SOCIAL como administrador de mi perfil de Google y de Meta Business, sin compartir contraseñas", type: "check" },
  ] },
  { id: "datos", title: "Datos y accesos", intro: "Tu base de clientes es tuya. La cuidamos con la Ley 1581 de 2012.", fields: [
    { id: "politica", label: "¿Tienen política de tratamiento de datos?", type: "select", opts: ["Sí (la adjunto)", "No, usen la plantilla de SOCIAL"], req: true },
    { id: "politica_archivo", label: "Política de datos", type: "file", accept: ".pdf,.doc,.docx" },
    { id: "responsable_datos", label: "Responsable de los datos en tu negocio", req: true, ph: "Nombre y correo" },
    { id: "correos_panel", label: "Correos de quienes entrarán al panel", type: "textarea", req: true, help: "Cada persona crea su propia contraseña. Nunca nos envíes contraseñas." },
  ] },
  { id: "factura", title: "Facturación", intro: "Para emitir tus facturas sin errores.", fields: [
    { id: "razon_social", label: "Razón social o nombre de quien factura", req: true },
    { id: "nit", label: "NIT o cédula", req: true },
    { id: "correo_factura", label: "Correo para la factura electrónica", type: "email", req: true },
    { id: "rut", label: "RUT", type: "file", accept: ".pdf,image/*" },
    { id: "confirmo", label: "Confirmo que la información es correcta y que tengo derechos sobre las fotos, videos y logos que envío", type: "check", req: true },
  ] },
];

export const visible = (f: { only?: Sector[]; not?: Sector[] }, s?: string) =>
  (!f.only || (s ? f.only.includes(s as Sector) : true)) && (!f.not || !s || !f.not.includes(s as Sector));

export function faltantes(data: Record<string, any>, files: { field: string }[], s?: string) {
  const out: { sec: string; label: string }[] = [];
  for (const sec of ALTA) {
    if (!visible(sec, s)) continue;
    for (const f of sec.fields) {
      if (!f.req || !visible(f, s)) continue;
      const v = data[f.id];
      const ok = f.type === "file" ? files.some((x) => x.field === f.id) || (f.id === "fotos" && !!data.link_drive)
        : f.type === "check" ? v === true : Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== "";
      if (!ok) out.push({ sec: sec.title, label: f.label });
    }
  }
  return out;
}
