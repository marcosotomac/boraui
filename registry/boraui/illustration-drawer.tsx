"use client";

import { useId, useState, type CSSProperties } from "react";
import { feel } from "./touch-feel";

export type DrawerFolder = { id: string; name: string; /** Two short lines, seen when the folder comes up. */ lines?: [string, string] };
export type IllustrationDrawerProps = {
  folders: DrawerFolder[];
  /** What is kept in it. It is engraved on the brass plate. */
  title: string;
  placeholder?: string;
  /** What is already written in the search. */
  defaultQuery?: string;
  onOpen?: (folder: DrawerFolder) => void;
  className?: string;
};

const W = 156, H = 78, T = 7, STEP = 25, C = 0.866;
const at = (x: number, y: number, z: number): [number, number] => [Math.round((x - y) * C * 100) / 100, Math.round(((x + y) / 2 - z) * 100) / 100];
const face = (...points: [number, number, number][]) => `M${points.map((point) => at(...point).join(" ")).join("L")}Z`;
/** Along the front, and along the side. Whatever is drawn inside leans with the wall. */
const front = (y: number) => `matrix(${C} .5 0 1 ${at(0, y, 0).join(" ")})`, side = (x: number) => `matrix(${-C} .5 0 1 ${at(x, 0, 0).join(" ")})`;
const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

/** A wooden drawer of folders. Write a name and the right one comes up, or pull one out with your hand. */
export function IllustrationDrawer({ folders, title, placeholder = "Find a folder", defaultQuery = "", onOpen, className }: IllustrationDrawerProps) {
  const id = useId(), [query, setQuery] = useState(defaultQuery), [picked, setPicked] = useState<string>();
  const words = plain(query.trim()), found = words ? folders.find((one) => plain(one.name).startsWith(words)) ?? folders.find((one) => plain([one.name, ...(one.lines ?? [])].join(" ")).includes(words)) : undefined, up = picked ?? found?.id, D = folders.length * STEP + 18;
  const pull = (folder: DrawerFolder) => { feel("tap"); const same = up === folder.id; setPicked(same ? undefined : folder.id); setQuery(same ? "" : folder.name); if (!same) onOpen?.(folder); };
  const left = at(0, D + T, 0)[0] - 18, right = at(W + T, 0, 0)[0] + 18, bottom = at(W + T, D + T, 0)[1] + 34;
  return (
    <div className={className ? `bora-drawer ${className}` : "bora-drawer"}>
      <style href="bora-illustration-drawer" precedence="default">
        {css}
      </style>
      <svg viewBox={`${left} -150 ${right - left} ${bottom + 150}`} role="group" aria-label={title}>
        <defs>
          <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#e2b98a" /><stop offset="1" stopColor="#d3a470" /></linearGradient>
          <linearGradient id={`${id}s`} x1="1" y1="0" x2="0" y2="0"><stop stopColor="#c08d58" /><stop offset="1" stopColor="#ab7846" /></linearGradient>
          <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f1d79a" /><stop offset=".5" stopColor="#b98d44" /><stop offset="1" stopColor="#e5c47d" /></linearGradient>
          <filter id={`${id}h`} x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="13" /></filter>
        </defs>
        <path className="bora-drawer__shade" d={face([14, 14, -14], [W + 26, 14, -14], [W + 26, D + 26, -14], [14, D + 26, -14])} filter={`url(#${id}h)`} />
        {/* The far walls, from inside */}
        <path d={face([0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0])} fill="#7a5230" /><path d={face([0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H])} fill="#a87544" /><path d={face([0, 0, 0], [0, D, 0], [0, D, H], [0, 0, H])} fill="#bb8650" />
        <path d={face([-T, -T, H], [W + T, -T, H], [W + T, 0, H], [-T, 0, H])} fill="#efcfa4" /><path d={face([-T, -T, H], [0, -T, H], [0, D + T, H], [-T, D + T, H])} fill="#f4d8b2" />
        {folders.map((folder, i) => { const tab = 8 + (i % 4) * 33, on = up === folder.id; return (
          <g key={folder.id} transform={front(12 + i * STEP)}><g className="bora-drawer__folder" data-up={on || undefined} style={{ "--i": i } as CSSProperties} role="button" tabIndex={0} aria-pressed={on} aria-label={folder.name} onClick={() => pull(folder)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); pull(folder); } }}>
            <path d={`M4 0V-92q0-5 5-5H${tab}c5 0 4-13 10-13h28c6 0 5 13 10 13H${W - 9}q5 0 5 5V0Z`} transform="translate(-3 2.5)" className="bora-drawer__back" /><path d={`M4 0V-92q0-5 5-5H${tab}c5 0 4-13 10-13h28c6 0 5 13 10 13H${W - 9}q5 0 5 5V0Z`} />
            <text x={tab + 24} y="-100" textAnchor="middle">{folder.name}</text>{folder.lines && <><text x="16" y="-76" data-line="">{folder.lines[0]}</text><text x="16" y="-62" data-line="">{folder.lines[1]}</text></>}<path d="M16-49H120M16-41H104" className="bora-drawer__rule" /></g></g>); })}
        {/* The near walls */}
        <path d={face([-T, D + T, 0], [W + T, D + T, 0], [W + T, D + T, H], [-T, D + T, H])} fill={`url(#${id}f)`} /><path d={face([W + T, -T, 0], [W + T, D + T, 0], [W + T, D + T, H], [W + T, -T, H])} fill={`url(#${id}s)`} />
        <path d={face([-T, D, H], [W + T, D, H], [W + T, D + T, H], [-T, D + T, H])} fill="#f7dfbc" /><path d={face([W, -T, H], [W + T, -T, H], [W + T, D + T, H], [W, D + T, H])} fill="#edcb9c" />
        <g transform={front(D + T)}><path className="bora-drawer__grain" d="M-5-66C30-60 70-72 162-64M-5-52C40-48 90-58 162-50M-5-22C30-26 100-14 162-20M-5-9C50-6 110-12 162-8" /><rect x="50" y="-52" width="56" height="17" rx="8.5" fill="#4e3018" /><path d="M58-36.5h40" stroke="#f0cd9d" strokeWidth="1.5" strokeLinecap="round" /></g>
        <g transform={side(W + T)}><path className="bora-drawer__grain" d={`M-5-64C60-58 120-70 ${D + 5}-62M-5-14C70-18 130-8 ${D + 5}-13`} /><rect x={D / 2 - 49} y="-54" width="98" height="31" rx="3" fill={`url(#${id}b)`} /><rect x={D / 2 - 43} y="-49" width="86" height="21" rx="1" fill="#fbf4e4" /><g transform={`translate(${D / 2} 0) scale(-1 1)`}><text y="-34" textAnchor="middle" className="bora-drawer__plate">{title}</text></g>{[-46, 46].map((x) => <circle key={x} cx={D / 2 + x} cy="-38.5" r="1.5" fill="#6f4f1d" />)}</g>
      </svg>
      <label className="bora-drawer__find"><span>{placeholder}</span><input type="search" value={query} placeholder={placeholder} onChange={(event) => { setQuery(event.target.value); setPicked(undefined); }} /><svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="8" cy="8" r="5" /><path d="m12 12 3.5 3.5" /></svg></label>
      <p role="status">{query.trim() && !up ? `Nothing about “${query.trim()}”` : ""}</p>
    </div>
  );
}

