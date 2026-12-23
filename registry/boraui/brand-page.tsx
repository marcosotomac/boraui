"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type BrandPageProps = {
  header?: ReactNode;
  title: string;
  description?: ReactNode;
  /** The logo, drawn with currentColor. It fills the width it gets. */
  logo: ReactNode;
  /** Width in pixels below which the logo is no longer clear. */
  minWidth?: number;
  /** The colors, from the most used to the least. Pressing one copies it. */
  colors: { name: string; hex: string; note?: string }[];
  /** The voice of the letters. Visitors can write their own words in it. */
  type: { name: string; family?: string; sample: string };
  /** For example, buttons to download the files. */
  action?: ReactNode;
  footer?: ReactNode;
  className?: string;
};

/** Dark ink on light colors and white on dark ones. */
function inkFor(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 ? "#101820" : "#ffffff";
}

/** Brand rules you can touch: pull the logo, copy a color and write with the letters. */
export function BrandPage({ header, title, description, logo, minWidth = 48, colors, type, action, footer, className }: BrandPageProps) {
  const id = useId();
  const [size, setSize] = useState(240);
  const [copied, setCopied] = useState<string>();
  const [weight, setWeight] = useState(500);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy(hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      return;
    }
    setCopied(hex);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(undefined), 1800);
  }

  return (
    <>
      <style href="bora-brand-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-brand ${className}` : "bora-brand"}>
        {header}
        <div className="bora-brand__intro">
          <h1>{title}</h1>
          <div>{description && <p>{description}</p>}{action}</div>
        </div>
        <section className="bora-brand__sheet" aria-label="Logo" data-small={size < minWidth || undefined} style={{ "--size": `${size}px` } as CSSProperties}>
          <div className="bora-brand__logo">
            <span aria-hidden="true"><i /><i /><i /><i /></span>
            {logo}
            <b aria-hidden="true">{size} px</b>
          </div>
          <div className="bora-brand__pull">
            <p role="status">{size < minWidth ? `Too small to read. Keep it above ${minWidth} pixels.` : "Leave this much air around it."}</p>
            <label htmlFor={`${id}-size`}>Size of the logo</label>
            <input id={`${id}-size`} type="range" min={20} max={320} step={4} value={size} aria-valuetext={`${size} pixels`} onChange={(event) => setSize(Number(event.target.value))} />
          </div>
        </section>
        <section className="bora-brand__colors" aria-label="Colors">
          {colors.map((color, index) => (
            <button key={color.hex} type="button" title="Copy" data-copied={copied === color.hex || undefined} style={{ "--color": color.hex, "--on": inkFor(color.hex), "--i": index } as CSSProperties} onClick={() => copy(color.hex)}>
              <strong>{color.name}</strong>
              <span>{color.note}</span>
              <em>{copied === color.hex ? "Copied" : color.hex}</em>
            </button>
          ))}
          <span className="bora-brand__sr" role="status">{copied && `${copied} copied`}</span>
        </section>
        <section className="bora-brand__type" aria-label="Letters" style={{ "--weight": weight, "--family": type.family } as CSSProperties}>
          <textarea rows={1} defaultValue={type.sample} aria-label="Write with these letters" spellCheck={false} />
          <div>
            <strong>{type.name}</strong>
            <label htmlFor={`${id}-weight`}>Weight</label>
            <input id={`${id}-weight`} type="range" min={300} max={800} step={10} value={weight} onChange={(event) => setWeight(Number(event.target.value))} />
            <output htmlFor={`${id}-weight`}>{weight}</output>
          </div>
        </section>
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-brand {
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
:where(.dark, [data-theme="dark"]) .bora-brand {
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
.bora-brand { display: flex; flex-direction: column; box-sizing: border-box; width: 100%; min-width: 0; min-height: 100%; overflow: clip; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; }
.bora-brand :is(h1, p) { margin: 0; }
.bora-brand__intro { display: grid; gap: 20px; padding: 44px clamp(20px, 5cqw, 64px) 40px; }
.bora-brand h1 { max-width: 11em; font-size: clamp(36px, 5.6cqw, 72px); font-weight: 500; line-height: 1.03; letter-spacing: -0.055em; text-wrap: balance; }
.bora-brand__intro > div { display: grid; justify-items: start; gap: 18px; }
.bora-brand__intro p { max-width: 27em; color: var(--_muted); text-wrap: pretty; }
.bora-brand__sheet { display: grid; margin: 0 10px; border-radius: 52px 16px 52px 16px; background: #14293d; color: #fff; }
.bora-brand__logo { position: relative; display: grid; place-items: center; min-height: 340px; overflow: clip; }
.bora-brand__logo > :not(span, b) { width: min(var(--size), 74cqw); height: auto; animation: bora-brand-draw 1100ms var(--_ease); }
.bora-brand__logo > span { position: absolute; inset: 0; --_half: calc(min(var(--size), 74cqw) / 2); }
/* Four guides hold the logo and stay one eighth of its width away */
.bora-brand__logo i { position: absolute; background: #f0b04f; opacity: 0.75; transition: background-color 300ms; }
.bora-brand__logo i:nth-child(-n + 2) { top: 0; bottom: 0; left: calc(50% - var(--_half) * 1.25); width: 1px; animation: bora-brand-tall 900ms 200ms var(--_ease) backwards; }
.bora-brand__logo i:nth-child(2) { left: calc(50% + var(--_half) * 1.25); }
.bora-brand__logo i:nth-child(n + 3) { right: 0; left: 0; top: calc(50% - var(--_half) * var(--_tall)); height: 1px; animation: bora-brand-wide 900ms 320ms var(--_ease) backwards; }
.bora-brand__logo i:nth-child(4) { top: calc(50% + var(--_half) * var(--_tall)); }
.bora-brand { --_tall: 0.72; }
.bora-brand [data-small] i { background: #ff9385; }
.bora-brand__logo b { position: absolute; top: 20px; left: calc(50% + min(var(--size), 74cqw) * 0.625 + 10px); color: #f7c677; font-size: 13px; font-weight: 500; font-variant-numeric: tabular-nums; white-space: nowrap; }
.bora-brand [data-small] b { color: #ffb4a8; }
.bora-brand__pull { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 30px; padding: 0 clamp(20px, 4cqw, 40px) 24px; }
.bora-brand__pull p { color: #d3e0eb; font-size: 14.5px; }
.bora-brand__pull label, .bora-brand__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.bora-brand input[type="range"] { flex: 0 1 260px; min-width: 0; height: 44px; margin: 0; background: none; color: inherit; appearance: none; cursor: grab; }
.bora-brand input::-webkit-slider-runnable-track { height: 2px; border-radius: 2px; background: currentColor; }
.bora-brand input::-moz-range-track { height: 2px; border-radius: 2px; background: currentColor; }
.bora-brand input::-webkit-slider-thumb { width: 26px; height: 26px; margin-top: -12px; border: 0; border-radius: 14px 5px 14px 5px; background: #f0b04f; appearance: none; transition: scale 260ms var(--_ease); }
.bora-brand input::-moz-range-thumb { width: 26px; height: 26px; border: 0; border-radius: 14px 5px 14px 5px; background: #f0b04f; }
.bora-brand input:active::-webkit-slider-thumb { scale: 1.18; }
.bora-brand input:focus-visible { outline: 2px solid #f0b04f; outline-offset: 2px; border-radius: 12px; }
.bora-brand__colors { position: relative; display: flex; gap: 6px; min-height: 330px; margin: 6px 10px; }
.bora-brand__colors button { position: relative; display: flex; flex: 1 1 0; flex-direction: column; justify-content: end; align-items: start; min-width: 0; margin: 0; padding: 22px; overflow: clip; border: 0; border-radius: 40px 13px 40px 13px; background: var(--color); color: var(--on); box-shadow: inset 0 0 0 1px var(--_edge); font: inherit; text-align: start; cursor: pointer; animation: bora-brand-rise 900ms calc(var(--i) * 70ms) var(--_ease) backwards; transition: flex-grow 760ms var(--_ease); }
.bora-brand__colors button:is(:hover, :focus-visible, [data-copied]) { flex-grow: 2.2; }
.bora-brand__colors button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-brand__colors strong { font-size: 20px; font-weight: 550; letter-spacing: -0.03em; white-space: nowrap; }
.bora-brand__colors span { font-size: 14px; line-height: 20px; }
.bora-brand__colors em { position: absolute; top: 22px; left: 22px; font-size: 14px; font-style: normal; font-variant-numeric: tabular-nums; }
.bora-brand__colors [data-copied] em { animation: bora-brand-rise 420ms var(--_ease); }
.bora-brand__type { display: grid; gap: 20px; margin: 0 10px 10px; padding: 40px clamp(20px, 4cqw, 48px) 26px; border-radius: 52px 16px 52px 16px; background: var(--_subtle); }
.bora-brand textarea { display: block; box-sizing: border-box; width: 100%; margin: 0; padding: 4px 0; border: 0; outline: 0; background: none; color: inherit; font-family: var(--family, inherit); font-size: clamp(38px, 8cqw, 112px); font-weight: var(--weight); line-height: 1.02; letter-spacing: -0.055em; resize: none; field-sizing: content; transition: font-weight 160ms; }
.bora-brand textarea:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; border-radius: 12px; }
.bora-brand__type > div { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 18px; }
.bora-brand__type strong { flex: 1 1 140px; font-weight: 550; }
.bora-brand__type output { min-width: 2.200em; font-variant-numeric: tabular-nums; }
.bora-brand__type label { color: var(--_muted); font-size: 14px; }
.bora-brand footer { padding: 12px 30px 26px; color: var(--_muted); font-size: 13px; line-height: 20px; }
@container (min-width: 860px) { .bora-brand__intro { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); align-items: end; padding-block: 62px 48px; } .bora-brand__logo { min-height: 420px; } }
@container (max-width: 640px) { .bora-brand__colors { flex-direction: column; } .bora-brand__colors button { min-height: 104px; } .bora-brand__colors em { right: 22px; left: auto; } }
@keyframes bora-brand-draw { from { opacity: 0; transform: scale(0.86); } }
@keyframes bora-brand-tall { from { transform: scaleY(0); } }
@keyframes bora-brand-wide { from { transform: scaleX(0); } }
@keyframes bora-brand-rise { from { opacity: 0; transform: translateY(30px); } }
@media (prefers-reduced-motion: reduce) { .bora-brand * { animation: none !important; transition: none !important; } }
`;
