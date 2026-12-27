"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type TreeItem = {
  /** Unique, such as its path. */
  id: string;
  name: string;
  /** The logo of the language. Folders draw their own. */
  icon?: ReactNode;
  /** Makes it a folder. */
  items?: TreeItem[];
  /** Lines that changed. */
  added?: number;
  removed?: number;
  /** The agent writing in it right now. */
  agent?: string;
};
export type FileTreeProps = {
  items: TreeItem[];
  /** The file that is open. */
  value?: string;
  onOpen: (id: string) => void;
  /** Folders that start open. */
  defaultOpen?: string[];
  label?: string;
  className?: string;
};

type Row = { item: TreeItem; depth: number; parent?: string; place: number; total: number };
const HIGH = 36;
const STEP = 21;
const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Files on a thread. It runs from the top to the one that is open, and swings along when folders move. */
export function FileTree({ items, value, onOpen, defaultOpen = [], label = "Files", className }: FileTreeProps) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(() => new Set(defaultOpen));
  const [focus, setFocus] = useState(value ?? items[0]?.id);
  const typed = useRef({ text: "", at: 0 });
  const rows = useMemo(() => {
    const list: Row[] = [];
    const walk = (level: TreeItem[], depth: number, parent?: string) => level.forEach((item, i) => { list.push({ item, depth, parent, place: i + 1, total: level.length }); if (item.items && open.has(item.id)) walk(item.items, depth + 1, item.id); });
    walk(items, 0);
    return list;
  }, [items, open]);
  // When the open file is inside a closed folder, the thread ends at that folder
  const goal = useMemo(() => {
    const path = (level: TreeItem[]): string[] | undefined => { for (const item of level) { if (item.id === value) return [item.id]; const inside = item.items && path(item.items); if (inside) return [item.id, ...inside]; } };
    return (value ? path(items) ?? [] : []).filter((id) => rows.some((row) => row.item.id === id));
  }, [items, rows, value]);
  const state = useRef(new Map<string, { y: number; dy: number; x: number }>());
  const tip = useRef({ x: 0, y: 0, dx: 0, dy: 0, set: false });
  const loop = useRef(0);

  useLayout(() => {
    const box = root.current;
    if (!box) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, places = state.current, end = tip.current;
    const line = box.querySelector(".bora-tree__thread path")!, mark = box.querySelector<HTMLElement>(".bora-tree__mark")!;
    const els = new Map([...box.querySelectorAll<HTMLElement>("[role=treeitem]")].map((el) => [el.dataset.id!, el]));
    rows.forEach((row, i) => {
      const parent = row.parent ? places.get(row.parent) : undefined;
      if (!places.has(row.item.id)) places.set(row.item.id, { y: calm || !end.set ? i * HIGH : parent?.y ?? i * HIGH, dy: 0, x: row.depth * STEP });
    });
    for (const id of places.keys()) if (!els.has(id)) places.delete(id);
    let last = performance.now();
    const step = (now: number) => {
      const time = Math.min(0.03, (now - last) / 1000 || 0.016);
      last = now;
      let busy = false;
      rows.forEach((row, i) => {
        const place = places.get(row.item.id)!, to = i * HIGH;
        // Each row starts a little after the one above
        place.dy += ((to - place.y) * (330 - Math.min(150, row.place * 9)) - place.dy * 29) * time; place.y += place.dy * time;
        if (calm || (Math.abs(to - place.y) < 0.1 && Math.abs(place.dy) < 1)) { place.y = to; place.dy = 0; } else busy = true;
        const el = els.get(row.item.id)!;
        el.style.transform = `translateY(${place.y.toFixed(2)}px)`;
        const parent = row.parent ? places.get(row.parent) : undefined;
        el.style.opacity = parent ? String(Math.min(1, Math.max(0, (place.y - parent.y) / HIGH))) : "1";
      });
      const chain = goal.map((id) => places.get(id)!);
      const final = chain.at(-1);
      if (final) {
        const ty = final.y + HIGH / 2, tx = final.x + 14;
        if (!end.set || calm) { end.y = ty; end.x = tx; end.set = true; }
        end.dy += ((ty - end.y) * 260 - end.dy * 25) * time; end.y += end.dy * time;
        end.dx += ((tx - end.x) * 260 - end.dx * 25) * time; end.x += end.dx * time;
        if (Math.abs(ty - end.y) + Math.abs(end.dy) + Math.abs(tx - end.x) > 0.3) busy = true; else { end.x = tx; end.y = ty; end.dx = end.dy = 0; }
        let path = `M7 0`, y = 0, x = 7;
        chain.forEach((place, i) => {
          const last = i === chain.length - 1, toY = last ? end.y : place.y + HIGH / 2, toX = last ? end.x : place.x + 14, turn = Math.min(13, Math.max(1, (toY - y) / 2));
          path += ` L${x} ${(toY - turn).toFixed(1)} Q${x} ${toY.toFixed(1)} ${(x + Math.min(turn, toX - x)).toFixed(1)} ${toY.toFixed(1)} L${toX.toFixed(1)} ${toY.toFixed(1)}`;
          if (!last) { x = place.x + STEP + 7; path += ` M${x} ${(toY + 11).toFixed(1)}`; y = toY + 11; }
        });
        line.setAttribute("d", path);
        mark.style.transform = `translateY(${(end.y - HIGH / 2).toFixed(2)}px) scaleY(${(1 + Math.min(0.22, Math.abs(end.dy) / 2600)).toFixed(3)})`;
      } else line.setAttribute("d", "");
      mark.style.opacity = final ? "1" : "0";
      loop.current = busy && !calm ? requestAnimationFrame(step) : 0;
    };
    step(last);
    end.set = true;
    return () => cancelAnimationFrame(loop.current);
  }, [rows, goal]);

  function toggle(id: string, to = !open.has(id)) {
    setOpen((now) => { const next = new Set(now); if (to) next.add(id); else next.delete(id); return next; });
  }
  function press(item: TreeItem) {
    setFocus(item.id);
    if (item.items) toggle(item.id); else onOpen(item.id);
  }
  function go(id?: string) {
    if (!id) return;
    setFocus(id);
    root.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus();
  }
  function keys(event: KeyboardEvent) {
    const at = rows.findIndex((row) => row.item.id === focus), row = rows[at];
    if (!row || event.metaKey || event.ctrlKey || event.altKey) return;
    const { item } = row;
    if (event.key === "ArrowDown") go(rows[at + 1]?.item.id);
    else if (event.key === "ArrowUp") go(rows[at - 1]?.item.id);
    else if (event.key === "Home") go(rows[0].item.id);
    else if (event.key === "End") go(rows.at(-1)!.item.id);
    else if (event.key === "ArrowRight") { if (item.items && !open.has(item.id)) toggle(item.id, true); else if (item.items) go(rows[at + 1]?.item.id); }
    else if (event.key === "ArrowLeft") { if (item.items && open.has(item.id)) toggle(item.id, false); else go(row.parent); }
    else if (event.key === "Enter" || event.key === " ") press(item);
    else if (event.key.length === 1) {
      const now = Date.now(), text = (now - typed.current.at < 700 ? typed.current.text : "") + event.key.toLowerCase();
      typed.current = { text, at: now };
      const start = text.length > 1 ? at : at + 1;
      go([...rows.slice(start), ...rows.slice(0, start)].find((next) => next.item.name.toLowerCase().startsWith(text))?.item.id);
    } else return;
    event.preventDefault();
  }
  const tab = rows.some((row) => row.item.id === focus) ? focus : rows[0]?.item.id;

  return (
    <>
      <style href="bora-file-tree" precedence="default">
        {css}
      </style>
      <div ref={root} role="tree" aria-label={label} className={className ? `bora-tree-files ${className}` : "bora-tree-files"} style={{ height: rows.length * HIGH }} onKeyDown={keys}>
        <span className="bora-tree__mark" aria-hidden="true" />
        {rows.map(({ item, depth, place, total }) => (
          <div key={item.id} role="treeitem" data-id={item.id} data-open={item.id === value || undefined} tabIndex={item.id === tab ? 0 : -1} aria-level={depth + 1} aria-posinset={place} aria-setsize={total}
            aria-expanded={item.items ? open.has(item.id) : undefined} aria-selected={item.id === value} aria-label={[item.name, item.agent, item.added && `+${item.added}`, item.removed && `−${item.removed}`].filter(Boolean).join(" ") + (item.agent ? ", being written" : "")}
            style={{ paddingInlineStart: depth * STEP + 17 }} onFocus={() => setFocus(item.id)} onClick={() => press(item)}>
            {item.items
              ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 17V7.500c0-1.7.9-2.5 2.5-2.500h3.200c2 0 2.2 2.4 4.2 2.400H18c1.7 0 2.5.9 2.5 2.500V17c0 1.7-.9 2.5-2.5 2.500H6c-1.6 0-2.5-.8-2.5-2.500Z" /><path data-lid="" d="M3.5 17V11c0-1 .7-1.6 1.7-1.600h13.600c1 0 1.7.6 1.7 1.600v6c0 1.7-.9 2.5-2.5 2.500H6c-1.6 0-2.5-.8-2.5-2.500Z" /></svg>
              : <span aria-hidden="true">{item.icon}</span>}
            <b>{item.name}</b>{" "}
            {item.agent && <em><i /><i /><i />{item.agent}</em>}{" "}
            {(item.added || item.removed) && <small>{item.added ? <span>+{item.added}</span> : null}{" "}{item.removed ? <span data-out="">−{item.removed}</span> : null}</small>}
          </div>
        ))}
        <svg className="bora-tree__thread" aria-hidden="true"><path /></svg>
      </div>
    </>
  );
}

