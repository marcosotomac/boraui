"use client";

import { useMemo, useState } from "react";
import { AgentIcon } from "./agent-icon";
import { AgentMark } from "./agent-mark";
import { AppLogo, type AppName } from "./app-logo";
import { ApprovalInbox, type ApprovalRequest } from "./approval-inbox";
import { Badge } from "./badge";
import { EmptyState } from "./empty-state";
import { SegmentedControl } from "./segmented-control";
import { Switch } from "./switch";

export type ApprovalHistoryItem = {
  id: string;
  agent: string;
  /** Connected app where the action occurred, like "stripe" or "github". */
  app?: AppName;
  action: string;
  decision: "approved" | "denied" | "expired";
  /** Who made the decision, like "Ana". */
  reviewer?: string;
  /** Relative or formatted timestamp. */
  time: string;
};

export type GuardrailRule = {
  id: string;
  /** Connected app governed by this guardrail rule. */
  app?: AppName;
  label: string;
  description?: string;
  enabled: boolean;
};

export type ApprovalsScreenProps = {
  /** Heading for the approvals workspace. */
  title?: string;
  /** Live pending approval requests. */
  requests: ApprovalRequest[];
  /** Past decisions shown in the history tab. */
  history?: ApprovalHistoryItem[];
  /** Policy toggles shown in the rules tab. */
  rules?: GuardrailRule[];
  onApprove: (id: string) => void | Promise<void>;
  onDeny: (id: string) => void | Promise<void>;
  /** Called when a guardrail toggle changes. Rejecting reverts the toggle and shows an alert. */
  onToggleRule?: (id: string, enabled: boolean) => void | Promise<void>;
  className?: string;
};

