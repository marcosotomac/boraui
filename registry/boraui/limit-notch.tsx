"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type AgentLimit = {
  /** Like "5h limit" or "Weekly limit". */
  label: string;
  /** How much is spent, from 0 to 100. */
  used: number;
  /** How much of its time has gone by, from 0 to 100. Draws the tick, and tells if you are ahead of it. */
  passed?: number;
  /** Like "3h 29m". */
  resets?: string;
};

export type LimitAgent = {
  id: string;
  name: string;
  plan?: string;
  logo: ReactNode;
  /** The first one is the ring and the number. The second one is the thin ring inside. */
  limits: AgentLimit[];
  facts?: { label: string; value: string }[];
  /** Tokens per day, the last one is today. */
  days?: number[];
};

export type LimitNotchProps = {
  /** Between one and six. */
  agents: LimitAgent[];
  /** The edge it grows from. */
  side?: "right" | "left";
  /** The one that starts open. */
  defaultOpen?: string;
  label?: string;
  className?: string;
};

const DAYS = 30;
const clamp = (v: number) => Math.min(100, Math.max(0, v || 0));
const percent = (v: number) => `${v < 10 && v % 1 ? v.toFixed(1) : Math.round(v)}%`;
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumSignificantDigits: 3 });

/** A number that travels to its next value instead of jumping. */
function useTravel(value: number) {
  const [shown, setShown] = useState(value);
  const last = useRef(value);
  useEffect(() => {
    const from = last.current;
    if (from === value) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { last.current = value; setShown(value); return; }
    const start = performance.now();
    let request = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - start) / 620);
      last.current = from + (value - from) * (1 - (1 - t) ** 4);
      setShown(last.current);
      if (t < 1) request = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(request);
  }, [value]);
  return shown;
}

function Travel({ value, format }: { value: number; format: (value: number) => string }) {
  const shown = useTravel(value);
  return <>{format(shown)}</>;
}

