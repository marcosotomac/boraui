"use client";

import { type ReactNode } from "react";
import { NavSheet, type NavItem } from "./nav-sheet";

export type LedgerNavProps = {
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

/** A bar that lies flat on the page and stands up as a card when you open it. The bar and its sheet are one piece of paper, ruled in columns. */
export function LedgerNav({ brand, home, items, actions, defaultOpen, label, className }: LedgerNavProps) {
  return <><style href="bora-ledger-nav" precedence="default">{css}</style><NavSheet brand={brand} home={home} items={items} actions={actions} align="bar" defaultOpen={defaultOpen} label={label} className={className ? `bora-ledgernav ${className}` : "bora-ledgernav"} /></>;
}

const css = `
.bora-ledgernav.bora-navsheet { --_ease: cubic-bezier(0.22, 1, 0.36, 1); --_bar: transparent; --_word: #101a33; --_quiet: #50617c; --_line: rgb(40 60 110 / 0.14); --_mark: transparent; --_do: #4a3bd6; --_go: #4a3bd6; --_side: #f6f8fc; --_card: #fff; width: auto; margin: 12px 20px 0; top: 12px; } :where(.dark, [data-theme="dark"]) .bora-ledgernav.bora-navsheet { --_word: #eef1f8; --_quiet: #a3aec4; --_line: rgb(210 222 250 / 0.13); --_do: #b3abff; --_on-do: #15123a; --_go: #b3abff; --_side: #181d2b; --_card: #121622; --_sheet: #121622; }
.bora-ledgernav .bora-navsheet__bar { border-radius: 8px; transition: background 300ms, box-shadow 300ms; } .bora-ledgernav:is([data-open], [data-page], [data-off]) .bora-navsheet__bar { background: var(--_card); box-shadow: 0 0 0 1px var(--_line); } .bora-ledgernav[data-open] .bora-navsheet__bar { border-radius: 8px 8px 0 0; } .bora-ledgernav .bora-navsheet__mark, .bora-ledgernav .bora-navsheet__tip { display: none; } .bora-ledgernav .bora-navsheet__bar nav :is(a, button) { color: var(--_word); font-weight: 480; transition: opacity 240ms; } .bora-ledgernav[data-open] .bora-navsheet__bar nav :is(a, button):not([aria-expanded="true"]):not(:hover) { opacity: 0.6; }
.bora-ledgernav .bora-navsheet__actions a { border-radius: 4px; } .bora-ledgernav .bora-navsheet__bar .bora-navsheet__actions a:not(:last-child) { background: var(--_card); box-shadow: inset 0 0 0 1px var(--_line); }
.bora-ledgernav .bora-navsheet__hang { top: 63px; padding-top: 1px; transform: none; clip-path: inset(0 -60px 100% -60px); transition: opacity 260ms 120ms, clip-path 420ms var(--_ease), visibility 0s 420ms; } .bora-ledgernav[data-open] .bora-navsheet__hang { clip-path: inset(0 -60px -90px -60px); transition: clip-path 620ms var(--_ease); } .bora-ledgernav .bora-navsheet__sheet { border-radius: 0 0 8px 8px; } .bora-ledgernav .bora-navsheet__panel { width: 100%; }
.bora-ledgernav .bora-navsheet__groups { gap: 34px; padding: 26px 30px 24px; } .bora-ledgernav .bora-navsheet__groups .bora-navsheet__group { flex: 1; min-width: 0; } .bora-ledgernav .bora-navsheet__groups .bora-navsheet__title { margin-bottom: 12px; padding: 0 0 12px; border-bottom: 1px solid var(--_line); color: var(--_word); font-size: 14px; } .bora-ledgernav .bora-navsheet__groups li a { padding: 6px 0; border-radius: 4px; } .bora-ledgernav li b { color: var(--_go); transition: color 200ms; } .bora-ledgernav .bora-navsheet__panel li a:hover { background: none; } .bora-ledgernav .bora-navsheet__panel li a:hover b { color: var(--_word); } .bora-ledgernav .bora-navsheet__tray { min-height: 100%; } .bora-ledgernav .bora-navsheet__tray > aside { width: 256px; padding: 26px 24px; border-left: 1px solid var(--_line); background: var(--_side); } .bora-ledgernav .bora-navsheet__foot { padding: 0 30px; } .bora-ledgernav .bora-navsheet__foot a { color: var(--_go); font-weight: 520; } .bora-ledgernav .bora-navsheet__page > div { background: var(--_card); border-radius: 0 0 8px 8px; }
`;
