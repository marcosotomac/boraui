"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { AgentMark, type AgentCharacter, type AgentHue } from "./agent-mark";

export type ContactPerson = {
  id: string;
  name: string;
  role: string;
  city: string;
  /** Hours from UTC on that day: -5, 5.5. */
  utcOffset: number;
  /** Working hours in their own city, from 0 to 24. */
  from: number;
  to: number;
  character?: AgentCharacter;
  hue?: AgentHue;
};

export type ContactHoursPageProps = {
  header?: ReactNode;
  title: string;
  description?: ReactNode;
  people: ContactPerson[];
  /** Where the visitor is. Every hour is shown in this city. */
  visitor: { city: string; utcOffset: number };
  /** The day of the call, already written: "Tuesday, January 12". */
  day: string;
  /** The hour in view at first, in the city of the visitor. */
  defaultHour?: number;
  /** The hour is the one of the visitor, from 0 to 23.5. Return a promise to wait for it. */
  onBook: (call: { person: string; hour: number }) => void | Promise<void>;
  footer?: ReactNode;
  className?: string;
};

const wrap = (hour: number) => ((hour % 24) + 24) % 24;
const clock = (hour: number) => `${String(Math.floor(wrap(hour))).padStart(2, "0")}:${String(Math.round((wrap(hour) % 1) * 60)).padStart(2, "0")}`;

