import { useCallback, useEffect, useMemo, useState } from "react";
import { rpc, supabase, type Config, type PointItem, type PointLevel } from "../lib/api";
import { MESES, cop, fechaCorta, hora, waLink } from "../lib/format";
import { Loading, Modal } from "../components/ui";
import { Kpi, Members, StaffAdmin } from "./Panel";

type T = { id: string; slug: string; name: string; active: boolean; program?: string };

const ESTADO: Record<string, string> = {
  nueva: "Nueva", contactada: "Contactada", agendada: "Agendada en Hermess", asistio: "Asistió", no_asistio: "No asistió", descartada: "Descartada",
};
const ESTADO_RES: Record<string, string> = {
  nueva: "Nueva", contactada: "Contactada", agendada: "Confirmada", asistio: "Llegó", no_asistio: "No llegó", descartada: "Cancelada",
};

// Reservas de un restaurante (mismo registro que las citas de la clínica)
export function ReservasView({ t }: { t: T }) {
  const [rows, setRows] = useState<any[] | null>(null);
  const load = useCallback(() => rpc("tenant_bookings", { p_tenant: t.id }).then(setRows), [t.id]);
  useEffect(() => { load(); }, [load]);
  if (!rows) return <Loading />;
  return <Citas rows={rows} onChange={load} reservas brand={t.name} />;
}

// Panel del cliente de salud y estética: solicitudes de cita de sus sedes + programa de puntos
export default function ClinicView({ t, tab }: { t: T; tab: string }) {
  const [stats, setStats] = useState<any>(null);
  const [citas, setCitas] = useState<any[] | null>(null);
  const reload = useCallback(() => Promise.all([
    rpc("admin_points_stats", { p_tenant: t.id }).then(setStats),
    rpc("tenant_bookings", { p_tenant: t.id }).then(setCitas),
  ]), [t.id]);
  useEffect(() => { reload(); }, [reload]);
  if (!stats || !citas) return <Loading />;
  const cfg: Config = stats.config;
  switch (tab) {
    case "Citas": return <Citas rows={citas} onChange={reload} />;
    case "Pacientes": return <Members t={t} cfg={cfg} />;
    case "Dormidas": return <Dormidas t={t} cfg={cfg} />;
    case "Equipo": return <StaffAdmin t={t} />;
    case "Configuración": return <PointsSettings t={t} cfg={cfg} onSaved={reload} />;
    default: return <Resumen s={stats} citas={citas} cfg={cfg} />;
  }
}

function Resumen({ s, citas, cfg }: { s: any; citas: any[]; cfg: Config }) {
  const mes = MESES[new Date().getMonth()];
  const nuevas = citas.filter((c) => c.status === "nueva").length;
  const mesCitas = citas.filter((c) => new Date(c.created_at).getMonth() === new Date().getMonth() && new Date(c.created_at).getFullYear() === new Date().getFullYear());
  const porSede = Object.entries(mesCitas.reduce((a: Record<string, number>, c) => ({ ...a, [c.sede]: (a[c.sede] || 0) + 1 }), {}));
  const maxLv = Math.max(1, ...s.levels.map((l: any) => l.count));
  return (
    <div>
      <h2 className="title-xl">Así va la clínica</h2>
      <p className="muted">Citas que llegan por la carta y pacientes de {cfg.card_name}. Mes de {mes}.</p>
      {nuevas > 0 && <div className="msg"><b>{nuevas} {nuevas === 1 ? "solicitud de cita sin atender" : "solicitudes de cita sin atender"}.</b> Revísalas en la pestaña Citas.</div>}
      <div className="kpis">
        <Kpi l="Solicitudes de cita" v={mesCitas.length} sub={porSede.length ? porSede.map(([k, v]) => `${k}: ${v}`).join(" · ") : "este mes"} />
        <Kpi l="Pacientes en GLOW" v={s.members} sub={`+${s.new_members} este mes`} />
        <Kpi l="Volvieron este mes" v={s.returned} sub={`${s.purchases} tratamientos con puntos`} />
        <Kpi l="Facturado con puntos" v={cop(s.billed)} sub={`${s.points_given.toLocaleString("es-CO")} puntos entregados`} />
      </div>
      <div className="grid2">
        <div className="box">
          <div className="lbl">Pacientes por nivel</div>
          <div className="bars">
            {s.levels.map((l: any) => (
              <div key={l.name} className="bar-col"><div className="bar-v" style={{ height: `${(l.count / maxLv) * 100}%`, background: l.color }} /><span>{l.name}</span><b>{l.count}</b></div>
            ))}
          </div>
        </div>
        <div className="box">
          <div className="lbl">Canjes del mes</div>
          {s.redeemed.length === 0 ? <p className="muted small">Todavía ninguno.</p> :
            <table className="tbl"><tbody>{s.redeemed.map((r: any) => <tr key={r.title}><td>{r.title}</td><td className="right">{r.count}</td></tr>)}</tbody></table>}
          <p className="muted small" style={{ marginTop: 8 }}>Puntos por canjear entre todas las pacientes: <b>{s.outstanding.toLocaleString("es-CO")}</b></p>
        </div>
      </div>
      <div className="box">
        <div className="lbl">Últimos movimientos de puntos</div>
        {s.recent.length === 0 ? <p className="muted small">Cuando recepción sume o canjee puntos, aparece aquí.</p> : (
          <table className="tbl"><tbody>{s.recent.map((r: any, i: number) => (
            <tr key={i}><td>{fechaCorta(r.at)} {hora(r.at)}</td><td>{r.name}</td><td>{r.concept}</td><td>{r.amount ? cop(r.amount) : ""}</td><td className="right">{r.points > 0 ? "+" : ""}{r.points}</td><td className="muted">{r.staff ?? ""}</td></tr>
          ))}</tbody></table>
        )}
      </div>
    </div>
  );
}

