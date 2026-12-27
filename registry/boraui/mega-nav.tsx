"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type MegaLink = { label: string; href: string };
export type MegaItem = {
  label: string;
  /** Where it goes. With groups, it is also the first link of the sheet. */
  href: string;
  /** The first group is the big one. */
  groups?: { title: string; links: MegaLink[] }[];
  /** A picture for the right side. */
  aside?: ReactNode;
};
export type MegaNavProps = {
  brand: ReactNode;
  /** Where the logo goes. */
  home?: string;
  items: MegaItem[];
  /** Search, bag, account: what goes at the end. */
  actions?: ReactNode;
  label?: string;
  className?: string;
};

/** The bar of a big shop. One sheet comes down for all of it, changes size as you go along, and its lines fall in one after another. On a phone it becomes a whole page. */
export function MegaNav({ brand, home = "/", items, actions, label = "Main", className }: MegaNavProps) {
  const root = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(-1);
  const [last, setLast] = useState(0);
  const [way, setWay] = useState(1);
  const [height, setHeight] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const [page, setPage] = useState(false);
  const [deep, setDeep] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();
  const on = open >= 0;

  useLayoutEffect(() => {
    const watch = new ResizeObserver(([entry]) => { const next = entry.contentRect.width < 720; setNarrow(next); if (next) setOpen(-1); else { setPage(false); setDeep(-1); } });
    watch.observe(root.current!);
    return () => { watch.disconnect(); clearTimeout(timer.current); };
  }, []);
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const watch = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize[0].blockSize));
    watch.observe(el);
    return () => watch.disconnect();
  }, [last, on]);
  useEffect(() => {
    if (!on && !page) return;
    const away = (event: PointerEvent) => { if (!root.current!.contains(event.target as Node)) { setOpen(-1); setPage(false); } };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [on, page]);

  function show(i: number, wait = 0) {
    clearTimeout(timer.current);
    const next = i >= 0 && items[i].groups ? i : -1;
    const now = () => { if (next >= 0) { setWay(next >= last ? 1 : -1); setLast(next); } setOpen(next); };
    if (wait) timer.current = setTimeout(now, wait); else now();
  }
  const item = items[last], sheet = narrow ? page : on;
  let order = 0;
  const fall = () => ({ "--_i": order++ }) as CSSProperties;
  const arrow = (d: string) => <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d={d} /></svg>;
  return (
    <>
      <style href="bora-mega-nav" precedence="default">
        {css}
      </style>
      <header ref={root} className={className ? `bora-mega ${className}` : "bora-mega"} data-open={sheet || undefined} data-narrow={narrow || undefined}
        onPointerLeave={(event) => { if (event.pointerType === "mouse" && !narrow) show(-1, 160); }} onPointerEnter={() => clearTimeout(timer.current)}
        onKeyDown={(event) => { if (event.key !== "Escape" || !sheet) return; event.stopPropagation(); if (deep >= 0) { setDeep(-1); return; } setPage(false); setOpen(-1); root.current!.querySelector<HTMLElement>(narrow ? ".bora-mega__lines" : `[data-item="${last}"]`)?.focus(); }}
        onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) { setOpen(-1); setPage(false); } }}>
        <nav aria-label={label}>
          <a className="bora-mega__brand" href={home}>{brand}</a>
          {!narrow && <ul>{items.map((one, i) => (
            <li key={one.label} data-on={open === i || undefined}>
              {one.groups ? <button type="button" data-item={i} aria-expanded={open === i} aria-controls={`${id}s`} onPointerEnter={(event) => { if (event.pointerType === "mouse") show(i, on ? 40 : 90); }} onClick={() => { clearTimeout(timer.current); if (open !== i) show(i); }} onKeyDown={(event) => { if (event.key === "ArrowDown") { event.preventDefault(); show(i); requestAnimationFrame(() => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(".bora-mega__in a")?.focus())); } }}>{one.label}</button>
                : <a href={one.href} onPointerEnter={(event) => { if (event.pointerType === "mouse") show(-1, 60); }}>{one.label}</a>}
            </li>
          ))}</ul>}
          <div className="bora-mega__end">{actions}
            {narrow && <button type="button" className="bora-mega__lines" aria-label={page ? "Close the menu" : "Open the menu"} aria-expanded={page} aria-controls={`${id}s`} onClick={() => { setDeep(-1); setPage(!page); }}><i /><i /></button>}</div>
        </nav>
        <div id={`${id}s`} className="bora-mega__sheet" inert={!sheet} style={narrow ? undefined : { height: on ? height : 0 }}>
          {!narrow && item?.groups && (
            <div ref={inner} key={last} className="bora-mega__in" style={{ "--_way": way } as CSSProperties}>
              {item.groups.map((group, g) => <section key={group.title} data-big={!g || undefined}><h3 style={fall()}>{group.title}</h3><ul>{(g ? group.links : [{ label: `All of ${item.label}`, href: item.href }, ...group.links]).map((link) => <li key={link.label} style={fall()}><a href={link.href} onClick={() => setOpen(-1)}>{link.label}</a></li>)}</ul></section>)}
              {item.aside && <div className="bora-mega__aside" style={fall()}>{item.aside}</div>}
            </div>
          )}
          {narrow && (
            <div className="bora-mega__page">
              <ul inert={deep >= 0} data-away={deep >= 0 || undefined}>{items.map((one, i) => <li key={one.label} style={{ "--_i": i } as CSSProperties}>{one.groups ? <button type="button" onClick={() => setDeep(i)}>{one.label}{arrow("M8 4.5 13.5 10 8 15.5")}</button> : <a href={one.href}>{one.label}</a>}</li>)}</ul>
              {deep >= 0 && <div key={deep} className="bora-mega__deep"><button type="button" onClick={() => setDeep(-1)}>{arrow("M12 4.5 6.5 10l5.5 5.5")}Back</button>
                {items[deep].groups!.map((group, g) => <section key={group.title}><h3 style={fall()}>{group.title}</h3><ul>{(g ? group.links : [{ label: `All of ${items[deep].label}`, href: items[deep].href }, ...group.links]).map((link) => <li key={link.label} style={fall()}><a href={link.href}>{link.label}</a></li>)}</ul></section>)}</div>}
            </div>
          )}
        </div>
      </header>
    </>
  );
}

