// Biblioteca SOCIAL: el lugar donde descansa todo lo de Carta Viva.
// Contratos, propuestas, videos, formularios, manuales, demos y links. Archivos en el bucket privado "recursos".
// Dueños ven todo; el equipo no ve lo marcado "solo dueños" (contratos, plata).
import { useCallback, useEffect, useState } from "react";
import { rpc, supabase } from "../lib/api";
import { Loading, Modal } from "../components/ui";

type R = { id: string; category: string; title: string; description: string; kind: "archivo" | "link"; path: string | null;
  url: string | null; size: number | null; client_id: string | null; client_name: string | null; owners_only: boolean; created_at: string };

export const CATS: Record<string, string> = {
  contratos: "Contratos", propuestas: "Propuestas", videos: "Videos explicativos", formularios: "Formularios",
  manuales: "Manuales y guías", demos: "Apps, demos y links", marca: "Marca SOCIAL", otros: "Otros",
};
const ICON: Record<string, string> = { pdf: "PDF", mp4: "VIDEO", mov: "VIDEO", jpg: "IMG", jpeg: "IMG", png: "IMG", docx: "DOC", xlsx: "XLS", zip: "ZIP" };
const peso = (b: number | null) => (!b ? "" : b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);
const ext = (p: string | null) => (p || "").split(".").pop()?.toLowerCase() || "";

