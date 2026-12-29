"use client";

import { useId, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { AiLogo, type AiBrand } from "./ai-logo";
import { DeskFrame, type DeskFrameProps } from "./desk-frame";
import { RollingNumber } from "./rolling-number";
import { SegmentedControl } from "./segmented-control";
import { feel } from "./touch-feel";

export type UsagePeriod = {
  id: string;
  label: string;
  agents: { brand: AiBrand; name: string; tokens: number }[];
  models: { brand: AiBrand; name: string; tokens: number }[];
};
export type UsageProfileScreenProps = {
  frame: Omit<DeskFrameProps, "children">;
  person: { name: string; handle: string; photo?: ReactNode; note?: ReactNode };
  /** Tokens of each day, the oldest first. A year fits best. */
  days: number[];
  /** The last of those days, as 2026-12-14. */
  until: string;
  periods: UsagePeriod[];
  /** Two or three facts that only you know. */
  facts?: { label: string; value: string }[];
};

const short = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);

/** A person drawn in pixels: the more they worked lately, the brighter the ring. */
function Halo({ name, photo, days }: { name: string; photo?: ReactNode; days: number[] }) {
  const last = days.slice(-120), top = Math.max(...last, 1), N = 27, mid = (N - 1) / 2, cells: { x: number; y: number; on: number; k: number }[] = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const far = Math.hypot(x - mid, y - mid); if (far < 7.6 || far > 13.6) continue;
    const turn = (Math.atan2(y - mid, x - mid) / Math.PI + 1) / 2, day = last[Math.floor(turn * (last.length - 1))] / top, grain = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1, on = (0.62 + day * 1.1) * (1 - (far - 7.6) / 6.6) - grain * 0.4;
    if (on > 0.05) cells.push({ x, y, on: Math.min(1, on), k: grain });
  }
  const words = name.split(" ");
  return <div className="bora-yearly__halo" aria-hidden="true"><svg viewBox={`0 0 ${N} ${N}`}>{cells.map((cell) => <rect key={`${cell.x} ${cell.y}`} x={cell.x + 0.09} y={cell.y + 0.09} width=".82" height=".82" rx=".17" style={{ "--on": cell.on, "--k": cell.k } as CSSProperties} />)}</svg><span>{photo ?? `${words[0][0]}${words.at(-1)![0]}`}</span></div>;
}

