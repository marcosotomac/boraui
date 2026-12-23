"use client";

import { useId, useState, type ReactNode } from "react";
import { AgentMark, type AgentCharacter, type AgentHue } from "./agent-mark";

export type CardPocketProps = {
  /** Who the card belongs to. */
  agent: { name: string; character?: AgentCharacter; hue?: AgentHue };
  /** The last digits, always in view. */
  last4: string;
  /** Any other detail of the card, shown only while it is out: an expiry date, a rule, a team. */
  details?: { label: string; value: string }[];
  /** What it has spent, in the currency below. */
  spent: number;
  /** What it may spend. The stitches of the pocket fill up as it gets closer. */
  limit: number;
  /** ISO currency code. */
  currency?: string;
  /** The period of the limit. */
  period?: string;
  /** The logo of the bank or the network. */
  logo?: ReactNode;
  /** Frozen cards stay in the pocket, without color. */
  frozen?: boolean;
  /** Adds a button to freeze the card and to bring it back. */
  onFreeze?: (frozen: boolean) => void;
  className?: string;
};

/** The card an agent pays with, in a stitched pocket. */
export function CardPocket({ agent, last4, details = [], spent, limit, currency = "USD", period = "this month", logo, frozen = false, onFreeze, className }: CardPocketProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const [out, setOut] = useState(false);
  const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: value % 1 ? 2 : 0 }).format(value);
  const used = Math.min(1, Math.max(0, limit ? spent / limit : 0));
  const open = out && !frozen;
  return (
    <>
      <style href="bora-card-pocket" precedence="default">
        {css}
      </style>
      <div role="group" className={className ? `bora-pocket ${className}` : "bora-pocket"} aria-label={`${agent.name}’s card`} data-out={open || undefined} data-frozen={frozen || undefined}>
        <div className="bora-pocket__back" />
        <div className="bora-pocket__card">
          <svg className="bora-pocket__wind" viewBox="0 0 320 196" aria-hidden="true">{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${120 + i * 9} 210C${150 + i * 13} ${140 - i * 5} ${210 + i * 7} ${150 - i * 13} 340 ${88 - i * 13}`} />)}</svg>
          <span className="bora-pocket__name"><AgentMark {...agent} size={30} status={frozen ? "queued" : undefined} label={null} /><strong>{agent.name}</strong></span>
          {logo && <span className="bora-pocket__logo">{logo}</span>}
          <svg className="bora-pocket__chip" viewBox="0 0 40 30" aria-hidden="true"><path d="M10 1h25a4 4 0 0 1 4 4v15a9 9 0 0 1-9 9H5a4 4 0 0 1-4-4V10a9 9 0 0 1 9-9Z" /><path d="M1 12h11c4 0 4 7 0 7H1M39 12H28c-4 0-4 7 0 7h11M20 1v9m0 11v8" /></svg>
          <dl inert={!open}>
            {details.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
          </dl>
        </div>
        <button type="button" className="bora-pocket__pull" aria-expanded={open} disabled={frozen} aria-label={open ? "Put the card back" : "Take the card out"} onClick={() => setOut(!out)} />
        <div className="bora-pocket__front">
          <svg viewBox="0 0 344 158" preserveAspectRatio="none" aria-hidden="true">
            <path className="bora-pocket__cloth" d="M0 26C0 12 12 4 28 5c44 3 58 33 108 33S214 2 276 2h48c13 0 20 8 20 20v106c0 18-12 30-30 30H12c-8 0-12-5-12-12Z" />
            <path className="bora-pocket__seam" d="M11 30c0-9 8-14 18-13 40 3 56 33 107 33s79-36 140-36h46c7 0 11 4 11 10v102c0 13-8 21-21 21H20c-6 0-9-3-9-9Z" />
            <path className="bora-pocket__spent" pathLength={100} style={{ strokeDashoffset: 100 - used * 100 }} mask={`url(#${id})`} d="M11 30c0-9 8-14 18-13 40 3 56 33 107 33s79-36 140-36h46c7 0 11 4 11 10v102c0 13-8 21-21 21H20c-6 0-9-3-9-9Z" />
            <mask id={id}><path className="bora-pocket__seam" style={{ stroke: "#fff", opacity: 1 }} d="M11 30c0-9 8-14 18-13 40 3 56 33 107 33s79-36 140-36h46c7 0 11 4 11 10v102c0 13-8 21-21 21H20c-6 0-9-3-9-9Z" /></mask>
          </svg>
          <p><strong>{money(spent)}</strong><span>of {money(limit)} {period}</span></p>
          <span className="bora-pocket__last">•••• {last4}</span>
          {onFreeze && <button type="button" aria-pressed={frozen} onClick={() => { setOut(false); onFreeze(!frozen); }}>{frozen ? "Unfreeze" : "Freeze"}</button>}
        </div>
      </div>
    </>
  );
}

const css = `
.bora-pocket {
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
:where(.dark, [data-theme="dark"]) .bora-pocket {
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
.bora-pocket { --_cloth: #24476b; --_paper: #14263c; position: relative; isolation: isolate; width: min(344px, 100%); height: 262px; color: #fff; font-size: 13px; line-height: 18px; transition: height 620ms var(--_ease); }
.bora-pocket[data-out] { height: 336px; }
.bora-pocket__back { position: absolute; right: 0; bottom: 0; left: 0; height: 186px; border-radius: 30px 20px 30px 12px; background: color-mix(in srgb, var(--_cloth) 72%, #000); }
.bora-pocket__card { position: absolute; right: 12px; bottom: 34px; left: 12px; height: 196px; overflow: hidden; box-sizing: border-box; padding: 18px 20px; border-radius: 26px 10px 26px 10px; background: var(--_paper); box-shadow: 0 0 0 1px rgb(255 255 255 / 0.12), 0 -8px 24px -12px rgb(0 0 0 / 0.5); transition: translate 720ms cubic-bezier(0.3, 1.25, 0.4, 1), rotate 720ms var(--_ease), filter 420ms; }
.bora-pocket[data-out] .bora-pocket__card { translate: 0 -106px; rotate: -1.200deg; }
.bora-pocket__wind { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: #7fb0e0; stroke-width: 1.2; opacity: 0.42; }
.bora-pocket__name { position: relative; display: flex; align-items: center; gap: 9px; }
.bora-pocket__name .bora-mark { --_hue: #f0b04f; }
.bora-pocket__name strong { font-size: 15px; font-weight: 550; letter-spacing: -0.015em; }
.bora-pocket__logo { position: absolute; top: 20px; right: 20px; display: grid; }
.bora-pocket__chip { position: relative; display: block; width: 38px; margin-top: 16px; fill: #e9c98c; stroke: #8a6a33; stroke-width: 1.2; }
.bora-pocket dl { position: relative; display: flex; gap: 26px; margin: 20px 0 0; opacity: 0; transition: opacity 260ms; }
.bora-pocket[data-out] dl { opacity: 1; transition-delay: 240ms; }
.bora-pocket dt { color: #b9cbe0; font-size: 11.5px; }
.bora-pocket dd { margin: 0; font-variant-numeric: tabular-nums; font-weight: 500; }
.bora-pocket__front { position: absolute; right: 0; bottom: 0; left: 0; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 2px 12px; box-sizing: border-box; height: 158px; padding: 0 26px 26px; pointer-events: none; filter: drop-shadow(0 -5px 10px rgb(0 0 0 / 0.2)); transform-origin: 50% 100%; }
.bora-pocket[data-out] .bora-pocket__front { animation: bora-pocket-squeeze 640ms var(--_ease); }
.bora-pocket__front svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.bora-pocket__cloth { fill: var(--_cloth); transition: fill 420ms; }
.bora-pocket__seam { fill: none; stroke: #a9c6e4; stroke-width: 1.6; stroke-linecap: round; stroke-dasharray: 7 6; opacity: 0.5; }
.bora-pocket__spent { fill: none; stroke: #f0b04f; stroke-width: 3; stroke-dasharray: 100; transition: stroke-dashoffset 1200ms var(--_ease); }
.bora-pocket p { position: relative; grid-column: 1; margin: 0; }
.bora-pocket p strong { display: block; font-size: 25px; font-weight: 550; line-height: 28px; letter-spacing: -0.035em; font-variant-numeric: tabular-nums; }
.bora-pocket p span, .bora-pocket__last { position: relative; color: #cddcec; font-size: 12.5px; font-variant-numeric: tabular-nums; }
.bora-pocket__last { grid-area: 1 / 2; align-self: end; }
.bora-pocket__front button { position: absolute; right: 24px; bottom: 50px; min-height: 28px; margin: 0; padding: 0 11px; border: 0; border-radius: 12px 4px 12px 4px; background: rgb(255 255 255 / 0.13); color: #fff; font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; pointer-events: auto; transition: background-color 180ms; }
.bora-pocket__pull { position: absolute; inset: 0; z-index: 0; margin: 0; padding: 0; border: 0; border-radius: 30px 12px; background: none; cursor: pointer; }
.bora-pocket button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; }
.bora-pocket__front button:focus-visible { outline-color: #fff; outline-offset: 1px; }
.bora-pocket[data-frozen] { --_cloth: #47505c; --_paper: #272d35; }
.bora-pocket[data-frozen] .bora-pocket__card { translate: 0 18px; filter: saturate(0.15); }
.bora-pocket[data-frozen] .bora-pocket__spent { stroke: #c7d0da; }
.bora-pocket__pull:disabled { cursor: default; }
@media (hover: hover) {
  .bora-pocket:not([data-out], [data-frozen]):has(.bora-pocket__pull:hover) .bora-pocket__card { translate: 0 -16px; }
  .bora-pocket__front button:hover { background: rgb(255 255 255 / 0.22); }
}
@media (pointer: coarse) { .bora-pocket__front button { min-height: 40px; } }
@keyframes bora-pocket-squeeze { 30% { transform: scale(0.965, 1.035); } 65% { transform: scale(1.012, 0.985); } }
@media (prefers-reduced-motion: reduce) { .bora-pocket, .bora-pocket * { animation: none !important; transition: none !important; } }
`;
