"use client";

import type { ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import { AgentPresence, type PresentAgent } from "./agent-presence";
import { Composer, type ComposerProps } from "./composer";
import { DayBrief, type BriefEvent } from "./day-brief";
import { DecisionDeck, type DecisionDeckProps } from "./decision-deck";

export type HomeScreenProps = {
  /** "Good morning, Ana". */
  greeting: string;
  agents: PresentAgent[];
  /** What happened since the last visit. */
  brief: { title: string; events: BriefEvent[] };
  decisions: DecisionDeckProps["decisions"];
  onAnswer: DecisionDeckProps["onAnswer"];
  onUndo?: DecisionDeckProps["onUndo"];
  /** Starts something new. */
  onAsk: ComposerProps["onSend"];
  /** More for the composer: models, dictation, autonomy, folders or apps. */
  composer?: Partial<Omit<ComposerProps, "onSend">>;
  onAgentsClick?: () => void;
  /** First ideas to click, such as "Prepare the weekly report". */
  ideas?: { label: string; agent: string; logo?: ReactNode; onClick: () => void }[];
  /** Brand or navigation, on the left of the top bar. */
  brand?: ReactNode;
  className?: string;
};

/** The first page of the day: what happened, what needs you, and room to ask for more. */
export function HomeScreen({ greeting, agents, brief, decisions, onAnswer, onUndo, onAsk, composer, onAgentsClick, ideas, brand, className }: HomeScreenProps) {
  return (
    <>
      <style href="bora-home-screen" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-home ${className}` : "bora-home"}>
        <header><strong>{brand}</strong><AgentPresence agents={agents} max={3} onClick={onAgentsClick} /></header>
        <div className="bora-home__ask">
          <h2>{greeting}</h2>
          <Composer placeholder="What should we work on?" label="Ask your agents" {...composer} onSend={onAsk} />
          {ideas && ideas.length > 0 && (
            <ul aria-label="Ideas">
              {ideas.map((idea) => <li key={idea.label}><button type="button" onClick={idea.onClick}>{idea.logo ?? <AgentMark name={idea.agent} size={22} label={null} />}{idea.label}</button></li>)}
            </ul>
          )}
        </div>
        <div className="bora-home__grid">
          <DayBrief title={brief.title} events={brief.events} />
          <DecisionDeck decisions={decisions} onAnswer={onAnswer} onUndo={onUndo} />
        </div>
      </div>
    </>
  );
}

const css = `
.bora-home {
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
:where(.dark, [data-theme="dark"]) .bora-home {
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
.bora-home { box-sizing: border-box; width: 100%; min-width: 0; padding: clamp(16px, 3.5cqw, 36px); color: var(--_ink); font-size: 14px; line-height: 21px; text-align: start; }
.bora-home header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.bora-home header > strong { font-weight: 550; }
.bora-home__ask { width: 100%; max-width: 620px; margin: clamp(36px, 8vh, 72px) auto clamp(32px, 6vh, 56px); }
.bora-home h2 { margin: 0 0 22px; font-size: clamp(30px, 5vw, 46px); font-weight: 500; line-height: 1.08; letter-spacing: -0.045em; text-align: center; text-wrap: balance; }
.bora-home__ask ul { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 14px 0 0; padding: 0; color: inherit; list-style: none; }
.bora-home__ask li button { display: flex; align-items: center; gap: 8px; min-height: 38px; margin: 0; padding: 0 14px 0 9px; border: 0; border-radius: 16px 6px 16px 6px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font: inherit; font-size: 13px; cursor: pointer; transition: transform 360ms var(--_ease), border-radius 360ms var(--_ease); }
.bora-home__ask li button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-home__grid { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 24px; }
.bora-home__grid > .bora-day { flex: 1.7 1 420px; width: auto; min-width: min(100%, 280px); }
.bora-home__grid > .bora-deck { flex: 1 1 290px; min-width: 0; }
@media (hover: hover) { .bora-home__ask li button:hover { transform: translateY(-2px); border-radius: 16px; } }
@media (pointer: coarse) { .bora-home__ask li button { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-home__ask li button { transition: none; } }
`;
