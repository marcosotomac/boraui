"use client";

import { useEffect, useId, useRef, type KeyboardEvent, type PointerEvent } from "react";

export type PortraitKiteProps = {
  /** A square photo works best, with the face in the middle. */
  src: string;
  /** Who is in the photo. */
  alt: string;
  /** Width of the kite in pixels. */
  size?: number;
  /** Where it likes to fly, from 0 to 1 of the box: [across, down]. */
  home?: [x: number, y: number];
  /** Where the string is held, from 0 to 1 of the box: [across, down]. */
  hand?: [x: number, y: number];
  /** Bows on the tail. */
  bows?: number;
  className?: string;
};

const LINK = 21;

/** A portrait that flies. The string pulls, the tail follows, and people can grab it or blow it away. */
export function PortraitKite({ src, alt, size = 220, home = [0.5, 0.36], hand = [0.5, 1], bows = 6, className }: PortraitKiteProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const root = useRef<HTMLDivElement>(null);
  const kite = useRef<HTMLButtonElement>(null);
  const string = useRef<SVGPathElement>(null);
  const tail = useRef<SVGPathElement>(null);
  const knots = useRef<SVGGElement>(null);
  const air = useRef({ push: 0, lift: 0, x: 0, y: 0, held: undefined as undefined | { x: number; y: number }, moved: 0, blow: () => {} });
  const [homeX, homeY] = home;
  const [handX, handY] = hand;

  useEffect(() => {
    const el = root.current!;
    const links = bows * 2 + 2;
    const tall = size * (280 / 240);
    let [w, h, scale] = [el.clientWidth, el.clientHeight, 1];
    let [x, y, vx, vy, turn, time, last, frame, visible] = [w * homeX, h * homeY, 0, 0, 0, 0, 0, 0, true];
    const chain = Array.from({ length: links }, (_, i) => ({ x, y: y + tall / 2 + i * LINK, px: x, py: y + tall / 2 + i * LINK }));
    const still = typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches;

    function step(dt: number) {
      const a = air.current;
      time += dt;
      const gust = Math.sin(time * 0.7) * 0.6 + Math.sin(time * 1.9 + 1) * 0.25 + a.push;
      const goal = a.held ?? { x: w * homeX + gust * Math.min(46, w * 0.06) + a.x * 26, y: h * homeY + Math.sin(time * 1.1) * 11 + a.y * 16 - a.lift * 46 };
      const pull = a.held ? 130 : 15;
      vx += ((goal.x - x) * pull - vx * (a.held ? 17 : 3.4)) * dt;
      vy += ((goal.y - y) * pull - vy * (a.held ? 17 : 3.4)) * dt;
      x += vx * dt;
      y += vy * dt;
      a.push *= 1 - 1.1 * dt;
      a.lift *= 1 - 1.3 * dt;
      const lean = Math.max(-34, Math.min(34, vx * 0.055 + gust * 5 + (x - w * handX) * 0.012));
      turn += (lean - turn) * Math.min(1, dt * 6);
      // The tail is a rope: it falls, the wind takes it, and every link keeps its length
      const r = (turn * Math.PI) / 180;
      chain[0].x = x - Math.sin(r) * tall * 0.47;
      chain[0].y = y + Math.cos(r) * tall * 0.47;
      for (let i = 1; i < links; i++) {
        const p = chain[i];
        const [dx, dy] = [(p.x - p.px) * 0.975, (p.y - p.py) * 0.975];
        [p.px, p.py] = [p.x, p.y];
        p.x += dx + (Math.sin(time * 2.3 - i * 0.55) * 150 + gust * 170) * dt * dt;
        p.y += dy + 560 * dt * dt;
      }
      for (let turnOf = 0; turnOf < 5; turnOf++) for (let i = 1; i < links; i++) {
        const [p, q] = [chain[i - 1], chain[i]];
        const [dx, dy] = [q.x - p.x, q.y - p.y];
        const far = Math.hypot(dx, dy) || 1;
        const fix = (far - LINK) / far;
        const share = i === 1 ? 1 : 0.5;
        q.x -= dx * fix * share;
        q.y -= dy * fix * share;
        if (i > 1) { p.x += dx * fix * 0.5; p.y += dy * fix * 0.5; }
      }
    }
    function draw() {
      kite.current!.style.transform = `translate(${x - size / 2}px, ${y - tall / 2}px) rotate(${turn}deg)`;
      const [hx, hy] = [w * handX, h * handY];
      const sag = Math.max(8, 46 - Math.hypot(vx, vy) * 0.12);
      string.current!.setAttribute("d", `M${x} ${y}Q${(x + hx) / 2 + sag} ${(y + hy) / 2 + sag} ${hx} ${hy}`);
      let d = `M${chain[0].x} ${chain[0].y}`;
      for (let i = 1; i < links - 1; i++) d += `Q${chain[i].x} ${chain[i].y} ${(chain[i].x + chain[i + 1].x) / 2} ${(chain[i].y + chain[i + 1].y) / 2}`;
      tail.current!.setAttribute("d", d);
      [...knots.current!.children].forEach((bow, k) => {
        const i = k * 2 + 2;
        const [p, q] = [chain[i - 1], chain[i]];
        bow.setAttribute("transform", `translate(${(p.x + q.x) / 2} ${(p.y + q.y) / 2}) rotate(${(Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI - 90}) scale(${1.250 - k * 0.07})`);
      });
    }
    function loop(now: number) {
      const passed = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      for (let left = passed; left > 0; left -= 1 / 120) step(Math.min(left, 1 / 120));
      draw();
      frame = visible ? requestAnimationFrame(loop) : 0;
    }
    function settle() { for (let i = 0; i < 400; i++) step(1 / 120); draw(); }
    function measure() {
      const [ow, oh] = [w, h];
      [w, h] = [el.clientWidth, el.clientHeight];
      scale = el.getBoundingClientRect().width / w || 1;
      const [dx, dy] = [w * homeX - ow * homeX, h * homeY - oh * homeY];
      x += dx; y += dy;
      for (const p of chain) { p.x += dx; p.px += dx; p.y += dy; p.py += dy; }
      if (still) settle();
    }
    function onMove(event: globalThis.PointerEvent) {
      if (event.pointerType === "touch" && !air.current.held) return;
      const box = el.getBoundingClientRect();
      scale = box.width / w || 1;
      const [cx, cy] = [(event.clientX - box.left) / scale, (event.clientY - box.top) / scale];
      if (air.current.held) { air.current.moved += Math.hypot(cx - air.current.held.x, cy - air.current.held.y); air.current.held = { x: cx, y: cy }; return; }
      air.current.x = Math.max(-1, Math.min(1, (cx / w - 0.5) * 2));
      air.current.y = Math.max(-1, Math.min(1, (cy / h - 0.5) * 2));
    }
    function onUp() { if (air.current.held) { air.current.held = undefined; el.removeAttribute("data-held"); } }
    air.current.blow = () => { if (!still) { vx += (Math.random() < 0.5 ? -1 : 1) * 620; vy -= 380; air.current.push = 1.6; air.current.lift = 1; } };

    settle();
    el.dataset.ready = "";
    if (typeof ResizeObserver !== "function" || typeof IntersectionObserver !== "function") return;
    const sized = new ResizeObserver(measure);
    sized.observe(el);
    if (still) return () => sized.disconnect();
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = 0;
      if (visible && !frame) frame = requestAnimationFrame(loop);
    });
    seen.observe(el);
    addEventListener("pointermove", onMove);
    addEventListener("pointerup", onUp);
    addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(frame);
      frame = 0;
      visible = false;
      sized.disconnect();
      seen.disconnect();
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
    };
  }, [homeX, homeY, handX, handY, bows, size]);

  function grab(event: PointerEvent<HTMLButtonElement>) {
    if (event.button) return;
    const box = root.current!.getBoundingClientRect();
    const scale = box.width / root.current!.clientWidth || 1;
    air.current.held = { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
    air.current.moved = 0;
    root.current!.dataset.held = "";
  }
  return (
    <>
      <style href="bora-portrait-kite" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-portrait ${className}` : "bora-portrait"}>
        <svg className="bora-portrait__rope" aria-hidden="true">
          <path ref={string} />
          <path ref={tail} />
          <g ref={knots}>{Array.from({ length: bows }, (_, i) => <g key={i} data-tint={i % 4}><path d="M0 0C-4-9-15-11-17-4S-8 7 0 0C4 9 15 11 17 4S8-7 0 0Z" /></g>)}</g>
        </svg>
        <button ref={kite} type="button" className="bora-portrait__kite" style={{ width: size }} aria-label={`${alt}, on a kite. Press to send a gust.`} onPointerDown={grab} onClick={() => { if (air.current.moved < 8) air.current.blow(); }} onKeyDown={(event: KeyboardEvent) => { if (event.key === "Enter" || event.key === " ") air.current.moved = 0; }}>
          <svg viewBox="0 0 240 280" aria-hidden="true">
            <clipPath id={`${id}sail`}><path d="M110 18Q120 6 130 18L222 98Q232 107 225 119L131 262Q120 278 109 262L15 119Q8 107 18 98Z" /></clipPath>
            <path className="bora-portrait__cloth" d="M109 9Q120-3 131 9L231 95Q242 106 234 120L133 270Q120 288 107 270L6 120Q-2 106 9 95Z" />
            <image href={src} width="240" height="280" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}sail)`} />
            <path className="bora-portrait__stitch" d="M112 25Q120 16 128 25L215 101Q223 108 217 117L129 252Q120 264 111 252L23 117Q17 108 25 101Z" />
          </svg>
        </button>
      </div>
    </>
  );
}

