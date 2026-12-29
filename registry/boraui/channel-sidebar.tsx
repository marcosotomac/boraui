"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { SideFrame } from "./side-frame";
import { feel } from "./touch-feel";

export type SideRoom = { id: string; name: string; /** A person instead of a channel: their picture. */ picture?: ReactNode; /** Whether that person is there. */ here?: boolean; /** What they are doing, a small mark after the name. */ doing?: ReactNode; locked?: boolean; unread?: boolean; /** How many times they called you. */ mentions?: number; /** Never in bold. */ muted?: boolean };
export type RoomShelf = { title: string; rooms: SideRoom[]; onAdd?: () => void };
export type ChannelSidebarProps = {
  /** The name of the team. */
  name: string;
  /** Buttons beside it: filter, write. */
  actions?: ReactNode;
  /** The strip on the left: home, messages, activity. */
  places: { id: string; label: string; icon: ReactNode; count?: number }[];
  place: string;
  onPlace: (id: string) => void;
  brand: ReactNode;
  foot?: ReactNode;
  /** The lines over the shelves: threads, drafts. */
  shortcuts?: { id: string; label: string; icon: ReactNode; count?: number }[];
  shelves: RoomShelf[];
  value: string;
  onChange: (id: string) => void;
  children?: ReactNode;
  className?: string;
};

const HASH = <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M6.4 2.5 5 13.5M11 2.5 9.6 13.5M3 5.8h10.5M2.5 10.2H13" /></svg>;
const LOCK = <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 7.2h9v6.3h-9ZM5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>;

/** The rooms of a team. What you have not read is bold, what called you wears a number, and when something waits out of sight a button takes you there. */
export function ChannelSidebar({ name, actions, places, place, onPlace, brand, foot, shortcuts = [], shelves, value, onChange, children, className }: ChannelSidebarProps) {
  const [shut, setShut] = useState(new Set<string>()), [read, setRead] = useState(() => new Set([value])), [out, setOut] = useState<{ up?: boolean; down?: boolean }>({}), list = useRef<HTMLDivElement>(null);
  const fresh = (room: SideRoom) => !read.has(room.id) && !room.muted && !!(room.unread || room.mentions);
  const look = () => { const box = list.current; if (!box) return; const edge = box.getBoundingClientRect(); let up = false, down = false; for (const row of box.querySelectorAll("[data-fresh]")) { if (row.closest("[inert]")) continue; const at = row.getBoundingClientRect(); if (at.bottom < edge.top + 6) up = true; if (at.top > edge.bottom - 6) down = true; } setOut((old) => (!!old.up === up && !!old.down === down ? old : { up, down })); };
  useEffect(() => { look(); const watch = new ResizeObserver(look); watch.observe(list.current!); return () => watch.disconnect(); }, [read, shut, shelves]);
  const jump = (up: boolean) => { const box = list.current!, edge = box.getBoundingClientRect(), rows = [...box.querySelectorAll("[data-fresh]")].filter((row) => !row.closest("[inert]")); const row = up ? rows.findLast((one) => one.getBoundingClientRect().bottom < edge.top + 6) : rows.find((one) => one.getBoundingClientRect().top > edge.bottom - 6); feel("tick"); row?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); };
  const go = (id: string) => { feel("tap"); setRead(new Set(read).add(id)); onChange(id); };
  return (
    <SideFrame className={className ? `bora-channelside ${className}` : "bora-channelside"} label={name} width={258}
      rail={<nav className="bora-channelside__strip" aria-label="Places"><span>{brand}</span>{places.map((one) => <button key={one.id} type="button" aria-current={one.id === place ? "true" : undefined} onClick={() => { feel("tap"); onPlace(one.id); }}><i>{one.icon}{one.count ? <em>{one.count}</em> : null}</i>{one.label}</button>)}{foot && <div>{foot}</div>}</nav>}
      side={<>
        <style href="bora-channel-sidebar" precedence="default">
          {css}
        </style>
        <header className="bora-channelside__head"><b>{name}</b>{actions}</header>
        <div className="bora-channelside__body">
          <div ref={list} className="bora-channelside__list" onScroll={look}>
            {shortcuts.length > 0 && <ul>{shortcuts.map((one) => <li key={one.id}><button type="button" className="bora-channelside__row" aria-current={one.id === value ? "page" : undefined} onClick={() => go(one.id)}><i>{one.icon}</i><span>{one.label}</span>{one.count ? <small>{one.count}</small> : null}</button></li>)}</ul>}
            {shelves.map((shelf) => { const closed = shut.has(shelf.title); return (
              <div key={shelf.title} className="bora-channelside__shelf"><div><button type="button" aria-expanded={!closed} onClick={() => { feel("tick"); const next = new Set(shut); if (!next.delete(shelf.title)) next.add(shelf.title); setShut(next); }}><svg viewBox="0 0 10 10" width="8" height="8" aria-hidden="true"><path d="M1.5 3h7L5 7.5Z" /></svg>{shelf.title}</button>{shelf.onAdd && <button type="button" aria-label={`Add to ${shelf.title}`} onClick={shelf.onAdd}><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" /></svg></button>}</div>
                <ul>{shelf.rooms.map((room) => { const stay = !closed || fresh(room) || room.id === value; return (
                  <li key={room.id} className="bora-channelside__fold" data-shut={!stay || undefined} inert={!stay}><div><button type="button" className="bora-channelside__row" data-fresh={fresh(room) || undefined} data-muted={room.muted || undefined} aria-current={room.id === value ? "page" : undefined} onClick={() => go(room.id)}>{room.picture ? <i className="bora-channelside__face" data-here={room.here || undefined}>{room.picture}</i> : <i>{room.locked ? LOCK : HASH}</i>}<span>{room.name}</span>{room.doing && <u>{room.doing}</u>}{fresh(room) && (room.mentions ? <em aria-label={`${room.mentions} for you`}>{room.mentions}</em> : <q>, not read</q>)}</button></div></li>); })}</ul></div>); })}
          </div>
          {(["up", "down"] as const).map((way) => <button key={way} type="button" className="bora-channelside__jump" data-way={way} data-on={out[way] || undefined} inert={!out[way]} onClick={() => jump(way === "up")}><svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><path d={way === "up" ? "M7 11V3M3.5 6.5 7 3l3.5 3.5" : "M7 3v8M3.5 7.5 7 11l3.5-3.5"} /></svg>More unreads</button>)}
        </div>
      </>}>{children}</SideFrame>
  );
}

