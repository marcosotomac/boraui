"use client";

import { useState, type ReactNode } from "react";
import { SideFrame } from "./side-frame";
import { feel } from "./touch-feel";

export type RailPlace = { id: string; label: string; icon: ReactNode; /** Something new there. */ news?: boolean };
export type RailItem = { id: string; label: string; icon?: ReactNode; count?: number; /** What hangs from it. */ items?: RailItem[] };
export type RailSection = { title?: string; items: RailItem[]; /** Starts folded. */ folded?: boolean };
export type RailSidebarProps = {
  /** The mark at the top of the strip. */
  brand: ReactNode;
  places: RailPlace[];
  place: string;
  onPlace: (id: string) => void;
  /** Your face, at the foot of the strip. */
  foot?: ReactNode;
  title: string;
  /** Buttons beside the title. */
  actions?: ReactNode;
  sections: RailSection[];
  value: string;
  onChange: (id: string) => void;
  children?: ReactNode;
  className?: string;
};

/** A strip of places and, beside it, everything in the one you are in. Quiet, dense and quick to fold. */
export function RailSidebar({ brand, places, place, onPlace, foot, title, actions, sections, value, onChange, children, className }: RailSidebarProps) {
  const [folded, setFolded] = useState(() => new Set(sections.filter((one) => one.folded).map((one) => one.title!)));
  const fold = (id: string) => { feel("tick"); const next = new Set(folded); if (!next.delete(id)) next.add(id); setFolded(next); };
  const row = (item: RailItem): ReactNode => { const shut = folded.has(item.id); return (
    <li key={item.id}><button type="button" className="bora-railside__row" aria-current={item.id === value ? "page" : undefined} aria-expanded={item.items ? !shut : undefined} onClick={() => { if (item.items) fold(item.id); else { feel("tap"); onChange(item.id); } }}>{item.icon && <i>{item.icon}</i>}<span>{item.label}</span>{item.items && ARROW}{item.count ? <em>{item.count}</em> : null}</button>
      {item.items && <div className="bora-railside__fold" data-shut={shut || undefined} inert={shut}><ul>{item.items.map(row)}</ul></div>}</li>); };
  return (
    <SideFrame className={className ? `bora-railside ${className}` : "bora-railside"} label={title} width={236}
      rail={<nav className="bora-railside__strip" aria-label="Places"><span>{brand}</span>{places.map((one) => <button key={one.id} type="button" aria-label={one.label} aria-current={one.id === place ? "true" : undefined} data-news={(one.news && one.id !== place) || undefined} onClick={() => { feel("tap"); onPlace(one.id); }}>{one.icon}<small aria-hidden="true">{one.label}</small></button>)}{foot && <div>{foot}</div>}</nav>}
      side={<>
        <style href="bora-rail-sidebar" precedence="default">
          {css}
        </style>
        <header className="bora-railside__head"><b>{title}</b>{actions}</header>
        <div className="bora-railside__list" key={place}>{sections.map((one, i) => { const shut = !!one.title && folded.has(one.title); return (
          <div key={one.title ?? i} className="bora-railside__part">{one.title && <button type="button" className="bora-railside__title" aria-expanded={!shut} onClick={() => fold(one.title!)}>{one.title}{ARROW}</button>}<div className="bora-railside__fold" data-shut={shut || undefined} inert={shut}><ul>{one.items.map(row)}</ul></div></div>); })}</div>
      </>}>{children}</SideFrame>
  );
}

