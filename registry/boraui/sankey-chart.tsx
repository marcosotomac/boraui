"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

export type SankeyChartProps = {
  /** What moves: "From sales to profit". */
  label: string;
  /** Color goes from 1 to 6. Leave it out for the totals in the middle. */
  nodes: { id: string; name: string; color?: 1 | 2 | 3 | 4 | 5 | 6 }[];
  /** Always forward, never in a circle. */
  links: { from: string; to: string; value: number }[];
  format?: (value: number) => string;
  /** Plot height in pixels. */
  height?: number;
  className?: string;
};

/** Where an amount comes from and where it goes. Point at a place and only its currents stay lit. */
export function SankeyChart({ label, nodes, links, format = (value) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value), height = 320, className }: SankeyChartProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const { at, on, pick, onKeyDown } = usePick(nodes.length, 1, 1);
  const plan = layout(nodes, links);
  const flat = useSmooth([...plan.places.flatMap((place) => [place.y, place.h]), ...plan.bands.flatMap((band) => [band.from, band.to, band.h])]);
  const y = (n: number) => flat[n * 2], h = (n: number) => flat[n * 2 + 1];
  const band = (l: number) => flat.slice(nodes.length * 2 + l * 3, nodes.length * 2 + l * 3 + 3);
  const color = (n: number) => (nodes[n].color ? `var(--_c${nodes[n].color})` : "var(--_line)");
  const index = (name: string) => nodes.findIndex((node) => node.id === name);
  const THICK = 1.7;
  const x = (n: number) => (plan.places[n].column / Math.max(1, plan.columns - 1)) * (100 - THICK);
  const now = nodes[at];
  const lit = (link: { from: string; to: string }) => !on || link.from === now.id || link.to === now.id;
  const near = (n: number) => !on || n === at || links.some((link) => lit(link) && (link.from === nodes[n].id || link.to === nodes[n].id));
  return (
    <>
      <style href="bora-sankey-chart" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-sankey ${className}` : "bora-sankey"}>
        <figcaption><b>{label}</b></figcaption>
        <div className="bora-sankey__plot" style={{ height }} role="group" tabIndex={0} aria-label={`${label}. Use the arrow keys to read each place.`} onKeyDown={onKeyDown} onBlur={() => pick()} onPointerLeave={() => pick()}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>{links.map((link, l) => <linearGradient key={l} id={`${id}${l}`}><stop stopColor={color(index(link.from))} /><stop offset="1" stopColor={color(index(link.to))} /></linearGradient>)}</defs>
            {links.map((link, l) => {
              const [a, b, thick] = band(l), left = x(index(link.from)) + THICK, right = x(index(link.to)), middle = (left + right) / 2;
              return <path key={`${link.from} ${link.to}`} data-off={!lit(link) || undefined} fill={`url(#${id}${l})`} d={`M${left} ${a}C${middle} ${a} ${middle} ${b} ${right} ${b}L${right} ${b + thick}C${middle} ${b + thick} ${middle} ${a + thick} ${left} ${a + thick}Z`} />;
            })}
          </svg>
          {nodes.map((node, n) => (
            <div key={node.id} className="bora-sankey__node" aria-hidden="true" data-side={plan.places[n].column === plan.columns - 1 ? "end" : "start"} data-off={!near(n) || undefined} style={{ left: `${x(n)}%`, width: `${THICK}%`, top: `${y(n)}%`, height: `${h(n)}%` }} onPointerEnter={() => pick(n)} onPointerDown={() => pick(n)}>
              <i style={{ background: color(n) }} />
              <span><b>{node.name}</b>{format(plan.places[n].value)}</span>
            </div>
          ))}
        </div>
        <span className="bora-sankey__sr" role="status">{on ? `${now.name}: ${format(plan.places[at].value)}. ${links.filter((link) => link.from === now.id).map((link) => `${format(link.value)} to ${nodes[index(link.to)].name}`).join(", ")}` : ""}</span>
        <div className="bora-sankey__sr">
          <table><caption>{label}</caption><tbody>{links.map((link) => <tr key={`${link.from} ${link.to}`}><th scope="row">{nodes[index(link.from)]?.name} to {nodes[index(link.to)]?.name}</th><td>{format(link.value)}</td></tr>)}</tbody></table>
        </div>
      </figure>
    </>
  );
}

