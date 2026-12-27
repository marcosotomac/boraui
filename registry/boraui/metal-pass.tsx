"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

export type MetalPassProps = {
  /** Who carries it. */
  name: string;
  /** What it opens, such as a plan or an event. */
  title: string;
  /** A short line under the name. */
  note?: string;
  /** Engraved in the corner. */
  number?: string;
  /** A logo or a mark. */
  logo?: ReactNode;
  /** What the back says. With it, a press turns the card. */
  back?: ReactNode;
  /** The metal. */
  metal?: "navy" | "steel" | "brass";
  className?: string;
};

/** A pass cut from brushed metal. The light moves with your hand, and it turns over when you press it. */
export function MetalPass({ name, title, note, number, logo, back, metal = "navy", className }: MetalPassProps) {
  const [turned, setTurned] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const now = useRef({ x: 0, y: 0, dx: 0, dy: 0, toX: 0, toY: 0, request: 0 });
  useEffect(() => () => cancelAnimationFrame(now.current.request), []);

  function draw() {
    const at = now.current, box = card.current;
    at.request = 0;
    if (!box) return;
    at.dx = (at.dx + (at.toX - at.x) * 0.09) * 0.75;
    at.dy = (at.dy + (at.toY - at.y) * 0.09) * 0.75;
    at.x += at.dx; at.y += at.dy;
    box.style.setProperty("--x", at.x.toFixed(4));
    box.style.setProperty("--y", at.y.toFixed(4));
    if (Math.abs(at.dx) + Math.abs(at.dy) + Math.abs(at.toX - at.x) + Math.abs(at.toY - at.y) > 0.002) at.request = requestAnimationFrame(draw);
  }
  function lean(x: number, y: number) {
    now.current.toX = x;
    now.current.toY = y;
    if (!now.current.request) now.current.request = requestAnimationFrame(draw);
  }
  function follow(event: PointerEvent) {
    const area = event.currentTarget.getBoundingClientRect();
    lean(((event.clientX - area.left) / area.width) * 2 - 1, ((event.clientY - area.top) / area.height) * 2 - 1);
  }

  const face = (
    <>
      <span className="bora-pass__top"><b>{title}</b>{logo && <span aria-hidden="true">{logo}</span>}</span>
      <span className="bora-pass__name">{name}{note && <small>{note}</small>}</span>
      {number && <span className="bora-pass__number">{number}</span>}
    </>
  );
  return (
    <>
      <style href="bora-metal-pass" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-pass ${className}` : "bora-pass"} onPointerMove={follow} onPointerLeave={() => lean(0, 0)}>
        <div ref={card} className="bora-pass__card" data-metal={metal} data-turned={turned || undefined}>
          <div className="bora-pass__turn">
            <div className="bora-pass__face" inert={turned}>{face}</div>
            {back && <div className="bora-pass__face" data-back inert={!turned}>{back}</div>}
          </div>
          {back && <button type="button" aria-pressed={turned} aria-label={`Turn over the pass of ${name}`} onClick={() => setTurned(!turned)} />}
        </div>
      </div>
    </>
  );
}

const css = `
.bora-pass {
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
:where(.dark, [data-theme="dark"]) .bora-pass {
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
.bora-pass { display: grid; place-items: center; width: 100%; padding: 22px 0; perspective: 1000px; }
.bora-pass__card { --x: 0; --y: 0; --tint: #3a3a38; --deep: #1a1a19; --shine: #a3a19a; --cut: #ece9e1; position: relative; width: min(350px, 100%); aspect-ratio: 1.586; color: var(--cut); transform-style: preserve-3d; transform: rotateX(calc(var(--y) * -11deg)) rotateY(calc(var(--x) * 15deg)); }
.bora-pass__card[data-metal="steel"] { --tint: #b9c1c9; --deep: #8b96a1; --shine: #ffffff; --cut: #1c2833; }
.bora-pass__card[data-metal="brass"] { --tint: #c79a4b; --deep: #9a6d22; --shine: #ffe7b4; --cut: #2b1c05; }
.bora-pass__turn { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform 1100ms cubic-bezier(0.3, 1.25, 0.45, 1); }
[data-turned] > .bora-pass__turn { transform: rotateY(180deg); }
.bora-pass__face { position: absolute; inset: 0; display: flex; flex-direction: column; box-sizing: border-box; padding: 22px 24px; overflow: hidden; border-radius: 26px 9px 26px 9px; backface-visibility: hidden; -webkit-backface-visibility: hidden; background:
  linear-gradient(calc(102deg + var(--x) * 14deg), transparent calc(24% + var(--x) * 34%), color-mix(in srgb, var(--shine) 62%, transparent) calc(46% + var(--x) * 34%), transparent calc(70% + var(--x) * 34%)),
  repeating-linear-gradient(0.4deg, rgb(255 255 255 / 0.055) 0 1px, rgb(0 0 0 / 0.05) 1px 2px, transparent 2px 3px),
  linear-gradient(160deg, var(--tint), var(--deep));
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.42), inset 0 0 0 1px rgb(255 255 255 / 0.13), inset 0 -2px 3px rgb(0 0 0 / 0.26), calc(var(--x) * -16px) calc(24px + var(--y) * -10px) 40px -18px rgb(8 20 34 / 0.62); }
.bora-pass__face[data-back] { transform: rotateY(180deg); font-size: 13.5px; line-height: 1.55; }
.bora-pass__top { display: flex; align-items: start; justify-content: space-between; }
.bora-pass__top b { font-size: 14px; font-weight: 550; letter-spacing: -0.01em; }
.bora-pass__face > * { text-shadow: 0 1px 0 color-mix(in srgb, var(--shine) 24%, transparent); }
.bora-pass__name { display: grid; gap: 3px; margin-top: auto; font-size: clamp(19px, 5.6vw, 23px); font-weight: 500; line-height: 1.15; letter-spacing: -0.035em; }
.bora-pass__name small { font-size: 13px; letter-spacing: 0; opacity: 0.88; }
.bora-pass__number { position: absolute; right: 24px; bottom: 22px; font-size: 13px; font-variant-numeric: tabular-nums; }
.bora-pass__card > button { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; border-radius: 26px 9px 26px 9px; background: none; cursor: pointer; transform: translateZ(1px); }
.bora-pass__card > button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 5px; }
@media (prefers-reduced-motion: reduce) { .bora-pass__card { transform: none; } .bora-pass__turn { transition: none; } }
`;
