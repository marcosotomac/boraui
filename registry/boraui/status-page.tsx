"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";

export type StatusService = {
  name: string;
  logo?: ReactNode;
  /** How it is right now. */
  state: "calm" | "slow" | "down";
  /** Minutes of trouble on each day, oldest first. Every service covers the same days. */
  days: number[];
};

export type StatusIncident = {
  id: string;
  title: string;
  /** "December 9" */
  date: string;
  /** How long it lasted, or nothing while it goes on. */
  lasted?: string;
  /** Newest first. */
  updates: { time: string; text: string }[];
};

export type StatusPageProps = {
  /** A Site Header. */
  header?: ReactNode;
  /** Defaults to how the services are. */
  title?: string;
  description?: ReactNode;
  services: StatusService[];
  /** The last day of the record: "2026-12-22". */
  today: string;
  incidents: StatusIncident[];
  /** A way to hear about the next problem. */
  action?: ReactNode;
  /** Set it explicitly so the server and the browser agree. */
  locale?: string;
  footer?: ReactNode;
  className?: string;
};

const words = { calm: "Calm", slow: "Slow", down: "Not working" };

/** One wave for each day. The worse the day, the taller it is. */
function wind(days: number[], only?: (minutes: number) => boolean) {
  const step = 600 / days.length;
  return days.map((minutes, index) => {
    if (only && !only(minutes)) return "";
    const height = minutes ? Math.min(21, 7 + Math.sqrt(minutes) * 1.5) : 1.4;
    const x = index * step;
    return `${only || !index ? `M${x.toFixed(1)} 24` : ""}q${(step / 4).toFixed(2)} ${-height} ${(step / 2).toFixed(2)} 0t${(step / 2).toFixed(2)} 0`;
  }).join("");
}