const css = `
.bora-channelside.bora-sideframe, :where(.dark, [data-theme="dark"]) .bora-channelside.bora-sideframe { --_side: #4d2350; --_strip: #3b173e; --_word: #fff; --_quiet: #d9c8da; --_line: rgb(255 255 255 / 0.12); --_mark: rgb(255 255 255 / 0.12); --_on: #f6ecf6; --_ink: #3b173e; --_call: #d92f55; --_page: #fff; --_text: #1d1c1d; --_ease: cubic-bezier(0.22, 1, 0.36, 1); background: var(--_strip); color: var(--_text); font-size: 15px; } :where(.dark, [data-theme="dark"]) .bora-channelside.bora-sideframe { --_side: #2a1a2c; --_strip: #1d101f; --_page: #1a1b1e; --_text: #e6e6e7; }
.bora-channelside .bora-sideframe__rail { background: var(--_strip); } .bora-channelside .bora-sideframe__page { background: var(--_page); } .bora-channelside .bora-sideframe__rail + .bora-sideframe__slot > aside { box-shadow: none; } .bora-channelside.bora-sideframe:not([data-narrow]) .bora-sideframe__rail + .bora-sideframe__slot > aside { border-radius: 10px 0 0 0; } .bora-channelside.bora-sideframe:not([data-open], [data-narrow]) .bora-sideframe__slot > aside { border-radius: 0 12px 12px 0; } .bora-channelside .bora-sideframe__slot { color: var(--_word); } .bora-channelside .bora-sideframe__page .bora-sideframe__toggle { color: inherit; } .bora-channelside .bora-sideframe__page .bora-sideframe__toggle:hover { background: rgb(128 128 128 / 0.16); }
.bora-channelside.bora-sideframe[data-narrow] .bora-sideframe__rail + .bora-sideframe__slot { left: 68px; } .bora-channelside.bora-sideframe[data-narrow] .bora-sideframe__slot > aside { width: min(260px, 70cqw, 70vw); } .bora-channelside.bora-sideframe[data-narrow]:not([data-open]) .bora-sideframe__slot > aside { transform: translateX(calc(-100% - 76px)); }
.bora-channelside__strip { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 68px; height: 100%; padding: 12px 0; color: var(--_word); } .bora-channelside__strip > span { display: grid; place-items: center; width: 36px; height: 36px; margin-bottom: 6px; } .bora-channelside__strip > div { margin-top: auto; } .bora-channelside__strip button { display: grid; justify-items: center; gap: 3px; padding: 0; border: 0; border-radius: 10px; background: none; color: inherit; font-size: 11px !important; font-weight: 600 !important; line-height: 14px; cursor: pointer; } .bora-channelside__strip i { position: relative; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 9px; transition: background 200ms; } .bora-channelside__strip i svg { transition: transform 360ms var(--_ease); } .bora-channelside__strip button:hover i svg { transform: scale(1.12); } .bora-channelside__strip button:is(:hover, [aria-current]) i { background: rgb(255 255 255 / 0.2); }
.bora-channelside :is(.bora-channelside__strip, .bora-channelside__list) em { display: grid; place-items: center; min-width: 20px; height: 18px; padding: 0 6px; border-radius: 9px; background: var(--_call); color: #fff; font-size: 11px; line-height: 18px; font-style: normal; font-weight: 700; } .bora-channelside .bora-channelside__strip em { position: absolute; top: -5px; right: -7px; box-shadow: 0 0 0 2px var(--_strip); }
.bora-channelside__head { display: flex; flex: none; align-items: center; gap: 2px; height: 50px; padding: 0 10px 0 16px; } .bora-channelside__head b { flex: 1; min-width: 0; overflow: hidden; font-size: 18px; font-weight: 700; letter-spacing: -0.02em; text-overflow: ellipsis; white-space: nowrap; } .bora-channelside[data-narrow] .bora-channelside__head b { font-size: 16px; } .bora-channelside__head button { display: grid; place-items: center; width: 34px; height: 34px; padding: 0; border: 0; border-radius: 8px; background: none; color: var(--_word); cursor: pointer; transition: background 160ms; } .bora-channelside__head button:hover { background: var(--_mark); }
.bora-channelside__body { position: relative; flex: 1; min-height: 0; } .bora-channelside__list { height: 100%; padding: 4px 8px 24px; overflow: hidden auto; scrollbar-width: none; } .bora-channelside__list :is(ul, li) { margin: 0; padding: 0; border: 0; background: none; list-style: none; } .bora-channelside__shelf { margin-top: 16px; } .bora-channelside__shelf > div { display: flex; align-items: center; justify-content: space-between; height: 28px; } .bora-channelside__shelf > div button { display: flex; align-items: center; gap: 12px; height: 26px; padding: 0 8px; border: 0; border-radius: 6px; background: none; color: var(--_quiet); cursor: pointer; } .bora-channelside__shelf > div button:hover { background: var(--_mark); } .bora-channelside__shelf > div button:first-child svg { fill: currentColor; transition: transform 300ms var(--_ease); } .bora-channelside__shelf > div button[aria-expanded="false"] svg { transform: rotate(-90deg); } .bora-channelside__shelf > div button:last-child:not(:first-child) { padding: 0 5px; }
.bora-channelside__row svg, .bora-channelside__shelf > div button:last-child:not(:first-child) svg, .bora-channelside__jump svg { fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; } .bora-channelside__row { display: flex; align-items: center; gap: 8px; width: 100%; height: 28px; padding: 0 8px; border: 0; border-radius: 6px; background: none; color: var(--_quiet); text-align: left; cursor: pointer; transition: background 120ms, color 160ms; } .bora-channelside__row:hover { background: var(--_mark); } .bora-channelside__row[data-fresh] { color: var(--_word); font-weight: 700 !important; } .bora-channelside__row[data-muted] { opacity: 0.62; } .bora-channelside__row[aria-current] { background: var(--_on); color: var(--_ink); } .bora-channelside__row > i { position: relative; display: grid; flex: none; place-items: center; width: 20px; height: 20px; font-style: normal; } .bora-channelside__row > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .bora-channelside__row > :is(em, small) { margin-left: auto; font-size: 12px; } .bora-channelside__row > u { display: grid; flex: none; place-items: center; font-size: 14px; text-decoration: none; } .bora-channelside__row > q { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); quotes: none; }
.bora-channelside__face::after { content: ""; position: absolute; right: -3px; bottom: -3px; width: 9px; height: 9px; border: 2px solid var(--_quiet); border-radius: 50%; background: var(--_side); box-shadow: 0 0 0 2px var(--_side); box-sizing: border-box; } .bora-channelside__face[data-here]::after { border: 0; background: #35b37e; } .bora-channelside__row[aria-current] .bora-channelside__face::after { box-shadow: 0 0 0 2px var(--_on); } .bora-channelside__fold { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 320ms var(--_ease), visibility 320ms, opacity 200ms; } .bora-channelside__fold[data-shut] { grid-template-rows: 0fr; visibility: hidden; opacity: 0; } .bora-channelside__fold > div { min-height: 0; overflow: hidden; }
.bora-channelside__jump { position: absolute; left: 50%; display: flex; align-items: center; gap: 6px; height: 30px; padding: 0 13px 0 10px; border: 0; border-radius: 15px; background: var(--_on); box-shadow: 0 8px 20px -8px rgb(0 0 0 / 0.5); color: var(--_ink); font-size: 13px !important; font-weight: 600 !important; white-space: nowrap; cursor: pointer; opacity: 0; transition: opacity 200ms, transform 420ms var(--_ease); } .bora-channelside__jump[data-way="up"] { top: 8px; transform: translate(-50%, -16px); } .bora-channelside__jump[data-way="down"] { bottom: 14px; transform: translate(-50%, 16px); } .bora-channelside__jump[data-on] { opacity: 1; transform: translate(-50%, 0); }
@media (prefers-reduced-motion: reduce) { .bora-channelside * { transition-duration: 1ms !important; } }
`;
