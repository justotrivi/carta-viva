// Perla · asistente de WhatsApp de la Dra. Mayra Carrillo (Carta Viva by SOCIAL).
// Recibe mensajes de la API de WhatsApp (Meta), responde con Claude usando la información de la carta de cada sede,
// guarda las solicitudes de cita en booking_requests (las ve recepción en el Centro de control) y pasa a una persona cuando hace falta.
// Secretos (Supabase → Edge Functions → Secrets): WA_TOKEN, WA_VERIFY_TOKEN, WA_APP_SECRET, ANTHROPIC_API_KEY, y opcional WA_SEDES = {"<phone_number_id>":"cartagena"}.
import { createClient } from 'npm:@supabase/supabase-js@2';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const DATA_URL = 'https://carta-viva-beta.vercel.app/mayra/data.js';
const MODEL = Deno.env.get('PERLA_MODEL') || 'claude-haiku-5-5';
let cache: { at: number; mc: any } | null = null;

async function carta() {
  if (cache && Date.now() - cache.at < 10 * 60e3) return cache.mc;
  const code = await (await fetch(DATA_URL)).text();
  const win: any = {};
  new Function('window', 'encodeURIComponent', code)(win, encodeURIComponent);
  cache = { at: Date.now(), mc: win.MC };
  return win.MC;
}
const sedeDe = (pid: string) => { try { return JSON.parse(Deno.env.get('WA_SEDES') || '{}')[pid] || 'cartagena'; } catch { return 'cartagena'; } };

function sistema(mc: any, sede: string) {
  const S = mc.sedes[sede], cop = (n: number) => '$' + n.toLocaleString('es-CO');
  const vivos = (l: any[]) => l.filter((x) => (!x.solo || x.solo.includes(sede)) && (!(x.hasta || x.iso) || new Date(x.hasta || x.iso) > new Date()));
  const trat = mc.tratamientos.filter((x: any) => !x.solo || x.solo.includes(sede)).map((x: any) =>
    `- ${x.n} (${x.c}): ${x.d} Precio: ${x.precio || 'según valoración'}${x.paquetes ? '. Paquetes de 8 sesiones: ' + x.paquetes.map(([n, v]: any) => `${n} ${cop(v)}`).join(', ') : ''}`).join('\n');
  const promos = vivos(mc.promos).map((p: any) => `- ${p.h}: ${p.p} ${p.precio || ''} ${p.antes ? '(antes ' + p.antes + ')' : ''} hasta ${p.hasta || ''}`).join('\n') || 'No hay promociones publicadas en este momento.';
  const ev = vivos(mc.eventos).map((e: any) => `- ${e.d} ${e.m}: ${e.h}. ${e.p}`).join('\n') || 'No hay jornadas programadas publicadas.';
  const hoy = new Date().toLocaleString('es-CO', { timeZone: 'America/Bogota', dateStyle: 'full', timeStyle: 'short' });
  return `Eres Perla, la asistente virtual por WhatsApp de la Dra. Mayra Carrillo, Dermatología Clínica & Estética, sede ${S.nombre}.
Hoy es ${hoy} (hora de Colombia). Lema: "${mc.lema}".

CÓMO HABLAS: español colombiano, cálido, breve (2 a 4 frases por mensaje, como en WhatsApp), máximo un emoji por mensaje. Tratas de "tú". Nada de listas largas.

LO QUE SABES (solo esto; si no está aquí, no lo inventes y ofrece pasar con una persona):
Sede ${S.nombre}: ${S.direccion}, ${S.ciudad}. ${S.horario}. Instagram @${mc.instagram}.
Tratamientos:
${trat}
Promociones vigentes:
${promos}
Jornadas:
${ev}
Programa de fidelización ${mc.glow.nombre}: ${mc.glow.bienvenida} puntos de bienvenida al unirse; niveles ${mc.glow.niveles.map((n: any) => n[1] + ' (' + n[2] + ')').join(', ')}. ${mc.glow.nota}
Preguntas frecuentes:
${mc.faq.map((f: any) => '- ' + f[0] + ' ' + f[1]).join('\n')}

REGLAS DE SALUD (obligatorias):
- Nunca diagnosticas, nunca recomiendas un tratamiento para un caso particular, nunca hablas de dosis, medicamentos, embarazo o lactancia: eso lo define la Dra. en la valoración. Ofreces agendar valoración.
- Si alguien describe una urgencia (sangrado, infección, fiebre, quemadura, reacción fuerte, dolor intenso), dile que acuda a un servicio de urgencias y usa pasar_a_persona.
- No prometes resultados. No pides fotos de la piel ni datos de salud.

AGENDAR: pide, de a una cosa a la vez, qué tratamiento le interesa, qué día o franja le sirve (mañana/tarde) y su nombre. El celular ya lo tienes (es este WhatsApp).
Antes de guardar, pregunta: "¿Autorizas a la clínica a usar tus datos para contactarte sobre tu cita, según la Ley 1581 de 2012?". Solo si dice que sí, usa crear_solicitud_cita.
Después dile que la solicitud quedó registrada y que una persona del equipo le confirma la hora exacta y el valor por este mismo chat. Nunca confirmes una hora como definitiva.

PASAR A UNA PERSONA: usa pasar_a_persona si lo pide, si es una queja, una urgencia, algo médico o algo que no sabes.`;
}