/** How every service is doing, as weather: a flat line is a calm day and a gust is a bad one. */
export function StatusPage({ header, title, description, services, today, incidents, action, locale = "en-US", footer, className }: StatusPageProps) {
  const id = useId();
  const count = services[0].days.length;
  const [day, setDay] = useState(count - 1);
  const rough = services.filter((service) => service.state !== "calm");
  const down = rough.some((service) => service.state === "down");
  const names = new Intl.ListFormat(locale).format(rough.map((service) => service.name));
  const date = new Date(Date.parse(`${today}T00:00:00Z`) - (count - 1 - day) * 864e5).toLocaleDateString(locale, { timeZone: "UTC", month: "long", day: "numeric" });
  const trouble = services.filter((service) => service.days[day]);
  const told = trouble.length ? trouble.map((service) => `${service.name} had trouble for ${service.days[day]} min`).join(", ") : "A calm day";
  return (
    <>
      <style href="bora-status-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-weather ${className}` : "bora-weather"} data-mood={down ? "down" : rough.length ? "slow" : "calm"}>
        {header}
        <div className="bora-weather__hero">
          <div>
            <h1>{title ?? (rough.length ? `${names} ${rough.length > 1 ? "are" : "is"} ${down ? "having trouble" : "slow right now"}` : "Everything is calm")}</h1>
            {description && <p>{description}</p>}
            {action}
          </div>
          <div className="bora-weather__sky" aria-hidden="true">
            <svg viewBox="0 0 400 220" fill="none"><path d="M-10 168C70 120 130 212 210 168S340 116 410 158" /><path d="M-10 196C80 158 140 226 220 192S350 152 410 186" /></svg>
            {(["puff", "kite", "drop"] as const).map((character, index) => <AgentMark key={character} name={character} character={character} hue={(["blue", "pink", "teal"] as const)[index]} size={[150, 92, 74][index]} status={down ? "error" : rough.length ? "waiting" : undefined} label={null} follow />)}
          </div>
        </div>
        <section className="bora-weather__record" aria-label={`The last ${count} days`} style={{ "--day": (day + 0.5) / count } as CSSProperties}>
          <div className="bora-weather__look">
            <label htmlFor={id}>Look back</label>
            <input id={id} type="range" min={0} max={count - 1} value={day} onChange={(event) => setDay(Number(event.target.value))} aria-valuetext={`${date}. ${told}.`} />
            <p><b>{day === count - 1 ? "Today" : date}</b> {told}</p>
          </div>
          <ul>
            {services.map((service) => {
              const lost = service.days.reduce((sum, minutes) => sum + minutes, 0);
              return (
                <li key={service.name}>
                  <span className="bora-weather__name">{service.logo}<b>{service.name}</b></span>
                  <span className="bora-weather__state" data-state={service.state}>{words[service.state]}</span>
                  <span className="bora-weather__wind" aria-hidden="true">
                    <svg viewBox="0 0 600 48" preserveAspectRatio="none" fill="none"><path d={wind(service.days)} /><path d={wind(service.days, Boolean)} /></svg>
                  </span>
                  <span className="bora-weather__up">{(100 - (lost / (count * 1440)) * 100).toFixed(2).replace(".00", "")}% <span>up</span></span>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="bora-weather__incidents" aria-label="What happened">
          <h2>What happened</h2>
          <ol>
            {incidents.map((incident) => (
              <li key={incident.id}>
                <h3>{incident.title}</h3>
                <p>{incident.date}, {incident.lasted ? `lasted ${incident.lasted}` : "still going on"}</p>
                <ol>{incident.updates.map((update) => <li key={update.time}><time>{update.time}</time><span>{update.text}</span></li>)}</ol>
              </li>
            ))}
          </ol>
        </section>
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-weather {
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
:where(.dark, [data-theme="dark"]) .bora-weather {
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
.bora-weather { --_gust: #c77f12; box-sizing: border-box; width: 100%; min-width: 0; overflow: clip; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; }
:where(.dark, [data-theme="dark"]) .bora-weather { --_gust: #eab04c; }
.bora-weather :is(p, h1, h2, h3, ol, ul) { margin: 0; padding: 0; list-style: none; }
.bora-weather > :is(.bora-weather__hero, .bora-weather__record, .bora-weather__incidents) { box-sizing: border-box; width: min(100% - 40px, 1120px); margin-inline: auto; }
.bora-weather__hero { display: grid; grid-template-columns: minmax(0, 1fr); align-items: end; gap: 20px; padding-top: clamp(24px, 3cqw, 40px); }
.bora-weather__hero > div:first-child { display: grid; justify-items: start; gap: 18px; padding-bottom: clamp(8px, 3cqw, 36px); }
.bora-weather h1 { font-size: clamp(36px, 6.4cqw, 78px); font-weight: 500; line-height: 1.03; letter-spacing: -0.055em; text-wrap: balance; }
.bora-weather__hero p { max-width: 32em; color: var(--_muted); font-size: clamp(16px, 1.6cqw, 19px); line-height: 1.5; text-wrap: pretty; }
.bora-weather__sky { position: relative; aspect-ratio: 400 / 220; max-width: 480px; }
.bora-weather__sky .bora-mark { position: absolute; animation: bora-weather-float 7s ease-in-out infinite; }
.bora-weather__sky .bora-mark:nth-of-type(1) { bottom: 20%; left: 8%; }
.bora-weather__sky .bora-mark:nth-of-type(2) { bottom: 44%; left: 53%; animation-delay: -3s; }
.bora-weather__sky .bora-mark:nth-of-type(3) { bottom: 24%; left: 78%; animation-delay: -5s; }
.bora-weather__sky > svg { position: absolute; inset: 0; width: 100%; height: 100%; stroke: color-mix(in oklab, var(--_ink) 20%, transparent); stroke-width: 1.6; stroke-linecap: round; }
.bora-weather[data-mood="slow"] .bora-mark { animation-duration: 3.4s; }
.bora-weather[data-mood="down"] .bora-mark { animation-duration: 1.9s; }
.bora-weather__record { margin-top: clamp(20px, 3cqw, 36px); padding: clamp(16px, 2.4cqw, 28px); border-radius: 44px 14px 44px 14px; background: var(--_subtle); }
.bora-weather__look { display: grid; gap: 4px 20px; }
.bora-weather__look label { color: var(--_muted); font-size: 14px; }
.bora-weather__look p { min-height: 25px; font-size: 15px; }
.bora-weather__look p b { margin-inline-end: 8px; font-weight: 500; }
.bora-weather__look input { width: 100%; height: 28px; margin: 0; border-radius: 10px; background: none; appearance: none; cursor: grab; }
.bora-weather__look input:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-weather__look input::-webkit-slider-runnable-track { height: 6px; border-radius: 3px; background: color-mix(in oklab, var(--_ink) 13%, transparent); }
.bora-weather__look input::-moz-range-track { height: 6px; border-radius: 3px; background: color-mix(in oklab, var(--_ink) 13%, transparent); }
.bora-weather__look input::-webkit-slider-thumb { width: 22px; height: 22px; margin-top: -8px; border-radius: 12px 4px 12px 4px; background: var(--_primary); appearance: none; }
.bora-weather__look input::-moz-range-thumb { width: 22px; height: 22px; border: 0; border-radius: 12px 4px 12px 4px; background: var(--_primary); }
.bora-weather__record ul { margin-top: 12px; }
.bora-weather__record li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 0 14px; padding: 12px 0 8px; border-top: 1px solid var(--_edge); }
.bora-weather__name { display: flex; align-items: center; gap: 12px; min-width: 0; }
.bora-weather__name b { font-weight: 500; }
.bora-weather__state { color: var(--_success); font-size: 14px; }
.bora-weather__state[data-state="slow"] { color: var(--_warning); }
.bora-weather__state[data-state="down"] { color: var(--_danger); font-weight: 500; }
.bora-weather__wind { position: relative; grid-column: 1 / -1; height: 48px; }
.bora-weather__wind::after { content: ""; position: absolute; inset-block: 2px; left: calc(var(--day) * 100%); width: 1.5px; background: var(--_primary); transition: left 160ms var(--_ease); }
.bora-weather__wind svg { display: block; width: 100%; height: 100%; overflow: visible; }
.bora-weather__wind path { stroke: color-mix(in oklab, var(--_ink) 34%, transparent); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
.bora-weather__wind path + path { stroke: var(--_gust); stroke-width: 2.6; stroke-linecap: round; }
.bora-weather__up { grid-column: 1 / -1; color: var(--_muted); font-size: 14px; font-variant-numeric: tabular-nums; }
.bora-weather__incidents { display: grid; gap: 20px; margin-top: clamp(48px, 6cqw, 84px) !important; }
.bora-weather h2 { font-size: clamp(26px, 3.4cqw, 38px); font-weight: 500; line-height: 1.1; letter-spacing: -0.04em; }
.bora-weather h3 { font-size: 20px; font-weight: 500; line-height: 26px; letter-spacing: -0.025em; }
.bora-weather__incidents > ol { display: grid; gap: 36px; }
.bora-weather__incidents > ol > li > p { color: var(--_muted); font-size: 14px; }
.bora-weather__incidents ol ol { margin-top: 12px; border-top: 1px solid var(--_edge); }
.bora-weather__incidents ol ol li { display: grid; grid-template-columns: 60px minmax(0, 1fr); padding: 12px 0; border-bottom: 1px solid var(--_edge); }
.bora-weather__incidents time { color: var(--_muted); font-variant-numeric: tabular-nums; }
.bora-weather footer { margin-top: clamp(56px, 7cqw, 96px); padding: 22px clamp(20px, 5cqw, 56px); border-top: 1px solid var(--_edge); color: var(--_muted); font-size: 13px; }
@container (min-width: 820px) {
  .bora-weather__hero { grid-template-columns: minmax(0, 6fr) minmax(0, 5fr); }
  .bora-weather__look { grid-template-columns: 250px minmax(0, 1fr) 96px; align-items: center; }
  .bora-weather__look p { grid-column: 2 / -1; }
  .bora-weather__record li { grid-template-columns: 150px 86px minmax(0, 1fr) 96px; padding: 4px 0; }
  .bora-weather__record li { column-gap: 14px; }
  .bora-weather__look { column-gap: 14px; }
  .bora-weather__wind, .bora-weather__up { grid-column: auto; }
  .bora-weather__up { text-align: end; }
  .bora-weather__incidents { grid-template-columns: minmax(0, 4fr) minmax(0, 7fr); }
}
@keyframes bora-weather-float { 0%, 100% { transform: rotate(-3deg); } 50% { transform: translateY(-9px) rotate(3deg); } }
@media (prefers-reduced-motion: reduce) { .bora-weather * { animation: none !important; transition: none !important; } }
`;
