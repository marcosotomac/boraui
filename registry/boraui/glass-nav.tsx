"use client";

import { useRef, type ReactNode } from "react";
import { NavSheet, useNavScroll, type NavItem } from "./nav-sheet";

export type GlassNavProps = {
  brand: ReactNode;
  /** Where the logo goes. */
  home?: string;
  items: NavItem[];
  /** Sign in, search: what goes at the end. The last one is the filled one. */
  actions?: ReactNode;
  /** Leaves while the page goes down, and comes back when it goes up. */
  hide?: boolean;
  /** The name that starts open. */
  defaultOpen?: string;
  label?: string;
  className?: string;
};

/** A pane of dark glass that floats over the page. Its edge catches the light of the pointer, and it gets out of the way while you read. */
export function GlassNav({ brand, home, items, actions, hide = true, defaultOpen, label, className }: GlassNavProps) {
  const frame = useRef<HTMLDivElement>(null);
  useNavScroll(frame, (y, moved) => { const el = frame.current; if (el && hide && Math.abs(moved) > 2) el.toggleAttribute("data-away", moved > 0 && y > 120 && !el.querySelector("[data-open], [data-page], :focus-visible")); });
  return (
    <div ref={frame} className={className ? `bora-glassnav ${className}` : "bora-glassnav"} onPointerMove={(event) => { const el = event.currentTarget, box = el.getBoundingClientRect(), scale = box.width / el.offsetWidth || 1; el.style.setProperty("--px", `${(event.clientX - box.left) / scale}px`); }}>
      <style href="bora-glass-nav" precedence="default">{css}</style>
      <NavSheet brand={brand} home={home} items={items} actions={actions} defaultOpen={defaultOpen} label={label} />
    </div>
  );
}

const css = `
.bora-glassnav { --px: 50%; --_slide: cubic-bezier(0.22, 1, 0.36, 1); position: sticky; z-index: 20; top: 14px; width: min(100% - 28px, 1060px); margin: 14px auto 0; transition: transform 620ms var(--_slide), opacity 320ms; } .bora-glassnav[data-away] { opacity: 0; transform: translateY(-90px); pointer-events: none; }
.bora-glassnav .bora-navsheet, :where(.dark, [data-theme="dark"]) .bora-glassnav .bora-navsheet { --_bar: rgb(17 18 20 / 0.72); --_sheet: rgb(20 21 23 / 0.95); --_word: #f4f5f6; --_quiet: #a2a5aa; --_line: rgb(255 240 232 / 0.11); --_mark: rgb(255 240 232 / 0.09); --_do: #ece7e4; --_on-do: #1a1718; --_float: 0 0 0 1px rgb(255 240 232 / 0.12), 0 34px 60px -20px rgb(0 0 0 / 0.75); position: relative; }
.bora-glassnav .bora-navsheet__bar { height: 66px; padding-inline: 24px 16px; border-radius: 15px; box-shadow: inset 0 1px rgb(255 255 255 / 0.07), 0 18px 36px -18px rgb(0 0 0 / 0.6); backdrop-filter: blur(22px) saturate(1.5); } .bora-glassnav .bora-navsheet__bar::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px; background: radial-gradient(150px 90px at var(--px) 50%, rgb(255 255 255 / 0.7), transparent), rgb(255 240 232 / 0.13); mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); pointer-events: none; }
.bora-glassnav .bora-navsheet__bar > nav > ul { justify-content: center; } .bora-glassnav .bora-navsheet__hang { top: 62px; } .bora-glassnav .bora-navsheet__sheet { border-radius: 16px; backdrop-filter: blur(24px); } .bora-glassnav .bora-navsheet__tip { display: none; } .bora-glassnav .bora-navsheet__tray > aside { padding: 14px 14px 14px 0; } .bora-glassnav .bora-navsheet__groups { padding: 14px; } .bora-glassnav .bora-navsheet__page { top: 72px; } .bora-glassnav .bora-navsheet__page > div { border-radius: 16px; background: #141517; } .bora-glassnav .bora-navsheet__fold { margin-right: -2px; }
@media (prefers-reduced-motion: reduce) { .bora-glassnav { transition: none; } }
`;
