"use client";

import { type ReactNode } from "react";
import { NavSheet, type NavItem } from "./nav-sheet";

export type QuietNavProps = {
  brand: ReactNode;
  /** Where the logo goes. */
  home?: string;
  items: NavItem[];
  /** Sign in, search: what goes at the end. The last one is the filled one. */
  actions?: ReactNode;
  /** The name that starts open. */
  defaultOpen?: string;
  label?: string;
  className?: string;
};

/** A dark bar that says little. The sheet hangs from the end, keeps its groups in a tray, and everything you are not looking at steps back. */
export function QuietNav({ brand, home, items, actions, defaultOpen, label, className }: QuietNavProps) {
  return <><style href="bora-quiet-nav" precedence="default">{css}</style><NavSheet brand={brand} home={home} items={items} actions={actions} align="end" defaultOpen={defaultOpen} label={label} className={className ? `bora-quietnav ${className}` : "bora-quietnav"} /></>;
}

const css = `
.bora-quietnav.bora-navsheet, :where(.dark, [data-theme="dark"]) .bora-quietnav.bora-navsheet { --_bar: rgb(10 11 12 / 0.82); --_sheet: #0b0c0d; --_tray: #141516; --_word: #f2f3f3; --_quiet: #92969b; --_line: rgb(255 255 255 / 0.08); --_mark: rgb(255 255 255 / 0.08); --_do: #e9eaea; --_on-do: #0b0c0d; --_float: 0 0 0 1px rgb(255 255 255 / 0.09), 0 34px 60px -20px rgb(0 0 0 / 0.8); font-size: 14px; }
.bora-quietnav .bora-navsheet__bar { border-bottom: 1px solid var(--_line); backdrop-filter: blur(18px) saturate(1.4); } .bora-quietnav nav ul { justify-content: flex-end; } .bora-quietnav nav svg, .bora-quietnav .bora-navsheet__tip { display: none; } .bora-quietnav .bora-navsheet__bar .bora-navsheet__actions { position: relative; margin-left: -8px; padding-left: 18px; } .bora-quietnav .bora-navsheet__bar .bora-navsheet__actions::before { content: ""; position: absolute; left: 0; width: 1px; height: 16px; background: rgb(255 255 255 / 0.14); } .bora-quietnav .bora-navsheet__bar .bora-navsheet__actions a { height: 32px; font-size: 14px; } .bora-quietnav .bora-navsheet__bar :is(nav a, nav button, .bora-navsheet__mark, .bora-navsheet__actions a) { height: 32px; border-radius: 16px; } .bora-quietnav .bora-navsheet__bar .bora-navsheet__actions a:not(:last-child) { padding-inline: 8px; color: var(--_quiet); font-weight: 400; } .bora-quietnav .bora-navsheet__bar .bora-navsheet__actions a:not(:last-child):hover { background: none; color: var(--_word); }
.bora-quietnav .bora-navsheet__hang { top: 58px; } .bora-quietnav .bora-navsheet__sheet { border-radius: 15px; } .bora-quietnav .bora-navsheet__panel { padding: 6px 6px 0; } .bora-quietnav .bora-navsheet__panel .bora-navsheet__tray { border-radius: 10px; background: var(--_tray); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.05); } .bora-quietnav .bora-navsheet__groups { gap: 0; padding: 18px 0; } .bora-quietnav .bora-navsheet__groups .bora-navsheet__group { min-width: 196px; padding-inline: 14px; border-left: 1px solid var(--_line); } .bora-quietnav .bora-navsheet__groups .bora-navsheet__group:first-child { border: 0; }
.bora-quietnav .bora-navsheet__panel li a:hover { background: none; } .bora-quietnav .bora-navsheet__groups:has(li a:hover) li a:not(:hover) { opacity: 0.46; } .bora-quietnav .bora-navsheet__tray > aside { padding: 18px 18px 18px 0; } .bora-quietnav .bora-navsheet__foot { min-height: 46px; padding: 0 22px; border: 0; } .bora-quietnav .bora-navsheet__page > div { background: #0b0c0d; }
`;
