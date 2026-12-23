"use client";

import { useEffect, useState, type ReactNode } from "react";

export type CodeBlockProps = {
  /** The raw code. This is what Copy puts on the clipboard. */
  code: string;
  /** File name or language, shown in the bar. */
  title?: string;
  /** Highlighted markup of the same code, for example from Shiki. Plain text without it. */
  children?: ReactNode;
  className?: string;
};

export function CodeBlock({ code, title = "Code", children, className }: CodeBlockProps) {
  const [copy, setCopy] = useState<"Copy" | "Copied" | "Copy failed">("Copy");
  const [wrap, setWrap] = useState(false);
  useEffect(() => {
    if (copy === "Copy") return;
    const timer = setTimeout(() => setCopy("Copy"), 1600);
    return () => clearTimeout(timer);
  }, [copy]);
  return (
    <>
      <style href="bora-code-block" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-code ${className}` : "bora-code"}>
        <div className="bora-code__bar">
          <span>{title}</span>
          <button type="button" aria-pressed={wrap} onClick={() => setWrap(!wrap)}>Wrap</button>
          <button type="button" aria-label={copy === "Copy" ? `Copy ${title}` : copy} onClick={() => navigator.clipboard.writeText(code).then(() => setCopy("Copied"), () => setCopy("Copy failed"))}>
            {copy}
          </button>
          <span className="bora-code__sr" role="status">{copy === "Copy" ? "" : copy}</span>
        </div>
        <pre tabIndex={0} role="group" aria-label={title} data-wrap={wrap || undefined}><code>{children ?? code}</code></pre>
      </div>
    </>
  );
}

const css = `
.bora-code {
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
:where(.dark, [data-theme="dark"]) .bora-code {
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
.bora-code { box-sizing: border-box; width: 100%; min-width: 0; overflow: hidden; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: 0 0 0 1px var(--_edge); }
.bora-code__bar { display: flex; align-items: center; gap: 2px; padding: 4px 4px 4px 14px; border-bottom: 1px solid var(--_edge); font-size: 12px; line-height: 20px; }
.bora-code__bar > span:first-child { flex: 1; min-width: 0; overflow: hidden; color: var(--_muted); text-overflow: ellipsis; white-space: nowrap; }
.bora-code__bar button { flex: none; min-height: 28px; margin: 0; padding: 0 10px; border: 0; border-radius: 10px; background: none; color: var(--_ink); font: inherit; font-weight: 500; cursor: pointer; }
.bora-code__bar button[aria-pressed="true"] { background: var(--_subtle); }
.bora-code button:focus-visible, .bora-code pre:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-code pre { max-height: 420px; margin: 0; padding: 12px 14px 14px; overflow: auto; border-radius: 0 0 var(--_radius-card) var(--_radius-card); font: 12.5px/20px ui-monospace, "SF Mono", Menlo, Consolas, monospace; tab-size: 2; }
.bora-code pre[data-wrap] { white-space: pre-wrap; overflow-wrap: anywhere; }
.bora-code code { font: inherit; }
.bora-code__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (hover: hover) { .bora-code__bar button:hover { background: var(--_subtle); } }
@media (pointer: coarse) { .bora-code__bar button { min-height: 44px; } }
`;
