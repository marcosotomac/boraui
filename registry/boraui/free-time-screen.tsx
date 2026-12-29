"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { DeskFrame, DeskIcon, type DeskFrameProps } from "./desk-frame";
import { PersonMark } from "./person-mark";
import { RollingNumber } from "./rolling-number";
import { SegmentedControl } from "./segmented-control";
import { feel } from "./touch-feel";

export type FreePerson = {
  id: string;
  name: string;
  /** Meetings, as the day (0 is the first), and the hours from and to: 9.5 is half past nine. */
  busy: [day: number, from: number, to: number][];
  /** Time they keep to work alone. It counts as busy. */
  focus?: [day: number, from: number, to: number][];
};
export type FreeTimeScreenProps = {
  frame: Omit<DeskFrameProps, "children">;
  /** What you want to meet for. */
  topic: string;
  people: FreePerson[];
  days: string[];
  /** First and last hour of the day. */
  hours?: [from: number, to: number];
  /** Meetings other people want with you. */
  asks?: { id: string; from: string; what: string; when: string }[];
  onAnswer?: (ask: string, yes: boolean) => void;
  onBook: (day: number, hour: number, minutes: number, people: string[]) => void | Promise<void>;
};

const clock = (hour: number) => `${String(Math.floor(hour)).padStart(2, "0")}:${hour % 1 ? "30" : "00"}`;

