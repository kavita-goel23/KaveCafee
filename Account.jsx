import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { currentUser, isStaff, list, login, register, resetPassword, useDb } from "../services/db";
import { HeroArt } from "../components/art";
import { Empty, Field, Title, rs } from "../components/ui";
import { LoyaltyCard } from "./Extras";

export default function Auth({ mode = "login" }) {
  const navigate = useNavigate();
  const [msg, setMsg] = useState("");
  const submit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    if (mode === "login") {
      const u = login(f.email, f.password);
      if (u) navigate(isStaff(u) ? "/admin" : "/profile"); else setMsg("Email or password is not correct.");
    } else if (mode === "register") {
      const err = register(f);
      if (err) setMsg(err); else navigate("/profile");
    } else setMsg(resetPassword(f.email, f.answer, f.password) ? "Password changed. You can sign in now." : "Details do not match, or password is shorter than 6 characters.");
  };
  const heading = { login: "Welcome back", register: "Come, sit with us", forgot: "Reset your password" }[mode];
  return (
    <section className="wrap block split auth">
      <div className="stage desk-only"><HeroArt /></div>
      <form className="card form one pop" onSubmit={submit}>
        <h2>{heading}</h2>
        {mode === "register" && <Field label="Name"><input name="name" required /></Field>}
        <Field label="Email"><input name="email" type="email" required autoComplete="email" /></Field>
        {mode !== "login" && <Field label="Secret word (to reset your password)"><input name="answer" required /></Field>}
        <Field label={mode === "forgot" ? "New password" : "Password"}><input name="password" type="password" required /></Field>
        {msg && <p className="alert" role="alert">{msg}</p>}
        <button className="btn">{mode === "login" ? "Sign in" : mode === "register" ? "Create account" : "Change password"}</button>
        {mode === "login" ? <p className="mute"><Link to="/register">Create an account</Link> · <Link to="/forgot-password">Forgot password?</Link></p> : <p className="mute"><Link to="/login">Back to sign in</Link></p>}
      </form>
    </section>
  );
}

export function Profile() {
  useDb();
  const user = currentUser();
  if (!user) return <Navigate to="/login" replace />;
  const orders = list("orders").filter((o) => o.userId === user.id);
  return (
    <section className="wrap block narrow">
      <Title hand="Your little corner">Hello, {user.name}</Title>
      <LoyaltyCard user={user} />
      <Title hand="My orders">Cups so far</Title>
      {orders.length ? orders.map((o) => (
        <div className="card" key={o.id}>
          <div className="row between"><b>{new Date(o.at).toLocaleString("en-IN")}</b><span className={"status " + o.status}>{o.status}</span></div>
          {o.lines.map((l) => <p key={l.key}>{l.qty} × {l.name}</p>)}
          <b>{rs(o.total)}</b>
        </div>
      )) : <Empty>No orders yet.</Empty>}
    </section>
  );
}
