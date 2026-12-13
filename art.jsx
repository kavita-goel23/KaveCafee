import { useState } from "react";
import { USE_PHOTOS } from "../config";

export function DrinkArt({ item }) {
  const [broken, setBroken] = useState("");
  const src = item.photo || (USE_PHOTOS ? `/photos/${item.id}.jpg` : "");
  if (src && broken !== src) return <img src={src} alt={item.drink} loading="lazy" onError={() => setBroken(src)} />;
  const { color: c, kind: k, top } = item;
  const y = k === "mug" ? 86 : k === "espresso" ? 113 : k === "ice" ? 108 : 80;
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={item.drink}>
      {k === "espresso" ? (<>
        <ellipse cx="100" cy="178" rx="62" ry="10" fill="#fbf5ea" />
        <path d="M68 115h64l-7 52q-25 16-50 0z" fill="#fbf5ea" />
        <path d="M130 124q28 0 17 22-8 12-22 8" fill="none" stroke="#fbf5ea" strokeWidth="8" />
        <ellipse cx="100" cy="115" rx="32" ry="8" fill={c} />
      </>) : k === "mug" ? (<>
        <ellipse cx="96" cy="182" rx="74" ry="10" fill="#fbf5ea" />
        <path d="M48 88h96v60q0 28-48 28t-48-28z" fill="#fbf5ea" />
        <path d="M142 100q36 0 28 30-8 24-32 18" fill="none" stroke="#fbf5ea" strokeWidth="11" />
        <ellipse cx="96" cy="88" rx="48" ry="12" fill={c} />
      </>) : (<>
        <path d="M60 58h80l-10 122q-30 9-60 0z" fill="#fff" opacity=".4" />
        <path d={`M63 ${k === "ice" ? 118 : 80}h74l-9 97q-28 8-56 0z`} fill={c} />
        {k === "glass" && <><path d="M63 80h74l-2 22H65z" fill="#f6e3c4" /><path d="M68 142h64l-3 34q-29 8-58 0z" fill="#efe1cc" opacity=".8" /></>}
        {k === "iced" && <>
          <g fill="#fff" opacity=".45"><rect x="72" y="90" width="25" height="25" rx="5" /><rect x="102" y="106" width="23" height="23" rx="5" /><rect x="82" y="130" width="20" height="20" rx="4" /></g>
          <path d="M112 80l18-62" stroke="#553C2B" strokeWidth="6" />
        </>}
        <path d="M60 58h80l-10 122q-30 9-60 0z" fill="none" stroke="#fff" strokeWidth="3" />
      </>)}
      {top === "art" && <path d={`M${k === "mug" ? 96 : 100} ${y + 7}q-22-9-9-13 7-2 9 4 2-6 9-4 13 4-9 13`} fill="#f7e8cf" />}
      {top === "cream" && <path d={`M66 ${y}q2-22 24-18 4-20 18-8 26 0 24 26z`} fill="#fff8ea" />}
      {top === "caramel" && <path d={`M68 ${y}q16 14 30 0t34 2`} fill="none" stroke="#9a5b1f" strokeWidth="5" />}
      {top === "berry" && <g fill="#b8404a"><circle cx="86" cy={y - 4} r="9" /><circle cx="108" cy={y - 2} r="7" /></g>}
      {top === "petal" && <g fill="#c46a7c"><ellipse cx="86" cy={y} rx="9" ry="5" /><ellipse cx="108" cy={y + 3} rx="8" ry="4" /></g>}
      {top === "scoop" && <><circle cx="100" cy="112" r="32" fill="#fff1d2" /><path d="M76 96q22 16 36-10-2 26 18 30" fill="none" stroke={c} strokeWidth="7" /></>}
    </svg>
  );
}

const Bean = ({ x, y, r, d = "" }) => (
  <g className={"float " + d}><g transform={`translate(${x} ${y}) rotate(${r})`}>
    <ellipse rx="17" ry="11" fill="#5a3520" /><path d="M-15 0q8-7 15 0t15 0" fill="none" stroke="#c99a72" strokeWidth="2.5" />
  </g></g>
);
const Cube = ({ x, y, r, d }) => (
  <g className={"float " + d}><g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect width="48" height="48" rx="11" fill="#fff" opacity=".35" stroke="#fff" strokeWidth="3" /><rect x="11" y="10" width="24" height="24" rx="6" fill="#fff" opacity=".35" />
  </g></g>
);

export function HeroArt() {
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label="Floating latte with milk splash, coffee beans and ice">
      <path d="M-20 90Q120 130 170 20" fill="none" stroke="#d4ab6a" strokeWidth="16" opacity=".7" />
      <ellipse cx="200" cy="350" rx="130" ry="30" fill="#e6cda8" /><ellipse cx="200" cy="340" rx="130" ry="28" fill="#f3e2c4" />
      <path d="M70 250q60 70 150 40 90-28 100-110 8 90-50 140-80 60-160 0z" fill="#fff6e6" opacity=".9" />
      <g fill="#fff6e6"><circle cx="318" cy="150" r="8" /><circle cx="335" cy="125" r="5" /><circle cx="74" cy="222" r="7" /><circle cx="300" cy="100" r="4" /></g>
      <g className="float">
        <path d="M135 140h130l-14 160q-51 24-102 0z" fill="#fff" opacity=".35" />
        <path d="M262 172q58-4 45 46-12 38-54 36" fill="none" stroke="#fff" strokeWidth="12" opacity=".75" />
        <path d="M141 160h118l-4 46H145z" fill="#e8cba0" /><path d="M145 206h110l-4 44H149z" fill="#b57c4c" /><path d="M149 250h102l-4 42q-47 19-94 0z" fill="#6c4029" />
        <ellipse cx="200" cy="160" rx="59" ry="14" fill="#c4905c" />
        <path d="M200 172c-40-14-22-27-9-22 6 2 9 6 9 9 0-3 3-7 9-9 13-5 31 8-9 22z" fill="#fbeed8" />
        <path d="M135 140h130l-14 160q-51 24-102 0z" fill="none" stroke="#fff" strokeWidth="3.5" />
        <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7">
          <path className="steam" d="M182 130c-25-30 20-40 0-80" /><path className="steam" d="M216 130c25-25-20-45 5-70" />
        </g>
      </g>
      <Bean x={80} y={130} r={30} d="d2" /><Bean x={340} y={235} r={-40} d="d3" /><Bean x={122} y={322} r={15} /><Bean x={148} y={336} r={-25} /><Bean x={320} y={62} r={60} d="d2" />
      <Cube x={52} y={45} r={18} d="d3" /><Cube x={288} y={285} r={-15} d="d2" /><Cube x={318} y={160} r={25} />
    </svg>
  );
}
