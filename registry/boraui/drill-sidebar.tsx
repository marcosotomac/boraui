"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { SideFrame } from "./side-frame";
import { feel } from "./touch-feel";

export type DrillItem = { id: string; label: string; icon?: ReactNode; /** A word at the end of the line. */ note?: string; /** What is inside. The line becomes a door. */ groups?: DrillGroup[] };
export type DrillGroup = { title?: string; items: DrillItem[] };
export type DrillSidebarProps = {
  brand: ReactNode;
  groups: DrillGroup[];
  value: string;
  onChange: (id: string) => void;
  /** What stays at the bottom of the first level. */
  foot?: DrillItem[];
  /** The words of the search. */
  find?: string;
  label?: string;
  children?: ReactNode;
  className?: string;
};

type Level = { id: string; label: string; groups: DrillGroup[] };
const ways = (groups: DrillGroup[], path: DrillItem[] = []): { item: DrillItem; path: DrillItem[] }[] => groups.flatMap((group) => group.items.flatMap((item) => (item.groups ? ways(item.groups, [...path, item]) : [{ item, path }])));

/** A long list of places, one level at a time. A line with more inside slides you in, the back arrow returns you to the line you came from, and the search looks through every level at once. */
export function DrillSidebar({ brand, groups, value, onChange, foot = [], find = "Search", label = "Places", children, className }: DrillSidebarProps) {
  const every = ways(groups), start = every.find((one) => one.item.id === value)?.path ?? [];
  const [deep, setDeep] = useState<DrillItem[]>(start), [at, setAt] = useState(start.length), [text, setText] = useState(""), box = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), move = useRef<string>(undefined);
  useEffect(() => { const to = move.current; if (!to) return; move.current = undefined; box.current!.querySelector<HTMLElement>(to)?.focus({ preventScroll: true }); }, [at]);
  const levels: Level[] = [{ id: "", label, groups }, ...deep.map((one) => ({ id: one.id, label: one.label, groups: one.groups! }))];
  const enter = (item: DrillItem) => { feel("tap"); move.current = `[data-level="${at + 1}"] [data-back]`; setDeep([...deep.slice(0, at), item]); setAt(at + 1); };
  const back = () => { feel("tick"); move.current = `[data-level="${at - 1}"] [data-door="${CSS.escape(deep[at - 1].id)}"]`; setAt(at - 1); };
  const ask = text.trim().toLowerCase(), found = ask ? every.filter((one) => one.item.label.toLowerCase().includes(ask)).slice(0, 12) : [];
  const choose = (id: string, path?: DrillItem[]) => { feel("tap"); onChange(id); if (path) { setDeep(path); setAt(path.length); setText(""); } };
  const line = (item: DrillItem) => <li key={item.id}><button type="button" className="bora-drillside__row" data-door={item.groups ? item.id : undefined} aria-current={item.id === value ? "page" : undefined} onClick={() => (item.groups ? enter(item) : choose(item.id))}>{item.icon && <i>{item.icon}</i>}<span>{item.label}</span>{item.note && <small>{item.note}</small>}{item.groups && <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m6.5 4 4 4-4 4" /></svg>}</button></li>;
  return (
    <SideFrame className={className ? `bora-drillside ${className}` : "bora-drillside"} label={label} side={<>
      <style href="bora-drill-sidebar" precedence="default">
        {css}
      </style>
      <header className="bora-drillside__head">{brand}</header>
      <label className="bora-drillside__find"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM10.5 10.5l3 3" /></svg><input ref={field} type="search" aria-label={find} placeholder={find} value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === "Escape" && text) { event.stopPropagation(); setText(""); } if (event.key === "Enter" && found[0]) choose(found[0].item.id, found[0].path); }} /></label>
      <div ref={box} className="bora-drillside__box" data-asking={ask ? "" : undefined} onKeyDown={(event) => { if (event.key === "Escape" && !ask && at) { event.stopPropagation(); back(); } }}>
        {levels.map((level, i) => <div key={level.id} className="bora-drillside__level" data-level={i} data-side={i < at ? "before" : i > at ? "after" : undefined} inert={i !== at || !!ask}>
          {i > 0 && <button type="button" data-back="" className="bora-drillside__back" aria-label={`Back from ${level.label}`} onClick={back}><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M9.5 4 5.5 8l4 4" /></svg>{level.label}</button>}
          <div className="bora-drillside__list">{level.groups.map((group, k) => <div key={group.title ?? k}>{group.title && <p>{group.title}</p>}<ul>{group.items.map(line)}</ul></div>)}</div>
          {i === 0 && foot.length > 0 && <ul className="bora-drillside__foot">{foot.map(line)}</ul>}
        </div>)}
        <div className="bora-drillside__found" inert={!ask}>{ask && (found.length ? <ul>{found.map(({ item, path }) => <li key={item.id}><button type="button" className="bora-drillside__row" onClick={() => choose(item.id, path)}><span>{item.label}</span><small>{path.map((one) => one.label).join(" / ")}</small></button></li>)}</ul> : <p role="status">Nothing called “{text.trim()}”</p>)}</div>
      </div>
    </>}>{children}</SideFrame>
  );
}

const css = `
.bora-drillside.bora-sideframe { --_side: #fcfcfc; --_page: #fff; --_word: #171717; --_quiet: #666; --_line: rgb(0 0 0 / 0.09); --_mark: rgb(0 0 0 / 0.05); --_ease: cubic-bezier(0.22, 1, 0.36, 1); } :where(.dark, [data-theme="dark"]) .bora-drillside.bora-sideframe { --_side: #171717; --_page: #121212; --_word: #ededed; --_quiet: #a0a0a0; --_line: rgb(255 255 255 / 0.1); --_mark: rgb(255 255 255 / 0.07); }
.bora-drillside aside > * > svg, .bora-drillside__box svg { flex: none; fill: none; stroke: currentColor; stroke-width: 1.3; stroke-linecap: round; stroke-linejoin: round; } .bora-drillside__head { display: flex; flex: none; align-items: center; gap: 9px; height: 52px; padding: 0 16px; border-bottom: 1px solid var(--_line); font-weight: 560; } .bora-drillside__find { display: flex; flex: none; align-items: center; gap: 8px; height: 34px; margin: 12px 12px 4px; padding: 0 10px; border-radius: 8px; box-shadow: inset 0 0 0 1px var(--_line); color: var(--_quiet); transition: box-shadow 200ms; } .bora-drillside__find:focus-within { box-shadow: inset 0 0 0 1px var(--_quiet), 0 0 0 3px var(--_mark); } .bora-drillside__find input { flex: 1; min-width: 0; padding: 0; border: 0; outline: 0; background: none; color: var(--_word); font: inherit; } .bora-drillside__find input::placeholder { color: var(--_quiet); opacity: 1; } .bora-drillside__find input::-webkit-search-cancel-button { display: none; }
.bora-drillside__box { position: relative; flex: 1; min-height: 0; overflow: clip; } .bora-drillside__box :is(ul, li, p) { margin: 0; padding: 0; border: 0; background: none; list-style: none; } .bora-drillside__level { position: absolute; inset: 0; display: flex; flex-direction: column; transition: transform 440ms var(--_ease), opacity 260ms, visibility 0s; } .bora-drillside__level[data-side] { opacity: 0; visibility: hidden; transition: transform 440ms var(--_ease), opacity 260ms, visibility 0s 440ms; } .bora-drillside__level[data-side="before"] { transform: translateX(-28%); } .bora-drillside__level[data-side="after"] { transform: translateX(60%); } .bora-drillside__box[data-asking] .bora-drillside__level { opacity: 0; visibility: hidden; } .bora-drillside__list { flex: 1; min-height: 0; padding: 8px 12px 20px; overflow: hidden auto; scrollbar-width: none; } .bora-drillside__list > div + div { margin-top: 18px; } .bora-drillside__box .bora-drillside__list p { padding: 4px 8px 6px; color: var(--_quiet); font-size: 12px; line-height: 18px; }
.bora-drillside__row { display: flex; align-items: center; gap: 10px; width: 100%; height: 32px; padding: 0 8px; border: 0; border-radius: 7px; background: none; color: var(--_quiet); text-align: left; cursor: pointer; transition: background 140ms, color 140ms; } .bora-drillside__row:hover { color: var(--_word); background: var(--_mark); } .bora-drillside__row[aria-current] { background: var(--_mark); color: var(--_word); font-weight: 540 !important; } .bora-drillside__row i { display: grid; place-items: center; width: 16px; } .bora-drillside__row span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .bora-drillside__row small { flex: none; color: var(--_quiet); font-size: 12px; font-weight: 400; } .bora-drillside__row > svg { opacity: 0.7; transition: transform 320ms var(--_ease); } .bora-drillside__row:hover > svg { transform: translateX(2px); }
.bora-drillside__back { display: flex; flex: none; align-items: center; gap: 10px; height: 34px; margin: 8px 12px 0; padding: 0 8px; border: 0; border-radius: 7px; background: none; color: var(--_word); font-weight: 560 !important; text-align: left; cursor: pointer; } .bora-drillside__back:hover { background: var(--_mark); } .bora-drillside__back svg { transition: transform 320ms var(--_ease); } .bora-drillside__back:hover svg { transform: translateX(-2px); } .bora-drillside__box .bora-drillside__foot { flex: none; padding: 8px 12px 10px; border-top: 1px solid var(--_line); } .bora-drillside__found { position: absolute; inset: 0; padding: 8px 12px; overflow: hidden auto; } .bora-drillside__found[inert] { visibility: hidden; } .bora-drillside__box .bora-drillside__found p { padding: 8px; color: var(--_quiet); }
@media (prefers-reduced-motion: reduce) { .bora-drillside * { transition-duration: 1ms !important; } }
`;
