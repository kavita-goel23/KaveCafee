// Saara data yahin se padha/likha jata hai. Backend (Firebase/Supabase) jodna ho to sirf yeh file badlein.
import { useSyncExternalStore } from "react";
import { read, write, clearAll } from "./store";
import { MENU } from "../data/menu";
import { SITE } from "../config";
import { SAMPLE_NOTES } from "../data/content";

let version = 0;
const subs = new Set();
const emit = () => { version++; subs.forEach((f) => f()); };
if (typeof window !== "undefined") window.addEventListener("storage", emit); // doosre tab ke changes
export const useDb = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => version);

const save = (k, v) => { const ok = write(k, v); emit(); return ok; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const today = () => new Date().toLocaleDateString("en-CA");

// NOTE: yeh sirf demo ke liye hai. Real security server par honi chahiye.
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7).toString(36);

const seedUsers = () => [
  { id: "owner", name: "Café Owner", email: "owner@kave.cafe", pass: hash("owner123"), role: "superadmin", stamps: 0 },
  { id: "staff", name: "Barista", email: "admin@kave.cafe", pass: hash("admin123"), role: "admin", stamps: 0 },
];
export const users = () => read("users", null) || seedUsers();
export const currentUser = () => users().find((u) => u.id === read("session", null)) || null;
export const isStaff = (u) => u && (u.role === "admin" || u.role === "superadmin");

export function register({ name, email, password, answer }, role = "customer") {
  const e = email.trim().toLowerCase();
  if (users().some((u) => u.email === e)) return "This email already has an account.";
  if (password.length < 6) return "Password needs at least 6 characters.";
  const u = { id: uid(), name: name.trim(), email: e, pass: hash(password), answer: hash((answer || "").trim().toLowerCase()), role, stamps: 0 };
  save("users", [...users(), u]);
  if (role === "customer") save("session", u.id);
  return "";
}
export function login(email, password) {
  const u = users().find((x) => x.email === email.trim().toLowerCase() && x.pass === hash(password));
  if (!u) return null;
  save("session", u.id);
  return u;
}
export const logout = () => save("session", null);
export function resetPassword(email, answer, password) {
  const e = email.trim().toLowerCase();
  const u = users().find((x) => x.email === e && x.role === "customer" && x.answer === hash(answer.trim().toLowerCase()));
  if (!u || password.length < 6) return false;
  save("users", users().map((x) => (x.id === u.id ? { ...x, pass: hash(password) } : x)));
  return true;
}
export const removeUser = (id) => save("users", users().filter((u) => u.id !== id));

export const menu = () => read("menu", null) || MENU;
export const saveItem = (item) => {
  const list = menu();
  const exists = list.some((i) => i.id === item.id);
  return save("menu", exists ? list.map((i) => (i.id === item.id ? item : i)) : [...list, { ...item, id: uid() }]);
};
export const deleteItem = (id) => save("menu", menu().filter((i) => i.id !== id));

export const settings = () => ({ ...SITE, special: "", cup: "", quote: "", featured: "", ...read("settings", {}) });
export const saveSettings = (patch) => save("settings", { ...read("settings", {}), ...patch });

const seedNotes = () => SAMPLE_NOTES.map(([category, text], i) => ({ id: "sample" + i, category, text, status: "approved", likes: 0, reports: 0, share: true, sample: true, at: 0 }));
export const list = (name) => read(name, null) || (name === "notes" ? seedNotes() : []);
export const add = (name, data) => { const row = { ...data, id: uid(), at: Date.now() }; save(name, [row, ...list(name)]); return row; };
export const update = (name, id, patch) => save(name, list(name).map((r) => (r.id === id ? { ...r, ...patch } : r)));
export const remove = (name, id) => save(name, list(name).filter((r) => r.id !== id));

// Wall note ke saath koi user id save nahi hoti.
export const addNote = ({ category, text, share }) => add("notes", { category, text, share, status: "pending", likes: 0, reports: 0 });
export const myLikes = () => read("likes", []);
export function toggleLike(id) {
  const liked = myLikes().includes(id);
  write("likes", liked ? myLikes().filter((x) => x !== id) : [...myLikes(), id]);
  const n = list("notes").find((x) => x.id === id);
  if (n) update("notes", id, { likes: Math.max(0, n.likes + (liked ? -1 : 1)) });
}

export const cart = () => read("cart", []);
export const addToCart = (line) => save("cart", [...cart(), { ...line, key: uid() }]);
export const setQty = (key, qty) => save("cart", qty < 1 ? cart().filter((l) => l.key !== key) : cart().map((l) => (l.key === key ? { ...l, qty } : l)));
export function placeOrder(info) {
  const lines = cart();
  const u = currentUser();
  const order = add("orders", { ...info, lines, total: lines.reduce((s, l) => s + l.price * l.qty, 0), status: "new", userId: u?.id || "" });
  save("cart", []);
  return order;
}
export function setOrderStatus(order, status) {
  update("orders", order.id, { status });
  if (status === "served" && order.status !== "served" && order.userId) {
    const cups = order.lines.reduce((s, l) => s + l.qty, 0);
    save("users", users().map((u) => (u.id === order.userId ? { ...u, stamps: u.stamps + cups } : u)));
  }
}

export const exportData = () => JSON.stringify(Object.fromEntries(["users", "menu", "settings", "notes", "orders", "reviews", "gallery", "messages"].map((k) => [k, read(k, null)])), null, 2);
export const resetAll = () => { clearAll(); emit(); };
