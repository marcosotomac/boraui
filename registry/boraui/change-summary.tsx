"use client";

import { useMemo, useRef, useState } from "react";
import { AgentIcon } from "./agent-icon";
import { AiLogo, type AiBrand } from "./ai-logo";
import { AppLogo, type AppName } from "./app-logo";
import { Badge } from "./badge";
import { Button } from "./button";
import { EmptyState } from "./empty-state";
import { FileDiff } from "./file-diff";

export type ChangedFile = {
  /** File path shown in the header. */
  file: string;
  /** Unified diff for this file. */
  diff: string;
  /** Whether the file was added, modified or deleted. */
  status?: "added" | "modified" | "deleted";
  /** One-line note explaining why the agent changed it. */
  summary?: string;
};

export type ChangeSummaryProps = {
  /** Short title for the patch set, like "Fix double tax calculation". */
  title?: string;
  /** Agent or run that produced these edits. */
  author?: string;
  /** Official AI brand logo of the model that generated the patch. */
  brand?: AiBrand;
  /** Repository host or connected app, like "github" or "linear". */
  app?: AppName;
  /** Files included in the patch set. */
  files: ChangedFile[];
  /** Label for the accept action. */
  acceptLabel?: string;
  /** Called when the person accepts all remaining changes. */
  onAcceptAll?: () => void | Promise<void>;
  /** Called when the person discards all changes. */
  onDiscardAll?: () => void | Promise<void>;
  /** Called when the person reverts a single file. */
  onRevertFile?: (file: string) => void | Promise<void>;
  className?: string;
};

/** Multi-file agent edit summary with expandable diffs, per-file revert and batch review. */
export function ChangeSummary({
  title = "Proposed changes",
  author,
  brand,
  app,
  files,
  acceptLabel = "Accept changes",
  onAcceptAll,
  onDiscardAll,
  onRevertFile,
  className,
}: ChangeSummaryProps) {
  const [query, setQuery] = useState("");
  const [expandedAll, setExpandedAll] = useState(files.length <= 2);
  const [toggleKey, setToggleKey] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<"accepted" | "discarded" | null>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);

  const totals = useMemo(() => {
    let added = 0;
    let removed = 0;
    for (const item of files) {
      for (const line of item.diff.split(/\r?\n/)) {
        if (line.startsWith("+") && !line.startsWith("+++")) added++;
        else if (line.startsWith("-") && !line.startsWith("---")) removed++;
      }
    }
    return { added, removed };
  }, [files]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return files;
    return files.filter((item) => item.file.toLowerCase().includes(q) || item.summary?.toLowerCase().includes(q));
  }, [files, query]);

  async function runBatch(kind: "accepted" | "discarded", fn: () => void | Promise<void>) {
    if (busy || done) return;
    setBusy(kind);
    setError(null);
    try {
      await fn();
      setDone(kind);
      requestAnimationFrame(() => statusRef.current?.focus());
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : "Could not apply this decision. Try again.");
    } finally {
      setBusy(null);
    }
  }

  async function revertOne(file: string) {
    if (busy || !onRevertFile) return;
    setBusy(`revert:${file}`);
    setError(null);
    try {
      await onRevertFile(file);
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : `Could not revert ${file}. Try again.`);
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <style href="bora-change-summary" precedence="default">
        {css}
      </style>
      <section className={className ? `bora-changes ${className}` : "bora-changes"} aria-label={title}>
        <header className="bora-changes__head">
          <div className="bora-changes__title">
            <h2>{title}</h2>
            <div className="bora-changes__stats">
              {app && <AppLogo app={app} size={14} label={null} />}
              {author && (
                <span className="bora-changes__author">
                  {brand && <AiLogo brand={brand} size={13} label={null} />}
                  <span>By {author}</span>
                </span>
              )}
              <span>{files.length} {files.length === 1 ? "file" : "files"}</span>
              <span className="bora-changes__add">+{totals.added}</span>
              <span className="bora-changes__rem">−{totals.removed}</span>
              {totals.added + totals.removed > 0 && (
                <span className="bora-changes__meter" aria-hidden="true">
                  <i className="bora-changes__meter-add" style={{ width: `${(totals.added / (totals.added + totals.removed)) * 100}%` }} />
                  <i className="bora-changes__meter-rem" style={{ width: `${(totals.removed / (totals.added + totals.removed)) * 100}%` }} />
                </span>
              )}
            </div>
          </div>

          {files.length > 0 && (
            <div className="bora-changes__tools">
              {files.length > 2 && (
                <label className="bora-changes__search">
                  <AgentIcon name="retrieve" size={14} />
                  <input
                    type="search"
                    value={query}
                    placeholder="Filter files…"
                    aria-label="Filter changed files"
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </label>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setExpandedAll((prev) => !prev);
                  setToggleKey((k) => k + 1);
                }}
              >
                {expandedAll ? "Collapse all" : "Expand all"}
              </Button>
            </div>
          )}
        </header>

        {error && <p className="bora-changes__error" role="alert">{error}</p>}

        {files.length === 0 ? (
          <EmptyState title="No file changes" description="Edits proposed by the agent will appear here for review." />
        ) : visible.length === 0 ? (
          <EmptyState
            title={`No files match “${query}”`}
            action={<Button size="sm" variant="secondary" onClick={() => setQuery("")}>Clear filter</Button>}
          />
        ) : (
          <div className="bora-changes__list">
            {visible.map((item) => (
              <div key={`${item.file}-${toggleKey}`} className="bora-changes__item">
                {(item.status || item.summary || (onRevertFile && !done)) && (
                  <div className="bora-changes__item-bar">
                    {item.status && <Badge tone={STATUS_TONE[item.status]}>{STATUS_TEXT[item.status]}</Badge>}
                    {item.summary && <span className="bora-changes__item-note">{item.summary}</span>}
                    {onRevertFile && !done && (
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<AgentIcon name="replay" size={13} />}
                        loading={busy === `revert:${item.file}`}
                        disabled={busy !== null && busy !== `revert:${item.file}`}
                        aria-label={`Revert ${item.file}`}
                        onClick={() => revertOne(item.file)}
                      >
                        Revert
                      </Button>
                    )}
                  </div>
                )}
                <FileDiff file={item.file} diff={item.diff} defaultOpen={expandedAll} />
              </div>
            ))}
          </div>
        )}

        {done ? (
          <p ref={statusRef} tabIndex={-1} className="bora-changes__done" data-outcome={done} role="status">
            <AgentIcon name={done === "accepted" ? "approve" : "replay"} size={15} />
            <span>{done === "accepted" ? "All changes accepted." : "All changes discarded."}</span>
          </p>
        ) : files.length > 0 && (onAcceptAll || onDiscardAll) ? (
          <footer className="bora-changes__foot">
            {onAcceptAll && (
              <Button loading={busy === "accepted"} disabled={busy !== null && busy !== "accepted"} onClick={() => runBatch("accepted", onAcceptAll)}>
                {acceptLabel}
              </Button>
            )}
            {onDiscardAll && (
              <Button variant="secondary" loading={busy === "discarded"} disabled={busy !== null && busy !== "discarded"} onClick={() => runBatch("discarded", onDiscardAll)}>
                Discard all
              </Button>
            )}
          </footer>
        ) : null}
      </section>
    </>
  );
}