/** Contact as a day. Move the sun and see who is awake to talk with you. */
export function ContactHoursPage({ header, title, description, people, visitor, day, defaultHour = 10, onBook, footer, className }: ContactHoursPageProps) {
  const id = useId();
  const [hour, setHour] = useState(defaultHour);
  const [picked, setPicked] = useState<string>();
  const [stage, setStage] = useState<"choosing" | "booking" | "booked" | "failed">("choosing");
  const local = (one: ContactPerson, at = hour) => wrap(at - visitor.utcOffset + one.utcOffset);
  const awake = (one: ContactPerson, at = hour) => { const now = local(one, at); return one.from < one.to ? now >= one.from && now < one.to : now >= one.from || now < one.to; };
  const free = people.filter((one) => awake(one));
  // The person stays chosen while they are awake
  const person = free.find((one) => one.id === picked) ?? free[0];
  // From 0 at midnight to 1 at noon
  const light = Math.max(0, Math.sin(((hour - 5.5) / 13.5) * Math.PI));
  const slots = Array.from({ length: 48 }, (_, index) => index / 2);

  async function book() {
    if (!person) return;
    setStage("booking");
    try {
      await onBook({ person: person.id, hour });
      setStage("booked");
    } catch {
      setStage("failed");
    }
  }
  function change(next: number) {
    setHour(next);
    setStage("choosing");
  }

  return (
    <>
      <style href="bora-contact-hours-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-hours ${className}` : "bora-hours"} style={{ "--at": hour / 23.5, "--light": light, "--high": Math.sin((hour / 24) * Math.PI) } as CSSProperties}>
        {header}
        <div className="bora-hours__day">
          <div className="bora-hours__intro">
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </div>
          <div className="bora-hours__sky">
            <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d={`M${Array.from({ length: 41 }, (_, index) => `${index * 25} ${(190 - Math.sin((index * 25 / 1000) * (23.5 / 24) * Math.PI) * 160).toFixed(1)}`).join("L")}`} /></svg>
            <span className="bora-hours__sun" aria-hidden="true"><i /></span>
            <span className="bora-hours__now" aria-hidden="true"><strong>{clock(hour).split("").map((sign, index) => <span key={`${index}${sign}`}>{sign}</span>)}</strong> in {visitor.city}</span>
            <label htmlFor={id}>Hour of the call, in {visitor.city}</label>
            <input id={id} type="range" min={0} max={23.5} step={0.5} value={hour} aria-valuetext={`${clock(hour)}, ${free.length ? `${free.map((one) => one.name).join(", ")} awake` : "everyone sleeps"}`} onChange={(event) => change(Number(event.target.value))} />
          </div>
          <fieldset>
            <legend>Who you want to talk to</legend>
            {people.map((one) => {
              const up = awake(one);
              return (
                <label key={one.id} data-awake={up || undefined}>
                  <input type="radio" name={`${id}-who`} value={one.id} checked={person?.id === one.id} disabled={!up} onChange={() => { setPicked(one.id); setStage("choosing"); }} />
                  <span className="bora-hours__face" aria-hidden="true"><AgentMark name={one.name} character={one.character} hue={one.hue} size={52} label={null} status={up ? undefined : "queued"} /></span>
                  <span className="bora-hours__who"><strong>{one.name}</strong><small>{one.role}</small></span>
                  <span className="bora-hours__there"><strong>{clock(local(one))}</strong><small>{one.city}</small></span>
                  <span className="bora-hours__band" aria-hidden="true">{slots.map((slot) => <i key={slot} data-on={awake(one, slot) || undefined} data-now={slot === hour || undefined} />)}</span>
                </label>
              );
            })}
          </fieldset>
        </div>
        <div className="bora-hours__book" data-stage={stage}>
          <p role="status" key={stage === "booked" ? "booked" : person?.id ?? "none"}>
            {stage === "booked" && person ? <><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength={1} d="M4.500 13.500c2.500 1 4 2.700 5 5C11.500 12.500 14.500 8.500 20 5" /></svg><span><strong>{person.name} will call you at {clock(hour)}.</strong> {day}, {visitor.city} time.</span></>
              : stage === "failed" ? <span><strong>That hour didn’t go through.</strong> Nothing was booked. Try again or move the sun.</span>
              : person ? <span><strong>{person.name} is up at that hour.</strong> {day}, {clock(hour)} for you and {clock(local(person))} in {person.city}.</span>
              : <span><strong>Everyone is asleep.</strong> Move the sun until someone opens their eyes.</span>}
          </p>
          <button type="button" disabled={!person || stage === "booking" || stage === "booked"} onClick={book}>{stage === "booking" ? "Booking" : stage === "booked" ? "Booked" : person ? `Talk to ${person.name} at ${clock(hour)}` : "Nobody is up"}</button>
        </div>
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-hours {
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
:where(.dark, [data-theme="dark"]) .bora-hours {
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
.bora-hours { --_sky: color-mix(in oklab, #2f6288 calc(var(--light) * 100%), #101d2c); display: flex; flex-direction: column; box-sizing: border-box; width: 100%; min-width: 0; min-height: 100%; overflow: clip; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; }
.bora-hours :is(h1, p) { margin: 0; }
.bora-hours__day { flex: 1; display: grid; gap: 26px; margin: 10px 10px 0; padding: 36px 20px 20px; border-radius: 52px 16px 52px 16px; background: var(--_sky); color: #fff; transition: background-color 500ms; }
.bora-hours h1 { max-width: 11em; font-size: clamp(36px, 5.4cqw, 68px); font-weight: 500; line-height: 1.03; letter-spacing: -0.055em; text-wrap: balance; }
.bora-hours__intro p { max-width: 27em; margin-top: 14px; color: #dbe6ef; text-wrap: pretty; }
.bora-hours__sky { position: relative; height: 200px; margin-inline: 22px; }
.bora-hours__sky > svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: rgb(255 255 255 / 0.42); }
.bora-hours__sky > svg path { stroke-width: 1.5; stroke-dasharray: 2 8; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.bora-hours__sun { position: absolute; top: calc(190px - var(--high) * 160px); left: calc(var(--at) * 100%); width: 0; height: 0; transition: top 420ms var(--_ease), left 420ms var(--_ease); }
.bora-hours__sun i { position: absolute; inset: -22px; overflow: hidden; border-radius: 50%; background: color-mix(in oklab, #f0b04f calc(20% + var(--light) * 80%), #dfe7ee); box-shadow: 0 0 0 calc(5px + var(--light) * 9px) rgb(240 176 79 / calc(0.07 + var(--light) * 0.17)); transition: box-shadow 500ms, background-color 500ms, scale 320ms var(--_ease); }
/* The shade that makes a moon slides away in the morning */
.bora-hours__sun i::before { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--_sky); translate: calc(9px + min(1, var(--light) * 5) * 46px) -7px; transition: translate 700ms var(--_ease), background-color 500ms; }
.bora-hours__now { position: absolute; bottom: 0; left: 50%; color: #dbe6ef; font-size: 14px; white-space: nowrap; translate: -50%; }
.bora-hours__now strong { display: flex; justify-content: center; color: #fff; font-size: 46px; font-weight: 500; font-variant-numeric: tabular-nums; line-height: 50px; letter-spacing: -0.045em; }
.bora-hours__now strong span { display: inline-block; animation: bora-hours-roll 340ms var(--_ease); }
.bora-hours__sky > label, .bora-hours legend, .bora-hours fieldset input { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); }
.bora-hours__sky input { position: absolute; inset: -22px; width: calc(100% + 44px); height: calc(100% + 30px); margin: 0; opacity: 0; cursor: grab; touch-action: pan-y; }
.bora-hours__sky input:active { cursor: grabbing; }
.bora-hours__sky:has(input:active) .bora-hours__sun i { scale: 1.18; }
.bora-hours__sky:has(input:focus-visible) .bora-hours__sun i { outline: 3px solid #fff; outline-offset: 5px; }
.bora-hours fieldset { display: grid; gap: 8px; min-width: 0; margin: 0; padding: 0; border: 0; }
.bora-hours fieldset label { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 4px 14px; padding: 12px 18px 13px 14px; border-radius: 28px 9px 28px 9px; background: rgb(255 255 255 / 0.06); color: #dbe6ef; cursor: default; transition: background-color 420ms, color 420ms; }
.bora-hours label[data-awake] { background: rgb(6 16 28 / 0.26); color: #fff; cursor: pointer; }
.bora-hours fieldset label:has(:checked) { background: #f3ecdd; color: #22303f; }
.bora-hours label:has(:focus-visible) { outline: 2px solid #f0b04f; outline-offset: 2px; }
.bora-hours__face { display: grid; transition: transform 620ms cubic-bezier(0.3, 1.5, 0.5, 1); transform-origin: 50% 100%; }
.bora-hours label:not([data-awake]) .bora-hours__face { transform: scale(1.06, 0.84); }
.bora-hours fieldset label:has(:checked) .bora-hours__face { transform: scale(1.12); }
.bora-hours fieldset :is(strong, small) { display: block; }
.bora-hours fieldset strong { font-weight: 550; letter-spacing: -0.02em; line-height: 22px; }
.bora-hours fieldset small { font-size: 13px; line-height: 19px; }
.bora-hours__there { text-align: end; font-variant-numeric: tabular-nums; }
.bora-hours__band { grid-column: 1 / -1; display: flex; align-items: center; gap: 2px; height: 14px; }
.bora-hours__band i { flex: 1; height: 3px; border-radius: 2px; background: currentColor; opacity: 0.24; transition: height 300ms var(--_ease), background-color 300ms, opacity 300ms; }
.bora-hours__band [data-on] { height: 7px; opacity: 0.72; }
.bora-hours__band [data-now] { height: 14px; background: #f0b04f; opacity: 1; }
.bora-hours fieldset label:has(:checked) [data-now] { background: #b8730f; }
.bora-hours__book { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 22px clamp(20px, 4cqw, 44px) 26px; }
.bora-hours__book p { flex: 1 1 280px; display: flex; align-items: center; gap: 14px; color: var(--_muted); animation: bora-hours-word 560ms var(--_ease); }
.bora-hours__book p strong { display: block; color: var(--_ink); font-size: 19px; font-weight: 550; letter-spacing: -0.025em; }
.bora-hours__book svg { flex: none; box-sizing: border-box; width: 46px; padding: 11px; border-radius: 20px 7px 20px 7px; background: #1f4a45; fill: none; stroke: #fff; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; animation: bora-hours-pop 620ms cubic-bezier(0.3, 1.5, 0.5, 1); }
.bora-hours__book path { stroke-dasharray: 1; animation: bora-hours-tick 620ms 240ms var(--_ease) backwards; }
.bora-hours__book button { min-height: 50px; margin: 0; padding: 0 26px; border: 0; border-radius: 22px 8px 22px 8px; background: var(--_primary); color: var(--_on-primary); font: inherit; font-weight: 500; font-variant-numeric: tabular-nums; cursor: pointer; transition: scale 300ms var(--_ease), opacity 260ms; }
.bora-hours__book button:disabled { opacity: 0.5; cursor: default; }
.bora-hours__book button:not(:disabled):active { scale: 0.96; }
.bora-hours__book button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; }
.bora-hours footer { padding: 0 30px 26px; color: var(--_muted); font-size: 13px; line-height: 20px; }
@container (min-width: 860px) {
  .bora-hours__day { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-content: space-between; column-gap: 5cqw; padding: 52px 4cqw 28px; }
  .bora-hours__sky { grid-column: 1 / -1; grid-row: 2; height: 200px; }
  .bora-hours__intro { grid-column: 1 / -1; }
  .bora-hours fieldset { grid-column: 1 / -1; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); }
}
@keyframes bora-hours-roll { from { opacity: 0; transform: translateY(0.35em); } }
@keyframes bora-hours-word { from { opacity: 0; transform: translateY(10px); } }
@keyframes bora-hours-pop { from { opacity: 0; transform: scale(0.4) rotate(-20deg); } }
@keyframes bora-hours-tick { from { stroke-dashoffset: 1; } }
@media (prefers-reduced-motion: reduce) { .bora-hours, .bora-hours * { animation: none !important; transition: none !important; } }
`;
