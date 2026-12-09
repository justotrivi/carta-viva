import { useCallback, useEffect, useState } from "react";
import { rpc, type Card, type Config } from "../lib/api";
import { cop, fechaCorta, hora } from "../lib/format";
import { Modal } from "../components/ui";
import { Scanner, type Sess } from "./Staff";

// Recepción de un programa de puntos (GLOW POINTS): buscar paciente, sumar puntos por lo que pagó y canjear beneficios.
export default function PointsDesk({ sess, onLogout, cfg }: { sess: Sess; onLogout: () => void; cfg: Config }) {
  const per = cfg.points?.per ?? 10000;
  const [q, setQ] = useState("");
  const [card, setCard] = useState<Card | null>(null);
  const [err, setErr] = useState("");
  const [scan, setScan] = useState(false);
  const [amount, setAmount] = useState("");
  const [concept, setConcept] = useState("");
  const [result, setResult] = useState<any>(null);
  const [recent, setRecent] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<{ id: string; title: string; cost: number } | null>(null);

  const call = useCallback(async (fn: string, args: Record<string, unknown>) => {
    try { return await rpc(fn, { p_session: sess.session, ...args }); }
    catch (e: any) { if (e.message === "SESION_INVALIDA") onLogout(); throw e; }
  }, [sess.session, onLogout]);

  const loadRecent = useCallback(() => call("staff_points_recent", {}).then(setRecent).catch(() => {}), [call]);
  useEffect(() => { loadRecent(); }, [loadRecent]);

  async function lookup(query: string) {
    if (!query.trim()) return;
    setErr(""); setResult(null); setBusy(true);
    try {
      const r = await call("staff_lookup", { p_query: query });
      if (!r.ok) { setCard(null); return setErr(r.error.replace("ese cliente", "a esa paciente").replace("al cliente", "a la paciente")); }
      setCard(r.card); setQ("");
    } catch { setErr("Sin conexión."); } finally { setBusy(false); }
  }
  async function refresh(code: string) {
    const again = await call("staff_lookup", { p_query: code });
    if (again.ok) setCard(again.card);
    loadRecent();
  }

  async function add() {
    if (!card) return;
    setBusy(true); setErr("");
    try {
      const r = await call("staff_points_add", { p_member_code: card.code, p_amount: +amount, p_concept: concept });
      if (!r.ok) return setErr(r.error);
      setResult(r); setAmount(""); setConcept("");
      await refresh(card.code);
    } catch { setErr("Sin conexión."); } finally { setBusy(false); }
  }

  async function redeem(id: string) {
    if (!card) return;
    setBusy(true); setErr("");
    try {
      const r = await call("staff_points_redeem", { p_member_code: card.code, p_item: id });
      if (!r.ok) return setErr(r.error);
      setResult({ redeemed: r.title, balance: r.balance });
      await refresh(card.code);
    } catch { setErr("Sin conexión."); } finally { setBusy(false); setConfirm(null); }
  }

  const p = card?.points;
  const preview = amount ? Math.floor(+amount / per) : 0;

  return (
    <div>
      <div className="row-between"><span className="lbl">Recepción · {sess.name}</span><button className="link small" onClick={onLogout}>Salir</button></div>

      {!card && (
        <div className="form">
          <button className="btn" onClick={() => setScan(true)}>Escanear la tarjeta de la paciente</button>
          <form onSubmit={(e) => { e.preventDefault(); lookup(q); }} className="field">
            <span className="lbl">O escribe su código o su WhatsApp</span>
            <div className="row2"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="MC-0001 o 3001234567" autoCapitalize="characters" /><button className="btn slim" disabled={busy}>Buscar</button></div>
          </form>
          {err && <div className="msg err">{err}</div>}
          <p className="muted small">Si la paciente no está inscrita, pídele que escanee el QR de GLOW POINTS o que entre a la carta, pestaña Glow.</p>
        </div>
      )}

      {card && p && (
        <div className="form">
          <div className="card">
            <div className="row-between">
              <div><div className="title-lg">{card.name}</div><div className="lbl tiny">{card.code} · Nivel {p.level?.name ?? "—"}</div></div>
              <div className="right"><div className="big-num">{p.balance.toLocaleString("es-CO")}</div><div className="lbl tiny">puntos</div></div>
            </div>
            {p.next && <div className="lbl tiny" style={{ marginTop: 8 }}>Le faltan {(p.next.min - p.earned_window).toLocaleString("es-CO")} puntos para {p.next.name}</div>}
          </div>

          {result?.ok && (
            <div className="msg big"><b>+{result.added} puntos para {result.name.split(" ")[0]}. Ahora tiene {result.balance.toLocaleString("es-CO")}.</b>
              {result.level_up && <div className="unlock">Subió a nivel {result.level_up}. Felicítala.</div>}</div>
          )}
          {result?.redeemed && <div className="msg big"><b>Canjeado: {result.redeemed}.</b><div>Le quedan {result.balance.toLocaleString("es-CO")} puntos.</div></div>}

          <form onSubmit={(e) => { e.preventDefault(); add(); }} className="block">
            <div className="lbl">Sumar puntos por lo que pagó</div>
            <label className="field"><span className="lbl tiny">Tratamiento</span>
              <input value={concept} onChange={(e) => setConcept(e.target.value)} placeholder="Ej. Limpieza facial, Toxina, Tensamax" required /></label>
            <label className="field"><span className="lbl tiny">Valor que pagó (1 punto por cada {cop(per)})</span>
              <input value={amount ? cop(+amount) : ""} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="$0" required /></label>
            {preview > 0 && <p className="muted small">Va a sumar <b>{preview.toLocaleString("es-CO")} puntos</b>.</p>}
            {err && <div className="msg err">{err}</div>}
            <button className="btn" disabled={busy}>Sumar puntos</button>
          </form>

          <div className="block">
            <div className="lbl">Beneficios para canjear</div>
            {p.catalog.map((it) => (
              <div key={it.id} className={`li ${it.can ? "listo" : ""}`}>
                <div className="n">{it.cost}</div>
                <div className="grow"><b>{it.title}</b><small>{it.can ? it.desc : `Le faltan ${(it.cost - p.balance).toLocaleString("es-CO")} puntos`}</small></div>
                {it.can && <button className="btn slim" onClick={() => setConfirm({ id: it.id, title: it.title, cost: it.cost })}>Canjear</button>}
              </div>
            ))}
          </div>

          <div className="block">
            <div className="lbl">Su historial</div>
            <div className="hist">{p.history.slice(0, 8).map((h, i) => (
              <div key={i}><span>{fechaCorta(h.at)}</span><span>{h.concept}{h.staff ? ` · ${h.staff}` : ""} · {h.points > 0 ? "+" : ""}{h.points}</span></div>
            ))}</div>
          </div>
          <button className="btn ghost" onClick={() => { setCard(null); setResult(null); setErr(""); }}>Siguiente paciente</button>
        </div>
      )}

      <section className="block">
        <div className="lbl">Movimientos de hoy</div>
        {recent.length === 0 && <p className="muted small">Todavía no hay movimientos en este turno.</p>}
        <table className="tbl"><tbody>
          {recent.map((r, i) => (
            <tr key={i}><td>{hora(r.at)}</td><td>{r.name}<div className="muted tiny">{r.concept}</div></td>
              <td>{r.kind === "compra" ? cop(r.amount) : "Canje"}</td><td>{r.points > 0 ? "+" : ""}{r.points}</td><td className="muted">{r.staff}</td></tr>
          ))}
        </tbody></table>
      </section>

      <Modal open={!!confirm} onClose={() => setConfirm(null)}>
        <div className="title-lg">¿Canjear {confirm?.title}?</div>
        <p className="muted small" style={{ margin: "8px 0" }}>Se le descuentan {confirm?.cost} puntos y queda registrado a nombre de la sede {sess.name}.</p>
        <button className="btn" disabled={busy} onClick={() => confirm && redeem(confirm.id)}>Sí, canjear</button>
        <button className="btn ghost" onClick={() => setConfirm(null)}>Cancelar</button>
      </Modal>

      {scan && <Scanner onClose={() => setScan(false)} onCode={(code) => { setScan(false); lookup(code); }} />}
    </div>
  );
}