/** What is left of every AI you pay for, in a tab on the edge. The card never closes between one and the next: it glides over and its figures turn into the new ones. */
export function LimitNotch({ agents, side = "right", defaultOpen, label = "AI limits", className }: LimitNotchProps) {
  const root = useRef<HTMLDivElement>(null);
  const inside = useRef<HTMLDivElement>(null);
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [last, setLast] = useState(defaultOpen ?? agents[0]?.id);
  const [at, setAt] = useState({ top: 0, tip: 0, height: 0 });
  const [moved, setMoved] = useState(false);
  const [day, setDay] = useState<number>();
  const pinned = useRef(false);
  const away = useRef<ReturnType<typeof setTimeout>>(undefined);

  const agent = agents.find((one) => one.id === (open ?? last)) ?? agents[0];

  useLayoutEffect(() => {
    const box = root.current!, card = inside.current;
    if (!card) return;
    const place = () => {
      const ring = box.querySelector<HTMLElement>("[data-current] > span");
      if (!ring) return;
      const middle = ring.getBoundingClientRect().top - box.getBoundingClientRect().top + ring.offsetHeight / 2;
      const height = card.offsetHeight, top = Math.max(0, Math.min(box.offsetHeight - height, middle - height * 0.5));
      setAt({ top, tip: Math.min(height - 40, Math.max(40, middle - top)), height });
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(card);
    watch.observe(box);
    return () => watch.disconnect();
  }, [agent?.id]);
  // It takes its place before it learns to glide
  useEffect(() => { const wait = setTimeout(() => setMoved(!!open), open ? 60 : 320); return () => clearTimeout(wait); }, [open]);
  useEffect(() => () => clearTimeout(away.current), []);

  function show(next: string) { clearTimeout(away.current); setOpen(next); setLast(next); setDay(undefined); }
  function leave() { if (pinned.current) return; clearTimeout(away.current); away.current = setTimeout(() => setOpen(undefined), 260); }
  function shut() { pinned.current = false; clearTimeout(away.current); setOpen(undefined); }

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) shut(); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  if (!agent) return null;
  const days = agent.days ? [...Array(Math.max(0, DAYS - agent.days.length)).fill(0), ...agent.days.slice(-DAYS)] as number[] : undefined;
  const most = Math.max(1, ...(days ?? []));
  const picked = day === undefined ? DAYS - 1 : day, ago = DAYS - 1 - picked;

  return (
    <>
      <style href="bora-limit-notch" precedence="default">
        {css}
      </style>
      <div ref={root} role="group" aria-label={label} className={className ? `bora-notch ${className}` : "bora-notch"} data-side={side} data-open={!!open || undefined} data-moved={moved || undefined}
        onPointerLeave={(event) => event.pointerType !== "touch" && leave()} onPointerEnter={() => clearTimeout(away.current)}
        onKeyDown={(event) => { if (event.key === "Escape" && open) { event.stopPropagation(); shut(); } }}
        onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) shut(); }}>
        <div id={`${id}card`} className="bora-notch__card" role="group" aria-label={`${agent.name} usage`} inert={!open} style={{ top: at.top, height: at.height || undefined, "--tip": `${at.tip}px` } as CSSProperties}>
          <svg className="bora-notch__tip" viewBox="0 0 34 60" width="34" height="60" aria-hidden="true"><path d="M0 0C1 17 9 23 32 28.5Q35 30 32 31.5C9 37 1 43 0 60Z" /></svg>
          <div className="bora-notch__clip">
            <div ref={inside} className="bora-notch__inside">
              <div className="bora-notch__head" key={agent.id}>
                <span aria-hidden="true">{agent.logo}</span>
                <strong>{agent.name}</strong>
                {agent.plan && <small>{agent.plan}</small>}
              </div>
              {agent.limits.map((limit, i) => {
                const used = clamp(limit.used), spare = limit.passed === undefined ? undefined : clamp(limit.passed) - used;
                return (
                  <div className="bora-notch__limit" key={i}>
                    <p><b>{limit.label}</b>{limit.resets && <span key={limit.resets}>Resets in {limit.resets}</span>}</p>
                    <div className="bora-notch__track" role="meter" aria-label={limit.label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={used} data-over={(spare ?? 0) < 0 || undefined}>
                      <i style={{ width: `${used}%` }} />
                      {limit.passed !== undefined && <u style={{ left: `${clamp(limit.passed)}%` }} />}
                    </div>
                    <p className="bora-notch__left"><span><Travel value={used} format={percent} /> used</span><span><Travel value={100 - used} format={percent} /> left</span>{spare !== undefined && Math.abs(spare) >= 0.1 && <span data-over={spare < 0 || undefined}><Travel value={Math.abs(spare)} format={percent} /> {spare < 0 ? "over pace" : "in reserve"}</span>}</p>
                  </div>
                );
              })}
              {agent.facts && <dl>{agent.facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd key={fact.value}>{fact.value}</dd></div>)}</dl>}
              {days && (
                <div className="bora-notch__days" onPointerLeave={() => setDay(undefined)}>
                  <p><b>{ago === 0 ? "Today" : ago === 1 ? "Yesterday" : `${ago} days ago`}</b><span><Travel value={days[picked]} format={(v) => compact.format(Math.round(v))} /></span></p>
                  <p><b>Last {DAYS} days</b><span><Travel value={days.reduce((sum, one) => sum + one, 0)} format={(v) => compact.format(Math.round(v))} /></span></p>
                  <div role="img" aria-label={`Tokens per day. The most in a day was ${compact.format(most)}.`} data-day={day !== undefined || undefined}
                    onPointerMove={(event) => { const area = event.currentTarget.getBoundingClientRect(); setDay(Math.min(DAYS - 1, Math.max(0, Math.floor(((event.clientX - area.left) / area.width) * DAYS)))); }}>
                    {days.map((one, i) => <i key={i} data-on={i === picked || undefined} style={{ transitionDelay: `${i * 9}ms` }}><s style={{ height: `${Math.max(2, (one / most) * 100)}%`, transitionDelay: `${i * 9}ms` }} /></i>)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <ul className="bora-notch__tab">
          {agents.map((one) => {
            const used = clamp(one.limits[0]?.used), inner = one.limits[1], passed = one.limits[0]?.passed;
            return (
              <li key={one.id}>
                <button type="button" aria-expanded={open === one.id} aria-controls={`${id}card`} aria-label={`${percent(used)}, ${one.name}`} data-current={one === agent || undefined}
                  onPointerEnter={(event) => event.pointerType !== "touch" && show(one.id)} onFocus={(event) => event.currentTarget.matches(":focus-visible") && show(one.id)}
                  onClick={() => { if (pinned.current && open === one.id) shut(); else { pinned.current = true; show(one.id); } }}>
                  <span aria-hidden="true">
                    <svg viewBox="0 0 52 52">
                      <circle cx="26" cy="26" r="22" />
                      <circle cx="26" cy="26" r="22" pathLength="100" data-used="" data-over={(passed ?? 100) < used || undefined} style={{ strokeDasharray: `${used} 100`, opacity: used ? 1 : 0 }} />
                      {inner && <circle cx="26" cy="26" r="16.5" pathLength="100" data-inner="" style={{ strokeDasharray: `${clamp(inner.used)} 100`, opacity: inner.used ? 1 : 0 }} />}
                      {passed !== undefined && <path d="M26 1.5v5" style={{ transform: `rotate(${clamp(passed) * 3.6}deg)` }} />}
                    </svg>
                    {one.logo}
                  </span>
                  <Travel value={used} format={percent} />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

const css = `
.bora-notch {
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
:where(.dark, [data-theme="dark"]) .bora-notch {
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
.bora-notch { --_ground: #191817; --_text: #f4f0e6; --_dim: #aaa59b; --_rail: #3d3a37; --_spent: #e2a043; --_beyond: #ee7a5c; position: relative; display: flex; align-items: center; justify-content: flex-end; box-sizing: border-box; width: 100%; min-height: 560px; color: var(--_text); font-size: 14px; line-height: 1.4; container-type: inline-size; }
.bora-notch[data-side="left"] { flex-direction: row-reverse; }
.bora-notch__tab { position: relative; z-index: 1; display: grid; gap: 6px; flex: none; margin: 34px 0; padding: 14px 8px 14px 10px; border-radius: 30px 0 0 30px; background: var(--_ground); list-style: none; }
.bora-notch__tab::before, .bora-notch__tab::after { content: ""; position: absolute; right: 0; width: 34px; height: 34px; background: radial-gradient(circle at 0 0, transparent 33.5px, var(--_ground) 34px); pointer-events: none; }
.bora-notch__tab::before { bottom: calc(100% - 0.5px); }
.bora-notch__tab::after { top: calc(100% - 0.5px); transform: scaleY(-1); }
[data-side="left"] > .bora-notch__tab { padding: 14px 10px 14px 8px; border-radius: 0 30px 30px 0; }
[data-side="left"] > .bora-notch__tab::before { right: auto; left: 0; transform: scaleX(-1); }
[data-side="left"] > .bora-notch__tab::after { right: auto; left: 0; transform: scale(-1); }
.bora-notch__tab button { display: grid; justify-items: center; gap: 6px; width: 68px; padding: 8px 0; border: 0; border-radius: 20px; background: none; color: var(--_dim); font: inherit; font-size: 13.5px; font-variant-numeric: tabular-nums; font-weight: 600; cursor: pointer; transition: color 260ms; }
.bora-notch__tab button:hover, .bora-notch[data-open] button[data-current] { color: var(--_text); }
.bora-notch button:focus-visible { outline: 2px solid var(--_spent); outline-offset: -2px; }
.bora-notch__tab button > span { position: relative; display: grid; place-items: center; width: 52px; height: 52px; transition: scale 520ms cubic-bezier(0.34, 1.5, 0.5, 1); }
.bora-notch[data-open] button[data-current] > span { scale: 1.1; }
.bora-notch__tab button:active > span { scale: 0.96; }
.bora-notch__tab button > span > svg:first-child { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.bora-notch__tab button > span > :last-child { width: 20px; height: 20px; }
.bora-notch__tab circle { fill: none; stroke: var(--_rail); stroke-width: 4.5; }
.bora-notch__tab circle[data-used] { stroke: var(--_spent); stroke-linecap: round; transform: rotate(-90deg); transform-origin: 50% 50%; transition: stroke-dasharray 900ms var(--_ease), stroke 400ms, opacity 300ms; }
.bora-notch__tab circle[data-over] { stroke: var(--_beyond); }
.bora-notch__tab circle[data-inner] { stroke: var(--_text); stroke-width: 2; stroke-linecap: round; transform: rotate(-90deg); transform-origin: 50% 50%; transition: stroke-dasharray 900ms var(--_ease); }
.bora-notch__tab span > svg:first-child > path { fill: none; stroke: var(--_text); stroke-width: 1.8; stroke-linecap: round; transform-origin: 26px 26px; transition: transform 900ms var(--_ease); }
.bora-notch__card { position: absolute; right: 124px; width: min(326px, 100cqw - 136px); border-radius: 26px; background: var(--_ground); box-shadow: 0 30px 60px -24px rgb(0 0 0 / 0.5); opacity: 0; transform: translateX(22px) scale(0.94); transform-origin: calc(100% + 34px) var(--tip); visibility: hidden; transition: opacity 200ms, transform 320ms var(--_ease), visibility 0s 320ms; }
[data-side="left"] > .bora-notch__card { right: auto; left: 124px; transform: translateX(-22px) scale(0.94); transform-origin: -34px var(--tip); }
.bora-notch[data-open] > .bora-notch__card { opacity: 1; transform: none; visibility: visible; transition: opacity 240ms, transform 560ms cubic-bezier(0.2, 1.25, 0.4, 1); }
.bora-notch[data-open][data-moved] > .bora-notch__card { transition: opacity 240ms, transform 560ms cubic-bezier(0.2, 1.25, 0.4, 1), top 620ms var(--_ease), height 620ms var(--_ease); }
.bora-notch__card::after { content: ""; position: absolute; inset: 0 -60px 0 100%; }
[data-side="left"] > .bora-notch__card::after { inset: 0 100% 0 -60px; }
.bora-notch__tip { position: absolute; top: -30px; left: calc(100% - 1px); fill: var(--_ground); transform: translateY(var(--tip)); }
[data-side="left"] .bora-notch__tip { left: auto; right: calc(100% - 1px); transform: translateY(var(--tip)) scaleX(-1); }
.bora-notch[data-moved] .bora-notch__tip { transition: transform 620ms var(--_ease); }
.bora-notch__clip { height: 100%; overflow: clip; border-radius: inherit; }
.bora-notch__inside { display: grid; gap: 14px; padding: 20px; }
.bora-notch__inside p { display: flex; justify-content: space-between; gap: 12px; margin: 0; }
.bora-notch__inside b { font-weight: 550; }
.bora-notch__inside p > span, .bora-notch__inside dd { color: var(--_dim); font-variant-numeric: tabular-nums; }
.bora-notch__head { display: grid; grid-template-columns: 30px 1fr; column-gap: 12px; align-items: center; min-height: 42px; animation: bora-notch-in 460ms var(--_ease); }
.bora-notch__head > span { display: grid; place-items: center; grid-row: 1 / span 2; }
.bora-notch__head > span > * { width: 28px; height: 28px; }
.bora-notch__head > strong { font-size: 17px; font-weight: 600; letter-spacing: -0.015em; line-height: 1.25; }
.bora-notch__head > strong:last-child { grid-row: 1 / span 2; }
.bora-notch__head > small { color: var(--_dim); font-size: 13px; }
.bora-notch__limit { display: grid; gap: 7px; }
.bora-notch__limit > p > span, .bora-notch__inside dd { animation: bora-notch-in 460ms var(--_ease); }
.bora-notch__track { position: relative; height: 6px; border-radius: 6px; background: var(--_rail); }
.bora-notch__track > i { position: absolute; inset: 0 auto 0 0; min-width: 3px; border-radius: 6px; background: var(--_spent); transition: width 720ms var(--_ease), background-color 400ms; }
.bora-notch__track[data-over] > i { background: var(--_beyond); }
.bora-notch__track > u { position: absolute; top: -4px; width: 2px; height: 14px; margin-left: -1px; border-radius: 2px; background: var(--_text); box-shadow: 0 0 0 2px var(--_ground); transition: left 720ms var(--_ease); }
.bora-notch__inside .bora-notch__left { justify-content: flex-start; flex-wrap: wrap; gap: 2px 14px; font-size: 13px; }
.bora-notch__left > span:first-child { color: var(--_text); }
.bora-notch__left > span[data-over] { color: var(--_beyond); }
.bora-notch dl { display: grid; gap: 7px; margin: 0; padding-top: 14px; border-top: 1px solid var(--_rail); }
.bora-notch dl > div { display: flex; justify-content: space-between; gap: 12px; }
.bora-notch dt { font-weight: 550; }
.bora-notch dd { margin: 0; }
.bora-notch__days { display: grid; gap: 5px; padding-top: 14px; border-top: 1px solid var(--_rail); }
.bora-notch__days > div { display: flex; height: 66px; margin: 6px -1px 0; touch-action: pan-y; }
.bora-notch__days i { display: flex; align-items: flex-end; flex: 1; padding: 0 1px; }
.bora-notch__days s { width: 100%; border-radius: 2.5px 2.5px 1px 1px; background: #8d887f; transition: height 640ms var(--_ease), background-color 200ms; }
.bora-notch__days i[data-on] > s { background: var(--_spent); }
.bora-notch__days [data-day] > i > s { transition-delay: 0s !important; }
@keyframes bora-notch-in { from { opacity: 0; transform: translateY(6px); filter: blur(4px); } }
@container (max-width: 440px) { .bora-notch__card { right: 100px; width: calc(100cqw - 104px); } [data-side="left"] > .bora-notch__card { left: 100px; } .bora-notch__inside { padding: 16px; } .bora-notch__tab { padding-inline: 4px; } .bora-notch__tip { width: 22px; } }
@media (prefers-reduced-motion: reduce) { .bora-notch *, .bora-notch > .bora-notch__card { animation: none !important; transition: none !important; } }
`;