function Citas({ rows, onChange, reservas, brand }: { rows: any[]; onChange: () => void; reservas?: boolean; brand?: string }) {
  const EST = reservas ? ESTADO_RES : ESTADO;
  const [sede, setSede] = useState("");
  const [estado, setEstado] = useState("nueva");
  const [busy, setBusy] = useState("");
  const sedes = useMemo(() => Array.from(new Set(rows.map((r) => r.sede))), [rows]);
  const list = rows.filter((r) => (!sede || r.sede === sede) && (!estado || r.status === estado));
  async function set(id: string, st: string) {
    setBusy(id);
    try { await rpc("tenant_booking_status", { p_id: id, p_status: st }); await onChange(); } finally { setBusy(""); }
  }
  const msg = (r: any) => reservas
    ? `Hola ${r.name.split(" ")[0]}, te escribimos de ${brand}. Recibimos tu reserva${r.interests?.length ? ` para ${r.interests.join(", ")}` : ""}${r.slot ? ` el ${r.slot}` : ""}. `
    : `Hola ${r.name.split(" ")[0]}, te escribimos de la clínica de la Dra. Mayra Carrillo, sede ${r.sede}. Recibimos tu solicitud${r.interests?.length ? ` para ${r.interests.join(", ")}` : ""}. ¿Te sirve este horario: `;
  return (
    <div>
      <h2 className="title-xl">{reservas ? "Reservas" : "Solicitudes de cita"}</h2>
      {reservas
        ? <p className="muted">Llegan desde la carta. Escríbele al cliente por WhatsApp, confírmale la mesa y márcala como <b>Confirmada</b>. El día de la reserva márcala como <b>Llegó</b> o <b>No llegó</b>.</p>
        : <p className="muted">Llegan desde la carta y desde Perla. Escríbele a la paciente, dale un horario libre de Hermess y, cuando confirme, regístrala en Hermess y márcala como <b>Agendada en Hermess</b>. Así ninguna se pierde ni se registra dos veces.</p>}
      <div className="seg" style={{ margin: "14px 0" }}>
        {["nueva", "contactada", "agendada", ""].map((e) => (
          <button key={e} className={estado === e ? "on" : ""} onClick={() => setEstado(e)}>
            {e ? EST[e] : "Todas"} {e && `(${rows.filter((r) => r.status === e && (!sede || r.sede === sede)).length})`}
          </button>
        ))}
      </div>
      {sedes.length > 1 && (
        <div className="seg" style={{ marginBottom: 14 }}>
          <button className={!sede ? "on" : ""} onClick={() => setSede("")}>Las dos sedes</button>
          {sedes.map((s) => <button key={s} className={sede === s ? "on" : ""} onClick={() => setSede(s)}>{s}</button>)}
        </div>
      )}
      {list.length === 0 ? <div className="empty"><div className="title-lg">Nada por aquí</div><p className="muted">{estado === "nueva" ? `No hay ${reservas ? "reservas" : "solicitudes"} nuevas. Todo al día.` : `No hay ${reservas ? "reservas" : "solicitudes"} en este estado.`}</p></div> : (
        <table className="tbl">
          <thead><tr><th>Llegó</th><th>{reservas ? "Cliente" : "Paciente"}</th><th>{reservas ? "Reserva" : "Quiere"}</th>{!reservas && <th>Sede</th>}<th>Estado</th><th></th></tr></thead>
          <tbody>{list.map((r) => (
            <tr key={r.id}>
              <td>{fechaCorta(r.created_at)}<div className="muted tiny">{hora(r.created_at)} · {r.source === "perla" ? "Perla" : "Carta"}</div></td>
              <td>{r.name}<div className="muted tiny">{r.phone}</div></td>
              <td>{reservas ? r.slot : r.interests?.join(", ") || "Valoración"}<div className="muted tiny">{reservas ? [r.interests?.join(", "), r.note].filter(Boolean).join(" · ") : r.slot}</div></td>
              {!reservas && <td>{r.sede}</td>}
              <td><select value={r.status} disabled={busy === r.id} onChange={(e) => set(r.id, e.target.value)}>
                {Object.entries(EST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></td>
              <td><a className="btn slim ghost" href={waLink(r.phone, msg(r))} target="_blank" rel="noreferrer"
                onClick={() => r.status === "nueva" && set(r.id, "contactada")}>WhatsApp</a></td>
            </tr>
          ))}</tbody>
        </table>
      )}
    </div>
  );
}

function Dormidas({ t, cfg }: { t: T; cfg: Config }) {
  const [rows, setRows] = useState<any[] | null>(null);
  const [sel, setSel] = useState<any>(null);
  const [txt, setTxt] = useState("");
  const days = cfg.dormant_days || 120;
  useEffect(() => {
    const lim = new Date(Date.now() - days * 864e5).toISOString();
    supabase.from("members").select("id,name,phone,code,points,last_visit_at,created_at").eq("tenant_id", t.id)
      .or(`last_visit_at.lt.${lim},and(last_visit_at.is.null,created_at.lt.${lim})`).order("last_visit_at", { ascending: true, nullsFirst: true }).limit(500)
      .then(({ data }) => setRows(data ?? []));
  }, [t.id, days]);
  if (!rows) return <Loading />;
  const text = (m: any) => `Hola ${m.name.split(" ")[0]}, te extrañamos en la clínica de la Dra. Mayra Carrillo. Tienes ${m.points} puntos en ${cfg.card_name} esperándote. ¿Te agendamos tu próxima cita? Responde este mensaje y te damos horario.`;
  return (
    <div>
      <h2 className="title-xl">Pacientes que no han vuelto</h2>
      <p className="muted">Inscritas en {cfg.card_name} que llevan más de {days} días sin un tratamiento con puntos. Prepara el WhatsApp, ajústalo si quieres y envíalo.</p>
      {rows.length === 0 ? <div className="empty"><div className="title-lg">Nadie por ahora</div><p className="muted">Cuando una paciente pase {days} días sin volver, aparece aquí.</p></div> : (
        <table className="tbl">
          <thead><tr><th>Paciente</th><th>Puntos</th><th>Último tratamiento</th><th></th></tr></thead>
          <tbody>{rows.map((m) => (
            <tr key={m.id}><td>{m.name}<div className="muted tiny">{m.code}</div></td><td>{m.points}</td><td>{m.last_visit_at ? fechaCorta(m.last_visit_at) : "Ninguno aún"}</td>
              <td><button className="btn slim ghost" onClick={() => { setSel(m); setTxt(text(m)); }}>Preparar WhatsApp</button></td></tr>
          ))}</tbody>
        </table>
      )}
      <Modal open={!!sel} onClose={() => setSel(null)}>
        <div className="lbl">Para {sel?.name}</div>
        <textarea className="ta" value={txt} onChange={(e) => setTxt(e.target.value)} rows={7} />
        <a className="btn" href={sel ? waLink(sel.phone, txt) : "#"} target="_blank" rel="noreferrer" onClick={() => setTimeout(() => setSel(null), 300)}>Abrir en WhatsApp</a>
        <button className="btn ghost" onClick={() => setSel(null)}>Cancelar</button>
      </Modal>
    </div>
  );
}

function PointsSettings({ t, cfg, onSaved }: { t: T; cfg: Config; onSaved: () => void }) {
  const base = cfg.points ?? { per: 10000, welcome: 100, levels: [], catalog: [] };
  const [p, setP] = useState(base);
  const [msg, setMsg] = useState("");
  const setLv = (i: number, k: keyof PointLevel, v: any) => setP({ ...p, levels: p.levels.map((x, j) => (j === i ? { ...x, [k]: v } : x)) });
  const setIt = (i: number, k: keyof PointItem, v: any) => setP({ ...p, catalog: p.catalog.map((x, j) => (j === i ? { ...x, [k]: v } : x)) });
  const num = (v: string) => +v.replace(/\D/g, "") || 0;
  async function save() {
    const { error } = await supabase.from("tenants").update({ config: { ...cfg, points: { ...p, provisional: false } } }).eq("id", t.id);
    setMsg(error ? error.message : "Guardado. Ya se ve en la tarjeta de las pacientes.");
    if (!error) onSaved();
  }
  return (
    <div className="settings">
      <h2 className="title-xl">Reglas de {cfg.card_name}</h2>
      {base.provisional && <div className="msg">Estas reglas son una propuesta inicial de SOCIAL. Ajústenlas y guarden para dejarlas como definitivas.</div>}
      <p className="muted">Recepción: <b>{location.origin}/{t.slug}/mesero</b> · Inscripción de pacientes: <b>{location.origin}/{t.slug}/tarjeta</b></p>
      <div className="box">
        <div className="lbl">Cómo se ganan</div>
        <div className="row2">
          <label className="field"><span className="lbl tiny">1 punto por cada (pesos pagados)</span><input inputMode="numeric" value={cop(p.per)} onChange={(e) => setP({ ...p, per: Math.max(1000, num(e.target.value)) })} /></label>
          <label className="field"><span className="lbl tiny">Puntos de bienvenida</span><input inputMode="numeric" value={p.welcome} onChange={(e) => setP({ ...p, welcome: num(e.target.value) })} /></label>
        </div>
        <p className="muted small">Ejemplo: un tratamiento de {cop(1000000)} suma {Math.floor(1000000 / (p.per || 1)).toLocaleString("es-CO")} puntos.</p>
      </div>
      <div className="box">
        <div className="lbl">Beneficios para canjear</div>
        {p.catalog.map((it, i) => (
          <div key={i} className="row3">
            <label className="field"><span className="lbl tiny">Beneficio</span><input value={it.title} onChange={(e) => setIt(i, "title", e.target.value)} /></label>
            <label className="field"><span className="lbl tiny">Cuesta (puntos)</span><input inputMode="numeric" value={it.cost} onChange={(e) => setIt(i, "cost", num(e.target.value))} /></label>
            <label className="field"><span className="lbl tiny">Detalle</span><input value={it.desc ?? ""} onChange={(e) => setIt(i, "desc", e.target.value)} /></label>
            <button className="link small" onClick={() => setP({ ...p, catalog: p.catalog.filter((_, j) => j !== i) })}>Quitar</button>
          </div>
        ))}
        <button className="link small" onClick={() => setP({ ...p, catalog: [...p.catalog, { id: `b-${Date.now()}`, title: "", cost: 300, desc: "" }] })}>+ Agregar beneficio</button>
      </div>
      <div className="box">
        <div className="lbl">Niveles (según puntos ganados en 12 meses)</div>
        {p.levels.map((lv, i) => (
          <div key={i} className="row3">
            <label className="field"><span className="lbl tiny">Nivel</span><input value={lv.name} onChange={(e) => setLv(i, "name", e.target.value)} /></label>
            <label className="field"><span className="lbl tiny">Desde (puntos)</span><input inputMode="numeric" value={lv.min} disabled={i === 0} onChange={(e) => setLv(i, "min", num(e.target.value))} /></label>
            <label className="field"><span className="lbl tiny">Beneficios (separados por ;)</span><input value={(lv.benefits ?? []).join("; ")} onChange={(e) => setLv(i, "benefits", e.target.value.split(";").map((x) => x.trim()).filter(Boolean))} /></label>
          </div>
        ))}
      </div>
      {msg && <div className="msg">{msg}</div>}
      <button className="btn" onClick={save}>Guardar reglas</button>
    </div>
  );
}
