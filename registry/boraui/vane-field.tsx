"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type VaneFieldProps = {
  /** What sits on the field, such as a title and a button. */
  children?: ReactNode;
  /** Pixels between two vanes. */
  gap?: number;
  /** Pixels around the cursor that feel its wind. */
  reach?: number;
  className?: string;
};

type Vane = { x: number; y: number; angle: number; speed: number; warm: number };

/** A field of small weather vanes. The cursor is the wind, and a press sends a gust across. */
export function VaneField({ children, gap = 27, reach = 170, className }: VaneFieldProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = root.current, view = canvas.current, pen = view?.getContext("2d");
    if (!box || !view || !pen) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let vanes: Vane[] = [], request = 0, sharp = 1, idle = true;
    const wind = { x: 0, y: 0, dx: 0, dy: 0, force: 0 };
    const gusts: { x: number; y: number; at: number }[] = [];
    /** With no wind, they follow a slow valley. */
    const rest = (x: number, y: number) => -0.42 + Math.sin(x * 0.006 + y * 0.004) * 0.5;

    function lay() {
      if (!view || !box) return;
      const wide = box.offsetWidth, high = box.offsetHeight;
      sharp = Math.min(2, devicePixelRatio);
      view.width = wide * sharp;
      view.height = high * sharp;
      const across = Math.max(1, Math.floor(wide / gap)), down = Math.max(1, Math.floor(high / gap));
      vanes = Array.from({ length: across * down }, (_, i) => {
        const x = ((i % across) + 0.5) * (wide / across), y = (Math.floor(i / across) + 0.5) * (high / down);
        return { x, y, angle: rest(x, y), speed: 0, warm: 0 };
      });
      paint();
    }
    function paint() {
      if (!pen || !box || !view) return;
      const look = getComputedStyle(box);
      const cold = look.getPropertyValue("--_line"), hot = look.getPropertyValue("--vane");
      pen.setTransform(sharp, 0, 0, sharp, 0, 0);
      pen.clearRect(0, 0, view.width, view.height);
      pen.lineCap = "round";
      for (const { x, y, angle, warm } of vanes) {
        const long = 5.5 + warm * 5.5, cos = Math.cos(angle), sin = Math.sin(angle);
        for (const [color, alpha] of [[cold, 0.55 * (1 - warm)], [hot, warm]] as const) {
          if (alpha < 0.02) continue;
          pen.globalAlpha = alpha;
          pen.strokeStyle = pen.fillStyle = color;
          pen.lineWidth = 1.3 + warm * 0.7;
          pen.beginPath();
          pen.moveTo(x - cos * long, y - sin * long);
          pen.lineTo(x + cos * long, y + sin * long);
          pen.stroke();
          pen.beginPath();
          pen.arc(x + cos * long, y + sin * long, 1.7 + warm * 1.1, 0, 7);
          pen.fill();
        }
      }
      pen.globalAlpha = 1;
    }
    function step(now: number) {
      let moving = wind.force > 0.02 || gusts.length > 0;
      while (gusts.length && now - gusts[0].at > 1700) gusts.shift();
      for (const vane of vanes) {
        const dx = vane.x - wind.x, dy = vane.y - wind.y, far = Math.hypot(dx, dy) || 1;
        let near = Math.max(0, 1 - far / reach) ** 1.4 * wind.force;
        // Near the hand they turn around it. Moving fast, they follow it
        const speed = Math.min(1, Math.hypot(wind.dx, wind.dy) / 9);
        const x = (-dy / far) * (1 - speed) + (wind.dx / 9) * speed, y = (dx / far) * (1 - speed) + (wind.dy / 9) * speed;
        let to = near > 0.01 ? Math.atan2(y, x) : rest(vane.x, vane.y);
        for (const gust of gusts) {
          const age = (now - gust.at) / 1700, ring = Math.hypot(vane.x - gust.x, vane.y - gust.y);
          const hit = Math.max(0, 1 - Math.abs(ring - age * 620) / 70) * (1 - age);
          if (hit > near) { near = hit; to = Math.atan2(vane.y - gust.y, vane.x - gust.x); }
        }
        // The short way around
        const turn = Math.atan2(Math.sin(to - vane.angle), Math.cos(to - vane.angle));
        vane.speed = (vane.speed + turn * (0.018 + near * 0.05)) * 0.86;
        vane.angle += vane.speed;
        vane.warm += (near - vane.warm) * (near > vane.warm ? 0.2 : 0.045);
        if (Math.abs(vane.speed) > 0.0008 || vane.warm > 0.01) moving = true;
      }
      wind.dx *= 0.88; wind.dy *= 0.88;
      paint();
      idle = !moving;
      request = moving ? requestAnimationFrame(step) : 0;
    }
    const wake = () => { if (!calm && !request) request = requestAnimationFrame(step); };
    const place = (event: PointerEvent) => {
      const area = box.getBoundingClientRect(), zoom = area.width / box.offsetWidth || 1;
      return { x: (event.clientX - area.left) / zoom, y: (event.clientY - area.top) / zoom };
    };
    const move = (event: PointerEvent) => {
      const at = place(event);
      if (wind.force) { wind.dx += (at.x - wind.x) * 0.3; wind.dy += (at.y - wind.y) * 0.3; }
      Object.assign(wind, at, { force: 1 });
      wake();
    };
    const leave = () => { wind.force = 0; wake(); };
    const press = (event: PointerEvent) => { gusts.push({ ...place(event), at: performance.now() }); wake(); };
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("pointerdown", press);
    const size = new ResizeObserver(lay);
    size.observe(box);
    const theme = new MutationObserver(() => idle && paint());
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => {
      cancelAnimationFrame(request);
      size.disconnect();
      theme.disconnect();
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("pointerdown", press);
    };
  }, [gap, reach]);

  return (
    <>
      <style href="bora-vane-field" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-vanes ${className}` : "bora-vanes"}>
        <canvas ref={canvas} aria-hidden="true" />
        {children && <div className="bora-vanes__body">{children}</div>}
      </div>
    </>
  );
}

const css = `
.bora-vanes {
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
:where(.dark, [data-theme="dark"]) .bora-vanes {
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
.bora-vanes { --vane: var(--bora-vane, #c47a12); position: relative; isolation: isolate; display: grid; place-items: center; width: 100%; min-height: 300px; overflow: hidden; border-radius: 34px 11px 34px 11px; color: var(--_ink); }
:where(.dark, [data-theme="dark"]) .bora-vanes { --vane: var(--bora-vane, #eeb04a); }
.bora-vanes canvas { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; }
/* The message stands in a clearing */
.bora-vanes canvas:not(:last-child) { mask-image: radial-gradient(ellipse 46% 34%, transparent 52%, #000 128%); }
.bora-vanes__body { display: grid; justify-items: center; gap: 14px; padding: 34px 40px; text-align: center; }
`;
