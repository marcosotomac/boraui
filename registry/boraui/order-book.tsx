"use client";

import type { ReactNode } from "react";

export type OrderBookProps = {
  /** What is traded: "SOL / USD". */
  label: string;
  /** People who sell, the cheapest first. */
  asks: { price: number; size: number }[];
  /** People who buy, the one who pays most first. */
  bids: { price: number; size: number }[];
  /** The unit of the size: "SOL". */
  unit?: string;
  /** The logo of what is traded. */
  mark?: ReactNode;
  /** Buttons or a note at the end of the title. */
  actions?: ReactNode;
  format?: (price: number) => string;
  /** Called with the price of the row people press. */
  onPick?: (price: number) => void;
  className?: string;
};

const short = (value: number) => (value >= 1000 ? `${(value / 1000).toFixed(1)}K` : Math.round(value).toString());

/** Who wants to buy and who wants to sell, at every price. The depth breathes behind the numbers, so they never move. */
export function OrderBook({ label, asks, bids, unit = "", mark, actions, format = (price) => price.toFixed(2), onPick, className }: OrderBookProps) {
  const add = (list: { price: number; size: number }[]) => { let sum = 0; return list.map((row) => ({ ...row, total: (sum += row.size) })); };
  const sell = add(asks), buy = add(bids);
  const most = Math.max(1, sell[sell.length - 1]?.total ?? 0, buy[buy.length - 1]?.total ?? 0);
  const wall = Math.max(...[...asks, ...bids].map((row) => row.size));
  const spread = asks.length && bids.length ? asks[0].price - bids[0].price : 0, middle = asks.length && bids.length ? (asks[0].price + bids[0].price) / 2 : (asks[0] ?? bids[0])?.price ?? 0;
  const want = buy[buy.length - 1]?.total ?? 0, give = sell[sell.length - 1]?.total ?? 0, part = want + give ? (want / (want + give)) * 100 : 50;
  const side = (rows: typeof sell, kind: "sell" | "buy") => rows.map((row, i) => (
    // Rows keep their place in the queue; only what they hold changes
    <tr key={`${kind}${kind === "sell" ? rows.length - i : i}`} data-side={kind} data-wall={row.size === wall || undefined}>
      <th scope="row"><i aria-hidden="true" style={{ transform: `scaleX(${row.total / most})` }} />{onPick ? <button type="button" onClick={() => onPick(row.price)}>{format(row.price)}</button> : <span>{format(row.price)}</span>}</th>
      <td>{short(row.size)}</td>
      <td>{short(row.total)}</td>
    </tr>
  ));
  return (
    <>
      <style href="bora-order-book" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-book ${className}` : "bora-book"}>
        <figcaption><span className="bora-book__name">{mark}<b>{label}</b></span>{actions}</figcaption>
        <table aria-label={`${label} order book`}>
          <thead><tr><th scope="col">Price</th><th scope="col">Size{unit && ` ${unit}`}</th><th scope="col">Total</th></tr></thead>
          <tbody>{side([...sell].reverse(), "sell")}</tbody>
          <tbody className="bora-book__middle"><tr><th scope="row" colSpan={2}><span className="bora-book__sr">Price now </span>{format(middle)}</th><td>Spread {format(spread)}<small>{middle ? ((spread / middle) * 100).toFixed(3) : 0}%</small></td></tr></tbody>
          <tbody>{side(buy, "buy")}</tbody>
        </table>
        <div className="bora-book__balance"><span>Buying <b>{part.toFixed(0)}%</b></span><i aria-hidden="true"><i style={{ transform: `scaleX(${part / 100})` }} /></i><span><b>{(100 - part).toFixed(0)}%</b> Selling</span></div>
      </figure>
    </>
  );
}

const css = `
.bora-book {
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
:where(.dark, [data-theme="dark"]) .bora-book {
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
.bora-book { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-book { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-book figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-book figcaption b, .bora-book__tip b { color: var(--_ink); font-weight: 550; }
.bora-book__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-book__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-book__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-book__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-book__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-book__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-book__tip[data-on="true"] { opacity: 1; }
.bora-book__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-book__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-book__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-book__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-book, .bora-book * { animation: none !important; transition: none !important; } }
.bora-book { font-size: 13px; }
.bora-book__name { display: flex; align-items: center; gap: 9px; }
.bora-book table { width: 100%; border-collapse: separate; border-spacing: 0 2px; }
.bora-book :is(th, td) { position: relative; height: 27px; padding: 0 12px; border: 0; font-weight: 400; text-align: end; }
.bora-book :is(th, td):first-child { text-align: start; }
.bora-book thead th { height: 24px; font-size: 12px; }
.bora-book tr { position: relative; }
.bora-book tr[data-side] th { position: static; }
.bora-book tr[data-side] > * > :not(i) { position: relative; }
.bora-book tr[data-side] th > i { position: absolute; inset: 0; border-radius: 7px 2px 7px 2px; opacity: 0.17; transform-origin: 100% 50%; transition: transform 560ms var(--_ease); pointer-events: none; }
.bora-book tr[data-side="sell"] th > i { background: var(--_c4); }
.bora-book tr[data-side="buy"] th > i { background: var(--_c3); }
.bora-book tr[data-side="sell"] th { color: var(--_danger); }
.bora-book tr[data-side="buy"] th { color: var(--_success); }
.bora-book td { color: var(--_ink); }
.bora-book td:last-child { color: var(--_muted); }
.bora-book tr[data-wall] td:nth-child(2) { font-weight: 650; }
.bora-book button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.bora-book button::after { content: ""; position: absolute; inset: -5px 0; border-radius: 7px; }
.bora-book button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; border-radius: 4px; }
.bora-book tr[data-side] { transition: background-color 200ms; }
.bora-book tr[data-side]:hover { background: var(--_subtle); }
.bora-book .bora-book__middle :is(th, td) { height: 52px; }
.bora-book .bora-book__middle th { color: var(--_ink); font-size: 21px; font-weight: 500; letter-spacing: -0.03em; }
.bora-book small { margin-inline-start: 8px; font-size: 12px; }
.bora-book__balance { display: flex; align-items: center; gap: 12px; margin: 14px 12px 0; }
.bora-book__balance b { color: var(--_ink); font-weight: 500; }
.bora-book__balance > i { flex: 1; height: 5px; border-radius: 5px; background: var(--_c4); overflow: hidden; }
.bora-book__balance > i > i { display: block; height: 100%; border-right: 2px solid var(--_surface); background: var(--_c3); transform-origin: 0 50%; transition: transform 700ms var(--_ease); }
`;
