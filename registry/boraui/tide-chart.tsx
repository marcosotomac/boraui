"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type TidePoint = {
  label: string;
  value: number;
  /** The same moment before: last year, last month. */
  before?: number;
  /** For points that haven't happened: the likely range around the value. */
  range?: [low: number, high: number];
};

export type TideChartProps = {
  /** What it measures: "Weekly revenue". */
  label: string;
  data: TidePoint[];
  /** Names of the two lines: "This year", "Last year". */
  names?: { now: string; before: string };
  /** Something worth saying about one point. */
  note?: { at: number; text: string };
  /** People choose a stretch of the chart and ask about it. Receives the first and last index. */
  onAsk?: (stretch: { from: number; to: number }) => void;
  /** Formats values in the axis and the tooltip. */
  format?: (value: number) => string;
  /** Plot height in pixels. */
  height?: number;
  className?: string;
};

/** A line against its past. Drag over the part you don't understand and ask about it. */
export function TideChart({ label, data, names = { now: "Now", before: "Before" }, note, onAsk, format = (value) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value), height = 210, className }: TideChartProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const plot = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number>();
  const [stretch, setStretch] = useState<[number, number]>();
  const [drawing, setDrawing] = useState(false);
  if (data.length < 2) return <p className={className}>Not enough data to draw {label.toLowerCase()}.</p>;

  const last = data.length - 1;
  const all = data.flatMap((item) => [item.value, item.before ?? item.value, ...(item.range ?? [])]);
  const [low, high, step] = scale(Math.min(...all), Math.max(...all));
  const x = (index: number) => (index / last) * 100;
  const y = (value: number) => 100 - ((value - low) / (high - low)) * 100;
  const hasBefore = data.some((item) => item.before !== undefined);
  const future = data.findIndex((item) => item.range);
  const now = curve(data.slice(0, future < 0 ? undefined : future).map((item, i) => [x(i), y(item.value)]));
  const before = curve(data.flatMap((item, i) => (item.before === undefined ? [] : [[x(i), y(item.before)]])));
  const start = Math.max(0, future - 1);
  const likely = future < 0 ? "" : curve(data.slice(start).map((item, i) => [x(start + i), y(item.value)]));
  const fan = future < 0 ? "" : `${curve(data.slice(start).map((item, i) => [x(start + i), y(item.range?.[1] ?? item.value)]))}L${curve(data.slice(start).map((item, i) => [x(start + i), y(item.range?.[0] ?? item.value)]).reverse()).slice(1)}Z`;
  const end = future < 0 ? last : start;
  const picked = stretch && ([...stretch].sort((a, b) => a - b) as [number, number]);
  const long = picked && picked[1] > picked[0];
  const current = active === undefined ? undefined : data[active];
  const ticks = Array.from({ length: Math.round((high - low) / step) + 1 }, (_, i) => low + i * step);
  const every = Math.max(1, Math.ceil(last / 5));

  const nearest = (event: PointerEvent) => { const rect = plot.current!.getBoundingClientRect(); return Math.min(last, Math.max(0, Math.round(((event.clientX - rect.left) / rect.width) * last))); };
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") { setStretch(undefined); setActive(undefined); return; }
    const at = active ?? (event.key === "ArrowLeft" ? last + 1 : -1);
    const next = { ArrowRight: Math.min(last, at + 1), ArrowLeft: Math.max(0, at - 1), Home: 0, End: last }[event.key];
    if (next === undefined || event.target !== event.currentTarget) return;
    event.preventDefault();
    setActive(next);
    setStretch(event.shiftKey && onAsk ? [stretch?.[0] ?? active ?? next, next] : undefined);
  }

  return (
    <>
      <style href="bora-tide-chart" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-tide ${className}` : "bora-tide"}>
        <figcaption>
          <b>{label}</b>
          {hasBefore && <span className="bora-tide__names"><span><i />{names.now}</span><span><i data-before="" />{names.before}</span></span>}
        </figcaption>
        <div className="bora-tide__frame" style={{ height }}>
          {ticks.map((tick) => <span key={tick} className="bora-tide__tick" style={{ top: `${y(tick)}%` }} aria-hidden="true"><span>{format(tick)}</span></span>)}
          <div
            ref={plot}
            className="bora-tide__plot"
            role="group"
            tabIndex={0}
            aria-label={`${label}. Use the arrow keys to read each point${onAsk ? ", with Shift to choose a stretch" : ""}.`}
            onKeyDown={onKeyDown}
            onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setActive(undefined); }}
            onPointerDown={(event) => { if (event.target instanceof Element && event.target.closest("button")) return; const at = nearest(event); setActive(at); if (onAsk) { setDrawing(true); event.currentTarget.setPointerCapture(event.pointerId); setStretch([at, at]); } }}
            onPointerMove={(event) => { const at = nearest(event); setActive(at); if (drawing) setStretch((old) => old && [old[0], at]); }}
            onPointerUp={() => { setDrawing(false); setStretch((old) => (old && old[0] !== old[1] ? old : undefined)); }}
            onPointerCancel={() => { setDrawing(false); setStretch(undefined); }}
            onPointerLeave={() => !drawing && setActive(undefined)}
          >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <defs><linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--_chart)" stopOpacity="0.2" /><stop offset="1" stopColor="var(--_chart)" stopOpacity="0" /></linearGradient></defs>
              {picked && <rect x={x(picked[0])} width={x(picked[1]) - x(picked[0])} y="0" height="100" className="bora-tide__stretch" />}
              <g className="bora-tide__rise">
                <path d={`${now}L${x(end)} 100L0 100Z`} fill={`url(#${id}w)`} />
                {fan && <path d={fan} className="bora-tide__fan" />}
                {hasBefore && <path d={before} className="bora-tide__before" />}
                {likely && <path d={likely} className="bora-tide__likely" />}
                <path d={now} className="bora-tide__now" />
              </g>
            </svg>
            {note && !long && active === undefined && <span className="bora-tide__note" style={{ left: `${x(note.at)}%`, top: `${y(data[note.at].value)}%` }} data-end={note.at > last / 2 || undefined}><i />{note.text}</span>}
            {current && active !== undefined && (
              <span className="bora-tide__cursor" aria-hidden="true" style={{ left: `${x(active)}%` }}>
                {current.before !== undefined && <i data-before="" style={{ top: `${y(current.before)}%` }} />}
                <i style={{ top: `${y(current.value)}%` }} />
                {!long && (
                  <span className="bora-tide__tip" data-end={active > last / 2 || undefined} style={{ top: `${Math.min(56, Math.max(4, y(current.value) - 12))}%` }}>
                    <b>{current.label}</b>
                    <span>{names.now}<strong>{format(current.value)}</strong></span>
                    {current.before !== undefined && <span>{names.before}<strong>{format(current.before)}</strong></span>}
                    {current.range && <span>Likely<strong>{format(current.range[0])} to {format(current.range[1])}</strong></span>}
                  </span>
                )}
              </span>
            )}
            {long && onAsk && !drawing && (
              <button type="button" className="bora-tide__ask" style={{ "--at": `${(x(picked[0]) + x(picked[1])) / 2}%` } as CSSProperties} onClick={() => { onAsk({ from: picked[0], to: picked[1] }); setStretch(undefined); }}>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.500 13.500V7.500a5 5 0 0 1 5-5h5a1 1 0 0 1 1 1v3a5 5 0 0 1-5 5H5ZM6 7.200c1.300-1 2.700 1 4 0" /></svg>
                Ask about {data[picked[0]].label} to {data[picked[1]].label}
              </button>
            )}
          </div>
        </div>
        <div className="bora-tide__labels" aria-hidden="true">{data.map((item, index) => index % every === 0 && last - index >= every / 2 || index === last ? <span key={index} style={{ left: `${x(index)}%` }}>{item.label}</span> : null)}</div>
        {onAsk && <p className="bora-tide__hint">Drag across the part you want to understand</p>}
        <span className="bora-tide__sr" role="status">{long ? `Chosen: ${data[picked[0]].label} to ${data[picked[1]].label}` : current ? `${current.label}: ${format(current.value)}${current.before === undefined ? "" : `, ${names.before} ${format(current.before)}`}` : ""}</span>
        <div className="bora-tide__sr">
          <table>
            <caption>{label}</caption>
            <thead><tr><th scope="col">When</th><th scope="col">{names.now}</th>{hasBefore && <th scope="col">{names.before}</th>}</tr></thead>
            <tbody>{data.map((item) => <tr key={item.label}><th scope="row">{item.label}</th><td>{format(item.value)}{item.range && `, likely ${format(item.range[0])} to ${format(item.range[1])}`}</td>{hasBefore && <td>{item.before === undefined ? "" : format(item.before)}</td>}</tr>)}</tbody>
          </table>
        </div>
      </figure>
    </>
  );
}

