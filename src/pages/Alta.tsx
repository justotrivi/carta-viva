// Formulario de alta para el cliente: /alta/:token. Sin cuenta, guarda por partes y sube archivos a su carpeta privada.
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { rpc, supabase } from "../lib/api";
import { ALTA, faltantes, visible, type Field } from "../lib/alta";
import { socialTheme } from "../lib/theme";
import { Loading, SocialIcon, SocialMark } from "../components/ui";

type FileRow = { field: string; path: string; name: string; size: number };
type State = { client: string; sector: string; status: string; data: Record<string, any>; files: FileRow[] };
const mb = (n: number) => (n / 1048576).toFixed(n > 10485760 ? 0 : 1) + " MB";

export default function Alta() {
  const { token = "" } = useParams();
  const [st, setSt] = useState<State | null | undefined>(undefined);
  const [data, setData] = useState<Record<string, any>>({});
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState("");
  const [sent, setSent] = useState(false);
  const dirty = useRef<Record<string, any>>({});

  useEffect(() => {
    socialTheme(); document.title = "Formulario de alta · Carta Viva";
    rpc<State | null>("onboarding_get", { p_token: token }).then((r) => {
      setSt(r); if (r) { setData({ sector: r.sector, ...r.data }); if (!r.data?.sector && r.sector) dirty.current.sector = r.sector; setSent(r.status === "recibido"); }
    }).catch(() => setSt(null));
  }, [token]);

  const sector = data.sector as string | undefined;
  const secs = useMemo(() => ALTA.filter((s) => visible(s, sector)), [sector]);
  if (st === undefined) return <Loading />;
  if (st === null) return <div className="alta"><SocialMark /><h1 className="title-xl">Este link no existe</h1><p className="muted">Pídele a SOCIAL un link nuevo por WhatsApp.</p></div>;

  const set = (id: string, v: any) => { setData((d) => ({ ...d, [id]: v })); dirty.current[id] = v; };
  async function save(submit = false) {
    if (!Object.keys(dirty.current).length && !submit) return true;
    setSaving("Guardando…");
    const r = await rpc("onboarding_save", { p_token: token, p_data: dirty.current, p_submit: submit }).catch((e) => ({ ok: false, error: e.message }));
    if (r.ok) { dirty.current = {}; setSaving("Guardado ✓"); setTimeout(() => setSaving(""), 1500); return true; }
    setSaving(r.error || "No se pudo guardar. Revisa tu conexión."); return false;
  }
  const go = async (n: number) => { if (await save()) { setStep(n); window.scrollTo({ top: 0 }); } };
  const total = secs.length + 1, isEnd = step >= secs.length;
  const missing = faltantes(data, st.files, sector);

  if (sent && isEnd) return (
    <div className="alta"><SocialMark small />
      <div className="alta-done"><SocialIcon size={64} /><h1 className="title-xl">¡Recibido, gracias!</h1>
        <p className="muted">Ya tenemos todo para montar la app de <b>{data.nombre_comercial || st.client}</b>. Te escribimos por WhatsApp para los siguientes pasos.</p>
        <button className="btn ghost" onClick={() => setStep(0)}>Revisar o agregar algo</button></div></div>);

  return (
    <div className="alta">
      <header className="alta-head"><SocialMark small /><div className="lbl">Formulario de alta · Carta Viva</div></header>
      {step === 0 && <div className="alta-hero"><h1 className="title-xl">Hola, {st.client}</h1>
        <p className="muted">Esto es todo lo que necesitamos para montar tu app definitiva. Puedes llenarlo por partes: cada vez que pasas de sección se guarda solo y puedes volver con el mismo link.</p>
        <p className="muted small">Nunca te vamos a pedir contraseñas.</p></div>}
      <div className="alta-prog"><i style={{ width: `${Math.round(((step + (isEnd ? 1 : 0)) / total) * 100)}%` }} /></div>
      <div className="alta-steps">{secs.map((s, i) => <button key={s.id} className={i === step ? "on" : ""} onClick={() => go(i)}>{i + 1}. {s.title}</button>)}
        <button className={isEnd ? "on" : ""} onClick={() => go(secs.length)}>Enviar</button></div>

      {!isEnd ? (() => { const s = secs[step]; return (
        <section className="alta-sec"><div className="k">Paso {step + 1} de {total}</div><h2 className="title-lg">{s.title}</h2><p className="muted">{s.intro}</p>
          {s.fields.filter((f) => visible(f, sector)).map((f) => <Input key={f.id} f={f} v={data[f.id]} set={set} token={token} files={st.files.filter((x) => x.field === f.id)}
            onFiles={(fs) => setSt({ ...st, files: fs(st.files) })} />)}
          <div className="alta-nav">{step > 0 && <button className="btn ghost" onClick={() => go(step - 1)}>Atrás</button>}
            <button className="btn" onClick={() => go(step + 1)}>Guardar y seguir</button></div>
        </section>); })() : (
        <section className="alta-sec"><div className="k">Último paso</div><h2 className="title-lg">Revisar y enviar</h2>
          {missing.length ? <><p className="muted">Te falta esto para poder enviarlo:</p>
            <ul className="alta-miss">{missing.map((m) => <li key={m.sec + m.label}><b>{m.sec}:</b> {m.label}</li>)}</ul>
            <p className="muted small">Lo que ya llenaste quedó guardado. Puedes volver cuando quieras con el mismo link.</p></>
            : <p className="muted">Todo listo. Al enviar, el equipo de SOCIAL recibe tu información y empieza el montaje.</p>}
          <button className="btn" disabled={missing.length > 0} onClick={async () => { if (await save(true)) setSent(true); }}>Enviar a SOCIAL</button>
          {sent && <p className="muted small center">Ya lo habías enviado. Si cambiaste algo, envíalo otra vez.</p>}
        </section>)}
      {saving && <div className="alta-toast">{saving}</div>}
      <div className="by-social">Carta Viva · by <SocialIcon size={13} /> <b>social<i>.</i></b></div>
    </div>
  );
}

