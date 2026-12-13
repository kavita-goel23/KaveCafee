import { useState } from "react";
import { menu, useDb } from "../services/db";
import { MOODS } from "../data/content";
import { Chips, DrinkCard, Empty, Title } from "../components/ui";

export default function Menu() {
  useDb();
  const [mood, setMood] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("");
  const shown = menu()
    .filter((i) => (mood === "All" || i.mood === mood) && `${i.n} ${i.drink} ${i.tags}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0));
  return (
    <section className="wrap block">
      <Title hand="Our menu" sub="Named after the moments you actually live.">Order by feeling</Title>
      <div className="toolbar">
        <input type="search" placeholder="Search latte, matcha, strong…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the menu" />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="">Signature order</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
        </select>
      </div>
      <Chips options={["All", ...Object.keys(MOODS)]} value={mood} onChange={setMood} />
      {shown.length ? <div className="grid">{shown.map((i) => <DrinkCard key={i.id} item={i} />)}</div> : <Empty>No drink matches that. Try another word or mood.</Empty>}
    </section>
  );
}