/** When everybody can. Take people in and out, change how long it lasts, and the week lights up where there is room. */
export function FreeTimeScreen({ frame, topic, people, days, hours: [from, to] = [9, 18], asks = [], onAnswer, onBook }: FreeTimeScreenProps) {
  const [out, setOut] = useState<string[]>([]), [long, setLong] = useState<"30" | "60" | "90">("60"), [over, setOver] = useState<[number, number]>(), [pick, setPick] = useState<[number, number]>(), [state, setState] = useState<"" | "busy" | "done">("");
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const team = people.filter((person) => !out.includes(person.id)), slots = (to - from) * 2, need = Number(long) / 30;
  const free = useMemo(() => people.map((person) => days.map((_, day) => Array.from({ length: slots }, (_, i) => { const hour = from + i / 2; return ![...person.busy, ...(person.focus ?? [])].some(([d, a, b]) => d === day && hour >= a && hour < b); }))), [people, days, slots, from]);
  // Who can stay for the whole meeting, not only for its first half hour
  const who = (day: number, slot: number, length = need) => slot + length > slots ? [] : team.filter((person) => { const mine = free[people.indexOf(person)][day]; return Array.from({ length }, (_, i) => mine[slot + i]).every(Boolean); });
  const best = days.flatMap((_, day) => Array.from({ length: slots }, (_, slot) => ({ day, slot, who: who(day, slot) }))).filter((one) => one.who.length > 0).sort((a, b) => b.who.length - a.who.length || Math.abs(a.slot - slots * 0.45) - Math.abs(b.slot - slots * 0.45));
  const top = best.filter((one, i) => !best.slice(0, i).some((before) => before.day === one.day && Math.abs(before.slot - one.slot) < need + 1)).slice(0, 3);
  const [day, slot] = pick ?? (top[0] ? [top[0].day, top[0].slot] : [0, 0]), chosen = who(day, slot), [seeDay, seeSlot] = over ?? [day, slot], seen = who(seeDay, seeSlot), all = best.filter((one) => one.who.length === team.length).length;
  const span = (at: number) => `${clock(from + at / 2)} to ${clock(from + (at + need) / 2)}`, missing = (list: FreePerson[]) => team.filter((person) => !list.includes(person)).map((person) => person.name.split(" ")[0]);
  const load = (person: FreePerson) => [person.busy, person.focus ?? []].map((list) => list.reduce((sum, [, a, b]) => sum + b - a, 0)), most = Math.max(...people.map((person) => { const [a, b] = load(person); return a + b; }));
  const reset = () => { setPick(undefined); setState(""); };
  async function book() { feel("tap"); setState("busy"); try { await onBook(day, from + slot / 2, Number(long), chosen.map((person) => person.id)); feel("done"); setState("done"); } catch { feel("wrong"); setState(""); } }
  return (
    <DeskFrame {...frame} tools={<><div className="bora-free__people" role="group" aria-label="Who has to be there">{people.map((person) => <button key={person.id} type="button" aria-pressed={!out.includes(person.id)} aria-label={person.name} title={person.name} disabled={team.length === 1 && !out.includes(person.id)} onClick={() => { feel("tick"); reset(); setOut(out.includes(person.id) ? out.filter((id) => id !== person.id) : [...out, person.id]); }}><PersonMark name={person.name} size={30} label={null} /></button>)}</div>
      <SegmentedControl label="How long" value={long} onChange={(next) => { reset(); setLong(next); }} options={[{ value: "30", label: "30 min" }, { value: "60", label: "1 h" }, { value: "90", label: "1 h 30" }]} />{frame.tools}</>}>
      <style href="bora-free-time-screen" precedence="default">
        {css}
      </style>
      <div className="bora-free">
        <div className="bora-free__main">
          <section aria-label="Who is free">
            <header><h3>Who is free</h3><span>{team.length} people, {all ? <><RollingNumber value={all} /> {all === 1 ? "time" : "times"} for everybody</> : "no time for everybody"}</span><p aria-hidden="true">None {Array.from({ length: 5 }, (_, i) => <i key={i} style={{ "--much": i / 4 } as CSSProperties} />)} All</p></header>
            <div className="bora-free__grid" role="group" aria-label="The week, by half hours" style={{ "--n": slots } as CSSProperties} onPointerLeave={() => setOver(undefined)}>
              <div className="bora-free__hours" aria-hidden="true"><span />{Array.from({ length: slots / 2 }, (_, i) => <span key={i} data-on={Math.floor(seeSlot / 2) === i || undefined}>{clock(from + i)}</span>)}</div>
              {days.map((name, d) => <div key={name}><b data-on={d === seeDay || undefined}>{name.split(" ").map((part) => <span key={part}>{part} </span>)}</b>{Array.from({ length: slots }, (_, i) => {
                const here = who(d, i, 1).length, inside = d === day && i >= slot && i < slot + need, first = d === day && i === slot, ready = who(d, i).length;
                return <button key={i} type="button" tabIndex={first ? 0 : -1} aria-label={`${name}, ${clock(from + i / 2)}. ${ready} of ${team.length} can`} aria-pressed={first} data-in={inside || undefined} data-near={(d === seeDay && i >= seeSlot && i < seeSlot + need) || undefined} data-none={!here || undefined} disabled={i + need > slots}
                  style={{ "--much": here / team.length, "--late": `${(d + i) * 16}ms` } as CSSProperties} onPointerEnter={() => { if (i + need <= slots) setOver([d, i]); }} onFocus={() => setOver([d, i])} onBlur={() => setOver(undefined)} onClick={() => { feel("tick"); setPick([d, i]); setState(""); }}
                  onKeyDown={(event) => { const by = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[event.key]; if (!by) return; event.preventDefault(); const next = event.currentTarget.closest(".bora-free__grid")!.children[d + by[0] + 1]?.querySelectorAll("button")[i + by[1]] as HTMLButtonElement | undefined; if (next && !next.disabled) next.focus(); }} />;
              })}</div>)}
              <div className="bora-free__tip" data-below={seeDay < 2 || undefined} style={{ "--x": seeSlot + need / 2, "--y": seeDay } as CSSProperties} aria-hidden="true"><strong>{days[seeDay]}, {span(seeSlot)}</strong><p><span>{seen.length === team.length ? "Everybody can" : seen.length ? `Without ${missing(seen).join(", ")}` : "Nobody can"}</span><span>{seen.map((person) => <PersonMark key={person.id} name={person.name} size={20} label={null} />)}</span></p></div>
            </div>
          </section>
          <section aria-label="How full they are"><header><h3>How full they are</h3><p className="bora-free__legend"><span>Meetings</span><span>Alone</span></p></header>
            <ul className="bora-free__load">{people.map((person) => { const [a, b] = load(person); return <li key={person.id} data-out={out.includes(person.id) || undefined}><PersonMark name={person.name} size={24} label={null} /><span>{person.name}</span><i><b style={{ width: `${(a / most) * 100}%` }} /><b style={{ width: `${(b / most) * 100}%` }} /></i><em><strong>{a} h</strong> {b} h</em></li>; })}</ul></section>
        </div>
        <aside><section className="bora-free__best" aria-label="Best times"><header><DeskIcon name="calendar" /><h3>{topic}</h3></header>
          <p>{top.length ? all ? <><b>{days[top[0].day]} at {clock(from + top[0].slot / 2)}</b> works for all {team.length}, and nobody loses time alone.</> : <>There is no time for everybody. <b>{days[top[0].day]} at {clock(from + top[0].slot / 2)}</b> leaves out {missing(top[0].who).join(" and ")}.</> : "Nobody can this week. Try something shorter."}</p>
          <ol>{top.map((one) => <li key={`${one.day}-${one.slot}`}><button type="button" aria-pressed={one.day === day && one.slot === slot} onClick={() => { feel("tick"); setPick([one.day, one.slot]); setState(""); }}><b>{days[one.day].split(" ").map((part) => <span key={part}>{part}</span>)}</b><span><strong>{span(one.slot)}</strong>{one.who.length === team.length ? "Everybody can" : `Without ${missing(one.who).join(", ")}`}</span><i>{one.who.length}/{team.length}</i></button></li>)}</ol>
          <button type="button" className="bora-desk__btn" data-main="" disabled={state !== "" || !chosen.length} onClick={book}><DeskIcon name={state === "done" ? "check" : "calendar"} size={16} />{state === "done" ? "It is in the calendars" : state ? "Writing to them…" : `Book ${days[day]}, ${clock(from + slot / 2)}`}</button>
          <p role="status">{state === "done" ? `${chosen.length} invitations sent.` : ""}</p></section>
        {asks.length > 0 && <section className="bora-free__asks" aria-label="Asked of you"><header><DeskIcon name="inbox" /><h3>Asked of you</h3><span>{asks.filter((ask) => !(ask.id in answers)).length || "All answered"}</span></header><ul>{asks.map((ask) => <li key={ask.id}><PersonMark name={ask.from} size={32} label={null} /><p><strong>{ask.what}</strong><span>{ask.from}, {ask.when}</span></p>{ask.id in answers ? <em>{answers[ask.id] ? "You said yes" : "You said no"}</em> : <div>{[true, false].map((yes) => <button key={String(yes)} type="button" className="bora-desk__btn" aria-label={`${yes ? "Yes" : "No"} to ${ask.what}`} onClick={() => { feel(yes ? "done" : "tap"); setAnswers((was) => ({ ...was, [ask.id]: yes })); onAnswer?.(ask.id, yes); }}>{yes ? "Yes" : "No"}</button>)}</div>}</li>)}</ul></section>}
        </aside>
      </div>
    </DeskFrame>
  );
}