/** Round limits around the data. It only starts at zero when the data is close to it. */
function scale(min: number, max: number): [low: number, high: number, step: number] {
  const from = min >= 0 && min < max * 0.45 ? 0 : min;
  const raw = (max - from || Math.abs(max) || 1) / 3;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((size) => size * power >= raw * 0.999) ?? 10) * power;
  return [Math.floor(from / step) * step, Math.max(Math.floor(from / step) * step + step, Math.ceil(max / step) * step), step];
}

/** A soft line that never goes past its own points. */
function curve(points: number[][]) {
  return points.map(([px, py], i) => {
    if (!i) return `M${px} ${py}`;
    const [ax, ay] = points[i - 1];
    const slope = (k: number) => {
      const [a, b, c] = [points[k - 1], points[k], points[k + 1]];
      if (!a || !c) return 0;
      const [s1, s2] = [(b[1] - a[1]) / (b[0] - a[0]), (c[1] - b[1]) / (c[0] - b[0])];
      return s1 * s2 <= 0 ? 0 : (2 * s1 * s2) / (s1 + s2);
    };
    const reach = (px - ax) / 3;
    return `C${ax + reach} ${ay + slope(i - 1) * reach} ${px - reach} ${py - slope(i) * reach} ${px} ${py}`;
  }).join("");
}

