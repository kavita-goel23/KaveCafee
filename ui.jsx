import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ADDONS, MILKS, SIZES, SWEET } from "../data/menu";
import { QUOTES } from "../data/content";
import { addToCart, cart, currentUser, isStaff, logout, settings, useDb } from "../services/db";
import { drawCard, download } from "../utils/canvas";
import { DrinkArt } from "./art";

export const rs = (n) => "₹" + (Number(n) || 0);

const UiCtx = createContext(null);
export const useUi = () => useContext(UiCtx);

export function UiProvider({ children }) {
  const [msg, setMsg] = useState("");
  const [modal, setModal] = useState(null);
  const timer = useRef();
  const toast = (m) => { setMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(""), 3500); };
  const close = () => setModal(null);
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  return (
    <UiCtx.Provider value={{ toast, open: setModal, close }}>
      {children}
      {modal && (
        <div className="overlay" onClick={close}>
          <div className="modal pop" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button className="x" onClick={close} aria-label="Close">✕</button>
            {modal}
          </div>
        </div>
      )}
      {msg && <div className="toast" role="status">{msg}</div>}
    </UiCtx.Provider>
  );
}

export function Reveal({ children, className = "" }) {
  const ref = useRef();
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.05 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${on ? "in" : ""} ${className}`}>{children}</div>;
}

export const Title = ({ hand, children, sub }) => (
  <div className="title">
    {hand && <p className="hand">{hand}</p>}
    <h2>{children}</h2>
    {sub && <p className="mute">{sub}</p>}
  </div>
);
export const Chips = ({ options, value, onChange }) => (
  <div className="chips">
    {options.map((o) => <button type="button" key={o} className="chip" aria-pressed={o === value} onClick={() => onChange(o)}>{o}</button>)}
  </div>
);
export const Field = ({ label, wide, children }) => <label className={wide ? "wide" : ""}><span>{label}</span>{children}</label>;
export const Empty = ({ icon = "☕", children }) => <div className="empty"><span>{icon}</span><p>{children}</p></div>;

function CustomiseModal({ item }) {
  const { close, toast } = useUi();
  const [size, setSize] = useState("Regular");
  const [milk, setMilk] = useState("Dairy");
  const [sweet, setSweet] = useState("Regular");
  const [extra, setExtra] = useState([]);
  const [style, setStyle] = useState("Funny");
  const [qty, setQty] = useState(1);
  const price = item.price + SIZES[size] + MILKS[milk] + extra.reduce((s, k) => s + ADDONS[k], 0);
  const add = () => {
    addToCart({ name: item.n, price, qty, opts: [size, milk + " milk", sweet + " sweetness", ...extra, style + " cup"].join(", ") });
    close(); toast(item.n + " added to your cart");
  };
  return (
    <div className="stack">
      <div className="art"><DrinkArt item={item} /></div>
      <h3>{item.n}</h3><p className="mute">{item.drink}</p>
      <span className="label">Size</span><Chips options={Object.keys(SIZES)} value={size} onChange={setSize} />
      <span className="label">Milk</span><Chips options={Object.keys(MILKS)} value={milk} onChange={setMilk} />
      <span className="label">Sweetness</span><Chips options={SWEET} value={sweet} onChange={setSweet} />
      <span className="label">Add-ons</span>
      <div className="chips">
        {Object.entries(ADDONS).map(([k, v]) => (
          <button key={k} className="chip" aria-pressed={extra.includes(k)} onClick={() => setExtra(extra.includes(k) ? extra.filter((x) => x !== k) : [...extra, k])}>{k} +{rs(v)}</button>
        ))}
      </div>
      <span className="label">Quote on your cup</span><Chips options={Object.keys(QUOTES)} value={style} onChange={setStyle} />
      <div className="row between">
        <div className="qty"><button onClick={() => setQty(Math.max(1, qty - 1))}>−</button><b>{qty}</b><button onClick={() => setQty(qty + 1)}>+</button></div>
        <button className="btn" onClick={add}>Add · {rs(price * qty)}</button>
      </div>
    </div>
  );
}

export function DrinkCard({ item }) {
  const { open } = useUi();
  return (
    <article className="card drink lift">
      <div className="art"><DrinkArt item={item} /><span className="badge">{item.mood}</span></div>
      <div><h3>{item.n}</h3><p className="mute">{item.drink}</p></div>
      <p>{item.desc}</p>
      <p className="hand small-hand">{item.tags}</p>
      <div className="row between push">
        <span className="price">{rs(item.price)}</span>
        <button className="btn sm" onClick={() => open(<CustomiseModal item={item} />)}>Customise</button>
      </div>
    </article>
  );
}

function CardPreview({ card, file }) {
  const ref = useRef();
  useEffect(() => { drawCard(ref.current, card); }, [card]);
  return (
    <div className="stack center">
      <canvas ref={ref} />
      <button className="btn" onClick={() => download(file + ".png", ref.current.toDataURL("image/png"))}>Download image</button>
    </div>
  );
}
export const useShareCard = () => {
  const { open } = useUi();
  return (card, file = "kave-card") => open(<CardPreview card={{ foot: settings().handle, ...card }} file={file} />);
};

const LINKS = [["/", "Home"], ["/menu", "Menu"], ["/wall", "Feelings Wall"], ["/story", "Our Story"], ["/moments", "Moments"], ["/extras", "Little Extras"], ["/cups", "Cup Studio"], ["/contact", "Visit"]];

export function TopBar({ mode, toggle }) {
  useDb();
  const [drawer, setDrawer] = useState(false);
  const navigate = useNavigate();
  const user = currentUser();
  const count = cart().reduce((s, l) => s + l.qty, 0);
  const links = LINKS.map(([to, label]) => <NavLink key={to} to={to} end onClick={() => setDrawer(false)}>{label}</NavLink>);
  const account = user
    ? <><Link className="btn sm ghost" to={isStaff(user) ? "/admin" : "/profile"} onClick={() => setDrawer(false)}>{isStaff(user) ? "Dashboard" : user.name.split(" ")[0]}</Link>
        <button className="link" onClick={() => { logout(); setDrawer(false); navigate("/"); }}>Log out</button></>
    : <Link className="btn sm ghost" to="/login" onClick={() => setDrawer(false)}>Sign in</Link>;
  return (
    <header className="topbar">
      <div className="wrap row between nowrap">
        <Link to="/" className="logo">KAVÉ<small>café</small></Link>
        <nav className="desk">{links}</nav>
        <div className="row nowrap">
          <button className="icon" onClick={toggle} aria-label="Change theme">{mode === "dark" ? "☀️" : "🌙"}</button>
          <Link className="icon" to="/cart" aria-label={`Cart, ${count} items`}>🛍️{count > 0 && <em>{count}</em>}</Link>
          <div className="desk-acc">{account}</div>
          <button className="icon burger" onClick={() => setDrawer(true)} aria-label="Open menu">☰</button>
        </div>
      </div>
      {drawer && (
        <div className="overlay" onClick={() => setDrawer(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <button className="x" onClick={() => setDrawer(false)} aria-label="Close menu">✕</button>
            <span className="logo">KAVÉ</span>{links}<div className="stack">{account}</div>
          </aside>
        </div>
      )}
    </header>
  );
}

export function BottomNav() {
  const items = [["/", "🏠", "Home"], ["/menu", "☕", "Menu"], ["/wall", "💌", "Wall"], ["/extras", "✨", "Extras"], ["/cart", "🛍️", "Cart"]];
  return <nav className="bottomnav">{items.map(([to, i, l]) => <NavLink key={to} to={to} end><span>{i}</span>{l}</NavLink>)}</nav>;
}

export function Footer() {
  useDb();
  const s = settings();
  return (
    <footer>
      <div className="wrap foot">
        <div><span className="logo">KAVÉ</span><p>{s.tagline}</p><p className="hand">Come for the coffee. Stay for the feeling.</p></div>
        <div><h4>Explore</h4>{LINKS.slice(1, 7).map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</div>
        <div><h4>Visit</h4><p>{s.address}</p><p>{s.hours}</p><p>{s.phone}</p><p>{s.handle}</p></div>
      </div>
      <p className="tags">#MyKaveMoment · #CoffeeAndConfessions · #KaveMoodOfTheDay · #TheLittleFeelingsWall</p>
    </footer>
  );
}
