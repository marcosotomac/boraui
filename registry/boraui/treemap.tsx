"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";

export type TreemapGroup = {
  name: string;
  items: { name: string; value: number; /** The logo of a company, or an icon. */ mark?: ReactNode }[];
};

export type TreemapProps = {
  /** What the whole is: "Portfolio by company". */
  label: string;
  /** Up to six groups. Each keeps its color when the values change. */
  groups: TreemapGroup[];
  format?: (value: number) => string;
  /** Plot height in pixels. */
  height?: number;
  className?: string;
};

type Box = { x: number; y: number; w: number; h: number };

/** Every part takes the room it deserves, next to its own kind. When the numbers change, the tiles move over. */
export function Treemap({ label, groups, format = (value) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value), height = 320, className }: TreemapProps) {
  const sum = (list: { value: number }[]) => list.reduce((total, item) => total + item.value, 0);
  const total = groups.reduce((all, group) => all + sum(group.items), 0) || 1;
  const order = [...groups].map((group, color) => ({ ...group, color, value: sum(group.items) })).filter((group) => group.value > 0).sort((a, b) => b.value - a.value);
  // The room is wider than it is tall, so tiles come out close to square
  const rooms = squares(order.map((group) => group.value), { x: 0, y: 0, w: 178, h: 100 });
  const tiles = order.flatMap((group, g) => {
    const items = [...group.items].filter((item) => item.value > 0).sort((a, b) => b.value - a.value);
    return squares(items.map((item) => item.value), rooms[g]).map((box, i) => ({ ...items[i], group: group.name, color: group.color, box }));
  });
  const { at, on, pick, onKeyDown } = usePick(tiles.length, 1, 1);
  const now = tiles[at];
  if (!now) return <p className={className}>Nothing to draw for {label.toLowerCase()}.</p>;
  const middle = ((now.box.x + now.box.w / 2) / 178) * 100;
  return (
    <>
      <style href="bora-treemap" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-treemap ${className}` : "bora-treemap"}>
        <figcaption><b>{label}</b><span>{format(total)}</span></figcaption>
        <div className="bora-treemap__plot" style={{ height }} role="group" tabIndex={0} aria-label={`${label}. Use the arrow keys to read each part.`} onKeyDown={onKeyDown} onBlur={() => pick()} onPointerLeave={() => pick()}>
          {/* Kept in the order of the data, so each tile slides from its own place */}
          {groups.flatMap((group) => group.items.map((item) => {
            const i = tiles.findIndex((tile) => tile.group === group.name && tile.name === item.name), tile = tiles[i];
            if (!tile) return null;
            return (
              <div key={`${group.name} ${item.name}`} className="bora-treemap__tile" aria-hidden="true" data-off={(on && i !== at) || undefined} onPointerEnter={() => pick(i)} onPointerDown={() => pick(i)}
                style={{ left: `${(tile.box.x / 178) * 100}%`, top: `${tile.box.y}%`, width: `${(tile.box.w / 178) * 100}%`, height: `${tile.box.h}%`, animationDelay: `${i * 28}ms` }}>
                <div style={{ background: `color-mix(in oklab, var(--_c${tile.color + 1}) 80%, #1b1b1a)` }}>{item.mark && <span className="bora-treemap__mark">{item.mark}</span>}<b>{item.name}</b><span>{format(item.value)}</span></div>
              </div>
            );
          }))}
          <span className="bora-treemap__tip" data-on={on} aria-hidden="true" style={{ left: `${middle}%`, top: `${now.box.y + now.box.h / 2}%`, translate: `${-middle}% ${now.box.y + now.box.h / 2 > 50 ? "calc(-100% - 16px)" : "20px"}` }}>
            <b>{now.name}</b><span>{now.group}<strong>{((now.value / total) * 100).toFixed(1)}%</strong></span><span>Value<strong>{format(now.value)}</strong></span>
          </span>
        </div>
        <ul className="bora-treemap__legend">{groups.map((group, g) => <li key={group.name}><i style={{ background: `color-mix(in oklab, var(--_c${g + 1}) 80%, #1b1b1a)` }} />{group.name}</li>)}</ul>
        <span className="bora-treemap__sr" role="status">{on ? `${now.name}, ${now.group}: ${format(now.value)}, ${((now.value / total) * 100).toFixed(1)}% of the total` : ""}</span>
        <div className="bora-treemap__sr">
          <table><caption>{label}</caption><tbody>{tiles.map((tile) => <tr key={`${tile.group} ${tile.name}`}><th scope="row">{tile.group}, {tile.name}</th><td>{format(tile.value)}</td><td>{((tile.value / total) * 100).toFixed(1)}%</td></tr>)}</tbody></table>
        </div>
      </figure>
    </>
  );
}

