"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { feel } from "./touch-feel";
import { playSound } from "./ui-sound";

export type SwapCoin = {
  id: string;
  /** "EUR", "USDC". */
  code: string;
  name: string;
  icon: ReactNode;
  /** What one is worth, in the same money for all of them. */
  worth: number;
  /** How much you have. */
  have: number;
  decimals?: number;
};
export type SwapPanelProps = {
  coins: SwapCoin[];
  defaultFrom?: string;
  defaultTo?: string;
  defaultAmount?: string;
  /** What the worth is counted in. */
  sign?: string;
  /** Reject with a reason and it stays as it was. */
  onSwap: (swap: { from: string; to: string; amount: number; gets: number }) => void | Promise<void>;
  action?: string;
  sound?: boolean;
  className?: string;
};

const read = (value: number, decimals = 2) => new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: decimals }).format(value);

/** Each figure comes up on its own, and the ones that stay only make room. */
function Figures({ text }: { text: string }) {
  const dot = text.indexOf(".") < 0 ? text.length : text.indexOf(".");
  return <span className="bora-trade__figures" style={{ fontSize: `${Math.min(1, 9.5 / Math.max(1, text.length))}em` }} aria-hidden="true">{[...text].map((letter, i) => <span key={`${i - dot}${letter}`} data-thin={letter === "," || letter === "." || undefined}><i>{letter}</i></span>)}</span>;
}

/** Money for money. Figures rise one by one as you type, the two sides trade places with a turn, and it tells you when it is too much. */
export function SwapPanel({ coins, defaultFrom = coins[0].id, defaultTo = coins[1].id, defaultAmount = "", sign = "$", onSwap, action = "Swap", sound = true, className }: SwapPanelProps) {
  const [from, setFrom] = useState(defaultFrom), [to, setTo] = useState(defaultTo);
  const [text, setText] = useState(defaultAmount);
  const [turns, setTurns] = useState(0);
  const [open, setOpen] = useState<"from" | "to">();
  const [state, setState] = useState<"rest" | "busy" | "done">("rest");
  const [wrong, setWrong] = useState("");
  const card = useRef<HTMLDivElement>(null);
  const id = useId();
  const a = coins.find((coin) => coin.id === from)!, b = coins.find((coin) => coin.id === to)!;
  const amount = Number(text || 0), gets = (amount * a.worth) / b.worth, over = amount > a.have;
  const shake = () => { feel("wrong"); card.current?.animate([0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 380, easing: "ease-out" }); };
  const grouped = (value: string) => { const [whole, part] = value.split("."); return `${whole ? Number(whole).toLocaleString("en-US") : "0"}${part !== undefined ? `.${part}` : ""}`; };

  function write(value: string) {
    const next = value.replace(/,/g, "").replace(/[^\d.]/g, "").replace(/^0+(?=\d)/, "").replace(/^\./, "0.");
    const parts = next.split(".");
    if (parts.length > 2 || parts[0].length > 9 || (parts[1]?.length ?? 0) > (a.decimals ?? 2)) { shake(); return; }
    setText(next);
    setWrong("");
    if (Number(next) > a.have && amount <= a.have) shake();
  }
  function flip() {
    feel("on");
    if (sound) void playSound("snap", { volume: 0.3 });
    setTurns(turns + 1);
    setFrom(to); setTo(from);
    if (amount) setText(String(Number(Math.min(gets, 999999999).toFixed(b.decimals ?? 2))));
    setWrong("");
  }
  function choose(side: "from" | "to", coin: string) {
    feel("tick");
    if (side === "from") { if (coin === to) setTo(from); setFrom(coin); } else { if (coin === from) setFrom(to); setTo(coin); }
    setOpen(undefined);
  }
  async function go() {
    if (!amount || over) { shake(); return; }
    setState("busy");
    setWrong("");
    try {
      await onSwap({ from, to, amount, gets });
      feel("done");
      if (sound) void playSound("success", { volume: 0.35 });
      setState("done");
      setTimeout(() => { setState("rest"); setText(""); }, 1800);
    } catch (error) {
      setState("rest");
      setWrong(error instanceof Error && error.message ? error.message : "It didn’t go through. Nothing moved.");
      shake();
    }
  }
  const picker = (side: "from" | "to", coin: SwapCoin) => (
    <div className="bora-trade__pick" onKeyDown={(event) => { if (event.key === "Escape" && open) { event.stopPropagation(); setOpen(undefined); } }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen((now) => (now === side ? undefined : now)); }}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open === side} aria-label={`${side === "from" ? "You give" : "You get"}: ${coin.code}, ${coin.name}. Change it`} onClick={() => setOpen(open === side ? undefined : side)}><span key={coin.id} aria-hidden="true">{coin.icon}</span><b>{coin.code}</b><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></button>
      {open === side && <ul role="listbox" aria-label="Choose" data-up={side === "to" || undefined}>{coins.map((one) => <li key={one.id} role="none"><button type="button" role="option" aria-selected={one.id === coin.id} onClick={() => choose(side, one.id)}><span aria-hidden="true">{one.icon}</span><b>{one.name}</b><small>{read(one.have, one.decimals)}</small></button></li>)}</ul>}
    </div>
  );
  return (
    <>
      <style href="bora-swap-panel" precedence="default">
        {css}
      </style>
      <div ref={card} role="group" aria-label={action} className={className ? `bora-trade ${className}` : "bora-trade"} data-over={over || undefined}>
        <div className="bora-trade__side">
          <label htmlFor={id}>You give</label>
          <div className="bora-trade__write"><input id={id} inputMode="decimal" autoComplete="off" value={text ? grouped(text) : ""} aria-invalid={over || undefined} aria-describedby={`${id}s`} disabled={state !== "rest"} onChange={(event) => write(event.target.value)} /><Figures text={text ? grouped(text) : "0"} /></div>
          {picker("from", a)}
          <small>{sign}{read(amount * a.worth)}</small>
          <p>{read(a.have, a.decimals)} yours<button type="button" disabled={state !== "rest"} onClick={() => { feel("tick"); if (text === String(a.have)) setText(""); else setText(String(a.have)); setWrong(""); }}>{text === String(a.have) ? "Clear" : "All of it"}</button></p>
        </div>
        <button type="button" className="bora-trade__turn" aria-label="Trade places" disabled={state !== "rest"} onClick={flip}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style={{ rotate: `${turns * 180}deg` }}><path d="M8 5v14m0 0-3.500-3.500M8 19l3.500-3.500M16 19V5m0 0-3.500 3.500M16 5l3.500 3.500" /></svg></button>
        <div className="bora-trade__side">
          <span>You get</span>
          <div className="bora-trade__write" data-zero={!amount || undefined}><output htmlFor={id} aria-label={`${read(gets, b.decimals)} ${b.name}`}><Figures text={read(gets, b.decimals)} /></output></div>
          {picker("to", b)}
          <small>1 {a.code} is {read(a.worth / b.worth, 4)} {b.code}</small>
        </div>
        <button type="button" className="bora-trade__go" data-state={state} disabled={state !== "rest" || !amount || over} onClick={go}><span key={over ? "over" : state}>{state === "busy" ? "On its way…" : state === "done" ? "Done" : over ? `Not enough ${a.code}` : amount ? `${action} ${read(amount, a.decimals)} ${a.code}` : "How much?"}</span></button>
        <p id={`${id}s`} className="bora-trade__wrong" role="alert">{wrong}</p>
      </div>
    </>
  );
}

