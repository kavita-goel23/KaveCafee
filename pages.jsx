import { useState } from "react";
import { add, currentUser, deleteItem, exportData, list, menu, register, remove, removeUser, resetAll, saveItem, saveSettings, setOrderStatus, settings, update, users } from "../services/db";
import { MOODS } from "../data/content";
import { download, resizePhoto } from "../utils/canvas";
import { DrinkArt } from "../components/art";
import { Chips, Empty, Field, rs, useUi } from "../components/ui";

export function Overview() {
  const orders = list("orders"), notes = list("notes");
  const revenue = orders.filter((o) => o.status === "served").reduce((s, o) => s + o.total, 0);
  const stats = [["Orders", orders.length], ["Served sales", rs(revenue)], ["Notes waiting", notes.filter((n) => n.status === "pending").length], ["Reported notes", notes.filter((n) => n.reports).length]];
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(Date.now() - (6 - i) * 864e5); return { label: d.toLocaleDateString("en-IN", { weekday: "short" }), n: orders.filter((o) => new Date(o.at).toDateString() === d.toDateString()).length }; });
  const max = Math.max(1, ...days.map((d) => d.n));
  return (
    <>
      <div className="grid four">{stats.map(([l, v]) => <div key={l} className="card stat"><span className="mute">{l}</span><strong>{v}</strong></div>)}</div>
      <div className="card"><h3>Orders in the last 7 days</h3>
        <div className="bars">{days.map((d) => <div key={d.label}><b>{d.n}</b><i style={{ height: (d.n / max) * 120 + 4 }} /><span>{d.label}</span></div>)}</div>
      </div>
    </>
  );
}