/** Lays values out in rows that stay as square as they can. Values come from large to small. */
function squares(values: number[], room: Box): Box[] {
  const boxes: Box[] = [];
  let left = { ...room }, rest = values.reduce((sum, value) => sum + value, 0), i = 0;
  while (i < values.length) {
    const area = (left.w * left.h) / rest, side = Math.min(left.w, left.h);
    const worst = (row: number[]) => { const sum = row.reduce((a, b) => a + b, 0) * area; return Math.max(...row.map((value) => { const cell = value * area; return Math.max((side * side * cell) / (sum * sum), (sum * sum) / (side * side * cell)); })); };
    const row = [values[i]];
    while (i + row.length < values.length && worst([...row, values[i + row.length]]) <= worst(row)) row.push(values[i + row.length]);
    const sum = row.reduce((a, b) => a + b, 0), thick = (sum * area) / side;
    let along = 0;
    for (const value of row) {
      const long = (value / sum) * side;
      boxes.push(left.w >= left.h ? { x: left.x, y: left.y + along, w: thick, h: long } : { x: left.x + along, y: left.y, w: long, h: thick });
      along += long;
    }
    left = left.w >= left.h ? { x: left.x + thick, y: left.y, w: left.w - thick, h: left.h } : { x: left.x, y: left.y + thick, w: left.w, h: left.h - thick };
    rest -= sum;
    i += row.length;
  }
  return boxes;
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

const css = `
.bora-treemap {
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
:where(.dark, [data-theme="dark"]) .bora-treemap {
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
.bora-treemap { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-treemap { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-treemap figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-treemap figcaption b, .bora-treemap__tip b { color: var(--_ink); font-weight: 550; }
.bora-treemap__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-treemap__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-treemap__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-treemap__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-treemap__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-treemap__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-treemap__tip[data-on="true"] { opacity: 1; }
.bora-treemap__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-treemap__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-treemap__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-treemap__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-treemap, .bora-treemap * { animation: none !important; transition: none !important; } }
.bora-treemap__tile { position: absolute; box-sizing: border-box; padding: 1.5px; container-type: size; transition: left 900ms var(--_ease), top 900ms var(--_ease), width 900ms var(--_ease), height 900ms var(--_ease), opacity 320ms; animation: bora-treemap-in 800ms var(--_ease) backwards; }
.bora-treemap__tile[data-off] { opacity: 0.5; }
.bora-treemap__tile > div { display: flex; flex-direction: column; box-sizing: border-box; height: 100%; padding: 11px 13px; border-radius: 13px 5px 13px 5px; color: #fff; overflow: hidden; }
.bora-treemap__tile b { overflow: hidden; font-size: 14px; font-weight: 500; line-height: 19px; text-overflow: ellipsis; white-space: nowrap; }
.bora-treemap__mark { display: grid; place-items: center; align-self: start; width: 34px; height: 34px; margin-bottom: auto; border-radius: 12px 4px 12px 4px; background: #f7f4ec; color: #1b1b1a; }
.bora-treemap__legend { margin-top: 14px; }
@container (max-height: 88px) { .bora-treemap__mark { display: none; } }
@container (max-height: 52px) { .bora-treemap__tile > div > span { display: none; } .bora-treemap__tile > div { justify-content: center; padding-block: 2px; } }
@container (max-width: 70px) { .bora-treemap__tile > div { padding-inline: 8px; } .bora-treemap__tile b { font-size: 12px; } }
@container (max-width: 40px) or (max-height: 24px) { .bora-treemap__tile > div > * { display: none; } }
@keyframes bora-treemap-in { from { opacity: 0; scale: 0.86; } }
`;
