// Share cards aur coffee cup designs (PNG).
import qrcode from "qrcode-generator";

const fonts = async () => {
  try { await Promise.all(['700 80px "Cormorant Garamond"', "700 50px Caveat", '500 40px "Playfair Display"'].map((f) => document.fonts.load(f))); }
  catch { /* fallback fonts */ }
};
export function drawQR(x, text, px, py, size) {
  const q = qrcode(0, "M");
  q.addData(text); q.make();
  const n = q.getModuleCount(), u = size / (n + 4);
  x.fillStyle = "#fff"; x.fillRect(px, py, size, size);
  x.fillStyle = "#2b1c12";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect(px + (c + 2) * u, py + (r + 2) * u, u + 0.5, u + 0.5);
}
function wrap(x, text, cx, y, max, lh) {
  let line = "";
  for (const w of String(text).split(/\s+/)) {
    if (x.measureText(line + w).width > max && line) { x.fillText(line.trim(), cx, y); y += lh; line = ""; }
    line += w + " ";
  }
  x.fillText(line.trim(), cx, y);
}
export async function drawCard(cv, { title, text, foot, bg = "#D9C4AC" }) {
  await fonts();
  const x = cv.getContext("2d");
  cv.width = 1080; cv.height = 1350; x.textAlign = "center";
  x.fillStyle = bg; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = "#FCF7EE"; x.fillRect(80, 80, 920, 1190);
  x.fillStyle = "#553C2B"; x.font = '700 110px "Cormorant Garamond", serif'; x.fillText("K A V É", 540, 240);
  x.font = '500 46px "Playfair Display", serif'; wrap(x, title, 540, 380, 780, 60);
  const size = text.length > 180 ? 46 : text.length > 90 ? 58 : 72;
  x.font = `700 ${size}px Caveat, cursive`; wrap(x, text, 540, 580, 780, size * 1.2);
  x.font = "34px Poppins, sans-serif"; x.fillStyle = "#A47755"; wrap(x, foot, 540, 1180, 800, 44);
}
export async function drawCup(cv, { collection, name, quote, color, handle, url }) {
  await fonts();
  const x = cv.getContext("2d");
  cv.width = 800; cv.height = 1000; x.textAlign = "center";
  x.fillStyle = "#E9DAC3"; x.fillRect(0, 0, 800, 1000);
  const poly = (pts, fill) => { x.fillStyle = fill; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.fill(); };
  x.fillStyle = "rgba(85,60,43,.2)"; x.beginPath(); x.ellipse(400, 940, 230, 26, 0, 0, 7); x.fill();
  poly([[150, 190], [650, 190], [590, 930], [210, 930]], "#FCF7EE");
  poly([[130, 135], [670, 135], [660, 192], [140, 192]], "#553C2B");
  poly([[180, 85], [620, 85], [645, 135], [155, 135]], "#6b4d39");
  x.fillStyle = "#553C2B"; x.font = '700 100px "Cormorant Garamond", serif'; x.fillText("K A V É", 400, 300);
  x.font = 'italic 500 34px "Playfair Display", serif'; wrap(x, name, 400, 355, 420, 40);
  poly([[173, 450], [627, 450], [601, 760], [199, 760]], color);
  x.fillStyle = "#2b1c12"; x.font = "600 22px Poppins, sans-serif"; x.fillText(collection.toUpperCase(), 400, 496);
  x.font = "700 50px Caveat, cursive"; wrap(x, quote, 400, 565, 370, 54);
  x.fillStyle = "#553C2B"; x.font = "24px Poppins, sans-serif"; x.fillText(handle, 400, 906);
  drawQR(x, url, 335, 765, 120);
}
export function download(filename, href) {
  const a = document.createElement("a");
  a.href = href; a.download = filename; a.click();
}
export const resizePhoto = (file, max = 640) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const k = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement("canvas");
    cv.width = img.width * k; cv.height = img.height * k;
    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
    URL.revokeObjectURL(url);
    resolve(cv.toDataURL("image/jpeg", 0.82));
  };
  img.onerror = reject;
  img.src = url;
});
export const siteUrl = (s) => s.url || window.location.origin;
