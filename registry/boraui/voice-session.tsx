"use client";

import { AgentIcon } from "./agent-icon";
import { Button } from "./button";
import { ReasoningBloom, type ReasoningBloomProps } from "./reasoning-bloom";
import { SmoothHeight } from "./smooth-height";

export type VoiceSessionProps = {
  agent: string;
  /** Connect to the transport state. The block itself never requests microphone access. */
  phase: ReasoningBloomProps["phase"];
  /** Partial or final transcript of the current turn. */
  transcript?: string;
  /** True until the turn has finished streaming. */
  partial?: boolean;
  onStart: () => void;
  onEnd: () => void;
  /** Stop the current response without disconnecting. */
  onInterrupt?: () => void;
  className?: string;
};

const labels = { idle: "Ready", listening: "Listening", thinking: "Thinking", speaking: "Speaking" };

export function VoiceSession({ agent, phase, transcript, partial, onStart, onEnd, onInterrupt, className }: VoiceSessionProps) {
  const connected = phase !== "idle";
  return (
    <section className={className ? `bora-voice ${className}` : "bora-voice"} aria-label={`Voice session with ${agent}`}>
      <style href="bora-voice" precedence="default">{css}</style>
      <div className="bora-voice__head">
        <strong>{agent}</strong>
        <span role="status">{labels[phase]}</span>
      </div>
      <ReasoningBloom phase={phase} size={190} label={null} />
      <SmoothHeight>
        <p className="bora-voice__transcript" aria-live="polite" aria-busy={partial}>{transcript}</p>
      </SmoothHeight>
      <div className="bora-voice__actions">
        <Button variant={connected ? "secondary" : "primary"} onClick={connected ? onEnd : onStart}
          icon={<AgentIcon name={connected ? "interrupt" : "stream"} />}>
          {connected ? "End session" : "Start session"}
        </Button>
        {onInterrupt && (phase === "speaking" || phase === "thinking") && (
          <Button onClick={onInterrupt}>Interrupt</Button>
        )}
      </div>
    </section>
  );
}

const css = `
.bora-voice {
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
:where(.dark, [data-theme="dark"]) .bora-voice {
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
.bora-voice { box-sizing: border-box; width: 100%; max-width: 480px; border-radius: var(--_radius-card); box-shadow: var(--_shadow); background: var(--_surface); color: var(--_ink); padding: 20px; text-align: center; overflow-wrap: anywhere; }
.bora-voice__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 14px; }
.bora-voice__head strong { font-weight: 550; }
.bora-voice__head span { color: var(--_muted); font-size: 13px; }
.bora-voice .bora-bloom { margin: 14px auto; }
.bora-voice__transcript { font-size: 17px; line-height: 1.4; letter-spacing: -.02em; min-height: 2.8em; margin: 0 auto; max-width: 30ch; text-wrap: balance; }
.bora-voice__actions { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; margin-top: 20px; }
@media (prefers-reduced-motion: no-preference) {
  .bora-voice__actions button + button { animation: bora-interrupt 290ms var(--_ease); }
  @keyframes bora-interrupt { from { opacity: 0; transform: translateX(-8px); } }
}
`;