export default function Biblioteca({ dueno }: { dueno: boolean }) {
  const [list, setList] = useState<R[] | null>(null);
  const [clients, setClients] = useState<{ id: string; name: string }[]>([]);
  useEffect(() => { rpc<any>("center_overview").then((o) => setClients((o?.clients || []).map((c: any) => ({ id: c.id, name: c.name })))).catch(() => {}); }, []);
  const [cat, setCat] = useState("");
  const [nAcc, setNAcc] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const [nuevo, setNuevo] = useState(false);
  const [ok, setOk] = useState("");
  const load = useCallback(() => rpc<R[]>("center_resources").then(setList).catch(() => setList([])), []);
  useEffect(() => { load(); rpc<any[]>("center_access").then((a) => setNAcc(a.length)).catch(() => setNAcc(0)); }, [load]);
  if (!list) return <Loading />;

  const abrir = async (r: R, descargar = false) => {
    if (r.kind === "link") return window.open(r.url!, "_blank");
    const { data } = await supabase.storage.from("recursos").createSignedUrl(r.path!, 3600, descargar ? { download: r.path!.split("/").pop() } : undefined);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  };
  const compartir = async (r: R) => {
    let u = r.url;
    if (r.kind === "archivo") { const { data } = await supabase.storage.from("recursos").createSignedUrl(r.path!, 7 * 86400); u = data?.signedUrl || null; }
    if (!u) return;
    await navigator.clipboard.writeText(u);
    setOk(r.kind === "archivo" ? "Link copiado. Sirve por 7 días." : "Link copiado.");
    setTimeout(() => setOk(""), 3000);
  };
  const borrar = async (r: R) => {
    if (!confirm(`¿Borrar "${r.title}" de la biblioteca? No se puede deshacer.`)) return;
    const path = await rpc<string | null>("center_delete_resource", { p_id: r.id });
    if (path) await supabase.storage.from("recursos").remove([path]);
    load();
  };

  const t = q.trim().toLowerCase();
  const vis = list.filter((r) => (!cat || r.category === cat) && (!t || `${r.title} ${r.description} ${r.client_name || ""}`.toLowerCase().includes(t)));
  const cats = Object.keys(CATS).filter((k) => vis.some((r) => r.category === k));

  return (
    <div className="centro biblio">
      <div className="centro-top">
        <div><h2 className="title-xl">Biblioteca</h2><p className="muted">Todo lo de Carta Viva en un solo lugar: contratos, propuestas, videos, formularios, manuales y demos.{dueno ? "" : " Los contratos los ven solo los dueños."}</p></div>
        <button className="btn slim" onClick={() => setNuevo(true)}>+ Agregar</button>
      </div>
      <div className="biblio-bar">
        <input placeholder="Buscar: contrato, Mayra, video, hotel…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="seg centro-seg">{["", ...Object.keys(CATS)].filter((k) => !k || list.some((r) => r.category === k)).map((k) =>
        <button key={k} className={cat === k ? "on" : ""} onClick={() => setCat(k)}>{k ? CATS[k] : "Todo"} <span className="muted">{(k ? list.filter((r) => r.category === k) : list).length}</span></button>)}
        <button className={cat === "accesos" ? "on" : ""} onClick={() => setCat("accesos")}>Accesos y software <span className="muted">{nAcc ?? ""}</span></button></div>
      {ok && <div className="alta-toast">{ok}</div>}

      {cat === "accesos" ? <Accesos dueno={dueno} clients={clients} q={t} /> : <>
      {cats.map((k) => (
        <section key={k} className="biblio-sec">
          <div className="lbl">{CATS[k]}</div>
          <div className="biblio-grid">
            {vis.filter((r) => r.category === k).map((r) => (
              <div key={r.id} className="bitem">
                <div className="bitem-ic">{r.kind === "link" ? "LINK" : ICON[ext(r.path)] || "ARCHIVO"}</div>
                <div className="grow">
                  <div className="bitem-t">{r.title}</div>
                  {r.description && <div className="muted small">{r.description}</div>}
                  <div className="bitem-meta">
                    {r.client_name && <span className="chip-s">{r.client_name}</span>}
                    {r.owners_only && <span className="chip-s acc">Solo dueños</span>}
                    {r.kind === "archivo" && <span className="muted">{peso(r.size)}</span>}
                  </div>
                  <div className="bitem-act">
                    <button onClick={() => abrir(r)}>Abrir</button>
                    {r.kind === "archivo" && <button onClick={() => abrir(r, true)}>Descargar</button>}
                    <button onClick={() => compartir(r)}>Copiar link</button>
                    {dueno && <button className="del" onClick={() => borrar(r)}>Borrar</button>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
      {!vis.length && <div className="empty">No hay nada con ese filtro.</div>}
      </>}

      <Modal open={nuevo} onClose={() => setNuevo(false)}>{nuevo && <Nuevo dueno={dueno} clients={clients} onDone={() => { setNuevo(false); load(); }} />}</Modal>
    </div>
  );
}

function Nuevo({ dueno, clients, onDone }: { dueno: boolean; clients: { id: string; name: string }[]; onDone: () => void }) {
  const [f, setF] = useState<any>({ category: "propuestas", title: "", description: "", kind: "archivo", url: "", client_id: "", owners_only: false });
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const s = (k: string) => (e: any) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  return (
    <form className="form" onSubmit={async (e) => {
      e.preventDefault(); setMsg("");
      if (!f.title.trim()) return setMsg("Ponle un nombre.");
      setBusy(true);
      try {
        let path = "", size = "";
        if (f.kind === "archivo") {
          if (!file) throw new Error("Escoge el archivo.");
          if (file.size > 50 * 1048576) throw new Error("Máximo 50 MB. Para algo más pesado, agrégalo como link de Drive.");
          const safe = file.name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w.-]+/g, "_");
          path = `${f.category}/${Date.now()}-${safe}`; size = String(file.size);
          const { error } = await supabase.storage.from("recursos").upload(path, file, { contentType: file.type || undefined });
          if (error) throw new Error(error.message);
        } else if (!/^https?:\/\//.test(f.url)) throw new Error("Pega un link que empiece por https://");
        await rpc("center_save_resource", { p: { ...f, path, size, url: f.kind === "link" ? f.url : "" } });
        onDone();
      } catch (err: any) { setMsg(err.message); } finally { setBusy(false); }
    }}>
      <div className="title-lg">Agregar a la biblioteca</div>
      <div className="seg">{(["archivo", "link"] as const).map((k) => <button type="button" key={k} className={f.kind === k ? "on" : ""} onClick={() => setF({ ...f, kind: k })}>{k === "archivo" ? "Subir archivo" : "Guardar link"}</button>)}</div>
      {f.kind === "archivo"
        ? <label className="field"><span className="lbl tiny">Archivo (PDF, video, imagen… hasta 50 MB)</span><input type="file" onChange={(e) => { const x = e.target.files?.[0] || null; setFile(x); if (x && !f.title) setF({ ...f, title: x.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ") }); }} /></label>
        : <label className="field"><span className="lbl tiny">Link</span><input value={f.url} onChange={s("url")} placeholder="https://" /></label>}
      <label className="field"><span className="lbl tiny">Nombre</span><input value={f.title} onChange={s("title")} /></label>
      <label className="field"><span className="lbl tiny">Para qué sirve (opcional)</span><input value={f.description} onChange={s("description")} /></label>
      <div className="row3">
        <label className="field"><span className="lbl tiny">Categoría</span><select value={f.category} onChange={s("category")}>{Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="field"><span className="lbl tiny">Cliente (opcional)</span><select value={f.client_id} onChange={s("client_id")}><option value="">General</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      </div>
      {dueno && <label className="check"><input type="checkbox" checked={f.owners_only} onChange={s("owners_only")} /> Solo lo ven los dueños (contratos, precios, plata)</label>}
      {msg && <div className="msg">{msg}</div>}
      <button className="btn" disabled={busy}>{busy ? "Subiendo…" : "Guardar"}</button>
    </form>
  );
}

type A = { id: string; service: string; purpose: string; login_url: string; account: string; who: string; secret_at: string; plan: string;
  status: string; client_id: string | null; client_name: string | null; notes: string; owners_only: boolean };
const EST: Record<string, string> = { activo: "Activo", por_configurar: "Por configurar", pausado: "Pausado" };

function Accesos({ dueno, clients, q }: { dueno: boolean; clients: { id: string; name: string }[]; q: string }) {
  const [list, setList] = useState<A[] | null>(null);
  const [ed, setEd] = useState<A | "nuevo" | null>(null);
  const load = useCallback(() => rpc<A[]>("center_access").then(setList).catch(() => setList([])), []);
  useEffect(() => { load(); }, [load]);
  if (!list) return <Loading />;
  const vis = list.filter((a) => !q || `${a.service} ${a.purpose} ${a.account} ${a.client_name || ""}`.toLowerCase().includes(q));
  const grupos: [string, A[]][] = [["Software de SOCIAL", vis.filter((a) => !a.client_id)],
    ...clients.map((c) => [c.name, vis.filter((a) => a.client_id === c.id)] as [string, A[]])].filter(([, l]) => l.length) as [string, A[]][];
  return (
    <>
      <div className="box acc-aviso"><b>Aquí no van contraseñas.</b> Cada software queda con su link de entrada, la cuenta dueña y quién tiene acceso. Las claves viven en Bitwarden y cada persona entra con su propia cuenta. A los clientes nunca se les pide la clave: que inviten a SOCIAL como administrador.</div>
      {dueno && <div><button className="btn slim" onClick={() => setEd("nuevo")}>+ Software o acceso</button></div>}
      {grupos.map(([g, l]) => (
        <section key={g} className="biblio-sec">
          <div className="lbl">{g}</div>
          <div className="biblio-grid">
            {l.map((a) => (
              <div key={a.id} className="bitem acc">
                <div className="grow">
                  <div className="ccard-h"><div className="bitem-t">{a.service}</div><span className={"chip-s" + (a.status === "por_configurar" ? " acc" : "")}>{EST[a.status]}</span></div>
                  {a.purpose && <div className="muted small">{a.purpose}</div>}
                  <dl className="acc-dl">
                    {a.account && <><dt>Cuenta</dt><dd>{a.account}</dd></>}
                    {a.who && <><dt>Quién entra</dt><dd>{a.who}</dd></>}
                    <dt>Clave</dt><dd>{a.secret_at}</dd>
                    {a.plan && <><dt>Plan</dt><dd>{a.plan}</dd></>}
                    {a.notes && <><dt>Nota</dt><dd>{a.notes}</dd></>}
                  </dl>
                  <div className="bitem-act">
                    {a.login_url && <button onClick={() => window.open(a.login_url, "_blank")}>Entrar</button>}
                    {dueno && <button onClick={() => setEd(a)}>Editar</button>}
                    {a.owners_only && <span className="chip-s acc">Solo dueños</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
      {!grupos.length && <div className="empty">No hay accesos con ese filtro.</div>}
      <Modal open={!!ed} onClose={() => setEd(null)}>{ed && <AccForm a={ed === "nuevo" ? null : ed} clients={clients} onDone={() => { setEd(null); load(); }} />}</Modal>
    </>
  );
}

function AccForm({ a, clients, onDone }: { a: A | null; clients: { id: string; name: string }[]; onDone: () => void }) {
  const [f, setF] = useState<any>(a ? { ...a, client_id: a.client_id || "" } : { service: "", purpose: "", login_url: "", account: "", who: "", secret_at: "Bitwarden · bóveda SOCIAL", plan: "", status: "activo", client_id: "", notes: "", owners_only: false });
  const [msg, setMsg] = useState("");
  const s = (k: string) => (e: any) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const fld = (l: string, k: string, ph = "") => <label className="field"><span className="lbl tiny">{l}</span><input value={f[k] ?? ""} onChange={s(k)} placeholder={ph} /></label>;
  const save = async (extra: any = {}) => {
    setMsg("");
    if (!f.service.trim()) return setMsg("Ponle el nombre del software.");
    try { await rpc("center_save_access", { p: { ...f, ...extra } }); onDone(); }
    catch (e: any) { setMsg(e.message.includes("NO_GUARDES_CLAVES") ? "Parece que escribiste una contraseña. Guárdala en Bitwarden, no aquí." : e.message); }
  };
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <div className="title-lg">{a ? a.service : "Nuevo software o acceso"}</div>
      <div className="msg">Nunca escribas contraseñas aquí. Solo dónde se entra, con qué cuenta y quién tiene acceso.</div>
      {fld("Software", "service", "Ej.: Meta Business, Canva, dominio")}
      {fld("Para qué sirve", "purpose")}
      {fld("Link para entrar", "login_url", "https://")}
      <div className="row3">{fld("Cuenta dueña (correo o usuario)", "account")}{fld("Quién entra", "who", "Nombres")}</div>
      <div className="row3">{fld("Dónde está la clave", "secret_at")}{fld("Plan o costo", "plan")}</div>
      <div className="row3">
        <label className="field"><span className="lbl tiny">Estado</span><select value={f.status} onChange={s("status")}>{Object.entries(EST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="field"><span className="lbl tiny">Cliente</span><select value={f.client_id} onChange={s("client_id")}><option value="">De SOCIAL</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      </div>
      {fld("Nota", "notes")}
      <label className="check"><input type="checkbox" checked={f.owners_only} onChange={s("owners_only")} /> Solo lo ven los dueños</label>
      {msg && <div className="msg">{msg}</div>}
      <button className="btn">Guardar</button>
      {a && <button type="button" className="btn ghost" onClick={() => confirm("¿Archivar este acceso? Deja de aparecer en la lista.") && save({ archived: true })}>Archivar</button>}
    </form>
  );
}
