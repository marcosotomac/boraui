"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export type DotHistogramProps = {
  /** What each dot is: "Every day of the index". */
  label: string;
  /** One for each dot. The group is what they are split by, such as the year. Works well up to about 8,000. */
  points: { value: number; group: string }[];
  /** Size of each column, in the unit of the values. */
  step: number;
  /** What the split is called: "year". */
  groupName?: string;
  /** What one is called and what many are called: ["day", "days"]. */
  unit?: [one: string, many: string];
  format?: (value: number) => string;
  /** Plot height in pixels. */
  height?: number;
  className?: string;
};

/** A pile with one dot for everything that happened. Drag across it to keep a part, and split it to see when. */
export function DotHistogram({ label, points, step, groupName = "group", unit = ["day", "days"], format = (value) => value.toLocaleString("en-US"), height = 250, className }: DotHistogramProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [split, setSplit] = useState(false);
  const [range, setRange] = useState<[number, number] | null>(null);
  const [pulling, setPulling] = useState<number>();
  const paint = useRef<() => void>(undefined);
  const chosen = useRef(range);
  const split2 = useRef(split);
  const groups = [...new Set(points.map((point) => point.group))].sort();
  const bin = (value: number) => Math.floor(value / step + 1e-9);
  const low = Math.min(...points.map((point) => bin(point.value))), high = Math.max(...points.map((point) => bin(point.value)));
  const bins = high - low + 1;
  const [from, to] = range ? [Math.min(...range), Math.max(...range)] : [low, high];
  const kept = points.filter((point) => { const b = bin(point.value); return b >= from && b <= to; });
  const spread = [...new Set(kept.map((point) => point.group))].sort();
  const count = (value: number) => `${value.toLocaleString("en-US")} ${value === 1 ? unit[0] : unit[1]}`;

  useEffect(() => {
    const el = canvas.current, ink = el?.getContext("2d");
    if (!el || !ink) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now = points.map(() => ({ x: -1, y: 0, a: 0 }));
    let frame = 0, start = 0, was = split2.current, wide = 0, tall = 0;
    let old: typeof now = [], goal: { x: number; y: number }[] = [], r = 1;
    function plan() {
      wide = el!.clientWidth; tall = el!.clientHeight;
      const ratio = Math.min(2, devicePixelRatio || 1);
      el!.width = wide * ratio; el!.height = tall * ratio;
      ink!.setTransform(ratio, 0, 0, ratio, 0, 0);
      const pile = new Map<string, number>(), room = wide / bins;
      const key = (point: (typeof points)[number]) => (split2.current ? point.group : String(bin(point.value)));
      for (const point of points) pile.set(key(point), (pile.get(key(point)) ?? 0) + 1);
      const most = Math.max(...pile.values()), lane = split2.current ? wide / groups.length : room;
      // As many dots side by side as it takes for the tallest pile to fit
      let side = 1;
      while (((lane - 1.5) / side) * Math.ceil(most / side) > tall - 4 && side < 24) side++;
      const cell = Math.min((lane - 1.5) / side, 9), seen = new Map<string, number>();
      r = Math.max(0.45, cell * 0.4);
      goal = points.map((point) => { const k = key(point), i = seen.get(k) ?? 0, column = split2.current ? groups.indexOf(point.group) : bin(point.value) - low; seen.set(k, i + 1); return { x: column * lane + lane / 2 + ((i % side) - (side - 1) / 2) * cell, y: tall - 1 - cell / 2 - Math.floor(i / side) * cell }; });
    }
    function draw(time: number) {
      start ||= time;
      const style = getComputedStyle(el!), on = style.getPropertyValue("--dot-on"), off = style.getPropertyValue("--dot-off"), keep = chosen.current;
      let moving = false;
      ink!.clearRect(0, 0, wide, tall);
      const [a, b] = keep ? [Math.min(...keep), Math.max(...keep)] : [low, high];
      for (const wants of [false, true]) {
        ink!.fillStyle = wants ? on : off;
        ink!.beginPath();
        for (let i = 0; i < now.length; i++) {
          const k = bin(points[i].value);
          if ((k >= a && k <= b) !== wants) continue;
          const wait = ((i * 7919) % 420) + (goal[i].x / wide) * 260, part = calm ? 1 : Math.min(1, Math.max(0, (time - start - wait) / 780)), ease = 1 - (1 - part) ** 4;
          if (part < 1) moving = true;
          now[i].x = old[i].x + (goal[i].x - old[i].x) * ease;
          now[i].y = old[i].y + (goal[i].y - old[i].y) * ease;
          ink!.moveTo(now[i].x + r, now[i].y);
          ink!.arc(now[i].x, now[i].y, r, 0, Math.PI * 2);
        }
        ink!.fill();
      }
      frame = moving ? requestAnimationFrame(draw) : 0;
    }
    function go(fresh: boolean) {
      plan();
      old = now.map((dot, i) => (fresh ? { x: goal[i].x, y: -12 - (tall - goal[i].y) * 0.4, a: 0 } : { ...dot }));
      start = 0;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    }
    paint.current = () => { if (was !== split2.current) { was = split2.current; go(false); } else if (!frame) frame = requestAnimationFrame((time) => { start = -9999; draw(time); }); };
    go(true);
    let first = true;
    const size = new ResizeObserver(() => { if (first) { first = false; return; } plan(); old = goal.map((dot) => ({ ...dot, a: 0 })); if (!frame) frame = requestAnimationFrame(draw); });
    size.observe(el);
    const skin = new MutationObserver(() => paint.current?.());
    skin.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => { cancelAnimationFrame(frame); size.disconnect(); skin.disconnect(); };
  }, [points, step]);
  useEffect(() => { chosen.current = range; split2.current = split; paint.current?.(); }, [range, split]);

  const spot = (event: PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(); return low + Math.min(bins - 1, Math.max(0, Math.floor(((event.clientX - box.left) / box.width) * bins))); };
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") return setRange(null);
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!by || split) return;
    event.preventDefault();
    const [a, b] = range ?? [by > 0 ? low - 1 : high + 1, by > 0 ? low - 1 : high + 1], next = Math.min(high, Math.max(low, b + by));
    setRange(event.shiftKey ? [a, next] : [next, next]);
  }
  const zero = low <= 0 && high >= 0, ticks = Array.from({ length: 5 }, (_, i) => { const at = zero ? Math.round(((i - 2) / 2) * Math.min(-low, high) * 0.8) : Math.round(low + ((i + 0.5) / 5) * bins); return { at, left: ((at - low) / bins) * 100 }; });
  const mean = kept.reduce((sum, point) => sum + point.value, 0) / (kept.length || 1);
  return (
    <>
      <style href="bora-dot-histogram" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-dots ${className}` : "bora-dots"}>
        <figcaption>
          <span><b>{label}</b><small>{split ? `Each column is a ${groupName}` : "Drag across the dots to keep a part"}</small></span>
          <span className="bora-dots__tools">{range && <button type="button" onClick={() => setRange(null)}>Clear</button>}<button type="button" aria-pressed={split} onClick={() => setSplit(!split)}>Split by {groupName}</button></span>
        </figcaption>
        <div className="bora-dots__plot" data-split={split || undefined} style={{ height }} role="group" tabIndex={0} aria-label={`${label}. Use the arrow keys to choose a column, with Shift to choose several.`} onKeyDown={onKeyDown}
          onPointerDown={(event) => { if (split) return; const at = spot(event); setPulling(at); setRange([at, at]); event.currentTarget.setPointerCapture(event.pointerId); }}
          onPointerMove={(event) => { if (pulling === undefined) return; const at = spot(event); if (range?.[1] !== at) setRange([pulling, at]); }}
          onPointerUp={() => setPulling(undefined)} onPointerCancel={() => setPulling(undefined)}>
          <canvas ref={canvas} aria-hidden="true" />
          <i data-on={(range !== null && !split) || undefined} aria-hidden="true" style={{ left: `${((from - low) / bins) * 100}%`, width: `${((to - from + 1) / bins) * 100}%` }} />
        </div>
        <div className="bora-dots__ticks" aria-hidden="true">{split ? [groups[0], groups[Math.floor(groups.length / 2)], groups[groups.length - 1]].map((name, i) => <span key={name} style={{ left: `${i * 50}%`, translate: `${i * -50}% 0` }}>{name}</span>) : ticks.map((tick) => <span key={tick.at} style={{ left: `${tick.left}%`, translate: "-50% 0" }}>{format(tick.at * step)}</span>)}</div>
        <dl role="status">
          <div><dt>{range ? `${format(from * step)} to ${format((to + 1) * step)}` : "All of them"}</dt><dd>{count(kept.length)}</dd></div>
          <div><dt>How often</dt><dd>{points.length ? ((kept.length / points.length) * 100).toFixed(kept.length === points.length ? 0 : 1) : 0}%</dd></div>
          <div><dt>Average</dt><dd>{kept.length ? format(Math.round(mean * 100) / 100) : "None"}</dd></div>
          <div><dt>Between</dt><dd>{spread.length ? spread.length > 1 ? `${spread[0]} and ${spread[spread.length - 1]}` : spread[0] : "None"}</dd></div>
        </dl>
        <div className="bora-dots__sr"><table><caption>{label}</caption><tbody>{Array.from({ length: bins }, (_, i) => <tr key={i}><th scope="row">{format((low + i) * step)} to {format((low + i + 1) * step)}</th><td>{points.filter((point) => bin(point.value) === low + i).length}</td></tr>)}</tbody></table></div>
      </figure>
    </>
  );
}

const css = `
.bora-dots {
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
:where(.dark, [data-theme="dark"]) .bora-dots {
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
.bora-dots { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-dots { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-dots figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-dots figcaption b, .bora-dots__tip b { color: var(--_ink); font-weight: 550; }
.bora-dots__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-dots__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-dots__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-dots__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-dots__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-dots__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-dots__tip[data-on="true"] { opacity: 1; }
.bora-dots__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-dots__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-dots__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-dots__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-dots, .bora-dots * { animation: none !important; transition: none !important; } }
.bora-dots figcaption > span:first-child { display: grid; }
.bora-dots small { font-size: 13px; }
.bora-dots__tools { display: flex; gap: 6px; }
.bora-dots button { min-height: 34px; margin: 0; padding: 0 13px; border: 0; border-radius: 13px 5px 13px 5px; background: none; box-shadow: inset 0 0 0 1px var(--_edge); color: var(--_ink); font: inherit; font-size: 13px; cursor: pointer; transition: background-color 320ms, color 320ms; }
.bora-dots button:hover { background: var(--_subtle); }
.bora-dots button[aria-pressed="true"] { background: var(--_primary); color: var(--_on-primary); }
.bora-dots button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-dots__plot { cursor: ew-resize; border-bottom: 1px solid var(--_line); border-radius: 0; }
.bora-dots__plot[data-split] { cursor: default; }
.bora-dots canvas { --dot-on: var(--_ink); --dot-off: var(--_edge); display: block; width: 100%; height: 100%; }
.bora-dots__plot > i { position: absolute; inset-block: 0 -1px; box-sizing: border-box; border: 1px solid var(--_c2); border-block-width: 0 3px; background: color-mix(in oklab, var(--_c2) 9%, transparent); opacity: 0; pointer-events: none; transition: opacity 260ms, left 160ms var(--_ease), width 160ms var(--_ease); }
.bora-dots__plot > i[data-on] { opacity: 1; }
.bora-dots__ticks { position: relative; height: 17px; margin-top: 9px; }
.bora-dots__ticks span { position: absolute; white-space: nowrap; }
.bora-dots dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(112px, 1fr)); gap: 10px 18px; margin: 18px 0 0; }
.bora-dots dd { margin: 2px 0 0; color: var(--_ink); font-size: 14px; line-height: 20px; }
@media (pointer: coarse) { .bora-dots button { min-height: 44px; } }
`;
