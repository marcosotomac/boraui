"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type TwoWayPictureProps = {
  /** What you see from the left. A picture or any drawing. */
  front: ReactNode;
  /** What you see from the right. */
  back: ReactNode;
  /** The names of both views, read aloud as you turn it. */
  views: [string, string];
  /** What the picture is. */
  label: string;
  /** Vertical lenses across the picture. */
  ribs?: number;
  /** Width divided by height. */
  ratio?: number;
  className?: string;
};

/** Two pictures under one ribbed lens, like the cards that change when you tilt them. */
export function TwoWayPicture({ front, back, views, label, ribs = 22, ratio = 0.8, className }: TwoWayPictureProps) {
  const root = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const aim = useRef({ turn: 0, lean: 0, request: 0, to: 0, tilt: 0 });

  function turn(to: number, tilt = to * 2 - 1) {
    const now = aim.current;
    now.to = Math.min(1, Math.max(0, to));
    now.tilt = tilt;
    const input = slider.current;
    if (input) {
      input.value = String(Math.round(now.to * 100));
      input.setAttribute("aria-valuetext", views[now.to < 0.5 ? 0 : 1]);
    }
    if (!now.request) now.request = requestAnimationFrame(draw);
  }
  function draw() {
    const now = aim.current, box = root.current, top = cover.current;
    now.request = 0;
    if (!box || !top) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    now.turn += (now.to - now.turn) * (calm ? 1 : 0.2);
    now.lean += (now.tilt - now.lean) * (calm ? 1 : 0.2);
    // Each lens turns a little after the one before it
    const stops: string[] = [];
    for (let i = 0; i < ribs; i++) {
      const share = Math.min(1, Math.max(0, now.turn * 1.7 - (i / ribs) * 0.7));
      const start = (i / ribs) * 100, cut = start + (share * 100) / ribs, end = ((i + 1) / ribs) * 100 + 0.02;
      if (share > 0) stops.push(`transparent ${start}% ${cut}%`);
      if (share < 1) stops.push(`#000 ${cut}% ${end}%`);
    }
    const mask = now.turn < 0.002 ? "none" : now.turn > 0.998 ? "linear-gradient(transparent, transparent)" : `linear-gradient(90deg, ${stops.join(",")})`;
    top.style.maskImage = mask;
    top.style.setProperty("-webkit-mask-image", mask);
    box.style.setProperty("--turn", now.turn.toFixed(4));
    box.style.setProperty("--lean", now.lean.toFixed(4));
    if (Math.abs(now.to - now.turn) + Math.abs(now.tilt - now.lean) > 0.002) now.request = requestAnimationFrame(draw);
  }
  useEffect(() => () => cancelAnimationFrame(aim.current.request), []);

  return (
    <>
      <style href="bora-two-way-picture" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-twoway ${className}` : "bora-twoway"}>
        <div ref={root} className="bora-twoway__card" style={{ aspectRatio: ratio, ["--ribs" as string]: ribs }}
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse") return;
            const area = event.currentTarget.getBoundingClientRect();
            turn(((event.clientX - area.left) / area.width) * 1.3 - 0.15);
          }}
          onPointerLeave={(event) => event.pointerType === "mouse" && turn(aim.current.to < 0.5 ? 0 : 1, 0)}>
          <div className="bora-twoway__view" aria-hidden="true" inert>{back}</div>
          <div ref={cover} className="bora-twoway__view" data-front aria-hidden="true" inert>{front}</div>
          <span className="bora-twoway__lens" />
          <input ref={slider} type="range" min={0} max={100} step={10} defaultValue={0} aria-label={label} aria-valuetext={views[0]} onChange={(event) => turn(Number(event.target.value) / 100)} />
        </div>
      </div>
    </>
  );
}

const css = `
.bora-twoway {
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
:where(.dark, [data-theme="dark"]) .bora-twoway {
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
.bora-twoway { display: grid; justify-items: center; width: 100%; perspective: 900px; color: var(--_ink); }
.bora-twoway__card { --turn: 0; --lean: 0; position: relative; isolation: isolate; width: min(260px, 100%); overflow: hidden; border-radius: 26px 9px 26px 9px; background: #1b1b1a; box-shadow: var(--_shadow-float); transform: rotateY(calc(var(--lean) * 13deg)); }
.bora-twoway__view { position: absolute; inset: 0 -9px; display: grid; transform: translateX(calc((1 - var(--turn)) * 9px)); }
.bora-twoway__view[data-front] { transform: translateX(calc(var(--turn) * -9px)); }
.bora-twoway__view > * { width: 100%; height: 100%; min-height: 0; object-fit: cover; }
.bora-twoway__lens { position: absolute; inset: 0; pointer-events: none; background:
  linear-gradient(105deg, transparent 32%, rgb(255 255 255 / 0.26) 50%, transparent 68%) calc(50% + var(--lean) * -90%) 0 / 260% 100% no-repeat,
  repeating-linear-gradient(90deg, rgb(255 255 255 / 0.13) 0, rgb(255 255 255 / 0.02) calc(100% / var(--ribs) * 0.35), rgb(0 0 0 / 0.1) calc(100% / var(--ribs) * 0.96), rgb(255 255 255 / 0.13) calc(100% / var(--ribs))); }
.bora-twoway input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; touch-action: pan-y; }
.bora-twoway__card:has(:focus-visible) { outline: 2px solid var(--_focus); outline-offset: 4px; }
@media (prefers-reduced-motion: reduce) { .bora-twoway__card { transform: none; } }
`;
