"use client";

import { useId, useState, type ReactNode } from "react";
import { feel } from "./touch-feel";

export type LooseRow = { id: string; title: string; icon?: ReactNode; content: ReactNode };
export type LooseRowsProps = {
  rows: LooseRow[];
  defaultOpen?: string;
  /** Lets several stay open. */
  many?: boolean;
  onChange?: (open: string[]) => void;
  className?: string;
};

/** Questions in one block. The one you open lets go of the rest, with a little bounce, and they close ranks when it is done. */
export function LooseRows({ rows, defaultOpen, many = false, onChange, className }: LooseRowsProps) {
  const [open, setOpen] = useState<string[]>(defaultOpen ? [defaultOpen] : []);
  const base = useId();
  function press(id: string) {
    const next = open.includes(id) ? open.filter((one) => one !== id) : many ? [...open, id] : [id];
    feel(open.includes(id) ? "off" : "on");
    setOpen(next);
    onChange?.(next);
  }
  return (
    <>
      <style href="bora-loose-rows" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-letgo ${className}` : "bora-letgo"}>
        {rows.map((row, i) => {
          const on = open.includes(row.id), above = i > 0 && open.includes(rows[i - 1].id), below = i < rows.length - 1 && open.includes(rows[i + 1].id);
          return (
            <section key={row.id} data-on={on || undefined} data-top={(!i || on || above) || undefined} data-end={(i === rows.length - 1 || on || below) || undefined}>
              <h3><button type="button" id={`${base}${row.id}`} aria-expanded={on} aria-controls={`${base}${row.id}-in`} onClick={() => press(row.id)}>
                {row.icon && <span aria-hidden="true">{row.icon}</span>}<strong>{row.title}</strong><i aria-hidden="true" /></button></h3>
              <div id={`${base}${row.id}-in`} role="region" aria-labelledby={`${base}${row.id}`} inert={!on}><div><div>{row.content}</div></div></div>
            </section>
          );
        })}
      </div>
    </>
  );
}

const css = `
.bora-letgo {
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
:where(.dark, [data-theme="dark"]) .bora-letgo {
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
.bora-letgo { --_spring: linear(0, 0.012 1.6%, 0.05 3.4%, 0.2 7.6%, 0.62 17%, 0.82 23%, 0.95 29.5%, 1.02 36%, 1.044 43%, 1.04 51%, 1.012 66%, 1.001 78%, 1); width: 100%; max-width: 540px; color: var(--_ink); font-size: 1rem; line-height: 1.55; text-align: left; }
.bora-letgo > section { --_a: 5px; --_b: 5px; position: relative; margin: 0 0 2px; overflow: clip; border-radius: var(--_a) var(--_a) var(--_b) var(--_b); background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge); transition: margin 640ms var(--_spring), border-radius 460ms var(--_ease), box-shadow 420ms; }
.bora-letgo > section[data-top] { --_a: 24px; }
.bora-letgo > section[data-end] { --_b: 24px; }
.bora-letgo > section[data-on] { margin: 12px 0 14px; box-shadow: var(--_shadow); }
.bora-letgo > section[data-on]:first-child { margin-top: 0; }
.bora-letgo > section[data-on]:last-child { margin-bottom: 0; }
.bora-letgo h3 { margin: 0; font: inherit; }
.bora-letgo button { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 64px; margin: 0; padding: 0 22px 0 16px; border: 0; border-radius: inherit; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.bora-letgo button > span { display: grid; place-items: center; flex: none; width: 36px; height: 36px; transition: scale 700ms var(--_spring), rotate 700ms var(--_spring); }
.bora-letgo button:hover > span { scale: 1.08; }
.bora-letgo [data-on] button > span { scale: 1.14; rotate: -7deg; }
.bora-letgo button > strong { flex: 1; font-weight: 500; letter-spacing: -0.012em; }
.bora-letgo button > i { position: relative; flex: none; width: 14px; height: 14px; }
.bora-letgo button > i::before, .bora-letgo button > i::after { content: ""; position: absolute; top: 6px; left: 0; width: 14px; height: 2px; border-radius: 1px; background: currentColor; opacity: 0.6; transition: rotate 620ms var(--_spring); }
.bora-letgo button > i::after { rotate: 90deg; }
.bora-letgo [data-on] button > i::before { rotate: 180deg; }
.bora-letgo [data-on] button > i::after { rotate: 180deg; }
.bora-letgo button:focus-visible { outline: 2px solid var(--_focus); outline-offset: -4px; border-radius: 22px; }
.bora-letgo section > div { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 640ms var(--_spring); }
.bora-letgo [data-on] > div { grid-template-rows: 1fr; }
.bora-letgo section > div > div { min-height: 0; overflow: hidden; }
.bora-letgo section > div > div > div { padding: 0 26px 22px 66px; color: var(--_muted); opacity: 0; filter: blur(6px); translate: 0 -8px; transition: opacity 260ms, filter 420ms, translate 520ms var(--_ease); }
.bora-letgo section:not(:has(button > span)) > div > div > div { padding-left: 16px; }
.bora-letgo [data-on] > div > div > div { opacity: 1; filter: none; translate: 0 0; transition-delay: 70ms; }
.bora-letgo section > div > div > div > :first-child { margin-top: 0; }
.bora-letgo section > div > div > div > :last-child { margin-bottom: 0; }
@media (prefers-reduced-motion: reduce) { .bora-letgo, .bora-letgo *, .bora-letgo *::before, .bora-letgo *::after { transition: none !important; } }
`;
