"use client";

import { useId, useRef, useState } from "react";
import { Button } from "./button";
import { SmoothHeight } from "./smooth-height";

export type QuestionCardProps = {
  /** One question at a time. */
  question: string;
  /** Two to five options. Put the one you recommend first and say why in its description. */
  options: { value: string; label: string; description?: string }[];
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

export function QuestionCard({ question, options, multiple = false, allowOther = false, onAnswer, onSkip, className }: QuestionCardProps) {
  const [picked, setPicked] = useState<(string | typeof OTHER)[]>([]);
  const [other, setOther] = useState("");
  const [state, setState] = useState<"open" | "saving" | "failed" | "answered">("open");
  const [missing, setMissing] = useState(false);
  const locked = useRef(false);
  const result = useRef<HTMLParagraphElement>(null);
  const otherField = useRef<HTMLInputElement>(null);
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

  const answer = [...options.filter((o) => picked.includes(o.value)).map((o) => o.label), ...(picked.includes(OTHER) ? [other.trim()] : [])].join(", ");

  return (
    <>
      <style href="bora-question-card" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-question ${className}` : "bora-question"}>
        <SmoothHeight>
      {state === "answered" ? (
        <div>
          <div className="bora-question__title">{question}</div>
          <p ref={result} tabIndex={-1} className="bora-question__answer">
            <span className="bora-question__sr">Your answer: </span>
            {answer}
          </p>
        </div>
      ) : (
        <form onSubmit={(event) => { event.preventDefault(); submit(); }}>
          <fieldset disabled={saving}>
            <legend className="bora-question__title">{question}</legend>
            {options.map((option) => (
              <label key={option.value} className="bora-question__option">
                <input type={multiple ? "checkbox" : "radio"} name={name} checked={picked.includes(option.value)} onChange={() => toggle(option.value)} />
                <span>
                  {option.label}
                  {option.description && <small>{option.description}</small>}
                </span>
              </label>
            ))}
            {allowOther && (
              <div className="bora-question__option">
                <input type={multiple ? "checkbox" : "radio"} name={name} aria-label="Something else" checked={picked.includes(OTHER)} onChange={() => { toggle(OTHER); otherField.current?.focus(); }} />
                <input ref={otherField} type="text" placeholder="Something else" aria-label="Your own answer" value={other} onChange={(event) => { setOther(event.target.value); if (!picked.includes(OTHER)) toggle(OTHER); else setMissing(false); }} />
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
.bora-question { box-sizing: border-box; width: 100%; padding: 16px; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; overflow-wrap: anywhere; }
.bora-question fieldset { min-width: 0; margin: 0 -8px; padding: 0; border: 0; }
.bora-question__title { padding: 0; font-size: 14px; font-weight: 550; letter-spacing: -0.01em; }
.bora-question legend { margin: 0 8px 8px; }
.bora-question__option { display: flex; align-items: flex-start; gap: 10px; padding: 8px; border-radius: 10px; }
label.bora-question__option { cursor: pointer; }
.bora-question__option > input:not([type="text"]) { flex: none; width: 16px; height: 16px; margin: 2px 0; accent-color: var(--_primary); }
.bora-question__option:has(input:checked) { background: var(--_subtle); }
.bora-question small { display: block; color: var(--_muted); font-size: 13px; }
.bora-question input[type="text"] { flex: 1; min-width: 0; margin: 0; padding: 0; border: 0; border-bottom: 1px solid var(--_edge); outline-offset: 4px; background: none; color: inherit; font: inherit; }
.bora-question input[type="text"]::placeholder { color: var(--_muted); opacity: 1; }
.bora-question input:focus-visible { outline: 2px solid var(--_focus); border-radius: 4px; }
.bora-question input:not([type="text"]):focus-visible { outline-offset: 2px; }
.bora-question__error { margin: 8px 0 0; color: var(--_danger); }
.bora-question__actions { display: flex; gap: 8px; margin-top: 12px; }
.bora-question__answer { width: fit-content; margin: 4px 0 0; color: var(--_muted); }
.bora-question__answer:focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; border-radius: 4px; }
.bora-question__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (hover: hover) { label.bora-question__option:hover { background: var(--_subtle); } }
@media (pointer: coarse) { .bora-question__option { padding-block: 12px; } .bora-question input[type="text"] { font-size: 16px; } }
`;
