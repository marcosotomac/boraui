"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type CustomerStory = {
  id: string;
  name: string;
  /** Their real logo. */
  logo: ReactNode;
  quote: string;
  person: string;
  role: string;
  /** One number that matters to them: "11 h", "3×". */
  result?: string;
  resultLabel?: string;
  /** The link to the whole story. */
  link?: ReactNode;
};

export type CustomersPageProps = {
  header?: ReactNode;
  title: string;
  description?: ReactNode;
  /** Six to twelve. Use only words that they really said. */
  customers: CustomerStory[];
  /** The one that starts open. */
  defaultOpen?: string;
  footer?: ReactNode;
  className?: string;
};

const colors = ["#1d3f5e", "#1f4a45", "#6b4d1c", "#3b4450", "#274a72", "#4a3f35"];

/** A wall of customers. Press one and it takes room to speak, while the others step aside. */
export function CustomersPage({ header, title, description, customers, defaultOpen, footer, className }: CustomersPageProps) {
  const [open, setOpen] = useState(defaultOpen ?? customers[0]?.id);
  const wall = useRef<HTMLUListElement>(null);
  const before = useRef<Map<Element, DOMRect>>(undefined);

  function choose(id: string) {
    if (id === open) return;
    before.current = new Map([...wall.current!.children].map((tile) => [tile, tile.getBoundingClientRect()]));
    setOpen(id);
  }
  // Each tile travels from where it was to its new place
  useLayoutEffect(() => {
    const was = before.current, list = wall.current;
    before.current = undefined;
    if (!was || !list || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const zoom = list.getBoundingClientRect().width / list.offsetWidth || 1;
    const timing = { duration: 780, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
    for (const tile of list.children) {
      const from = was.get(tile), to = tile.getBoundingClientRect();
      if (!from || (from.x === to.x && from.y === to.y && from.width === to.width && from.height === to.height)) continue;
      const x = (from.x - to.x) / zoom, y = (from.y - to.y) / zoom;
      // The size is cut or uncovered, never stretched
      const right = Math.max(0, (to.width - from.width) / zoom), bottom = Math.max(0, (to.height - from.height) / zoom);
      tile.animate([{ transform: `translate(${x}px, ${y}px)`, clipPath: `inset(0 ${right}px ${bottom}px 0 round 34px 11px)` }, { transform: "none", clipPath: "inset(0 0 0 0 round 34px 11px)" }], timing);
    }
  }, [open]);

  return (
    <>
      <style href="bora-customers-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-wall ${className}` : "bora-wall"}>
        {header}
        <div className="bora-wall__intro">
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        <ul ref={wall}>
          {customers.map((one, index) => (
            <li key={one.id} data-open={one.id === open || undefined} style={{ "--color": colors[index % colors.length] } as CSSProperties}>
              <button type="button" aria-expanded={one.id === open} onClick={() => choose(one.id)}><span aria-hidden="true">{one.logo}</span><strong>{one.name}</strong></button>
              {one.id === open && (
                <div className="bora-wall__words">
                  <blockquote>{one.quote}</blockquote>
                  <div>
                    <p><strong>{one.person}</strong><span>{one.role}</span></p>
                    {one.result && <p className="bora-wall__result"><strong>{one.result}</strong><span>{one.resultLabel}</span></p>}
                  </div>
                  {one.link}
                </div>
              )}
            </li>
          ))}
        </ul>
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-wall {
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
:where(.dark, [data-theme="dark"]) .bora-wall {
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
.bora-wall { display: flex; flex-direction: column; box-sizing: border-box; width: 100%; min-width: 0; min-height: 100%; overflow: clip; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; }
.bora-wall :is(h1, p, ul, blockquote) { margin: 0; }
.bora-wall__intro { display: grid; gap: 14px; padding: 44px clamp(20px, 5cqw, 64px) 40px; }
.bora-wall h1 { max-width: 11em; font-size: clamp(36px, 5.6cqw, 72px); font-weight: 500; line-height: 1.03; letter-spacing: -0.055em; text-wrap: balance; }
.bora-wall__intro p { max-width: 27em; color: var(--_muted); text-wrap: pretty; }
.bora-wall ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 132px; grid-auto-flow: dense; gap: 6px; padding: 0 10px 10px; list-style: none; }
.bora-wall li { position: relative; min-width: 0; overflow: clip; border-radius: 34px 11px 34px 11px; background: var(--_subtle); transition: background-color 420ms, color 420ms; }
.bora-wall li[data-open] { grid-column: 1 / -1; grid-row: span 3; z-index: 1; display: flex; flex-direction: column; background: var(--color); color: #fff; }
.bora-wall li > button { display: flex; flex-direction: column; justify-content: space-between; align-items: start; box-sizing: border-box; width: 100%; height: 100%; margin: 0; padding: 20px 22px; border: 0; border-radius: inherit; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
.bora-wall [data-open] > button { flex: none; flex-direction: row; justify-content: start; align-items: center; gap: 12px; height: auto; padding: 26px 28px 0; cursor: default; }
.bora-wall li > button > span { display: grid; transition: transform 560ms cubic-bezier(0.3, 1.5, 0.5, 1); }
.bora-wall li > button:focus-visible { outline: 3px solid var(--_focus); outline-offset: -5px; }
.bora-wall [data-open] > button:focus-visible { outline-color: #f0b04f; }
.bora-wall button strong { font-size: 17px; font-weight: 550; letter-spacing: -0.025em; }
.bora-wall__words { flex: 1; display: flex; flex-direction: column; justify-content: space-between; align-items: start; gap: 20px; min-height: 0; padding: 22px 28px 28px; }
.bora-wall blockquote { font-size: clamp(22px, 2.6cqw, 34px); font-weight: 500; line-height: 1.2; letter-spacing: -0.035em; text-wrap: pretty; animation: bora-wall-word 760ms 140ms var(--_ease) backwards; }
.bora-wall__words > div { display: flex; align-items: end; justify-content: space-between; gap: 20px; width: 100%; animation: bora-wall-word 760ms 240ms var(--_ease) backwards; }
.bora-wall__words p strong { display: block; font-weight: 550; }
.bora-wall__words p span { display: block; color: rgb(255 255 255 / 0.84); font-size: 14px; line-height: 20px; }
.bora-wall__result { text-align: end; }
.bora-wall__result strong { color: #f7c677; font-size: clamp(40px, 5cqw, 66px); font-weight: 500 !important; line-height: 1; letter-spacing: -0.055em; }
.bora-wall footer { padding: 12px 30px 26px; color: var(--_muted); font-size: 13px; line-height: 20px; }
@media (hover: hover) { .bora-wall li:not([data-open]):hover { background: color-mix(in srgb, var(--_ink) 10%, transparent); } .bora-wall li:not([data-open]):hover > button > span { transform: rotate(-7deg) scale(1.14); } }
@container (min-width: 760px) {
  .bora-wall__intro { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); align-items: end; padding-block: 62px 48px; }
  .bora-wall ul { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: 176px; }
  .bora-wall li[data-open] { grid-column: span 2; grid-row: span 2; }
}
@keyframes bora-wall-word { from { opacity: 0; transform: translateY(18px); } }
@media (prefers-reduced-motion: reduce) { .bora-wall * { animation: none !important; transition: none !important; } }
`;
