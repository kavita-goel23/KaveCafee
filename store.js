// localStorage wrapper. Browser block kare to memory use hoti hai.
const mem = {};
export const read = (k, d) => {
  try { const v = localStorage.getItem("kv_" + k); return v ? JSON.parse(v) : (k in mem ? mem[k] : d); }
  catch { return k in mem ? mem[k] : d; }
};
export const write = (k, v) => {
  mem[k] = v;
  try { localStorage.setItem("kv_" + k, JSON.stringify(v)); return true; } catch { return false; }
};
export const clearAll = () => {
  Object.keys(mem).forEach((k) => delete mem[k]);
  try { Object.keys(localStorage).filter((k) => k.startsWith("kv_")).forEach((k) => localStorage.removeItem(k)); } catch { /* blocked */ }
};
