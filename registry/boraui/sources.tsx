"use client";

import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";

export type Source = {
  title: string;
  url: string;
  /** The words the answer leans on. */
  snippet?: string;
  /** The logo of the place, for example an App Logo. A page is drawn without it. */
  logo?: ReactNode;
};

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
          <span className="bora-sources__pile" aria-hidden="true">{items.slice(0, 4).map((source, index) => <span key={index}>{source.logo ?? page}</span>)}</span>
          {items.length === 1 ? "1 source" : `${items.length} sources`}
          <svg className="bora-sources__more" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5.8 3.6c.3 2.4 1.8 3.6 4.6 4.4-2.8.8-4.3 2-4.6 4.4" />
          </svg>
        </summary>
        <ol>
          {items.map((source, index) => {
            const url = safeUrl(source.url);
            const body = (
              <>
                <span className="bora-sources__from">
                  <span className="bora-sources__logo" aria-hidden="true">{source.logo ?? page}</span>
                  <span className="bora-sources__site">{url ? site(url) : "Link not available"}</span>
                  <span className="bora-sources__number" aria-hidden="true">{index + 1}</span>
                </span>
                <span className="bora-sources__title">{source.title}</span>
                {source.snippet && <span className="bora-sources__snippet">{source.snippet}</span>}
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

/** The small number inside a sentence. Rest on it to read the words behind the claim. */
export function Citation({ number, source }: CitationProps) {
  const url = safeUrl(source.url);
  const id = useId();
  const chip = useRef<HTMLElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const el = card.current;
    if (!open || !el?.showPopover) return;
    el.showPopover();
    const at = chip.current!.getBoundingClientRect();
    const left = Math.min(innerWidth - el.offsetWidth - 12, Math.max(12, at.left + at.width / 2 - el.offsetWidth / 2));
    const above = at.top - el.offsetHeight - 10;
    el.style.left = `${left}px`;
    el.style.top = `${above > 8 ? above : at.bottom + 10}px`;
    el.style.transformOrigin = `${at.left + at.width / 2 - left}px ${above > 8 ? "100%" : "0"}`;
    const close = () => setOpen(false);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    addEventListener("scroll", close, { capture: true, passive: true });
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("scroll", close, { capture: true });
      removeEventListener("keydown", onKey);
      if (el.isConnected) el.hidePopover();
    };
  }, [open]);
  const shared = {
    className: "bora-citation",
    "aria-label": `Source ${number}: ${source.title}`,
    "aria-describedby": source.snippet ? id : undefined,
    onPointerEnter: (event: { pointerType: string }) => event.pointerType === "mouse" && setOpen(true),
    onPointerLeave: () => setOpen(false),
    onFocus: () => setOpen(true),
    onBlur: () => setOpen(false),
  };
  const face = <>{source.logo && <span aria-hidden="true">{source.logo}</span>}{number}</>;
  return (
    <>
      <style href="bora-sources" precedence="default">
        {css}
      </style>
      {url ? (
        <a {...shared} ref={chip as RefObject<HTMLAnchorElement>} href={url.href} target="_blank" rel="noreferrer">{face}</a>
      ) : (
        <span {...shared} ref={chip} role="note" tabIndex={0}>{face}</span>
      )}
      <span ref={card} popover="manual" className="bora-citation__card">
        <span className="bora-sources__from">
          <span className="bora-sources__logo" aria-hidden="true">{source.logo ?? page}</span>
          <span className="bora-sources__site">{url ? site(url) : "Link not available"}</span>
        </span>
        <span className="bora-sources__title">{source.title}</span>
        {source.snippet && <span className="bora-citation__quote" id={id}><mark>{source.snippet}</mark></span>}
      </span>
    </>
  );
}

const page = <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M8.500 2.500H15a1.500 1.500 0 0 1 1.500 1.500v7.500a6 6 0 0 1-6 6H5A1.500 1.500 0 0 1 3.500 16V7.500a5 5 0 0 1 5-5ZM7 8c2-1 4 1 6 0M7 11.500c1.500-.7 2.700.500 4 .200" /></svg>;
const site = (url: URL) => url.hostname.replace(/^www\./, "");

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
.bora-sources, .bora-citation, .bora-citation__card {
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
.bora-sources { width: 100%; container-type: inline-size; color: var(--_ink); font-size: 13px; line-height: 20px; interpolate-size: allow-keywords; }
.bora-sources summary { display: flex; align-items: center; gap: 9px; width: fit-content; min-height: 34px; border-radius: 8px; color: var(--_muted); list-style: none; cursor: pointer; transition: color 180ms; }
.bora-sources summary::-webkit-details-marker { display: none; }
.bora-sources__more { width: 14px; height: 14px; margin-inline-start: -3px; transition: transform 320ms var(--_ease); }
.bora-sources[open] .bora-sources__more { transform: rotate(90deg); }
.bora-sources__pile { display: flex; padding-inline-start: 2px; }
.bora-sources__pile > span { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 10px 4px 10px 4px; background: var(--_surface); color: var(--_muted); box-shadow: 0 0 0 1px var(--_edge), 0 3px 8px -3px rgb(0 0 0 / 0.16); transition: margin 420ms var(--_ease), rotate 420ms var(--_ease); }
.bora-sources__pile > span:nth-child(odd) { rotate: -5deg; }
.bora-sources__pile > span:nth-child(even) { rotate: 4deg; }
.bora-sources__pile > span + span { margin-inline-start: -8px; }
.bora-sources[open] .bora-sources__pile > span { rotate: 0deg; }
.bora-sources[open] .bora-sources__pile > span + span { margin-inline-start: 4px; }
.bora-sources__pile :is(svg, img) { width: 15px; height: 15px; }
.bora-sources summary:focus-visible, .bora-sources a:focus-visible, .bora-citation:focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-sources ol { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; margin: 0; padding: 8px 2px 4px; list-style: none; }
.bora-sources li { display: grid; }
.bora-sources li > * { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 6px; padding: 14px 16px 15px; border-radius: 22px 8px 22px 8px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 8px 20px -14px rgb(0 0 0 / 0.16); color: inherit; text-decoration: none; transition: translate 360ms var(--_ease), box-shadow 360ms var(--_ease); }
.bora-sources[open] li { animation: bora-sources-deal 560ms var(--_ease) backwards; }
.bora-sources[open] li:nth-child(2) { animation-delay: 60ms; }
.bora-sources[open] li:nth-child(3) { animation-delay: 120ms; }
.bora-sources[open] li:nth-child(n + 4) { animation-delay: 180ms; }
.bora-sources__from { display: flex; align-items: center; gap: 8px; min-width: 0; color: var(--_muted); font-size: 12px; }
.bora-sources__logo { display: grid; flex: none; place-items: center; width: 18px; height: 18px; }
.bora-sources__logo :is(svg, img) { width: 17px; height: 17px; }
.bora-sources__site { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-sources__number { flex: none; min-width: 20px; border-radius: 8px 3px 8px 3px; background: var(--_subtle); color: var(--_ink); font-size: 11px; font-weight: 500; font-variant-numeric: tabular-nums; text-align: center; }
.bora-sources__title { font-weight: 550; letter-spacing: -0.01em; text-wrap: pretty; }
.bora-sources__snippet { display: -webkit-box; overflow: hidden; color: var(--_muted); -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
.bora-sources::details-content { height: 0; overflow: clip; overflow-clip-margin: 24px; opacity: 0; transition: height 400ms var(--_ease), opacity 260ms, content-visibility 400ms allow-discrete; }
.bora-sources[open]::details-content { height: auto; opacity: 1; }
@container (min-width: 380px) { .bora-sources ol:has(li + li) { grid-template-columns: repeat(2, minmax(0, 1fr)); } .bora-sources li:nth-child(odd):last-child:not(:first-child) { grid-column: 1 / -1; } }
.bora-citation { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 4px; box-sizing: border-box; min-width: 20px; height: 20px; margin-inline: 3px 2px; padding: 0 6px; border-radius: 8px 3px 8px 3px; background: var(--_subtle); color: var(--_ink); font-size: 11px; font-weight: 550; font-variant-numeric: tabular-nums; line-height: 20px; text-decoration: none; vertical-align: 1px; transition: background-color 180ms, color 180ms; }
.bora-citation > span { display: grid; }
.bora-citation :is(svg, img) { width: 12px; height: 12px; }
.bora-citation::after { content: ""; position: absolute; inset: -4px -3px; }
.bora-citation__card { position: fixed; inset: auto; box-sizing: border-box; width: min(290px, calc(100vw - 24px)); margin: 0; padding: 14px 16px 16px; border: 0; border-radius: 24px 9px 24px 9px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow-float); font-size: 13px; font-weight: 400; line-height: 20px; text-align: start; white-space: normal; pointer-events: none; }
.bora-citation__card:popover-open { display: grid; gap: 6px; animation: bora-citation-in 320ms var(--_ease); }
.bora-citation__quote mark { padding: 1px 2px; background: linear-gradient(color-mix(in srgb, #f0b04f 42%, transparent) 0 0) no-repeat 0 / 100% 100%; box-decoration-break: clone; -webkit-box-decoration-break: clone; color: inherit; animation: bora-citation-mark 700ms 140ms var(--_ease) backwards; }
@media (hover: hover) {
  .bora-sources summary:hover { color: var(--_ink); }
  .bora-sources summary:hover .bora-sources__pile > span + span { margin-inline-start: 2px; }
  .bora-sources a:hover { translate: 0 -2px; box-shadow: var(--_shadow-float); }
  .bora-citation:hover { background: var(--_primary); color: var(--_on-primary); }
}
@media (pointer: coarse) { .bora-sources summary { min-height: 44px; } }
@keyframes bora-sources-deal { from { opacity: 0; transform: translateY(-14px) rotate(-2deg); } }
@keyframes bora-citation-in { from { opacity: 0; transform: scale(0.94); } }
@keyframes bora-citation-mark { from { background-size: 0 100%; } }
@media (prefers-reduced-motion: reduce) { .bora-sources::details-content, .bora-sources *, .bora-citation { transition: none !important; } .bora-sources *, .bora-citation__card, .bora-citation__card * { animation: none !important; } }
`;
