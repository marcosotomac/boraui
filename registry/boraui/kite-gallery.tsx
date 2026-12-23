"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type KiteGalleryItem = { id: string; title: string; note?: string; picture: ReactNode };

export type KiteGalleryProps = {
  /** Works, places or people. Short titles look best. */
  items: KiteGalleryItem[];
  /** The one in the air at first. */
  defaultActive?: string;
  /** Called when someone presses a title. */
  onSelect?: (id: string) => void;
  /** Accessible name of the list. */
  label?: string;
  className?: string;
};

/** A list of big names. The one you point at holds its picture by a string, like a kite. */
export function KiteGallery({ items, defaultActive, onSelect, label = "Work", className }: KiteGalleryProps) {
  const [active, setActive] = useState(Math.max(0, items.findIndex((item) => item.id === defaultActive)));
  const [from, setFrom] = useState(active);
  const root = useRef<HTMLDivElement>(null);
  const kite = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const flight = useRef({ y: 0, speed: 0, hand: 0, ready: false });

  function point(index: number) {
    if (index === active) return;
    setFrom(active);
    setActive(index);
  }

  useEffect(() => {
    const box = root.current, view = kite.current, path = line.current;
    if (!box || !view || !path) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let request = 0;
    function draw() {
      const now = flight.current;
      const button = list.current?.children[active]?.firstElementChild as HTMLElement | null;
      if (!box || !view || !path || !button) return;
      const area = box.getBoundingClientRect(), name = button.getBoundingClientRect();
      // The page may be shown smaller than it is
      const zoom = area.width / box.offsetWidth || 1;
      const wide = getComputedStyle(path.ownerSVGElement!).display !== "none";
      const hand = (name.top + name.height / 2 - area.top) / zoom;
      const aim = wide ? Math.min(box.offsetHeight - view.offsetHeight, Math.max(0, hand - view.offsetHeight * 0.62)) : 0;
      if (!now.ready || calm || !wide) Object.assign(now, { y: aim, hand, speed: 0, ready: true });
      now.speed = (now.speed + (aim - now.y) * 0.035) * 0.84;
      now.y += now.speed;
      now.hand += (hand - now.hand) * 0.2;
      const tilt = Math.max(-9, Math.min(9, now.speed * 0.7));
      view.style.transform = `translateY(${now.y}px) rotate(${tilt - (wide ? 1.5 : 0)}deg)`;
      const x1 = view.offsetLeft + view.offsetWidth - 5, y1 = now.y + view.offsetHeight * 0.55 + tilt * 4;
      const x2 = (name.left - area.left) / zoom - 6;
      const sag = 22 + Math.min(26, Math.abs(now.speed) * 2);
      path.setAttribute("d", `M${x1} ${y1}C${x1 + (x2 - x1) * 0.35} ${y1 + sag} ${x1 + (x2 - x1) * 0.6} ${now.hand + sag} ${x2} ${now.hand}`);
      if (Math.abs(now.speed) > 0.04 || Math.abs(aim - now.y) > 0.3 || Math.abs(hand - now.hand) > 0.3) request = requestAnimationFrame(draw);
    }
    draw();
    const watch = new ResizeObserver(() => { cancelAnimationFrame(request); flight.current.ready = false; draw(); });
    watch.observe(box);
    return () => { cancelAnimationFrame(request); watch.disconnect(); };
  }, [active, items.length]);

  return (
    <>
      <style href="bora-kite-gallery" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-names ${className}` : "bora-names"}>
        <div ref={root} className="bora-names__sky" data-down={active >= from || undefined}>
          <div className="bora-names__air" aria-hidden="true">
            <div ref={kite} className="bora-names__kite" inert>
              {items.map((item, index) => <div key={item.id} data-on={index === active || undefined} data-last={(index === from && from !== active) || undefined}>{item.picture}</div>)}
            </div>
          </div>
          <svg aria-hidden="true"><path ref={line} /></svg>
          <ul ref={list} aria-label={label}>
            {items.map((item, index) => (
              <li key={item.id}>
                <button type="button" data-on={index === active || undefined} onPointerEnter={(event) => event.pointerType === "mouse" && point(index)} onFocus={() => point(index)} onClick={() => { point(index); onSelect?.(item.id); }}>
                  <strong>{item.title}</strong>{item.note && <span>{item.note}</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

const css = `
.bora-names {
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
:where(.dark, [data-theme="dark"]) .bora-names {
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
.bora-names { width: 100%; color: var(--_ink); container-type: inline-size; }
.bora-names__sky { position: relative; display: grid; gap: 22px; }
.bora-names__kite { position: relative; width: 100%; aspect-ratio: 10 / 7; will-change: transform; }
.bora-names__kite > div { position: absolute; inset: 0; display: grid; overflow: hidden; border-radius: 34px 11px 34px 11px; background: #1d3650; box-shadow: var(--_shadow-float); visibility: hidden; }
.bora-names__kite > div > * { width: 100%; height: 100%; min-height: 0; object-fit: cover; }
.bora-names__kite > [data-last] { visibility: visible; }
.bora-names__kite > [data-on] { z-index: 1; visibility: visible; animation: bora-names-up 720ms var(--_ease); }
[data-down] .bora-names__kite > [data-on] { animation-name: bora-names-down; }
.bora-names__sky > svg { position: absolute; inset: 0; z-index: 2; display: none; width: 100%; height: 100%; overflow: visible; pointer-events: none; fill: none; stroke: #d98f24; stroke-width: 1.6; stroke-linecap: round; }
.bora-names ul { display: grid; align-content: center; margin: 0; padding: 0; list-style: none; }
.bora-names button { position: relative; display: flex; align-items: baseline; justify-content: space-between; gap: 16px; width: 100%; margin: 0; padding: 7px 0; border: 0; background: none; color: color-mix(in srgb, var(--_ink) 62%, transparent); font: inherit; text-align: start; cursor: pointer; transition: color 320ms, padding 620ms var(--_ease); }
.bora-names button[data-on] { padding-inline-start: 20px; color: var(--_ink); }
.bora-names button::before { content: ""; position: absolute; top: 50%; left: 0; width: 9px; height: 9px; border-radius: 6px 2px 6px 2px; background: #d98f24; scale: 0; translate: 0 -50%; transition: scale 460ms cubic-bezier(0.3, 1.5, 0.5, 1); }
.bora-names button[data-on]::before { scale: 1; }
.bora-names strong { font-size: clamp(25px, 5.6cqw, 46px); font-weight: 500; line-height: 1.16; letter-spacing: -0.045em; }
.bora-names button span { flex: none; color: var(--_muted); font-size: 13px; opacity: 0; transform: translateX(-8px); transition: opacity 300ms, transform 460ms var(--_ease); }
.bora-names button[data-on] span { opacity: 1; transform: none; }
.bora-names button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; border-radius: 12px 4px 12px 4px; }
@container (min-width: 430px) {
  .bora-names__sky { grid-template-columns: minmax(0, 11fr) minmax(0, 12fr); gap: 9cqw; min-height: 300px; }
  .bora-names__sky > svg { display: block; }
}
@keyframes bora-names-up { from { clip-path: inset(0 0 100% 0 round 34px 11px); } to { clip-path: inset(0 0 0 0 round 34px 11px); } }
@keyframes bora-names-down { from { clip-path: inset(100% 0 0 0 round 34px 11px); } to { clip-path: inset(0 0 0 0 round 34px 11px); } }
@media (prefers-reduced-motion: reduce) { .bora-names * { animation: none !important; transition: none !important; } }
`;
