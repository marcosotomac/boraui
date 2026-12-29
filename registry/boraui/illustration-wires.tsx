"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { AppLogo, appTitle, type AppName } from "./app-logo";
import { feel } from "./touch-feel";

export type WiresSource = { app: AppName; /** What comes from there. */ file: string };
export type IllustrationWiresProps = {
  /** Between two and four. */
  sources: WiresSource[];
  title: string;
  /** Said at the end of the wire while something is missing, and when nothing is. */
  waiting?: string;
  done?: string;
  /** How many have arrived already. */
  defaultArrived?: number;
  onArrive?: (source: WiresSource) => void;
  className?: string;
};

/** Papers come down the wires from the apps where they live. Press an app and its paper arrives. */
export function IllustrationWires({ sources, title, waiting = "Still waiting", done = "Everything is here", defaultArrived = 1, onArrive, className }: IllustrationWiresProps) {
  const [here, setHere] = useState(() => sources.map((_, i) => i < defaultArrived)), count = here.filter(Boolean).length, [landed, setLanded] = useState(count), [told, setTold] = useState(count === sources.length), all = landed === sources.length;
  // The count waits for the paper to land, and the answer waits for the last wire
  useEffect(() => { const wait = setTimeout(() => setLanded(count), count > landed ? 760 : 0); return () => clearTimeout(wait); }, [count, landed]);
  useEffect(() => { const wait = setTimeout(() => setTold(all), all ? 640 : 0); return () => clearTimeout(wait); }, [all]);
  const press = (i: number) => { feel(here[i] ? "off" : "done"); if (!here[i]) onArrive?.(sources[i]); setHere(here.map((was, j) => (j === i ? !was : was))); };
  return (
    <div className={className ? `bora-wires ${className}` : "bora-wires"} style={{ "--n": sources.length } as CSSProperties}>
      <style href="bora-illustration-wires" precedence="default">
        {css}
      </style>
      <div className="bora-wires__apps">{sources.map((one, i) => <button key={one.app} type="button" aria-pressed={here[i]} aria-label={`${one.file}, from ${appTitle(one.app)}`} onClick={() => press(i)}><AppLogo app={one.app} size={26} label={null} /></button>)}</div>
      <svg className="bora-wires__in" viewBox="0 0 400 58" preserveAspectRatio="none" aria-hidden="true">{sources.map((one, i) => { const x = ((i + 0.5) / sources.length) * 400, d = `M${x} 0C${x} 34 200 20 200 58`; return <g key={one.app}><path d={d} /><path d={d} pathLength="1" data-run={here[i] || undefined} /></g>; })}</svg>
      <div className="bora-wires__card">
        <p><b>{title}</b><span>{landed} of {sources.length}</span></p>
        <ul>{sources.map((one, i) => <li key={one.app} data-here={here[i] || undefined}><span><svg viewBox="0 0 16 18" width="14" height="16" aria-hidden="true"><path d="M2.5 1h7L14 5.5V17H2.5ZM9.5 1v4.5H14M5 9.5h6M5 12.5h4" /></svg>{one.file}</span></li>)}</ul>
      </div>
      <svg className="bora-wires__out" viewBox="0 0 2 34" aria-hidden="true"><path d="M1 0V34" /><path d="M1 0V34" pathLength="1" data-run={all || undefined} /></svg>
      <p className="bora-wires__end" role="status" data-all={told || undefined}><svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M3 9.5 7 13.5 15 4.5" pathLength="1" /></svg>{told ? done : waiting}</p>
    </div>
  );
}

