"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export type PopDockItem = { id: string; label: string; icon: ReactNode; content: ReactNode; badge?: number };

export type PopDockProps = {
  /** Three to six places, each with something small to do or to read. */
  items: PopDockItem[];
  /** The one that starts open. Closed without it. */
  defaultOpen?: string;
  /** Accessible name. */
  label?: string;
  className?: string;
};

/** A dock that grows into the thing you pressed, and changes shape from one to the next. */
export function PopDock({ items, defaultOpen, label = "Quick panel", className }: PopDockProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const inside = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [side, setSide] = useState(0);
  const [size, setSize] = useState<{ width: number; height: number }>();
  const shown = items.find((item) => item.id === open);

  useLayoutEffect(() => {
    const el = inside.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => setSize({ width: el.offsetWidth, height: el.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const leave = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setOpen(undefined);
    addEventListener("pointerdown", leave);
    return () => removeEventListener("pointerdown", leave);
  }, [open]);

  function press(item: PopDockItem) {
    const from = items.findIndex((other) => other.id === open);
    setSide(from < 0 ? 0 : Math.sign(items.indexOf(item) - from));
    setOpen(item.id === open ? undefined : item.id);
  }

  return (
    <>
      <style href="bora-pop-dock" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-dock ${className}` : "bora-dock"} role="group" aria-label={label} data-open={shown ? "" : undefined} onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.stopPropagation();
        bar.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
        setOpen(undefined);
      }}>
        <div className="bora-dock__window" style={shown ? size : { width: 0, height: 0 }}>
          {shown && <div ref={inside} key={shown.id} id={`${id}-panel`} role="region" aria-label={shown.label} className="bora-dock__panel" data-side={side}>{shown.content}</div>}
        </div>
        <div ref={bar} className="bora-dock__bar">
          {items.map((item) => (
            <button type="button" key={item.id} aria-label={item.badge ? `${item.label}, ${item.badge} new` : item.label} aria-expanded={item.id === open} aria-controls={item.id === open ? `${id}-panel` : undefined} onClick={() => press(item)}>
              <span className="bora-dock__icon" aria-hidden="true">{item.icon}</span>
              <span className="bora-dock__name" aria-hidden="true"><span>{item.label}</span></span>
              {!!item.badge && item.id !== open && <i aria-hidden="true">{item.badge}</i>}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

const css = `
.bora-dock {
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
:where(.dark, [data-theme="dark"]) .bora-dock {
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
.bora-dock { display: grid; justify-items: center; box-sizing: border-box; width: fit-content; max-width: 100%; overflow: hidden; padding: 6px; border-radius: 26px 10px 26px 10px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow-float); font-size: 13px; line-height: 20px; }
.bora-dock__window { position: relative; max-width: 100%; overflow: hidden; transition: width 520ms var(--_ease), height 520ms var(--_ease); }
.bora-dock__panel { position: absolute; bottom: 0; left: 50%; box-sizing: border-box; width: max-content; min-width: 236px; max-width: min(340px, calc(100vw - 72px)); padding: 12px 12px 14px; translate: -50%; animation: bora-dock-in 460ms 60ms var(--_ease) backwards; }
.bora-dock__panel[data-side="1"] { --_from: 34px; }
.bora-dock__panel[data-side="-1"] { --_from: -34px; }
.bora-dock__bar { display: flex; gap: 2px; }
.bora-dock__bar button { position: relative; display: flex; align-items: center; min-width: 44px; height: 42px; margin: 0; padding: 0 12px; border: 0; border-radius: 19px 7px 19px 7px; background: none; color: var(--_muted); font: inherit; font-weight: 500; cursor: pointer; transition: background-color 220ms, color 220ms; }
.bora-dock__bar button[aria-expanded="true"] { background: var(--_primary); color: var(--_on-primary); }
.bora-dock__icon { display: grid; transition: scale 360ms var(--_ease), rotate 460ms var(--_ease); }
.bora-dock__bar button:active .bora-dock__icon { scale: 0.86; }
.bora-dock__name { display: grid; grid-template-columns: 0fr; opacity: 0; transition: grid-template-columns 460ms var(--_ease), opacity 240ms; }
.bora-dock__name > span { min-width: 0; overflow: hidden; white-space: nowrap; }
.bora-dock__bar [aria-expanded="true"] .bora-dock__name { grid-template-columns: 1fr; opacity: 1; }
.bora-dock__bar [aria-expanded="true"] .bora-dock__name > span { padding-inline-start: 8px; }
.bora-dock__bar i { position: absolute; top: 5px; right: 5px; min-width: 16px; height: 16px; border-radius: 8px 3px 8px 3px; background: #f0b04f; color: #2b1c05; font-size: 10.5px; font-style: normal; font-weight: 600; line-height: 16px; text-align: center; }
.bora-dock__bar button:focus-visible { outline: 2px solid var(--_focus); outline-offset: -3px; }
@media (hover: hover) { .bora-dock__bar button:not([aria-expanded="true"]):hover { background: var(--_subtle); color: var(--_ink); } .bora-dock__bar button:hover .bora-dock__icon { rotate: -6deg; scale: 1.08; } }
@media (max-width: 420px) { .bora-dock__bar button { padding: 0 11px; } }
@keyframes bora-dock-in { from { opacity: 0; filter: blur(6px); transform: translate(var(--_from, 0), 14px) scale(0.97); } }
@media (prefers-reduced-motion: reduce) { .bora-dock *, .bora-dock { animation: none !important; transition: none !important; } }
`;