const css = `
.bora-tree-files {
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
:where(.dark, [data-theme="dark"]) .bora-tree-files {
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
.bora-tree-files { position: relative; width: 100%; color: var(--_ink); font-size: 14px; user-select: none; -webkit-user-select: none; transition: height 520ms var(--_ease); }
.bora-tree-files > [role="treeitem"] { position: absolute; top: 0; left: 0; right: 0; z-index: 1; display: flex; align-items: center; gap: 10px; box-sizing: border-box; height: ${HIGH}px; padding-inline-end: 13px; border-radius: 13px; cursor: pointer; }
.bora-tree-files > [role="treeitem"]:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-tree-files > [role="treeitem"] > :is(svg, span:first-child) { display: grid; place-items: center; flex: none; width: 20px; height: 20px; }
.bora-tree-files > div > svg { fill: color-mix(in srgb, var(--_ink) 11%, var(--_surface)); stroke: var(--_ink); stroke-width: 1.5; stroke-linejoin: round; overflow: visible; }
.bora-tree-files [data-lid] { fill: color-mix(in srgb, var(--_ink) 5%, var(--_surface)); transform-origin: 50% 100%; transform-box: fill-box; transition: transform 560ms var(--_ease); }
.bora-tree-files [aria-expanded="true"] [data-lid] { transform: skewX(-13deg) scaleY(0.82); }
.bora-tree-files b { overflow: hidden; color: color-mix(in srgb, var(--_ink) 78%, transparent); font-weight: 400; text-overflow: ellipsis; white-space: nowrap; transition: color 260ms, translate 460ms var(--_ease); }
.bora-tree-files > div:hover b { color: var(--_ink); translate: 2px 0; }
.bora-tree-files > :is([data-open], [aria-expanded]) b { color: var(--_ink); font-weight: 500; }
.bora-tree-files small { display: flex; gap: 7px; margin-inline-start: auto; font-size: 13px; font-variant-numeric: tabular-nums; }
.bora-tree-files small span { color: var(--_success); }
.bora-tree-files small [data-out] { color: var(--_danger); }
.bora-tree-files em { display: flex; align-items: center; gap: 3px; color: var(--_muted); font-size: 13px; font-style: normal; white-space: nowrap; }
.bora-tree-files em i { width: 3px; height: 9px; border-radius: 3px; background: #c4822a; animation: bora-tree-write 900ms infinite alternate ease-in-out; }
.bora-tree-files em i:nth-child(2) { animation-delay: -300ms; }
.bora-tree-files em i:nth-child(3) { margin-inline-end: 4px; animation-delay: -640ms; }
.bora-tree__mark { position: absolute; top: 0; left: 0; right: 0; height: ${HIGH}px; border-radius: 13px; background: var(--_subtle); }
.bora-tree__thread { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; overflow: visible; fill: none; stroke: #c4822a; stroke-width: 1.8; stroke-linecap: round; pointer-events: none; }
@keyframes bora-tree-write { from { scale: 1 0.35; } }
@media (prefers-reduced-motion: reduce) { .bora-tree-files, .bora-tree-files * { animation: none !important; transition: none !important; } }
`;
