import { useState } from "react";
import { rpc, type Config } from "../lib/api";

// Reserva desde la carta: queda guardada en el panel del dueño y se abre el WhatsApp del lugar con el mensaje listo.
// Nunca confirma una mesa: el equipo responde por WhatsApp.
const HORAS = ["7:30 a. m.", "8:00 a. m.", "9:00 a. m.", "10:00 a. m.", "11:00 a. m.", "12:00 m.", "1:00 p. m.", "2:00 p. m.", "3:00 p. m.",
  "4:00 p. m.", "5:00 p. m.", "6:00 p. m.", "7:00 p. m.", "8:00 p. m.", "9:00 p. m."];

const hoyISO = () => new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10);
const diaTxt = (iso: string) =>
  new Date(`${iso}T12:00:00-05:00`).toLocaleDateString("es-CO", { weekday: "short", day: "numeric", month: "short", timeZone: "America/Bogota" }).replace(".", "");

export default function Reserva({ slug, c, name }: { slug: string; c: Config; name: string }) {
  const [n, setN] = useState(""), [cel, setCel] = useState(""), [pax, setPax] = useState("2"), [dia, setDia] = useState(hoyISO()),
    [hora, setHora] = useState(""), [nota, setNota] = useState(""), [ok, setOk] = useState(false);
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false), [done, setDone] = useState("");
  const wa = (c.reservations_url || "").match(/wa\.me\/(\d+)/)?.[1];

  async function enviar(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    const ph = cel.replace(/\D/g, "");
    if (n.trim().length < 2 || ph.length < 10 || !hora) return setErr("Escribe tu nombre, un celular de 10 dígitos y la hora.");
    if (!ok) return setErr("Autoriza el uso de tus datos para gestionar la reserva.");
    const slot = `${diaTxt(dia)}, ${hora}`;
    const msg = `Hola, soy ${n.trim()}. Quiero reservar en ${name} para ${pax} ${pax === "1" ? "persona" : "personas"} el ${slot}.${nota.trim() ? ` ${nota.trim()}` : ""}`;
    setBusy(true);
    try {
      await rpc("booking_create_slug", { p_slug: slug, p: { name: n.trim(), phone: ph, slot, interests: [`${pax} ${pax === "1" ? "persona" : "personas"}`], note: nota.trim(), source: "carta", consent: true } });
    } catch (e: any) {
      if (String(e.message).includes("DEMASIADAS")) { setBusy(false); return setErr("Ya enviaste varias reservas. Escríbenos por WhatsApp."); }
    }
    setBusy(false); setDone(msg);
    if (wa) window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank");
  }

  if (done) return (
    <div className="cv-card"><div className="k">Reservas</div><h3>¡Recibimos tu solicitud!</h3>
      <p>Envía el mensaje de WhatsApp que se abrió y el equipo te confirma la mesa. Si no se abrió, tócalo aquí:</p>
      {wa && <a className="cv-btn" href={`https://wa.me/${wa}?text=${encodeURIComponent(done)}`} target="_blank" rel="noreferrer">Enviar por WhatsApp</a>}
      <button className="cv-btn g" onClick={() => setDone("")}>Hacer otra reserva</button></div>
  );

  return (
    <form className="cv-card cv-res" onSubmit={enviar}>
      <div className="k">Reservas</div><h3>Reserva tu mesa</h3>
      <p>Déjanos tus datos y te confirmamos por WhatsApp.{c.hours ? ` ${c.hours}` : ""}</p>
      <label><span>Nombre</span><input value={n} onChange={(e) => setN(e.target.value)} autoComplete="name" /></label>
      <label><span>Celular (WhatsApp)</span><input value={cel} onChange={(e) => setCel(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="300 123 4567" /></label>
      <div className="cv-res-row">
        <label><span>Personas</span><select value={pax} onChange={(e) => setPax(e.target.value)}>{["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Más de 10"].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label><span>Día</span><input type="date" value={dia} min={hoyISO()} onChange={(e) => setDia(e.target.value)} /></label>
        <label><span>Hora</span><select value={hora} onChange={(e) => setHora(e.target.value)}><option value="">—</option>{HORAS.map((h) => <option key={h}>{h}</option>)}</select></label>
      </div>
      <label><span>¿Algo que debamos saber? (opcional)</span><input value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Cumpleaños, silla para bebé, terraza…" maxLength={200} /></label>
      <label className="cv-ok"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /><span>Autorizo a {name} a usar mis datos para gestionar mi reserva (Ley 1581 de 2012).</span></label>
      {err && <div className="cv-err">{err}</div>}
      <button className="cv-btn" disabled={busy}>{busy ? "Un momento" : "Pedir mi reserva"}</button>
    </form>
  );
}