/** What somebody did with their agents this year. The same days as a grid, as weeks, or as one line that only goes up. */
export function UsageProfileScreen({ frame, person, days, until, periods, facts = [] }: UsageProfileScreenProps) {
  const id = useId().replace(/\W/g, ""), [view, setView] = useState<"daily" | "weekly" | "total">("daily"), [when, setWhen] = useState(periods[0].id), [over, setOver] = useState<number>();
  const end = Date.parse(`${until}T00:00:00Z`), date = (i: number) => new Date(end - (days.length - 1 - i) * 864e5), say = (i: number, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) => date(i).toLocaleDateString("en-US", { timeZone: "UTC", ...opts });
  const lead = (date(0).getUTCDay() + 6) % 7, cols = Math.ceil((days.length + lead) / 7);
  const sum = useMemo(() => { let run = 0, streak = 0, long = 0, now = 0; const total = days.map((n) => (run += n)); days.forEach((n) => { streak = n ? streak + 1 : 0; long = Math.max(long, streak); }); now = streak; return { total, all: run, long, now, best: days.indexOf(Math.max(...days)), sorted: days.filter(Boolean).sort((a, b) => a - b) }; }, [days]);
  const weeks = useMemo(() => Array.from({ length: cols }, (_, w) => days.slice(Math.max(0, w * 7 - lead), (w + 1) * 7 - lead).reduce((a, b) => a + b, 0)), [days, cols, lead]);
  // Steps by rank, so one huge day doesn't turn the rest of the year gray
  const step = (n: number) => (n ? 1 + Math.min(3, Math.floor((sum.sorted.findIndex((one) => one >= n) / sum.sorted.length) * 4)) : 0);
  const months = Array.from({ length: cols }, (_, w) => { const i = Math.max(0, w * 7 - lead); return i < days.length && date(i).getUTCDate() <= 7 && w < cols - 1 ? { w, label: say(i, { month: "short" }) } : null; }).filter((one) => one !== null);
  const period = periods.find((one) => one.id === when)!, line = sum.total.filter((_, i) => i % 7 === 6 || i === days.length - 1).map((n, i, list) => [(i / (list.length - 1)) * 1000, 118 - (n / sum.all) * 112]);
  const told = over === undefined ? "" : view === "daily" ? `${say(over)}: ${days[over] ? `${short(days[over])} tokens` : "a day off"}` : view === "weekly" ? `Week of ${say(Math.max(0, over * 7 - lead))}: ${short(weeks[over])}` : `By ${say(over)}: ${short(sum.total[over])}`;
  const Uses = ({ title, list }: { title: string; list: UsagePeriod["agents"] }) => { const all = list.reduce((n, one) => n + one.tokens, 0); return <section className="bora-desk__card" aria-label={title}><header><h3>{title}</h3><span>{short(all)} tokens</span></header><ul className="bora-yearly__uses">{list.map((one) => <li key={one.name}><span><AiLogo brand={one.brand} size={19} label={null} /></span><p><strong>{one.name}</strong><small>{short(one.tokens)}</small><b>{Math.round((one.tokens / all) * 100)}%</b></p><i><b style={{ width: `${(one.tokens / Math.max(...list.map((x) => x.tokens))) * 100}%` }} /></i></li>)}</ul></section>; };
  return (
    <DeskFrame {...frame}>
      <style href="bora-usage-profile-screen" precedence="default">
        {css}
      </style>
      <div className="bora-yearly">
        <div className="bora-yearly__who"><Halo name={person.name} photo={person.photo} days={days} /><div><h3>{person.name}</h3><p>{person.handle}</p>{person.note && <p>{person.note}</p>}</div>
          <dl><div><dt>This year</dt><dd><RollingNumber value={sum.all} format={{ notation: "compact", maximumFractionDigits: 2 }} /></dd></div><div><dt>Best day</dt><dd>{short(days[sum.best])}</dd><dd>{say(sum.best)}</dd></div><div><dt>In a row</dt><dd>{sum.now} days</dd><dd>{sum.now === sum.long ? "Your longest" : `${sum.long} at most`}</dd></div>{facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl></div>
        <section className="bora-desk__card" aria-label="Activity"><header><h3>Activity</h3><span aria-live="polite">{told || `${days.filter(Boolean).length} days with an agent`}</span><SegmentedControl label="See it" value={view} onChange={(next) => { feel("tick"); setOver(undefined); setView(next); }} options={[{ value: "daily", label: "By day" }, { value: "weekly", label: "By week" }, { value: "total", label: "In all" }]} /></header>
          <div className="bora-yearly__scroll" tabIndex={0} role="img" aria-label={`${short(sum.all)} tokens in ${days.filter(Boolean).length} days. The best was ${say(sum.best)}.`} onPointerLeave={() => setOver(undefined)} onPointerMove={(event) => { const box = event.currentTarget.firstElementChild!.getBoundingClientRect(), x = Math.floor(((event.clientX - box.left) / box.width) * cols), y = Math.floor(((event.clientY - box.top) / box.height) * 7), i = view === "daily" ? x * 7 + y - lead : view === "weekly" ? x : Math.floor(((event.clientX - box.left) / box.width) * days.length); setOver(i >= 0 && i < (view === "weekly" ? cols : days.length) && y >= 0 && y < 7 ? i : undefined); }}>
            <div key={view} className="bora-yearly__view" data-view={view} style={{ "--cols": cols } as CSSProperties}>
              {view === "daily" ? days.map((n, i) => <i key={i} data-step={step(n)} data-over={i === over || undefined} style={{ gridColumn: Math.floor((i + lead) / 7) + 1, gridRow: ((i + lead) % 7) + 1, "--d": `${Math.floor((i + lead) / 7) * 9}ms` } as CSSProperties} />)
                : view === "weekly" ? weeks.map((n, i) => <i key={i} data-over={i === over || undefined} style={{ height: `${Math.max(2, (n / Math.max(...weeks)) * 100)}%`, "--d": `${i * 9}ms` } as CSSProperties} />)
                : <><svg viewBox="0 0 1000 120" preserveAspectRatio="none"><defs><linearGradient id={id} x2="0" y2="1"><stop stopColor="var(--_accent)" stopOpacity=".42" /><stop offset="1" stopColor="var(--_accent)" stopOpacity="0" /></linearGradient></defs><path d={`M0 120${line.map(([x, y]) => `L${x} ${y}`).join("")}V120Z`} fill={`url(#${id})`} /><path pathLength="1" d={`M${line.map((p) => p.join(" ")).join("L")}`} /></svg>{over !== undefined && <b style={{ left: `${(over / (days.length - 1)) * 100}%`, top: `${((118 - (sum.total[over] / sum.all) * 112) / 120) * 100}%` }} />}</>}
            </div>
            <p className="bora-yearly__months" aria-hidden="true">{months.map((one) => <span key={one.w} style={{ left: `${(one.w / cols) * 100}%` }}>{one.label}</span>)}</p>
          </div></section>
        <div className="bora-yearly__period"><h3>Who did the work</h3><SegmentedControl label="Period" value={when} onChange={(next) => { feel("tick"); setWhen(next); }} options={periods.map((one) => ({ value: one.id, label: one.label }))} /></div>
        <div className="bora-yearly__two"><Uses title="Agents" list={period.agents} /><Uses title="Models" list={period.models} /></div>
      </div>
    </DeskFrame>
  );
}

const css = `
.bora-yearly { display: grid; gap: 15px; padding: 2px 22px 20px; }
.bora-yearly__who { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 20px; }
.bora-yearly__halo { position: relative; width: 152px; margin: -8px 0 -8px -12px; } .bora-yearly__halo svg { display: block; } .bora-yearly__halo rect { fill: var(--_accent); opacity: var(--on); animation: bora-yearly-wink calc(2.6s + var(--k) * 4s) calc(var(--k) * -6s) ease-in-out infinite alternate; }
.bora-yearly__halo > span { position: absolute; inset: 24%; display: grid; place-items: center; overflow: hidden; border-radius: 50%; background: linear-gradient(160deg, color-mix(in srgb, var(--_accent) 34%, #29211d), #17130f); color: #f4ece2; font-size: 27px; font-weight: 520; letter-spacing: -0.04em; box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.18); } .bora-yearly__halo img { width: 100%; height: 100%; object-fit: cover; }
.bora-yearly__who h3 { font-size: 25px; letter-spacing: -0.035em; line-height: 32px; } .bora-yearly__who > div > p { color: var(--_muted); }
.bora-yearly__who dl { display: flex; margin-left: auto; } .bora-yearly__who dl > div { padding: 0 22px; } .bora-yearly__who dl > div + div { border-left: 1px solid var(--_hair); } .bora-yearly__who :is(dt, dd) { color: var(--_muted); } .bora-yearly__who dt + dd { color: var(--_ink); font-size: 23px; font-weight: 540; letter-spacing: -0.035em; line-height: 31px; }
.bora-yearly__scroll { overflow: auto hidden; scrollbar-width: none; border-radius: 6px; } .bora-yearly__view { min-width: 680px; height: 136px; }
.bora-yearly__view[data-view="daily"] { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); grid-template-rows: repeat(7, minmax(0, 1fr)); gap: 3px; } .bora-yearly__view[data-view="daily"] i { border-radius: 4px; background: color-mix(in srgb, var(--_ink) 6.5%, transparent); animation: bora-yearly-pop 520ms var(--d) var(--_ease) backwards; }
.bora-yearly__view i[data-step="1"] { background: color-mix(in srgb, var(--_accent) 27%, var(--_surface)) !important; } .bora-yearly__view i[data-step="2"] { background: color-mix(in srgb, var(--_accent) 50%, var(--_surface)) !important; } .bora-yearly__view i[data-step="3"] { background: color-mix(in srgb, var(--_accent) 76%, var(--_surface)) !important; } .bora-yearly__view i[data-step="4"] { background: color-mix(in srgb, var(--_accent) 92%, #fff) !important; } .bora-yearly__view[data-view="daily"] i[data-over] { box-shadow: 0 0 0 1.5px var(--_surface), 0 0 0 3px var(--_ink); }
.bora-yearly__view[data-view="weekly"] { display: flex; align-items: flex-end; gap: 4px; } .bora-yearly__view[data-view="weekly"] i { flex: 1; border-radius: 4px 4px 1px 1px; background: linear-gradient(var(--_accent), color-mix(in srgb, var(--_accent) 42%, var(--_surface))); transform-origin: 50% 100%; animation: bora-yearly-grow 700ms var(--d) var(--_ease) backwards; transition: opacity 200ms; } .bora-yearly__view:has(i[data-over])[data-view="weekly"] i:not([data-over]) { opacity: 0.4; }
.bora-yearly__view[data-view="total"] { position: relative; } .bora-yearly__view svg { display: block; width: 100%; height: 100%; } .bora-yearly__view svg > path:last-child { fill: none; stroke: var(--_accent); stroke-width: 2.5; vector-effect: non-scaling-stroke; } .bora-yearly__view svg > path { animation: bora-yearly-wipe 1100ms var(--_ease) backwards; } .bora-yearly__view > b { position: absolute; width: 11px; height: 11px; margin: -5.5px; border-radius: 50%; background: var(--_ink); box-shadow: 0 0 0 4px var(--_surface); }
.bora-yearly__months { position: relative; min-width: 680px; height: 24px; color: var(--_muted); font-size: 12px; } .bora-yearly__months span { position: absolute; top: 7px; }
.bora-yearly__period { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 3px; } .bora-yearly__two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.bora-yearly__uses { display: grid; gap: 13px; } .bora-yearly__uses li { display: grid; grid-template-columns: 36px minmax(0, 1fr); align-items: center; gap: 0 12px; } .bora-yearly__uses li > span { display: grid; place-items: center; grid-row: span 2; width: 36px; height: 36px; border-radius: 11px; background: var(--_subtle); } .bora-yearly__uses p { display: flex; gap: 9px; } .bora-yearly__uses small { flex: 1; color: var(--_muted); font-size: inherit; } .bora-yearly__uses p b { font-weight: 500; } .bora-yearly__uses i { height: 4px; border-radius: 2px; background: var(--_hair); } .bora-yearly__uses i b { display: block; height: 100%; border-radius: 2px; background: var(--_accent); transition: width 800ms var(--_ease); }
@keyframes bora-yearly-wink { from { opacity: calc(var(--on) * 0.38); } } @keyframes bora-yearly-pop { from { opacity: 0; transform: scale(0.3); } } @keyframes bora-yearly-grow { from { transform: scaleY(0); } } @keyframes bora-yearly-wipe { from { clip-path: inset(-5px 100% 0 0); } to { clip-path: inset(-5px 0 0 0); } }
@container (max-width: 480px) { .bora-yearly__period { display: grid; } }
@container (max-width: 760px) { .bora-yearly { padding: 2px 12px 14px; } .bora-yearly__halo { width: 116px; } .bora-yearly__who dl { flex-wrap: wrap; gap: 12px 0; width: 100%; margin: 6px 0; } .bora-yearly__who dl > div { flex: 1 0 40%; padding: 0 12px; } .bora-yearly__who dl > div:nth-child(odd) { border-left: 0; } .bora-yearly__two { grid-template-columns: minmax(0, 1fr); } .bora-yearly__halo > span { font-size: 21px; } }
@media (prefers-reduced-motion: reduce) { .bora-yearly * { transition: none !important; animation: none !important; } }
`;
