"use client";

import type { ReactNode } from "react";
import { AgentFan, type AgentFanProps } from "./agent-fan";
import { AppLogo, type AppName } from "./app-logo";
import { Composer, type ComposerProps } from "./composer";
import { ModelPicker, type ModelPickerProps } from "./model-picker";

export type AssistantPageProps = {
  heading: string;
  /** A selection of agents and the active specialist. */
  team: AgentFanProps;
  /** Optional model menu, controlled by the host. */
  model?: ModelPickerProps;
  composer: ComposerProps;
  /** Shortcuts invoke their actions only when clicked. */
  suggestions?: { label: string; app: AppName; onClick: () => void }[];
  footer?: ReactNode;
  className?: string;
};

export function AssistantPage({ heading, team, model, composer, suggestions, footer, className }: AssistantPageProps) {
  return (
    <section className={className ? `bora-assistant ${className}` : "bora-assistant"}>
      <style href="bora-assistant" precedence="default">{css}</style>
      <div className="bora-assistant__center">
        <AgentFan {...team} />
        <h1>{heading}</h1>
        <Composer {...composer} tools={<>{model && <ModelPicker {...model} />}{composer.tools}</>} />
        {!!suggestions?.length && (
          <div className="bora-assistant__ideas">
            {suggestions.map((idea) => (
              <button type="button" key={idea.label} disabled={composer.busy} onClick={idea.onClick}>
                <AppLogo app={idea.app} size={16} label={null} />{idea.label}
              </button>
            ))}
          </div>
        )}
        {footer && <div className="bora-assistant__foot">{footer}</div>}
      </div>
    </section>
  );
}

const css = `
.bora-assistant {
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
:where(.dark, [data-theme="dark"]) .bora-assistant {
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
.bora-assistant { display: grid; grid-template-columns: minmax(0,1fr); place-items: center; width: 100%; min-height: 100%; padding: 52px 18px; box-sizing: border-box; color: var(--_ink); background: var(--_surface); border-radius: var(--_radius-card); font-size: 14px; line-height: 1.5; container-type: inline-size; }
.bora-assistant__center { display: grid; grid-template-columns: minmax(0,1fr); justify-items: center; width: min(100%,640px); gap: 20px; }
.bora-assistant .bora-agent-fan { max-width: 282px; }
.bora-assistant .bora-agent-fan [role=status], .bora-assistant__foot { color: var(--_muted); font-size: 13px; text-align: center; }
.bora-assistant h1 { margin: 0 0 5px; font-size: clamp(25px,5.4cqi,38px); font-weight: 500; line-height: 1.12; letter-spacing: -.045em; text-align: center; overflow-wrap: anywhere; text-wrap: balance; }
.bora-assistant .bora-composer { text-align: start; box-shadow: var(--_shadow-float); }
.bora-assistant .bora-composer textarea { min-height: 70px; }
.bora-assistant .bora-model__trigger { min-width: 0; max-width: 56%; }
.bora-assistant__ideas { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.bora-assistant__ideas button { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border: 1px solid var(--_edge); border-radius: 13px; color: var(--_ink); background: var(--_surface); font: inherit; font-size: 13px; cursor: pointer; overflow-wrap: anywhere; }
.bora-assistant__ideas button:hover { background: var(--_subtle); }
.bora-assistant__ideas button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
@media (prefers-reduced-motion: no-preference) {
  .bora-assistant__ideas button { transition: transform 300ms var(--_ease), background 240ms; }
  .bora-assistant__ideas button:hover { transform: translateY(-2px); }
  .bora-assistant__ideas button:active { transform: scale(.98); }
}
`;
