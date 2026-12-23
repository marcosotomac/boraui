"use client";

export type Source = { title: string; url: string; snippet?: string };

export type SourcesProps = {
  /** In the order the answer cites them. */
  items: Source[];
  defaultOpen?: boolean;
  className?: string;
};

export function Sources({ items, defaultOpen = false, className }: SourcesProps) {
  if (!items.length) return null;
  return (
    <>
      <style href="bora-sources" precedence="default">
        {css}
      </style>
      <details className={className ? `bora-sources ${className}` : "bora-sources"} open={defaultOpen}>
        <summary>
          {items.length === 1 ? "1 source" : `${items.length} sources`}
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5.8 3.6c.3 2.4 1.8 3.6 4.6 4.4-2.8.8-4.3 2-4.6 4.4" />
          </svg>
        </summary>
        <ol>
          {items.map((source, index) => {
            const url = safeUrl(source.url);
            const body = (
              <>
                <span className="bora-sources__number" aria-hidden="true">{index + 1}</span>
                <span className="bora-sources__text">
                  <span className="bora-sources__title">{source.title}</span>
                  <span className="bora-sources__site">{url ? url.hostname.replace(/^www\./, "") : "Link not available"}</span>
                  {source.snippet && <span className="bora-sources__snippet">{source.snippet}</span>}
                </span>
              </>
            );
            return (
              <li key={`${index}-${source.url}`}>
                {url ? <a href={url.href} target="_blank" rel="noreferrer">{body}</a> : <div>{body}</div>}
              </li>
            );
          })}
        </ol>
      </details>
    </>
  );
}

export type CitationProps = {
  /** Position in the sources list, starting at 1. */
  number: number;
  source: Source;
};

/** The small number inside a sentence. */
export function Citation({ number, source }: CitationProps) {
  const url = safeUrl(source.url);
  return (
    <>
      <style href="bora-sources" precedence="default">
        {css}
      </style>
      {url ? (
        <a className="bora-citation" href={url.href} target="_blank" rel="noreferrer" title={source.title} aria-label={`Source ${number}: ${source.title}`}>{number}</a>
      ) : (
        <span className="bora-citation" title={source.title}>{number}</span>
      )}
    </>
  );
}

/** URLs come from a model or the web: only http and https become links. */
function safeUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url : undefined;
  } catch {
    return undefined;
  }
}

const css = `
.bora-sources, .bora-citation {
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
:where(.dark, [data-theme="dark"]) .bora-sources, :where(.dark, [data-theme="dark"]) .bora-citation {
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
.bora-sources { width: 100%; color: var(--_ink); font-size: 13px; line-height: 20px; interpolate-size: allow-keywords; }
.bora-sources summary { display: flex; align-items: center; gap: 6px; width: fit-content; min-height: 28px; border-radius: 6px; color: var(--_muted); list-style: none; cursor: pointer; }
.bora-sources summary::-webkit-details-marker { display: none; }
.bora-sources summary svg { width: 14px; height: 14px; transition: transform 220ms var(--_ease); }
.bora-sources[open] summary svg { transform: rotate(90deg); }
.bora-sources summary:focus-visible, .bora-sources a:focus-visible, .bora-citation:focus-visible { outline: 2px solid var(--_focus); outline-offset: -1px; }
.bora-sources ol { margin: 4px 0 0; padding: 4px; border-radius: var(--_radius-card); background: var(--_surface); box-shadow: inset 0 0 0 1px var(--_edge); list-style: none; }
.bora-sources li > * { display: flex; gap: 10px; padding: 8px; border-radius: 10px; color: inherit; text-decoration: none; }
.bora-sources__number { flex: none; width: 16px; color: var(--_muted); font-variant-numeric: tabular-nums; text-align: end; }
.bora-sources__text { display: grid; min-width: 0; }
.bora-sources__title { overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bora-sources__site { color: var(--_muted); font-size: 12px; overflow-wrap: anywhere; }
.bora-sources__snippet { display: -webkit-box; margin-top: 2px; overflow: hidden; color: var(--_muted); -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.bora-sources::details-content { height: 0; overflow: clip; opacity: 0; transition: height 240ms var(--_ease), opacity 200ms, content-visibility 240ms allow-discrete; }
.bora-sources[open]::details-content { height: auto; opacity: 1; }
.bora-citation { position: relative; display: inline-grid; place-items: center; box-sizing: border-box; min-width: 18px; height: 18px; margin-inline: 2px; padding: 0 5px; border-radius: 6px; background: var(--_subtle); color: var(--_ink); font-size: 11px; font-weight: 500; font-variant-numeric: tabular-nums; line-height: 18px; text-decoration: none; vertical-align: 1px; transition: background-color 150ms; }
.bora-citation::after { content: ""; position: absolute; inset: -4px -3px; }
@media (hover: hover) {
  .bora-sources summary:hover { color: var(--_ink); }
  .bora-sources a:hover { background: var(--_subtle); }
  a.bora-citation:hover { background: var(--_primary); color: var(--_on-primary); }
}
@media (pointer: coarse) { .bora-sources summary { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-sources::details-content, .bora-sources summary svg { transition: none; } }
`;
