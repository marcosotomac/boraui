"use client";

import { useMemo, useState } from "react";

export type FileDiffProps = {
  /** File path. */
  file: string;
  /** Unified diff, as printed by git diff. Headers are optional. */
  diff: string;
  defaultOpen?: boolean;
  /** Long diffs start cut at this many lines. */
  maxLines?: number;
  className?: string;
};

export function FileDiff({ file, diff, defaultOpen = true, maxLines = 200, className }: FileDiffProps) {
  const lines = useMemo(() => parse(diff), [diff]);
  const [all, setAll] = useState(false);
  const added = lines.filter((line) => line.type === "add").length;
  const removed = lines.filter((line) => line.type === "remove").length;
  const shown = all ? lines : lines.slice(0, maxLines);
  const slash = file.lastIndexOf("/") + 1;
  return (
    <>
      <style href="bora-file-diff" precedence="default">
        {css}
      </style>
      <details className={className ? `bora-diff ${className}` : "bora-diff"} open={defaultOpen}>
        <summary>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5.8 3.6c.3 2.4 1.8 3.6 4.6 4.4-2.8.8-4.3 2-4.6 4.4" /></svg>
          <span className="bora-diff__file" title={file}><span>{file.slice(0, slash)}</span>{file.slice(slash)}</span>
          <span className="bora-diff__count" data-type="add" aria-label={`${added} added`} role="img">+{added}</span>
          <span className="bora-diff__count" data-type="remove" aria-label={`${removed} removed`} role="img">−{removed}</span>
        </summary>
        <div className="bora-diff__scroll" tabIndex={0} role="group" aria-label={`Changes in ${file}`}>
          {lines.length === 0 ? (
            <p>No text changes.</p>
          ) : (
            <table>
              <tbody>
                {shown.map((line, index) => (
                  <tr key={index} data-type={line.type}>
                    <td aria-hidden="true">{line.before}</td>
                    <td aria-hidden="true">{line.after}</td>
                    <td>
                      <span className="bora-diff__sr">{line.type === "add" ? "Added: " : line.type === "remove" ? "Removed: " : ""}</span>
                      <span className="bora-diff__sign" aria-hidden="true">{line.type === "add" ? "+" : line.type === "remove" ? "−" : " "}</span>
                      {line.text || " "}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {shown.length < lines.length && (
          <button type="button" onClick={() => setAll(true)}>Show {lines.length - shown.length} more lines</button>
        )}
      </details>
    </>
  );
}

type Line = { type: "add" | "remove" | "same" | "hunk"; text: string; before?: number; after?: number };

function parse(diff: string): Line[] {
  let before = 1;
  let after = 1;
  // Everything before the first hunk is file metadata, when there are hunks at all
  let inHunk = !/^@@ /m.test(diff);
  const lines: Line[] = [];
  for (const raw of diff.replace(/\r?\n$/, "").split(/\r?\n/)) {
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@ ?(.*)$/.exec(raw);
    if (hunk) {
      before = Number(hunk[1]);
      after = Number(hunk[2]);
      inHunk = true;
      lines.push({ type: "hunk", text: hunk[3] || `Line ${after}` });
    } else if (!inHunk || raw.startsWith("\\") || (raw === "" && diff.trim() === "")) {
      continue;
    } else if (raw.startsWith("+")) lines.push({ type: "add", text: raw.slice(1), after: after++ });
    else if (raw.startsWith("-")) lines.push({ type: "remove", text: raw.slice(1), before: before++ });
    else lines.push({ type: "same", text: raw.slice(1), before: before++, after: after++ });
  }
  return lines;
}

const css = `
.bora-diff {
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
:where(.dark, [data-theme="dark"]) .bora-diff {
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
.bora-diff { --_add: #dcf5e7; --_remove: #fde7e4; box-sizing: border-box; width: 100%; min-width: 0; overflow: hidden; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; }
:where(.dark, [data-theme="dark"]) .bora-diff { --_add: #16382a; --_remove: #45231f; }
.bora-diff summary { display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 12px; border-radius: var(--_radius-card); list-style: none; cursor: pointer; }
.bora-diff summary::-webkit-details-marker { display: none; }
.bora-diff summary svg { flex: none; width: 14px; height: 14px; color: var(--_muted); transition: transform 200ms var(--_ease); }
.bora-diff[open] summary svg { transform: rotate(90deg); }
.bora-diff summary:focus-visible, .bora-diff__scroll:focus-visible, .bora-diff button:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-diff__file { flex: 1; min-width: 0; overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bora-diff__file span { color: var(--_muted); font-weight: 400; }
.bora-diff__count { font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-diff__count[data-type="add"] { color: var(--_success); }
.bora-diff__count[data-type="remove"] { color: var(--_danger); }
.bora-diff__scroll { max-height: 420px; overflow: auto; border-top: 1px solid var(--_edge); }
.bora-diff__scroll p { margin: 0; padding: 16px; color: var(--_muted); text-align: center; }
.bora-diff table { min-width: 100%; border-spacing: 0; font: 12px/20px ui-monospace, "SF Mono", Menlo, Consolas, monospace; tab-size: 2; }
.bora-diff td { padding: 0; vertical-align: top; white-space: pre; }
.bora-diff td:not(:last-child) { width: 1%; min-width: 28px; padding: 0 6px; color: var(--_muted); text-align: end; user-select: none; }
.bora-diff td:last-child { padding-inline-end: 16px; }
.bora-diff__sign { display: inline-block; width: 18px; text-align: center; user-select: none; }
.bora-diff tr[data-type="add"] { background: var(--_add); }
.bora-diff tr[data-type="remove"] { background: var(--_remove); }
.bora-diff tr[data-type="add"] td, .bora-diff tr[data-type="remove"] td { color: var(--_ink); }
.bora-diff tr[data-type="hunk"] td { background: var(--_subtle); color: var(--_muted); }
.bora-diff button { width: 100%; min-height: 36px; margin: 0; border: 0; border-top: 1px solid var(--_edge); background: none; color: var(--_ink); font: inherit; font-weight: 500; cursor: pointer; }
.bora-diff__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (hover: hover) { .bora-diff summary:hover, .bora-diff button:hover { background: var(--_subtle); } }
@media (pointer: coarse) { .bora-diff summary, .bora-diff button { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-diff summary svg { transition: none; } }
`;
