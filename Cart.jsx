import { useState } from "react";
import { Link } from "react-router-dom";
import { cart, currentUser, placeOrder, setQty, useDb } from "../services/db";
import { Empty, Field, Title, rs } from "../components/ui";

export default function Cart() {
  useDb();
  const [done, setDone] = useState(null);
  const lines = cart();
  const user = currentUser();
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const submit = (e) => {
    e.preventDefault();
    setDone(placeOrder(Object.fromEntries(new FormData(e.target))));
  };
  return (
    <section className="wrap block narrow">
      <Title hand="Almost there">Cart and checkout</Title>
      {done && !lines.length ? (
        <div className="card center pop"><span className="big">🎉</span><h3>Order placed, {done.name}!</h3><p>Total {rs(done.total)}. Pay at the counter.</p>
          {user && <Link className="btn self" to="/profile">Track my order</Link>}</div>
      ) : !lines.length ? (
        <><Empty icon="🛍️">Your cup is empty.</Empty><Link className="btn self" to="/menu">Find a coffee for your mood</Link></>
      ) : (
        <>
          <div className="card">
            {lines.map((l) => (
              <div className="line" key={l.key}>
                <div><b>{l.name}</b><p className="mute">{l.opts}</p></div>
                <div className="qty"><button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Less">−</button><b>{l.qty}</b><button onClick={() => setQty(l.key, l.qty + 1)} aria-label="More">+</button></div>
                <b>{rs(l.price * l.qty)}</b>
              </div>
            ))}
            <div className="line total"><b>Total</b><b>{rs(total)}</b></div>
          </div>
          <form className="card form" onSubmit={submit}>
            <Field label="Name for the order"><input name="name" required defaultValue={user?.name || ""} /></Field>
            <Field label="Table number or pickup time"><input name="table" required maxLength="30" /></Field>
            <p className="mute wide">Payment happens at the counter.{!user && " Sign in before ordering to collect loyalty stamps."}</p>
            <button className="btn wide">Place order · {rs(total)}</button>
          </form>
        </>
      )}
    </section>
  );
}
