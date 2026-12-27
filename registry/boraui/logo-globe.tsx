"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type LogoGlobeItem = { id: string; name: string; note?: string; logo: ReactNode };

export type LogoGlobeProps = {
  /** Twelve to thirty look best. */
  items: LogoGlobeItem[];
  /** The one in front at first. */
  defaultActive?: string;
  /** Called when someone brings one to the front. */
  onSelect?: (id: string) => void;
  /** Accessible name of the globe. */
  label?: string;
  className?: string;
};

type Point = [number, number, number];
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** Spreads points evenly over a ball. */
const spread = (count: number): Point[] => Array.from({ length: count }, (_, i) => {
  const y = 1 - ((i + 0.5) / count) * 2, wide = Math.sqrt(1 - y * y);
  return [Math.cos(i * GOLDEN) * wide, y, Math.sin(i * GOLDEN) * wide];
});
const dust = spread(260);
/** Turns a point sideways, then up or down. */
const spin = ([x, y, z]: Point, yaw: number, pitch: number): Point => {
  const a = x * Math.cos(yaw) + z * Math.sin(yaw), b = z * Math.cos(yaw) - x * Math.sin(yaw);
  return [a, y * Math.cos(pitch) - b * Math.sin(pitch), y * Math.sin(pitch) + b * Math.cos(pitch)];
};

