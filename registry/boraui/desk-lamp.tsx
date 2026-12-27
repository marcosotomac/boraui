"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export type DeskLampProps = {
  /** What is on the wall. It stays readable with the light off. */
  children: ReactNode;
  /** Whether the lamp starts on. */
  defaultOn?: boolean;
  /** Pixels around the point that the light reaches. */
  spread?: number;
  className?: string;
};

const UPPER = 96;
const LOWER = 104;

/** A desk lamp that looks where you look. Its light follows the cursor over whatever you put on the wall. */
export function DeskLamp({ children, defaultOn = true, spread = 185, className }: DeskLampProps) {
  const [on, setOn] = useState(defaultOn);
  const root = useRef<HTMLDivElement>(null);
  const lower = useRef<SVGGElement>(null);
  const upper = useRef<SVGGElement>(null);
  const head = useRef<SVGGElement>(null);
  const beam = useRef<SVGPathElement>(null);
  const fade = useRef<SVGLinearGradientElement>(null);
  const id = useId();

  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const look = { x: 0, y: 0, dx: 0, dy: 0, toX: 0, toY: 0 };
    let request = 0;
    const rest = () => { look.toX = box.offsetWidth * 0.6; look.toY = box.offsetHeight * 0.36; };

    function draw() {
      if (!box) return;
      const wide = box.offsetWidth, high = box.offsetHeight, baseX = 66, baseY = high - 30;
      // The head stays behind the light, as far as the arms let it
      let x = Math.min(wide * 0.31, 40 + look.x * 0.24), y = Math.min(high - 96, 46 + look.y * 0.5);
      const far = Math.hypot(x - baseX, y - baseY), most = UPPER + LOWER - 6, least = 44;
      const fit = Math.min(most, Math.max(least, far)) / (far || 1);
      x = baseX + (x - baseX) * fit; y = baseY + (y - baseY) * fit;
      const long = Math.hypot(x - baseX, y - baseY), way = Math.atan2(y - baseY, x - baseX);
      const bend = Math.acos(Math.min(1, Math.max(-1, (LOWER ** 2 + long ** 2 - UPPER ** 2) / (2 * LOWER * long))));
      const first = way - bend, elbowX = baseX + Math.cos(first) * LOWER, elbowY = baseY + Math.sin(first) * LOWER;
      const second = Math.atan2(y - elbowY, x - elbowX), aim = Math.atan2(look.y - y, look.x - x), deg = 180 / Math.PI;
      lower.current?.setAttribute("transform", `translate(${baseX} ${baseY}) rotate(${first * deg})`);
      upper.current?.setAttribute("transform", `translate(${elbowX} ${elbowY}) rotate(${second * deg})`);
      head.current?.setAttribute("transform", `translate(${x} ${y}) rotate(${aim * deg})`);
      const away = Math.hypot(look.x - x, look.y - y), size = spread * (0.72 + Math.min(1, away / 420) * 0.4);
      const px = Math.cos(aim + Math.PI / 2), py = Math.sin(aim + Math.PI / 2), mx = x + Math.cos(aim) * 33, my = y + Math.sin(aim) * 33;
      beam.current?.setAttribute("d", `M${mx + px * 23} ${my + py * 23}L${look.x + px * size * 0.82} ${look.y + py * size * 0.82}L${look.x - px * size * 0.82} ${look.y - py * size * 0.82}L${mx - px * 23} ${my - py * 23}Z`);
      for (const [name, value] of [["x1", mx], ["y1", my], ["x2", look.x], ["y2", look.y]] as const) fade.current?.setAttribute(name, String(value));
      box.style.setProperty("--x", `${look.x}px`);
      box.style.setProperty("--y", `${look.y}px`);
      box.style.setProperty("--size", `${size}px`);
    }
    function step() {
      request = 0;
      look.dx = (look.dx + (look.toX - look.x) * 0.04) * 0.78;
      look.dy = (look.dy + (look.toY - look.y) * 0.04) * 0.78;
      if (calm) { look.x = look.toX; look.y = look.toY; look.dx = look.dy = 0; }
      look.x += look.dx; look.y += look.dy;
      draw();
      if (Math.abs(look.dx) + Math.abs(look.dy) + Math.abs(look.toX - look.x) + Math.abs(look.toY - look.y) > 0.3) request = requestAnimationFrame(step);
    }
    const wake = () => { if (!request) request = requestAnimationFrame(step); };
    const follow = (event: PointerEvent) => {
      const area = box.getBoundingClientRect(), zoom = area.width / box.offsetWidth || 1;
      look.toX = (event.clientX - area.left) / zoom;
      look.toY = (event.clientY - area.top) / zoom;
      wake();
    };
    /** With the keyboard, the light goes to what has the focus. */
    const focus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest(".bora-lamp__switch") || !target.matches(":focus-visible")) return;
      const area = box.getBoundingClientRect(), it = target.getBoundingClientRect(), zoom = area.width / box.offsetWidth || 1;
      look.toX = (it.left + it.width / 2 - area.left) / zoom;
      look.toY = (it.top + it.height / 2 - area.top) / zoom;
      wake();
    };
    const back = () => { rest(); wake(); };
    const size = new ResizeObserver(() => { rest(); look.x = look.toX; look.y = look.toY; draw(); });
    size.observe(box);
    box.addEventListener("pointermove", follow);
    box.addEventListener("pointerdown", follow);
    box.addEventListener("pointerleave", back);
    box.addEventListener("focusin", focus);
    return () => {
      cancelAnimationFrame(request);
      size.disconnect();
      box.removeEventListener("pointermove", follow);
      box.removeEventListener("pointerdown", follow);
      box.removeEventListener("pointerleave", back);
      box.removeEventListener("focusin", focus);
    };
  }, [spread]);

  return (
    <>
      <style href="bora-desk-lamp" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-lamp ${className}` : "bora-lamp"} data-on={on || undefined}>
        <div className="bora-lamp__wall">{children}</div>
        <div className="bora-lamp__night" />
        <svg aria-hidden="true">
          <defs><linearGradient ref={fade} id={`${id}-beam`} gradientUnits="userSpaceOnUse"><stop stopColor="#ffdf97" /><stop offset="0.35" stopColor="#ffdf97" stopOpacity="0.55" /><stop offset="1" stopColor="#ffdf97" stopOpacity="0" /></linearGradient></defs>
            <path ref={beam} fill={`url(#${id}-beam)`} className="bora-lamp__beam" />
          <g ref={lower}><path className="bora-lamp__arm" d={`M0 0H${LOWER}`} /><path className="bora-lamp__spring" d={`M12 -7H${LOWER - 22}`} /></g>
          <g ref={upper}><path className="bora-lamp__arm" d={`M0 0H${UPPER}`} /><circle className="bora-lamp__joint" r="7.5" /></g>
          <g ref={head}>
            <circle className="bora-lamp__bulb" cx="29" r="13" />
            <path className="bora-lamp__shade" d="M-15 -8C-15 -13 -9 -14 -4 -13L33 -27C36 -28 37 -26 37 -23V23C37 26 36 28 33 27L-4 13C-9 14 -15 13 -15 8Z" />
            <path className="bora-lamp__shine" d="M-6 -7.500 28 -19" />
            <circle className="bora-lamp__joint" r="6" />
          </g>
        </svg>
        <button type="button" className="bora-lamp__switch" aria-pressed={on} aria-label="Lamp" onClick={() => setOn(!on)}><i /></button>
      </div>
    </>
  );
}

