"use client";

import { type ReactNode } from "react";
import { NavSheet, type NavItem } from "./nav-sheet";

export type CurtainNavProps = {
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

/** A curtain of big words. The page goes dim behind it, the word you are on stays, and the others wait. */
export function CurtainNav({ brand, home, items, actions, defaultOpen, label, className }: CurtainNavProps) {
  return <><style href="bora-curtain-nav" precedence="default">{css}</style><NavSheet brand={brand} home={home} items={items} actions={actions} align="bar" veil defaultOpen={defaultOpen} label={label} className={className ? `bora-curtainnav ${className}` : "bora-curtainnav"} /></>;
}

const css = `
.bora-curtainnav.bora-navsheet { --_ease: cubic-bezier(0.22, 1, 0.36, 1); --_bar: #fafafa; --_sheet: #fafafa; --_line: rgb(0 0 0 / 0.1); --_veil: rgb(250 250 250 / 0.62); } :where(.dark, [data-theme="dark"]) .bora-curtainnav.bora-navsheet { --_bar: #121212; --_sheet: #121212; --_line: rgb(255 255 255 / 0.13); --_veil: rgb(18 18 18 / 0.66); } .bora-curtainnav .bora-navsheet__mark, .bora-curtainnav .bora-navsheet__tip { display: none; } .bora-curtainnav .bora-navsheet__bar { padding-inline: 24px; } .bora-curtainnav .bora-navsheet__bar .bora-navsheet__actions a { height: 34px; padding-inline: 12px; border-radius: 6px; font-size: 14px; } .bora-curtainnav .bora-navsheet__bar .bora-navsheet__actions a:not(:last-child) { box-shadow: inset 0 0 0 1px var(--_line); } .bora-curtainnav .bora-navsheet__hang { top: 63px; padding-top: 0; transform: none; clip-path: inset(0 0 100%); transition: clip-path 480ms var(--_ease), opacity 1ms 480ms, visibility 0s 480ms; } .bora-curtainnav[data-open] .bora-navsheet__hang { clip-path: inset(0); transition: clip-path 680ms var(--_ease); } .bora-curtainnav .bora-navsheet__sheet { border-radius: 0; box-shadow: inset 0 -1px var(--_line); } .bora-curtainnav .bora-navsheet__panel { width: 100%; }
.bora-curtainnav .bora-navsheet__groups { gap: 0; padding: 12px 24px 30px; } .bora-curtainnav .bora-navsheet__groups .bora-navsheet__group { flex: 0 1 266px; min-width: 0; } .bora-curtainnav .bora-navsheet__groups .bora-navsheet__title { padding: 0 0 10px; } .bora-curtainnav .bora-navsheet__groups li a { position: relative; padding: 3px 0; border-radius: 4px; } .bora-curtainnav .bora-navsheet__panel li a:hover { background: none; } .bora-curtainnav .bora-navsheet__groups li b { font-size: 20px; line-height: 26px; font-weight: 400; letter-spacing: -0.02em; } .bora-curtainnav .bora-navsheet__groups li a > span { display: flex; align-items: baseline; flex-wrap: wrap; gap: 0 10px; } .bora-curtainnav .bora-navsheet__groups li small { opacity: 0; transform: translateX(-6px); transition: opacity 220ms, transform 420ms var(--_ease); } .bora-curtainnav .bora-navsheet__groups li a:is(:hover, :focus-visible) small { opacity: 1; transform: none; } .bora-curtainnav .bora-navsheet__groups:has(li a:hover) li a:not(:hover) { opacity: 0.32; } .bora-curtainnav[data-open] .bora-navsheet__panel:not([data-side]) .bora-navsheet__group { animation: bora-curtainnav-fall 620ms var(--_ease) both; } .bora-curtainnav .bora-navsheet__panel .bora-navsheet__group:nth-child(2) { animation-delay: 50ms !important; } .bora-curtainnav .bora-navsheet__panel .bora-navsheet__group:nth-child(3) { animation-delay: 100ms !important; } @keyframes bora-curtainnav-fall { from { opacity: 0; transform: translateY(-16px); } to { opacity: 1; transform: none; } } .bora-curtainnav .bora-navsheet__tray > aside { padding: 18px 28px 30px 0; }
@media (prefers-reduced-motion: reduce) { .bora-curtainnav .bora-navsheet__group { animation: none !important; } }
`;
