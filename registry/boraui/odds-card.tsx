"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { RollingNumber } from "./rolling-number";
import { feel } from "./touch-feel";

export type Odd = {
  id: string;
  label: string;
  /** How likely it is, from 0 to 100. */
  chance: number;
  /** How likely it was, from the oldest to now. All of them as long. */
  past?: number[];
  icon?: ReactNode;
  color?: string;
};

export type OddsCardProps = {
  title: string;
  icon?: ReactNode;
  /** When it ends: "Closes Friday". */
  when?: string;
  /** It is happening right now. */
  live?: boolean;
  /** How much is on it: "12.4k points". */
  volume?: string;
  odds: Odd[];
  /** What people can put on it. */
  stakes?: number[];
  unit?: string;
  /** Called with the outcome and how much. Leave it out to only show the odds. */
  onPick?: (id: string, stake: number) => void;
  /** Says when each point of the past was. */
  whenOf?: (index: number, count: number) => string;
  className?: string;
};

const COLORS = ["#b5452b", "#e2a043", "#5d8a80", "#8c857a"];
const CW = 320, CH = 84;

/** What people think will happen. Pass over the line and every number goes back to that moment; press one to say what you think. */
export function OddsCard({ title, icon, when, live = false, volume, odds, stakes = [10, 50, 200], unit = "points", onPick, whenOf = (i, n) => (i === n - 1 ? "Now" : i === n - 2 ? "Yesterday" : `${n - 1 - i} days ago`), className }: OddsCardProps) {
  const [at, setAt] = useState<number>();
  const [pick, setPick] = useState<string>();
  const [stake, setStake] = useState(stakes[1] ?? stakes[0]);
  const [placed, setPlaced] = useState<{ id: string; stake: number }>();
  const area = useRef<HTMLDivElement>(null);
  const long = odds[0]?.past?.length ?? 0;
  const value = (odd: Odd) => (at === undefined || !odd.past ? odd.chance : odd.past[at]);
  const tint = (odd: Odd, i: number) => odd.color ?? COLORS[i % COLORS.length];
  const all = odds.flatMap((odd) => odd.past ?? []), top = Math.min(100, Math.max(...all, 10) + 8), low = Math.max(0, Math.min(...all, 90) - 8);
  const px = (i: number) => (i / Math.max(1, long - 1)) * CW, py = (v: number) => CH - ((v - low) / (top - low)) * CH;
  const path = (past: number[]) => past.map((v, i) => { if (!i) return `M0 ${py(v).toFixed(1)}`; const x0 = px(i - 1), x1 = px(i), mid = (x0 + x1) / 2; return `C${mid.toFixed(1)} ${py(past[i - 1]).toFixed(1)} ${mid.toFixed(1)} ${py(v).toFixed(1)} ${x1.toFixed(1)} ${py(v).toFixed(1)}`; }).join("");
  const chosen = odds.find((odd) => odd.id === pick), pays = (odd: Odd, chance = odd.chance) => 100 / Math.max(1, chance);

  function scrub(event: PointerEvent) {
    const box = area.current!.getBoundingClientRect(), next = Math.round(Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)) * (long - 1));
    if (next !== at) { setAt(next); if (event.pointerType !== "mouse") feel("tick"); }
  }
  function keys(event: KeyboardEvent) {
    const by = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (by) { event.preventDefault(); setAt((now) => Math.max(0, Math.min(long - 1, (now ?? long - 1) + by))); }
  }
  return (
    <>
      <style href="bora-odds-card" precedence="default">
        {css}
      </style>
      <article className={className ? `bora-odds ${className}` : "bora-odds"} aria-label={title}>
        <header>{icon && <span aria-hidden="true">{icon}</span>}<div><h3>{title}</h3><p>{live && <i>Live</i>}{when}</p></div></header>
        {long > 1 && (
          <div ref={area} className="bora-odds__past" role="slider" tabIndex={0} aria-label="Back in time" aria-valuemin={0} aria-valuemax={long - 1} aria-valuenow={at ?? long - 1} aria-valuetext={`${whenOf(at ?? long - 1, long)}: ${odds.map((odd) => `${odd.label} ${value(odd)}%`).join(", ")}`}
            onPointerMove={scrub} onPointerDown={scrub} onPointerLeave={() => setAt(undefined)} onKeyDown={keys} onBlur={() => setAt(undefined)}>
            <svg viewBox={`0 0 ${CW} ${CH}`} preserveAspectRatio="none" aria-hidden="true">{odds.map((odd, i) => odd.past && <path key={odd.id} d={path(odd.past)} pathLength="1" stroke={tint(odd, i)} />)}</svg>
            <span style={{ left: `${(px(at ?? long - 1) / CW) * 100}%` }} data-on={at !== undefined || undefined}>
              {odds.map((odd, i) => odd.past && <i key={odd.id} style={{ top: `${(py(value(odd)) / CH) * 100}%`, background: tint(odd, i) }} />)}
              <b data-side={at !== undefined && at < long * 0.18 ? "left" : at !== undefined && at > long * 0.82 ? "right" : undefined}>{whenOf(at ?? long - 1, long)}</b>
            </span>
          </div>
        )}
        <ul>
          {odds.map((odd, i) => {
            const now = Math.round(value(odd));
            return (
              <li key={odd.id} data-pick={pick === odd.id || undefined} style={{ "--_tint": tint(odd, i), "--_much": `${now}%` } as CSSProperties}>
                <button type="button" disabled={!onPick || !!placed} aria-expanded={onPick ? pick === odd.id : undefined} onClick={() => { feel("tap"); setPick(pick === odd.id ? undefined : odd.id); }}>
                  {odd.icon ? <span aria-hidden="true">{odd.icon}</span> : <em aria-hidden="true" />}<strong>{odd.label}</strong><small>{pays(odd, now).toFixed(1)}×</small><b><RollingNumber value={now} />%</b>
                </button>
              </li>
            );
          })}
        </ul>
        {onPick && (
          <div className="bora-odds__slip" data-open={!!chosen || undefined} inert={!chosen}>
            <div><div>
              {placed && chosen ? <p className="bora-odds__done" role="status"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1" /></svg><span>{placed.stake} {unit} on {chosen.label}</span><button type="button" onClick={() => { setPlaced(undefined); setPick(undefined); }}>Take it back</button></p>
                : <><span role="group" aria-label="How much">{stakes.map((one) => <button key={one} type="button" aria-pressed={stake === one} onClick={() => { feel("tick"); setStake(one); }}>{one}</button>)}</span>
                  <button type="button" onClick={() => { if (!chosen) return; feel("done"); setPlaced({ id: chosen.id, stake }); onPick(chosen.id, stake); }}>Get <RollingNumber value={Math.round(stake * pays(chosen ?? odds[0]))} /> if you are right</button></>}
            </div></div>
          </div>
        )}
        {volume && <footer>{volume}</footer>}
      </article>
    </>
  );
}

