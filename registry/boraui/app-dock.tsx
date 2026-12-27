"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type AppDockProps = {
  /** Between four and twelve. Each one opens a page or runs something. */
  items: { id: string; label: string; icon: ReactNode; href?: string; /** Has something open. */ on?: boolean }[];
  /** Called with the one that was pressed. */
  onOpen?: (id: string) => void;
  /** Side of each app at rest, in pixels. */
  size?: number;
  label?: string;
  className?: string;
};

const GAP = 9;
const EDGE = 13;
const LIFT = 26;

/** A dock on soft ground. The ground rises into a hill where the pointer walks, and the apps ride it. */
export function AppDock({ items, onOpen, size: most = 50, label = "Apps", className }: AppDockProps) {
  const root = useRef<HTMLElement>(null);
  const count = items.length;
  const [room, setRoom] = useState(Infinity);
  // It gets smaller before it gets wider than its place
  const size = Math.max(20, Math.min(most, Math.floor((room - EDGE * 2 - (count - 1) * GAP) / count)));
  const wide = count * size + (count - 1) * GAP;

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setRoom(entry.contentRect.width));
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const box = root.current;
    const row = box?.querySelector("ul"), ground = box?.querySelector("path");
    if (!box || !row || !ground) return;
    const apps = [...row.children] as HTMLElement[];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let request = 0, last = 0, at = wide / 2, atSpeed = 0, goal = wide / 2, up = 0, upSpeed = 0, upGoal = 0;

    function draw() {
      const reach = size * 1.75;
      const near = apps.map((_, i) => Math.exp(-(((i * (size + GAP) + size / 2 - at) / reach) ** 2)) * up);
      const grow = near.map((value) => value * size * 0.62);
      // Whatever is under the pointer stays under it while the rest makes room
      let shift = 0;
      grow.forEach((more, i) => { shift += more * Math.min(1, Math.max(0, (at - i * (size + GAP)) / size)); });
      const tops: [number, number][] = [];
      let before = 0;
      apps.forEach((app, i) => {
        const x = i * (size + GAP) + before - shift, scale = 1 + grow[i] / size;
        app.style.transform = `translate(${x.toFixed(2)}px, ${(-LIFT * near[i]).toFixed(2)}px) scale(${scale.toFixed(4)})`;
        app.style.setProperty("--near", near[i].toFixed(3));
        tops.push([x + (size * scale) / 2, LIFT * near[i]]);
        before += grow[i];
      });
      const left = -EDGE - shift, right = wide + EDGE + before - shift;
      const y = (height: number) => 74 - height;
      const points: [number, number][] = [[left + 20, y(tops[0][1] * 0.5)], ...tops.map(([x, height]): [number, number] => [x, y(height)]), [right - 20, y(tops[tops.length - 1][1] * 0.5)]];
      let path = `M${left} 92 Q${left} ${points[0][1]} ${points[0][0]} ${points[0][1]}`;
      for (let i = 0; i < points.length - 1; i++) {
        const middle = (points[i][0] + points[i + 1][0]) / 2;
        path += ` C${middle} ${points[i][1]} ${middle} ${points[i + 1][1]} ${points[i + 1][0]} ${points[i + 1][1]}`;
      }
      ground!.setAttribute("d", `${path} Q${right} ${points[points.length - 1][1]} ${right} 92 Q${right} 104 ${right - 20} 104 H${left + 20} Q${left} 104 ${left} 92 Z`);
    }
    function step(now: number) {
      const time = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      for (let i = 0; i < 2; i++) {
        atSpeed += ((goal - at) * 900 - atSpeed * 56) * (time / 2);
        at += atSpeed * (time / 2);
        upSpeed += ((upGoal - up) * 210 - upSpeed * 25) * (time / 2);
        up += upSpeed * (time / 2);
      }
      const still = Math.abs(goal - at) < 0.05 && Math.abs(atSpeed) < 0.5 && Math.abs(upGoal - up) < 0.001 && Math.abs(upSpeed) < 0.01;
      if (still) { at = goal; up = upGoal; }
      draw();
      request = still ? 0 : requestAnimationFrame(step);
    }
    function aim(x: number, high: number) {
      if (calm) return;
      // It rises where the pointer came in, without sliding there from the middle
      if (up < 0.02 && high) { at = x; atSpeed = 0; }
      if (high) goal = x;
      upGoal = high;
      if (!request) { last = performance.now(); request = requestAnimationFrame(step); }
    }
    const rest = () => aim(goal, 0);
    const pass = (event: PointerEvent) => {
      const spot = (event.target as HTMLElement).closest(".bora-hill > div");
      if (!spot) return rest();
      const area = row.getBoundingClientRect();
      aim(((event.clientX - area.left) / area.width) * wide, 1);
    };
    const focus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (target.matches(":focus-visible")) aim(apps.findIndex((app) => app.contains(target)) * (size + GAP) + size / 2, 1);
    };
    draw();
    box.addEventListener("pointermove", pass);
    box.addEventListener("pointerleave", rest);
    box.addEventListener("focusin", focus);
    box.addEventListener("focusout", rest);
    return () => {
      cancelAnimationFrame(request);
      box.removeEventListener("pointermove", pass);
      box.removeEventListener("pointerleave", rest);
      box.removeEventListener("focusin", focus);
      box.removeEventListener("focusout", rest);
    };
  }, [count, size, wide]);

  function open(id: string, button: HTMLElement) {
    onOpen?.(id);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    button.animate([{ translate: "0 0" }, { translate: "0 -19px", easing: "cubic-bezier(0.5, 0, 0.8, 0.4)", offset: 0.34 }, { translate: "0 0", offset: 0.62 }, { translate: "0 -5px", offset: 0.78 }, { translate: "0 0" }], { duration: 720, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" });
  }

  return (
    <>
      <style href="bora-app-dock" precedence="default">
        {css}
      </style>
      <nav ref={root} className={className ? `bora-hill ${className}` : "bora-hill"} aria-label={label} style={{ "--size": `${size}px` } as CSSProperties}>
        <div style={{ width: wide + EDGE * 2 }}>
        <svg aria-hidden="true" width={wide} height="104"><path /></svg>
        <ul style={{ width: wide }}>
          {items.map((item) => {
            const inside = <><span className="bora-hill__name">{item.label}</span><span className="bora-hill__app" aria-hidden="true">{item.icon}</span>{item.on && <i role="img" aria-label="Open" />}</>;
            return (
              <li key={item.id}>
                {item.href
                  ? <a href={item.href} onClick={(event) => open(item.id, event.currentTarget)}>{inside}</a>
                  : <button type="button" onClick={(event) => open(item.id, event.currentTarget)}>{inside}</button>}
              </li>
            );
          })}
        </ul>
        </div>
      </nav>
    </>
  );
}

const css = `
.bora-hill {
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
:where(.dark, [data-theme="dark"]) .bora-hill {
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
.bora-hill { --_ground: #1d1d1c; width: 100%; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-hill > div { position: relative; height: 104px; margin-inline: auto; }
.dark .bora-hill { --_ground: #3a3a37; }
.bora-hill > div > svg { position: absolute; bottom: 0; left: ${EDGE}px; overflow: visible; fill: var(--_ground); pointer-events: none; }
.bora-hill ul { position: absolute; bottom: 26px; left: ${EDGE}px; height: var(--size); margin: 0; padding: 0; list-style: none; }
.bora-hill li { --near: 0; position: absolute; bottom: 0; left: 0; width: var(--size); height: var(--size); transform-origin: 0 100%; will-change: transform; }
.bora-hill :is(a, button) { position: relative; display: block; width: 100%; height: 100%; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.bora-hill :is(a, button):focus-visible { outline: 0; }
.bora-hill__app { display: grid; place-items: center; width: 100%; height: 100%; border-radius: 31% 31% 31% 12%; background: #fbfaf7; color: #1b1b1a; box-shadow: 0 1px 1px rgb(8 20 32 / 0.18), 0 7px 14px -7px rgb(8 20 32 / 0.55); }
.bora-hill__app svg { max-width: 58%; height: auto; }
.bora-hill :focus-visible .bora-hill__app { outline: 2.5px solid #e2a043; outline-offset: 2px; }
.bora-hill :is(a, button) > i { position: absolute; bottom: -9px; left: calc(50% - 7px); width: 14px; height: 3px; border-radius: 3px; background: #e2a043; }
.bora-hill__name { position: absolute; bottom: calc(100% + 9px); left: 50%; color: var(--_ink); font-size: 9.5px; font-weight: 500; white-space: nowrap; opacity: 0; transform: translate(-50%, 5px); pointer-events: none; transition: opacity 180ms, transform 420ms var(--_ease); }
.bora-hill :is(:hover, :focus-visible) > .bora-hill__name { opacity: 1; transform: translate(-50%, 0); }
@media (prefers-reduced-motion: reduce) { .bora-hill__name { font-size: 13px; transition: none; } }
`;