const css = `
.bora-wires { --_card: #fff; --_tray: #f1ede6; --_ink: #2a221b; --_soft: #6f6458; --_line: #ddd3c5; --_edge: rgb(70 45 20 / 0.09); --_red: #ad3f26; --_wash: #fbeae3; --_green: #3f6f4c; --_mint: #e6f0e4; --_drop: 0 18px 34px -20px rgb(70 40 14 / 0.42), 0 2px 5px -2px rgb(70 40 14 / 0.12); --_ease: cubic-bezier(0.22, 1, 0.36, 1); box-sizing: border-box; width: 100%; max-width: 400px; margin-inline: auto; color: var(--_ink); font-size: 14px; line-height: 20px; letter-spacing: -0.005em; } :where(.dark, [data-theme="dark"]) .bora-wires { --_card: #2a2724; --_tray: #1f1d1b; --_ink: #f3ece2; --_soft: #b5aa9d; --_line: #4a433b; --_edge: rgb(255 240 220 / 0.1); --_red: #f0957b; --_wash: #46271e; --_green: #9fcfaa; --_mint: #24382a; --_drop: 0 18px 34px -18px rgb(0 0 0 / 0.7); }
.bora-wires { display: grid; justify-items: center; }
.bora-wires__apps { display: grid; grid-template-columns: repeat(var(--n), 1fr); width: 100%; justify-items: center; } .bora-wires__apps button { display: grid; place-items: center; width: 54px; height: 54px; padding: 0; border: 0; border-radius: 15px; background: var(--_card); box-shadow: 0 0 0 1px var(--_edge), var(--_drop); cursor: pointer; transition: transform 420ms var(--_ease); } .bora-wires__apps button:active { transform: scale(0.94); } .bora-wires__apps button:focus-visible { outline: 2px solid var(--_red); outline-offset: 3px; } @media (hover: hover) { .bora-wires__apps button:hover { transform: translateY(-3px); } }
.bora-wires > svg { display: block; overflow: visible; } .bora-wires__in { width: 100%; height: 58px; } .bora-wires__out { width: 2px; height: 34px; } .bora-wires > svg path { fill: none; stroke: var(--_line); stroke-width: 1.4; vector-effect: non-scaling-stroke; } .bora-wires > svg path[pathLength] { stroke: var(--_red); stroke-width: 2; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; } .bora-wires > svg path[data-run] { opacity: 1; animation: bora-wires-run 1000ms cubic-bezier(0.5, 0, 0.2, 1) both; }
@keyframes bora-wires-run { from { stroke-dasharray: 0.3 1; stroke-dashoffset: 0.3; } 70% { stroke-dasharray: 0.3 1; stroke-dashoffset: -0.75; opacity: 1; } to { stroke-dasharray: 0.3 1; stroke-dashoffset: -1; opacity: 0; } }
.bora-wires__card { box-sizing: border-box; width: 100%; padding: 4px; border-radius: 18px; background: var(--_tray); box-shadow: 0 0 0 1px var(--_edge), var(--_drop); } .bora-wires__card p { display: flex; justify-content: space-between; margin: 0; padding: 9px 13px; } .bora-wires__card b { font-weight: 560; } .bora-wires__card p span { color: var(--_soft); font-variant-numeric: tabular-nums; } .bora-wires__card ul { display: grid; gap: 6px; margin: 0; padding: 10px; border-radius: 14px; background: var(--_card); box-shadow: 0 0 0 1px var(--_edge); list-style: none; }
.bora-wires__card li { min-width: 0; height: 36px; border: 1px dashed var(--_line); border-radius: 9px; } .bora-wires__card li span { display: flex; align-items: center; gap: 9px; box-sizing: border-box; height: 36px; margin: -1px; padding: 0 11px; border-radius: 9px; background: var(--_tray); opacity: 0; transform: translateY(-14px); transition: opacity 260ms, transform 520ms var(--_ease); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; } .bora-wires__card li[data-here] span { opacity: 1; transform: none; transition-delay: 560ms; } .bora-wires__card li svg { flex: none; fill: none; stroke: var(--_red); stroke-width: 1.3; stroke-linejoin: round; stroke-linecap: round; }
.bora-wires__end { display: flex; align-items: center; gap: 9px; margin: 0; padding: 11px 16px 11px 13px; border-radius: 13px; background: var(--_card); box-shadow: 0 0 0 1px var(--_edge), var(--_drop); color: var(--_soft); transition: color 400ms; } .bora-wires__end svg { fill: none; stroke: var(--_line); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; } .bora-wires__end path { stroke-dasharray: 1; } .bora-wires__end[data-all] { color: var(--_ink); } .bora-wires__end[data-all] path { stroke: var(--_green); animation: bora-wires-tick 520ms var(--_ease) both; } @keyframes bora-wires-tick { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .bora-wires *, .bora-wires *::after { animation: none !important; transition: none !important; } }
`;