const css = `
.bora-mega {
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
:where(.dark, [data-theme="dark"]) .bora-mega {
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
.bora-mega { --_glass: color-mix(in srgb, var(--_surface) 86%, transparent); position: relative; z-index: 20; width: 100%; color: var(--_ink); font-size: 0.92rem; line-height: 1.4; text-align: left; }
.bora-mega button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.bora-mega a { color: inherit; text-decoration: none; }
.bora-mega ul { margin: 0; padding: 0; list-style: none; }
.bora-mega button > svg path { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.bora-mega > nav { position: relative; z-index: 1; display: flex; align-items: center; gap: 20px; height: 56px; padding: 0 clamp(18px, 4%, 40px); background: var(--_glass); box-shadow: inset 0 -1px 0 var(--_edge); -webkit-backdrop-filter: blur(22px) saturate(1.6); backdrop-filter: blur(22px) saturate(1.6); transition: background-color 380ms, box-shadow 380ms; }
.bora-mega[data-open] > nav { background: var(--_surface); box-shadow: none; }
.bora-mega__brand { display: flex; align-items: center; min-height: 44px; }
.bora-mega > nav > ul { display: flex; flex: 1; justify-content: center; }
.bora-mega > nav > ul > li > :is(button, a) { display: flex; align-items: center; height: 56px; padding: 0 clamp(9px, 1.4vw, 17px); opacity: 0.84; transition: opacity 240ms; }
.bora-mega[data-open] > nav > ul > li:not([data-on]) > * { opacity: 0.5; }
.bora-mega > nav > ul > li:is([data-on], :hover) > :is(button, a) { opacity: 1 !important; }
.bora-mega__end { display: flex; align-items: center; gap: 6px; margin-left: auto; }
.bora-mega__sheet { position: absolute; top: 56px; left: 0; right: 0; height: 0; overflow: hidden; background: var(--_surface); box-shadow: 0 30px 50px -34px rgb(0 0 0 / 0.34); visibility: hidden; transition: height 520ms var(--_ease), visibility 0s 520ms; }
.bora-mega[data-open] .bora-mega__sheet { visibility: visible; transition: height 560ms var(--_ease), visibility 0s; }
.bora-mega__in { box-sizing: border-box; display: flex; gap: clamp(28px, 6%, 72px); padding: 30px clamp(18px, 8%, 90px) 48px; }
.bora-mega h3 { margin: 0 0 11px; color: var(--_muted); font-size: 0.82rem; font-weight: 400; }
.bora-mega__in li > a { display: block; width: fit-content; padding: 4.5px 0; font-weight: 550; transition: color 200ms, translate 300ms var(--_ease); }
.bora-mega__in [data-big] li > a { padding: 5px 0; font-size: 1.5rem; font-weight: 550; letter-spacing: -0.03em; line-height: 1.25; }
.bora-mega__in li > a:hover { translate: 4px 0; }
.bora-mega__in ul:hover a:not(:hover) { color: var(--_muted); }
.bora-mega__in :is(h3, li, .bora-mega__aside) { animation: bora-mega-fall 560ms calc(70ms + var(--_i) * 22ms) var(--_ease) both; }
.bora-mega__aside { flex: 1; display: grid; justify-items: end; min-width: 0; }
.bora-mega[data-narrow] .bora-mega__sheet { top: 0; height: 0; padding-top: 56px; box-sizing: border-box; }
.bora-mega[data-narrow][data-open] .bora-mega__sheet { height: min(560px, 100dvh); }
.bora-mega .bora-mega__lines { position: relative; width: 44px; height: 44px; margin-right: -12px; }
.bora-mega__lines > i { position: absolute; top: 21px; left: 12px; width: 20px; height: 1.7px; border-radius: 1px; background: currentColor; translate: 0 -4px; transition: translate 380ms var(--_ease), rotate 380ms var(--_ease); }
.bora-mega__lines > i + i { translate: 0 4px; }
.bora-mega__lines[aria-expanded="true"] > i { translate: 0 0; rotate: 45deg; }
.bora-mega__lines[aria-expanded="true"] > i + i { rotate: -45deg; }
.bora-mega__page { position: relative; height: 100%; overflow: hidden auto; }
.bora-mega__page > ul { padding: 14px clamp(18px, 7%, 40px) 30px; transition: translate 460ms var(--_ease), opacity 260ms; }
.bora-mega__page > ul[data-away] { translate: -34% 0; opacity: 0; }
.bora-mega__page > ul > li > :is(button, a) { display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: 54px; font-size: 1.7rem; font-weight: 550; letter-spacing: -0.035em; text-align: left; }
.bora-mega[data-open] .bora-mega__page li { animation: bora-mega-fall 520ms calc(60ms + var(--_i) * 26ms) var(--_ease) both; }
.bora-mega__page > ul svg { opacity: 0.5; }
.bora-mega__deep { position: absolute; inset: 0; padding: 6px clamp(18px, 7%, 40px) 30px; animation: bora-mega-in 460ms var(--_ease); }
.bora-mega__deep > button { display: flex; align-items: center; gap: 5px; min-height: 44px; margin-left: -5px; color: var(--_muted); }
.bora-mega__deep section { margin-top: 12px; }
.bora-mega__deep h3 { margin-bottom: 4px; }
.bora-mega__deep a { display: block; padding: 7px 0; font-size: 1.08rem; font-weight: 500; }
.bora-mega__deep section:first-of-type a { font-size: 1.45rem; font-weight: 550; letter-spacing: -0.03em; line-height: 1.25; }
.bora-mega :is(a, button):focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; border-radius: 6px; }
@keyframes bora-mega-fall { from { opacity: 0; translate: 0 -10px; } }
@keyframes bora-mega-in { from { opacity: 0; translate: 40% 0; } }
@media (prefers-reduced-motion: reduce) { .bora-mega, .bora-mega * { transition: none !important; animation: none !important; } }
`;