const ARROW = <svg viewBox="0 0 10 10" width="8" height="8" aria-hidden="true"><path d="M1.5 3h7L5 7.5Z" /></svg>;
const css = `
.bora-railside.bora-sideframe, :where(.dark, [data-theme="dark"]) .bora-railside.bora-sideframe { --_side: #0c0d0e; --_page: #131415; --_word: #eceded; --_quiet: #8f9398; --_line: rgb(255 255 255 / 0.07); --_mark: rgb(255 255 255 / 0.07); --_ease: cubic-bezier(0.22, 1, 0.36, 1); font-size: 13px; }
.bora-railside__strip { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 52px; height: 100%; padding: 14px 0 12px; box-shadow: inset -1px 0 var(--_line); } .bora-railside__strip > span { display: grid; place-items: center; height: 26px; margin-bottom: 12px; } .bora-railside__strip > div { margin-top: auto; } .bora-railside__strip button { position: relative; display: grid; place-items: center; width: 34px; height: 34px; padding: 0; border: 0; border-radius: 9px; background: none; color: var(--_quiet); cursor: pointer; transition: background 200ms, color 200ms; } .bora-railside__strip button:is(:hover, [aria-current]) { background: var(--_mark); color: var(--_word); } .bora-railside__strip button[data-news]::after { content: ""; position: absolute; top: 6px; right: 6px; width: 6px; height: 6px; border-radius: 50%; background: #e2674a; box-shadow: 0 0 0 2px var(--_side); }
.bora-railside__strip small { position: absolute; z-index: 9; left: 42px; padding: 4px 9px; border-radius: 7px; background: #26282a; box-shadow: 0 0 0 1px rgb(255 255 255 / 0.09), 0 8px 18px -8px #000; color: #eceded; font-size: 12px; line-height: 18px; white-space: nowrap; opacity: 0; transform: translateX(-4px); pointer-events: none; transition: opacity 160ms, transform 300ms var(--_ease); } @media (hover: hover) { .bora-railside__strip button:not([aria-current]):hover small { opacity: 1; transform: none; transition-delay: 380ms; } }
.bora-railside__head { display: flex; flex: none; align-items: center; gap: 4px; height: 52px; padding: 0 10px 0 18px; } .bora-railside__head b { flex: 1; font-weight: 560; } .bora-railside__head button { display: grid; place-items: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: 8px; background: none; color: var(--_quiet); cursor: pointer; } .bora-railside__head button:last-child { border-radius: 14px; box-shadow: inset 0 0 0 1px var(--_line); background: var(--_mark); color: var(--_word); } .bora-railside__head button:hover { background: rgb(255 255 255 / 0.12); color: var(--_word); }
.bora-railside__list { flex: 1; min-height: 0; padding: 2px 8px 24px; overflow: hidden auto; scrollbar-width: none; animation: bora-railside-in 360ms var(--_ease); mask: linear-gradient(#000 calc(100% - 36px), transparent); } @keyframes bora-railside-in { from { opacity: 0; transform: translateX(-6px); } } .bora-railside__list ul, .bora-railside__list li { margin: 0; padding: 0; border: 0; background: none; list-style: none; } .bora-railside__part + .bora-railside__part { margin-top: 18px; } .bora-railside__list ul ul { padding-left: 15px; }
.bora-railside__title { display: flex; align-items: center; gap: 6px; height: 26px; padding: 0 10px; border: 0; border-radius: 7px; background: none; color: var(--_quiet); font-size: 12px !important; cursor: pointer; } .bora-railside__title:hover { color: var(--_word); } .bora-railside :is(.bora-railside__title, .bora-railside__row) > svg { flex: none; fill: currentColor; opacity: 0.7; transition: transform 320ms var(--_ease); } .bora-railside :is(.bora-railside__title, .bora-railside__row)[aria-expanded="false"] > svg { transform: rotate(-90deg); }
.bora-railside__row { display: flex; align-items: center; gap: 9px; width: 100%; height: 30px; padding: 0 10px; border: 0; border-radius: 8px; background: none; color: #b9bcc0; text-align: left; cursor: pointer; transition: background 160ms, color 160ms; } .bora-railside__row:hover { background: rgb(255 255 255 / 0.04); color: var(--_word); } .bora-railside__row[aria-current] { background: var(--_mark); color: var(--_word); } .bora-railside__row i { display: grid; flex: none; place-items: center; width: 16px; height: 16px; color: var(--_quiet); } .bora-railside__row[aria-current] i { color: inherit; } .bora-railside__row span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .bora-railside__row em { margin-left: auto; color: var(--_quiet); font-size: 12px; font-style: normal; font-variant-numeric: tabular-nums; }
.bora-railside__fold { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 360ms var(--_ease), visibility 360ms, opacity 240ms; } .bora-railside__fold[data-shut] { grid-template-rows: 0fr; visibility: hidden; opacity: 0; } .bora-railside__fold > ul { min-height: 0; overflow: hidden; }
@media (prefers-reduced-motion: reduce) { .bora-railside__list { animation: none; } }
`;
