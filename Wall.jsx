import { useEffect, useRef, useState } from "react";
import { addNote, list, settings, useDb } from "../services/db";
import { CATEGORIES } from "../data/content";
import NoteCard from "../components/NoteCard";
import { Chips, Empty, Field, Title, useUi } from "../components/ui";

const BLOCKED = /(https?:|www\.|@\w|\d[\d\s-]{7,}\d|\S+@\S+\.\w|\b(fuck\w*|bitch\w*|chutiya|madarchod|bhenchod|randi)\b)/i;

export default function Wall() {
  useDb();
  const { toast, open } = useUi();
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("New");
  const [text, setText] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [share, setShare] = useState(false);
  const last = useRef(0);
  const approved = list("notes").filter((n) => n.status === "approved");
  const shown = approved.filter((n) => filter === "All" || n.category === filter).sort((a, b) => (sort === "Loved" ? b.likes - a.likes : b.at - a.at));
  const featured = approved.find((n) => n.id === settings().featured);
  const write = () => document.getElementById("write")?.scrollIntoView({ behavior: "smooth" });
  useEffect(() => { document.title = "Feelings Wall · KAVÉ"; return () => { document.title = "KAVÉ Café - More than coffee"; }; }, []);

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    if (BLOCKED.test(text)) return toast("Please remove links, handles, numbers or abusive words.");
    if (Date.now() - last.current < 30000) return toast("Give it half a minute before the next note.");
    last.current = Date.now();
    addNote({ category, text: text.trim(), share });
    setText("");
    toast("Your note is with us. It appears after approval.");
  };

  return (
    <section className="wrap block">
      <Title hand="No names. No faces." sub="Say the thing you have been carrying.">The Little Feelings Wall</Title>
      <div className="row center">
        <button className="btn" onClick={write}>Write your heart out</button>
        <button className="btn ghost" onClick={() => approved.length && open(<NoteCard note={approved[Math.floor(Math.random() * approved.length)]} />)}>Surprise me</button>
      </div>
      {featured && <div className="featured"><p className="hand">★ Story of the day</p><NoteCard note={featured} /></div>}
      <Chips options={["All", ...CATEGORIES]} value={filter} onChange={setFilter} />
      <Chips options={["New", "Loved"]} value={sort} onChange={setSort} />
      {shown.length
        ? <div className="masonry">{shown.map((n, i) => <NoteCard key={n.id} note={n} tilt={(i % 3) - 1} />)}</div>
        : <Empty icon="💌">No notes here yet. Yours could be the first.</Empty>}
      <form id="write" className="card form narrow" onSubmit={submit}>
        <h3 className="wide">Write your heart out</h3>
        <Field label={`What is on your heart? (${text.length}/280)`} wide><textarea rows="4" maxLength="280" required value={text} onChange={(e) => setText(e.target.value)} /></Field>
        <Field label="Category"><select value={category} onChange={(e) => setCategory(e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <label className="check"><input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} />Others may share this as a story card</label>
        <p className="mute wide">We read every note before it goes up. Please leave out names and phone numbers. If you are in danger or thinking of hurting yourself, call Tele-MANAS on 14416 (free, India) or someone you trust right now.</p>
        <button className="btn wide">Post anonymously</button>
      </form>
    </section>
  );
}
