// Centro de control SOCIAL: todos los clientes de Carta Viva en una pantalla.
// Dueño ve todo (incluida la plata y el equipo). Equipo ve clientes y pendientes, sin plata.
import { useCallback, useEffect, useState } from "react";
import { rpc, supabase } from "../lib/api";
import { ALTA, faltantes, visible } from "../lib/alta";
import { cop, fechaCorta, waLink } from "../lib/format";
const fd = (d?: string | null) => (d ? fechaCorta(d.length === 10 ? d + "T12:00:00Z" : d) : "");
import { Loading, Modal } from "../components/ui";

type Task = { id: string; title: string; assignee: string; due_on: string | null; done: boolean };
type Pay = { id: string; paid_on: string; amount: number; concept: string; note: string };
type Billing = { setup_list: number | null; setup_pct: number | null; setup_total: number | null; monthly_fee: number | null;
  price_frozen_until: string | null; paid_until: string | null; notes: string; setup_paid: number; payments: Pay[] } | null;
type Client = { id: string; name: string; city: string; sector: string; plan: string; status: string; contact_name: string;
  contact_whatsapp: string; contact_email: string; responsable: string; link_url: string; tenant_id: string | null; tenant_slug: string | null;
  start_date: string | null; launch_date: string | null; content_updated_at: string | null; notes: string; tasks: Task[];
  week: { members_new: number; members_total: number; visits: number; ratings: number; avg: number | null } | null; billing: Billing };
type Onb = { client_id: string; token: string; status: string; updated_at: string; submitted_at: string | null; files: number };
type Overview = { role: "dueno" | "equipo"; today: string; clients: Client[]; team: { user_id: string; name: string; email: string }[] | null };

const ESTADOS: Record<string, string> = { prospecto: "Prospecto", montaje: "En montaje", al_aire: "Al aire", pausado: "Pausado", retirado: "Retirado" };
const SECTORES = ["restaurante", "hotel", "bar", "club de playa", "salud", "otro"];
const PLANES = ["Carta Viva", "Fidelización", "Pro", "Hotel"];
const dias = (a: string, b: string) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 864e5);

function alertas(c: Client, hoy: string, dueno: boolean): string[] {
  const out: string[] = [];
  if (dueno && c.billing) {
    const b = c.billing;
    if (b.setup_total && b.setup_paid < b.setup_total) out.push(`Implementación: faltan ${cop(b.setup_total - b.setup_paid)}`);
    if (c.status === "al_aire" && b.monthly_fee && (!b.paid_until || b.paid_until < hoy)) out.push(b.paid_until ? `Mensualidad vencida desde ${fd(b.paid_until)}` : "Mensualidad sin registrar");
    else if (b.paid_until && dias(hoy, b.paid_until) <= 5 && b.paid_until >= hoy) out.push(`Mensualidad vence el ${fd(b.paid_until)}`);
  }
  if (c.status === "al_aire" && (!c.content_updated_at || dias(c.content_updated_at, hoy) > 30)) out.push("Promos y eventos sin actualizar hace más de 30 días");
  const vencidas = c.tasks.filter((k) => !k.done && k.due_on && k.due_on < hoy).length;
  if (vencidas) out.push(`${vencidas} pendiente${vencidas > 1 ? "s" : ""} vencido${vencidas > 1 ? "s" : ""}`);
  if (!c.responsable) out.push("Sin responsable del equipo");
  return out;
}