const css = `
.bora-portrait {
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
:where(.dark, [data-theme="dark"]) .bora-portrait {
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
.bora-portrait { --_cloth: #ff7a59; --_a: #ffcf5c; --_b: #3b7dd8; --_c: #dd5f9c; --_d: #12a094; position: relative; width: 100%; height: 100%; min-height: 420px; }
.bora-portrait__rope { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.bora-portrait__rope > path { fill: none; stroke: currentColor; stroke-linecap: round; stroke-width: 1.500; opacity: 0.42; }
.bora-portrait__rope > path + path { stroke-width: 2; opacity: 0.6; }
.bora-portrait__rope g > g { fill: var(--_a); }
.bora-portrait__rope g > g[data-tint="1"] { fill: var(--_b); }
.bora-portrait__rope g > g[data-tint="2"] { fill: var(--_c); }
.bora-portrait__rope g > g[data-tint="3"] { fill: var(--_d); }
.bora-portrait__kite { position: absolute; top: 0; left: 0; display: block; margin: 0; padding: 0; border: 0; background: none; cursor: grab; touch-action: none; opacity: 0; clip-path: polygon(50% -6%, 108% 38%, 50% 108%, -8% 38%); will-change: transform; transition: opacity 500ms var(--_ease); }
.bora-portrait[data-ready] .bora-portrait__kite { opacity: 1; }
.bora-portrait[data-held] .bora-portrait__kite { cursor: grabbing; }
.bora-portrait__kite:focus-visible { outline: 0; }
.bora-portrait__kite:focus-visible .bora-portrait__cloth { stroke: var(--_focus); stroke-width: 5; }
.bora-portrait__kite > svg { display: block; width: 100%; overflow: visible; }
.bora-portrait__cloth { fill: var(--_cloth); transition: stroke 200ms; }
.bora-portrait__stitch { fill: none; stroke: #fff; stroke-dasharray: 5 6; stroke-linecap: round; stroke-width: 1.500; opacity: 0.55; }
`;
