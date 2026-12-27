"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type DockItem = {
  id: string;
  label: string;
  icon: ReactNode;
  /** The color of its tile. White if you leave it out. */
  tile?: string;
  href?: string;
  /** Has something open: it gets the dot. */
  on?: boolean;
  /** Draws the thin line before this one, like the one that keeps the trash apart. */
  apart?: boolean;
};

export type AppDockProps = {
  /** Between four and fourteen. Each one opens a page or runs something. */
  items: DockItem[];
  /** Called with the one that was pressed. */
  onOpen?: (id: string) => void;
  /** Side of each app at rest, in pixels. */
  size?: number;
  /** How much the app under the pointer grows. 1 keeps them all the same. */
  zoom?: number;
  label?: string;
  className?: string;
};

const PAD = 7;
const APART = 15;

/** The dock you already know how to use. Apps swell under the pointer, the glass stretches with them, and they hop when they open. */
export function AppDock({ items, onOpen, size: most = 54, zoom = 1.8, label = "Apps", className }: AppDockProps) {
  const root = useRef<HTMLElement>(null);
  const count = items.length;
  const lines = items.map((item) => (item.apart ? "1" : "0")).join("");
  const breaks = lines.split("1").length - 1;
  const [room, setRoom] = useState(Infinity);
  // It gets smaller before it gets wider than its place, also with the apps swollen
  const size = Math.max(20, Math.min(most, Math.floor((room - PAD * 2 - breaks * APART) / (count * 1.1 + (zoom - 1) * 2.7))));
  const gap = size * 0.1;
  const wide = count * (size + gap) + breaks * APART;

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setRoom(entry.contentRect.width));
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const box = root.current;
    const row = box?.querySelector("ul"), glass = box?.querySelector<HTMLElement>(".bora-mac__glass");
    if (!box || !row || !glass) return;
    const apps = [...row.children] as HTMLElement[];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Where each app starts at rest, with its half gap on both sides
    let sum = 0;
    const starts = apps.map((_, i) => { if (lines[i] === "1") sum += APART; const start = sum; sum += size + gap; return start; });
    const cell = size + gap, reach = cell * 2.6;
    let request = 0, last = 0, at = wide / 2, atSpeed = 0, goal = wide / 2, up = 0, upSpeed = 0, upGoal = 0;

    function draw() {
      const grow = starts.map((start) => { const far = Math.min(1, Math.abs(start + cell / 2 - at) / reach); return Math.cos((far * Math.PI) / 2) ** 2 * (zoom - 1) * size * up; });
      // Whatever is under the pointer stays under it while the rest makes room
      let shift = 0;
      grow.forEach((more, i) => { shift += more * Math.min(1, Math.max(0, (at - starts[i]) / cell)); });
      let before = 0;
      apps.forEach((app, i) => {
        const scale = 1 + grow[i] / size;
        app.style.transform = `translateX(${(starts[i] + gap / 2 + before - shift).toFixed(2)}px)`;
        app.style.setProperty("--scale", scale.toFixed(4));
        before += grow[i];
      });
      glass!.style.left = `${(-PAD - shift).toFixed(2)}px`;
      glass!.style.width = `${(wide + PAD * 2 + before).toFixed(2)}px`;
    }
    function step(now: number) {
      const time = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      for (let i = 0; i < 2; i++) {
        atSpeed += ((goal - at) * 1500 - atSpeed * 76) * (time / 2);
        at += atSpeed * (time / 2);
        upSpeed += ((upGoal - up) * 260 - upSpeed * 31) * (time / 2);
        up += upSpeed * (time / 2);
      }
      const still = Math.abs(goal - at) < 0.05 && Math.abs(atSpeed) < 0.5 && Math.abs(upGoal - up) < 0.001 && Math.abs(upSpeed) < 0.01;
      if (still) { at = goal; up = upGoal; }
      draw();
      request = still ? 0 : requestAnimationFrame(step);
    }
    function aim(x: number, high: number) {
      if (calm) return;
      // It swells where the pointer came in, without sliding there from the middle
      if (up < 0.02 && high) { at = x; atSpeed = 0; }
      if (high) goal = x;
      upGoal = high;
      if (!request) { last = performance.now(); request = requestAnimationFrame(step); }
    }
    const rest = () => aim(goal, 0);
    const pass = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const area = row.getBoundingClientRect(), pane = glass.getBoundingClientRect();
      const inside = (event.target as HTMLElement).closest("li") || (event.clientY >= pane.top && event.clientY <= pane.bottom && event.clientX >= pane.left && event.clientX <= pane.right);
      if (inside) aim(((event.clientX - area.left) / area.width) * wide, 1); else rest();
    };
    const focus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (target.matches(":focus-visible")) aim(starts[apps.findIndex((app) => app.contains(target))] + cell / 2, 1);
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
  }, [lines, size, gap, wide, zoom]);

  function open(item: DockItem, button: HTMLElement) {
    onOpen?.(item.id);
    // Only an app that was closed hops while it starts
    if (item.on || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const high = (part: number) => ({ translate: `0 ${-size * part}px`, easing: "cubic-bezier(0.5, 0, 0.9, 0.5)" }), low = { translate: "0 0", easing: "cubic-bezier(0.1, 0.5, 0.5, 1)" };
    button.querySelector(".bora-mac__app")!.animate([low, high(0.62), low, high(0.56), low, high(0.24), low], { duration: 1650 });
  }

  return (
    <>
      <style href="bora-app-dock" precedence="default">
        {css}
      </style>
      <nav ref={root} className={className ? `bora-mac ${className}` : "bora-mac"} aria-label={label} style={{ "--size": `${size}px`, height: size + PAD * 2 + 4 } as CSSProperties}>
        <div style={{ width: wide }}>
          <span className="bora-mac__glass" aria-hidden="true" style={{ left: -PAD, width: wide + PAD * 2 }} />
          <ul>
            {items.map((item) => {
              const inside = <><span className="bora-mac__name">{item.label}</span><span className="bora-mac__app" aria-hidden="true" style={{ background: item.tile }}>{item.icon}</span>{item.on && <i role="img" aria-label="Open" />}</>;
              return (
                <li key={item.id} data-apart={item.apart || undefined}>
                  {item.href
                    ? <a href={item.href} onClick={(event) => open(item, event.currentTarget)}>{inside}</a>
                    : <button type="button" onClick={(event) => open(item, event.currentTarget)}>{inside}</button>}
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
.bora-mac {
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
:where(.dark, [data-theme="dark"]) .bora-mac {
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
.bora-mac { --_glass: rgb(250 249 246 / 0.52); --_rim: rgb(255 255 255 / 0.6); --_bubble: rgb(250 249 246 / 0.86); display: flex; justify-content: center; width: 100%; user-select: none; -webkit-user-select: none; }
:where(.dark, [data-theme="dark"]) .bora-mac { --_glass: rgb(46 46 44 / 0.52); --_rim: rgb(255 255 255 / 0.18); --_bubble: rgb(52 52 50 / 0.88); }
.bora-mac > div { position: relative; flex: none; height: 100%; }
.bora-mac__glass { position: absolute; inset-block: 0; box-sizing: border-box; border-radius: calc(var(--size) * 0.34); background: var(--_glass); box-shadow: inset 0 0 0 1px var(--_rim), 0 0 0 0.5px rgb(0 0 0 / 0.22), 0 12px 34px -10px rgb(0 0 0 / 0.34); backdrop-filter: blur(26px) saturate(1.7); -webkit-backdrop-filter: blur(26px) saturate(1.7); }
.bora-mac ul { position: absolute; inset: auto 0 11px; height: var(--size); margin: 0; padding: 0; list-style: none; }
.bora-mac li { --scale: 1; position: absolute; bottom: 0; left: 0; width: calc(var(--size) * var(--scale)); height: calc(var(--size) * var(--scale)); margin: 0; }
.bora-mac li[data-apart]::before { content: ""; position: absolute; bottom: 2px; left: -${APART / 2 + 3}px; width: 1px; height: calc(var(--size) - 4px); background: var(--_ink); opacity: 0.22; }
.bora-mac :is(a, button) { position: relative; display: block; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: default; }
.bora-mac :is(a, button):focus-visible { outline: 0; }
.bora-mac__app { display: grid; place-items: center; width: 100%; height: 100%; border-radius: 23%; corner-shape: squircle; background: linear-gradient(#ffffff, #f1efea); color: #1b1b1a; box-shadow: inset 0 0 0 0.5px rgb(0 0 0 / 0.1), 0 1px 3px rgb(0 0 0 / 0.26); transition: filter 160ms; }
@supports (corner-shape: squircle) { .bora-mac__app { border-radius: 42%; } }
.bora-mac__app > * { display: grid; place-items: center; width: 100%; height: 100%; }
.bora-mac__app svg { width: 60%; height: 60%; }
.bora-mac :active > .bora-mac__app { filter: brightness(0.72); }
.bora-mac :focus-visible > .bora-mac__app { outline: 2.5px solid var(--_focus); outline-offset: 2px; }
.bora-mac :is(a, button) > i { position: absolute; bottom: -7px; left: calc(50% - 2px); width: 4px; height: 4px; border-radius: 50%; background: var(--_ink); opacity: 0.75; animation: bora-mac-dot 420ms; }
.bora-mac__name { position: absolute; z-index: 1; bottom: calc(100% + 13px); left: 50%; padding: 4px 12px; border-radius: 9px; background: var(--_bubble); box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.2), 0 5px 16px -4px rgb(0 0 0 / 0.32); color: var(--_ink); font-size: 13px; line-height: 19px; white-space: nowrap; opacity: 0; translate: -50% 3px; pointer-events: none; transition: opacity 140ms, translate 260ms var(--_ease); }
.bora-mac__name::after { content: ""; position: absolute; top: 100%; left: calc(50% - 6px); width: 12px; height: 6px; background: var(--_bubble); clip-path: path("M0 0h12C9 0 8 6 6 6S3 0 0 0Z"); }
.bora-mac :is(:hover, :focus-visible) > .bora-mac__name { opacity: 1; translate: -50% 0; }
@keyframes bora-mac-dot { from { opacity: 0; scale: 0; } }
@media (prefers-reduced-motion: reduce) { .bora-mac__name { transition: none; } .bora-mac i { animation: none !important; } }
`;