const css = `
.bora-free { display: grid; grid-template-columns: minmax(0, 1fr) 312px; align-items: start; gap: 16px; padding: 6px 22px 20px; }
.bora-free__people { display: flex; gap: 1px; margin-right: 6px; }
.bora-free__people > button { border-radius: 50%; transition: opacity 260ms, scale 380ms cubic-bezier(0.3, 1.5, 0.5, 1); } .bora-free__people > button[aria-pressed="false"] { opacity: 0.3; scale: 0.82; }
.bora-free__main { display: grid; min-width: 0; gap: 16px; }
.bora-free > aside { display: grid; gap: 16px; min-width: 0; }
.bora-free__main > section, .bora-free > aside > section { padding: 16px 18px 18px; border-radius: 19px; box-shadow: 0 0 0 1px var(--_edge); }
.bora-free header { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 9px; margin-bottom: 14px; } .bora-free h3 { font-size: 15px; font-weight: 560; letter-spacing: -0.015em; } .bora-free header > span { color: var(--_muted); }
.bora-free header > p { display: flex; align-items: center; gap: 5px; margin-left: auto; color: var(--_muted); font-size: 12px; } .bora-free header > p > i { width: 13px; height: 13px; border-radius: 4px; }
.bora-free__grid { position: relative; display: grid; gap: 5px; }
.bora-free__grid > div:not(.bora-free__tip) { display: grid; grid-template-columns: 62px repeat(var(--n), minmax(0, 1fr)); gap: 4px; align-items: center; }
.bora-free__grid > div > b { color: var(--_muted); font-weight: 450; white-space: nowrap; transition: color 200ms; } .bora-free__grid > div > b[data-on] { color: var(--_ink); font-weight: 560; }
.bora-free__hours > span:not(:first-child) { grid-column: span 2; padding: 2px 0; color: var(--_muted); font-size: 12px; transition: color 200ms; } .bora-free__hours > span[data-on] { color: var(--_accent) !important; font-weight: 560; }
.bora-free__grid > div > button, .bora-free header > p > i { --_much: calc(var(--much) * var(--much) * 74% + 7%); background: color-mix(in srgb, var(--_accent) var(--_much), var(--_surface)); }
.bora-free__grid > div > button { height: 54px; border-radius: 9px; transition: background-color 420ms var(--late), scale 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms; }
.bora-free__grid > div > button[data-none] { background: repeating-linear-gradient(-45deg, var(--_hair) 0 1.5px, transparent 1.5px 6px); }
.bora-free__grid > div > button[data-near] { box-shadow: 0 0 0 2px var(--_surface), 0 0 0 3.5px color-mix(in srgb, var(--_accent) 60%, transparent); }
.bora-free__grid > div > button[data-in] { scale: 1.05 1.09; background: color-mix(in srgb, var(--_accent) 92%, #000); box-shadow: 0 7px 13px -6px var(--_accent); }
.bora-free__tip { position: absolute; top: calc(29px + var(--y) * 59px - 8px); left: calc(66px + (100% - 66px) * var(--x) / var(--n)); z-index: 4; display: grid; gap: 7px; width: 214px; padding: 11px 13px; border-radius: 14px; background: var(--_surface); box-shadow: var(--_shadow-float); pointer-events: none; translate: clamp(-88%, calc(-50% + (0.5 - var(--x) / var(--n)) * 40%), -12%) -100%; transition: top 380ms var(--_ease), left 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-free__tip[data-below] { top: calc(29px + var(--y) * 59px + 64px); translate: clamp(-88%, calc(-50% + (0.5 - var(--x) / var(--n)) * 40%), -12%) 0; }
.bora-free__tip > p { display: flex; justify-content: space-between; gap: 8px; color: var(--_muted); font-size: 12.5px; } .bora-free__tip > p > span + span { display: flex; } .bora-free__tip > p > span + span > * + * { margin-left: -5px; }
.bora-free__load { display: grid; gap: 9px; } .bora-free__load > li { display: grid; grid-template-columns: 24px 112px minmax(0, 1fr) 84px; align-items: center; gap: 10px; transition: opacity 300ms; } .bora-free__load > li[data-out] { opacity: 0.35; }
.bora-free__load i { display: flex; gap: 3px; } .bora-free__load b { height: 8px; border-radius: 4px; background: color-mix(in srgb, var(--_ink) 20%, var(--_surface)); transition: width 700ms var(--_ease); } .bora-free__load b + b { background: color-mix(in srgb, var(--_accent) 62%, var(--_surface)); }
.bora-free__load em { color: var(--_muted); font-style: normal; text-align: right; white-space: nowrap; } .bora-free__load strong { margin-right: 6px; color: var(--_ink); }
.bora-free__legend > span { display: flex; align-items: center; gap: 6px; margin-left: 9px; } .bora-free__legend > span::before { content: ""; width: 9px; height: 9px; border-radius: 3px; background: color-mix(in srgb, var(--_ink) 20%, var(--_surface)); } .bora-free__legend > span + span::before { background: color-mix(in srgb, var(--_accent) 62%, var(--_surface)); }
.bora-free > aside header { color: var(--_accent); } .bora-free > aside h3 { color: var(--_ink); } .bora-free__best > p { color: var(--_muted); text-wrap: pretty; } .bora-free__best > p b { color: var(--_ink); font-weight: 560; }
.bora-free__best > ol { display: grid; gap: 3px; margin: 14px -8px; } .bora-free__best li > button { display: flex; align-items: center; gap: 12px; width: 100%; padding: 8px 12px 8px 8px; border-radius: 15px; transition: background-color 260ms; } .bora-free__best li > button:hover { background: var(--_subtle); } .bora-free__best li > button[aria-pressed="true"] { background: var(--_raise); }
.bora-free__best li b { display: grid; place-content: center; width: 42px; height: 44px; border-radius: 11px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge); font-size: 15px; font-weight: 560; line-height: 17px; text-align: center; } .bora-free__best li b > span:first-child { color: var(--_accent); font-size: 11.5px; }
.bora-free__best li button > span { display: grid; flex: 1; color: var(--_muted); } .bora-free__best li strong { color: var(--_ink); } .bora-free__best li i { font-style: normal; color: var(--_muted); }
.bora-free__best .bora-desk__btn { width: 100%; min-height: 42px; border-radius: 21px; } .bora-free__best [role="status"] { margin-top: 8px; text-align: center; } .bora-free__best [role="status"]:empty { display: none; }
.bora-free__asks ul { display: grid; gap: 14px; } .bora-free__asks li { display: grid; grid-template-columns: 32px minmax(0, 1fr); gap: 4px 11px; } .bora-free__asks li p { display: grid; } .bora-free__asks li :is(p span, em) { color: var(--_muted); font-style: normal; } .bora-free__asks li > :is(div, em) { grid-column: 2; display: flex; gap: 6px; min-height: 32px; align-items: center; } .bora-free__asks .bora-desk__btn { min-height: 30px; }
@container (max-width: 1040px) { .bora-free { grid-template-columns: minmax(0, 1fr); } }
@container (max-width: 860px) { .bora-desk__sheet > header:has(.bora-free__people) > span { order: 0; } }
@container (max-width: 640px) { .bora-free { padding: 4px 12px 14px; } .bora-free__main > section:first-child { overflow: hidden; } .bora-free > aside { display: grid; gap: 16px; min-width: 0; }
.bora-free__main > section, .bora-free > aside > section { padding: 14px; } .bora-free__grid > div:not(.bora-free__tip) { grid-template-columns: 24px repeat(var(--n), minmax(0, 1fr)); gap: 2px; } .bora-free__grid > div > b { width: 24px; font-size: 11.5px; } .bora-free__grid > div > b span + span { display: none; } .bora-free__grid > div > button { border-radius: 4px; } .bora-free__hours > span { font-size: 0 !important; } .bora-free__hours > span:nth-child(3n + 2) { font-size: 11px !important; } .bora-free__tip { left: calc(28px + (100% - 28px) * var(--x) / var(--n)); } .bora-free__load > li { grid-template-columns: 24px minmax(0, 1fr) 84px; } .bora-free__load > li > i { grid-column: 2 / -1; grid-row: 2; } }
@media (prefers-reduced-motion: reduce) { .bora-free * { transition: none !important; } }
`;
