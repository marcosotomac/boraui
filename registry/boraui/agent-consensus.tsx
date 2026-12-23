"use client";

import { useRef, useState } from "react";
import { AgentIcon } from "./agent-icon";
import { AgentMark } from "./agent-mark";
import { AiLogo, type AiBrand } from "./ai-logo";
import { Badge } from "./badge";
import { Button } from "./button";

export type ConsensusProposal = {
  id: string;
  /** Name of the agent that produced this proposal. */
  agent: string;
  /** Official AI brand logo shown beside the agent's role. */
  brand?: AiBrand;
  /** Short role or model label, like "Security" or "Opus". */
  role?: string;
  /** One-line headline of what this agent recommends. */
  summary: string;
  /** Short reasoning or supporting points. */
  points?: string[];
  /** Caveat or trade-off noted by the agent. */
  risk?: string;
  /** Confidence from 0 to 100. */
  confidence?: number;
  /** Marks the proposal aligned with the majority when agents agree. */
  aligned?: boolean;
};

export type ConsensusState = "unanimous" | "majority" | "split";

export type AgentConsensusProps = {
  /** What the agents were asked to judge or solve. */
  question: string;
  /** Whether the agents reached agreement or diverged. */
  agreement: ConsensusState;
  /** Short plain-language summary of where they agree or split. */
  summary?: string;
  /** Each agent's proposal. */
  proposals: ConsensusProposal[];
  /** Currently picked proposal id when controlled. */
  chosenId?: string;
  /** Label for the confirm action. */
  chooseLabel?: string;
  /** Called when the person picks one proposal. Rejecting keeps the choice open. */
  onChoose?: (proposal: ConsensusProposal) => void | Promise<void>;
  /** Optional action to merge points across proposals instead of picking one. */
  onSynthesize?: (proposals: ConsensusProposal[]) => void | Promise<void>;
  className?: string;
};

