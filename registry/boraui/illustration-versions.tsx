"use client";

import { useState, type CSSProperties } from "react";

export type PaperVersion = { /** What this version is called. */ name: string; /** What it says, line by line. Both versions use the same names. */ lines: Record<string, string> };
export type IllustrationVersionsProps = {
  title: string;
  before: PaperVersion;
  after: PaperVersion;
  /** Where the edge starts, from 0 to 100. */
  defaultEdge?: number;
  className?: string;
};

/** Two versions of one paper, one on top of the other. Slide the edge and see what changed. */
export function IllustrationVersions({ title, before, after, defaultEdge = 64, className }: IllustrationVersionsProps) {
  const [edge, setEdge] = useState(defaultEdge), names = Object.keys({ ...before.lines, ...after.lines }), changed = names.filter((name) => before.lines[name] !== after.lines[name]);
  const paper = (one: PaperVersion, side: "before" | "after") => (
    <div className="bora-versions__paper" data-side={side}><p><b>{title}</b><em>{one.name}</em></p><dl>{names.map((name) => <div key={name} data-changed={changed.includes(name) || undefined}><dt>{name}</dt><dd><span>{one.lines[name] ?? "Not there"}</span></dd></div>)}</dl></div>
  );
  return (
    <div className={className ? `bora-versions ${className}` : "bora-versions"} style={{ "--edge": `${edge}%` } as CSSProperties}>
      <style href="bora-illustration-versions" precedence="default">
        {css}
      </style>
      <div className="bora-versions__stack">
        {paper(before, "before")}{paper(after, "after")}
        <input type="range" min={0} max={100} value={edge} aria-label={`Between ${before.name} and ${after.name}`} aria-valuetext={`${edge}% ${before.name}`} onChange={(event) => setEdge(+event.target.value)} />
        <i aria-hidden="true"><svg viewBox="0 0 22 22" width="22" height="22"><path d="m8 7-4 4 4 4M14 7l4 4-4 4" /></svg></i>
      </div>
      <p className="bora-versions__sum">{changed.length ? `Changed: ${changed.join(", ").toLowerCase()}` : "Nothing changed"}</p>
    </div>
  );
}

const css = `
.bora-versions { --_card: #fff; --_tray: #f1ede6; --_ink: #2a221b; --_soft: #6f6458; --_line: #ddd3c5; --_edge: rgb(70 45 20 / 0.09); --_red: #ad3f26; --_wash: #fbeae3; --_green: #3f6f4c; --_mint: #e6f0e4; --_drop: 0 18px 34px -20px rgb(70 40 14 / 0.42), 0 2px 5px -2px rgb(70 40 14 / 0.12); --_ease: cubic-bezier(0.22, 1, 0.36, 1); box-sizing: border-box; width: 100%; max-width: 400px; margin-inline: auto; color: var(--_ink); font-size: 14px; line-height: 20px; letter-spacing: -0.005em; } :where(.dark, [data-theme="dark"]) .bora-versions { --_card: #2a2724; --_tray: #1f1d1b; --_ink: #f3ece2; --_soft: #b5aa9d; --_line: #4a433b; --_edge: rgb(255 240 220 / 0.1); --_red: #f0957b; --_wash: #46271e; --_green: #9fcfaa; --_mint: #24382a; --_drop: 0 18px 34px -18px rgb(0 0 0 / 0.7); }
.bora-versions__stack { position: relative; display: grid; } .bora-versions__paper { grid-area: 1 / 1; padding: 18px 20px 10px; border-radius: 5px; background: var(--_card); box-shadow: 0 0 0 1px var(--_edge), var(--_drop); } .bora-versions__paper[data-side="after"] { box-shadow: 0 0 0 1px var(--_edge); clip-path: inset(0 0 0 var(--edge)); }
.bora-versions__paper p { display: flex; justify-content: space-between; margin: 0 0 12px; } .bora-versions__paper p b { font-weight: 600; } .bora-versions__paper em { font-style: normal; color: var(--_red); } .bora-versions__paper[data-side="after"] em { color: var(--_green); } .bora-versions__paper[data-side="before"] :is(em, dd) { margin-right: 41%; }
.bora-versions dl { margin: 0; } .bora-versions dl div { display: flex; align-items: center; justify-content: space-between; height: 42px; border-top: 1px solid var(--_line); } .bora-versions dt { color: var(--_soft); } .bora-versions dd { margin: 0 0 0 auto; font-weight: 500; font-variant-numeric: tabular-nums; } .bora-versions dd span { padding: 3px 7px; margin-right: -7px; border-radius: 6px; white-space: nowrap; } .bora-versions [data-side="before"] [data-changed] span { background: var(--_wash); color: var(--_red); text-decoration: line-through; text-decoration-thickness: 1px; } .bora-versions [data-side="after"] [data-changed] span { background: var(--_mint); color: var(--_green); }
.bora-versions__stack input { position: absolute; z-index: 2; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; touch-action: pan-y; } .bora-versions__stack > i { position: absolute; z-index: 1; top: -12px; bottom: -12px; left: var(--edge); width: 2px; margin-left: -1px; border-radius: 2px; background: var(--_red); pointer-events: none; } .bora-versions__stack > i svg { position: absolute; bottom: -6px; left: -16px; box-sizing: content-box; padding: 6px; border-radius: 11px; background: var(--_red); fill: none; stroke: var(--_card); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; box-shadow: 0 8px 16px -6px rgb(90 30 10 / 0.6); } .bora-versions__stack input:focus-visible + i svg { outline: 2px solid var(--_ink); outline-offset: 2px; }
.bora-versions__sum { margin: 32px 0 0; color: var(--_soft); text-align: center; }
@media (prefers-reduced-motion: reduce) { .bora-versions *, .bora-versions *::after { animation: none !important; transition: none !important; } }
`;
