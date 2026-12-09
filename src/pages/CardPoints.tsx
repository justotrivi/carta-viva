import { useState } from "react";
import { clearToken, rpc, type Card, type Tenant } from "../lib/api";
import { cop, fecha, fechaCorta } from "../lib/format";
import { BySocial, Logo, Modal } from "../components/ui";
import { QrModal } from "./CardPage";

export const backHref = (t: Tenant) =>
  t.config.home_url ? (location.hostname.startsWith("carta-viva") || location.hostname === "localhost" ? t.config.home_url : "/") : `/${t.slug}`;

// Tarjeta de un programa de puntos (GLOW POINTS)
export default function PointsCardView({ t, card, token, help, setHelp }: { t: Tenant; card: Card; token: string; help: boolean; setHelp: (v: boolean) => void }) {
  const p = card.points!;
  const [qr, setQr] = useState(false);
  const [leave, setLeave] = useState(false);
  const c = t.config;
  const link = `${location.origin}/${t.slug}/t/${token}`;
  const pct = p.next ? Math.min(100, Math.round(((p.earned_window - (p.level?.min ?? 0)) / (p.next.min - (p.level?.min ?? 0))) * 100)) : 100;
  const first = card.name.split(" ")[0];
  const KIND: Record<string, string> = { bienvenida: "Bienvenida", compra: "Tratamiento", canje: "Canje", ajuste: "Ajuste" };

  return (
    <div className="page narrow">
      <div className="top-nav"><a href={backHref(t)} className="link">← Carta</a><span className="lbl">{card.code}</span></div>
      <div className="center" style={{ margin: "4px 0 22px" }}><Logo tenant={t} size="sm" /></div>

      <div className="row-between"><div className="lbl">Hola, {first}</div><div className="lbl">Nivel {p.level?.name}</div></div>

      <div className="card" style={p.level?.color ? { borderColor: p.level.color } : undefined}>
        <div className="row-between">
          <div><div className="lbl tiny">{t.name}</div><div className="title-lg">{c.card_name}</div></div>
          <div className="right"><div className="big-num">{p.balance.toLocaleString("es-CO")}</div><div className="lbl tiny">puntos</div></div>
        </div>
        <div className="lbl tiny" style={{ marginTop: 10 }}>
          {p.next ? `Te faltan ${(p.next.min - p.earned_window).toLocaleString("es-CO")} puntos para ${p.next.name}` : `Estás en el nivel más alto: ${p.level?.name}`}
        </div>
        <div className="bar"><i style={{ width: `${pct}%`, background: p.next?.color || p.level?.color }} /></div>
      </div>

      <button className="btn" onClick={() => setQr(true)}>Mostrar mi código en recepción</button>
      <p className="center muted small" style={{ marginTop: 8 }}>Ganas 1 punto por cada {cop(p.per)} que pagues en tus tratamientos.</p>

      <section className="block">
        <div className="lbl">Canjea tus puntos</div>
        {p.catalog.map((it) => (
          <div key={it.id} className={`li ${it.can ? "listo" : ""}`}>
            <div className="n">{it.cost}</div>
            <div className="grow"><b>{it.title}</b>{it.can && <span className="tag inv">Disponible</span>}
              <small>{it.can ? "Pídelo en recepción en tu próxima cita." : `Te faltan ${(it.cost - p.balance).toLocaleString("es-CO")} puntos. ${it.desc ?? ""}`}</small></div>
          </div>
        ))}
      </section>

      <section className="block">
        <div className="lbl">Niveles · {p.earned_window.toLocaleString("es-CO")} puntos ganados este año</div>
        <div className="tiers">
          {p.levels.map((lv) => (
            <div key={lv.name} className={`tier ${p.level?.name === lv.name ? "cur" : ""}`}>
              <div className="lbl tiny">{lv.min === 0 ? "Al unirte" : `Desde ${lv.min} puntos`}{p.level?.name === lv.name ? " · tú" : ""}</div>
              <div className="title-md" style={lv.color ? { color: lv.color } : undefined}>{lv.name}</div>
              {lv.benefits && lv.benefits.length > 0 && <ul>{lv.benefits.map((b) => <li key={b}>{b}</li>)}</ul>}
            </div>
          ))}
        </div>
        <p className="muted small" style={{ marginTop: 10 }}>Los beneficios de cada nivel te los cuenta el equipo en tu cita. El nivel se calcula con los puntos que ganas en los últimos 12 meses.</p>
      </section>

      <section className="block">
        <div className="lbl">Tu historial</div>
        <div className="hist">
          {p.history.map((h, i) => (
            <div key={i}><span>{fechaCorta(h.at)}</span><span>{KIND[h.kind]}{h.concept && h.kind !== "bienvenida" ? `: ${h.concept}` : ""} · {h.points > 0 ? "+" : ""}{h.points}</span></div>
          ))}
        </div>
        <p className="muted small" style={{ marginTop: 8 }}>Miembro desde el {fecha(card.created_at)}.</p>
      </section>

      <section className="block center">
        <button className="btn ghost" onClick={() => setHelp(true)}>Guardar mi tarjeta</button>
        <a className="btn ghost" href={`https://wa.me/57${card.phone}?text=${encodeURIComponent(`Mi tarjeta ${c.card_name} de ${t.name}: ${link}`)}`} target="_blank" rel="noreferrer">Enviármela por WhatsApp</a>
        <button className="link muted small" style={{ marginTop: 18 }} onClick={() => setLeave(true)}>Salir del programa</button>
      </section>
      <BySocial />

      <QrModal open={qr} onClose={() => setQr(false)} token={token} code={card.code} who="en recepción" />

      <Modal open={help} onClose={() => setHelp(false)}>
        <div className="lbl">Bienvenida, {first}</div>
        <div className="title-lg" style={{ margin: "6px 0 12px" }}>Ya tienes {p.balance} puntos</div>
        <p className="small">Guarda tu tarjeta para tenerla a la mano:</p>
        <p className="small"><b>iPhone:</b> en Safari toca Compartir y luego “Agregar a inicio”.</p>
        <p className="small"><b>Android:</b> en Chrome toca los tres puntos y luego “Agregar a la pantalla principal”.</p>
        <button className="btn" onClick={() => setHelp(false)}>Entendido</button>
      </Modal>

      <Modal open={leave} onClose={() => setLeave(false)}>
        <div className="title-lg">¿Salir del programa?</div>
        <p className="small muted" style={{ margin: "10px 0" }}>Se borran tus datos y tus puntos. No se puede deshacer.</p>
        <button className="btn" onClick={async () => { await rpc("leave_program", { p_token: token }); clearToken(t.slug); location.href = backHref(t); }}>Sí, borrar mis datos</button>
        <button className="btn ghost" onClick={() => setLeave(false)}>Cancelar</button>
      </Modal>
    </div>
  );
}
