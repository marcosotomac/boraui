"use client";

import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";

export type CodeBlockProps = {
  /** The raw code. This is what Copy puts on the clipboard. */
  code: string;
  /** File name or language, shown in the bar. */
  title?: string;
  /** A small logo before the title. */
  logo?: ReactNode;
  /** Lines to look at, counted from 1. */
  highlight?: number[];
  /** What the agent has to say about a line, counted from 1. */
  notes?: { line: number; text: string }[];
  /** Markup of the same code from your own highlighter, for example Shiki. It replaces the built-in colors, line numbers and notes. */
  children?: ReactNode;
  className?: string;
};

export function CodeBlock({ code, title = "Code", logo, highlight, notes, children, className }: CodeBlockProps) {
  const [copy, setCopy] = useState<"Copy" | "Copied" | "Copy failed">("Copy");
  const [wrap, setWrap] = useState(false);
  const [open, setOpen] = useState(notes?.[0]?.line);
  const lines = useMemo(() => (children ? [] : paint(code, title)), [children, code, title]);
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
          {logo && <span className="bora-code__logo" aria-hidden="true">{logo}</span>}
          <span className="bora-code__title">{title}</span>
          <button type="button" aria-pressed={wrap} onClick={() => setWrap(!wrap)}>Wrap</button>
          <button type="button" data-copy={copy} aria-label={copy === "Copy" ? `Copy ${title}` : copy} onClick={() => navigator.clipboard.writeText(code).then(() => setCopy("Copied"), () => setCopy("Copy failed"))}>
            <svg key={copy} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={copy === "Copied" ? "M3 8.6c1.9.3 2.9 1.5 3.5 3.4C7.6 7.9 9.7 5.2 13 3.8" : "M10 5.5h3a1 1 0 0 1 1 1V10a4 4 0 0 1-4 4H6.5a1 1 0 0 1-1-1v-3A4.5 4.5 0 0 1 10 5.5ZM2 10.5V6a4 4 0 0 1 4-4h4.5"} /></svg>
            {copy}
          </button>
          <span className="bora-code__sr" role="status">{copy === "Copy" ? "" : copy}</span>
        </div>
        <pre tabIndex={0} role="group" aria-label={title} data-wrap={wrap || undefined}>
          <code data-numbered={lines.length > 1 || undefined}>
            {children ?? lines.map((line, index) => {
              const note = notes?.find((item) => item.line === index + 1);
              return (
                <Fragment key={index}>
                  <span className="bora-code__line" data-lit={highlight?.includes(index + 1) || undefined}>
                    {line}
                    {index < lines.length - 1 && "\n"}
                    {note && <button type="button" className="bora-code__pin" aria-label={`Note on line ${note.line}`} aria-expanded={open === note.line} onClick={() => setOpen(open === note.line ? undefined : note.line)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M7.500 1.500H13A1.500 1.500 0 0 1 14.500 3v5.500a6 6 0 0 1-6 6H3A1.500 1.500 0 0 1 1.500 13V7.500a6 6 0 0 1 6-6Z" /></svg></button>}
                  </span>
                  {note && open === note.line && <span className="bora-code__note" role="note">{note.text}</span>}
                </Fragment>
              );
            })}
          </code>
        </pre>
      </div>
    </>
  );
}

const WORDS = new Set("abstract and as async await break case catch class const continue def default delete do elif else enum export extends finally fn for from func function if implements import in instanceof interface let match mut new not of or package pass private protected public pub raise return satisfies select static struct switch throw try type typeof use var void where while with yield".split(" "));
const VALUES = new Set("true false null undefined None True False nil this self".split(" "));

/** Enough color to read by, for the languages people paste most. Pass children for exact grammar. */
function paint(code: string, title: string): ReactNode[] {
  if (code.length > 30_000) return code.split("\n");
  // A # opens a comment in shells, Python and config files, and means other things elsewhere
  const hash = /\.(py|sh|rb|ya?ml|toml|env)$|^(bash|shell|terminal|python|ruby|yaml)$/i.test(title);
  const token = new RegExp(`(\\/\\*[\\s\\S]*?\\*\\/|(?<![:\\w])\\/\\/[^\\n]*${hash ? "|(?<!\\S)#[^\\n]*" : ""})|(\`(?:\\\\.|[^\`\\\\])*\`|"(?:\\\\.|[^"\\\\\\n])*"|(?<!\\w)'(?:\\\\.|[^'\\\\\\n])*')|(\\b\\d[\\d_.]*\\b)|([A-Za-z_$][\\w$]*)`, "g");
  const lines: ReactNode[][] = [[]];
  const add = (text: string, kind?: string) => text.split("\n").forEach((part, index) => {
    if (index) lines.push([]);
    const line = lines.at(-1)!;
    if (part) line.push(kind ? <span key={line.length} data-token={kind}>{part}</span> : part);
  });
  let end = 0;
  for (const found of code.matchAll(token)) {
    const [text, comment, string, number, word] = found;
    const next = code[found.index + text.length];
    const kind = comment ? "comment" : string ? "string" : number || VALUES.has(word) ? "value" : WORDS.has(word) && next !== ":" && code[found.index - 1] !== "." ? "word" : next === "(" ? "call" : undefined;
    if (!kind) continue;
    add(code.slice(end, found.index));
    add(text, kind);
    end = found.index + text.length;
  }
  add(code.slice(end));
  return lines;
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
.bora-code { box-sizing: border-box; width: 100%; min-width: 0; overflow: hidden; border-radius: 26px 10px 26px 10px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); }
.bora-code__bar { display: flex; align-items: center; gap: 2px; padding: 8px 8px 4px 20px; font-size: 12.5px; line-height: 20px; }
.bora-code__logo { display: grid; flex: none; margin-inline-end: 8px; }
.bora-code__title { flex: 1; min-width: 0; overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bora-code__bar button { display: inline-flex; flex: none; align-items: center; gap: 6px; min-height: 30px; margin: 0; padding: 0 11px; border: 0; border-radius: 12px 4px 12px 4px; background: none; color: var(--_muted); font: inherit; font-weight: 500; cursor: pointer; transition: background-color 180ms, color 180ms; }
.bora-code__bar button[aria-pressed="true"] { background: var(--_subtle); color: var(--_ink); }
.bora-code__bar button[data-copy="Copied"] { color: var(--_success); }
.bora-code__bar svg { width: 15px; height: 15px; animation: bora-code-icon 260ms var(--_ease); }
.bora-code button:focus-visible, .bora-code pre:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-code pre { container-type: inline-size; max-height: 420px; margin: 0; padding: 8px 0 18px; overflow: auto; border-radius: 0 0 26px 10px; font: 12.5px/22px ui-monospace, "SF Mono", Menlo, Consolas, monospace; tab-size: 2; scrollbar-width: thin; scrollbar-color: var(--_edge) transparent; }
.bora-code code { display: block; width: max-content; min-width: 100%; box-sizing: border-box; padding-inline: 20px; counter-reset: line; font: inherit; }
.bora-code pre[data-wrap] code { width: auto; }
.bora-code pre[data-wrap] { white-space: pre-wrap; overflow-wrap: anywhere; }
.bora-code code:has(> .bora-code__line) { padding-inline: 0; }
.bora-code__line { position: relative; display: block; min-height: 22px; padding-inline: 20px; }
[data-numbered] > .bora-code__line { padding-inline-start: 58px; counter-increment: line; }
[data-numbered] > .bora-code__line::before { content: counter(line); position: absolute; left: 0; width: 32px; color: var(--_muted); font-size: 11px; font-variant-numeric: tabular-nums; text-align: end; }
.bora-code__line[data-lit] { background: linear-gradient(90deg, color-mix(in srgb, #f0b04f 24%, transparent), color-mix(in srgb, #f0b04f 7%, transparent)); }
[data-token="comment"] { color: var(--_muted); font-style: italic; }
[data-token="string"] { color: var(--_success); }
[data-token="value"] { color: var(--_warning); }
[data-token="word"] { color: var(--_info); }
[data-token="call"] { font-weight: 600; }
.bora-code__pin { position: absolute; top: 0; left: 34px; display: grid; place-items: center; width: 22px; height: 22px; margin: 0; padding: 0; border: 0; border-radius: 7px; background: none; cursor: pointer; }
.bora-code__pin svg { width: 10px; fill: #f0b04f; stroke: #b0721a; stroke-width: 1.4; transition: scale 320ms var(--_ease), rotate 420ms var(--_ease); }
.bora-code__pin[aria-expanded="true"] svg { scale: 1.25; rotate: 90deg; }
.bora-code__note { position: sticky; left: 58px; display: block; box-sizing: border-box; width: fit-content; max-width: min(400px, calc(100cqw - 78px)); margin: 5px 20px 9px 58px; padding: 9px 14px; border-radius: 4px 16px 6px 16px; background: var(--_primary); color: var(--_on-primary); font-family: var(--bora-font, system-ui, sans-serif); font-size: 12.5px; line-height: 19px; white-space: normal; animation: bora-code-note 420ms var(--_ease); transform-origin: 0 0; }
.bora-code__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (hover: hover) { .bora-code__bar button:hover { background: var(--_subtle); color: var(--_ink); } .bora-code__pin:hover svg { scale: 1.3; } }
@media (pointer: coarse) { .bora-code__bar button { min-height: 44px; } }
@keyframes bora-code-icon { from { opacity: 0; transform: scale(0.8); } }
@keyframes bora-code-note { from { opacity: 0; transform: translateY(-5px) scale(0.97); } }
@media (prefers-reduced-motion: reduce) { .bora-code * { animation: none !important; transition: none !important; } }
`;