export default function Centro({ onOpenTenant, tenants }: { onOpenTenant: (id: string) => void; tenants: { id: string; name: string }[] }) {
  const [o, setO] = useState<Overview | null>(null);
  const [err, setErr] = useState("");
  const [edit, setEdit] = useState<Client | "nuevo" | null>(null);
  const [pay, setPay] = useState<Client | null>(null);
  const [filtro, setFiltro] = useState("");
  const [onb, setOnb] = useState<Record<string, Onb>>({});
  const [ver, setVer] = useState<Client | null>(null);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [verCitas, setVerCitas] = useState<Client | null>(null);
  const load = useCallback(() => {
    rpc<Cita[]>("center_bookings").then((r) => setCitas(r || [])).catch(() => {});
    rpc<Onb[] | null>("center_onboarding_all").then((r) => setOnb(Object.fromEntries((r || []).map((x) => [x.client_id, x])))).catch(() => {});
    return rpc<Overview>("center_overview").then(setO).catch((e) => setErr(String(e.message || e)));
  }, []);
  useEffect(() => { load(); }, [load]);
  if (err) return <div className="empty"><div className="title-lg">El Centro de control aún no está activo</div><p className="muted small">Falta aplicar la actualización de la base de datos (migración 007). {err}</p></div>;
  if (!o) return <Loading />;
  const dueno = o.role === "dueno", hoy = o.today;
  const list = o.clients.filter((c) => !filtro || c.status === filtro);
  const activos = o.clients.filter((c) => c.status !== "prospecto");
  const mrr = dueno ? o.clients.filter((c) => c.status === "al_aire").reduce((s, c) => s + (c.billing?.monthly_fee || 0), 0) : 0;
  const porCobrar = dueno ? o.clients.reduce((s, c) => s + Math.max(0, (c.billing?.setup_total || 0) - (c.billing?.setup_paid || 0)), 0) : 0;
  const abiertas = o.clients.reduce((s, c) => s + c.tasks.filter((k) => !k.done).length, 0);
  const conAlerta = o.clients.map((c) => ({ c, a: alertas(c, hoy, dueno) })).filter((x) => x.a.length);

  return (
    <div className="centro">
      <div className="centro-top">
        <div><h2 className="title-xl">Centro de control</h2><p className="muted">Todos los clientes de Carta Viva en una pantalla. {dueno ? "Ves todo, incluida la plata." : "Ves clientes y pendientes."}</p></div>
        <button className="btn slim" onClick={() => setEdit("nuevo")}>+ Cliente</button>
      </div>
      <div className="kpis">
        <div className="kpi"><div className="lbl">Clientes</div><div className="kpi-v">{activos.length}</div><div className="muted small">{o.clients.filter((c) => c.status === "al_aire").length} al aire · {o.clients.filter((c) => c.status === "montaje").length} en montaje</div></div>
        <div className="kpi"><div className="lbl">Pendientes</div><div className="kpi-v">{abiertas}</div><div className="muted small">abiertos del equipo</div></div>
        {dueno && <div className="kpi"><div className="lbl">Mensualidades</div><div className="kpi-v">{cop(mrr)}</div><div className="muted small">al mes, clientes al aire (+ IVA)</div></div>}
        {dueno && <div className="kpi"><div className="lbl">Por cobrar</div><div className="kpi-v">{cop(porCobrar)}</div><div className="muted small">implementaciones pendientes</div></div>}
      </div>

      {conAlerta.length > 0 && <div className="box alerta-box"><div className="lbl">Hoy hay que mirar</div>
        {conAlerta.map(({ c, a }) => <div key={c.id} className="alerta-row"><b>{c.name}</b><span>{a.join(" · ")}</span></div>)}</div>}

      <div className="seg centro-seg">{["", "al_aire", "montaje", "pausado", "prospecto"].map((s) =>
        <button key={s} className={filtro === s ? "on" : ""} onClick={() => setFiltro(s)}>{s ? ESTADOS[s] : "Todos"}</button>)}</div>

      <div className="centro-grid">
        {list.map((c) => <ClientCard key={c.id} c={c} hoy={hoy} dueno={dueno} onb={onb[c.id]} citas={citas.filter((x) => x.client_id === c.id)} onCitas={() => setVerCitas(c)} onVer={() => setVer(c)} onEdit={() => setEdit(c)} onPay={() => setPay(c)} onOpenTenant={onOpenTenant} reload={load} />)}
        {!list.length && <div className="empty">No hay clientes en este estado.</div>}
      </div>

      {dueno && <Owners />}
      {dueno && o.team && <Team team={o.team} tenants={tenants} reload={load} />}

      <Modal open={!!edit} onClose={() => setEdit(null)}>{edit && <ClientForm c={edit === "nuevo" ? null : edit} tenants={tenants} dueno={dueno} onDone={() => { setEdit(null); load(); }} />}</Modal>
      <Modal open={!!ver} onClose={() => setVer(null)}>{ver && <Respuestas c={ver} />}</Modal>
      <Modal open={!!verCitas} onClose={() => setVerCitas(null)}>{verCitas && <Citas c={verCitas} list={citas.filter((x) => x.client_id === verCitas.id)} reload={load} />}</Modal>
      <Modal open={!!pay} onClose={() => setPay(null)}>{pay && <PayForm c={pay} hoy={hoy} onDone={() => { setPay(null); load(); }} />}</Modal>
    </div>
  );
}

