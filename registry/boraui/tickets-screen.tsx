"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AppLogo, appTitle, type AppName } from "./app-logo";
import { DeskFrame, DeskIcon, type DeskFrameProps } from "./desk-frame";
import { PersonMark } from "./person-mark";
import { feel } from "./touch-feel";

export type SupportTicket = {
  id: string;
  subject: string;
  customer: string;
  /** Where they wrote from. */
  from: AppName;
  /** What they wrote. */
  text: string;
  column: string;
  /** Minutes left to answer, and how many there were. */
  fuse?: [left: number, of: number];
  who?: string;
  /** An answer somebody or something already wrote. */
  answer?: string;
  /** What to know before writing. */
  facts?: [name: string, value: string][];
};
export type TicketsScreenProps = {
  frame: Omit<DeskFrameProps, "children">;
  columns: { id: string; label: string; /** Said when it is empty. */ empty: string }[];
  tickets: SupportTicket[];
  /** Where a ticket goes once it is answered. */
  answered: string;
  onMove?: (ticket: string, column: string) => void;
  onAnswer: (ticket: string, text: string) => void | Promise<void>;
};

const left = (minutes: number) => minutes >= 60 ? `${Math.floor(minutes / 60)} h` : `${minutes} min`;

/** Everything people wrote, from everywhere, on one board. Each ticket burns a fuse, so you see who to answer first without reading a number. */
export function TicketsScreen({ frame, columns, tickets, answered, onMove, onAnswer }: TicketsScreenProps) {
  const board = useRef<HTMLDivElement>(null), before = useRef(new Map<string, DOMRect>()), held = useRef<{ id: string; x: number; y: number; dx: number; dy: number; w: number; k: number } | undefined>(undefined);
  const [place, setPlace] = useState<Record<string, string>>(() => Object.fromEntries(tickets.map((one) => [one.id, one.column]))), [order, setOrder] = useState(() => tickets.map((one) => one.id)), [pick, setPick] = useState(tickets[0].id), [only, setOnly] = useState<AppName>(), [drag, setDrag] = useState<{ id: string; x: number; y: number; w: number; to?: string }>(), [text, setText] = useState<Record<string, string>>({}), [sent, setSent] = useState<Record<string, "busy" | "done">>({}), [said, setSaid] = useState("");
  const apps = [...new Set(tickets.map((one) => one.from))], one = tickets.find((item) => item.id === pick)!, words = text[one.id] ?? one.answer ?? "", find = (id: string) => tickets.find((item) => item.id === id)!;
  // The cards that make room glide to their new place
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    board.current!.querySelectorAll<HTMLElement>("[data-ticket]").forEach((el) => { const old = before.current.get(el.dataset.ticket!), k = el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1, next = el.getBoundingClientRect(); if (old && (Math.abs(old.x - next.x) > 1 || Math.abs(old.y - next.y) > 1)) el.animate([{ transform: `translate(${(old.x - next.x) / k}px, ${(old.y - next.y) / k}px)` }, { transform: "none" }], { duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }); });
    before.current.clear();
  }, [place, order]);
  function move(id: string, to: string) {
    if (place[id] === to) return;
    board.current!.querySelectorAll<HTMLElement>("[data-ticket]").forEach((el) => before.current.set(el.dataset.ticket!, el.getBoundingClientRect()));
    setPlace((was) => ({ ...was, [id]: to })); setOrder((was) => [id, ...was.filter((item) => item !== id)]); setSaid(`${find(id).subject} is in ${columns.find((col) => col.id === to)!.label}`); onMove?.(id, to);
  }
  async function send() { feel("tap"); setSent((was) => ({ ...was, [one.id]: "busy" })); try { await onAnswer(one.id, words); feel("done"); setSent((was) => ({ ...was, [one.id]: "done" })); move(one.id, answered); } catch { feel("wrong"); setSent(({ [one.id]: _, ...rest }) => rest); } }
  const Card = ({ item, flying }: { item: SupportTicket; flying?: boolean }) => { const fuse = sent[item.id] === "done" ? undefined : item.fuse, part = fuse ? fuse[0] / fuse[1] : 0; return <>
    {fuse && <i className="bora-fuse__line" data-hot={part < 0.25 || undefined} style={{ "--part": part } as CSSProperties}><b /></i>}
    <span className="bora-fuse__from"><AppLogo app={item.from} size={16} label={null} /><span>{item.customer}</span>{fuse && <em data-hot={part < 0.25 || undefined}>{left(fuse[0])}</em>}</span><strong>{item.subject}</strong><span className="bora-fuse__foot"><small>{item.id}</small>{item.answer && sent[item.id] !== "done" && <small><DeskIcon name="chat" size={13} />Ready</small>}{item.who && <PersonMark name={item.who} size={22} label={flying ? null : `With ${item.who}`} />}</span></>; };
  return (
    <DeskFrame {...frame}>
      <style href="bora-tickets-screen" precedence="default">
        {css}
      </style>
      <div className="bora-fuse">
        <div className="bora-fuse__bar" role="group" aria-label="Where they wrote from"><button type="button" aria-pressed={!only} onClick={() => { feel("tick"); setOnly(undefined); }}>Everywhere <small>{tickets.length}</small></button>{apps.map((app) => <button key={app} type="button" aria-pressed={only === app} onClick={() => { feel("tick"); setOnly(only === app ? undefined : app); }}><AppLogo app={app} size={16} label={null} />{appTitle(app)} <small>{tickets.filter((item) => item.from === app).length}</small></button>)}</div>
        <div className="bora-fuse__cols">
          <div ref={board} className="bora-fuse__board" data-drag={drag ? "" : undefined}>
            {columns.map((col) => { const list = order.filter((id) => place[id] === col.id && (!only || find(id).from === only)).map(find); return (
              <section key={col.id} data-col={col.id} data-over={drag?.to === col.id || undefined} aria-label={col.label}><header><h3>{col.label}</h3><span>{list.length}</span></header>
                <ul>{list.map((item) => <li key={item.id} data-ticket={item.id} data-ghost={drag?.id === item.id || undefined}><button type="button" aria-pressed={pick === item.id} aria-describedby="bora-fuse-help"
                  onClick={() => { if (!held.current) { feel("tick"); setPick(item.id); } }}
                  onKeyDown={(event) => { const by = event.altKey ? { ArrowRight: 1, ArrowLeft: -1 }[event.key] : undefined, at = columns.findIndex((c) => c.id === col.id), to = by && columns[at + by]; if (to) { event.preventDefault(); feel("tap"); move(item.id, to.id); requestAnimationFrame(() => board.current?.querySelector<HTMLElement>(`[data-ticket="${item.id}"] button`)?.focus()); } }}
                  onPointerDown={(event) => { if (event.button || event.pointerType === "touch") return; const box = event.currentTarget.getBoundingClientRect(), k = box.width / event.currentTarget.offsetWidth; held.current = undefined; event.currentTarget.setPointerCapture(event.pointerId); Object.assign(event.currentTarget, { _at: { id: item.id, x: event.clientX, y: event.clientY, dx: (event.clientX - box.left) / k, dy: (event.clientY - box.top) / k, w: event.currentTarget.offsetWidth, k } }); }}
                  onPointerMove={(event) => { const el = event.currentTarget as HTMLButtonElement & { _at?: NonNullable<typeof held.current> }; if (!el.hasPointerCapture(event.pointerId) || !el._at) return; if (!held.current) { if (Math.hypot(event.clientX - el._at.x, event.clientY - el._at.y) < 6) return; held.current = el._at; feel("tick"); } const box = board.current!.getBoundingClientRect(), h = held.current, over = [...board.current!.querySelectorAll<HTMLElement>("[data-col]")].find((c) => { const r = c.getBoundingClientRect(); return event.clientX > r.left && event.clientX < r.right; }); setDrag({ id: h.id, x: (event.clientX - box.left) / h.k - h.dx, y: (event.clientY - box.top) / h.k - h.dy, w: h.w, to: over?.dataset.col }); }}
                  onPointerUp={() => { if (drag?.to) { feel("done"); move(drag.id, drag.to); setPick(drag.id); } setDrag(undefined); setTimeout(() => { held.current = undefined; }); }} onPointerCancel={() => { setDrag(undefined); held.current = undefined; }}><Card item={item} /></button></li>)}
                  {!list.length && <li className="bora-fuse__none">{only ? `Nothing from ${appTitle(only)}` : col.empty}</li>}</ul></section>); })}
            {drag && <div className="bora-fuse__fly" style={{ width: drag.w, transform: `translate(${drag.x}px, ${drag.y}px)` }} aria-hidden="true"><div><Card item={find(drag.id)} flying /></div></div>}
          </div>
          <aside className="bora-fuse__read" aria-label={one.subject}><div key={one.id}><p className="bora-fuse__top"><AppLogo app={one.from} size={18} label={appTitle(one.from)} /><span>{one.id}</span><select aria-label="Move it to" value={place[one.id]} onChange={(event) => { feel("tap"); move(one.id, event.target.value); }}>{columns.map((col) => <option key={col.id} value={col.id}>{col.label}</option>)}</select></p>
            <h3>{one.subject}</h3><div className="bora-fuse__said"><PersonMark name={one.customer} size={32} label={null} /><p><strong>{one.customer}</strong>{one.text}</p></div>
            {one.facts && <dl>{one.facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>}</div>
            <div className="bora-fuse__write" data-sent={sent[one.id] === "done" || undefined}><p><DeskIcon name={sent[one.id] === "done" ? "check" : "chat"} size={16} />{sent[one.id] === "done" ? "You answered" : one.answer ? "An answer, ready to change" : "Your answer"}</p><textarea key={one.id} aria-label="Your answer" rows={4} value={words} readOnly={!!sent[one.id]} placeholder="Write to them" onChange={(event) => setText({ ...text, [one.id]: event.target.value })} />{sent[one.id] !== "done" && <button type="button" className="bora-desk__btn" data-main="" disabled={!words.trim() || !!sent[one.id]} onClick={send}>{sent[one.id] ? "Sending…" : <><AppLogo app={one.from} size={16} label={null} />Answer on {appTitle(one.from)}</>}</button>}</div>
          </aside>
        </div>
        <p id="bora-fuse-help" className="bora-fuse__sr">Hold Alt and press left or right to move it.</p><p role="status" className="bora-fuse__sr">{said}</p>
      </div>
    </DeskFrame>
  );
}