function Input({ f, v, set, token, files, onFiles }: { f: Field; v: any; set: (id: string, v: any) => void; token: string; files: FileRow[]; onFiles: (fn: (a: FileRow[]) => FileRow[]) => void }) {
  const [up, setUp] = useState("");
  const lab = <span className="lbl tiny">{f.label}{f.req && <em> *</em>}</span>;
  const help = f.help && <span className="alta-help">{f.help}</span>;
  if (f.type === "check") return <label className="check alta-check"><input type="checkbox" checked={v === true} onChange={(e) => set(f.id, e.target.checked)} /><span>{f.label}{f.req && <em> *</em>}</span></label>;
  if (f.type === "select") return <label className="field">{lab}<select value={v ?? ""} onChange={(e) => set(f.id, e.target.value)}><option value="">Elige…</option>{f.opts!.map((o) => <option key={o}>{o}</option>)}</select>{help}</label>;
  if (f.type === "multi") { const arr: string[] = Array.isArray(v) ? v : []; return <div className="field">{lab}<div className="alta-chips">{f.opts!.map((o) =>
    <button type="button" key={o} className={arr.includes(o) ? "on" : ""} onClick={() => set(f.id, arr.includes(o) ? arr.filter((x) => x !== o) : [...arr, o])}>{o}</button>)}</div>{help}</div>; }
  if (f.type === "textarea") return <label className="field">{lab}<textarea rows={5} value={v ?? ""} placeholder={f.ph} onChange={(e) => set(f.id, e.target.value)} />{help}</label>;
  if (f.type === "file") return (
    <div className="field">{lab}{help}
      <label className="alta-drop"><input type="file" multiple={f.multiple} accept={f.accept} onChange={async (e) => {
        const list = Array.from(e.target.files || []); e.target.value = "";
        for (const [i, file] of list.entries()) {
          if (file.size > 52428800) { setUp(`${file.name} pesa ${mb(file.size)}: súbelo a Drive y pega el link en Fotos y videos.`); continue; }
          setUp(`Subiendo ${i + 1} de ${list.length}: ${file.name}`);
          const safe = file.name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w.-]+/g, "-").slice(-80);
          const path = `${token}/${f.id}/${Date.now()}-${safe}`;
          const { error } = await supabase.storage.from("onboarding").upload(path, file, { contentType: file.type || undefined, upsert: false });
          if (error) { setUp(`No se pudo subir ${file.name}. Intenta de nuevo.`); continue; }
          const r = await rpc("onboarding_add_file", { p_token: token, p_field: f.id, p_path: path, p_name: file.name, p_size: file.size });
          if (r.ok) onFiles((a) => [...a, { field: f.id, path, name: file.name, size: file.size }]); else setUp(r.error);
        }
        setUp((u) => (u.startsWith("Subiendo") ? "" : u));
      }} /><span>+ Subir {f.multiple ? "archivos" : "archivo"}</span></label>
      {up && <span className="alta-help">{up}</span>}
      {files.length > 0 && <ul className="alta-files">{files.map((x) => <li key={x.path}><span>{x.name} · {mb(x.size)}</span>
        <button type="button" className="link small muted" onClick={async () => { await rpc("onboarding_remove_file", { p_token: token, p_path: x.path }); onFiles((a) => a.filter((y) => y.path !== x.path)); }}>Quitar</button></li>)}</ul>}
    </div>);
  return <label className="field">{lab}<input type={f.type || "text"} value={v ?? ""} placeholder={f.ph} onChange={(e) => set(f.id, e.target.value)} />{help}</label>;
}
