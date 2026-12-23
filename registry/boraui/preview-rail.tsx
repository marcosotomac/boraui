"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type PreviewRailItem = { id: string; label: string; description?: string; preview?: ReactNode };

export type PreviewRailProps = {
  /** One tick for each place you can go. */
  items: PreviewRailItem[];
  /** Where the person is now. */
  value: string;
  onChange: (id: string) => void;
  /** A column at the side, or a row at the bottom. */
  orientation?: "vertical" | "horizontal";
  /** Accessible name. */
  label?: string;
  className?: string;
};

/** Ticks that rise like grass under the pointer. Each one shows where it leads before you go. */
export function PreviewRail({ items, value, onChange, orientation = "vertical", label = "Sections", className }: PreviewRailProps) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState<number>();
  const across = orientation === "horizontal";
  // The card keeps its last words while it leaves
  const [last, setLast] = useState(0);
  if (near !== undefined && near !== last) setLast(near);
  const shown = near !== undefined;
  const item = items[near ?? last];

  /** The closer a tick is to the pointer, the taller it grows. */
  function lean(at?: number) {
    for (const tick of list.current?.children ?? []) {
      const box = tick.getBoundingClientRect();
      const far = at === undefined ? Infinity : Math.abs(at - (across ? box.x + box.width / 2 : box.y + box.height / 2));
      (tick as HTMLElement).style.setProperty("--near", Math.exp(-((far / 30) ** 2)).toFixed(3));
    }
  }
  function point(index: number | undefined) {
    setNear(index);
    const box = index === undefined ? undefined : list.current?.children[index]?.getBoundingClientRect();
    lean(box && (across ? box.x + box.width / 2 : box.y + box.height / 2));
  }
  function onMove(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    lean(across ? event.clientX : event.clientY);
    const index = [...list.current!.children].findIndex((tick) => tick.contains(event.target as Node));
    if (index >= 0) setNear(index);
  }
  function onKeyDown(event: KeyboardEvent) {
    const ticks = [...list.current!.children] as HTMLElement[];
    const now = ticks.indexOf(document.activeElement as HTMLElement);
    const next = { ArrowDown: now + 1, ArrowRight: now + 1, ArrowUp: now - 1, ArrowLeft: now - 1, Home: 0, End: ticks.length - 1 }[event.key];
    if (event.key === "Escape") point(undefined);
    if (next === undefined) return;
    event.preventDefault();
    ticks[Math.min(ticks.length - 1, Math.max(0, next))].focus();
  }

  return (
    <>
      <style href="bora-preview-rail" precedence="default">
        {css}
      </style>
      <nav className={className ? `bora-rail ${className}` : "bora-rail"} aria-label={label} data-across={across || undefined} onPointerLeave={() => point(undefined)}>
        <div ref={list} className="bora-rail__ticks" onPointerMove={onMove} onKeyDown={onKeyDown}>
          {items.map((item, index) => (
            <button type="button" key={item.id} aria-label={item.label} aria-describedby={near === index && item.description ? `${id}-text` : undefined} aria-current={item.id === value ? "location" : undefined}
              onFocus={() => point(index)} onBlur={() => point(undefined)} onClick={() => onChange(item.id)}><i /></button>
          ))}
        </div>
        <div className="bora-rail__card" data-shown={shown ? "" : undefined} aria-hidden={!shown} style={{ "--at": ((near ?? last) + 0.5) / items.length } as CSSProperties}>
          {item && (
            <div key={item.id}>
              {item.preview && <div className="bora-rail__preview" inert>{item.preview}</div>}
              <strong>{item.label}</strong>
              {item.description && <p id={`${id}-text`}>{item.description}</p>}
            </div>
          )}
        </div>
      </nav>
    </>
  );
}

const css = `
.bora-rail {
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
:where(.dark, [data-theme="dark"]) .bora-rail {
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
.bora-rail { --at: 0.5; position: relative; display: flex; align-items: stretch; width: fit-content; color: var(--_ink); font-size: 13px; line-height: 19px; }
.bora-rail[data-across] { flex-direction: column-reverse; width: 100%; max-width: 460px; }
.bora-rail__ticks { display: flex; flex-direction: column; }
.bora-rail[data-across] .bora-rail__ticks { flex-direction: row; align-items: end; justify-content: center; }
.bora-rail button { --near: 0; display: flex; align-items: center; width: 64px; height: 20px; margin: 0; padding: 0 0 0 8px; border: 0; border-radius: 8px; background: none; color: inherit; cursor: pointer; }
.bora-rail[data-across] button { flex: 0 1 22px; flex-direction: column; justify-content: end; align-items: center; width: auto; min-width: 0; height: 60px; padding: 0 0 8px; }
.bora-rail i { display: block; width: calc(16px + var(--near) * 32px); height: 2.5px; border-radius: 3px 1px 3px 1px; background: color-mix(in srgb, var(--_ink) calc(38% + var(--near) * 62%), transparent); transition: width 220ms var(--_ease), height 220ms var(--_ease), background-color 220ms; }
.bora-rail[data-across] i { width: 2.5px; height: calc(14px + var(--near) * 30px); }
.bora-rail button[aria-current] i { width: calc(28px + var(--near) * 20px); background: #d98f24; }
.bora-rail[data-across] button[aria-current] i { width: 2.5px; height: calc(26px + var(--near) * 18px); }
.bora-rail button:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-rail__card { position: absolute; top: calc(var(--at) * 100%); left: calc(100% + 6px); z-index: 2; box-sizing: border-box; width: 226px; padding: 10px 10px 13px; border-radius: 24px 9px 24px 9px; background: var(--_surface); box-shadow: var(--_shadow-float); opacity: 0; pointer-events: none; scale: 0.96; translate: -10px -50%; transform-origin: 0 50%; transition: opacity 180ms, scale 320ms var(--_ease), translate 320ms var(--_ease), top 360ms var(--_ease), left 360ms var(--_ease); }
.bora-rail[data-across] .bora-rail__card { top: auto; bottom: calc(100% + 4px); left: clamp(113px, calc(var(--at) * 100%), calc(100% - 113px)); translate: -50% 10px; transform-origin: 50% 100%; }
.bora-rail__card[data-shown] { opacity: 1; scale: 1; translate: 0 -50%; }
.bora-rail[data-across] .bora-rail__card[data-shown] { translate: -50% 0; }
.bora-rail__card > div { animation: bora-rail-swap 300ms var(--_ease); }
.bora-rail__preview { display: grid; height: 116px; margin-bottom: 10px; overflow: hidden; border-radius: 16px 6px 16px 6px; background: var(--_subtle); }
.bora-rail__preview > * { width: 100%; height: 100%; min-height: 0; object-fit: cover; }
.bora-rail strong { display: block; padding-inline: 6px; font-weight: 550; letter-spacing: -0.01em; }
.bora-rail p { margin: 1px 0 0; padding-inline: 6px; color: var(--_muted); text-wrap: pretty; }
@media (pointer: coarse) { .bora-rail:not([data-across]) button { height: 30px; } }
@keyframes bora-rail-swap { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .bora-rail * { animation: none !important; transition: none !important; } }
`;
