"use client";

import { useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { PersonMark } from "./person-mark";

export type PersonFact = { id: string; label: string; value: string; /** Shown before the value, such as the logo of a company. */ logo?: ReactNode; /** Makes the value a link. */ href?: string };
export type PersonEvent = { id: string; who: string; did: string; when: string; logo?: ReactNode };
export type PersonTask = { id: string; text: string; due: string; done: boolean };

export type PersonRecordProps = {
  name: string;
  role: string;
  /** Instead of the initials. */
  photo?: ReactNode;
  /** The place in the list, such as "12 of 340". */
  position?: string;
  onPrevious?: () => void;
  onNext?: () => void;
  /** One or two sentences on who they are and where things stand. */
  summary: string;
  facts: PersonFact[];
  /** Lets people correct a fact in its place. Reject to put the old one back. */
  onEdit?: (id: string, value: string) => void | Promise<void>;
  /** Contacts per month, oldest first. */
  contact: { month: string; count: number }[];
  /** Newest first. */
  events: PersonEvent[];
  tasks: PersonTask[];
  onTask: (id: string, done: boolean) => void;
  notes: string;
  onNotes: (text: string) => void;
  onWrite: () => void;
  className?: string;
};

const TABS = ["Overview", "Activity", "Tasks", "Notes"] as const;

/** Everything about one person on one sheet: who they are, how close you are and what comes next. */
export function PersonRecord({ name, role, photo, position, onPrevious, onNext, summary, facts, onEdit, contact, events, tasks, onTask, notes, onNotes, onWrite, className }: PersonRecordProps) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const [editing, setEditing] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const id = useId();
  const tabs = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const left = tasks.filter((task) => !task.done).length;

  useLayoutEffect(() => {
    const place = () => {
      const now = tabs.current?.querySelector<HTMLElement>("[aria-selected=true]");
      if (!now || !line.current) return;
      line.current.style.transform = `translateX(${now.offsetLeft}px)`;
      line.current.style.width = `${now.offsetWidth}px`;
    };
    place();
    if (typeof ResizeObserver === "undefined" || !tabs.current) return;
    const watch = new ResizeObserver(place);
    watch.observe(tabs.current);
    return () => watch.disconnect();
  }, [tab, left]);

  function keys(event: KeyboardEvent) {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!by) return;
    const next = TABS[(TABS.indexOf(tab) + by + TABS.length) % TABS.length];
    setTab(next);
    document.getElementById(`${id}-${next}`)?.focus();
  }
  async function save(event: FormEvent<HTMLFormElement>, fact: PersonFact) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("value")).trim();
    setEditing(undefined);
    if (!value || value === fact.value) return;
    try { setFailed(undefined); await onEdit!(fact.id, value); } catch { setFailed(fact.id); }
  }
  const list = (items: PersonEvent[]) => (
    <ol className="bora-person__events">{items.map((item) => <li key={item.id}>{item.logo ? <span aria-hidden="true">{item.logo}</span> : <PersonMark name={item.who} size={24} label={null} />}<p><strong>{item.who}</strong> {item.did}</p><time>{item.when}</time></li>)}</ol>
  );
  const chores = (
    <ul className="bora-person__tasks">{tasks.map((task) => <li key={task.id} data-done={task.done || undefined}><label><input type="checkbox" checked={task.done} onChange={(event) => onTask(task.id, event.target.checked)} /><svg viewBox="0 0 18 18" aria-hidden="true"><path d="m5 9.3 2.8 2.800L13.2 6.5" pathLength={1} /></svg><span>{task.text}</span></label><small>{task.due}</small></li>)}</ul>
  );

  return (
    <>
      <style href="bora-person-record" precedence="default">
        {css}
      </style>
      <article className={className ? `bora-person ${className}` : "bora-person"} aria-label={name}>
        <div className="bora-person__side">
          {(position || onNext) && (
            <nav aria-label="People">
              {onPrevious && <button type="button" aria-label="Previous person" onClick={onPrevious}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 9.7 3.5-3.5 3.5 3.5" /></svg></button>}
              {onNext && <button type="button" aria-label="Next person" onClick={onNext}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.3 3.5 3.5 3.5-3.5" /></svg></button>}
              {position && <span>{position}</span>}
            </nav>
          )}
          <div key={name} className="bora-person__who">{photo ?? <PersonMark name={name} size={68} label={null} />}<h3>{name}</h3><p>{role}</p></div>
          <button type="button" className="bora-person__write" onClick={onWrite}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4.500h11v7.500h-11zM2.8 4.8 8 9l5.2-4.2" /></svg>Write to {name.split(" ")[0]}</button>
          <dl>
            {facts.map((fact) => (
              <div key={fact.id}>
                <dt>{fact.label}</dt>
                <dd>
                  {editing === fact.id
                    ? <form onSubmit={(event) => save(event, fact)}><input name="value" defaultValue={fact.value} aria-label={fact.label} autoFocus onBlur={(event) => event.currentTarget.form?.requestSubmit()} onKeyDown={(event) => { if (event.key === "Escape") { event.currentTarget.value = fact.value; event.currentTarget.blur(); } }} /></form>
                    : <>{fact.logo && <span aria-hidden="true">{fact.logo}</span>}{fact.href ? <a href={fact.href}>{fact.value}</a> : <span>{fact.value}</span>}
                        {onEdit && <button type="button" aria-label={`Edit ${fact.label.toLowerCase()}`} onClick={() => setEditing(fact.id)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m9.8 4 2.2 2.200L6 12.200l-2.7.5.5-2.700Z" /></svg></button>}</>}
                  {failed === fact.id && <small role="alert">Not saved</small>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="bora-person__main">
          <div ref={tabs} role="tablist" aria-label={`About ${name}`} onKeyDown={keys}>
            {TABS.map((item) => <button key={item} type="button" role="tab" id={`${id}-${item}`} aria-selected={tab === item} aria-controls={`${id}-panel`} tabIndex={tab === item ? 0 : -1} onClick={() => setTab(item)}>{item}{item === "Tasks" && left > 0 && <small>{left}</small>}</button>)}
            <span ref={line} aria-hidden="true" />
          </div>
          <div key={tab + name} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${tab}`} tabIndex={0} className="bora-person__panel">
            {tab === "Overview" && <><p className="bora-person__summary">{summary}</p><Closeness contact={contact} /><section><h4>Lately</h4>{list(events.slice(0, 3))}</section>{left > 0 && <section><h4>Next</h4>{chores}</section>}</>}
            {tab === "Activity" && list(events)}
            {tab === "Tasks" && (tasks.length ? chores : <p>Nothing to do.</p>)}
            {tab === "Notes" && <textarea value={notes} aria-label={`Notes about ${name}`} placeholder="What should the team remember?" onChange={(event) => onNotes(event.target.value)} />}
          </div>
        </div>
      </article>
    </>
  );
}

/** How often you talked, month by month. The mouse reads it. */
function Closeness({ contact }: { contact: PersonRecordProps["contact"] }) {
  const [at, setAt] = useState(contact.length - 1);
  const most = Math.max(1, ...contact.map((month) => month.count));
  const now = contact[at];
  if (!now) return null;
  return (
    <section className="bora-person__close" onPointerLeave={() => setAt(contact.length - 1)}>
      <h4>{now.count} {now.count === 1 ? "contact" : "contacts"} <span>in {now.month}</span></h4>
      <div role="img" aria-label={contact.map((month) => `${month.month} ${month.count}`).join(", ")}>
        {contact.map((month, index) => <span key={month.month} data-on={index === at || undefined} onPointerEnter={() => setAt(index)}><i style={{ height: `${6 + (month.count / most) * 94}%` }} /></span>)}
      </div>
    </section>
  );
}

const css = `
.bora-person {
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
:where(.dark, [data-theme="dark"]) .bora-person {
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
.bora-person { box-sizing: border-box; display: grid; grid-template-columns: 268px minmax(0, 1fr); width: 100%; min-height: 540px; overflow: hidden; border-radius: 26px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 14px; line-height: 1.45; container-type: inline-size; }
.bora-person > * { min-width: 0; }
.bora-person :is(h3, h4, p, ul, ol, dl, dd) { margin: 0; padding: 0; }
.bora-person :is(ul, ol) { list-style: none; }
.bora-person button { font: inherit; color: inherit; cursor: pointer; }
.bora-person :is(button, label) > svg { flex: none; width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.bora-person__side { padding: 16px 20px 24px; border-inline-end: 1px solid var(--_edge); }
.bora-person nav { display: flex; align-items: center; gap: 2px; margin: 0 -6px 20px; color: var(--_muted); font-size: 13px; font-variant-numeric: tabular-nums; }
.bora-person nav button { display: grid; place-items: center; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 10px; background: none; }
.bora-person nav button:hover { background: var(--_subtle); color: var(--_ink); }
.bora-person nav span { margin-inline-start: 6px; }
.bora-person__who { animation: bora-person-in 620ms var(--_ease); }
.bora-person h3 { margin-top: 14px; font-size: 22px; font-weight: 550; line-height: 1.15; letter-spacing: -0.035em; }
.bora-person__who p { margin-top: 4px; color: var(--_muted); }
.bora-person__write { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; height: 40px; margin: 18px 0 20px; border: 0; border-radius: 15px; background: var(--_primary); color: var(--_on-primary) !important; font-weight: 500 !important; transition: scale 420ms var(--_ease); }
.bora-person__write:active { scale: 0.97; }
.bora-person dl > div { padding: 7px 0; }
.bora-person dt { color: var(--_muted); font-size: 12.500px; }
.bora-person dd { display: flex; align-items: center; gap: 7px; min-height: 24px; }
.bora-person dd > :is(a, span:not([aria-hidden])) { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-person dd > span[aria-hidden] { display: flex; }
.bora-person dd a { color: inherit; text-decoration-color: var(--_line); text-underline-offset: 3px; }
.bora-person dd button { display: grid; place-items: center; width: 26px; height: 24px; margin-inline-start: auto; padding: 0; border: 0; border-radius: 9px; background: none; color: var(--_muted); opacity: 0; transition: opacity 220ms; }
.bora-person dl > div:hover dd button, .bora-person dd button:focus-visible { opacity: 1; }
.bora-person dd button:hover { background: var(--_subtle); color: var(--_ink); }
.bora-person dd form { width: 100%; }
.bora-person dd input { box-sizing: border-box; width: calc(100% + 16px); height: 28px; margin: -2px -8px; padding: 0 8px; border: 0; border-radius: 9px; background: var(--_subtle); color: inherit; font: inherit; outline: 2px solid var(--_focus); }
.bora-person dd small { color: var(--_danger); }
.bora-person [role="tablist"] { position: relative; display: flex; gap: 4px; padding: 10px 18px 0; border-bottom: 1px solid var(--_edge); overflow-x: auto; scrollbar-width: none; }
.bora-person [role="tab"] { display: flex; align-items: center; gap: 6px; height: 44px; padding: 0 10px; border: 0; background: none; color: var(--_muted); transition: color 260ms; }
.bora-person [role="tab"]:is(:hover, [aria-selected="true"]) { color: var(--_ink); }
.bora-person [role="tab"] small { min-width: 18px; padding: 0 5px; border-radius: 7px; background: var(--_subtle); font-size: 12px; line-height: 18px; text-align: center; box-sizing: border-box; }
.bora-person [role="tablist"] > span { position: absolute; bottom: 0; left: 0; height: 2px; border-radius: 2px; background: var(--_ink); transition: transform 480ms var(--_ease), width 480ms var(--_ease); }
.bora-person__panel { display: grid; align-content: start; gap: 26px; padding: 24px 28px 28px; animation: bora-person-in 520ms var(--_ease); }
.bora-person__summary { font-size: 17px; line-height: 1.45; letter-spacing: -0.015em; text-wrap: pretty; }
.bora-person h4 { font-size: 14px; font-weight: 550; }
.bora-person h4 span { color: var(--_muted); font-weight: 400; }
.bora-person__close > div { display: flex; height: 74px; margin-top: 10px; }
.bora-person__close > div > span { display: flex; flex: 1; align-items: end; padding-inline: 2.500px; }
.bora-person__close i { width: 100%; border-radius: 6px 2px 2px 2px; background: color-mix(in srgb, var(--_ink) 26%, var(--_surface)); transition: background-color 260ms; }
.bora-person__close [data-on] i { background: var(--_ink); }
.bora-person__events li { display: flex; align-items: center; gap: 12px; margin-inline: -10px; padding: 8px 10px; border-radius: 14px; transition: background-color 260ms; }
.bora-person__events li:hover { background: var(--_subtle); }
.bora-person section > :is(ol, ul) { margin-top: 6px; }
.bora-person__events li > span { display: grid; place-items: center; width: 24px; }
.bora-person__events p { flex: 1; min-width: 0; color: var(--_muted); }
.bora-person__events strong { color: var(--_ink); font-weight: 500; }
.bora-person :is(time, .bora-person__tasks small) { color: var(--_muted); font-size: 13px; white-space: nowrap; }
.bora-person__tasks li { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.bora-person__tasks label { position: relative; display: flex; align-items: center; gap: 11px; padding: 8px 0; cursor: pointer; }
.bora-person__tasks input { position: absolute; width: 20px; height: 20px; margin: 0; opacity: 0; cursor: pointer; }
.bora-person__tasks label svg { box-sizing: border-box; width: 20px; height: 20px; border-radius: 8px 3px 8px 3px; box-shadow: inset 0 0 0 1.5px var(--_line); color: #fff; transition: box-shadow 360ms var(--_ease); }
.bora-person__tasks label path { stroke-width: 1.8; stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 380ms 60ms var(--_ease); }
.bora-person__tasks :checked + svg { box-shadow: inset 0 0 0 10px #2f6b54; }
.bora-person__tasks :checked + svg path { stroke-dashoffset: 0; }
.bora-person__tasks :focus-visible + svg { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-person__tasks span { background: linear-gradient(currentColor, currentColor) 0 55% / 0 1px no-repeat; transition: background-size 460ms var(--_ease), color 460ms; }
.bora-person__tasks [data-done] span { background-size: 100% 1px; color: var(--_muted); }
.bora-person textarea { box-sizing: border-box; width: 100%; min-height: 300px; padding: 0; border: 0; background: none; color: inherit; font: inherit; font-size: 16px; line-height: 1.6; resize: vertical; }
.bora-person textarea::placeholder { color: var(--_muted); opacity: 1; }
.bora-person textarea:focus { outline: 0; }
.bora-person :is(button, a, [role="tabpanel"]):focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; border-radius: 10px; }
@keyframes bora-person-in { from { opacity: 0; transform: translateY(8px); } }
@media (hover: none) { .bora-person dd button { opacity: 1; } }
@media (max-width: 700px) { .bora-person { grid-template-columns: minmax(0, 1fr); } .bora-person__side { border-inline-end: 0; border-bottom: 1px solid var(--_edge); } .bora-person__panel { padding: 22px 20px 24px; } .bora-person__events p { font-size: 13.500px; } }
@media (prefers-reduced-motion: reduce) { .bora-person * { animation: none !important; transition: none !important; } }
`;