/** Columns by how far each place is from the start. What goes no further waits at the end. */
function layout(nodes: SankeyChartProps["nodes"], links: SankeyChartProps["links"]) {
  const depth = new Map(nodes.map((node) => [node.id, 0]));
  for (let pass = 0; pass < nodes.length; pass++) for (const link of links) depth.set(link.to, Math.min(nodes.length, Math.max(depth.get(link.to) ?? 0, (depth.get(link.from) ?? 0) + 1)));
  const end = Math.max(0, ...depth.values());
  const places = nodes.map((node) => {
    const out = links.filter((link) => link.from === node.id).reduce((sum, link) => sum + link.value, 0), into = links.filter((link) => link.to === node.id).reduce((sum, link) => sum + link.value, 0);
    return { column: out ? depth.get(node.id)! : end, value: Math.max(out, into), y: 0, h: 0 };
  });
  const GAP = 6;
  const columns = Array.from({ length: end + 1 }, (_, c) => places.filter((place) => place.column === c));
  const unit = Math.min(...columns.filter((list) => list.length).map((list) => (100 - GAP * (list.length - 1)) / (list.reduce((sum, place) => sum + place.value, 0) || 1)));
  for (const list of columns) {
    const tall = list.reduce((sum, place) => sum + place.value * unit, 0), gap = list.length > 1 ? Math.min(GAP * 1.8, (100 - tall) / (list.length - 1)) : 0;
    let y = (100 - tall - gap * (list.length - 1)) / 2;
    for (const place of list) { place.y = y; place.h = place.value * unit; y += place.h + gap; }
  }
  // Places in the middle move towards what they feed, so currents cross as little as they can
  for (let c = end - 1; c > 0; c--) {
    const list = nodes.map((node, n) => ({ node, place: places[n] })).filter((item) => item.place.column === c).map((item) => {
      const out = links.filter((link) => link.from === item.node.id), sum = out.reduce((all, link) => all + link.value, 0) || 1;
      const goal = out.reduce((all, link) => { const next = places[nodes.findIndex((node) => node.id === link.to)]; return all + (next.y + next.h / 2) * link.value; }, 0) / sum;
      return { ...item.place, goal: goal - item.place.h / 2, place: item.place };
    }).sort((one, two) => one.goal - two.goal);
    let free = 0;
    list.forEach((item, i) => { const rest = list.slice(i).reduce((all, next) => all + next.place.h + GAP, -GAP); item.place.y = Math.max(free, Math.min(item.goal, 100 - rest)); free = item.place.y + item.place.h + GAP; });
  }
  const place = (id: string) => places[nodes.findIndex((node) => node.id === id)];
  const used = new Map<string, number>();
  const bands = links.map((link) => ({ link, from: 0, to: 0, h: link.value * unit }));
  const take = (key: string, start: number, size: number) => { const at = used.get(key) ?? start; used.set(key, at + size); return at; };
  for (const band of [...bands].sort((a, b) => place(a.link.to).y - place(b.link.to).y)) band.from = take(`out ${band.link.from}`, place(band.link.from).y, band.h);
  for (const band of [...bands].sort((a, b) => place(a.link.from).y - place(b.link.from).y)) band.to = take(`in ${band.link.to}`, place(band.link.to).y, band.h);
  return { places, bands, columns: end + 1 };
}

/** What the pointer or the arrow keys are reading. It remembers the last place, so the note fades where it was. */
function usePick(count: number, side = 1, down = 0) {
  const [state, setState] = useState({ at: 0, on: false });
  const at = Math.max(0, Math.min(count - 1, state.at)), on = state.on && count > 0;
  const pick = (next?: number) => setState((old) => (next === undefined ? { ...old, on: false } : { at: Math.max(0, Math.min(count - 1, next)), on: true }));
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") pick();
    const by = { ArrowRight: side, ArrowLeft: -side, ArrowDown: down, ArrowUp: -down }[event.key];
    const next = event.key === "Home" ? 0 : event.key === "End" ? count - 1 : !by ? undefined : !on ? (by > 0 ? 0 : count - 1) : at + by < 0 || at + by >= count ? at : at + by;
    if (next === undefined || event.target !== event.currentTarget) return;
    event.preventDefault();
    pick(next);
  }
  return { at, on, pick, onKeyDown };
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
.bora-sankey {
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
:where(.dark, [data-theme="dark"]) .bora-sankey {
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
.bora-sankey { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-sankey { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-sankey figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-sankey figcaption b, .bora-sankey__tip b { color: var(--_ink); font-weight: 550; }
.bora-sankey__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-sankey__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-sankey__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-sankey__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-sankey__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-sankey__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-sankey__tip[data-on="true"] { opacity: 1; }
.bora-sankey__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-sankey__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-sankey__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-sankey__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-sankey, .bora-sankey * { animation: none !important; transition: none !important; } }
.bora-sankey__plot > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; animation: bora-sankey-in 1500ms var(--_ease) both; }
.bora-sankey__plot path { opacity: 0.34; transition: opacity 360ms; }
.bora-sankey__plot path[data-off] { opacity: 0.07; }
.bora-sankey__node { position: absolute; min-width: 5px; transition: opacity 360ms; }
.bora-sankey__node[data-off] { opacity: 0.35; }
.bora-sankey__node > i { position: absolute; inset: 0; border-radius: 4px; }
.bora-sankey__node > span { position: absolute; top: 50%; left: calc(100% + 9px); display: grid; white-space: nowrap; translate: 0 -50%; }
.bora-sankey__node[data-side="end"] > span { right: calc(100% + 9px); left: auto; text-align: end; }
.bora-sankey__node::before { content: ""; position: absolute; inset: -4px -14px; }
.bora-sankey__node b { color: var(--_ink); font-size: 13px; font-weight: 500; }
.bora-sankey__node span { color: var(--_ink); }
@keyframes bora-sankey-in { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@media (max-width: 520px) { .bora-sankey__node b { font-size: 11px; line-height: 14px; } .bora-sankey__node > span { font-size: 11px; line-height: 14px; } }
`;
