"use client";

import { Fragment, useState, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import { SegmentedControl } from "./segmented-control";

export type ReleaseChange = {
  kind: "new" | "better" | "fixed";
  text: ReactNode;
  /** The logo of the app it concerns. */
  logo?: ReactNode;
};

export type Release = {
  id: string;
  /** Day it came out: "2026-12-18". */
  date: string;
  version?: string;
  title: string;
  text: ReactNode;
  /** Who shipped it. Gives the entry its character. */
  agent: string;
  /** The change itself, working. */
  demo?: ReactNode;
  changes: ReleaseChange[];
};

export type ChangelogPageProps = {
  /** A Site Header. */
  header?: ReactNode;
  title: string;
  description?: ReactNode;
  /** Newest first. */
  releases: Release[];
  /** The newest release this person has already seen. Leaves a bookmark there. */
  lastSeenId?: string;
  /** A way to hear about the next one. */
  action?: ReactNode;
  /** Set it explicitly so the server and the browser agree. */
  locale?: string;
  footer?: ReactNode;
  className?: string;
};

const kinds = { new: "New", better: "Better", fixed: "Fixed" };
type Filter = "all" | ReleaseChange["kind"];
const options: { value: Filter; label: string }[] = [{ value: "all", label: "All" }, { value: "new", label: "New" }, { value: "better", label: "Better" }, { value: "fixed", label: "Fixed" }];

/** What changed, told by who shipped it, with a bookmark where the reader left off. */
export function ChangelogPage({ header, title, description, releases, lastSeenId, action, locale = "en-US", footer, className }: ChangelogPageProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const day = (date: string, options: Intl.DateTimeFormatOptions) => new Date(`${date}T00:00:00Z`).toLocaleDateString(locale, { timeZone: "UTC", ...options });
  const unseen = releases.findIndex((release) => release.id === lastSeenId);
  const shown = releases.filter((release) => filter === "all" || release.changes.some((change) => change.kind === filter));
  return (
    <>
      <style href="bora-changelog-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-log ${className}` : "bora-log"}>
        {header}
        <div className="bora-log__hero">
          <h1>{title}</h1>
          {description && <p>{description}</p>}
          {action}
        </div>
        <div className="bora-log__bar">
          <SegmentedControl label="Show" options={options} value={filter} onChange={setFilter} />
          {unseen > 0 && <p>{unseen === 1 ? "One release" : `${unseen} releases`} since you were here</p>}
        </div>
        <ol>
          {shown.map((release) => (
            <Fragment key={release.id}>
              {release.id === lastSeenId && unseen > 0 && (
                <li className="bora-log__seen">
                  <AgentMark name="Bookmark" character="puff" hue="ink" status="queued" size={30} label={null} />
                  <span>You were here</span>
                </li>
              )}
              <li>
                <article id={release.id} aria-labelledby={`${release.id}-title`}>
                  <div className="bora-log__when">
                    <time dateTime={release.date}>{day(release.date, { month: "long", day: "numeric" })}</time>
                    {release.version && <span>{release.version}</span>}
                  </div>
                  <span className="bora-log__who"><AgentMark name={release.agent} size={46} label={null} follow /></span>
                  <div className="bora-log__what">
                    <h2 id={`${release.id}-title`}>{release.title}</h2>
                    <p>{release.text}</p>
                    {release.demo && <div className="bora-log__demo">{release.demo}</div>}
                    <ul>
                      {release.changes.filter((change) => filter === "all" || change.kind === filter).map((change, index) => (
                        <li key={index}><b data-kind={change.kind}>{kinds[change.kind]}</b><span>{change.text}</span>{change.logo}</li>
                      ))}
                    </ul>
                    <p className="bora-log__by">Shipped by {release.agent}</p>
                  </div>
                </article>
              </li>
            </Fragment>
          ))}
        </ol>
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-log {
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
:where(.dark, [data-theme="dark"]) .bora-log {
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
.bora-log { box-sizing: border-box; width: 100%; min-width: 0; overflow: clip; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; }
:is(.bora-log, .bora-log__hero, .bora-log__bar, .bora-log__what, :where(.bora-log article)) > :is(p, h1, h2, ul, ol) { margin: 0; padding: 0; list-style: none; }
.bora-log__hero { display: grid; justify-items: start; gap: 18px; width: min(100% - 40px, 1080px); margin: clamp(36px, 5cqw, 64px) auto 0; }
.bora-log__hero h1 { max-width: 12em; font-size: clamp(36px, 6.4cqw, 76px); font-weight: 500; line-height: 1.05; letter-spacing: -0.055em; text-wrap: balance; }
.bora-log__hero > p { max-width: 34em; color: var(--_muted); font-size: clamp(16px, 1.6cqw, 19px); line-height: 1.5; }
.bora-log__bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 24px; width: min(100% - 40px, 1080px); margin: clamp(28px, 4cqw, 48px) auto clamp(24px, 3cqw, 40px); color: var(--_muted); font-size: 14px; }
.bora-log > ol { width: min(100% - 40px, 1080px); margin: 0 auto; }
.bora-log > ol > li { animation: bora-log-in 620ms var(--_ease) backwards; }
.bora-log article { position: relative; display: grid; grid-template-columns: 46px minmax(0, 1fr); column-gap: 16px; padding-bottom: clamp(48px, 6cqw, 84px); }
/* The string they hang from */
.bora-log article::before { content: ""; position: absolute; inset: 54px auto 8px 23px; width: 1.5px; border-radius: 1px; background: linear-gradient(var(--_edge), color-mix(in oklab, var(--_ink) 16%, transparent), var(--_edge)); }
.bora-log__who { grid-row: 1 / 3; grid-column: 1; }
.bora-log__when { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 12px; grid-column: 2; color: var(--_muted); font-size: 14px; }
.bora-log__when time { color: var(--_ink); font-weight: 500; }
.bora-log__what { grid-column: 2; min-width: 0; }
.bora-log__what > h2 { margin-top: 6px; font-size: clamp(25px, 3.2cqw, 38px); font-weight: 500; line-height: 1.12; letter-spacing: -0.04em; text-wrap: balance; }
.bora-log__what > p { max-width: 38em; margin-top: 12px; color: var(--_muted); text-wrap: pretty; }
.bora-log__demo { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; margin-top: 24px; padding: clamp(14px, 3.4cqw, 36px); border-radius: 44px 14px 44px 14px; background: var(--_subtle); }
.bora-log__what > ul { margin-top: 24px; border-top: 1px solid var(--_edge); }
.bora-log__what > ul li { display: flex; align-items: flex-start; gap: 14px; padding: 13px 0; border-bottom: 1px solid var(--_edge); }
.bora-log__what > ul span { flex: 1; min-width: 0; }
.bora-log__what > ul svg { flex: none; margin-top: 3px; }
.bora-log__what > ul b { flex: none; width: 58px; border-radius: 10px 4px 10px 4px; background: var(--_subtle); font-size: 13px; font-weight: 500; text-align: center; }
.bora-log__what > ul b[data-kind="new"] { background: var(--_primary); color: var(--_on-primary); }
.bora-log__what > ul b[data-kind="fixed"] { background: none; box-shadow: inset 0 0 0 1px var(--_edge); }
.bora-log .bora-log__by { margin-top: 14px; font-size: 14px; }
.bora-log__seen { display: flex; align-items: center; gap: 14px; margin: 0 0 clamp(40px, 5cqw, 64px); padding-inline-start: 8px; color: var(--_muted); font-size: 14px; }
.bora-log__seen::after { content: ""; flex: 1; height: 8px; background: repeat-x 0 50% / 28px 8px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 8' fill='none' stroke='%2385858d' stroke-opacity='.6' stroke-width='1.300'%3E%3Cpath d='M0 4c5-4 9-4 14 0s9 4 14 0'/%3E%3C/svg%3E"); }
.bora-log footer { padding: 22px clamp(20px, 5cqw, 56px); border-top: 1px solid var(--_edge); color: var(--_muted); font-size: 13px; }
@container (max-width: 560px) { .bora-log__demo { margin-inline-start: -62px; } }
@container (min-width: 820px) {
  .bora-log article { grid-template-columns: 190px 46px minmax(0, 1fr); column-gap: 28px; }
  .bora-log article::before { left: 241px; }
  .bora-log__when { display: block; grid-column: 1; grid-row: 1; padding-top: 10px; }
  .bora-log__when span { display: block; }
  .bora-log__who { grid-column: 2; grid-row: 1; }
  .bora-log__what { grid-column: 3; grid-row: 1; }
  .bora-log__seen { padding-inline-start: 226px; }
}
@keyframes bora-log-in { from { opacity: 0; transform: translateY(18px); } }
@media (prefers-reduced-motion: reduce) { .bora-log * { animation: none !important; } }
`;