/** Complete human-in-the-loop operations screen: live approval queue, audit trail and guardrail rules. */
export function ApprovalsScreen({
  title = "Approvals & guardrails",
  requests,
  history = [],
  rules = [],
  onApprove,
  onDeny,
  onToggleRule,
  className,
}: ApprovalsScreenProps) {
  const [tab, setTab] = useState<"queue" | "history" | "rules">("queue");
  const [onlyDestructive, setOnlyDestructive] = useState(false);
  const [historyQuery, setHistoryQuery] = useState("");
  const [busyRule, setBusyRule] = useState<string | null>(null);
  const [ruleError, setRuleError] = useState<string | null>(null);

  const visibleRequests = useMemo(
    () => (onlyDestructive ? requests.filter((r) => r.destructive) : requests),
    [requests, onlyDestructive],
  );
  const destructiveCount = requests.filter((r) => r.destructive).length;

  const visibleHistory = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (item) =>
        item.action.toLowerCase().includes(q) ||
        item.agent.toLowerCase().includes(q) ||
        item.reviewer?.toLowerCase().includes(q),
    );
  }, [history, historyQuery]);

  async function toggleRule(rule: GuardrailRule, next: boolean) {
    if (!onToggleRule || busyRule) return;
    setBusyRule(rule.id);
    setRuleError(null);
    try {
      await onToggleRule(rule.id, next);
    } catch (caught) {
      setRuleError(caught instanceof Error && caught.message ? caught.message : `Could not update “${rule.label}”. Try again.`);
    } finally {
      setBusyRule(null);
    }
  }

  return (
    <>
      <style href="bora-approvals-screen" precedence="default">
        {css}
      </style>
      <section className={className ? `bora-approvals ${className}` : "bora-approvals"} aria-label={title}>
        <header className="bora-approvals__head">
          <div className="bora-approvals__title">
            <div className="bora-approvals__title-row">
              <AgentIcon name="guard" size={18} />
              <h2>{title}</h2>
              {requests.length > 0 && <Badge tone={destructiveCount > 0 ? "warning" : "info"}>{requests.length} pending</Badge>}
            </div>
            <p>Review high-impact agent actions, inspect past decisions and adjust what requires sign-off.</p>
          </div>

          <SegmentedControl
            label="Approvals section"
            value={tab}
            onChange={(next) => setTab(next as "queue" | "history" | "rules")}
            options={[
              { value: "queue", label: "Queue" },
              { value: "history", label: "History" },
              { value: "rules", label: "Rules" },
            ]}
          />
        </header>

        {tab === "queue" && (
          <div key="queue" className="bora-approvals__pane">
            {destructiveCount > 0 && (
              <div className="bora-approvals__filter">
                <Switch
                  label={`Show destructive requests only (${destructiveCount})`}
                  checked={onlyDestructive}
                  onChange={(event) => setOnlyDestructive(event.target.checked)}
                />
              </div>
            )}
            <ApprovalInbox requests={visibleRequests} onApprove={onApprove} onDeny={onDeny} />
          </div>
        )}

        {tab === "history" && (
          <div key="history" className="bora-approvals__pane">
            {history.length > 0 && (
              <label className="bora-approvals__search">
                <AgentIcon name="retrieve" size={14} />
                <input
                  type="search"
                  value={historyQuery}
                  placeholder="Filter by agent, action or reviewer…"
                  aria-label="Filter approval history"
                  onChange={(event) => setHistoryQuery(event.target.value)}
                />
              </label>
            )}

            {visibleHistory.length === 0 ? (
              <EmptyState
                title={history.length === 0 ? "No decisions recorded yet" : "No matching decisions"}
                description={history.length === 0 ? "Every approved or denied agent action is logged here." : "Try a different agent or action name."}
              />
            ) : (
              <ul className="bora-approvals__history">
                {visibleHistory.map((item) => (
                  <li key={item.id}>
                    <AgentMark name={item.agent} size={30} label={null} />
                    <div className="bora-approvals__history-main">
                      <span className="bora-approvals__history-action">
                        {item.app && <AppLogo app={item.app} size={15} label={null} />}
                        <span>{item.action}</span>
                      </span>
                      <span className="bora-approvals__history-meta">
                        <span>{item.agent}</span>
                        {item.reviewer && <span>by {item.reviewer}</span>}
                        <span>{item.time}</span>
                      </span>
                    </div>
                    <Badge tone={DECISION_TONE[item.decision]}>{DECISION_LABEL[item.decision]}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "rules" && (
          <div key="rules" className="bora-approvals__pane">
            {ruleError && <p className="bora-approvals__error" role="alert">{ruleError}</p>}
            {rules.length === 0 ? (
              <EmptyState title="No guardrail rules configured" description="Add rules to decide which actions agents must ask about first." />
            ) : (
              <ul className="bora-approvals__rules">
                {rules.map((rule) => (
                  <li key={rule.id}>
                    {rule.app && (
                      <span className="bora-approvals__rule-app" aria-hidden="true">
                        <AppLogo app={rule.app} size={18} label={null} />
                      </span>
                    )}
                    <div className="bora-approvals__rule-body">
                      <Switch
                        label={rule.label}
                        description={rule.description}
                        checked={rule.enabled}
                        disabled={!onToggleRule || busyRule === rule.id}
                        onChange={(event) => toggleRule(rule, event.target.checked)}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </>
  );
}

const DECISION_LABEL = { approved: "Approved", denied: "Denied", expired: "Expired" } as const;
const DECISION_TONE = { approved: "success", denied: "danger", expired: "neutral" } as const;

const css = `
.bora-approvals {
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
:where(.dark, [data-theme="dark"]) .bora-approvals {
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
.bora-approvals { box-sizing: border-box; width: 100%; min-width: 0; padding: 20px; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; container-type: inline-size; }
@container (max-width: 480px) { .bora-approvals { padding: 14px; } }
.bora-approvals__head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 14px 20px; padding-bottom: 16px; border-bottom: 1px solid var(--_edge); }
.bora-approvals__title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.bora-approvals__title-row svg { color: var(--_muted); }
.bora-approvals h2 { margin: 0; font-size: 18px; font-weight: 550; line-height: 24px; letter-spacing: -0.02em; }
.bora-approvals__title p { margin: 4px 0 0; color: var(--_muted); text-wrap: pretty; }
.bora-approvals__pane { display: grid; gap: 14px; padding-top: 16px; animation: bora-approvals-in 300ms var(--_ease); }
.bora-approvals__filter { padding: 10px 14px; border-radius: var(--_radius); background: var(--_subtle); }
.bora-approvals__search { display: flex; align-items: center; gap: 8px; max-width: 320px; height: 34px; padding: 0 11px; border-radius: var(--_radius); background: var(--_subtle); color: var(--_muted); }
.bora-approvals__search:focus-within { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-approvals__search input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; color: var(--_ink); font: inherit; }
.bora-approvals__search input::placeholder { color: var(--_muted); }
.bora-approvals__history, .bora-approvals__rules { display: grid; margin: 0; padding: 0; list-style: none; }
.bora-approvals__history li { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 12px; padding: 11px 8px; border-bottom: 1px solid var(--_edge); border-radius: 10px; transition: background-color 200ms var(--_ease); }
.bora-approvals__history li:last-child { border-bottom: 0; }
.bora-approvals__history-main { flex: 1; min-width: 180px; display: grid; gap: 2px; }
.bora-approvals__history-action { display: inline-flex; align-items: center; gap: 7px; font-weight: 500; overflow-wrap: anywhere; }
.bora-approvals__history-meta { display: flex; flex-wrap: wrap; gap: 4px 10px; color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-approvals__rules li { display: flex; align-items: flex-start; gap: 12px; padding: 12px 8px; border-bottom: 1px solid var(--_edge); border-radius: 10px; transition: background-color 200ms var(--_ease); }
.bora-approvals__rules li:last-child { border-bottom: 0; }
.bora-approvals__rule-app { display: inline-grid; flex: none; place-items: center; width: 34px; height: 34px; border-radius: 10px; background: var(--_subtle); }
.bora-approvals__rule-body { flex: 1; min-width: 0; }
.bora-approvals__error { margin: 0; color: var(--_danger); font-size: 12px; }
@keyframes bora-approvals-in { from { opacity: 0; transform: translateY(6px); } }
@media (hover: hover) {
  .bora-approvals__history li:hover, .bora-approvals__rules li:hover { background: color-mix(in srgb, var(--_subtle) 65%, transparent); }
}
@media (prefers-reduced-motion: reduce) {
  .bora-approvals__pane { animation: none; }
  .bora-approvals__history li, .bora-approvals__rules li { transition: none; }
}
`;