const ONB: Record<string, string> = { pendiente: "Sin abrir", en_progreso: "Llenándolo", recibido: "Recibido ✓" };
function ClientCard({ c, hoy, dueno, onb, citas, onCitas, onVer, onEdit, onPay, onOpenTenant, reload }: { c: Client; hoy: string; dueno: boolean; onb?: Onb; citas: Cita[]; onCitas: () => void; onVer: () => void; onEdit: () => void; onPay: () => void; onOpenTenant: (id: string) => void; reload: () => void }) {
  const [copiado, setCopiado] = useState("");
  async function link() {
    const r = await rpc("center_onboarding_link", { p_client: c.id });
    if (!r.ok) return null; reload(); return `${location.origin}/alta/${r.token}`;
  }
  const [t, setT] = useState(""); const [who, setWho] = useState(c.responsable); const [due, setDue] = useState("");
  const a = alertas(c, hoy, dueno);
  const b = c.billing;
  return (
    <div className={`ccard ${a.length ? "warn" : ""}`}>
      <div className="ccard-h">
        <div><div className="title-md">{c.name}</div><div className="muted small">{c.city} · {c.sector} · Plan {c.plan}</div></div>
        <span className={`estado ${c.status}`}>{ESTADOS[c.status]}</span>
      </div>
      <div className="ccard-meta small">
        <span><b>Responsable:</b> {c.responsable || <span className="muted">sin asignar</span>}</span>
        {c.contact_name && <span><b>Contacto:</b> {c.contact_name}</span>}
        <span><b>Promos al día:</b> {c.content_updated_at ? fd(c.content_updated_at) : <span className="muted">sin fecha</span>}</span>
      </div>
      {c.week && <div className="ccard-week small"><span>{c.week.members_new} registros nuevos</span><span>{c.week.visits} visitas</span><span>{c.week.ratings} calificaciones</span><span>{c.week.members_total} en la base</span></div>}
      {dueno && <div className="ccard-money small">
        {b ? <>
          <span><b>Implementación:</b> {b.setup_total ? `${cop(b.setup_paid)} de ${cop(b.setup_total)}` : <span className="muted">por definir</span>}{b.setup_pct ? ` (${b.setup_pct}% dcto.)` : ""}</span>
          <span><b>Mensualidad:</b> {b.monthly_fee ? cop(b.monthly_fee) : <span className="muted">por definir</span>} · pagada hasta {b.paid_until ? fd(b.paid_until) : "—"}</span>
        </> : <span className="muted">Sin datos de pago todavía. Toca Editar para llenarlos.</span>}
      </div>}
      {a.length > 0 && <ul className="ccard-alerts small">{a.map((x) => <li key={x}>{x}</li>)}</ul>}
      <div className="ccard-tasks">
        {c.tasks.map((k) => <label key={k.id} className={`task ${k.done ? "done" : ""} ${!k.done && k.due_on && k.due_on < hoy ? "late" : ""}`}>
          <input type="checkbox" checked={k.done} onChange={async (e) => { await rpc("center_toggle_task", { p_id: k.id, p_done: e.target.checked }); reload(); }} />
          <span>{k.title}{k.assignee && <i> · {k.assignee}</i>}{k.due_on && <i> · {fd(k.due_on)}</i>}</span></label>)}
        <form className="task-add" onSubmit={async (e) => { e.preventDefault(); const r = await rpc("center_save_task", { p_client: c.id, p_title: t, p_assignee: who, p_due: due || null }); if (r.ok) { setT(""); setDue(""); reload(); } }}>
          <input placeholder="Nuevo pendiente" value={t} onChange={(e) => setT(e.target.value)} required />
          <input placeholder="Quién" value={who} onChange={(e) => setWho(e.target.value)} />
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          <button className="btn slim">+</button>
        </form>
      </div>
      <div className="ccard-onb small">
        <span><b>Formulario de alta:</b> {onb ? <span className={`onb ${onb.status}`}>{ONB[onb.status]}</span> : <span className="muted">sin enviar</span>}{onb && onb.files > 0 && <span className="muted"> · {onb.files} archivos</span>}</span>
        <span className="ccard-onb-act">
          <button className="link small" onClick={async () => { const u = await link(); if (u) window.open(waLink(c.contact_whatsapp || "", `Hola ${c.contact_name.split(" ")[0] || ""}, para montar tu app de Carta Viva necesitamos esta información. Lo puedes llenar por partes desde el celular y se guarda solo: ${u}`), "_blank"); }} disabled={!c.contact_whatsapp} title={c.contact_whatsapp ? "" : "Falta el WhatsApp del contacto"}>Enviar por WhatsApp</button>
          <button className="link small" onClick={async () => { const u = await link(); if (u) { await navigator.clipboard.writeText(u).catch(() => {}); setCopiado("Link copiado"); setTimeout(() => setCopiado(""), 1800); } }}>{copiado || "Copiar link"}</button>
          {onb && onb.status !== "pendiente" && <button className="link small" onClick={onVer}>Ver respuestas</button>}
        </span>
      </div>
      {citas.length > 0 && <div className="ccard-onb small">
        <span><b>Solicitudes de cita:</b> {citas.filter((x) => x.status === "nueva").length} nuevas · {citas.length} en total</span>
        <span className="ccard-onb-act"><button className="link small" onClick={onCitas}>Ver solicitudes</button></span>
      </div>}
      <div className="ccard-act">
        {c.link_url && <a className="link small" href={c.link_url} target="_blank" rel="noreferrer">Ver link ↗</a>}
        {c.tenant_id && <button className="link small" onClick={() => onOpenTenant(c.tenant_id!)}>Abrir marca</button>}
        {c.contact_whatsapp && <a className="link small" href={waLink(c.contact_whatsapp, `Hola ${c.contact_name.split(" ")[0] || ""}, te escribe SOCIAL sobre Carta Viva.`)} target="_blank" rel="noreferrer">WhatsApp</a>}
        <button className="link small" onClick={onEdit}>Editar</button>
        {dueno && <button className="link small" onClick={onPay}>Registrar pago</button>}
      </div>
    </div>
  );
}

