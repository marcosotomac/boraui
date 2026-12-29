"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";

export type NavLink = { label: string; href: string; /** A short line under it. */ text?: string; icon?: ReactNode };
export type NavGroup = { title: string; links: NavLink[] };
export type NavItem = { label: string; href?: string; /** With groups it opens. Without them it is a link. */ groups?: NavGroup[]; /** Something to look at, at the end of the sheet. */ aside?: ReactNode; /** A line across the bottom of the sheet. */ foot?: ReactNode };
export type NavSheetProps = {
  brand: ReactNode;
  /** Where the logo goes. */
  home?: string;
  items: NavItem[];
  /** Sign in, search: what goes at the end. */
  actions?: ReactNode;
  /** Where the sheet hangs from: under each name, from the end of the bar, or as wide as the bar. */
  align?: "item" | "end" | "bar";
  /** Darkens the page while the sheet is open. */
  veil?: boolean;
  /** The name that starts open. */
  defaultOpen?: string;
  label?: string;
  className?: string;
};

/** Calls you with how far the page has gone and how much it just moved. It finds what scrolls by itself. */
export function useNavScroll(ref: RefObject<HTMLElement | null>, tell: (y: number, moved: number, box: HTMLElement) => void) {
  const latest = useRef(tell);
  useEffect(() => { latest.current = tell; });
  useEffect(() => {
    let el = ref.current?.parentElement ?? null;
    while (el && el !== document.body && !/auto|scroll/.test(getComputedStyle(el).overflowY)) el = el.parentElement;
    const page = !el || el === document.body, box = page ? document.documentElement : el!, from: HTMLElement | Window = page ? window : el!;
    let last = box.scrollTop, frame = 0;
    const read = () => { frame = 0; const y = Math.max(0, box.scrollTop); latest.current(y, y - last, box); last = y; };
    const move = () => { frame ||= requestAnimationFrame(read); };
    from.addEventListener("scroll", move, { passive: true });
    read();
    return () => { from.removeEventListener("scroll", move); cancelAnimationFrame(frame); };
  }, [ref]);
}

