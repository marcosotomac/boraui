"use client";

import { useRef, useState, type ReactNode } from "react";

export type PictureBlind = { id: string; title: string; note?: string; picture: ReactNode };

export type PictureBlindsProps = {
  /** Four to eight pictures. The titles stay in view, so keep them short. */
  items: PictureBlind[];
  /** The one that starts open. */
  defaultOpen?: string;
  /** Called when someone presses the picture that is already open. */
  onSelect?: (id: string) => void;
  /** Accessible name of the group. */
  label?: string;
  className?: string;
};

/** A window of closed blinds. The one you touch opens and shows the view behind it. */
export function PictureBlinds({ items, defaultOpen, onSelect, label = "Gallery", className }: PictureBlindsProps) {
  const [open, setOpen] = useState(defaultOpen ?? items[0]?.id);
  // Focus opens a slat before the click arrives, so remember how it was when the finger landed
  const wasOpen = useRef(true);
  return (
    <>
      <style href="bora-picture-blinds" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-blinds ${className}` : "bora-blinds"} role="group" aria-label={label}>
        <div className="bora-blinds__row">
        {items.map((item) => (
          <div key={item.id} data-open={item.id === open || undefined} onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(item.id)}>
            <div className="bora-blinds__view" aria-hidden="true" inert>{item.picture}</div>
            <button type="button" aria-expanded={item.id === open} onFocus={() => setOpen(item.id)} onPointerDown={() => { wasOpen.current = item.id === open; }} onClick={(event) => (item.id === open && (wasOpen.current || !event.detail) ? onSelect?.(item.id) : setOpen(item.id))}>
              <strong>{item.title}</strong>
              {item.note && <span>{item.note}</span>}
            </button>
          </div>
        ))}
        </div>
      </div>
    </>
  );
}

const css = `
.bora-blinds {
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
:where(.dark, [data-theme="dark"]) .bora-blinds {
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
.bora-blinds { width: 100%; height: 440px; container-type: size; color: #fff; }
.bora-blinds__row { display: flex; gap: 6px; height: 100%; }
.bora-blinds__row > div { position: relative; flex: 1 1 0; min-width: 0; overflow: hidden; border-radius: 24px 8px 24px 8px; background: #1d3650; transition: flex-grow 760ms var(--_ease), border-radius 760ms var(--_ease); }
.bora-blinds__row > [data-open] { flex-grow: 7; border-radius: 38px 12px 38px 12px; }
/* The view keeps the size of the open window, so it is uncovered instead of squeezed */
.bora-blinds__view { position: absolute; top: 0; bottom: 0; left: 50%; display: grid; width: 62cqw; opacity: 0.32; filter: saturate(0.3) brightness(0.8); translate: -50%; scale: 1.08; transition: opacity 520ms, filter 620ms, scale 900ms var(--_ease); }
.bora-blinds__view > * { width: 100%; height: 100%; min-height: 0; object-fit: cover; }
[data-open] > .bora-blinds__view { opacity: 1; filter: none; scale: 1; }
.bora-blinds button { position: absolute; inset: 0; display: flex; align-items: center; justify-content: space-between; gap: 16px; box-sizing: border-box; margin: 0; padding: 20px 0; border: 0; border-radius: inherit; background: none; color: inherit; font: inherit; writing-mode: vertical-rl; rotate: 180deg; cursor: pointer; }
.bora-blinds button::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: linear-gradient(90deg, #0000 60%, rgb(8 18 32 / 0.62)); opacity: 0; transition: opacity 420ms; }
.bora-blinds [data-open] button::before { opacity: 1; }
.bora-blinds button > * { position: absolute; right: 50%; translate: 50%; white-space: nowrap; text-shadow: 0 1px 10px rgb(8 18 32 / 0.5); transition: right 760ms var(--_ease), opacity 300ms; }
.bora-blinds strong { top: 22px; font-size: 17px; font-weight: 550; letter-spacing: -0.02em; }
.bora-blinds button span { bottom: 22px; font-size: 13px; opacity: 0; }
.bora-blinds [data-open] button > * { right: 32px; }
.bora-blinds [data-open] button span { opacity: 1; }
.bora-blinds button:focus-visible { outline: 3px solid #fff; outline-offset: -5px; }
@container (max-width: 440px) {
  .bora-blinds__row { flex-direction: column; }
  .bora-blinds__view { inset: 50% 0 auto; width: 100cqw; height: 62cqh; translate: 0 -50%; }
  .bora-blinds button { writing-mode: horizontal-tb; rotate: 0deg; }
  .bora-blinds button::before { background: linear-gradient(#0000 60%, rgb(8 18 32 / 0.62)); }
  .bora-blinds button > *, .bora-blinds [data-open] button > * { top: auto; right: auto; bottom: 50%; left: 20px; translate: 0 50%; transition: bottom 760ms var(--_ease), opacity 300ms; }
  .bora-blinds button span, .bora-blinds [data-open] button span { right: 20px; left: auto; }
  .bora-blinds [data-open] button > * { bottom: 26px; }
}
@media (prefers-reduced-motion: reduce) { .bora-blinds, .bora-blinds * { transition: none !important; } }
`;
