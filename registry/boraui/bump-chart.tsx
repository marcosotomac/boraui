"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type BumpChartProps = {
  /** What the ranking is: "Most used assistants". */
  label: string;
  /** The moments, oldest first. */
  moments: string[];
  /** Two to six lines. Ranks start at 1, one for each moment. */
  series: { name: string; ranks: number[]; mark?: ReactNode }[];
  /** Row height in pixels. */
  row?: number;
  className?: string;
};

/** Who overtakes whom. Point at a line to follow it through the others, and press to keep it. */
export function BumpChart({ label, moments, series, row = 46, className }: BumpChartProps) {
  const [over, setOver] = useState<string | null>(null);
  const [kept, setKept] = useState<string | null>(null);
  const flat = useSmooth(series.flatMap((line) => line.ranks), 1000);
  const last = moments.length - 1, rows = Math.max(...series.flatMap((line) => line.ranks));
  if (last < 1) return <p className={className}>Not enough moments to draw {label.toLowerCase()}.</p>;
  const x = (i: number) => (i / last) * 100;
  const y = (rank: number) => ((rank - 0.5) / rows) * 100;
  const focus = over ?? kept;
  return (
    <>
      <style href="bora-bump-chart" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-bump ${className}` : "bora-bump"}>
        <figcaption><b>{label}</b></figcaption>
        <div className="bora-bump__frame" style={{ height: rows * row }} onPointerLeave={() => setOver(null)}>
          <div className="bora-bump__field" aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              {series.map((line, s) => {
                const d = line.ranks.map((_, i) => { const at = y(flat[s * moments.length + i]); if (!i) return `M0 ${at}`; const old = y(flat[s * moments.length + i - 1]), middle = (x(i - 1) + x(i)) / 2; return `C${middle} ${old} ${middle} ${at} ${x(i)} ${at}`; }).join("");
                return <g key={line.name} data-off={(focus !== null && focus !== line.name) || undefined} data-on={focus === line.name || undefined} onPointerEnter={() => setOver(line.name)} onClick={() => setKept(kept === line.name ? null : line.name)}><path d={d} style={{ stroke: `var(--_c${s + 1})` }} /><path className="bora-bump__hit" d={d} /></g>;
              })}
            </svg>
            {series.map((line, s) => line.ranks.map((rank, i) => <span key={`${line.name}${i}`} className="bora-bump__dot" data-off={(focus !== null && focus !== line.name) || undefined} data-on={focus === line.name || undefined} style={{ left: `${x(i)}%`, top: `${y(flat[s * moments.length + i])}%`, borderColor: `var(--_c${s + 1})`, animationDelay: `${200 + i * 90}ms` }} onPointerEnter={() => setOver(line.name)} onClick={() => setKept(kept === line.name ? null : line.name)}>{rank}</span>))}
          </div>
          <div className="bora-bump__names">
            {series.map((line, s) => {
              const moved = line.ranks[last - 1] - line.ranks[last];
              return (
                <button key={line.name} type="button" aria-pressed={kept === line.name} data-off={(focus !== null && focus !== line.name) || undefined} style={{ top: `${y(flat[s * moments.length + last])}%` }} onPointerEnter={() => setOver(line.name)} onFocus={() => setOver(line.name)} onBlur={() => setOver(null)} onClick={() => setKept(kept === line.name ? null : line.name)}>
                  {line.mark ?? <i style={{ background: `var(--_c${s + 1})` }} />}<b>{line.name}</b>
                  {moved !== 0 && <small aria-label={moved > 0 ? `up ${moved}` : `down ${-moved}`}><svg viewBox="0 0 10 10" aria-hidden="true"><path d={moved > 0 ? "M5 8V2.200M2.3 4.8 5 2l2.7 2.8" : "M5 2v5.800M2.3 5.2 5 8l2.7-2.8"} /></svg>{Math.abs(moved)}</small>}
                </button>
              );
            })}
          </div>
        </div>
        <div className="bora-bump__moments" aria-hidden="true">{moments.map((moment, i) => <span key={moment} style={{ left: `${x(i)}%` }}>{moment}</span>)}</div>
        <div className="bora-bump__sr">
          <table>
            <caption>{label}</caption>
            <thead><tr><th scope="col">Name</th>{moments.map((moment) => <th key={moment} scope="col">{moment}</th>)}</tr></thead>
            <tbody>{series.map((line) => <tr key={line.name}><th scope="row">{line.name}</th>{line.ranks.map((rank, i) => <td key={i}>{rank}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </figure>
    </>
  );
}

/** Numbers that glide to their next value instead of jumping. */
function useSmooth(goal: number[], ms = 820) {
  const [shown, setShown] = useState(goal);
  const live = useRef(goal);
  const key = goal.join();
  useEffect(() => {
    const old = live.current, last = Math.max(1, goal.length - 1);
    if (old.join() === key) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { live.current = goal; setShown(goal); return; }
    const from = old.length === goal.length ? old : goal.map((value, i) => old[Math.round((i / last) * (old.length - 1))] ?? value);
    let frame = 0, start = 0;
    const step = (now: number) => {
      start ||= now;
      const part = Math.min(1, (now - start) / ms), ease = 1 - (1 - part) ** 4;
      live.current = goal.map((value, i) => from[i] + (value - from[i]) * ease);
      setShown(live.current);
      if (part < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key]);
  return shown.length === goal.length ? shown : goal;
}

const css = `
.bora-bump {
  /* bora tokens: set the --bora-* variables once to theme every component */
  --_ink: var(--bora-ink, #18181b);
  --_muted: var(--bora-muted, #68686f);
  --_surface: var(--bora-surface, #ffffff);
  --_subtle: var(--bora-subtle, rgb(24 24 27 / 0.05));
  --_edge: var(--bora-edge, rgb(0 0 0 / 0.07));
  --_line: var(--bora-line, #8c8c94);
  --_primary: var(--bora-primary, #18181b);
  --_on-primary: var(--bora-on-primary, #fafafa);
  --_focus: var(--bora-focus, #0e7490);
  --_danger: var(--bora-danger, #b42318);
  --_success: var(--bora-success, #18794e);
  --_warning: var(--bora-warning, #8a5a00);
  --_info: var(--bora-info, #1d5fae);
  --_chart: var(--bora-chart, #257de0);
  --_radius: var(--bora-radius, 10px);
  --_radius-card: var(--bora-radius-card, 18px);
  --_ease: cubic-bezier(0.22, 1, 0.36, 1);
  --_shadow: 0 0 0 1px var(--_edge), 0 1px 2px rgb(0 0 0 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.1);
  --_shadow-float: 0 0 0 1px var(--_edge), 0 4px 12px -2px rgb(0 0 0 / 0.06), 0 24px 48px -12px rgb(0 0 0 / 0.18);
}
:where(.dark, [data-theme="dark"]) .bora-bump {
  --_ink: var(--bora-ink, #f1f1f3);
  --_muted: var(--bora-muted, #a0a0a8);
  --_surface: var(--bora-surface, #1b1b1e);
  --_subtle: var(--bora-subtle, rgb(255 255 255 / 0.07));
  --_edge: var(--bora-edge, rgb(255 255 255 / 0.08));
  --_line: var(--bora-line, #74747d);
  --_primary: var(--bora-primary, #f1f1f3);
  --_on-primary: var(--bora-on-primary, #18181b);
  --_focus: var(--bora-focus, #22b8d6);
  --_danger: var(--bora-danger, #ff9385);
  --_success: var(--bora-success, #5fcf9a);
  --_warning: var(--bora-warning, #e8b44a);
  --_info: var(--bora-info, #7db8f7);
  --_chart: var(--bora-chart, #338ced);
  --_shadow: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.5);
  --_shadow-float: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.04), 0 24px 48px -12px rgb(0 0 0 / 0.7);
}
.bora-bump { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-bump { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-bump figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-bump figcaption b, .bora-bump__tip b { color: var(--_ink); font-weight: 550; }
.bora-bump__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-bump__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-bump__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-bump__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-bump__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-bump__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-bump__tip[data-on="true"] { opacity: 1; }
.bora-bump__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-bump__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-bump__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-bump__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-bump, .bora-bump * { animation: none !important; transition: none !important; } }
.bora-bump { --names: 138px; }
.bora-bump__frame { position: relative; }
.bora-bump__field { position: absolute; inset: 0 var(--names) 0 14px; }
.bora-bump__field > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; animation: bora-bump-in 1500ms var(--_ease) both; }
.bora-bump__field path { fill: none; stroke-width: 2.5; stroke-linecap: round; vector-effect: non-scaling-stroke; transition: stroke-width 320ms; }
.bora-bump__field .bora-bump__hit { stroke: transparent; stroke-width: 24; cursor: pointer; }
.bora-bump__field g, .bora-bump__dot, .bora-bump__names button { transition: opacity 320ms, scale 460ms var(--_ease); }
.bora-bump [data-off] { opacity: 0.22; }
.bora-bump__names button[data-off] { opacity: 0.6; }
.bora-bump g[data-on] path:first-child { stroke-width: 3.5; }
.bora-bump__dot { position: absolute; display: grid; place-items: center; box-sizing: border-box; width: 25px; height: 25px; border: 2px solid; border-radius: 50%; background: var(--_surface); color: var(--_ink); font-size: 12px; line-height: 1; cursor: pointer; translate: -50% -50%; animation: bora-bump-dot 620ms cubic-bezier(0.3, 1.5, 0.5, 1) backwards; }
.bora-bump__dot[data-on] { scale: 1.12; }
.bora-bump__names { position: absolute; inset: 0 0 0 auto; width: calc(var(--names) - 20px); }
.bora-bump__names button { position: absolute; left: 0; display: flex; align-items: center; gap: 8px; max-width: 100%; height: 36px; margin: 0; padding: 0 9px; border: 0; border-radius: 12px 4px 12px 4px; background: none; color: var(--_muted); font: inherit; font-size: 13px; cursor: pointer; translate: 0 -50%; }
.bora-bump__names button:is(:hover, [aria-pressed="true"]) { background: var(--_subtle); }
.bora-bump__names button:focus-visible { outline: 2px solid var(--_focus); }
.bora-bump__names button > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-bump__names b { overflow: hidden; color: var(--_ink); font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bora-bump__names small { display: flex; align-items: center; gap: 1px; font-size: 12px; }
.bora-bump__names small svg { width: 10px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
.bora-bump__moments { position: relative; height: 17px; margin: 6px var(--names) 0 14px; }
.bora-bump__moments span { position: absolute; translate: -50% 0; }
@keyframes bora-bump-in { from { clip-path: inset(-10% 100% -10% -5%); } to { clip-path: inset(-10% -5% -10% -5%); } }
@keyframes bora-bump-dot { from { opacity: 0; scale: 0.3; } }
@media (max-width: 520px) { .bora-bump { --names: 104px; } .bora-bump__names button { padding-inline: 4px; } .bora-bump__names small { display: none; } .bora-bump__dot { width: 21px; height: 21px; font-size: 11px; } }
`;