export function Orders() {
  const orders = list("orders");
  if (!orders.length) return <Empty icon="🧾">No orders yet.</Empty>;
  return (
    <div className="grid">
      {orders.map((o) => (
        <div className="card" key={o.id}>
          <div className="row between"><h3>{o.name} · {o.table}</h3><span className={"status " + o.status}>{o.status}</span></div>
          {o.lines.map((l) => <div key={l.key}><p>{l.qty} × {l.name}</p><p className="mute">{l.opts}</p></div>)}
          <b>{rs(o.total)}</b>
          {o.status !== "served" && o.status !== "cancelled" && (
            <div className="row">
              <button className="btn sm ghost" onClick={() => setOrderStatus(o, "preparing")}>Preparing</button>
              <button className="btn sm" onClick={() => setOrderStatus(o, "served")}>Served</button>
              <button className="link" onClick={() => setOrderStatus(o, "cancelled")}>Cancel</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

const BLANK = { id: "", n: "", drink: "", desc: "", tags: "", price: 199, mood: "Happy", color: "#a47755", kind: "mug", top: "art", photo: "" };
export function MenuAdmin() {
  const { toast } = useUi();
  const [form, setForm] = useState(BLANK);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const photo = async (e) => {
    const file = e.target.files[0];
    if (file) try { const data = await resizePhoto(file); setForm((f) => ({ ...f, photo: data })); } catch { toast("That image could not be read."); }
  };
  const submit = (e) => {
    e.preventDefault();
    if (!saveItem({ ...form, price: Number(form.price) })) return toast("Storage is full. Use a smaller photo.");
    setForm(BLANK); toast("Menu saved");
  };
  return (
    <>
      <form className="card form" onSubmit={submit}>
        <h3 className="wide">{form.id ? "Edit " + form.n : "Add a new item"}</h3>
        <Field label="Creative name"><input required value={form.n} onChange={set("n")} /></Field>
        <Field label="Coffee"><input required value={form.drink} onChange={set("drink")} /></Field>
        <Field label="Price (₹)"><input type="number" min="0" required value={form.price} onChange={set("price")} /></Field>
        <Field label="Mood"><select value={form.mood} onChange={set("mood")}>{Object.keys(MOODS).map((m) => <option key={m}>{m}</option>)}</select></Field>
        <Field label="Cup style"><select value={form.kind} onChange={set("kind")}>{["mug", "glass", "iced", "espresso", "ice"].map((m) => <option key={m}>{m}</option>)}</select></Field>
        <Field label="Drink colour"><input type="color" value={form.color} onChange={set("color")} /></Field>
        <Field label="Ingredients and flavour" wide><input required value={form.desc} onChange={set("desc")} /></Field>
        <Field label="Mood tags" wide><input required value={form.tags} onChange={set("tags")} placeholder="Sweet • Soft • Healing" /></Field>
        <Field label="Photo (optional)" wide><input type="file" accept="image/*" onChange={photo} /></Field>
        <button className="btn">Save item</button>
        <button type="button" className="btn ghost" onClick={() => setForm(BLANK)}>Clear</button>
      </form>
      <div className="grid">
        {menu().map((i) => (
          <div className="card" key={i.id}>
            <div className="art short"><DrinkArt item={i} /></div>
            <h3>{i.n}</h3><p className="mute">{i.drink} · {rs(i.price)}</p>
            <div className="row">
              <button className="btn sm" onClick={() => { setForm(i); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
              <button className="link" onClick={() => window.confirm(`Delete ${i.n}?`) && deleteItem(i.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function WallAdmin() {
  const [tab, setTab] = useState("Pending");
  const notes = list("notes");
  const featured = settings().featured;
  const shown = notes.filter((n) => (tab === "Pending" ? n.status === "pending" : tab === "Reported" ? n.reports > 0 : n.status === "approved"));
  return (
    <>
      <Chips options={["Pending", "Approved", "Reported"]} value={tab} onChange={setTab} />
      {!shown.length && <Empty icon="✅">Nothing here.</Empty>}
      <div className="grid">
        {shown.map((n) => (
          <div className="card" key={n.id}>
            <div className="row between"><span className="pill">{n.category}</span>{n.reports > 0 && <span className="status cancelled">{n.reports} reports</span>}</div>
            <p>{n.text}</p>
            <div className="row">
              {n.status === "pending" && <button className="btn sm" onClick={() => update("notes", n.id, { status: "approved" })}>Approve</button>}
              {n.status === "approved" && <button className="btn sm ghost" onClick={() => saveSettings({ featured: n.id })}>{featured === n.id ? "★ Featured" : "Feature"}</button>}
              {n.reports > 0 && <button className="btn sm ghost" onClick={() => update("notes", n.id, { reports: 0 })}>Dismiss reports</button>}
              <button className="link" onClick={() => remove("notes", n.id)}>{n.status === "pending" ? "Reject" : "Remove"}</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function ContentAdmin() {
  const { toast } = useUi();
  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    try {
      const src = await resizePhoto(form.photo.files[0]);
      add("gallery", { src, caption: form.caption.value });
      form.reset(); toast("Added to gallery");
    } catch { toast("That image could not be saved."); }
  };
  return (
    <>
      <h3>Customer reviews</h3>
      <div className="grid">
        {list("reviews").map((r) => (
          <div className="card" key={r.id}><p>“{r.text}”</p><span className="mute">{r.name}</span>
            <div className="row">{!r.approved && <button className="btn sm" onClick={() => update("reviews", r.id, { approved: true })}>Approve</button>}<button className="link" onClick={() => remove("reviews", r.id)}>Remove</button></div>
          </div>
        ))}
      </div>
      <h3>Photo gallery</h3>
      <form className="card form" onSubmit={submit}>
        <Field label="Photo"><input name="photo" type="file" accept="image/*" required /></Field>
        <Field label="Caption"><input name="caption" required maxLength="80" /></Field>
        <label className="check wide"><input type="checkbox" required />The customer gave permission</label>
        <button className="btn wide">Add photo</button>
      </form>
      <div className="grid">{list("gallery").map((g) => <figure className="polaroid" key={g.id}><img src={g.src} alt={g.caption} /><figcaption>{g.caption}</figcaption><button className="link" onClick={() => remove("gallery", g.id)}>Remove</button></figure>)}</div>
    </>
  );
}

export function Messages() {
  const msgs = list("messages");
  if (!msgs.length) return <Empty icon="💬">No messages yet.</Empty>;
  return <div className="grid">{msgs.map((m) => <div className="card" key={m.id}><h3>{m.name}</h3><p className="mute">{m.email}</p><p>{m.text}</p><button className="link" onClick={() => remove("messages", m.id)}>Delete</button></div>)}</div>;
}

export function Settings() {
  const { toast } = useUi();
  const s = settings();
  const items = menu();
  const submit = (e) => { e.preventDefault(); saveSettings(Object.fromEntries(new FormData(e.target))); toast("Settings saved"); };
  const pick = (name, label) => <Field label={label}><select name={name} defaultValue={s[name]}><option value="">Automatic</option>{items.map((i) => <option key={i.id} value={i.id}>{i.n}</option>)}</select></Field>;
  const input = (name, label) => <Field label={label}><input name={name} defaultValue={s[name]} /></Field>;
  return (
    <form className="card form" onSubmit={submit}>
      <h3 className="wide">Today's specials</h3>
      {pick("special", "Coffee special")}{pick("cup", "Cup of the day")}{input("quote", "Daily coffee quote")}
      <h3 className="wide">Café details</h3>
      {input("handle", "Instagram handle")}{input("address", "Address")}{input("hours", "Opening hours")}{input("phone", "Phone")}{input("url", "Website link for QR codes")}
      <button className="btn wide">Save</button>
    </form>
  );
}

export function Team() {
  const { toast } = useUi();
  const submit = (e) => {
    e.preventDefault();
    const err = register(Object.fromEntries(new FormData(e.target)), "admin");
    if (err) toast(err); else { e.target.reset(); toast("Staff account added"); }
  };
  return (
    <>
      <form className="card form" onSubmit={submit}>
        <Field label="Name"><input name="name" required /></Field>
        <Field label="Email"><input name="email" type="email" required /></Field>
        <Field label="Password"><input name="password" type="password" required /></Field>
        <button className="btn">Add staff</button>
      </form>
      <div className="grid">{users().filter((u) => u.role !== "customer").map((u) => (
        <div className="card" key={u.id}><h3>{u.name}</h3><p className="mute">{u.email} · {u.role === "superadmin" ? "Owner" : "Staff"}</p>
          {u.role === "admin" && u.id !== currentUser()?.id && <button className="link" onClick={() => window.confirm("Remove this account?") && removeUser(u.id)}>Remove</button>}</div>
      ))}</div>
    </>
  );
}

export function System() {
  return (
    <div className="card stack">
      <p>Download a backup of your data, or clear everything and start fresh.</p>
      <div className="row">
        <button className="btn" onClick={() => download("kave-backup.json", "data:application/json," + encodeURIComponent(exportData()))}>Download backup</button>
        <button className="btn ghost" onClick={() => window.confirm("This deletes all data in this browser. Continue?") && resetAll()}>Reset everything</button>
      </div>
    </div>
  );
}
