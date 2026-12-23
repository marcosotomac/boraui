"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "./button";
import { SmoothHeight } from "./smooth-height";

export type ApprovalStatus = "pending" | "approved" | "denied" | "expired";

export type ApprovalCardProps = {
  /** The action as a question: "Deploy to production?" */
  title: string;
  /** What happens after approving, including what can't be undone. */
  description?: ReactNode;
  /** Facts needed to decide: target, amount, recipient. */
  details?: { label: string; value: ReactNode }[];
  /** Name the action: "Deploy", "Send email". */
  approveLabel?: string;
  denyLabel?: string;
  /** Adds a checkbox. Its value reaches onApprove as remember. */
  rememberLabel?: string;
  /** Red approve button, for actions that delete or can't be undone. */
  destructive?: boolean;
  /** Controls the card from outside. Leave it out to let the card track the answer. */
  status?: ApprovalStatus;
  /** Return a promise: the card waits for it, and offers another try if it rejects. */
  onApprove: (options: { remember: boolean }) => void | Promise<void>;
  onDeny: () => void | Promise<void>;
  className?: string;
};

export function ApprovalCard({
  title,
  description,
  details,
  approveLabel = "Approve",
  denyLabel = "Deny",
  rememberLabel,
  destructive = false,
  status,
  onApprove,
  onDeny,
  className,
}: ApprovalCardProps) {
  const [answer, setAnswer] = useState<ApprovalStatus>("pending");
  const [busy, setBusy] = useState<"approve" | "deny" | null>(null);
  const [failed, setFailed] = useState(false);
  const [remember, setRemember] = useState(false);
  const locked = useRef(false); // state is too late to stop a double click
  const moveFocus = useRef(false);
  const card = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLParagraphElement>(null);
  const titleId = useId();
  const shown = status ?? answer;

  async function decide(kind: "approve" | "deny") {
    if (locked.current) return;
    locked.current = true;
    setBusy(kind);
    setFailed(false);
    try {
      await (kind === "approve" ? onApprove({ remember }) : onDeny());
      moveFocus.current = Boolean(card.current?.contains(document.activeElement));
      setAnswer(kind === "approve" ? "approved" : "denied");
    } catch {
      setFailed(true);
    } finally {
      locked.current = false;
      setBusy(null);
    }
  }

  // The buttons are gone after an answer: keep keyboard users in place
  useEffect(() => {
    if (shown !== "pending" && moveFocus.current) result.current?.focus();
    moveFocus.current = false;
  }, [shown]);

  return (
    <>
      <style href="bora-approval-card" precedence="default">
        {css}
      </style>
      <div ref={card} role="group" className={className ? `bora-approval ${className}` : "bora-approval"} aria-labelledby={titleId} data-status={shown}>
        <SmoothHeight>
        {/* Not a heading: the right level depends on your page */}
        <div id={titleId} className="bora-approval__title">
          {title}
        </div>
        {description != null && <div className="bora-approval__description">{description}</div>}

        {details && details.length > 0 && (
          <dl className="bora-approval__details">
            {details.map((detail) => (
              <div key={detail.label}>
                <dt>{detail.label}</dt>
                <dd>{detail.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {shown === "pending" && (
          <>
            {rememberLabel && (
              <label className="bora-approval__remember">
                <input type="checkbox" checked={remember} disabled={busy !== null} onChange={(event) => setRemember(event.target.checked)} />
                {rememberLabel}
              </label>
            )}
            {failed && (
              <p className="bora-approval__error" role="alert">
                Your answer wasn’t saved. Try again.
              </p>
            )}
            <div className="bora-approval__actions">
              <Button variant={destructive ? "danger" : "primary"} loading={busy === "approve"} disabled={busy === "deny"} onClick={() => decide("approve")}>
                {approveLabel}
              </Button>
              <Button variant="secondary" loading={busy === "deny"} disabled={busy === "approve"} onClick={() => decide("deny")}>
                {denyLabel}
              </Button>
            </div>
          </>
        )}

        {/* Always mounted, so screen readers announce the change */}
        <div role="status">
          {shown !== "pending" && (
            <p ref={result} tabIndex={-1} className="bora-approval__result">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {shown === "approved" && <path d="M3 8.6c1.9.3 2.9 1.5 3.5 3.4C7.6 7.9 9.7 5.2 13 3.8" />}
                {shown === "denied" && <path d="M4.4 3.8c.3 3.7 3.9 4.7 7.2 8.4M11.6 3.8c-.6 1.7-1.5 2.7-2.6 3.5M4.4 12.2c.4-1.3 1.1-2.2 2-2.9" />}
                {shown === "expired" && <path d="M7.5 2H13a1 1 0 0 1 1 1v5.5A5.5 5.5 0 0 1 8.5 14H3a1 1 0 0 1-1-1V7.5A5.5 5.5 0 0 1 7.5 2ZM8 5v3.2l2 1.2" />}
              </svg>
              {RESULT_TEXT[shown]}
            </p>
          )}
        </div>
        </SmoothHeight>
      </div>
    </>
  );
}

const RESULT_TEXT = {
  approved: "Approved",
  denied: "Denied",
  expired: "Expired before anyone answered",
};

const css = `
.bora-approval {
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
:where(.dark, [data-theme="dark"]) .bora-approval {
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
.bora-approval {
  box-sizing: border-box;
  width: 100%;
  padding: 16px;
  border-radius: var(--_radius-card);
  background: var(--_surface);
  color: var(--_ink);
  box-shadow: var(--_shadow);
  font-size: 13px;
  line-height: 20px;
  overflow-wrap: anywhere;
}
.bora-approval * { box-sizing: border-box; }
.bora-approval__title { margin: 0; font-size: 14px; font-weight: 550; line-height: 20px; letter-spacing: -0.01em; }
.bora-approval__description { margin-top: 4px; color: var(--_muted); text-wrap: pretty; }
.bora-approval__details { display: grid; gap: 6px; margin: 12px 0 0; padding: 10px 12px; border-radius: var(--_radius); background: var(--_subtle); }
.bora-approval__details > div { display: grid; grid-template-columns: minmax(72px, 28%) 1fr; gap: 12px; }
.bora-approval__details dt { color: var(--_muted); }
.bora-approval__details dd { margin: 0; font-variant-numeric: tabular-nums; }
.bora-approval__remember { display: flex; align-items: center; gap: 8px; width: fit-content; min-height: 24px; margin-top: 12px; cursor: pointer; }
.bora-approval__remember input { flex: none; width: 16px; height: 16px; margin: 0; accent-color: var(--_primary); }
.bora-approval__remember input:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-approval__error { margin: 12px 0 0; color: var(--_danger); }
.bora-approval__actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.bora-approval__result { display: flex; align-items: center; gap: 6px; width: fit-content; margin: 12px 0 0; border-radius: 4px; color: var(--_muted); font-weight: 500; animation: bora-approval-in 220ms var(--_ease); }
.bora-approval__result:focus-visible { outline: 2px solid var(--_focus); outline-offset: 4px; }
.bora-approval__result svg { flex: none; width: 16px; height: 16px; }
.bora-approval[data-status="approved"] .bora-approval__result { color: var(--_success); }
@media (pointer: coarse) {
  .bora-approval__remember { min-height: 44px; }
  .bora-approval__actions { gap: 12px; }
}
@keyframes bora-approval-in { from { opacity: 0; transform: translateY(4px); } }
@media (prefers-reduced-motion: reduce) {
  .bora-approval__result { animation: none; }
}
`;