const css = `
.bora-tide {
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
:where(.dark, [data-theme="dark"]) .bora-tide {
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
.bora-tide { position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
.bora-tide figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 14px; font-size: 13px; line-height: 19px; }
.bora-tide figcaption b { color: var(--_ink); font-weight: 550; }
.bora-tide__names { display: flex; gap: 14px; }
.bora-tide__names > span { display: flex; align-items: center; gap: 6px; }
.bora-tide__names i { width: 14px; height: 2px; border-radius: 2px; background: var(--_chart); }
.bora-tide__names i[data-before] { background: var(--_line); }
.bora-tide__frame { position: relative; margin-inline-start: 48px; }
.bora-tide__tick { position: absolute; inset-inline: 0; border-top: 1px solid var(--_edge); }
.bora-tide__tick span { position: absolute; right: 100%; padding-inline-end: 10px; translate: 0 -50%; white-space: nowrap; }
.bora-tide__plot { position: absolute; inset: 0; border-radius: 4px; cursor: crosshair; touch-action: pan-y; user-select: none; }
.bora-tide__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-tide__plot > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.bora-tide__plot > svg path { vector-effect: non-scaling-stroke; }
.bora-tide__now, .bora-tide__before, .bora-tide__likely { fill: none; stroke: var(--_chart); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.bora-tide__before { stroke: var(--_line); stroke-width: 1.500; }
.bora-tide__likely { stroke-dasharray: 1 6; stroke-width: 2.500; }
.bora-tide__fan { fill: var(--_chart); opacity: 0.12; }
.bora-tide__stretch { fill: var(--_chart); opacity: 0.12; }
.bora-tide__rise { transform-origin: 50% 100%; animation: bora-tide-rise 1000ms var(--_ease); }
.bora-tide__cursor { position: absolute; top: 0; bottom: 0; width: 0; border-left: 1px solid var(--_line); pointer-events: none; }
.bora-tide__cursor > i { position: absolute; left: -5.500px; width: 10px; height: 10px; margin-top: -5px; border-radius: 50%; background: var(--_chart); box-shadow: 0 0 0 2px var(--_surface); }
.bora-tide__cursor > i[data-before] { background: var(--_line); }
.bora-tide__tip { position: absolute; left: 14px; z-index: 1; display: grid; gap: 2px; min-width: 148px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); }
.bora-tide__tip[data-end] { right: 14px; left: auto; }
.bora-tide__tip b { color: var(--_ink); font-weight: 550; }
.bora-tide__tip > span { display: flex; justify-content: space-between; gap: 14px; white-space: nowrap; }
.bora-tide__tip strong { color: var(--_ink); font-weight: 500; }
.bora-tide__note { position: absolute; max-width: 150px; padding-inline-start: 12px; color: var(--_ink); font-size: 13px; line-height: 17px; pointer-events: none; transform: translateY(-50%); }
.bora-tide__note[data-end] { padding-inline: 0 12px; text-align: end; transform: translate(-100%, -50%); }
.bora-tide__note i { position: absolute; top: 50%; left: -5px; width: 10px; height: 10px; margin-top: -5px; border-radius: 50%; background: var(--_chart); box-shadow: 0 0 0 2px var(--_surface); }
.bora-tide__note[data-end] i { right: -5px; left: auto; }
.bora-tide__ask { position: absolute; bottom: 10px; left: clamp(96px, var(--at), 100% - 96px); display: flex; align-items: center; gap: 7px; min-height: 34px; margin: 0; padding: 0 14px 0 10px; border: 0; border-radius: 15px 6px 15px 6px; background: var(--_primary); color: var(--_on-primary); font: inherit; font-size: 13px; white-space: nowrap; cursor: pointer; translate: -50% 0; animation: bora-tide-ask 420ms cubic-bezier(0.3, 1.600, 0.5, 1); }
.bora-tide__ask:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-tide__ask svg { width: 15px; height: 15px; }
.bora-tide__labels { position: relative; height: 17px; margin: 9px 0 0 48px; }
.bora-tide__labels span { position: absolute; white-space: nowrap; translate: -50% 0; }
.bora-tide__labels span:first-child { translate: 0 0; }
.bora-tide__labels span:last-child { translate: -100% 0; }
.bora-tide__hint { margin: 10px 0 0 48px; }
.bora-tide__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@keyframes bora-tide-rise { from { opacity: 0; transform: scaleY(0.2); } }
@keyframes bora-tide-ask { from { opacity: 0; transform: translateY(8px) scale(0.92); } }
@media (pointer: coarse) { .bora-tide__ask { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-tide * { animation: none !important; } }
`;
