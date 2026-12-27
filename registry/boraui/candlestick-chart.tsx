"use client";

import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type Candle = { id: string | number; time: string; open: number; high: number; low: number; close: number; volume?: number };

export type CandlestickChartProps = {
  /** What is traded and how long each candle lasts: "ETH / USD, 5 min". */
  label: string;
  /** Oldest first. Keep each id: the last candle moves in place, and a new one pushes the rest along. */
  candles: Candle[];
  /** The logo of what is traded. */
  mark?: ReactNode;
  /** Buttons or a note at the end of the title: a range, "Simulated". */
  actions?: ReactNode;
  format?: (value: number) => string;
  /** Plot height in pixels, volume included. */
  height?: number;
  className?: string;
};

/** Prices that breathe. The last candle stretches as it trades, and the whole chart makes room when the price runs away. */
export function CandlestickChart({ label, candles, mark, actions, format = (value) => value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), height = 300, className }: CandlestickChartProps) {
  const count = candles.length;
  const { at, on, pick, onKeyDown } = usePick(count);
  const [level, setLevel] = useState<number>();
  if (!count) return <p className={className}>No trades yet.</p>;
  const lows = Math.min(...candles.map((c) => c.low)), highs = Math.max(...candles.map((c) => c.high)), room = (highs - lows || highs * 0.01) * 0.06;
  const low = lows - room, high = highs + room, most = Math.max(...candles.map((c) => c.volume ?? 0));
  const share = most ? 76 : 100;
  const y = (price: number) => ((high - price) / (high - low)) * share;
  const wide = 100 / count, last = candles[count - 1], now = candles[on ? at : count - 1];
  const change = ((now.close - now.open) / now.open) * 100;
  const ticks = [0.08, 0.36, 0.64, 0.92].map((part) => high - (high - low) * part);
  const follow = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect(), part = ((event.clientY - box.top) / box.height) * 100;
    pick(Math.floor(((event.clientX - box.left) / box.width) * count));
    setLevel(part <= share ? high - (part / share) * (high - low) : undefined);
  };
  const leave = () => { pick(); setLevel(undefined); };
  return (
    <>
      <style href="bora-candlestick-chart" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-candles ${className}` : "bora-candles"}>
        <figcaption><span className="bora-candles__name">{mark}<b>{label}</b></span>{actions}</figcaption>
        <dl aria-hidden="true">
          <div><dt>{now.time}</dt></div>
          {([["Open", now.open], ["High", now.high], ["Low", now.low], ["Close", now.close]] as const).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{format(value)}</dd></div>)}
          <div data-up={change >= 0}><dd>{change >= 0 ? "+" : "−"}{Math.abs(change).toFixed(2)}%</dd></div>
        </dl>
        <div className="bora-candles__frame">
          <div className="bora-candles__plot" style={{ height }} role="group" tabIndex={0} aria-label={`${label}. Use the arrow keys to read each candle.`} onKeyDown={(event) => { setLevel(undefined); onKeyDown(event); }} onBlur={leave} onPointerDown={follow} onPointerMove={follow} onPointerLeave={leave} onPointerCancel={leave}>
            {candles.map((c, i) => (
              <div key={c.id} className="bora-candles__one" aria-hidden="true" data-up={c.close >= c.open} data-off={(on && i !== at) || undefined} style={{ left: `${i * wide}%`, width: `${wide}%` }}>
                <i style={{ top: `${y(c.high)}%`, height: `${y(c.low) - y(c.high)}%` }} />
                <b style={{ top: `${y(Math.max(c.open, c.close))}%`, height: `max(2px, ${Math.abs(y(c.open) - y(c.close))}%)` }} />
                {most > 0 && <em style={{ height: `${((c.volume ?? 0) / most) * (100 - share - 5)}%` }} />}
              </div>
            ))}
            <span className="bora-candles__last" aria-hidden="true" style={{ top: `${y(last.close)}%` }}><span>{format(last.close)}</span></span>
            <span className="bora-candles__cross" data-on={on && level !== undefined} aria-hidden="true" style={{ top: `${y(level ?? now.close)}%` }}><span>{format(level ?? now.close)}</span></span>
            <span className="bora-candles__down" data-on={on} aria-hidden="true" style={{ left: `${(at + 0.5) * wide}%` }} />
          </div>
          <div className="bora-candles__prices" aria-hidden="true">{ticks.map((tick, i) => <span key={i} data-off={Math.abs(y(tick) - y(last.close)) < 6 || undefined} style={{ top: `${y(tick)}%` }}>{format(tick)}</span>)}</div>
        </div>
        <span className="bora-candles__sr" role="status">{on ? `${now.time}: open ${format(now.open)}, high ${format(now.high)}, low ${format(now.low)}, close ${format(now.close)}` : ""}</span>
        <div className="bora-candles__sr">
          <table>
            <caption>{label}</caption>
            <thead><tr>{["Time", "Open", "High", "Low", "Close", "Volume"].map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
            <tbody>{candles.map((c) => <tr key={c.id}><th scope="row">{c.time}</th><td>{format(c.open)}</td><td>{format(c.high)}</td><td>{format(c.low)}</td><td>{format(c.close)}</td><td>{c.volume ?? ""}</td></tr>)}</tbody>
          </table>
        </div>
      </figure>
    </>
  );
}

/** What the pointer or the arrow keys are reading. It remembers the last place, so the note fades where it was. */
function usePick(count: number, side = 1, down = 0) {
  const [state, setState] = useState({ at: 0, on: false });
  const at = Math.max(0, Math.min(count - 1, state.at)), on = state.on && count > 0;
  const pick = (next?: number) => setState((old) => (next === undefined ? { ...old, on: false } : { at: Math.max(0, Math.min(count - 1, next)), on: true }));
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") pick();
    const by = { ArrowRight: side, ArrowLeft: -side, ArrowDown: down, ArrowUp: -down }[event.key];
    const next = event.key === "Home" ? 0 : event.key === "End" ? count - 1 : !by ? undefined : !on ? (by > 0 ? 0 : count - 1) : at + by < 0 || at + by >= count ? at : at + by;
    if (next === undefined || event.target !== event.currentTarget) return;
    event.preventDefault();
    pick(next);
  }
  return { at, on, pick, onKeyDown };
}

const css = `
.bora-candles {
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
:where(.dark, [data-theme="dark"]) .bora-candles {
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
.bora-candles { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-candles { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-candles figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-candles figcaption b, .bora-candles__tip b { color: var(--_ink); font-weight: 550; }
.bora-candles__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-candles__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-candles__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-candles__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-candles__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-candles__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-candles__tip[data-on="true"] { opacity: 1; }
.bora-candles__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-candles__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-candles__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-candles__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-candles, .bora-candles * { animation: none !important; transition: none !important; } }
.bora-candles__name { display: flex; align-items: center; gap: 9px; }
.bora-candles dl { display: flex; flex-wrap: wrap; gap: 2px 15px; margin: 0 0 14px; }
.bora-candles dl div { display: flex; gap: 6px; }
.bora-candles :is(dt, dd) { margin: 0; }
.bora-candles dd { color: var(--_ink); }
.bora-candles dl [data-up="true"] dd { color: var(--_success); }
.bora-candles dl [data-up="false"] dd { color: var(--_danger); }
.bora-candles__frame { display: grid; grid-template-columns: minmax(0, 1fr) auto; }
.bora-candles__plot { cursor: crosshair; }
.bora-candles__one { position: absolute; inset-block: 0; color: var(--_c4); transition: left 620ms var(--_ease), width 620ms var(--_ease), opacity 260ms; animation: bora-candles-in 620ms var(--_ease); }
.bora-candles__one[data-up="true"] { color: var(--_c3); }
.bora-candles__one[data-off] { opacity: 0.5; }
.bora-candles__one > * { position: absolute; background: currentColor; transition: top 520ms var(--_ease), height 520ms var(--_ease), background-color 420ms; }
.bora-candles__one > i { left: calc(50% - 0.5px); width: 1px; }
.bora-candles__one > b { left: 17%; width: 66%; border-radius: 2px; }
.bora-candles__one > em { bottom: 0; left: 17%; width: 66%; border-radius: 2px 2px 0 0; opacity: 0.34; }
.bora-candles__last, .bora-candles__cross { position: absolute; inset-inline: 0; height: 0; border-top: 1px dashed var(--_line); pointer-events: none; transition: top 520ms var(--_ease); }
.bora-candles :is(.bora-candles__last, .bora-candles__cross) > span { position: absolute; left: 100%; padding: 2px 8px; border-radius: 8px 3px 8px 3px; background: var(--_primary); color: var(--_on-primary); translate: 5px -50%; white-space: nowrap; }
.bora-candles__cross { border-top-style: solid; opacity: 0; transition: opacity 200ms; }
.bora-candles .bora-candles__cross > span { background: var(--_surface); color: var(--_ink); box-shadow: 0 0 0 1px var(--_line); }
.bora-candles__down { position: absolute; inset-block: 0; width: 0; border-left: 1px solid var(--_line); opacity: 0; pointer-events: none; transition: opacity 200ms, left 200ms var(--_ease); }
.bora-candles :is(.bora-candles__cross, .bora-candles__down)[data-on="true"] { opacity: 0.8; }
.bora-candles__prices { position: relative; width: 76px; }
.bora-candles__prices span { position: absolute; left: 13px; translate: 0 -50%; transition: opacity 260ms; }
.bora-candles__prices span[data-off] { opacity: 0; }
@keyframes bora-candles-in { from { opacity: 0; transform: translateY(12px); } }
`;