const css = `
.bora-fuse { padding: 2px 22px 20px; } .bora-fuse__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.bora-fuse__bar { display: flex; gap: 6px; overflow: auto hidden; scrollbar-width: none; margin: 0 -4px 14px; padding: 4px; } .bora-fuse__bar button { display: flex; align-items: center; gap: 8px; flex: none; min-height: 34px; padding: 0 13px; border-radius: 17px; box-shadow: inset 0 0 0 1px var(--_edge); transition: background-color 260ms, color 260ms; } .bora-fuse__bar button:hover { background: var(--_subtle); } .bora-fuse__bar button[aria-pressed="true"] { background: var(--_primary); color: var(--_on-primary); } .bora-fuse__bar small { font-size: 12px; opacity: 0.62; }
.bora-fuse__cols { display: grid; grid-template-columns: minmax(0, 1fr) 326px; align-items: start; gap: 14px; } .bora-fuse__board { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 10px; }
.bora-fuse__board > section { min-height: 600px; padding: 6px; border-radius: 21px; background: var(--_subtle); transition: background-color 280ms, box-shadow 280ms; } .bora-fuse__board > section[data-over] { background: var(--_raise); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--_accent) 50%, transparent); } .bora-fuse__board header { display: flex; justify-content: space-between; padding: 7px 10px 10px; } .bora-fuse__board header span { color: var(--_muted); } .bora-fuse__board ul { display: grid; gap: 7px; }
.bora-fuse__board li > button, .bora-fuse__fly > div { position: relative; display: grid; gap: 6px; box-sizing: border-box; width: 100%; padding: 13px 13px 11px; overflow: hidden; border-radius: 16px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 1px 2px rgb(0 0 0 / 0.04); cursor: grab; user-select: none; -webkit-user-select: none; transition: box-shadow 260ms, scale 320ms var(--_ease); } .bora-fuse__board li > button:hover { box-shadow: 0 0 0 1px var(--_edge), 0 9px 18px -10px rgb(0 0 0 / 0.26); } .bora-fuse__board li > button[aria-pressed="true"] { box-shadow: 0 0 0 1.5px var(--_ink), 0 9px 18px -10px rgb(0 0 0 / 0.26); } .bora-fuse__board li[data-ghost] > button { opacity: 0.28; } .bora-fuse__board strong { line-height: 18px; text-wrap: pretty; }
.bora-fuse__line { position: absolute; top: 0; right: 0; left: 0; height: 3px; background: var(--_hair); } .bora-fuse__line b { position: absolute; inset: 0; right: auto; width: calc(var(--part) * 100%); border-radius: 0 2px 2px 0; background: linear-gradient(90deg, color-mix(in srgb, var(--_ink) 26%, transparent), var(--_ink)); } .bora-fuse__line[data-hot] b { background: linear-gradient(90deg, color-mix(in srgb, var(--_accent) 40%, transparent), var(--_accent)); } .bora-fuse__line[data-hot] b::after { content: ""; position: absolute; top: -8px; right: -9px; width: 19px; height: 19px; border-radius: 50%; background: radial-gradient(circle, #ffe2b0 0 9%, #ff9a4d 20%, color-mix(in srgb, var(--_accent) 60%, transparent) 38%, transparent 68%); animation: bora-fuse-burn 900ms ease-in-out infinite alternate; }
.bora-fuse__from, .bora-fuse__foot { display: flex; align-items: center; gap: 7px; min-width: 0; color: var(--_muted); font-size: 12.5px; } .bora-fuse__from span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .bora-fuse__foot small { white-space: nowrap; } .bora-fuse__from em { flex: none; margin-left: auto; font-style: normal; } .bora-fuse__from em[data-hot] { color: var(--_accent); font-weight: 550; } .bora-fuse__foot { min-height: 22px; } .bora-fuse__foot small { display: flex; align-items: center; gap: 4px; font-size: 12px; } .bora-fuse__foot > svg { margin-left: auto; }
.bora-fuse__board .bora-fuse__none { display: grid; place-items: center; min-height: 96px; padding: 0 16px; border-radius: 16px; border: 1.5px dashed var(--_hair); color: var(--_muted); text-align: center; text-wrap: balance; } .bora-fuse__fly { position: absolute; top: 0; left: 0; z-index: 6; pointer-events: none; } .bora-fuse__fly > div { rotate: 2.2deg; scale: 1.03; box-shadow: 0 0 0 1px var(--_edge), 0 24px 44px -14px rgb(0 0 0 / 0.36); animation: bora-fuse-lift 260ms var(--_ease); } .bora-fuse__board[data-drag] { cursor: grabbing; }
.bora-fuse__read { display: grid; gap: 14px; padding: 6px; border-radius: 21px; box-shadow: 0 0 0 1px var(--_edge); } .bora-fuse__read > div:first-child { padding: 10px 12px 0; animation: bora-fuse-in 420ms var(--_ease); } .bora-fuse__top { display: flex; align-items: center; gap: 8px; color: var(--_muted); } .bora-fuse__top span { flex: 1; } .bora-fuse__top select { height: 30px; padding: 0 8px; border: 0; border-radius: 10px; background: var(--_subtle); color: var(--_ink); font: inherit; } .bora-fuse__read h3 { margin: 10px 0 13px; font-size: 18px; letter-spacing: -0.026em; line-height: 23px; text-wrap: balance; }
.bora-fuse__said { display: grid; grid-template-columns: 32px minmax(0, 1fr); gap: 11px; } .bora-fuse__said p { color: color-mix(in srgb, var(--_ink) 78%, var(--_surface)); text-wrap: pretty; } .bora-fuse__said strong { display: block; color: var(--_ink); } .bora-fuse__read dl { margin-top: 13px; padding-top: 9px; border-top: 1px solid var(--_hair); } .bora-fuse__read dl div { display: flex; justify-content: space-between; gap: 12px; padding: 3px 0; } .bora-fuse__read dt { color: var(--_muted); } .bora-fuse__read dd { text-align: right; }
.bora-fuse__write { display: grid; gap: 8px; padding: 12px; border-radius: 16px; background: var(--_subtle); } .bora-fuse__write > p { display: flex; align-items: center; gap: 7px; color: color-mix(in srgb, var(--_accent) 82%, var(--_ink)); font-weight: 520; } .bora-fuse__write[data-sent] > p { color: var(--_success); } .bora-fuse__write textarea { box-sizing: border-box; width: 100%; padding: 0; border: 0; outline-offset: 6px !important; border-radius: 4px; background: none; color: inherit; font: inherit; line-height: 20px; resize: none; field-sizing: content; } .bora-fuse__write .bora-desk__btn { min-height: 38px; border-radius: 19px; }
@keyframes bora-fuse-burn { from { scale: 0.72; opacity: 0.8; } } @keyframes bora-fuse-in { from { opacity: 0; filter: blur(5px); transform: translateY(6px); } } @keyframes bora-fuse-lift { from { rotate: 0deg; scale: 1; } }
@container (max-width: 1100px) { .bora-fuse__cols { grid-template-columns: minmax(0, 1fr); } }
@container (max-width: 700px) { .bora-fuse { padding: 2px 12px 14px; } .bora-fuse__board { grid-auto-columns: 78%; overflow: auto hidden; margin: 0 -12px; padding: 0 12px; scroll-snap-type: x proximity; scroll-padding: 12px; scrollbar-width: none; } .bora-fuse__board > section { scroll-snap-align: start; min-height: 0; } .bora-fuse__top select, .bora-fuse__bar button { min-height: 40px; } }
@media (prefers-reduced-motion: reduce) { .bora-fuse *, .bora-fuse *::after { transition: none !important; animation: none !important; } }
`;
