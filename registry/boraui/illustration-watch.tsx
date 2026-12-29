"use client";

import { useState, type CSSProperties } from "react";
import { feel } from "./touch-feel";

export type WatchItem = { name: string; /** Not there yet. */ missing?: boolean };
export type IllustrationWatchProps = {
  title: string;
  items: WatchItem[];
  /** What the button beside a missing one says, before and after. */
  ask?: string;
  asked?: string;
  defaultOn?: boolean;
  onAsk?: (item: WatchItem) => void;
  className?: string;
};

/** A list that keeps an eye on what has to be there. Turn it on and it goes down the rows. */
export function IllustrationWatch({ title, items, ask = "Ask for it", asked = "Asked", defaultOn = true, onAsk, className }: IllustrationWatchProps) {
  const [on, setOn] = useState(defaultOn), [sent, setSent] = useState<string[]>([]);
  return (
    <div className={className ? `bora-watchlist ${className}` : "bora-watchlist"} data-on={on || undefined}>
      <style href="bora-illustration-watch" precedence="default">
        {css}
      </style>
      <button type="button" role="switch" aria-checked={on} className="bora-watchlist__top" onClick={() => { feel("tap"); setOn(!on); }}>
        <svg viewBox="0 0 26 20" width="26" height="20" aria-hidden="true"><path d="M2 10C5.5 4.5 9 2.5 13 2.5S20.5 4.5 24 10C20.5 15.5 17 17.5 13 17.5S5.5 15.5 2 10Z" /><circle cx="13" cy="10" r="3.6" /><path className="bora-watchlist__lid" d="M2 10c3.5 4.5 7 6 11 6s7.5-1.5 11-6M7 14.5 5.5 17M13 16v3M19 14.5l1.5 2.5" /></svg>
        <b>{title}</b><i />
      </button>
      <ul>{items.map((item, i) => { const done = sent.includes(item.name); return (
        <li key={item.name} data-missing={item.missing || undefined} data-asked={done || undefined} style={{ "--i": i } as CSSProperties}><svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true"><rect x="2" y="2" width="18" height="18" rx="6" />{done ? <path d="M7 11h.01M11 11h.01M15 11h.01" /> : item.missing ? <path d="M11 6.5v5.5M11 15.3v.1" /> : <path pathLength="1" d="m6.5 11.5 3 3 6-7" />}</svg><span>{item.name}</span>{item.missing && <button type="button" disabled={!on || done} aria-label={`${done ? asked : ask}: ${item.name}`} onClick={() => { feel("done"); setSent([...sent, item.name]); onAsk?.(item); }}>{done ? asked : ask}</button>}</li>); })}</ul>
    </div>
  );
}

const css = `
.bora-watchlist { --_card: #fff; --_tray: #f1ede6; --_ink: #2a221b; --_soft: #6f6458; --_line: #ddd3c5; --_edge: rgb(70 45 20 / 0.09); --_red: #ad3f26; --_wash: #fbeae3; --_green: #3f6f4c; --_mint: #e6f0e4; --_drop: 0 18px 34px -20px rgb(70 40 14 / 0.42), 0 2px 5px -2px rgb(70 40 14 / 0.12); --_ease: cubic-bezier(0.22, 1, 0.36, 1); box-sizing: border-box; width: 100%; max-width: 400px; margin-inline: auto; color: var(--_ink); font-size: 14px; line-height: 20px; letter-spacing: -0.005em; } :where(.dark, [data-theme="dark"]) .bora-watchlist { --_card: #2a2724; --_tray: #1f1d1b; --_ink: #f3ece2; --_soft: #b5aa9d; --_line: #4a433b; --_edge: rgb(255 240 220 / 0.1); --_red: #f0957b; --_wash: #46271e; --_green: #9fcfaa; --_mint: #24382a; --_drop: 0 18px 34px -18px rgb(0 0 0 / 0.7); }
.bora-watchlist { padding: 5px; border-radius: 20px; background: var(--_tray); box-shadow: 0 0 0 1px var(--_edge), var(--_drop); max-width: 340px; } .bora-watchlist__top { display: flex; align-items: center; gap: 11px; box-sizing: border-box; width: 100%; height: 54px; padding: 0 14px; border: 0; border-radius: 15px; background: var(--_card); box-shadow: 0 0 0 1px var(--_edge), 0 8px 16px -12px rgb(70 40 14 / 0.4); color: inherit; font: inherit; text-align: left; cursor: pointer; } .bora-watchlist button:focus-visible { outline: 2px solid var(--_red); outline-offset: 2px; } .bora-watchlist__top b { flex: 1; font-weight: 560; }
.bora-watchlist__top svg { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; overflow: visible; } .bora-watchlist__top circle { fill: currentColor; stroke: none; } .bora-watchlist__top :is(path, circle) { transition: opacity 260ms; } .bora-watchlist__top .bora-watchlist__lid { opacity: 0; } .bora-watchlist:not([data-on]) .bora-watchlist__top :is(path, circle):not(.bora-watchlist__lid) { opacity: 0; } .bora-watchlist:not([data-on]) .bora-watchlist__top .bora-watchlist__lid { opacity: 1; }
.bora-watchlist__top i { position: relative; width: 42px; height: 25px; border-radius: 9px; background: var(--_line); transition: background 360ms; } .bora-watchlist__top i::after { content: ""; position: absolute; top: 3px; left: 3px; width: 19px; height: 19px; border-radius: 6.5px; background: #fff; box-shadow: 0 1px 3px rgb(50 30 10 / 0.3); transition: transform 460ms var(--_ease); } .bora-watchlist[data-on] .bora-watchlist__top i { background: #4d8059; } .bora-watchlist[data-on] .bora-watchlist__top i::after { transform: translateX(17px); }
.bora-watchlist ul { margin: 0; padding: 8px 9px 7px; list-style: none; } .bora-watchlist li { display: flex; align-items: center; gap: 11px; height: 46px; padding-inline: 5px; } .bora-watchlist li span { flex: 1; min-width: 0; color: var(--_soft); transition: color 360ms calc(var(--i) * 110ms); } .bora-watchlist[data-on] li span { color: var(--_ink); }
.bora-watchlist li svg { flex: none; fill: none; stroke: var(--_line); stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; } .bora-watchlist li rect { transition: fill 360ms calc(var(--i) * 110ms), stroke 360ms calc(var(--i) * 110ms); } .bora-watchlist li path { opacity: 0; transition: opacity 260ms calc(var(--i) * 110ms); } .bora-watchlist li path[pathLength] { stroke-dasharray: 1; stroke-dashoffset: 1; transition: opacity 60ms calc(var(--i) * 110ms), stroke-dashoffset 460ms calc(var(--i) * 110ms) var(--_ease); } .bora-watchlist[data-on] li rect { fill: var(--_mint); stroke: transparent; } .bora-watchlist[data-on] li path { opacity: 1; stroke: var(--_green); stroke-dashoffset: 0; } .bora-watchlist[data-on] li[data-missing] rect { fill: var(--_wash); } .bora-watchlist[data-on] li[data-missing] path { stroke: var(--_red); }
.bora-watchlist[data-on] li[data-asked] rect { fill: var(--_line); } .bora-watchlist[data-on] li[data-asked] path { stroke: var(--_ink); stroke-width: 2.2; }
.bora-watchlist li button { height: 32px; padding: 0 11px; border: 0; border-radius: 9px; background: var(--_card); box-shadow: 0 0 0 1px var(--_edge), 0 3px 6px -3px rgb(70 40 14 / 0.25); color: var(--_red); font: inherit; font-size: 13px; font-weight: 520; cursor: pointer; transition: opacity 360ms, color 300ms; } .bora-watchlist li button:disabled { box-shadow: none; background: none; color: var(--_soft); cursor: default; } .bora-watchlist:not([data-on]) li button { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .bora-watchlist *, .bora-watchlist *::after { animation: none !important; transition: none !important; } }
`;
