import { useState } from "react";
import { Link } from "react-router-dom";
import { add, addToCart, currentUser, list, menu, remove, settings, today, useDb } from "../services/db";
import { FORTUNES, MOODS, PLAYLISTS } from "../data/content";
import { DESSERTS } from "../data/menu";
import { download } from "../utils/canvas";
import { Chips, Field, Reveal, Title, rs, useShareCard, useUi } from "../components/ui";

export function LoyaltyCard({ user }) {
  const stamps = user?.stamps || 0;
  return (
    <div className="card loyalty">
      <div className="stamps">{Array.from({ length: 8 }, (_, i) => <span key={i} className={i < stamps % 8 ? "on" : ""}>{i < stamps % 8 ? "☕" : i + 1}</span>)}</div>
      {user
        ? <p>One stamp per served cup. 8 stamps = 1 free cup.{stamps >= 8 && ` You have earned ${Math.floor(stamps / 8)}. Show this at the counter.`}</p>
        : <p><Link to="/login">Sign in</Link> to start collecting stamps.</p>}
    </div>
  );
}

function Gift({ items }) {
  const share = useShareCard();
  const submit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    share({ title: `A coffee for ${f.to}: ${f.coffee}`, text: f.message, foot: `With love from ${f.from || "someone who cares"}`, bg: "#E3B1A8" }, "kave-gift");
  };
  return (
    <form className="card form" onSubmit={submit}>
      <Field label="To"><input name="to" required maxLength="30" /></Field>
      <Field label="From"><input name="from" maxLength="30" /></Field>
      <Field label="Coffee" wide><select name="coffee">{items.map((i) => <option key={i.id}>{i.n}</option>)}</select></Field>
      <Field label="Message" wide><textarea name="message" required maxLength="160" /></Field>
      <p className="mute wide">This makes a digital card. It is not a paid voucher.</p>
      <button className="btn wide">Make the gift card</button>
    </form>
  );
}

function HappinessBox({ items }) {
  const { toast } = useUi();
  const [id, setId] = useState(items[0].id);
  const [dessert, setDessert] = useState(Object.keys(DESSERTS)[0]);
  const [note, setNote] = useState("");
  const item = items.find((i) => i.id === id) || items[0];
  const price = item.price + DESSERTS[dessert] + 49;
  const submit = (e) => {
    e.preventDefault();
    addToCart({ name: "Little Happiness Box", price, qty: 1, opts: `${item.n} + ${dessert}${note ? ", note: " + note : ""}` });
    setNote(""); toast("Box added to your cart");
  };
  return (
    <form className="card form" onSubmit={submit}>
      <Field label="Coffee"><select value={id} onChange={(e) => setId(e.target.value)}>{items.map((i) => <option key={i.id} value={i.id}>{i.n}</option>)}</select></Field>
      <Field label="Dessert"><select value={dessert} onChange={(e) => setDessert(e.target.value)}>{Object.keys(DESSERTS).map((d) => <option key={d}>{d}</option>)}</select></Field>
      <Field label="Note inside the box" wide><input value={note} onChange={(e) => setNote(e.target.value)} maxLength="100" /></Field>
      <button className="btn wide">Add box · {rs(price)}</button>
    </form>
  );
}

function Letters({ user }) {
  const { toast } = useUi();
  const [text, setText] = useState("");
  const [open, setOpen] = useState("");
  const mine = list("letters").filter((l) => l.userId === user.id);
  const submit = (e) => {
    e.preventDefault();
    add("letters", { userId: user.id, text, open });
    setText(""); setOpen(""); toast("Letter sealed");
  };
  const remind = (l) => {
    const d = l.open.replaceAll("-", "");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KAVE//Letters//EN", "BEGIN:VEVENT", "UID:" + l.id + "@kave", "DTSTAMP:" + d + "T000000Z", "DTSTART;VALUE=DATE:" + d, "SUMMARY:Open your KAVÉ letter", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    download("kave-letter.ics", "data:text/calendar;charset=utf-8," + encodeURIComponent(ics));
  };
  return (
    <>
      <form className="card form" onSubmit={submit}>
        <Field label="Dear future me" wide><textarea rows="4" required maxLength="1500" value={text} onChange={(e) => setText(e.target.value)} /></Field>
        <Field label="Open on"><input type="date" required min={today()} value={open} onChange={(e) => setOpen(e.target.value)} /></Field>
        <button className="btn">Seal the letter</button>
      </form>
      <div className="grid">
        {mine.map((l) => (
          <div className="card" key={l.id}>
            <h3>{l.open <= today() ? "✉️ Opened" : "🔒 Sealed till " + l.open}</h3>
            {l.open <= today() && <p className="hand">{l.text}</p>}
            <div className="row">
              {l.open > today() && <button className="btn sm ghost" onClick={() => remind(l)}>Add calendar reminder</button>}
              <button className="link" onClick={() => window.confirm("Delete this letter?") && remove("letters", l.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default function Extras() {
  useDb();
  const user = currentUser();
  const items = menu();
  const share = useShareCard();
  const [mood, setMood] = useState("Happy");
  return (
    <section className="wrap block">
      <Title hand="Little Extras" sub="Small things that make a visit yours.">A little more than coffee</Title>
      <div className="grid two">
        <div className="band"><h3>🔮 Coffee Fortune</h3><p>One kind sentence, chosen for you.</p>
          <button className="btn light" onClick={() => share({ title: "Your coffee fortune", text: FORTUNES[Math.floor(Math.random() * FORTUNES.length)], bg: "#A5AA91" }, "kave-fortune")}>Reveal</button></div>
        <div className="band alt"><h3>🎭 Today's Little Mood</h3>
          <Chips options={Object.keys(MOODS)} value={mood} onChange={setMood} />
          <button className="btn light" onClick={() => share({ title: "Today I feel " + mood.toLowerCase(), text: MOODS[mood].line, foot: "#KaveMoodOfTheDay  " + settings().handle, bg: MOODS[mood].color }, "kave-mood")}>Make a shareable card</button></div>
      </div>
      <Reveal><Title hand="Loyalty">Your coffee card</Title><LoyaltyCard user={user} /></Reveal>
      <div className="split top">
        <div className="stack"><Title hand="Spread warmth">Send a coffee</Title><Gift items={items} /></div>
        <div className="stack"><Title hand="Treat someone">Little Happiness Box</Title><HappinessBox items={items} /></div>
      </div>
      <Title hand="KAVÉ Playlist">Music for your mood</Title>
      <div className="grid">
        {Object.entries(PLAYLISTS).map(([m, songs]) => (
          <div className="card lift" key={m}><h3>{MOODS[m].icon} {m}</h3>
            {songs.map((s) => <a key={s} className="song" target="_blank" rel="noreferrer" href={"https://open.spotify.com/search/" + encodeURIComponent(s.replace(" — ", " "))}>▶ {s}</a>)}
          </div>
        ))}
      </div>
      <Title hand="Private" sub="Kept with your account in this browser.">Letters to my future self</Title>
      {user ? <Letters user={user} /> : <div className="card center"><p>Sign in to write a letter to your future self.</p><Link className="btn self" to="/login">Sign in</Link></div>}
    </section>
  );
}