const css = `
.bora-drawer { --_paper: #fffdf8; --_edge: #d9cfbf; --_ink: #2a221b; --_soft: #75695c; --_field: #fff; --_ease: cubic-bezier(0.22, 1, 0.36, 1); display: grid; justify-items: center; width: 100%; max-width: 420px; margin-inline: auto; color: var(--_ink); font-size: 15px; line-height: 20px; }
:where(.dark, [data-theme="dark"]) .bora-drawer { --_paper: #efe6d8; --_edge: #bfb19c; --_field: #262422; --_soft: #b5aa9d; }
.bora-drawer > svg { display: block; width: 100%; height: auto; overflow: visible; } .bora-drawer__shade { fill: rgb(66 38 14 / 0.3); }
.bora-drawer__folder { cursor: pointer; outline: 0; transition: transform 720ms var(--_ease); } .bora-drawer__folder path { fill: var(--_paper); stroke: var(--_edge); stroke-width: 0.8; transition: fill 420ms, stroke 420ms; } .bora-drawer .bora-drawer__folder .bora-drawer__back { fill: var(--_edge); } .bora-drawer .bora-drawer__folder .bora-drawer__rule { fill: none; }
.bora-drawer__folder text { fill: #5d5146; font-size: 9px; font-weight: 560; letter-spacing: -0.01em; transition: fill 420ms; } .bora-drawer__folder text[data-line] { font-size: 9.5px; font-weight: 440; opacity: 0; transition: opacity 420ms; }
@media (hover: hover) { .bora-drawer__folder:hover { transform: translateY(-13px); } } .bora-drawer__folder:focus-visible { transform: translateY(-13px); } .bora-drawer__folder:focus-visible path { stroke: #a8432a; stroke-width: 1.8; }
.bora-drawer .bora-drawer__folder[data-up] { transform: translateY(-56px); } .bora-drawer__folder[data-up] path { fill: #b5452b; stroke: #8f3019; } .bora-drawer .bora-drawer__folder[data-up] .bora-drawer__back { fill: #8f3019; } .bora-drawer__folder[data-up] text { fill: #fff4e6; } .bora-drawer__folder[data-up] text[data-line] { fill: #fbdcc9; opacity: 1; } .bora-drawer g:has(+ g > .bora-drawer__folder[data-up]) text, .bora-drawer g:has(+ g + g > .bora-drawer__folder[data-up]) text { opacity: 0; } .bora-drawer__folder[data-up] .bora-drawer__rule { stroke: rgb(255 244 230 / 0.32); }
.bora-drawer__grain { fill: none; stroke: rgb(92 54 20 / 0.2); stroke-width: 1; } .bora-drawer__plate { fill: #3b2a14; font-size: 11px; font-weight: 600; letter-spacing: -0.01em; }
.bora-drawer__find { position: relative; z-index: 1; display: flex; align-items: center; box-sizing: border-box; width: min(100%, 290px); height: 46px; margin-top: -26px; padding: 0 15px; border-radius: 13px; background: var(--_field); box-shadow: 0 0 0 1px rgb(70 45 20 / 0.1), 0 16px 30px -14px rgb(70 40 14 / 0.42); } .bora-drawer__find:focus-within { box-shadow: 0 0 0 2px #b5452b, 0 16px 30px -14px rgb(70 40 14 / 0.42); } .bora-drawer__find span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } .bora-drawer__find input { flex: 1; min-width: 0; height: 100%; padding: 0; border: 0; outline: 0; background: none; color: inherit; font: inherit; } .bora-drawer__find input::placeholder { color: var(--_soft); opacity: 1; } .bora-drawer__find input::-webkit-search-cancel-button { display: none; } .bora-drawer__find svg { flex: none; color: var(--_soft); }
:where(.dark, [data-theme="dark"]) .bora-drawer { color: #f3ece2; } .bora-drawer > p { min-height: 20px; margin: 12px 0 0; color: var(--_soft); }
@media (prefers-reduced-motion: reduce) { .bora-drawer * { transition: none !important; } }
`;
