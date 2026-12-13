import { useState } from "react";
import { Link } from "react-router-dom";
import { list, menu, settings, useDb } from "../services/db";
import { DAILY_QUOTES, FAQ, FORTUNES, MOODS, QUOTES } from "../data/content";
import { HeroArt } from "../components/art";
import { DrinkCard, Reveal, Title, useShareCard } from "../components/ui";
import NoteCard from "../components/NoteCard";

const day = Math.floor(Date.now() / 864e5);

export default function Home() {
  useDb();
  const [mood, setMood] = useState("");
  const share = useShareCard();
  const s = settings();
  const items = menu();
  const notes = list("notes").filter((n) => n.status === "approved");
  const featured = notes.find((n) => n.id === s.featured) || notes[day % Math.max(1, notes.length)];
  const special = items.find((i) => i.id === s.special) || items[day % items.length];
  const cupDay = items.find((i) => i.id === s.cup) || items[(day + 5) % items.length];
  const allQuotes = Object.values(QUOTES).flat();

  return (
    <>
      <section className="hero wrap">
        <div className="hero-text">
          <p className="hand fade-up">{s.tagline}</p>
          <h1 className="fade-up">Not every day is perfect. <em>But every day deserves a good cup.</em></h1>
          <p className="lead fade-up">Whether you're celebrating a little win, surviving Monday, missing someone or simply craving something sweet — there's a little something waiting for you here.</p>
          <div className="row fade-up">
            <a className="btn" href="#mood">Find Your Mood</a>
            <Link className="btn ghost" to="/wall">Visit Our Little Wall</Link>
          </div>
          <div className="row mini fade-up"><span>☕ {items.length} mood drinks</span><span>💌 Anonymous wall</span><span>🎁 8th stamp, free cup</span></div>
        </div>
        <div className="stage">
          <HeroArt />
          <span className="sticker s1">soft days only</span>
          <span className="sticker s2">you made it ♡</span>
          <span className="sticker s3">#MyKaveMoment</span>
        </div>
      </section>

      <div className="marquee" aria-hidden="true"><div>{[...allQuotes, ...allQuotes].map((q, i) => <span key={i}>{q} ✦</span>)}</div></div>

      <section className="wrap block" id="mood">
        <Title hand="Today's little mood" sub="Pick a feeling and we will pour to match.">How are you, really?</Title>
        <div className="moods">
          {Object.entries(MOODS).map(([name, m]) => (
            <button key={name} className="mood lift" style={{ "--c": m.color }} aria-pressed={mood === name} onClick={() => setMood(name)}>
              <span>{m.icon}</span>{name}
            </button>
          ))}
        </div>
        {mood && (
          <div className="stack fade-up" key={mood}>
            <div className="row center"><p className="hand">{MOODS[mood].line}</p>
              <button className="btn sm ghost" onClick={() => share({ title: "Today's little mood: " + mood, text: MOODS[mood].line, foot: "#KaveMoodOfTheDay  " + s.handle, bg: MOODS[mood].color }, "kave-mood")}>Make my mood card</button></div>
            <div className="grid">{items.filter((i) => i.mood === mood).map((i) => <DrinkCard key={i.id} item={i} />)}</div>
          </div>
        )}
      </section>

      <Reveal className="wrap block">
        <Title hand="Fresh this morning">Today at KAVÉ</Title>
        <div className="grid three">
          <div className="stack"><span className="label">Coffee special</span><DrinkCard item={special} /></div>
          <div className="stack"><span className="label">Cup of the day</span><DrinkCard item={cupDay} /></div>
          <div className="band">
            <p className="hand">Daily coffee quote</p>
            <h3>{s.quote || DAILY_QUOTES[day % DAILY_QUOTES.length]}</h3>
            <button className="btn light" onClick={() => share({ title: "Your coffee fortune", text: FORTUNES[Math.floor(Math.random() * FORTUNES.length)], bg: "#A5AA91" }, "kave-fortune")}>Open my Coffee Fortune</button>
          </div>
        </div>
      </Reveal>

      {featured && (
        <Reveal className="wrap block split">
          <div className="stack">
            <Title hand="Featured story of the day">Strangers, connected by small truths</Title>
            <p>Write what you cannot say out loud. No name goes with it, and a real person checks each note before it appears.</p>
            <Link className="btn self" to="/wall">Read the wall</Link>
          </div>
          <NoteCard note={featured} tilt={2} />
        </Reveal>
      )}

      <Reveal className="wrap block">
        <Title hand="Little rituals">How a visit goes</Title>
        <div className="grid four">
          {[["🎭", "Pick a mood", "Start with how you feel."], ["☕", "Make it yours", "Size, milk, sweetness and a cup quote."], ["💌", "Leave a note", "Add your feeling to the wall."], ["🎁", "Collect stamps", "Eight cups bring one on us."]].map(([i, t, d]) => (
            <div className="card lift center" key={t}><span className="big">{i}</span><h3>{t}</h3><p className="mute">{d}</p></div>
          ))}
        </div>
      </Reveal>

      <Reveal className="wrap block narrow">
        <Title hand="Good to know">Questions, answered</Title>
        {FAQ.map(([q, a]) => <details key={q} className="card"><summary>{q}</summary><p>{a}</p></details>)}
      </Reveal>
    </>
  );
}