/** Compares parallel proposals from multiple agents with converging wind lanes to pick or merge them. */
export function AgentConsensus({
  question,
  agreement,
  summary,
  proposals,
  chosenId,
  chooseLabel = "Use selected",
  onChoose,
  onSynthesize,
  className,
}: AgentConsensusProps) {
  const [selectedId, setSelectedId] = useState<string | undefined>(
    chosenId ?? proposals.find((p) => p.aligned)?.id ?? proposals[0]?.id,
  );
  const [resolved, setResolved] = useState<string | null>(null);
  const [busy, setBusy] = useState<"choose" | "synthesize" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLParagraphElement>(null);

  const selected = proposals.find((p) => p.id === (chosenId ?? selectedId)) ?? proposals[0];
  const selectedIndex = Math.max(0, proposals.findIndex((p) => p.id === selected?.id));
  const locked = Boolean(chosenId) || resolved !== null;

  async function decide(kind: "choose" | "synthesize") {
    if (busy || locked) return;
    setBusy(kind);
    setError(null);
    try {
      if (kind === "choose" && selected && onChoose) {
        await onChoose(selected);
        if (!chosenId) setResolved(`Selected ${selected.agent}’s proposal.`);
      } else if (kind === "synthesize" && onSynthesize) {
        await onSynthesize(proposals);
        if (!chosenId) setResolved(`Merged ${proposals.length} proposals.`);
      }
      requestAnimationFrame(() => resultRef.current?.focus());
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : "Could not save your choice. Try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <style href="bora-agent-consensus" precedence="default">
        {css}
      </style>
      <div role="group" className={className ? `bora-consensus ${className}` : "bora-consensus"} aria-label={question}>
        <div className="bora-consensus__head">
          <div className="bora-consensus__title">
            <div className="bora-consensus__kicker">
              <AgentIcon name={agreement === "split" ? "parallel" : "merge"} size={15} />
              <Badge tone={AGREEMENT_TONE[agreement]}>{AGREEMENT_LABEL[agreement]}</Badge>
              <span>{proposals.length} {proposals.length === 1 ? "agent" : "agents"}</span>
            </div>
            <p className="bora-consensus__question">{question}</p>
            {summary && <p className="bora-consensus__sub">{summary}</p>}
          </div>
        </div>

        {proposals.length === 0 ? (
          <p className="bora-consensus__empty">Waiting for agent proposals.</p>
        ) : (
          <>
            <div className="bora-consensus__grid" role="radiogroup" aria-label="Proposals">
              {proposals.map((proposal, index) => {
                const active = selected?.id === proposal.id;
                const confidence = proposal.confidence !== undefined ? Math.max(0, Math.min(100, Math.round(proposal.confidence))) : undefined;
                const lookX = active ? 0 : index < selectedIndex ? 0.8 : -0.8;
                const lookY = active ? 0.55 : 0.15;
                return (
                  <button
                    key={proposal.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={locked}
                    className="bora-consensus__card"
                    data-selected={active || undefined}
                    onClick={() => {
                      if (locked) return;
                      setSelectedId(proposal.id);
                      setError(null);
                    }}
                  >
                    <span className="bora-consensus__card-head">
                      <AgentMark name={proposal.agent} look={[lookX, lookY]} size={34} label={null} />
                      <span className="bora-consensus__who">
                        <span className="bora-consensus__agent">{proposal.agent}</span>
                        {(proposal.brand || proposal.role) && (
                          <span className="bora-consensus__role">
                            {proposal.brand && <AiLogo brand={proposal.brand} size={12} label={null} />}
                            {proposal.role && <span>{proposal.role}</span>}
                          </span>
                        )}
                      </span>
                      {proposal.aligned && <Badge tone="success">Aligned</Badge>}
                    </span>

                    <span className="bora-consensus__summary">{proposal.summary}</span>

                    {proposal.points && proposal.points.length > 0 && (
                      <ul className="bora-consensus__points">
                        {proposal.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    )}

                    {proposal.risk && <span className="bora-consensus__risk">Trade-off: {proposal.risk}</span>}

                    {confidence !== undefined && (
                      <span className="bora-consensus__meter">
                        <svg className="bora-consensus__arc" viewBox="0 0 24 24" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" className="bora-consensus__arc-bg" />
                          <circle cx="12" cy="12" r="9" pathLength="100" strokeDasharray={`${confidence} 100`} className="bora-consensus__arc-fill" />
                        </svg>
                        <span>{confidence}% confidence</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Converging wind lanes linking proposals into the final choice */}
            {proposals.length > 1 && (
              <svg className="bora-consensus__lanes" viewBox="0 0 360 40" preserveAspectRatio="none" fill="none" aria-hidden="true">
                {proposals.map((proposal, index) => {
                  const x = ((index + 0.5) / proposals.length) * 360;
                  const active = selected?.id === proposal.id;
                  const d = `M${x} 0 C${x} 22 180 14 180 36`;
                  return (
                    <g key={proposal.id}>
                      <path
                        d={d}
                        pathLength="1"
                        className="bora-consensus__lane"
                        data-active={active || undefined}
                        data-aligned={proposal.aligned || undefined}
                      />
                      {active && <path d={d} pathLength="1" className="bora-consensus__gust" />}
                    </g>
                  );
                })}
                <circle cx="180" cy="35" r="3.5" className="bora-consensus__hub" />
              </svg>
            )}

            {error && <p className="bora-consensus__error" role="alert">{error}</p>}

            {resolved || chosenId ? (
              <p ref={resultRef} tabIndex={-1} className="bora-consensus__result" role="status">
                <AgentIcon name="approve" size={16} />
                <span>{resolved ?? `Using ${selected?.agent ?? "selected"}’s proposal.`}</span>
              </p>
            ) : (onChoose || onSynthesize) ? (
              <div className="bora-consensus__footer">
                {onChoose && selected && (
                  <Button loading={busy === "choose"} disabled={busy !== null && busy !== "choose"} onClick={() => decide("choose")}>
                    {chooseLabel}
                  </Button>
                )}
                {onSynthesize && proposals.length > 1 && (
                  <Button
                    variant="secondary"
                    icon={<AgentIcon name="merge" size={15} />}
                    loading={busy === "synthesize"}
                    disabled={busy !== null && busy !== "synthesize"}
                    onClick={() => decide("synthesize")}
                  >
                    Synthesize all
                  </Button>
                )}
              </div>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}

const AGREEMENT_LABEL: Record<ConsensusState, string> = {
  unanimous: "Unanimous",
  majority: "Majority",
  split: "Split decision",
};
const AGREEMENT_TONE = { unanimous: "success", majority: "info", split: "warning" } as const;

const css = `
.bora-consensus {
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
:where(.dark, [data-theme="dark"]) .bora-consensus {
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
.bora-consensus { box-sizing: border-box; width: 100%; min-width: 0; padding: 18px; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; container-type: inline-size; }
.bora-consensus__head { margin-bottom: 14px; }
.bora-consensus__kicker { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 6px; color: var(--_muted); font-size: 12px; }
.bora-consensus__question { margin: 0; font-size: 15px; font-weight: 550; line-height: 22px; letter-spacing: -0.01em; text-wrap: pretty; }
.bora-consensus__sub { margin: 4px 0 0; color: var(--_muted); text-wrap: pretty; }
.bora-consensus__empty { margin: 0; padding: 18px; border-radius: var(--_radius); background: var(--_subtle); color: var(--_muted); text-align: center; }
.bora-consensus__grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
@container (min-width: 560px) { .bora-consensus__grid { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); } }
.bora-consensus__card { display: flex; flex-direction: column; gap: 10px; width: 100%; margin: 0; padding: 14px; border: 1px solid var(--_edge); border-radius: 15px; background: var(--_surface); color: inherit; font: inherit; text-align: start; cursor: pointer; transition: border-color 280ms var(--_ease), background-color 280ms var(--_ease), box-shadow 320ms var(--_ease), transform 320ms var(--_ease); }
.bora-consensus__card[data-selected] { border-color: color-mix(in srgb, var(--_ink) 32%, transparent); background: color-mix(in srgb, var(--_subtle) 75%, var(--_surface)); box-shadow: 0 0 0 1px color-mix(in srgb, var(--_ink) 20%, transparent), 0 14px 30px -18px rgb(0 0 0 / 0.2); transform: translateY(-2px); }
.bora-consensus__card:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-consensus__card:disabled { cursor: default; }
.bora-consensus__card-head { display: flex; align-items: center; gap: 9px; min-width: 0; }
.bora-consensus__who { flex: 1; min-width: 0; display: grid; }
.bora-consensus__agent { font-weight: 550; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-consensus__role { display: inline-flex; align-items: center; gap: 5px; color: var(--_muted); font-size: 12px; line-height: 16px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-consensus__summary { font-weight: 500; text-wrap: pretty; overflow-wrap: anywhere; }
.bora-consensus__points { margin: 0; padding: 0 0 0 16px; color: var(--_muted); font-size: 12px; line-height: 18px; }
.bora-consensus__points li { margin: 2px 0; overflow-wrap: anywhere; }
.bora-consensus__risk { padding: 6px 8px; border-radius: 8px; background: var(--_subtle); color: var(--_muted); font-size: 12px; line-height: 17px; overflow-wrap: anywhere; }
.bora-consensus__meter { display: inline-flex; align-items: center; gap: 7px; margin-top: auto; padding-top: 4px; color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-consensus__arc { width: 18px; height: 18px; transform: rotate(-90deg); }
.bora-consensus__arc-bg { fill: none; stroke: var(--_subtle); stroke-width: 2.4; }
.bora-consensus__arc-fill { fill: none; stroke: var(--_chart); stroke-width: 2.4; stroke-linecap: round; transition: stroke-dasharray 320ms var(--_ease); }
.bora-consensus__lanes { display: none; width: 100%; height: 38px; margin: 2px 0 -2px; }
@container (min-width: 560px) { .bora-consensus__lanes { display: block; } }
.bora-consensus__lane { stroke: color-mix(in srgb, var(--_ink) 14%, transparent); stroke-width: 1.5; stroke-linecap: round; vector-effect: non-scaling-stroke; transition: stroke 300ms var(--_ease), stroke-width 300ms var(--_ease); }
.bora-consensus__lane[data-aligned] { stroke: color-mix(in srgb, var(--_success) 38%, transparent); }
.bora-consensus__lane[data-active] { stroke: color-mix(in srgb, var(--_ink) 42%, transparent); stroke-width: 2; }
.bora-consensus__gust { stroke: var(--_ink); stroke-width: 2.2; stroke-linecap: round; vector-effect: non-scaling-stroke; stroke-dasharray: 0.2 0.8; animation: bora-consensus-flow 2s var(--_ease) infinite; }
.bora-consensus__hub { fill: var(--_ink); }
.bora-consensus__footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; margin-top: 12px; }
.bora-consensus__error { margin: 12px 0 0; color: var(--_danger); font-size: 12px; text-align: center; }
.bora-consensus__result { display: flex; align-items: center; justify-content: center; gap: 6px; margin: 12px 0 0; color: var(--_success); font-weight: 500; outline: none; animation: bora-consensus-in 320ms var(--_ease); }
.bora-consensus__result:focus-visible { outline: 2px solid var(--_focus); outline-offset: 4px; border-radius: 6px; }
@keyframes bora-consensus-flow { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes bora-consensus-in { from { opacity: 0; transform: translateY(6px); } }
@media (hover: hover) { .bora-consensus__card:hover:not(:disabled):not([data-selected]) { background: var(--_subtle); transform: translateY(-1px); } }
@media (prefers-reduced-motion: reduce) {
  .bora-consensus__card, .bora-consensus__arc-fill, .bora-consensus__lane { transition: none; transform: none; }
  .bora-consensus__gust, .bora-consensus__result { animation: none; }
}
`;