/** One sheet for every name in the bar. It slides from one to the next, takes the size of what it holds, and folds into a page on a phone. */
export function NavSheet({ brand, home = "/", items, actions, align = "item", veil, defaultOpen, label = "Main", className }: NavSheetProps) {
  const root = useRef<HTMLElement>(null), mark = useRef<HTMLSpanElement>(null), names = useRef<(HTMLElement | null)[]>([]), panels = useRef<(HTMLDivElement | null)[]>([]);
  const [open, setOpen] = useState(() => items.findIndex((item) => item.groups && item.label === defaultOpen)), [last, setLast] = useState(() => Math.max(open, items.findIndex((item) => item.groups))), [fresh, setFresh] = useState(true), [box, setBox] = useState({ x: 0, w: 0, h: 0, tip: 0 }), [page, setPage] = useState(false), [part, setPart] = useState(-1);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined), hovered = useRef(false), id = useId(), on = open >= 0;

  useNavScroll(root, (y) => root.current?.toggleAttribute("data-off", y > 8));
  function turn(next: number) {
    clearTimeout(wait.current);
    if (next === open) return;
    if (next >= 0) { setFresh(open < 0); setLast(next); }
    setOpen(next);
  }
  const later = (next: number, time: number) => { clearTimeout(wait.current); wait.current = setTimeout(() => turn(next), time); };
  function follow(target?: HTMLElement | null) {
    const el = mark.current;
    if (!el) return;
    if (!target) { el.style.opacity = "0"; return; }
    const first = el.style.opacity !== "1";
    if (first) el.style.transitionProperty = "opacity";
    el.style.width = `${target.offsetWidth}px`; el.style.transform = `translateX(${target.offsetLeft}px)`; el.style.opacity = "1";
    if (first) { void el.offsetWidth; el.style.transitionProperty = ""; }
  }
  useLayoutEffect(() => {
    const el = panels.current[last], name = names.current[last], bar = root.current!;
    if (!el || !name) return;
    const fit = () => {
      const all = bar.getBoundingClientRect(), scale = all.width / bar.offsetWidth || 1, at = name.getBoundingClientRect(), W = bar.offsetWidth, w = el.offsetWidth, middle = (at.left + at.width / 2 - all.left) / scale;
      const x = align === "bar" ? 0 : align === "end" ? W - w - 20 : Math.max(12, Math.min(W - w - 12, middle - w / 2));
      setBox({ x, w, h: el.offsetHeight, tip: middle - x });
      if (W < 760) setOpen(-1); else setPage(false);
    };
    const watch = new ResizeObserver(fit);
    watch.observe(el); watch.observe(bar); fit();
    return () => watch.disconnect();
  }, [last, align]);
  useEffect(() => () => clearTimeout(wait.current), []);
  useEffect(() => {
    if (!on && !page) return;
    const away = (event: globalThis.PointerEvent) => { if (!root.current!.contains(event.target as Node)) { setOpen(-1); setPage(false); follow(); } };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [on, page]);

  const enter = (i: number) => (event: PointerEvent<HTMLElement>) => { if (event.pointerType !== "mouse") return; follow(event.currentTarget); const next = items[i].groups ? i : -1; if (next >= 0) hovered.current = true; if (on) later(next, next < 0 ? 120 : 40); else if (next >= 0) later(next, 70); };
  const leave = (event: PointerEvent) => { if (event.pointerType !== "mouse" || !hovered.current) { if (!on) follow(); return; } later(-1, 200); if (!on) follow(); };
  useEffect(() => { if (on) follow(names.current[open]); else { hovered.current = false; if (!root.current?.querySelector("nav:hover")) follow(); } }, [on]);
  const press = (i: number) => { const stay = hovered.current && open === i; hovered.current = false; if (!stay) { turn(open === i ? -1 : i); follow(names.current[i]); } };
  function keys(event: KeyboardEvent) {
    if (event.key === "Escape" && (on || page)) { event.stopPropagation(); if (on) names.current[open]?.focus(); setOpen(-1); setPage(false); return; }
    const at = names.current.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step) { event.preventDefault(); const next = (at + step + items.length) % items.length; names.current[next]?.focus(); if (on && items[next].groups) turn(next); }
    if (event.key === "ArrowDown" && items[at].groups) { event.preventDefault(); turn(at); requestAnimationFrame(() => requestAnimationFrame(() => panels.current[at]?.querySelector("a")?.focus())); }
  }
  const links = (group: NavGroup) => <ul>{group.links.map((link) => <li key={link.label}><a href={link.href}>{link.icon && <i>{link.icon}</i>}<span><b>{link.label}</b>{link.text && <small>{link.text}</small>}</span></a></li>)}</ul>;
  return (
    <header ref={root} className={className ? `bora-navsheet ${className}` : "bora-navsheet"} data-align={align} data-open={on || undefined} data-page={page || undefined} onKeyDown={keys} onPointerLeave={leave} onPointerEnter={() => { if (on) clearTimeout(wait.current); }} onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) { setOpen(-1); setPage(false); } }}>
      <style href="bora-nav-sheet" precedence="default">
        {css}
      </style>
      {veil && <div className="bora-navsheet__veil" aria-hidden="true" />}
      <div className="bora-navsheet__bar">
        <a className="bora-navsheet__brand" href={home}>{brand}</a>
        <nav aria-label={label}>
          <ul onPointerLeave={() => follow(on ? names.current[open] : null)}><span ref={mark} className="bora-navsheet__mark" aria-hidden="true" />{items.map((item, i) => <li key={item.label}>{item.groups
            ? <button ref={(el) => { names.current[i] = el; }} type="button" aria-expanded={open === i} aria-controls={`${id}${i}`} onPointerEnter={enter(i)} onClick={() => press(i)}>{item.label}<svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><path d="m2 3.500 3 3 3-3" /></svg></button>
            : <a ref={(el) => { names.current[i] = el; }} href={item.href} onPointerEnter={enter(i)}>{item.label}</a>}</li>)}</ul>
        </nav>
        {actions && <div className="bora-navsheet__actions">{actions}</div>}
        <button type="button" className="bora-navsheet__fold" aria-label={page ? "Close the menu" : "Open the menu"} aria-expanded={page} onClick={() => setPage(!page)}><i /><i /></button>
      </div>
      <div className="bora-navsheet__hang" inert={!on} data-fresh={fresh || undefined} style={{ "--x": `${box.x}px`, "--w": align === "bar" ? "100%" : `${box.w}px`, "--h": `${box.h}px`, "--tip": `${box.tip}px` } as CSSProperties}>
        <span className="bora-navsheet__tip" aria-hidden="true" />
        <div className="bora-navsheet__sheet">{items.map((item, i) => item.groups && (
          <div key={item.label} id={`${id}${i}`} ref={(el) => { panels.current[i] = el; }} className="bora-navsheet__panel" data-side={i === last ? undefined : i < last ? "before" : "after"} inert={i !== last} role="group" aria-label={item.label}>
            <div className="bora-navsheet__tray"><div className="bora-navsheet__groups">{item.groups.map((group) => <div key={group.title} className="bora-navsheet__group" role="group" aria-label={group.title}><p className="bora-navsheet__title">{group.title}</p>{links(group)}</div>)}</div>{item.aside && <aside>{item.aside}</aside>}</div>
            {item.foot && <div className="bora-navsheet__foot">{item.foot}</div>}
          </div>))}</div>
      </div>
      <div className="bora-navsheet__page" inert={!page}><div><div>
        {items.map((item, i) => item.groups ? <div key={item.label} className="bora-navsheet__part" data-on={part === i || undefined}><button type="button" aria-expanded={part === i} onClick={() => setPart(part === i ? -1 : i)}>{item.label}<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8h10" /><path d="M8 3v10" /></svg></button><div inert={part !== i}><div>{item.groups.map((group) => <div key={group.title}><p className="bora-navsheet__title">{group.title}</p>{links(group)}</div>)}</div></div></div> : <a key={item.label} href={item.href}>{item.label}</a>)}
        {actions && <div className="bora-navsheet__actions">{actions}</div>}
      </div></div></div>
    </header>
  );
}

