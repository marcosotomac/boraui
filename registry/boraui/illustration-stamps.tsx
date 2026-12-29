"use client";

import { useId, useState, type CSSProperties } from "react";
import { feel } from "./touch-feel";

export type StampDesk = { /** Who holds the stamp. */ desk: string; /** One word, what the stamp leaves on the paper. */ mark: string; /** The small line under it. */ date?: string };
export type IllustrationStampsProps = {
  /** Three fit a paper. */
  desks: StampDesk[];
  title: string;
  note?: string;
  /** How many have stamped it already. */
  defaultStamped?: number;
  onStamp?: (desk: StampDesk) => void;
  className?: string;
};

const lean = [-7, 4, -3, 8], inks = ["#ad3f26", "#2f5d7c", "#3f6f4c", "#8a5a12"];
/** A paper that has to go past every desk. Press a rubber stamp and it leaves its mark. */
export function IllustrationStamps({ desks, title, note, defaultStamped = 1, onStamp, className }: IllustrationStampsProps) {
  const id = useId(), [marks, setMarks] = useState(() => desks.map((_, i) => i < defaultStamped)), [pressed, setPressed] = useState<number>(), left = marks.filter((mark) => !mark).length;
  const press = (i: number) => { feel(marks[i] ? "tap" : "done"); setPressed(i); if (!marks[i]) onStamp?.(desks[i]); setMarks(marks.map((mark, j) => (j === i ? !mark : mark))); };
  return (
    <div className={className ? `bora-inkpad ${className}` : "bora-inkpad"} style={{ "--n": desks.length } as CSSProperties}>
      <style href="bora-illustration-stamps" precedence="default">
        {css}
      </style>
      <svg width="0" height="0" aria-hidden="true"><filter id={id} x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="4" result="grain" /><feDisplacementMap in="SourceGraphic" in2="grain" scale="1.7" result="rough" /><feColorMatrix in="grain" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 4.7" result="holes" /><feComposite in="rough" in2="holes" operator="in" /></filter></svg>
      <div className="bora-inkpad__paper">
        <p><b>{title}</b>{note && <span>{note}</span>}</p><i /><i /><i />
        <ul>{desks.map((one, i) => <li key={one.desk} data-on={marks[i] || undefined} style={{ "--ink": inks[i % 4], "--lean": `${lean[i % 4]}deg` } as CSSProperties}><span aria-hidden={!marks[i] || undefined} style={{ filter: `url(#${id})` }}><b>{one.mark}</b>{one.date && <small>{one.date}</small>}</span></li>)}</ul>
      </div>
      <div className="bora-inkpad__desks">{desks.map((one, i) => <button key={one.desk} type="button" aria-pressed={marks[i]} aria-label={`${one.desk}: ${one.mark}`} onClick={() => press(i)}>
        <svg key={pressed === i ? `on${marks[i]}` : "off"} data-press={(pressed === i && marks[i]) || undefined} viewBox="0 0 64 74" width="64" height="74" aria-hidden="true"><path d="M32 3c8.5 0 14 5.5 14 12.5 0 8-7.5 10-7.5 20 0 5 1.5 8 4.5 11H21c3-3 4.5-6 4.5-11 0-10-7.5-12-7.5-20C18 8.5 23.5 3 32 3Z" fill="#c08d58" /><path d="M27 6.5c-4 1.5-6 5-5.5 9.500.5 4 3 6 4.5 9" fill="none" stroke="#f1d2a6" strokeWidth="2.2" strokeLinecap="round" /><path d="M46 15.5c0 8-7.5 10-7.5 20 0 5 1.5 8 4.5 11h-6c-2-4-2.5-8-2-13 .6-7 7-9 8-19Z" fill="#99683a" opacity=".55" /><rect x="8" y="46" width="48" height="13" rx="3" fill="#8a5a30" /><rect x="8" y="46" width="48" height="4" rx="2" fill="#b98350" /><path d="M11 59h42v6a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2Z" fill={inks[i % 4]} /></svg>
        <span>{one.desk}</span></button>)}</div>
      <p className="bora-inkpad__sum" role="status">{left ? `${left} ${left === 1 ? "stamp" : "stamps"} to go` : "Stamped by every desk"}</p>
    </div>
  );
}