const css = `
.bora-odds {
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
:where(.dark, [data-theme="dark"]) .bora-odds {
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
.bora-odds { box-sizing: border-box; width: 100%; max-width: 380px; padding: 20px; border-radius: 28px; background: var(--_surface); box-shadow: var(--_shadow); color: var(--_ink); font-size: 0.95rem; line-height: 1.4; text-align: left; }
.bora-odds button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; }
.bora-odds > header { display: flex; align-items: center; gap: 13px; }
.bora-odds > header > span { display: grid; place-items: center; flex: none; width: 44px; height: 44px; border-radius: 50%; background: #f1ede2; color: #18181b; }
.bora-odds h3 { margin: 0; font-size: 1.05rem; font-weight: 550; letter-spacing: -0.012em; line-height: 1.3; text-wrap: balance; }
.bora-odds > header p { display: flex; align-items: center; gap: 9px; margin: 1px 0 0; color: var(--_muted); font-size: 0.86rem; }
.bora-odds > header p > i { display: flex; align-items: center; gap: 6px; color: var(--_danger); font-style: normal; font-weight: 550; }
.bora-odds > header p > i::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: currentColor; animation: bora-odds-live 2s infinite; }
.bora-odds__past { position: relative; height: ${CH}px; margin: 30px 4px 18px; touch-action: pan-y; cursor: crosshair; }
.bora-odds__past::before { content: ""; position: absolute; inset: -14px 0; }
.bora-odds__past > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; fill: none; stroke-width: 2.25; stroke-linecap: round; }
.bora-odds__past path { vector-effect: non-scaling-stroke; }
.bora-odds__past > span { position: absolute; top: 0; bottom: 0; width: 0; pointer-events: none; transition: left 260ms var(--_ease); }
.bora-odds__past > span::before { content: ""; position: absolute; inset: -6px auto -6px -0.5px; width: 1px; background: var(--_line); opacity: 0; transition: opacity 200ms; }
.bora-odds__past > span[data-on]::before { opacity: 0.6; }
.bora-odds__past i { position: absolute; width: 10px; height: 10px; margin: -5px; border-radius: 50%; box-shadow: 0 0 0 2.5px var(--_surface); transition: top 260ms var(--_ease); }
.bora-odds__past b { position: absolute; bottom: calc(100% + 7px); left: 0; color: var(--_muted); font-size: 0.8rem; font-weight: 500; white-space: nowrap; opacity: 0; translate: -50% 0; transition: opacity 200ms, translate 260ms var(--_ease); }
.bora-odds__past b[data-side="left"] { translate: 0 0; }
.bora-odds__past b[data-side="right"] { translate: -100% 0; }
.bora-odds__past > span[data-on] b { opacity: 1; }
.bora-odds > ul { display: grid; gap: 6px; margin: 18px 0 0; padding: 0; list-style: none; }
.bora-odds li { position: relative; overflow: hidden; border-radius: 16px; background: var(--_subtle); transition: box-shadow 300ms; }
.bora-odds li::before { content: ""; position: absolute; inset: 0; background: var(--_tint); opacity: 0.17; clip-path: inset(0 calc(100% - var(--_much)) 0 0 round 16px); transition: clip-path 620ms var(--_ease), opacity 300ms; }
.bora-odds li[data-pick] { box-shadow: inset 0 0 0 1.75px var(--_tint); }
.bora-odds li > button { position: relative; display: grid; grid-template-columns: 24px minmax(0, 1fr) auto 58px; align-items: center; gap: 11px; width: 100%; min-height: 50px; padding: 0 15px 0 13px; border-radius: inherit; text-align: left; }
.bora-odds li > button:not(:disabled) { cursor: pointer; }
.bora-odds li:has(> button:hover:not(:disabled))::before { opacity: 0.27; }
.bora-odds li > button > span { display: grid; place-items: center; }
.bora-odds li em { width: 11px; height: 11px; margin: auto; border-radius: 50%; background: var(--_tint); }
.bora-odds li strong { overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bora-odds li small { color: var(--_muted); font-size: 0.84rem; font-variant-numeric: tabular-nums; }
.bora-odds li b { font-size: 1.12rem; font-weight: 550; font-variant-numeric: tabular-nums; text-align: right; }
.bora-odds__slip { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 480ms var(--_ease), opacity 260ms; }
.bora-odds__slip[data-open] { grid-template-rows: 1fr; opacity: 1; }
.bora-odds__slip > div { min-height: 0; overflow: hidden; }
.bora-odds__slip > div > div { display: flex; gap: 8px; padding-top: 12px; }
.bora-odds__slip [role="group"] { display: flex; padding: 3px; border-radius: 22px; background: var(--_subtle); }
.bora-odds__slip [role="group"] > button { min-width: 42px; height: 38px; padding: 0 8px; border-radius: 19px; font-variant-numeric: tabular-nums; cursor: pointer; transition: background-color 240ms, box-shadow 240ms; }
.bora-odds__slip [role="group"] > button[aria-pressed="true"] { background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 2px 6px -2px rgb(0 0 0 / 0.16); }
.bora-odds__slip > div > div > button { flex: 1; height: 44px; border-radius: 22px; background: var(--_primary); color: var(--_on-primary); font-size: 0.9rem; font-weight: 500; white-space: nowrap; cursor: pointer; transition: scale 260ms var(--_ease); }
.bora-odds__slip > div > div > button:active { scale: 0.97; }
.bora-odds .bora-odds__done { display: flex; flex: 1; align-items: center; gap: 9px; min-height: 44px; margin: 0; }
.bora-odds__done path { fill: none; stroke: var(--_success); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; animation: bora-odds-draw 480ms var(--_ease) both; }
.bora-odds__done > button { margin-left: auto; padding: 8px 0; color: var(--_muted); text-decoration: underline; text-decoration-color: var(--_line); text-underline-offset: 3px; cursor: pointer; }
.bora-odds > footer { margin-top: 15px; color: var(--_muted); font-size: 0.86rem; }
.bora-odds :is(button, [role="slider"]):focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; border-radius: 16px; }
@keyframes bora-odds-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes bora-odds-live { 50% { opacity: 0.35; } }
@media (prefers-reduced-motion: reduce) { .bora-odds *, .bora-odds *::before { transition: none !important; animation: none !important; } }
`;