/** Everything you connect, on a globe you can throw. Press one and it comes to the front. */
export function LogoGlobe({ items, defaultActive, onSelect, label = "Apps", className }: LogoGlobeProps) {
  const [active, setActive] = useState(() => Math.max(0, items.findIndex((item) => item.id === defaultActive)));
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const go = useRef<(index: number) => void>(() => {});
  const dragged = useRef(false);
  const start = useRef(active);

  useEffect(() => {
    const box = root.current, view = canvas.current, pen = view?.getContext("2d");
    if (!box || !view || !pen) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = [...box.querySelectorAll<HTMLElement>("button")], places = spread(nodes.length);
    const now = { yaw: 0, pitch: 0, dy: 0, dp: 0 };
    let goal: { yaw: number; pitch: number } | null = null, request = 0, seen = false, held = false, over = false, sharp = 1;
    const facing = (index: number) => {
      const [x, y, z] = places[index];
      return { yaw: -Math.atan2(x, z), pitch: Math.atan2(y, Math.hypot(x, z)) };
    };
    Object.assign(now, facing(start.current));

    function draw() {
      if (!box || !view || !pen) return;
      const size = box.offsetWidth, radius = size * 0.39;
      nodes.forEach((node, i) => {
        const [x, y, z] = spin(places[i], now.yaw, now.pitch), near = (z + 1) / 2;
        node.style.transform = `translate(-50%, -50%) translate(${x * radius * (1 + z * 0.1)}px, ${y * radius * (1 + z * 0.1)}px) scale(${0.42 + near * 0.72})`;
        node.style.zIndex = String(Math.round(near * 100));
        node.style.opacity = String(0.16 + near ** 1.6 * 0.84);
      });
      pen.setTransform(sharp, 0, 0, sharp, 0, 0);
      pen.clearRect(0, 0, size, size);
      pen.fillStyle = getComputedStyle(box).getPropertyValue("--_line");
      for (const point of dust) {
        const [x, y, z] = spin(point, now.yaw, now.pitch);
        pen.globalAlpha = 0.08 + (z + 1) * 0.2;
        pen.beginPath();
        pen.arc(size / 2 + x * radius * 0.94, size / 2 + y * radius * 0.94, 0.7 + (z + 1) * 0.42, 0, 7);
        pen.fill();
      }
    }
    function step() {
      request = 0;
      if (!seen) return;
      if (goal) {
        const turn = Math.atan2(Math.sin(goal.yaw - now.yaw), Math.cos(goal.yaw - now.yaw));
        now.dy = (now.dy + turn * 0.012) * 0.84;
        now.dp = (now.dp + (goal.pitch - now.pitch) * 0.012) * 0.84;
        if (Math.abs(turn) + Math.abs(goal.pitch - now.pitch) + Math.abs(now.dy) < 0.002) { now.dy = now.dp = 0; goal = null; draw(); return; }
      } else if (!held) {
        now.dy *= 0.965; now.dp *= 0.94;
        if (Math.abs(now.dy) + Math.abs(now.dp) < 0.0004) return;
      }
      if (!held) { now.yaw += now.dy; now.pitch += now.dp; }
      if (!goal) now.pitch = Math.max(-1.2, Math.min(1.2, now.pitch));
      draw();
      if (!held) request = requestAnimationFrame(step);
    }
    const run = () => { if (!request) request = requestAnimationFrame(step); };
    go.current = (index) => {
      goal = facing(index);
      if (calm) { Object.assign(now, goal, { dy: 0, dp: 0 }); goal = null; draw(); } else run();
    };

    let last = { x: 0, y: 0 }, from = { x: 0, y: 0 };
    const down = (event: PointerEvent) => {
      if (event.button) return;
      held = true; goal = null; dragged.current = false;
      last = from = { x: event.clientX, y: event.clientY };
      now.dy = now.dp = 0;
    };
    const move = (event: PointerEvent) => {
      if (!held) {
        // The breeze of a passing hand
        if (event.pointerType === "mouse" && over && !goal && !calm) { now.dy = Math.max(-0.02, Math.min(0.02, now.dy + event.movementX * 0.00012)); now.dp = Math.max(-0.012, Math.min(0.012, now.dp - event.movementY * 0.00008)); run(); }
        over = true;
        return;
      }
      const reach = box.getBoundingClientRect().width * 0.39;
      if (!dragged.current && Math.hypot(event.clientX - from.x, event.clientY - from.y) > 5) { dragged.current = true; box.setPointerCapture(event.pointerId); box.dataset.held = ""; }
      const dx = (event.clientX - last.x) / reach, dy = (event.clientY - last.y) / reach;
      last = { x: event.clientX, y: event.clientY };
      now.dy = now.dy * 0.4 + dx * 0.6; now.dp = now.dp * 0.4 - dy * 0.6;
      now.yaw += dx; now.pitch = Math.max(-1.2, Math.min(1.2, now.pitch - dy));
      run();
    };
    const up = () => { if (!held) return; held = false; delete box.dataset.held; if (calm) now.dy = now.dp = 0; run(); };
    const leave = () => { over = false; };
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    const size = new ResizeObserver(() => { sharp = Math.min(2, devicePixelRatio); view.width = view.height = box.offsetWidth * sharp; draw(); });
    size.observe(box);
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) run(); });
    watch.observe(box);
    return () => {
      cancelAnimationFrame(request);
      size.disconnect();
      watch.disconnect();
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
  }, [items]);

  function show(index: number) {
    setActive(index);
    start.current = index;
    go.current(index);
    onSelect?.(items[index].id);
  }
  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    const next = (active + by + items.length) % items.length;
    show(next);
    root.current?.querySelectorAll("button")[next]?.focus();
  }

  return (
    <>
      <style href="bora-logo-globe" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-globe ${className}` : "bora-globe"}>
        <div ref={root} className="bora-globe__ball" role="group" aria-label={label} onKeyDown={keys}>
          <canvas ref={canvas} aria-hidden="true" />
          {items.map((item, index) => (
            <button key={item.id} type="button" aria-label={item.name} aria-pressed={index === active} tabIndex={index === active ? 0 : -1} onDragStart={(event) => event.preventDefault()} onClick={() => { if (!dragged.current) show(index); dragged.current = false; }}>
              {item.logo}
            </button>
          ))}
        </div>
        {items[active] && <p key={items[active].id} aria-live="polite"><strong>{items[active].name}</strong>{items[active].note && <span>{items[active].note}</span>}</p>}
      </div>
    </>
  );
}

const css = `
.bora-globe {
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
:where(.dark, [data-theme="dark"]) .bora-globe {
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
.bora-globe { display: grid; justify-items: center; gap: 4px; width: 100%; color: var(--_ink); }
.bora-globe__ball { position: relative; width: min(330px, 100%); aspect-ratio: 1; touch-action: pan-y; cursor: grab; user-select: none; -webkit-user-select: none; }
.bora-globe__ball[data-held] { cursor: grabbing; }
.bora-globe__ball canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.bora-globe button { position: absolute; top: 50%; left: 50%; display: grid; place-items: center; width: 52px; height: 52px; margin: 0; padding: 0; border: 0; border-radius: 18px 6px 18px 6px; background: var(--_surface); color: inherit; box-shadow: var(--_shadow); cursor: inherit; transform: translate(-50%, -50%); will-change: transform; }
.bora-globe button::after { content: ""; position: absolute; inset: -4px; border: 2px solid #c98625; border-radius: 22px 9px 22px 9px; opacity: 0; scale: 0.86; transition: opacity 300ms, scale 520ms var(--_ease); }
.bora-globe button[aria-pressed="true"]::after { opacity: 1; scale: 1; }
.bora-globe button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-globe p { display: grid; justify-items: center; min-height: 42px; margin: 0; font-size: 15px; animation: bora-globe-in 520ms var(--_ease); }
.bora-globe strong { font-weight: 550; letter-spacing: -0.02em; }
.bora-globe span { color: var(--_muted); font-size: 13px; }
@keyframes bora-globe-in { from { opacity: 0; transform: translateY(7px); } }
@media (prefers-reduced-motion: reduce) { .bora-globe * { animation: none !important; transition: none !important; } }
`;