const css = `
.bora-lamp {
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
:where(.dark, [data-theme="dark"]) .bora-lamp {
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
.bora-lamp { --x: 60%; --y: 36%; --size: 185px; position: relative; isolation: isolate; width: 100%; min-height: 340px; overflow: hidden; border-radius: 34px 11px 34px 11px; background: #efe4cb; color: #22211f; box-shadow: var(--_shadow); }
.bora-lamp__wall { display: grid; align-content: center; box-sizing: border-box; min-height: inherit; padding: 34px 30px 34px 43%; }
.bora-lamp__night { position: absolute; inset: 0; pointer-events: none; background: #0f0f0e; opacity: 0; transition: opacity 700ms;
  mask-image: radial-gradient(circle at var(--x) var(--y), transparent calc(var(--size) * 0.42), rgb(0 0 0 / 0.1) calc(var(--size) * 0.66), rgb(0 0 0 / 0.42) calc(var(--size) * 0.92), rgb(0 0 0 / 0.82) calc(var(--size) * 1.18), #000 calc(var(--size) * 1.5)); }
.bora-lamp[data-on] .bora-lamp__night { opacity: 0.9; }
.bora-lamp > svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; fill: none; stroke-linecap: round; }
.bora-lamp__beam { opacity: 0; transition: opacity 500ms; }
.bora-lamp[data-on] .bora-lamp__beam { opacity: 0.3; }
.bora-lamp__arm { stroke: #4b4b48; stroke-width: 7; }
.bora-lamp__spring { stroke: #c58a33; stroke-width: 2.2; stroke-dasharray: 2.5 3.5; stroke-linecap: butt; }
.bora-lamp__joint { fill: #c58a33; }
.bora-lamp__shade { fill: #2f2f2d; stroke: rgb(255 255 255 / 0.12); }
.bora-lamp__shine { stroke: #a5a5a0; stroke-width: 2.4; }
.bora-lamp__bulb { fill: #cfc7b4; transition: fill 400ms; }
.bora-lamp[data-on] .bora-lamp__bulb { fill: #ffd67c; }
.bora-lamp__switch { position: absolute; bottom: 14px; left: 22px; display: grid; place-items: center; width: 88px; height: 26px; margin: 0; padding: 0; border: 0; border-radius: 13px 13px 7px 7px; background: linear-gradient(#4a4a47, #292927); box-shadow: 0 10px 18px -8px rgb(0 0 0 / 0.6), inset 0 1px 0 rgb(255 255 255 / 0.2); cursor: pointer; }
.bora-lamp__switch::after { content: ""; position: absolute; inset: -9px -6px; }
.bora-lamp__switch i { width: 26px; height: 8px; border-radius: 4px; background: #141413; box-shadow: inset 12px 0 0 #a3a29c; transition: box-shadow 320ms var(--_ease); }
.bora-lamp__switch[aria-pressed="true"] i { box-shadow: inset -13px 0 0 #f2b551; }
.bora-lamp__switch:focus-visible { outline: 2px solid #f2b551; outline-offset: 4px; }
@media (max-width: 480px) { .bora-lamp__wall { padding: 26px 22px 150px; align-content: start; } }
@media (prefers-reduced-motion: reduce) { .bora-lamp * { transition: none !important; } }
`;