function ClientForm({ c, tenants, dueno, onDone }: { c: Client | null; tenants: { id: string; name: string }[]; dueno: boolean; onDone: () => void }) {
  const [f, setF] = useState<any>(c ? { ...c } : { name: "", city: "Cartagena", sector: "restaurante", plan: "Pro", status: "montaje", contact_name: "", contact_whatsapp: "", contact_email: "", responsable: "", link_url: "", tenant_id: "", start_date: "", launch_date: "", content_updated_at: "", notes: "" });
  const [bill, setBill] = useState<any>(c?.billing ? { ...c.billing } : { setup_list: "", setup_pct: "", setup_total: "", monthly_fee: "", price_frozen_until: "", paid_until: "", notes: "" });
  const [msg, setMsg] = useState("");
  const s = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  const sb = (k: string) => (e: any) => setBill({ ...bill, [k]: e.target.value });
  const fld = (l: string, k: string, type = "text") => <label className="field"><span className="lbl tiny">{l}</span><input type={type} value={f[k] ?? ""} onChange={s(k)} /></label>;
  const bfl = (l: string, k: string, type = "number") => <label className="field"><span className="lbl tiny">{l}</span><input type={type} value={bill[k] ?? ""} onChange={sb(k)} /></label>;
  return (
    <form className="form" onSubmit={async (e) => {
      e.preventDefault();
      const r = await rpc("center_save_client", { p: { ...f, tenant_id: f.tenant_id || "" } });
      if (!r.ok) return setMsg(r.error);
      if (dueno) {
        const p: any = {}; for (const k of ["setup_list", "setup_pct", "setup_total", "monthly_fee", "price_frozen_until", "paid_until", "notes"]) p[k] = bill[k] ?? "";
        await rpc("center_save_billing", { p_client: r.id, p });
      }
      onDone();
    }}>
      <div className="title-lg">{c ? c.name : "Nuevo cliente"}</div>
      {fld("Nombre", "name")}
      <div className="row3">
        {fld("Ciudad", "city")}
        <label className="field"><span className="lbl tiny">Tipo</span><select value={f.sector} onChange={s("sector")}>{SECTORES.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="field"><span className="lbl tiny">Plan</span><select value={f.plan} onChange={s("plan")}>{PLANES.map((x) => <option key={x}>{x}</option>)}</select></label>
      </div>
      <div className="row3">
        <label className="field"><span className="lbl tiny">Estado</span><select value={f.status} onChange={s("status")}>{Object.entries(ESTADOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        {fld("Responsable del equipo", "responsable")}
        {fld("Promos y eventos actualizados el", "content_updated_at", "date")}
      </div>
      <div className="row3">{fld("Contacto", "contact_name")}{fld("WhatsApp del contacto", "contact_whatsapp")}{fld("Correo del contacto", "contact_email", "email")}</div>
      <div className="row3">
        {fld("Link en vivo", "link_url")}
        <label className="field"><span className="lbl tiny">Marca en la plataforma</span><select value={f.tenant_id || ""} onChange={s("tenant_id")}><option value="">Sin marca todavía</option>{tenants.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
        {fld("Lanzamiento", "launch_date", "date")}
      </div>
      <label className="field"><span className="lbl tiny">Notas</span><textarea rows={3} value={f.notes} onChange={s("notes")} /></label>
      {dueno && <div className="box"><div className="lbl">Plata (solo tú la ves) · COP sin IVA</div>
        <div className="row3">{bfl("Implementación de lista", "setup_list")}{bfl("Descuento %", "setup_pct")}{bfl("Implementación final", "setup_total")}</div>
        <div className="row3">{bfl("Mensualidad", "monthly_fee")}{bfl("Congelada hasta", "price_frozen_until", "date")}{bfl("Pagada hasta", "paid_until", "date")}</div>
        <label className="field"><span className="lbl tiny">Notas de pago</span><input value={bill.notes ?? ""} onChange={sb("notes")} /></label>
      </div>}
      {msg && <div className="msg">{msg}</div>}
      <button className="btn">Guardar</button>
    </form>
  );
}

function PayForm({ c, hoy, onDone }: { c: Client; hoy: string; onDone: () => void }) {
  const b = c.billing;
  const [concept, setConcept] = useState(b?.setup_total && b.setup_paid < b.setup_total ? "implementacion" : "mensualidad");
  const [amount, setAmount] = useState<string>("");
  const [date, setDate] = useState(hoy);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => { setAmount(String(concept === "mensualidad" ? b?.monthly_fee || "" : concept === "implementacion" && b?.setup_total ? Math.max(0, b.setup_total - b.setup_paid) : "")); }, [concept]); // eslint-disable-line
  return (
    <form className="form" onSubmit={async (e) => {
      e.preventDefault();
      const r = await rpc("center_add_payment", { p_client: c.id, p_paid_on: date, p_amount: Number(amount), p_concept: concept, p_note: note });
      if (!r.ok) return setMsg(r.error); onDone();
    }}>
      <div className="title-lg">Registrar pago · {c.name}</div>
      <div className="row3">
        <label className="field"><span className="lbl tiny">Concepto</span><select value={concept} onChange={(e) => setConcept(e.target.value)}><option value="implementacion">Implementación</option><option value="mensualidad">Mensualidad</option><option value="extra">Extra</option></select></label>
        <label className="field"><span className="lbl tiny">Valor (COP sin IVA)</span><input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required /></label>
        <label className="field"><span className="lbl tiny">Fecha</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
      </div>
      <label className="field"><span className="lbl tiny">Nota</span><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Transferencia, factura n.º…" /></label>
      <p className="muted small">Si es mensualidad, el "pagado hasta" corre un mes solo.</p>
      {msg && <div className="msg">{msg}</div>}
      <button className="btn">Guardar pago</button>
      {b && b.payments.length > 0 && <table className="tbl"><thead><tr><th>Fecha</th><th>Concepto</th><th>Valor</th><th></th></tr></thead>
        <tbody>{b.payments.map((p) => <tr key={p.id}><td>{fd(p.paid_on)}</td><td>{p.concept}</td><td>{cop(p.amount)}</td>
          <td className="right"><button type="button" className="link small muted" onClick={async () => { if (confirm("¿Borrar este pago?")) { await rpc("center_delete_payment", { p_id: p.id }); onDone(); } }}>Borrar</button></td></tr>)}</tbody></table>}
    </form>
  );
}

function Owners() {
  const [rows, setRows] = useState<{ user_id: string; email: string; yo: boolean }[]>([]);
  const [email, setEmail] = useState(""); const [msg, setMsg] = useState("");
  const load = useCallback(() => rpc("owners_list").then((r) => setRows(r || [])).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  return (
    <div className="box" style={{ marginTop: 28 }}>
      <div className="lbl">Socios · acceso total</div>
      <p className="small muted">Ven y hacen todo: clientes, plata, equipo, marcas y accesos. Solo para socios de SOCIAL.</p>
      <table className="tbl"><tbody>{rows.map((m) => <tr key={m.user_id}><td>{m.email}{m.yo && <span className="muted"> · tú</span>}</td>
        <td className="right">{!m.yo && <button className="link small muted" onClick={async () => { if (confirm(`¿Quitarle el acceso total a ${m.email}?`)) { const r = await rpc("owner_remove", { p_user: m.user_id }); setMsg(r.ok ? "Quitado." : r.error); load(); } }}>Quitar</button>}</td></tr>)}</tbody></table>
      <form className="row3" style={{ marginTop: 12 }} onSubmit={async (e) => { e.preventDefault(); if (!confirm(`¿Darle acceso total, incluida la plata, a ${email}?`)) return; const r = await rpc("owner_add", { p_email: email }); setMsg(r.ok ? "Ahora es socio con acceso total." : r.error); if (r.ok) { setEmail(""); load(); } }}>
        <input type="email" placeholder="correo del socio" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <span />
        <button className="btn slim">Dar acceso total</button>
      </form>
      {msg && <div className="msg">{msg}</div>}
    </div>
  );
}

function Team({ team, tenants, reload }: { team: { user_id: string; name: string; email: string }[]; tenants: { id: string; name: string }[]; reload: () => void }) {
  const [email, setEmail] = useState(""); const [name, setName] = useState(""); const [msg, setMsg] = useState("");
  const [to, setTo] = useState(""); const [who, setWho] = useState("");
  return (
    <div className="box" style={{ marginTop: 14 }}>
      <div className="lbl">Equipo SOCIAL</div>
      <p className="small muted">Cada persona crea su cuenta en {location.origin}/panel con su correo y tú la agregas aquí. Ve el Centro de control sin la plata. Para que edite la carta de un cliente, asígnale esa marca abajo. Si alguien se va, toca Quitar y pierde todo el acceso.</p>
      <table className="tbl"><tbody>{team.map((m) => <tr key={m.user_id}><td>{m.name || "—"}</td><td className="muted">{m.email}</td>
        <td className="right"><button className="link small muted" onClick={async () => { if (confirm(`¿Quitarle todo el acceso a ${m.email}?`)) { await rpc("team_remove", { p_user: m.user_id }); reload(); } }}>Quitar</button></td></tr>)}
        {!team.length && <tr><td className="muted">Aún no hay nadie del equipo.</td></tr>}</tbody></table>
      <form className="row3" style={{ marginTop: 12 }} onSubmit={async (e) => { e.preventDefault(); const r = await rpc("team_add", { p_email: email, p_name: name }); setMsg(r.ok ? "Agregado al equipo." : r.error); if (r.ok) { setEmail(""); setName(""); reload(); } }}>
        <input placeholder="Nombre" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="email" placeholder="correo" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button className="btn slim">Agregar al equipo</button>
      </form>
      <form className="row3" style={{ marginTop: 10 }} onSubmit={async (e) => { e.preventDefault(); const r = await rpc("admin_add_tenant_admin", { p_tenant: to, p_email: who }); setMsg(r.ok ? "Marca asignada." : r.error); }}>
        <select value={to} onChange={(e) => setTo(e.target.value)} required><option value="">Asignar marca…</option>{tenants.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
        <select value={who} onChange={(e) => setWho(e.target.value)} required><option value="">a…</option>{team.map((m) => <option key={m.user_id} value={m.email}>{m.name || m.email}</option>)}</select>
        <button className="btn slim">Asignar</button>
      </form>
      {msg && <div className="msg">{msg}</div>}
    </div>
  );
}

function Respuestas({ c }: { c: Client }) {
  const [r, setR] = useState<any>(undefined);
  useEffect(() => { rpc("center_onboarding", { p_client: c.id }).then(setR).catch(() => setR(null)); }, [c.id]);
  if (r === undefined) return <Loading />;
  if (!r) return <p className="muted">Todavía no hay respuestas.</p>;
  const d = r.data || {}, files: { field: string; path: string; name: string; size: number }[] = r.files || [], sec = d.sector;
  const miss = faltantes(d, files, sec);
  const bajar = async (path: string) => { const { data } = await supabase.storage.from("onboarding").createSignedUrl(path, 600); if (data?.signedUrl) window.open(data.signedUrl, "_blank"); };
  const val = (v: any) => Array.isArray(v) ? v.join(", ") : v === true ? "Sí" : v === false ? "No" : String(v ?? "");
  return (
    <div className="resp">
      <div className="title-lg">{c.name} · formulario de alta</div>
      <p className="muted small">{r.status === "recibido" ? `Enviado el ${new Date(r.submitted_at).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" })}` : "Todavía lo están llenando"} · {files.length} archivos</p>
      {miss.length > 0 && <div className="msg">Falta: {miss.map((m) => m.label).join(" · ")}</div>}
      {ALTA.filter((s) => visible(s, sec)).map((s) => {
        const fs = s.fields.filter((f) => visible(f, sec) && (f.type === "file" ? files.some((x) => x.field === f.id) : d[f.id] != null && d[f.id] !== "" && !(Array.isArray(d[f.id]) && !d[f.id].length)));
        if (!fs.length) return null;
        return <div key={s.id} className="resp-sec"><div className="lbl">{s.title}</div>
          {fs.map((f) => <div key={f.id} className="resp-row"><span className="muted small">{f.label}</span>
            {f.type === "file" ? <div>{files.filter((x) => x.field === f.id).map((x) => <button key={x.path} className="link small" onClick={() => bajar(x.path)}>{x.name}</button>)}</div>
              : <div className="resp-v">{val(d[f.id])}</div>}</div>)}</div>;
      })}
    </div>
  );
}

type Cita = { id: string; client_id: string; name: string; phone: string; interests: string[]; slot: string; source: string; status: string; created_at: string };
const EST_CITA: Record<string, string> = { nueva: "Nueva", contactada: "Contactada", agendada: "Agendada", asistio: "Asistió", no_asistio: "No asistió", descartada: "Descartada" };
function Citas({ c, list, reload }: { c: Client; list: Cita[]; reload: () => void }) {
  return (
    <div className="form">
      <div className="title-lg">Solicitudes de cita · {c.name}</div>
      <p className="muted small">Llegan desde la carta. Escríbele a cada persona y marca en qué va.</p>
      {list.map((x) => (
        <div key={x.id} className="resp" style={{ borderBottom: "1px solid var(--line)", paddingBottom: 10 }}>
          <div><b>{x.name}</b> · <a className="link" href={waLink(x.phone, `Hola ${x.name.split(" ")[0]}, te escribimos para agendar tu cita.`)} target="_blank" rel="noreferrer">{x.phone}</a></div>
          <div className="muted small">{new Date(x.created_at).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" })} · {x.interests.join(", ") || "Sin tratamiento"}{x.slot ? ` · ${x.slot}` : ""} · {x.source}</div>
          <select value={x.status} onChange={async (e) => { await rpc("center_booking_status", { p_id: x.id, p_status: e.target.value }); reload(); }}>
            {Object.entries(EST_CITA).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}