const css = `
.bora-trade {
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
:where(.dark, [data-theme="dark"]) .bora-trade {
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
.bora-trade { --_spring: cubic-bezier(0.3, 1.36, 0.5, 1); position: relative; box-sizing: border-box; width: 100%; max-width: 400px; padding: 8px; border-radius: 34px; background: var(--_surface); box-shadow: var(--_shadow); color: var(--_ink); font-size: 0.95rem; line-height: 1.4; text-align: left; }
.bora-trade button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.bora-trade__side { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 2px 12px; padding: 17px 16px 17px 19px; border-radius: 27px; background: var(--_subtle); }
@media (max-width: 480px) { .bora-trade__side:first-child { padding-bottom: 27px; } }
.bora-trade__side:has([aria-expanded="true"]) { z-index: 3; }
.bora-trade__side > :is(label, span) { grid-column: 1 / -1; color: var(--_muted); font-size: 0.88rem; }
.bora-trade__write { position: relative; height: 54px; font-size: 2.6rem; font-weight: 500; font-variant-numeric: tabular-nums; letter-spacing: -0.045em; }
.bora-trade__write > input { position: absolute; inset: 0; z-index: 1; width: 100%; margin: 0; padding: 0; border: 0; outline: 0; background: none; color: transparent; font: inherit; letter-spacing: inherit; caret-color: transparent; }
.bora-trade__write > input::selection { background: color-mix(in srgb, var(--_info) 24%, transparent); }
.bora-trade__write > output { display: block; }
.bora-trade__figures { display: flex; align-items: center; width: fit-content; height: 54px; transition: font-size 420ms var(--_ease); white-space: pre; }
.bora-trade__write[data-zero] .bora-trade__figures, .bora-trade__write > input[value=""] + .bora-trade__figures { color: var(--_muted); opacity: 0.6; }
.bora-trade__figures > span { display: block; width: 0.6em; overflow: visible; text-align: center; transition: width 300ms var(--_ease); animation: bora-trade-room 340ms var(--_ease); }
.bora-trade__figures > span[data-thin] { width: 0.27em; }
.bora-trade__figures > span > i { display: block; font-style: normal; animation: bora-trade-rise 460ms var(--_spring); }
.bora-trade__write > input:focus + .bora-trade__figures::after { content: ""; width: 2px; height: 0.86em; margin-left: 3px; border-radius: 1px; background: #c9492b; animation: bora-trade-wait 1.1s infinite; }
.bora-trade[data-over] .bora-trade__side:first-child :is(.bora-trade__figures, p) { color: var(--_danger); }
.bora-trade__side > small { color: var(--_muted); font-size: 0.88rem; font-variant-numeric: tabular-nums; }
.bora-trade__side > p { display: flex; gap: 8px; justify-self: end; margin: 0; color: var(--_muted); font-size: 0.88rem; font-variant-numeric: tabular-nums; }
.bora-trade__side > p > button { position: relative; color: var(--_ink); font-weight: 550; }
.bora-trade__side > p > button::before { content: ""; position: absolute; inset: -12px -8px; }
.bora-trade__pick { position: relative; justify-self: end; }
.bora-trade__pick > button { display: flex; align-items: center; gap: 8px; height: 46px; padding: 0 13px 0 7px; border-radius: 23px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 2px 6px -2px rgb(0 0 0 / 0.1); transition: scale 340ms var(--_ease); }
.bora-trade__pick > button:active { scale: 0.96; }
.bora-trade__pick > button > span { display: grid; animation: bora-trade-coin 560ms var(--_spring); }
.bora-trade b { font-weight: 550; }
.bora-trade__pick path, .bora-trade__turn path { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.bora-trade__pick > button > svg { transition: rotate 380ms var(--_ease); }
.bora-trade__pick > button[aria-expanded="true"] > svg { rotate: 180deg; }
.bora-trade__pick > ul { position: absolute; top: calc(100% + 8px); right: 0; z-index: 4; width: 250px; margin: 0; padding: 6px; border-radius: 24px; background: var(--_surface); box-shadow: var(--_shadow-float); list-style: none; transform-origin: 85% 0; animation: bora-trade-menu 380ms var(--_ease); }
.bora-trade__pick > ul[data-up] { top: auto; bottom: calc(100% + 8px); transform-origin: 85% 100%; }
.bora-trade__pick li > button { display: grid; grid-template-columns: 32px 1fr auto; align-items: center; gap: 11px; width: 100%; height: 50px; padding: 0 13px 0 9px; border-radius: 18px; text-align: left; }
.bora-trade__pick li > button:is(:hover, [aria-selected="true"]) { background: var(--_subtle); }
.bora-trade__pick li small { color: var(--_muted); font-variant-numeric: tabular-nums; }
.bora-trade .bora-trade__turn { position: relative; z-index: 2; display: grid; place-items: center; width: 46px; height: 46px; margin: -20px auto; border-radius: 50%; background: var(--_surface); box-shadow: 0 0 0 5px var(--_surface), 0 0 0 6px var(--_edge); transition: scale 340ms var(--_ease); }
.bora-trade__turn:active { scale: 0.9; }
.bora-trade__turn > svg { transition: rotate 620ms var(--_spring); }
.bora-trade .bora-trade__go { display: block; width: 100%; height: 58px; margin-top: 8px; overflow: hidden; border-radius: 27px; background: var(--_primary); color: var(--_on-primary); font-weight: 500; transition: background-color 360ms, color 360ms, opacity 300ms, scale 300ms var(--_ease); }
.bora-trade__go:active:not(:disabled) { scale: 0.98; }
.bora-trade .bora-trade__go:disabled { cursor: default; }
.bora-trade .bora-trade__go[data-state="rest"]:disabled { background: var(--_subtle); color: var(--_muted); }
.bora-trade .bora-trade__go[data-state="done"] { background: var(--_success); color: var(--_surface); }
.bora-trade__go > span { display: block; animation: bora-trade-say 420ms var(--_ease); }
.bora-trade__wrong { margin: 0; color: var(--_danger); font-size: 0.9rem; text-align: center; }
.bora-trade__wrong:not(:empty) { padding: 12px 12px 8px; }
.bora-trade button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
@keyframes bora-trade-rise { from { opacity: 0; filter: blur(3px); transform: translateY(0.62em) scale(0.8); } }
@keyframes bora-trade-room { from { width: 0; } }
@keyframes bora-trade-wait { 50% { opacity: 0; } }
@keyframes bora-trade-coin { from { transform: rotateY(110deg) scale(0.7); opacity: 0; } }
@keyframes bora-trade-menu { from { opacity: 0; scale: 0.92; translate: 0 -8px; } }
@keyframes bora-trade-say { from { opacity: 0; filter: blur(4px); translate: 0 10px; } }
@media (prefers-reduced-motion: reduce) { .bora-trade, .bora-trade *, .bora-trade *::after { transition: none !important; animation: none !important; } }
`;