const css = `
.bora-inkpad { --_card: #fff; --_tray: #f1ede6; --_ink: #2a221b; --_soft: #6f6458; --_line: #ddd3c5; --_edge: rgb(70 45 20 / 0.09); --_red: #ad3f26; --_wash: #fbeae3; --_green: #3f6f4c; --_mint: #e6f0e4; --_drop: 0 18px 34px -20px rgb(70 40 14 / 0.42), 0 2px 5px -2px rgb(70 40 14 / 0.12); --_ease: cubic-bezier(0.22, 1, 0.36, 1); box-sizing: border-box; width: 100%; max-width: 400px; margin-inline: auto; color: var(--_ink); font-size: 14px; line-height: 20px; letter-spacing: -0.005em; } :where(.dark, [data-theme="dark"]) .bora-inkpad { --_card: #2a2724; --_tray: #1f1d1b; --_ink: #f3ece2; --_soft: #b5aa9d; --_line: #4a433b; --_edge: rgb(255 240 220 / 0.1); --_red: #f0957b; --_wash: #46271e; --_green: #9fcfaa; --_mint: #24382a; --_drop: 0 18px 34px -18px rgb(0 0 0 / 0.7); }
.bora-inkpad > svg { position: absolute; } .bora-inkpad__paper { position: relative; padding: 18px 20px 20px; border-radius: 5px; background: #fffdf8; color: #2a221b; box-shadow: 0 0 0 1px var(--_edge), var(--_drop); } .bora-inkpad__paper p { display: flex; justify-content: space-between; gap: 12px; margin: 0 0 14px; } .bora-inkpad__paper p b { font-weight: 600; } .bora-inkpad__paper p span { color: #6f6458; font-variant-numeric: tabular-nums; } .bora-inkpad__paper > i { display: block; height: 1px; margin-top: 11px; background: #ddd3c5; } .bora-inkpad__paper > i:nth-of-type(2) { width: 82%; } .bora-inkpad__paper > i:nth-of-type(3) { width: 58%; }
.bora-inkpad__paper ul { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 8px; margin: 20px 0 0; padding: 0; list-style: none; } .bora-inkpad__paper li { display: grid; place-items: center; height: 84px; container-type: inline-size; border: 1px dashed #ddd3c5; border-radius: 8px; } .bora-inkpad__paper li span { display: grid; justify-items: center; box-sizing: border-box; padding: 4px 5px 3px; border: 2px solid var(--ink); border-radius: 5px; color: var(--ink); opacity: 0; transform: rotate(var(--lean)) scale(1.05); transition: opacity 200ms; } .bora-inkpad__paper li[data-on] span { opacity: 0.92; transition-delay: 330ms; } .bora-inkpad__paper li b { font-size: clamp(12px, 14.5cqi, 15px); line-height: 18px; font-weight: 700; letter-spacing: 0; } .bora-inkpad__paper li small { font-size: 11px; line-height: 14px; font-weight: 600; font-variant-numeric: tabular-nums; }
.bora-inkpad__desks { position: relative; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 8px; margin-top: -16px; padding-inline: 20px; } .bora-inkpad__desks button { display: grid; justify-items: center; gap: 5px; padding: 0 0 4px; border: 0; border-radius: 10px; background: none; color: var(--_soft); font: inherit; cursor: pointer; } .bora-inkpad__desks button:focus-visible { outline: 2px solid var(--_red); outline-offset: 2px; } .bora-inkpad__desks svg { overflow: visible; filter: drop-shadow(0 9px 7px rgb(70 40 14 / 0.26)); transition: transform 420ms var(--_ease); } @media (hover: hover) { .bora-inkpad__desks button:hover svg:not([data-press]) { transform: translateY(-5px); } } .bora-inkpad__desks svg[data-press] { animation: bora-inkpad-press 860ms cubic-bezier(0.4, 0, 0.2, 1); } @keyframes bora-inkpad-press { 0% { transform: none; } 24% { transform: translateY(-128px) rotate(-4deg); } 38%, 47% { transform: translateY(-104px) rotate(0deg) scaleY(0.96); } 66% { transform: translateY(-132px) rotate(3deg); } 100% { transform: none; } }
.bora-inkpad__sum { margin: 10px 0 0; color: var(--_soft); text-align: center; }
@media (prefers-reduced-motion: reduce) { .bora-inkpad *, .bora-inkpad *::after { animation: none !important; transition: none !important; } }
`;
