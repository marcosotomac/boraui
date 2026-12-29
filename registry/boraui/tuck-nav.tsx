"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useNavScroll } from "./nav-sheet";
import { feel } from "./touch-feel";

export type TuckPlace = { id: string; name: string; /** A short word beside it: a plan, a branch. */ note?: string; mark?: ReactNode };
export type TuckTab = { id: string; label: string; /** Something waiting there. */ count?: number };
export type TuckNavProps = {
  brand: ReactNode;
  home?: string;
  /** Each step of the way opens a list you can search. */
  trail: { label: string; places: TuckPlace[]; value: string }[];
  onMove?: (step: number, place: TuckPlace) => void;
  tabs: TuckTab[];
  value: string;
  onChange: (tab: string) => void;
  /** Search, bell, your face: what goes at the end of the first line. */
  actions?: ReactNode;
  label?: string;
  className?: string;
};

const ROW = 60;
/** The two lines of an app. When the page moves the first one leaves, and the logo comes down to stand beside the tabs. */
export function TuckNav({ brand, home = "/", trail, onMove, tabs, value, onChange, actions, label = "Project", className }: TuckNavProps) {
  const root = useRef<HTMLElement>(null), row = useRef<HTMLDivElement>(null), mark = useRef<HTMLSpanElement>(null), under = useRef<HTMLSpanElement>(null), [open, setOpen] = useState(-1), [words, setWords] = useState(""), [at, setAt] = useState(0), id = useId();
  useNavScroll(root, (y) => { root.current?.style.setProperty("--p", String(Math.min(1, y / ROW))); });
  const put = (el: HTMLElement | null, target?: HTMLElement | null) => {
    if (!el) return;
    if (!target) { el.style.opacity = "0"; return; }
    const first = el.style.opacity !== "1";
    if (first) el.style.transitionProperty = "opacity";
    el.style.width = `${target.offsetWidth}px`; el.style.transform = `translateX(${target.offsetLeft}px)`; el.style.opacity = "1";
    if (first) { void el.offsetWidth; el.style.transitionProperty = ""; }
  };
  useLayoutEffect(() => {
    const line = row.current!, now = () => put(under.current, line.querySelector<HTMLElement>("[aria-current]"));
    now();
    const el = line.querySelector<HTMLElement>("[aria-current]");
    if (el && line.scrollWidth > line.clientWidth) line.scrollTo({ left: el.offsetLeft - line.clientWidth / 2 + el.offsetWidth / 2, behavior: "smooth" });
    const watch = new ResizeObserver(now);
    watch.observe(line);
    return () => watch.disconnect();
  }, [value]);
  useEffect(() => {
    if (open < 0) return;
    const away = (event: PointerEvent) => { if (!(event.target as Element).closest?.("[data-step]") || !root.current!.contains(event.target as Node)) setOpen(-1); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const found = open < 0 ? [] : trail[open].places.filter((place) => place.name.toLowerCase().includes(words.trim().toLowerCase()));
  const show = (step: number) => { setWords(""); setAt(Math.max(0, step < 0 ? 0 : trail[step].places.findIndex((place) => place.id === trail[step].value))); setOpen(step); };
  const choose = (place: TuckPlace) => { feel("tap"); const step = open; setOpen(-1); onMove?.(step, place); root.current!.querySelector<HTMLElement>(`[data-step="${step}"] > button`)?.focus(); };
  const keys = (event: KeyboardEvent) => {
    if (event.key === "Escape") { event.stopPropagation(); const step = open; setOpen(-1); root.current!.querySelector<HTMLElement>(`[data-step="${step}"] > button`)?.focus(); }
    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (step && found.length) { event.preventDefault(); setAt((at + step + found.length) % found.length); }
    if (event.key === "Enter" && found[at]) { event.preventDefault(); choose(found[at]); }
  };
  return (
    <header ref={root} className={className ? `bora-tucknav ${className}` : "bora-tucknav"}>
      <style href="bora-tuck-nav" precedence="default">
        {css}
      </style>
      <div className="bora-tucknav__way">
        <ol>{trail.map((step, i) => { const now = step.places.find((place) => place.id === step.value) ?? step.places[0]; return (
          <li key={step.label} data-step={i}>
            <button type="button" aria-haspopup="listbox" aria-expanded={open === i} aria-label={`${step.label}: ${now.name}`} onClick={() => show(open === i ? -1 : i)}>{now.mark && <i>{now.mark}</i>}<b>{now.name}</b>{now.note && <small>{now.note}</small>}<svg viewBox="0 0 12 16" width="12" height="16" aria-hidden="true"><path d="m3 6 3-3 3 3M3 10l3 3 3-3" /></svg></button>
            {open === i && <div className="bora-tucknav__list" onKeyDown={keys}>
              <input autoFocus type="text" role="combobox" aria-expanded="true" aria-controls={`${id}list`} aria-activedescendant={found[at] && `${id}${found[at].id}`} aria-label={`Find: ${step.label}`} placeholder={`Find ${step.label.toLowerCase()}`} value={words} onChange={(event) => { setWords(event.target.value); setAt(0); }} />
              <ul id={`${id}list`} role="listbox" aria-label={step.label}>{found.map((place, j) => <li key={place.id} id={`${id}${place.id}`} role="option" aria-selected={place.id === step.value} data-at={j === at || undefined} onPointerMove={() => setAt(j)} onClick={() => choose(place)}>{place.mark && <i>{place.mark}</i>}<span>{place.name}</span>{place.id === step.value && <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7" /></svg>}</li>)}</ul>
              {!found.length && <p>Nothing called “{words.trim()}”</p>}
            </div>}
          </li>); })}</ol>
        {actions && <div className="bora-tucknav__actions">{actions}</div>}
      </div>
      <a className="bora-tucknav__brand" href={home}>{brand}</a>
      <nav aria-label={label}><div ref={row} onPointerLeave={() => put(mark.current)}>
        <span ref={mark} className="bora-tucknav__mark" aria-hidden="true" />
        {tabs.map((tab) => <button key={tab.id} type="button" aria-current={tab.id === value ? "page" : undefined} onPointerEnter={(event) => { if (event.pointerType === "mouse") put(mark.current, event.currentTarget); }} onClick={() => { feel("tick"); onChange(tab.id); }}>{tab.label}{tab.count ? <em>{tab.count}</em> : null}</button>)}
        <span ref={under} className="bora-tucknav__under" aria-hidden="true" />
      </div></nav>
    </header>
  );
}

const css = `
.bora-tucknav { --p: 0; --_paper: #fff; --_word: #191919; --_quiet: #666; --_line: rgb(0 0 0 / 0.1); --_mark: rgb(0 0 0 / 0.055); --_ease: cubic-bezier(0.22, 1, 0.36, 1); position: sticky; z-index: 20; top: -60px; container-type: inline-size; box-sizing: border-box; height: 106px; background: var(--_paper); box-shadow: inset 0 -1px var(--_line); color: var(--_word); font-size: 14px; line-height: 20px; }
:where(.dark, [data-theme="dark"]) .bora-tucknav { --_paper: #0e0e0e; --_word: #f1f1f1; --_quiet: #a3a3a3; --_line: rgb(255 255 255 / 0.13); --_mark: rgb(255 255 255 / 0.09); }
.bora-tucknav * { box-sizing: border-box; } .bora-tucknav :is(ol, ul, li) { margin: 0; padding: 0; border: 0; background: none; box-shadow: none; list-style: none; } .bora-tucknav svg { flex: none; } .bora-tucknav__way svg { fill: none; stroke: var(--_quiet); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; } .bora-tucknav :is(a, button):focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
.bora-tucknav__brand { position: absolute; top: 14px; left: 20px; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 9px; color: inherit; transform: translateY(calc(var(--p) * 53px)) scale(calc(1 - var(--p) * 0.22)); }
.bora-tucknav__way { display: flex; align-items: center; justify-content: space-between; height: 60px; padding: 0 20px 0 60px; } .bora-tucknav ol { display: flex; min-width: 0; } .bora-tucknav ol > li { position: relative; display: flex; align-items: center; min-width: 0; } .bora-tucknav ol > li::before { content: ""; flex: none; width: 1.5px; height: 20px; margin: 0 7px 0 9px; border-radius: 1px; background: var(--_line); transform: rotate(18deg); } .bora-tucknav ol > li > button { display: flex; align-items: center; gap: 8px; min-width: 0; height: 36px; padding: 0 8px; border: 0; border-radius: 9px; background: none; color: inherit; font: inherit; cursor: pointer; transition: background 200ms; } .bora-tucknav ol > li > button:is(:hover, [aria-expanded="true"]) { background: var(--_mark); } .bora-tucknav ol b { overflow: hidden; font-weight: 540; text-overflow: ellipsis; white-space: nowrap; } .bora-tucknav ol small { padding: 1px 7px; border-radius: 6px; background: var(--_mark); color: var(--_quiet); font-size: 12px; line-height: 17px; white-space: nowrap; } .bora-tucknav ol i { display: grid; flex: none; place-items: center; width: 20px; height: 20px; }
.bora-tucknav__list { position: absolute; z-index: 3; top: 44px; left: 14px; width: 264px; padding: 6px; border-radius: 14px; background: var(--_paper); box-shadow: 0 0 0 1px var(--_line), 0 24px 44px -18px rgb(0 0 0 / 0.36); transform-origin: 30px 0; animation: bora-tucknav-open 340ms var(--_ease); } @keyframes bora-tucknav-open { from { opacity: 0; transform: translateY(-6px) scale(0.97); } } .bora-tucknav__list input { width: 100%; height: 38px; margin-bottom: 6px; padding: 0 10px; border: 0; border-bottom: 1px solid var(--_line); outline: 0; background: none; color: inherit; font: inherit; } .bora-tucknav__list input::placeholder { color: var(--_quiet); opacity: 1; } .bora-tucknav__list li { display: flex; align-items: center; gap: 10px; height: 38px; padding: 0 10px; border-radius: 9px; cursor: pointer; } .bora-tucknav__list li[data-at] { background: var(--_mark); } .bora-tucknav__list li span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .bora-tucknav__list li svg { stroke: var(--_word); } .bora-tucknav__list p { margin: 0; padding: 9px 10px; color: var(--_quiet); }
.bora-tucknav__actions { display: flex; align-items: center; gap: 8px; } .bora-tucknav > nav { height: 46px; overflow: hidden; } .bora-tucknav > nav > div { position: relative; display: flex; height: 46px; padding-inline: 10px; overflow: auto hidden; scrollbar-width: none; transform: translateX(calc(var(--p) * 42px)); } .bora-tucknav > nav > div::-webkit-scrollbar { display: none; } .bora-tucknav > nav button { position: relative; display: flex; flex: none; align-items: center; gap: 7px; height: 46px; padding: 0 12px; border: 0; background: none; color: var(--_quiet); font: inherit; cursor: pointer; outline-offset: -4px !important; transition: color 220ms; } .bora-tucknav > nav button:is(:hover, [aria-current]) { color: var(--_word); } .bora-tucknav em { min-width: 19px; padding: 0 5px; border-radius: 6px; background: var(--_mark); font-size: 12px; line-height: 19px; font-style: normal; font-variant-numeric: tabular-nums; text-align: center; }
.bora-tucknav__mark { position: absolute; top: 7px; left: 0; height: 32px; border-radius: 8px; background: var(--_mark); opacity: 0; transition: transform 380ms var(--_ease), width 380ms var(--_ease), opacity 180ms; } .bora-tucknav__under { position: absolute; bottom: 0; left: 0; height: 2px; background: linear-gradient(var(--_word) 0 0) center / calc(100% - 24px) 2px no-repeat; opacity: 0; transition: transform 460ms var(--_ease), width 460ms var(--_ease); }
@container (max-width: 759px) { .bora-tucknav ol small { display: none; } .bora-tucknav__way { gap: 8px; padding: 0 12px 0 48px; } .bora-tucknav__brand { left: 14px; } .bora-tucknav ol > li::before { margin: 0 2px 0 4px; } .bora-tucknav ol > li > button { padding: 0 6px; gap: 6px; } .bora-tucknav ol > li + li .bora-tucknav__list { left: auto; right: -40px; } .bora-tucknav > nav > div { width: calc(100% - var(--p) * 42px); } }
@media (prefers-reduced-motion: reduce) { .bora-tucknav * { animation: none !important; transition: none !important; } }
`;