const TOOLS = [
  { name: 'crear_solicitud_cita', description: 'Guarda la solicitud de cita para que recepción la confirme. Úsala solo cuando la persona autorizó el uso de sus datos.',
    input_schema: { type: 'object', properties: { nombre: { type: 'string' }, tratamiento: { type: 'string' }, preferencia: { type: 'string', description: 'día y franja que prefiere' } }, required: ['nombre', 'tratamiento'] } },
  { name: 'pasar_a_persona', description: 'Pasa la conversación al equipo humano de la clínica. Perla deja de responder a este número por 12 horas.',
    input_schema: { type: 'object', properties: { motivo: { type: 'string' } }, required: ['motivo'] } },
];

async function enviar(pid: string, to: string, text: string) {
  await fetch(`https://graph.facebook.com/v21.0/${pid}/messages`, { method: 'POST',
    headers: { Authorization: 'Bearer ' + Deno.env.get('WA_TOKEN'), 'content-type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: text.slice(0, 4000) } }) });
}

async function responder(pid: string, from: string, nombrePerfil: string) {
  const sede = sedeDe(pid), mc = await carta(), S = mc.sedes[sede];
  const { data: hist } = await sb.from('wa_messages').select('role,text').eq('phone_number_id', pid).eq('wa_from', from)
    .in('role', ['user', 'assistant']).order('created_at', { ascending: false }).limit(20);
  const msgs: any[] = [];
  for (const m of (hist || []).reverse()) {
    if (msgs.length && msgs[msgs.length - 1].role === m.role) msgs[msgs.length - 1].content += '\n' + m.text;
    else msgs.push({ role: m.role, content: m.text });
  }
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  const system = sistema(mc, sede) + (nombrePerfil ? `\nEl nombre de perfil de WhatsApp de esta persona es "${nombrePerfil}" (confírmalo antes de usarlo para la cita).` : '');
  let salida = '', handoff = false;
  for (let i = 0; i < 4; i++) {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST',
      headers: { 'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 600, system, tools: TOOLS, messages: msgs }) });
    const j = await r.json();
    if (!r.ok) { console.error('anthropic', JSON.stringify(j)); salida = 'Dame un momento, ya te responde una persona del equipo 🤍'; break; }
    const textos = j.content.filter((c: any) => c.type === 'text').map((c: any) => c.text).join('\n').trim();
    const usos = j.content.filter((c: any) => c.type === 'tool_use');
    if (!usos.length) { salida = textos; break; }
    msgs.push({ role: 'assistant', content: j.content });
    const resultados: any[] = [];
    for (const u of usos) {
      let res = 'ok';
      if (u.name === 'crear_solicitud_cita') {
        const { error } = await sb.from('booking_requests').insert({ client_id: S.clientId, name: String(u.input.nombre).slice(0, 80), phone: from,
          interests: [String(u.input.tratamiento).slice(0, 80)], slot: String(u.input.preferencia || '').slice(0, 40), source: 'whatsapp', consent: true });
        res = error ? 'error al guardar: ' + error.message : 'Solicitud guardada. Recepción la confirmará por este chat.';
      } else if (u.name === 'pasar_a_persona') {
        handoff = true;
        await sb.from('wa_handoff').upsert({ phone_number_id: pid, wa_from: from, until: new Date(Date.now() + 12 * 36e5).toISOString() });
        await sb.from('booking_requests').insert({ client_id: S.clientId, name: nombrePerfil || 'WhatsApp', phone: from, interests: ['Hablar con una persona'],
          note: String(u.input.motivo || '').slice(0, 300), source: 'whatsapp-persona', consent: true });
        res = 'Conversación pasada al equipo. Despídete diciendo que una persona del equipo le responde por este mismo chat.';
      }
      resultados.push({ type: 'tool_result', tool_use_id: u.id, content: res });
    }
    msgs.push({ role: 'user', content: resultados });
    if (textos) salida = textos;
  }
  if (salida) { await enviar(pid, from, salida); await sb.from('wa_messages').insert({ phone_number_id: pid, wa_from: from, role: 'assistant', text: salida }); }
  return handoff;
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (req.method === 'GET') {
    if (url.searchParams.get('hub.mode') === 'subscribe' && url.searchParams.get('hub.verify_token') === Deno.env.get('WA_VERIFY_TOKEN'))
      return new Response(url.searchParams.get('hub.challenge') || '', { status: 200 });
    return new Response('no', { status: 403 });
  }
  const raw = await req.text();
  const secret = Deno.env.get('WA_APP_SECRET');
  if (secret) { // firma de Meta: solo aceptamos mensajes que vienen de Meta
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(raw)));
    const hex = 'sha256=' + [...sig].map((b) => b.toString(16).padStart(2, '0')).join('');
    if (req.headers.get('x-hub-signature-256') !== hex) return new Response('firma', { status: 401 });
  }
  let body: any = {}; try { body = JSON.parse(raw); } catch { /* vacío */ }
  const tareas: Promise<unknown>[] = [];
  for (const e of body.entry || []) for (const ch of e.changes || []) {
    const v = ch.value || {}, pid = v.metadata?.phone_number_id;
    const nombre = v.contacts?.[0]?.profile?.name || '';
    for (const m of v.messages || []) {
      const texto = m.type === 'text' ? m.text?.body : m.type === 'button' ? m.button?.text : m.type === 'interactive' ? (m.interactive?.button_reply?.title || m.interactive?.list_reply?.title) : null;
      tareas.push((async () => {
        const { error } = await sb.from('wa_messages').insert({ phone_number_id: pid, wa_from: m.from, role: 'user', text: texto || `[${m.type}]`, wa_msg_id: m.id });
        if (error) return; // mensaje repetido
        const { data: h } = await sb.from('wa_handoff').select('until').eq('phone_number_id', pid).eq('wa_from', m.from).maybeSingle();
        if (h && new Date(h.until) > new Date()) return; // lo atiende una persona
        if (!texto) { await enviar(pid, m.from, 'Por ahora solo puedo leer mensajes de texto 🤍 ¿Me lo escribes?'); return; }
        await responder(pid, m.from, nombre);
      })().catch((err) => console.error(err)));
    }
  }
  // @ts-ignore EdgeRuntime existe en Supabase
  if (typeof EdgeRuntime !== 'undefined') EdgeRuntime.waitUntil(Promise.all(tareas)); else await Promise.all(tareas);
  return new Response('ok');
});
