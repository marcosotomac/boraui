"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type LooseLogosItem = { id: string; name: string; logo: ReactNode };

export type LooseLogosProps = {
  /** Eight to twenty fill the box well. */
  items: LooseLogosItem[];
  /** Makes each one a button. Dragging it doesn't count as a press. */
  onSelect?: (id: string) => void;
  /** Width of each piece in pixels. */
  size?: number;
  /** Height of the box in pixels. */
  height?: number;
  /** Accessible name of the list. */
  label?: string;
  className?: string;
};

type Puck = { x: number; y: number; vx: number; vy: number; angle: number; r: number };

/** Logos with weight. They fall, roll and pile up, and you can pick one up and throw it. */
export function LooseLogos({ items, onSelect, size = 58, height = 300, label = "Apps", className }: LooseLogosProps) {
  const root = useRef<HTMLUListElement>(null);
  const dragged = useRef(false);

  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const nodes = [...box.children] as HTMLElement[];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let wide = box.offsetWidth, request = 0, seen = false, held = -1, still = 0;
    const hand = { x: -999, y: -999, vx: 0, vy: 0 };
    const pucks: Puck[] = nodes.map((_, i) => {
      const r = (size / 2) * (1 + ((i * 7) % 5) * 0.07);
      return { x: r + (((i * 0.618 + 0.13) % 1) * Math.max(1, wide - r * 2)), y: -r - i * size * 0.55, vx: Math.sin(i * 3) * 1.6, vy: 0, angle: Math.sin(i * 5), r };
    });

    function move() {
      for (const [i, puck] of pucks.entries()) {
        if (i === held) {
          puck.vx = (hand.x - puck.x) * 0.32;
          puck.vy = (hand.y - puck.y) * 0.32;
        } else {
          puck.vy += 0.26;
          puck.vx *= 0.995;
          const dx = puck.x - hand.x, dy = puck.y - hand.y, far = Math.hypot(dx, dy) || 1, reach = puck.r + 16;
          // An empty hand pushes the ones it meets
          if (held < 0 && far < reach) { puck.vx += (dx / far) * 0.5 + hand.vx * 0.05; puck.vy += (dy / far) * 0.5 + hand.vy * 0.05; }
        }
        const fast = Math.hypot(puck.vx, puck.vy);
        if (fast > 26) { puck.vx *= 26 / fast; puck.vy *= 26 / fast; }
        puck.x += puck.vx;
        puck.y += puck.vy;
        puck.angle += puck.vx / puck.r;
      }
      for (let pass = 0; pass < 5; pass++) {
        for (let i = 0; i < pucks.length; i++) for (let j = i + 1; j < pucks.length; j++) {
          const a = pucks[i], b = pucks[j], dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy) || 1, into = a.r + b.r - far;
          if (into <= 0) continue;
          const nx = dx / far, ny = dy / far, wa = i === held ? 0 : j === held ? 1 : 0.5;
          a.x -= nx * into * wa * 0.8; a.y -= ny * into * wa * 0.8;
          b.x += nx * into * (1 - wa) * 0.8; b.y += ny * into * (1 - wa) * 0.8;
          const meet = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (meet >= 0) continue;
          const bounce = -meet * (meet < -1.4 ? 1.22 : 1);
          a.vx -= nx * bounce * wa; a.vy -= ny * bounce * wa;
          b.vx += nx * bounce * (1 - wa); b.vy += ny * bounce * (1 - wa);
        }
        for (const puck of pucks) {
          if (puck.x < puck.r) { puck.x = puck.r; puck.vx = Math.abs(puck.vx) * 0.4; }
          if (puck.x > wide - puck.r) { puck.x = wide - puck.r; puck.vx = -Math.abs(puck.vx) * 0.4; }
          if (puck.y > height - puck.r) { puck.y = height - puck.r; puck.vy = puck.vy > 1.2 ? -puck.vy * 0.3 : 0; puck.vx *= 0.97; }
        }
      }
      hand.vx *= 0.8; hand.vy *= 0.8;
    }
    const draw = () => nodes.forEach((node, i) => {
      const { x, y, angle, r } = pucks[i];
      node.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) rotate(${angle}rad) scale(${(r * 2) / size})`;
    });
    function step() {
      request = 0;
      if (!seen) return;
      const before = pucks.map(({ x, y }) => [x, y]);
      move();
      draw();
      still = pucks.every((puck, i) => Math.hypot(puck.x - before[i][0], puck.y - before[i][1]) < 0.12) ? still + 1 : 0;
      if (still < 24 || held >= 0) request = requestAnimationFrame(step);
    }
    const wake = () => { still = 0; if (!calm && !request) request = requestAnimationFrame(step); };
    const settle = () => { for (let i = 0; i < 700; i++) move(); draw(); };
    box.dataset.loose = "";
    if (calm) settle(); else draw();

    let from = { x: 0, y: 0 };
    const place = (event: PointerEvent) => {
      const area = box.getBoundingClientRect(), zoom = area.width / box.offsetWidth || 1;
      return { x: (event.clientX - area.left) / zoom, y: (event.clientY - area.top) / zoom };
    };
    const track = (event: PointerEvent) => {
      const at = place(event);
      if (hand.x > -900) { hand.vx = at.x - hand.x; hand.vy = at.y - hand.y; }
      Object.assign(hand, at);
      if (held >= 0 && !dragged.current && Math.hypot(at.x - from.x, at.y - from.y) > 5) { dragged.current = true; box.setPointerCapture(event.pointerId); }
      if (event.pointerType === "mouse" || held >= 0) wake();
    };
    const grab = (event: PointerEvent) => {
      if (event.button || calm) return;
      dragged.current = false;
      from = place(event);
      Object.assign(hand, from, { vx: 0, vy: 0 });
      held = nodes.findIndex((node) => node.contains(event.target as Node));
      if (held >= 0) { box.dataset.held = ""; wake(); }
    };
    const free = () => { held = -1; delete box.dataset.held; };
    const leave = () => { if (held < 0) hand.x = hand.y = -999; };
    box.addEventListener("pointermove", track);
    box.addEventListener("pointerdown", grab);
    box.addEventListener("pointerleave", leave);
    addEventListener("pointerup", free);
    addEventListener("pointercancel", free);
    const area = new ResizeObserver(() => { if (box.offsetWidth === wide) return; wide = box.offsetWidth; if (calm) settle(); else wake(); });
    area.observe(box);
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) wake(); }, { threshold: 0.3 });
    watch.observe(box);
    return () => {
      cancelAnimationFrame(request);
      area.disconnect();
      watch.disconnect();
      box.removeEventListener("pointermove", track);
      box.removeEventListener("pointerdown", grab);
      box.removeEventListener("pointerleave", leave);
      removeEventListener("pointerup", free);
      removeEventListener("pointercancel", free);
    };
  }, [items, size, height]);

  return (
    <>
      <style href="bora-loose-logos" precedence="default">
        {css}
      </style>
      <ul ref={root} className={className ? `bora-loose ${className}` : "bora-loose"} aria-label={label} style={{ height, ["--size" as string]: `${size}px` }}>
        {items.map((item) => (
          <li key={item.id} title={item.name}>
            {onSelect
              ? <button type="button" aria-label={item.name} onDragStart={(event) => event.preventDefault()} onClick={(event) => { if (!dragged.current || !event.detail) onSelect(item.id); dragged.current = false; }}>{item.logo}</button>
              : <span role="img" aria-label={item.name}>{item.logo}</span>}
          </li>
        ))}
      </ul>
    </>
  );
}

const css = `
.bora-loose {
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
:where(.dark, [data-theme="dark"]) .bora-loose {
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
.bora-loose { position: relative; display: flex; flex-wrap: wrap; align-content: end; gap: 8px; box-sizing: border-box; width: 100%; margin: 0; padding: 0; list-style: none; overflow: hidden; border-radius: 0 0 26px 26px; color: var(--_ink); touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-loose li { width: var(--size); height: var(--size); margin: 0; }
.bora-loose[data-loose] li { position: absolute; top: 0; left: 0; will-change: transform; }
.bora-loose :is(button, li > span) { display: grid; place-items: center; box-sizing: border-box; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; border-radius: 50%; color: inherit; background: var(--_surface); box-shadow: inset 0 0 0 1px var(--_edge), inset 0 0 0 5px color-mix(in srgb, var(--_ink) 4%, transparent), 0 5px 12px -6px rgb(8 20 34 / 0.34); cursor: grab; }
.bora-loose button { transition: scale 380ms cubic-bezier(0.3, 1.5, 0.5, 1); }
.bora-loose button:hover { scale: 1.05; }
.bora-loose[data-held] * { cursor: grabbing; }
.bora-loose button:focus-visible { outline: 2px solid var(--_focus); outline-offset: -4px; }
@media (prefers-reduced-motion: reduce) { .bora-loose button { transition: none; } }
`;