const STATUS_TEXT = { added: "Added", modified: "Edited", deleted: "Removed" } as const;
const STATUS_TONE = { added: "success", modified: "info", deleted: "danger" } as const;

const css = `
.bora-changes {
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
:where(.dark, [data-theme="dark"]) .bora-changes {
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
.bora-changes { width: 100%; min-width: 0; color: var(--_ink); font-size: 13px; line-height: 20px; container-type: inline-size; }
.bora-changes__head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 12px 16px; margin-bottom: 14px; }
.bora-changes h2 { margin: 0; font-size: 17px; font-weight: 550; line-height: 24px; letter-spacing: -0.015em; }
.bora-changes__stats { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; margin-top: 3px; color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-changes__author { display: inline-flex; align-items: center; gap: 5px; }
.bora-changes__add { color: var(--_success); font-weight: 550; }
.bora-changes__rem { color: var(--_danger); font-weight: 550; }
.bora-changes__meter { display: inline-flex; gap: 1px; width: 42px; height: 5px; overflow: hidden; border-radius: 99px; background: var(--_subtle); }
.bora-changes__meter-add { display: block; height: 100%; background: var(--_success); transition: width 320ms var(--_ease); }
.bora-changes__meter-rem { display: block; height: 100%; background: var(--_danger); transition: width 320ms var(--_ease); }
.bora-changes__tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.bora-changes__search { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px; border-radius: var(--_radius); background: var(--_subtle); color: var(--_muted); }
.bora-changes__search:focus-within { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-changes__search input { width: 148px; min-width: 0; border: 0; outline: 0; background: none; color: var(--_ink); font: inherit; font-size: 12px; }
.bora-changes__search input::placeholder { color: var(--_muted); }
.bora-changes__error { margin: 0 0 12px; color: var(--_danger); font-size: 12px; }
.bora-changes__list { display: grid; gap: 12px; }
.bora-changes__item { display: grid; gap: 6px; min-width: 0; }
.bora-changes__item-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; padding-inline: 2px; }
.bora-changes__item-note { flex: 1; min-width: 0; color: var(--_muted); font-size: 12px; overflow-wrap: anywhere; }
.bora-changes__item-bar .bora-button { margin-inline-start: auto; }
.bora-changes__foot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 16px; }
.bora-changes__done { display: inline-flex; align-items: center; gap: 6px; margin: 16px 0 0; font-weight: 500; outline: none; animation: bora-changes-in 300ms var(--_ease); }
.bora-changes__done[data-outcome="accepted"] { color: var(--_success); }
.bora-changes__done[data-outcome="discarded"] { color: var(--_muted); }
.bora-changes__done:focus-visible { outline: 2px solid var(--_focus); outline-offset: 4px; border-radius: 6px; }
@keyframes bora-changes-in { from { opacity: 0; transform: translateY(5px); } }
@media (prefers-reduced-motion: reduce) {
  .bora-changes__meter-add, .bora-changes__meter-rem { transition: none; }
  .bora-changes__done { animation: none; }
}
`;
