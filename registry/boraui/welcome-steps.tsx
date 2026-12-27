"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type WelcomeStep = {
  id: string;
  title: string;
  text?: string;
  /** What the row of the board is called, such as "You are". */
  row: string;
  options: { id: string; label: string; note?: string; icon?: ReactNode; /** What the board shows, up to ten letters. Defaults to the label. */ short?: string }[];
  /** Lets people choose several. */
  many?: boolean;
};

export type WelcomeStepsProps = {
  steps: WelcomeStep[];
  /** Every answer, by step. */
  onDone: (answers: Record<string, string[]>) => void | Promise<void>;
  /** Lets people leave a question for later. */
  skippable?: boolean;
  /** Shown once it is over. */
  doneTitle?: string;
  doneText?: string;
  className?: string;
};

const WIDE = 10;
const LETTERS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+&";

/** The first questions of an app, written on a departure board that turns its letters as people choose. */
export function WelcomeSteps({ steps, onDone, skippable = true, doneTitle = "All set", doneText = "You can change any of this in Settings.", className }: WelcomeStepsProps) {
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [peek, setPeek] = useState<string>();
  const [state, setState] = useState<"asking" | "saving" | "done" | "failed">("asking");
  const [held, setHeld] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const step = steps[at];
  const over = state === "done";
  const chosen = answers[step.id] ?? [];

  // Until someone chooses, the board goes through the answers to show what it is for
  const idle = !over && at === 0 && !chosen.length && !moved.current;
  useEffect(() => {
    if (!idle || held || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let next = 0;
    const show = () => setPeek(steps[0].options[next++ % steps[0].options.length].id);
    const first = setTimeout(show, 700), timer = setInterval(show, 2600);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [idle, held, steps]);
  useEffect(() => { if (moved.current) title.current?.focus({ preventScroll: true }); }, [at, over]);

  function word(item: WelcomeStep, index: number) {
    const picked = answers[item.id] ?? [];
    const show = index === at && peek && !picked.includes(peek) ? [...(item.many ? picked : []), peek] : picked;
    const names = show.map((id) => item.options.find((option) => option.id === id)).map((option) => option?.short ?? option?.label ?? "");
    return names.length > 1 ? `${names.at(-1)!.slice(0, WIDE - 3)} +${names.length - 1}` : names[0] ?? "";
  }
  function pick(id: string) {
    setAnswers({ ...answers, [step.id]: step.many ? (chosen.includes(id) ? chosen.filter((item) => item !== id) : [...chosen, id]) : [id] });
    setPeek(undefined);
  }
  async function go() {
    moved.current = true;
    setPeek(undefined);
    if (at < steps.length - 1) return setAt(at + 1);
    setState("saving");
    try { await onDone(answers); setState("done"); } catch { setState("failed"); }
  }

  return (
    <>
      <style href="bora-welcome-steps" precedence="default">
        {css}
      </style>
      <section className={className ? `bora-welcome ${className}` : "bora-welcome"} aria-label="Welcome">
        <div className="bora-welcome__board" aria-hidden="true">
          {steps.map((item, index) => (
            <div key={item.id} data-now={(index === at && !over) || undefined}>
              <span>{item.row}</span>
              <div>{word(item, index).toUpperCase().padEnd(WIDE).slice(0, WIDE).split("").map((letter, i) => <Flap key={i} letter={letter} delay={i * 28} />)}</div>
            </div>
          ))}
          <div data-last=""><span>Status</span><div>{(over ? "READY" : `${at + 1} OF ${steps.length}`).padEnd(WIDE).split("").map((letter, i) => <Flap key={i} letter={letter} delay={i * 28} />)}</div></div>
        </div>
        <div className="bora-welcome__ask">
          <div className="bora-welcome__way" role="img" aria-label={over ? "Finished" : `Question ${at + 1} of ${steps.length}`}>{steps.map((item, index) => <i key={item.id} data-on={over || index <= at || undefined} />)}</div>
          {over ? (
            <div key="done" className="bora-welcome__page"><h3 ref={title} tabIndex={-1}>{doneTitle}</h3><p>{doneText}</p></div>
          ) : (
            <div key={step.id} className="bora-welcome__page">
              <h3 ref={title} tabIndex={-1} id={`welcome-${step.id}`}>{step.title}</h3>
              {step.text && <p>{step.text}</p>}
              <div role={step.many ? "group" : "radiogroup"} aria-labelledby={`welcome-${step.id}`} data-many={step.many || undefined} onPointerEnter={() => setHeld(true)} onPointerLeave={() => { setHeld(false); setPeek(undefined); }}>
                {step.options.map((option) => (
                  <label key={option.id} onPointerEnter={(event) => event.pointerType === "mouse" && setPeek(option.id)}>
                    <input type={step.many ? "checkbox" : "radio"} name={`welcome-${step.id}`} checked={chosen.includes(option.id)} onChange={() => pick(option.id)} />
                    {option.icon && <span aria-hidden="true">{option.icon}</span>}
                    <span><strong>{option.label}</strong>{option.note && <small>{option.note}</small>}</span>
                    <i aria-hidden="true"><svg viewBox="0 0 18 18"><path d="m5 9.3 2.8 2.800L13.2 6.5" pathLength={1} /></svg></i>
                  </label>
                ))}
              </div>
            </div>
          )}
          {!over && (
            <footer>
              {at > 0 && <button type="button" onClick={() => { moved.current = true; setPeek(undefined); setAt(at - 1); }}>Back</button>}
              {state === "failed" && <span role="alert">It wasn’t saved. Try again.</span>}
              {chosen.length > 0 || !skippable
                ? <button type="button" data-main="" disabled={!chosen.length || state === "saving"} onClick={go}>{state === "saving" ? "Saving" : at < steps.length - 1 ? "Continue" : "Finish"}</button>
                : <button type="button" data-main="" data-soft="" disabled={state === "saving"} onClick={go}>Skip for now</button>}
            </footer>
          )}
        </div>
      </section>
    </>
  );
}

/** One letter. It turns through a few others before it gets there, like the real ones. */
function Flap({ letter, delay }: { letter: string; delay: number }) {
  const [shown, setShown] = useState(letter);
  const now = useRef(letter);
  useEffect(() => {
    if (now.current === letter) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { now.current = letter; setShown(letter); return; }
    const goal = Math.max(0, LETTERS.indexOf(letter));
    let left = 5;
    const turn = () => {
      now.current = left ? LETTERS[(goal - left + LETTERS.length) % LETTERS.length] : letter;
      setShown(now.current);
      if (left--) timer = setTimeout(turn, 62);
    };
    let timer = setTimeout(turn, delay);
    return () => clearTimeout(timer);
  }, [letter, delay]);
  return <b><i key={shown}>{shown}</i></b>;
}

const css = `
.bora-welcome {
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
:where(.dark, [data-theme="dark"]) .bora-welcome {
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
.bora-welcome { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); width: 100%; min-height: 480px; padding: 8px; border-radius: 34px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 14px; line-height: 1.45; }
.bora-welcome :is(h3, p) { margin: 0; }
.bora-welcome__board { display: flex; flex-direction: column; justify-content: center; gap: 22px; box-sizing: border-box; padding: 28px; border-radius: 27px 27px 27px 10px; background: #1b1b1a; color: #f3ead8; container-type: inline-size; }
.bora-welcome__board > div > span { display: block; margin-bottom: 7px; color: #b5b3aa; font-size: 13px; transition: color 400ms; }
.bora-welcome__board > [data-now] > span { color: #f0b95c; }
.bora-welcome__board > div > div { display: grid; grid-template-columns: repeat(${WIDE}, minmax(0, 1fr)); gap: 0.9cqw; }
.bora-welcome__board b { position: relative; display: grid; place-items: center; aspect-ratio: 0.7; overflow: hidden; border-radius: 1.5cqw; background: linear-gradient(#343431 49.5%, #121211 49.5% 51%, #2b2b29 51%); font-size: 7.400cqw; font-weight: 500; perspective: 90px; }
.bora-welcome__board b i { font-style: normal; line-height: 1; animation: bora-welcome-flap 150ms ease-out; }
.bora-welcome__board b::after { content: ""; position: absolute; top: calc(50% - 0.5px); left: 0; right: 0; height: 1px; background: #121211; }
.bora-welcome__board > [data-last] b { background: none; color: #f0b95c; }
.bora-welcome__board > [data-last] b::after { display: none; }
.bora-welcome__ask { display: flex; flex-direction: column; min-width: 0; padding: 22px 20px 14px 32px; }
.bora-welcome__way { display: flex; gap: 6px; margin-bottom: 30px; }
.bora-welcome__way i { width: 26px; height: 4px; border-radius: 4px; background: linear-gradient(90deg, var(--_ink) 50%, var(--_subtle) 50%) 100% 0 / 200% 100%; transition: background-position 620ms var(--_ease); }
.bora-welcome__way [data-on] { background-position: 0 0; }
.bora-welcome__page { flex: 1; animation: bora-welcome-in 560ms var(--_ease); }
.bora-welcome h3 { font-size: 25px; font-weight: 500; line-height: 1.12; letter-spacing: -0.04em; text-wrap: balance; }
.bora-welcome h3:focus { outline: 0; }
.bora-welcome__page > p { margin-top: 8px; color: var(--_muted); text-wrap: pretty; }
.bora-welcome__page > div { display: grid; gap: 2px; margin: 20px -12px 14px; }
.bora-welcome__page > div[data-many] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.bora-welcome label { position: relative; display: flex; align-items: center; gap: 13px; min-width: 0; padding: 10px 12px; border-radius: 17px; cursor: pointer; transition: background-color 300ms, padding 460ms var(--_ease); }
.bora-welcome label:hover { background: var(--_subtle); }
.bora-welcome label input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.bora-welcome label:has(:focus-visible) { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-welcome label > span { display: flex; flex: none; }
.bora-welcome label > span:has(strong) { display: grid; flex: 1; min-width: 0; }
.bora-welcome label strong { overflow: hidden; font-weight: 500; text-overflow: ellipsis; }
.bora-welcome label small { color: var(--_muted); font-size: 13px; }
.bora-welcome label > i { display: grid; flex: none; width: 21px; height: 21px; border-radius: 9px 3px 9px 3px; box-shadow: inset 0 0 0 1.500px var(--_line); transition: box-shadow 380ms var(--_ease); }
.bora-welcome label:has(:checked) > i { box-shadow: inset 0 0 0 11px #2b2b29; }
.bora-welcome label > i path { fill: none; stroke: #fff; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 380ms 80ms var(--_ease); }
.bora-welcome label:has(:checked) > i path { stroke-dashoffset: 0; }
.bora-welcome footer { display: flex; align-items: center; gap: 10px; }
.bora-welcome footer [role="alert"] { color: var(--_danger); font-size: 13px; }
.bora-welcome footer button { height: 40px; padding: 0 17px; border: 0; border-radius: 15px; background: none; color: var(--_muted); font: inherit; font-weight: 500; cursor: pointer; transition: background-color 360ms, color 360ms, scale 420ms var(--_ease); }
.bora-welcome footer button:hover { color: var(--_ink); }
.bora-welcome footer button:active { scale: 0.96; }
.bora-welcome footer button[data-main] { margin-inline-start: auto; background: var(--_primary); color: var(--_on-primary); }
.bora-welcome footer button[data-soft] { background: var(--_subtle); color: var(--_ink); }
.bora-welcome footer button:disabled { opacity: 0.5; cursor: default; }
.bora-welcome button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
@keyframes bora-welcome-flap { from { transform: rotateX(80deg); opacity: 0.4; } }
@keyframes bora-welcome-in { from { opacity: 0; transform: translateX(16px); } }
@media (max-width: 700px) {
  .bora-welcome { grid-template-columns: minmax(0, 1fr); border-radius: 28px; }
  .bora-welcome__board { gap: 12px; padding: 20px; border-radius: 21px 21px 21px 8px; }
  .bora-welcome__ask { padding: 22px 14px 12px; }
  .bora-welcome__way { margin-bottom: 22px; }
}
@media (max-width: 400px) { .bora-welcome__page > div[data-many] { grid-template-columns: minmax(0, 1fr); } }
@media (prefers-reduced-motion: reduce) { .bora-welcome * { animation: none !important; transition: none !important; } }
`;
