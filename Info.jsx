import { useEffect, useRef, useState } from "react";
import { add, list, settings, useDb } from "../services/db";
import { drawQR, download, siteUrl } from "../utils/canvas";
import { Empty, Field, Reveal, Title, useUi } from "../components/ui";

export function Story() {
  return (
    <section className="wrap block narrow">
      <Title hand="Our story">A little corner for every kind of day</Title>
      <p className="lead">KAVÉ began with a simple thought: people rarely walk into a café for coffee alone. They come after results, after goodbyes, before first dates, and on ordinary Tuesdays that need softening.</p>
      <p>So our menu is named after those moments, our cups talk back, and our wall keeps the things that are hard to say out loud.</p>
      <div className="grid three">
        {[["🤎", "Warm", "Nobody has to order in a hurry."], ["💬", "Relatable", "Our cups speak the way you do."], ["🌿", "Comforting", "Happy or heartbroken, there is a seat."]].map(([i, t, d]) => (
          <Reveal key={t}><div className="card center lift"><span className="big">{i}</span><h3>{t}</h3><p className="mute">{d}</p></div></Reveal>
        ))}
      </div>
      <p className="hand center">Come as you are. Leave a little lighter.</p>
    </section>
  );
}

export function Moments() {
  useDb();
  const { toast } = useUi();
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const s = settings();
  const gallery = list("gallery");
  const reviews = list("reviews").filter((r) => r.approved);
  const submit = (e) => {
    e.preventDefault();
    add("reviews", { name: name.trim() || "A KAVÉ guest", text: text.trim(), approved: false });
    setText(""); setName(""); toast("Thank you. It appears after approval.");
  };
  return (
    <section className="wrap block">
      <Title hand="KAVÉ Moments" sub={`Tag ${s.handle} with #MyKaveMoment. Photos appear here only with your permission.`}>Little memories, big feelings</Title>
      <a className="btn ghost self" target="_blank" rel="noreferrer" href={"https://instagram.com/" + s.handle.replace("@", "")}>Open Instagram</a>
      {gallery.length
        ? <div className="masonry">{gallery.map((g) => <figure key={g.id} className="polaroid"><img src={g.src} alt={g.caption} /><figcaption>{g.caption}</figcaption></figure>)}</div>
        : <Empty icon="📸">The gallery is waiting for its first photo.</Empty>}
      <Title hand="Little reviews">What guests say</Title>
      {reviews.length
        ? <div className="grid">{reviews.map((r) => <blockquote key={r.id} className="card"><p className="hand">“{r.text}”</p><span className="mute">— {r.name}</span></blockquote>)}</div>
        : <Empty icon="⭐">No reviews yet.</Empty>}
      <form className="card form narrow" onSubmit={submit}>
        <Field label="Your name (optional)"><input value={name} onChange={(e) => setName(e.target.value)} maxLength="30" /></Field>
        <Field label="Tell us about your visit" wide><textarea required maxLength="200" value={text} onChange={(e) => setText(e.target.value)} /></Field>
        <label className="check wide"><input type="checkbox" required />You may show this on the website</label>
        <button className="btn wide">Send review</button>
      </form>
    </section>
  );
}

export function Contact() {
  useDb();
  const { toast } = useUi();
  const s = settings();
  const qr = useRef();
  const link = siteUrl(s) + "/wall";
  useEffect(() => { drawQR(qr.current.getContext("2d"), link, 0, 0, 320); }, [link]);
  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    add("messages", Object.fromEntries(f));
    e.target.reset(); toast("Message saved for the café team.");
  };
  return (
    <section className="wrap block">
      <Title hand="Say hello">Contact and visit</Title>
      <div className="grid four">
        {[["📍", "Find us", s.address], ["🕘", "Open", s.hours], ["📞", "Call", s.phone], ["📸", "Instagram", s.handle]].map(([i, t, v]) => (
          <div key={t} className="card center"><span className="big">{i}</span><h3>{t}</h3><p>{v}</p></div>
        ))}
      </div>
      <div className="split">
        <form className="card form" onSubmit={submit}>
          <Field label="Name"><input name="name" required /></Field>
          <Field label="Email"><input name="email" type="email" required /></Field>
          <Field label="Message" wide><textarea name="text" rows="4" required /></Field>
          <button className="btn wide">Send message</button>
        </form>
        <div className="band center">
          <h3>The wall, from your table</h3>
          <canvas ref={qr} width="320" height="320" className="qr" />
          <p>Print this and place it on tables. It opens the Feelings Wall.</p>
          <button className="btn light" onClick={() => download("kave-wall-qr.png", qr.current.toDataURL())}>Download QR</button>
        </div>
      </div>
    </section>
  );
}
