"use client";

import { useRef, useState } from "react";
import { AgentIcon } from "./agent-icon";
import { AppLogo, type AppName } from "./app-logo";
import { Button } from "./button";
import { SmoothHeight } from "./smooth-height";

export type DraftReviewProps = {
  destination: AppName;
  /** The person or channel this draft is for. */
  recipient: string;
  /** Editable message, controlled by the host. */
  value: string;
  onChange: (text: string) => void;
  /** Resolve only when the host has saved the approved draft. */
  onApprove: (text: string) => void | Promise<void>;
  /** Context used by the writer. */
  evidence?: { app: AppName; title: string; excerpt: string }[];
  className?: string;
};

export function DraftReview({ destination, recipient, value, onChange, onApprove, evidence, className }: DraftReviewProps) {
  const [step, setStep] = useState<"review" | "saving" | "failed" | "approved">("review");
  const locked = useRef(false);
  const saving = step === "saving";
  async function approve() {
    if (locked.current || !value.trim()) return;
    locked.current = true;
    setStep("saving");
    try {
      await onApprove(value);
      setStep("approved");
    } catch {
      locked.current = false;
      setStep("failed");
    }
  }

  return (
    <div className={className ? `bora-letter ${className}` : "bora-letter"}>
      <style href="bora-letter" precedence="default">{css}</style>
      <div className="bora-letter__to"><AppLogo app={destination} size={19} />{recipient}</div>
      <SmoothHeight>
        {step === "approved" ? (
          <div className="bora-letter__approved" role="status">
            <div className="bora-letter__envelope" aria-hidden="true">
              <i /><span /><b /><AgentIcon name="approve" size={28} />
            </div>
            Draft approved
          </div>
        ) : (
          <div className="bora-letter__edit">
            <textarea aria-label="Draft message" value={value} readOnly={saving} onChange={(event) => onChange(event.target.value)} rows={8} />
            {step === "failed" && <p role="alert">Couldn’t save this draft. Your edits are still here.</p>}
            <Button loading={saving} disabled={!value.trim()} onClick={approve}>{step === "failed" ? "Try again" : "Approve draft"}</Button>
          </div>
        )}
      </SmoothHeight>
      {!!evidence?.length && (
        <div className="bora-letter__evidence">
          <strong>Sources</strong>
          {evidence.map((entry, index) => (
            <details key={index}>
              <summary><AppLogo app={entry.app} size={16} />{entry.title}</summary>
              <p>{entry.excerpt}</p>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}

const css = `
.bora-letter {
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
:where(.dark, [data-theme="dark"]) .bora-letter {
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
.bora-letter { box-sizing: border-box; width: 100%; max-width: 420px; padding: 18px; color: var(--_ink); background: var(--_surface); border-radius: var(--_radius-card); box-shadow: var(--_shadow); font-size: 13px; line-height: 1.55; overflow-wrap: anywhere; }
.bora-letter__to, .bora-letter summary { display: flex; align-items: center; gap: 9px; font-weight: 500; }
.bora-letter__edit { display: grid; grid-template-columns: minmax(0,1fr); gap: 14px; padding-block: 16px 2px; }
.bora-letter textarea { resize: vertical; min-height: 8em; font: inherit; box-sizing: border-box; width: 100%; padding: 13px; color: inherit; background: var(--_subtle); border: 0; border-radius: var(--_radius); }
.bora-letter :is(textarea,summary):focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-letter__edit p { color: var(--_danger); margin: 0; }
.bora-letter__evidence { border-top: 1px solid var(--_edge); margin-top: 18px; padding-top: 16px; }
.bora-letter__evidence strong { display: block; font-weight: 500; color: var(--_muted); margin-bottom: 6px; }
.bora-letter summary { min-height: 38px; cursor: pointer; }
.bora-letter summary::after { content: ""; margin-left: auto; width: 6px; height: 6px; flex: none; border-bottom: 1.5px solid; border-right: 1.5px solid; transform: rotate(45deg); }
.bora-letter details[open] summary::after { transform: rotate(225deg); }
.bora-letter details p { margin: 4px 0 10px 25px; color: var(--_muted); }
.bora-letter__approved { display: grid; justify-items: center; gap: 18px; padding: 55px 0 20px; color: var(--_success); font-weight: 500; perspective: 640px; }
.bora-letter__envelope { position: relative; width: 112px; height: 76px; transform: rotate(-6deg); background: #6697c2; border-radius: 7px; box-shadow: 0 12px 25px -9px #2d54716b; }
.bora-letter__envelope > * { position: absolute; inset: 0; border-radius: inherit; }
.bora-letter__envelope i { inset: 6px; background: repeating-linear-gradient(#fff 0 8px,#e6ecf3 8px 10px); }
.bora-letter__envelope span { background: #94c7ee; clip-path: polygon(0 0,50% 58%,100% 0,100% 100%,0 100%); }
.bora-letter__envelope b { clip-path: polygon(0 0,100% 0,50% 72%); background: #b8dffd; transform-origin: 50% 0; }
.bora-letter__envelope svg { margin: auto; top: 16px; background: #275482; color: white; border-radius: 50%; padding: 4px; box-sizing: border-box; }
@media (prefers-reduced-motion: no-preference) {
  .bora-letter__envelope i { animation: bora-letter-in 500ms var(--_ease); }
  .bora-letter__envelope b { animation: bora-letter-close 520ms var(--_ease) 250ms backwards; }
  .bora-letter__envelope svg { animation: bora-letter-stamp 420ms cubic-bezier(.22,1.48,.32,1) 580ms backwards; }
  .bora-letter summary::after { transition: transform 300ms var(--_ease); }
  @keyframes bora-letter-in { from { transform: translateY(-28px); } }
  @keyframes bora-letter-close { from { transform: rotateX(180deg); } }
  @keyframes bora-letter-stamp { from { transform: scale(1.6); opacity: 0; } }
}
`;
