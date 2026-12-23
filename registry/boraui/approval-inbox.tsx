"use client";

import { useRef, useState } from "react";
import { AgentMark } from "./agent-mark";
import { ApprovalCard, type ApprovalCardProps } from "./approval-card";
import { EmptyState } from "./empty-state";

export type ApprovalRequest = Pick<ApprovalCardProps, "title" | "description" | "details" | "approveLabel" | "denyLabel" | "destructive"> & {
  id: string;
  /** Which agent is asking. */
  agent: string;
  /** How long it has been waiting: "4 min". */
  waiting: string;
};

export type ApprovalInboxProps = {
  /** Oldest first. Remove a request once it is answered. */
  requests: ApprovalRequest[];
  onApprove: (id: string) => void | Promise<void>;
  onDeny: (id: string) => void | Promise<void>;
  /** Accessible name of the inbox. */
  label?: string;
  className?: string;
};

export function ApprovalInbox({ requests, onApprove, onDeny, label = "Approvals", className }: ApprovalInboxProps) {
  const [selected, setSelected] = useState<string>();
  const detail = useRef<HTMLDivElement>(null);
  const current = requests.find((request) => request.id === selected) ?? requests[0];

  // Lines up the next request before this one leaves, so focus and place are kept
  async function answer(id: string, send: (id: string) => void | Promise<void>) {
    const index = requests.findIndex((request) => request.id === id);
    const next = requests[index + 1] ?? requests[index - 1];
    await send(id);
    setSelected((now) => (now === undefined || now === id ? next?.id : now));
    requestAnimationFrame(() => detail.current?.focus({ preventScroll: true }));
  }

  return (
    <>
      <style href="bora-approval-inbox" precedence="default">
        {css}
      </style>
      <section className={className ? `bora-inbox ${className}` : "bora-inbox"} aria-label={label}>
        {!current ? (
          <div ref={detail} tabIndex={-1} className="bora-inbox__detail">
            <EmptyState title="You’re up to date" description="When an agent needs your approval, it shows up here." />
          </div>
        ) : (
          <div className="bora-inbox__grid">
            <nav aria-label="Requests">
              <p role="status">{requests.length === 1 ? "1 request waiting" : `${requests.length} requests waiting`}</p>
              <ul>
                {requests.map((request) => (
                  <li key={request.id}>
                    <button type="button" aria-current={request.id === current.id ? "true" : undefined} onClick={() => setSelected(request.id)}>
                      <AgentMark name={request.agent} size={32} label={null} />
                      <span className="bora-inbox__text">
                        <span className="bora-inbox__title">{request.title}</span>
                        <span className="bora-inbox__meta">{request.agent}<span>{request.waiting}</span></span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
            <div ref={detail} tabIndex={-1} className="bora-inbox__detail">
              <p>{current.agent} is asking</p>
              <ApprovalCard key={current.id} title={current.title} description={current.description} details={current.details} approveLabel={current.approveLabel} denyLabel={current.denyLabel} destructive={current.destructive} status="pending" onApprove={() => answer(current.id, onApprove)} onDeny={() => answer(current.id, onDeny)} />
            </div>
          </div>
        )}
      </section>
    </>
  );
}

const css = `
.bora-inbox {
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
:where(.dark, [data-theme="dark"]) .bora-inbox {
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
.bora-inbox { width: 100%; min-width: 0; color: var(--_ink); font-size: 13px; line-height: 20px; container-type: inline-size; }
.bora-inbox__grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; }
.bora-inbox p { margin: 0 0 8px; }
.bora-inbox nav > p, .bora-inbox__detail > p { color: var(--_muted); }
.bora-inbox nav > p { padding-inline: 10px; }
.bora-inbox ul { display: block; color: inherit; margin: 0; padding: 0; list-style: none; }
.bora-inbox nav button { display: flex; align-items: center; gap: 10px; width: 100%; margin: 0; padding: 8px 10px; border: 0; border-radius: 10px; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
.bora-inbox nav button[aria-current] { background: var(--_subtle); }
.bora-inbox nav button:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-inbox__text { flex: 1; min-width: 0; }
.bora-inbox__title { display: block; overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bora-inbox__meta { display: flex; justify-content: space-between; gap: 12px; color: var(--_muted); font-variant-numeric: tabular-nums; }
.bora-inbox__detail { min-width: 0; outline: 0; border-radius: var(--_radius-card); }
.bora-inbox__detail:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
@container (min-width: 640px) { .bora-inbox__grid { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); } }
@media (hover: hover) { .bora-inbox nav button:hover { background: var(--_subtle); } }
`;
