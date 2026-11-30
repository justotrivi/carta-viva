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
  const [q, setQ] = useState("");
  const [nuevo, setNuevo] = useState(false);
  const [ok, setOk] = useState("");
  const load = useCallback(() => rpc<R[]>("center_resources").then(setList).catch(() => setList([])), []);
  useEffect(() => { load(); }, [load]);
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
        <button key={k} className={cat === k ? "on" : ""} onClick={() => setCat(k)}>{k ? CATS[k] : "Todo"} <span className="muted">{(k ? list.filter((r) => r.category === k) : list).length}</span></button>)}</div>
      {ok && <div className="alta-toast">{ok}</div>}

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
