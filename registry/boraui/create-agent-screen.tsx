"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { AgentMark, agentCharacters, agentHues, type AgentCharacter, type AgentHue } from "./agent-mark";
import { AutonomyDial, type AutonomyLevel } from "./autonomy-dial";
import { Button } from "./button";
import { TextField } from "./text-field";

export type NewAgent = { name: string; purpose: string; character: AgentCharacter; hue: AgentHue; autonomy: string };

export type CreateAgentScreenProps = {
  /** From the least freedom to the most, as in Autonomy Dial. */
  levels: AutonomyLevel[];
  defaultValue?: Partial<NewAgent>;
  /** Reject to keep the form and let the person try again. */
  onCreate: (agent: NewAgent) => void | Promise<void>;
  /** Shown once the agent exists: a link to its first chat, for example. */
  next?: (agent: NewAgent) => ReactNode;
  className?: string;
};

/** Bringing an agent to life. It watches you while you decide who it is. */
export function CreateAgentScreen({ levels, defaultValue, onCreate, next, className }: CreateAgentScreenProps) {
  const [agent, setAgent] = useState<NewAgent>({ name: "", purpose: "", character: "crest", hue: "teal", autonomy: levels[0]?.value ?? "", ...defaultValue });
  const [phase, setPhase] = useState<"shaping" | "busy" | "alive" | "failed">("shaping");
  const [missing, setMissing] = useState(false);
  const [look, setLook] = useState<[number, number]>();
  const nameField = useRef<HTMLInputElement>(null);
  const set = <K extends keyof NewAgent>(key: K, value: NewAgent[K]) => setAgent((now) => ({ ...now, [key]: value }));
  const name = agent.name.trim();
  // Follows the words as they are typed
  const reading = (text: string, row: number): [number, number] => [Math.min(1, 0.35 + text.length / 40), row];

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name) {
      setMissing(true);
      nameField.current?.focus();
      return;
    }
    setPhase("busy");
    try {
      await onCreate({ ...agent, name });
      setLook(undefined);
      setPhase("alive");
    } catch {
      setPhase("failed");
    }
  }

  const words = phase === "alive" ? `Hi, I’m ${name}.` : phase === "busy" ? "I feel something…" : phase === "failed" ? "Almost. Try once more?" : missing && !name ? "I need a name first." : name ? `${name}? I like it.` : "Who will I be?";
  return (
    <>
      <style href="bora-create-agent-screen" precedence="default">
        {css}
      </style>
      <section aria-label="Create an agent" className={className ? `bora-create ${className}` : "bora-create"} data-phase={phase}>
        <div className="bora-create__grid">
        <div className="bora-create__stage" data-hue={agent.hue}>
          <p key={phase + Boolean(name)} className="bora-create__words" role="status">{words}</p>
          <div className="bora-create__body">
            <div key={agent.character} className="bora-create__pop">
              <AgentMark name={name || "New agent"} character={agent.character} hue={agent.hue} size={190} label={null} follow={!look} look={look} status={phase === "busy" ? "running" : phase === "failed" || (missing && !name) ? "waiting" : undefined} />
            </div>
          </div>
          <i aria-hidden="true" />
        </div>
        {phase === "alive" ? (
          <div className="bora-create__done">
            <h2 tabIndex={-1} ref={(el) => el?.focus({ preventScroll: true })}>{name} is ready</h2>
            <p>{agent.purpose || "Give it something to do and it will start right away."}</p>
            {next?.({ ...agent, name })}
          </div>
        ) : (
          <form noValidate onSubmit={submit}>
            <h2>Create an agent</h2>
            <TextField ref={nameField} label="Name" autoComplete="off" maxLength={24} value={agent.name} error={missing && !name ? "Give it a name." : undefined} onFocus={() => setLook(reading(agent.name, -0.5))} onBlur={() => setLook(undefined)} onChange={(event) => { set("name", event.target.value); setLook(reading(event.target.value, -0.5)); }} />
            <TextField label="What will it do?" hint="One sentence is enough." autoComplete="off" value={agent.purpose} onFocus={() => setLook(reading(agent.purpose, 0))} onBlur={() => setLook(undefined)} onChange={(event) => { set("purpose", event.target.value); setLook(reading(event.target.value, 0)); }} />
            <fieldset>
              <legend>Character</legend>
              <div className="bora-create__cast">
                {agentCharacters.map((character) => (
                  <label key={character}><input type="radio" name="character" aria-label={character} checked={agent.character === character} onChange={() => set("character", character)} /><AgentMark name={character} character={character} hue={agent.hue} size={30} label={null} /></label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Color</legend>
              <div className="bora-create__hues">
                {agentHues.map((hue) => (
                  <label key={hue}><input type="radio" name="hue" aria-label={hue} checked={agent.hue === hue} onChange={() => set("hue", hue)} /><AgentMark name={hue} character="sail" hue={hue} size={26} label={null} /></label>
                ))}
              </div>
            </fieldset>
            {levels.length > 0 && <AutonomyDial className="bora-create__dial" levels={levels} value={agent.autonomy} onChange={(value) => set("autonomy", value)} />}
            <div className="bora-create__end">
              {phase === "failed" && <span role="alert">It wasn’t created. Nothing you wrote was lost.</span>}
              <Button type="submit" size="lg" loading={phase === "busy"}>Bring it to life</Button>
            </div>
          </form>
        )}
        </div>
      </section>
    </>
  );
}

const css = `
.bora-create {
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
:where(.dark, [data-theme="dark"]) .bora-create {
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
.bora-create { container-type: inline-size; width: 100%; box-sizing: border-box; overflow: hidden; border-radius: 28px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 14px; line-height: 21px; text-align: start; }
.bora-create__grid { display: grid; grid-template-columns: minmax(0, 1fr); }
.bora-create__stage { --_tint: #71717a; position: relative; display: grid; align-content: center; justify-items: center; min-height: 340px; overflow: hidden; background: color-mix(in oklab, var(--_tint) 17%, var(--_surface)); transition: background-color 700ms; }
.bora-create__stage[data-hue="blue"] { --_tint: #3b7dd8; }
.bora-create__stage[data-hue="violet"] { --_tint: #7c5fd3; }
.bora-create__stage[data-hue="teal"] { --_tint: #12a094; }
.bora-create__stage[data-hue="pink"] { --_tint: #dd5f9c; }
.bora-create__stage[data-hue="green"] { --_tint: #6ba035; }
.bora-create__words { position: relative; max-width: 260px; margin: 0 24px 26px; padding: 10px 18px; border-radius: 20px 20px 20px 5px; background: var(--_surface); box-shadow: var(--_shadow); font-size: 15px; font-weight: 500; overflow-wrap: anywhere; animation: bora-create-say 520ms var(--_ease); }
.bora-create__body { z-index: 1; transform-origin: 50% 100%; }
.bora-create__pop { animation: bora-create-pop 760ms var(--_ease); transform-origin: 50% 100%; }
.bora-create__stage > i { width: 150px; height: 18px; margin-top: 4px; border-radius: 50%; background: color-mix(in oklab, var(--_tint) 45%, transparent); filter: blur(9px); }
.bora-create[data-phase="alive"] .bora-create__body { animation: bora-create-jump 1s 100ms cubic-bezier(0.3, 0.7, 0.4, 1) 2; }
.bora-create[data-phase="alive"] .bora-create__stage > i { animation: bora-create-shade 1s 100ms ease-in-out 2; }
.bora-create form, .bora-create__done { display: grid; align-content: center; gap: 20px; min-width: 0; padding: 30px clamp(20px, 5cqw, 44px); }
.bora-create h2 { margin: 0; outline: 0; font-size: 28px; font-weight: 500; line-height: 34px; letter-spacing: -0.035em; overflow-wrap: anywhere; }
.bora-create__done { justify-items: start; animation: bora-create-say 700ms var(--_ease); }
.bora-create__done p { margin: -8px 0 4px; color: var(--_muted); font-size: 16px; line-height: 24px; overflow-wrap: anywhere; }
.bora-create form > fieldset:not(.bora-create__dial) { min-width: 0; margin: 0; padding: 0; border: 0; }
.bora-create form > fieldset:not(.bora-create__dial) > legend { margin-bottom: 8px; padding: 0; font-size: 13px; font-weight: 500; }
.bora-create__cast { display: grid; grid-template-columns: repeat(auto-fill, minmax(46px, 1fr)); gap: 4px; }
.bora-create__hues { display: flex; flex-wrap: wrap; gap: 4px; }
.bora-create :is(.bora-create__cast, .bora-create__hues) label { position: relative; display: grid; place-items: center; min-width: 46px; height: 46px; border-radius: 14px; cursor: pointer; transition: background-color 240ms, transform 360ms var(--_ease); }
.bora-create :is(.bora-create__cast, .bora-create__hues) input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.bora-create :is(.bora-create__cast, .bora-create__hues) label:has(:checked) { background: var(--_subtle); box-shadow: inset 0 0 0 1.5px var(--_line); }
.bora-create :is(.bora-create__cast, .bora-create__hues) label:has(:focus-visible) { outline: 2px solid var(--_focus); }
.bora-create .bora-create__dial { padding: 0; background: none; box-shadow: none; }
.bora-create .bora-create__dial legend { font-size: 13px; }
.bora-create__end { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 10px 16px; }
.bora-create__end span[role] { color: var(--_danger); }
@container (min-width: 760px) { .bora-create__grid { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); min-height: 660px; } }
@media (hover: hover) { .bora-create :is(.bora-create__cast, .bora-create__hues) label:hover { transform: translateY(-3px); } }
@keyframes bora-create-say { from { opacity: 0; transform: translateY(8px) scale(0.96); } }
@keyframes bora-create-pop { 0% { opacity: 0; transform: scale(0.7, 0.5); } 55% { opacity: 1; transform: scale(0.96, 1.07); } 100% { transform: none; } }
@keyframes bora-create-jump { 0%, 100% { transform: scale(1.06, 0.92); } 45% { transform: translateY(-46px) scale(0.96, 1.05); } }
@keyframes bora-create-shade { 45% { transform: scale(0.6); opacity: 0.5; } }
@media (prefers-reduced-motion: reduce) { .bora-create *, .bora-create__body { transition: none !important; animation: none !important; } }
`;