const css = `
.bora-navsheet { --_bar: #fff; --_sheet: #fff; --_tray: transparent; --_word: #1d1c1a; --_quiet: #6b6761; --_line: rgb(30 26 20 / 0.1); --_mark: rgb(30 26 20 / 0.06); --_do: #1d1c1a; --_on-do: #fff; --_veil: rgb(20 18 14 / 0.3); --_float: 0 0 0 1px rgb(30 26 20 / 0.08), 0 28px 56px -22px rgb(40 30 16 / 0.34), 0 8px 18px -10px rgb(40 30 16 / 0.16); --_ease: cubic-bezier(0.22, 1, 0.36, 1); position: sticky; z-index: 20; top: 0; container-type: inline-size; box-sizing: border-box; width: 100%; color: var(--_word); font-size: 15px; line-height: 20px; letter-spacing: -0.008em; }
:where(.dark, [data-theme="dark"]) .bora-navsheet { --_bar: #171614; --_sheet: #1f1e1b; --_word: #f3f0ea; --_quiet: #aca69c; --_line: rgb(255 246 230 / 0.11); --_mark: rgb(255 246 230 / 0.08); --_do: #f3f0ea; --_on-do: #171614; --_float: 0 0 0 1px rgb(255 246 230 / 0.1), 0 28px 56px -18px rgb(0 0 0 / 0.75); }
.bora-navsheet *, .bora-navsheet *::before { box-sizing: border-box; } .bora-navsheet a { color: inherit; text-decoration: none; } .bora-navsheet :is(ul, li, .bora-navsheet__title) { margin: 0; padding: 0; border: 0; background: none; box-shadow: none; list-style: none; font: inherit; letter-spacing: inherit; } .bora-navsheet :is(a, button):focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
.bora-navsheet__bar { position: relative; z-index: 2; display: flex; align-items: center; gap: 26px; height: 64px; padding-inline: 20px; background: var(--_bar); } .bora-navsheet__brand { display: flex; align-items: center; gap: 9px; border-radius: 8px; font-size: 17px; font-weight: 600; letter-spacing: -0.025em; white-space: nowrap; }
.bora-navsheet nav { flex: 1; } .bora-navsheet nav ul { position: relative; display: flex; } .bora-navsheet nav :is(a, button) { position: relative; display: flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border: 0; border-radius: 9px; background: none; color: var(--_quiet); font: inherit; letter-spacing: inherit; white-space: nowrap; cursor: pointer; transition: color 240ms; } .bora-navsheet nav :is(a:hover, button:hover, button[aria-expanded="true"]) { color: var(--_word); }
.bora-navsheet nav svg { fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; opacity: 0.7; transition: transform 420ms var(--_ease); } .bora-navsheet nav button[aria-expanded="true"] svg { transform: scaleY(-1); } .bora-navsheet__mark { position: absolute; top: 0; left: 0; height: 34px; border-radius: 9px; background: var(--_mark); opacity: 0; transition: transform 420ms var(--_ease), width 420ms var(--_ease), opacity 200ms; }
.bora-navsheet__actions { display: flex; align-items: center; gap: 8px; } .bora-navsheet__actions a { display: flex; align-items: center; gap: 7px; height: 36px; padding: 0 13px; border-radius: 10px; font-weight: 500; white-space: nowrap; transition: background 240ms, transform 320ms var(--_ease); } .bora-navsheet__actions a:active { transform: scale(0.97); } .bora-navsheet__actions a:not(:last-child):hover { background: var(--_mark); } .bora-navsheet__actions a:last-child { background: var(--_do); color: var(--_on-do); }
.bora-navsheet__hang { position: absolute; z-index: 1; top: 60px; left: 0; width: 100%; padding-top: 12px; visibility: hidden; opacity: 0; transform: translateY(-8px); pointer-events: none; transition: opacity 220ms, transform 420ms var(--_ease), visibility 0s 220ms; } .bora-navsheet[data-open] .bora-navsheet__hang { visibility: visible; opacity: 1; transform: none; transition: opacity 180ms, transform 420ms var(--_ease); }
.bora-navsheet__sheet { position: relative; overflow: hidden; width: var(--w); height: var(--h); border-radius: 18px; background: var(--_sheet); box-shadow: var(--_float); transform: translateX(var(--x)); transition: transform 520ms var(--_ease), width 520ms var(--_ease), height 520ms var(--_ease); } .bora-navsheet[data-open] .bora-navsheet__sheet { pointer-events: auto; } .bora-navsheet__hang::before { content: ""; position: absolute; inset: 0 0 auto; height: 14px; } .bora-navsheet[data-open] .bora-navsheet__hang::before { pointer-events: auto; }
.bora-navsheet__tip { position: absolute; z-index: 1; top: 6px; left: -7px; width: 14px; height: 14px; border-radius: 4px 0 0; background: var(--_sheet); box-shadow: -1px -1px 0 var(--_line); transform: translateX(calc(var(--x) + var(--tip))) rotate(45deg); transition: transform 520ms var(--_ease); clip-path: polygon(-20% -20%, 120% -20%, -20% 120%); } .bora-navsheet__hang[data-fresh] :is(.bora-navsheet__sheet, .bora-navsheet__tip) { transition: none; }
.bora-navsheet__panel { position: absolute; top: 0; left: 0; width: max-content; transition: opacity 260ms 60ms, transform 520ms var(--_ease); } .bora-navsheet__panel[data-side] { visibility: hidden; opacity: 0; pointer-events: none; transition: opacity 140ms, visibility 0s 140ms, transform 520ms var(--_ease); } .bora-navsheet__panel[data-side="before"] { transform: translateX(-46px); } .bora-navsheet__panel[data-side="after"] { transform: translateX(46px); } .bora-navsheet__hang[data-fresh] .bora-navsheet__panel { transition: none; }
.bora-navsheet__tray { display: flex; } .bora-navsheet__groups { display: flex; flex: 1; gap: 10px; padding: 18px; } .bora-navsheet__groups .bora-navsheet__group { min-width: 210px; } .bora-navsheet .bora-navsheet__title { padding: 0 10px 8px; color: var(--_quiet); font-size: 13px; line-height: 18px; } .bora-navsheet__tray > aside { flex: none; width: 250px; padding: 18px 18px 18px 0; }
.bora-navsheet__panel a, .bora-navsheet__page li a { display: flex; align-items: center; gap: 12px; padding: 8px 10px; border-radius: 11px; } .bora-navsheet__panel li a { transition: background 200ms, color 200ms, opacity 200ms; } .bora-navsheet__panel li a:hover { background: var(--_mark); } .bora-navsheet li a > i { display: grid; flex: none; place-items: center; width: 36px; height: 36px; border-radius: 10px; box-shadow: inset 0 0 0 1px var(--_line); } .bora-navsheet li b { display: block; font-weight: 520; } .bora-navsheet li small { display: block; color: var(--_quiet); font-size: 13.5px; line-height: 19px; }
.bora-navsheet__foot { display: flex; align-items: center; justify-content: space-between; gap: 20px; min-height: 48px; padding: 0 28px; border-top: 1px solid var(--_line); color: var(--_quiet); } .bora-navsheet__foot a { color: var(--_word); padding: 6px 0; } .bora-navsheet__panel .bora-navsheet__foot a { display: inline-flex; border-radius: 6px; } .bora-navsheet__foot a:hover { text-decoration: underline; text-underline-offset: 3px; }
.bora-navsheet__veil { position: fixed; z-index: 0; inset: 0; background: var(--_veil); opacity: 0; pointer-events: none; transition: opacity 420ms; } .bora-navsheet[data-open] .bora-navsheet__veil { opacity: 1; }
.bora-navsheet__fold { position: relative; display: none; width: 44px; height: 44px; margin: 0 -10px 0 auto; padding: 0; border: 0; border-radius: 12px; background: none; color: inherit; cursor: pointer; } .bora-navsheet__fold i { position: absolute; top: 17px; left: 12px; width: 20px; height: 1.6px; border-radius: 1px; background: currentColor; transition: transform 460ms var(--_ease); } .bora-navsheet__fold i + i { top: 25px; } .bora-navsheet__fold[aria-expanded="true"] i { transform: translateY(4px) rotate(45deg); } .bora-navsheet__fold[aria-expanded="true"] i + i { transform: translateY(-4px) rotate(-45deg); }
.bora-navsheet__page { position: absolute; z-index: 1; top: 100%; left: 0; right: 0; display: none; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 560ms var(--_ease), visibility 0s 560ms; } .bora-navsheet[data-page] .bora-navsheet__page { grid-template-rows: 1fr; visibility: visible; transition: grid-template-rows 560ms var(--_ease); } .bora-navsheet__page > div { min-height: 0; overflow: hidden; background: var(--_bar); box-shadow: 0 30px 40px -30px rgb(20 14 6 / 0.4); } .bora-navsheet__page > div > div { max-height: min(74dvh, 560px); overflow: hidden auto; padding: 4px 20px 24px; overscroll-behavior: contain; }
.bora-navsheet__page > div > div > a, .bora-navsheet__page .bora-navsheet__part > button { display: flex; align-items: center; justify-content: space-between; width: 100%; height: 56px; padding: 0; border: 0; border-bottom: 1px solid var(--_line); background: none; color: inherit; font: inherit; font-size: 19px; font-weight: 500; letter-spacing: -0.02em; text-align: left; cursor: pointer; } .bora-navsheet__page .bora-navsheet__part > button svg { fill: none; stroke: var(--_quiet); stroke-width: 1.5; stroke-linecap: round; } .bora-navsheet__page .bora-navsheet__part > button path + path { transform-origin: center; transition: transform 420ms var(--_ease); } .bora-navsheet__page .bora-navsheet__part[data-on] > button path + path { transform: scaleY(0); }
.bora-navsheet__page .bora-navsheet__part > div { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 480ms var(--_ease), visibility 0s 480ms; } .bora-navsheet__page .bora-navsheet__part[data-on] > div { grid-template-rows: 1fr; visibility: visible; transition: grid-template-rows 480ms var(--_ease); } .bora-navsheet__page .bora-navsheet__part > div > div { min-height: 0; overflow: hidden; margin-inline: -10px; } .bora-navsheet__page .bora-navsheet__part > div > div > div:first-child { padding-top: 16px; } .bora-navsheet__page .bora-navsheet__part > div > div > div { padding-bottom: 14px; } .bora-navsheet__page .bora-navsheet__actions { flex-direction: column; align-items: stretch; margin-top: 22px; } .bora-navsheet__page .bora-navsheet__actions a { justify-content: center; height: 48px; border-radius: 13px; box-shadow: inset 0 0 0 1px var(--_line); }
@container (max-width: 759px) { .bora-navsheet__bar > nav, .bora-navsheet__bar > .bora-navsheet__actions, .bora-navsheet__hang { display: none; } .bora-navsheet__fold { display: block; } .bora-navsheet__page { display: grid; } }
@media (prefers-reduced-motion: reduce) { .bora-navsheet * { transition-duration: 1ms !important; transition-delay: 0s !important; } }
`;
