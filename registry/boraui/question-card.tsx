"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { AgentMark, type AgentCharacter, type AgentHue } from "./agent-mark";
import { Button } from "./button";
import { SmoothHeight } from "./smooth-height";

export type QuestionCardProps = {
  /** One question at a time. */
  question: string;
  /** Two to five options. Put the one you recommend first and say why in its description. A preview is a small picture of the choice. */
  options: { value: string; label: string; description?: string; logo?: ReactNode; preview?: ReactNode }[];
  /** Who is asking. It looks over the card at the answer you point to. */
  asker?: { name: string; character?: AgentCharacter; hue?: AgentHue };
  /** Lets the person pick several. */
  multiple?: boolean;
  /** Adds a field to answer in their own words. */
  allowOther?: boolean;
  /** Return a promise: the card waits for it and keeps the answer if it rejects. */
  onAnswer: (answer: { values: string[]; other?: string }) => void | Promise<void>;
  /** Adds a Skip button. */
  onSkip?: () => void;
  className?: string;
};

const OTHER = Symbol("other");

export function QuestionCard({ question, options, asker, multiple = false, allowOther = false, onAnswer, onSkip, className }: QuestionCardProps) {
  const [picked, setPicked] = useState<(string | typeof OTHER)[]>([]);
  const [other, setOther] = useState("");
  const [state, setState] = useState<"open" | "saving" | "failed" | "answered">("open");
  const [missing, setMissing] = useState(false);
  const locked = useRef(false);
  const result = useRef<HTMLParagraphElement>(null);
  const otherField = useRef<HTMLInputElement>(null);
  const [near, setNear] = useState<number>();
  const name = useId();
  const saving = state === "saving";

  function toggle(value: string | typeof OTHER) {
    setMissing(false);
    setPicked(!multiple ? [value] : picked.includes(value) ? picked.filter((v) => v !== value) : [...picked, value]);
  }

  async function submit() {
    if (locked.current) return;
    const text = other.trim();
    const usesOther = picked.includes(OTHER);
    if (!picked.length || (usesOther && !text)) {
      setMissing(true);
      if (usesOther) otherField.current?.focus();
      return;
    }
    locked.current = true;
    setState("saving");
    try {
      await onAnswer({ values: picked.filter((v) => v !== OTHER), other: usesOther ? text : undefined });
      setState("answered");
      requestAnimationFrame(() => result.current?.focus());
    } catch {
      setState("failed");
    } finally {
      locked.current = false;
    }
  }

  const chosen = options.filter((o) => picked.includes(o.value));
  const answer = [...chosen.map((o) => o.label), ...(picked.includes(OTHER) ? [other.trim()] : [])].join(", ");
  const pictured = options.some((option) => option.preview);
  // The asker looks at the option under the pointer, or at the last one picked
  const last = picked.at(-1);
  const seen = near ?? (last === undefined ? undefined : last === OTHER ? options.length : options.findIndex((o) => o.value === last));
  const look: [number, number] = seen === undefined ? [0.2, 0.5] : pictured && seen < options.length ? [Math.min(1, -0.4 + (1.6 * seen) / Math.max(1, options.length - 1)), 1] : [0.1, 1];
  const watch = (index: number) => ({ onPointerEnter: () => setNear(index), onPointerLeave: () => setNear(undefined) });

  return (
    <>
      <style href="bora-question-card" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-question ${className}` : "bora-question"}>
        {asker && (
          <div className="bora-question__asker" data-state={state === "answered" ? "answered" : missing ? "missing" : undefined}>
            <AgentMark {...asker} size={68} look={look} status={saving ? "queued" : missing || state === "failed" ? "error" : undefined} label={null} />
            <span>{asker.name}</span>
          </div>
        )}
        <div className="bora-question__card">
        <SmoothHeight>
      {state === "answered" ? (
        <div className="bora-question__done">
          <div>{question}</div>
          <p ref={result} tabIndex={-1} className="bora-question__answer">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path pathLength={1} d="M4 10.800c2.300.4 3.600 1.900 4.300 4.200C9.700 9.900 12.300 6.500 16.300 4.800" /></svg>
            <span className="bora-question__sr">Your answer: </span>
            {answer}
          </p>
        </div>
      ) : (
        <form onSubmit={(event) => { event.preventDefault(); submit(); }} onKeyDown={(event) => {
          const option = options[Number(event.key) - 1];
          if (!option || saving || event.metaKey || event.ctrlKey || event.altKey || (event.target as HTMLInputElement).type === "text") return;
          event.preventDefault();
          toggle(option.value);
          event.currentTarget.querySelectorAll<HTMLInputElement>("label input")[options.indexOf(option)]?.focus();
        }}>
          <fieldset disabled={saving}>
            <legend className="bora-question__title">{question}</legend>
            <div className="bora-question__options" data-pictured={pictured || undefined}>
              {options.map((option, index) => (
                <label key={option.value} className="bora-question__option" {...watch(index)}>
                  {option.preview && <span className="bora-question__preview" aria-hidden="true">{option.preview}</span>}
                  {option.logo && <span className="bora-question__logo" aria-hidden="true">{option.logo}</span>}
                  <span className="bora-question__label">
                    {option.label}
                    {option.description && <small>{option.description}</small>}
                  </span>
                  <input type={multiple ? "checkbox" : "radio"} name={name} data-key={index + 1} checked={picked.includes(option.value)} onChange={() => toggle(option.value)} />
                </label>
              ))}
            </div>
            {allowOther && (
              <div className="bora-question__option bora-question__other" {...watch(options.length)}>
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 16.500c2.500-1.500 4 1 6.500 0s3-1.500 4.500-1M6 12.500 14.500 3.500c1.500-1 3.200.700 2.200 2.200L8 14l-2.700.8Z" /></svg>
                <input ref={otherField} type="text" placeholder="Something else" aria-label="Your own answer" value={other} onChange={(event) => { setOther(event.target.value); if (!picked.includes(OTHER)) toggle(OTHER); else setMissing(false); }} />
                <input type={multiple ? "checkbox" : "radio"} name={name} aria-label="Something else" checked={picked.includes(OTHER)} onChange={() => { toggle(OTHER); otherField.current?.focus(); }} />
              </div>
            )}
          </fieldset>
          {(missing || state === "failed") && (
            <p className="bora-question__error" role="alert">
              {state === "failed" && !missing ? "Your answer wasn’t saved. Try again." : picked.includes(OTHER) ? "Write your answer first." : "Pick an answer first."}
            </p>
          )}
          <div className="bora-question__actions">
            <Button type="submit" loading={saving}>Answer</Button>
            {onSkip && <Button variant="ghost" disabled={saving} onClick={onSkip}>Skip</Button>}
          </div>
        </form>
      )}
        </SmoothHeight>
        </div>
      </div>
    </>
  );
}

const css = `
.bora-question {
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
:where(.dark, [data-theme="dark"]) .bora-question {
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
.bora-question { box-sizing: border-box; position: relative; isolation: isolate; width: 100%; color: var(--_ink); font-size: 13px; line-height: 20px; overflow-wrap: anywhere; }
.bora-question:has(> .bora-question__asker) { padding-top: 52px; }
.bora-question__asker { position: absolute; top: 0; left: 24px; display: flex; align-items: flex-start; gap: 8px; color: var(--_muted); font-size: 12.5px; animation: bora-question-peek 700ms 120ms var(--_ease) backwards; transition: transform 500ms var(--_ease); }
.bora-question__asker > span:last-child { margin-top: 20px; }
.bora-question__asker[data-state="answered"] { animation: bora-question-hop 620ms var(--_ease); }
.bora-question__asker[data-state="missing"] { animation: bora-question-no 460ms var(--_ease); }
.bora-question__card { position: relative; padding: 20px; border-radius: 30px 11px 30px 11px; background: var(--_surface); box-shadow: var(--_shadow); }
.bora-question fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
.bora-question__title { margin: 0 0 14px; padding: 0; font-size: 16px; font-weight: 550; line-height: 22px; letter-spacing: -0.02em; text-wrap: balance; }
.bora-question__options { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
.bora-question__options[data-pictured] { grid-template-columns: repeat(auto-fit, minmax(86px, 1fr)); gap: 8px; }
.bora-question__option { position: relative; display: flex; align-items: center; gap: 12px; min-width: 0; padding: 11px 12px 11px 16px; border-radius: 18px 7px 18px 7px; background: var(--_subtle); transition: background-color 200ms, box-shadow 260ms var(--_ease), translate 360ms var(--_ease); }
label.bora-question__option { cursor: pointer; }
.bora-question__option:has(input:checked) { background: var(--_surface); box-shadow: inset 0 0 0 1.5px var(--_primary); }
[data-pictured] > .bora-question__option { flex-direction: column; align-items: stretch; gap: 10px; padding: 7px 7px 11px; }
[data-pictured] .bora-question__label { padding-inline: 6px 2px; }
[data-pictured] .bora-question__option > input { position: absolute; top: 4px; right: 4px; }
.bora-question__preview { display: grid; overflow: hidden; border-radius: 13px 5px 13px 5px; }
.bora-question__preview > * { display: block; width: 100%; height: auto; }
.bora-question__logo { display: grid; flex: none; place-items: center; width: 22px; }
.bora-question__label { flex: 1; min-width: 0; font-weight: 500; }
.bora-question small { display: block; color: var(--_muted); font-size: 12.5px; font-weight: 400; line-height: 18px; text-wrap: pretty; }
.bora-question input:not([type="text"]) { appearance: none; display: grid; flex: none; place-items: center; box-sizing: border-box; width: 22px; height: 22px; margin: 0; border-radius: 9px 3px 9px 3px; background: var(--_surface); color: var(--_muted); box-shadow: inset 0 0 0 1px var(--_line); font: 500 11px/1 inherit; font-family: inherit; cursor: pointer; transition: background-color 200ms, box-shadow 200ms, rotate 460ms var(--_ease); }
.bora-question input:not([type="text"])::before { content: attr(data-key); grid-area: 1 / 1; font-size: 11px; font-weight: 500; line-height: 1; transition: opacity 120ms; }
.bora-question input:not([type="text"])::after { content: ""; grid-area: 1 / 1; width: 12px; height: 12px; background: var(--_on-primary); clip-path: polygon(8% 52%, 24% 44%, 42% 66%, 78% 10%, 94% 20%, 46% 92%); scale: 0; transition: scale 360ms var(--_ease); }
.bora-question input:not([type="text"]):checked { background: var(--_primary); box-shadow: none; }
.bora-question input:not([type="text"]):checked::before { opacity: 0; }
.bora-question input:not([type="text"]):checked::after { scale: 1; }
.bora-question__other { margin-top: 6px; padding-block: 0; background: none; box-shadow: inset 0 0 0 1px var(--_edge); }
[data-pictured] + .bora-question__other { margin-top: 10px; }
.bora-question__other svg { flex: none; width: 18px; color: var(--_muted); }
.bora-question input[type="text"] { flex: 1; min-width: 0; min-height: 44px; margin: 0; padding: 0; border: 0; outline: 0; background: none; color: inherit; font: inherit; }
.bora-question input[type="text"]::placeholder { color: var(--_muted); opacity: 1; }
.bora-question__option:has(input:focus-visible) { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-question input:focus-visible { outline: 0; }
.bora-question__error { margin: 12px 0 0; color: var(--_danger); }
.bora-question__actions { display: flex; gap: 8px; margin-top: 16px; }
.bora-question__done { color: var(--_muted); }
.bora-question__answer { display: flex; align-items: flex-start; gap: 8px; width: fit-content; margin: 5px 0 0; color: var(--_ink); font-size: 16px; font-weight: 550; line-height: 22px; letter-spacing: -0.02em; }
.bora-question__answer svg { flex: none; width: 20px; margin-top: 1px; color: var(--_success); }
.bora-question__answer path { stroke-dasharray: 1; animation: bora-question-draw 620ms 120ms var(--_ease) backwards; }
.bora-question__answer:focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; border-radius: 4px; }
.bora-question__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (hover: hover) { label.bora-question__option:hover { background: var(--_surface); box-shadow: inset 0 0 0 1px var(--_line); } label.bora-question__option:has(input:checked):hover { box-shadow: inset 0 0 0 1.5px var(--_primary); } }
@media (pointer: coarse) { .bora-question input[type="text"] { font-size: 16px; } .bora-question input::before { opacity: 0; } }
@keyframes bora-question-peek { from { transform: translateY(52px); } }
@keyframes bora-question-hop { 40% { transform: translateY(-9px); } }
@keyframes bora-question-no { 25% { transform: translateX(-5px); } 55% { transform: translateX(4px); } 80% { transform: translateX(-2px); } }
@keyframes bora-question-draw { from { stroke-dashoffset: 1; } }
@media (prefers-reduced-motion: reduce) { .bora-question *, .bora-question *::after { animation: none !important; transition: none !important; } }
`;
