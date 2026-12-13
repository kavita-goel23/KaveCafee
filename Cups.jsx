import { useEffect, useRef, useState } from "react";
import { menu, settings, useDb } from "../services/db";
import { MOODS, QUOTES } from "../data/content";
import { drawCup, download, siteUrl } from "../utils/canvas";
import { Chips, Field, Title } from "../components/ui";

const COLLECTIONS = ["Daily Mood Cup", "Funny Cup", "Little Love Cup"];

export default function Cups() {
  useDb();
  const items = menu();
  const s = settings();
  const [collection, setCollection] = useState(COLLECTIONS[0]);
  const [style, setStyle] = useState("Funny");
  const [quote, setQuote] = useState(QUOTES.Funny[0]);
  const [name, setName] = useState(items[0].n);
  const [mood, setMood] = useState("Peaceful");
  const ref = useRef();
  const color = MOODS[mood].color, url = siteUrl(s), handle = s.handle;
  useEffect(() => { drawCup(ref.current, { collection, name, quote, color, handle, url }); }, [collection, name, quote, color, handle, url]);
  return (
    <section className="wrap block">
      <Title hand="Cups with something to say" sub="Pick a collection, a voice and a sleeve.">Cup Studio</Title>
      <div className="split">
        <div className="card stack">
          <span className="label">Collection</span><Chips options={COLLECTIONS} value={collection} onChange={setCollection} />
          <span className="label">Quote style</span><Chips options={Object.keys(QUOTES)} value={style} onChange={(v) => { setStyle(v); setQuote(QUOTES[v][0]); }} />
          <Field label="Quote"><select value={quote} onChange={(e) => setQuote(e.target.value)}>{QUOTES[style].map((q) => <option key={q}>{q}</option>)}</select></Field>
          <Field label="Coffee"><select value={name} onChange={(e) => setName(e.target.value)}>{items.map((i) => <option key={i.id}>{i.n}</option>)}</select></Field>
          <span className="label">Sleeve mood</span><Chips options={Object.keys(MOODS)} value={mood} onChange={setMood} />
          <button className="btn" onClick={() => download("kave-cup.png", ref.current.toDataURL())}>Download cup design</button>
        </div>
        <div className="center"><canvas ref={ref} className="cupcanvas" /></div>
      </div>
    </section>
  );
}
