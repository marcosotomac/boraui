"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";

export type ModelAnswer = {
  id: string;
  name: string;
  logo: ReactNode;
  /** How long it took, such as "3.2 s". */
  took?: string;
  intro?: string;
  /** Points with the same topic in two answers are about the same thing. */
  points: { topic: string; title: string; text: string }[];
};

export type ModelCompareProps = {
  question: string;
  /** Two or three fit side by side. */
  answers: ModelAnswer[];
  /** Goes on with one of them. */
  onContinue: (id: string) => void;
  /** Asks all of them again. Reject to get the text back. */
  onAsk?: (text: string) => void | Promise<void>;
  /** Lets people take one out while more than two are left. */
  onRemove?: (id: string) => void;
  className?: string;
};

/** The same question to several models. Point at an idea and see who else said it. */
export function ModelCompare({ question, answers, onContinue, onAsk, onRemove, className }: ModelCompareProps) {
  const [topic, setTopic] = useState<string>();
  const [onlyNew, setOnlyNew] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const columns = useRef<HTMLDivElement>(null);
  const saidBy = (about: string) => answers.filter((answer) => answer.points.some((point) => point.topic === about));

  /** Brings the same idea into view in the other columns, and only there. */
  function point(about: string | undefined, from?: HTMLElement) {
    setTopic(about);
    if (!about) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    columns.current?.querySelectorAll<HTMLElement>("[data-topic]").forEach((el) => {
      if (el.dataset.topic !== about || el === from) return;
      const box = el.closest<HTMLElement>(".bora-versus-ai__text");
      if (!box || box.scrollHeight <= box.clientHeight + 1) return;
      const top = el.offsetTop, low = top + el.offsetHeight;
      if (top < box.scrollTop || low > box.scrollTop + box.clientHeight) box.scrollTo?.({ top: Math.max(0, top - 24), behavior: smooth ? "smooth" : "auto" });
    });
  }
  async function ask(event: FormEvent) {
    event.preventDefault();
    const words = text.trim();
    if (!words || busy || !onAsk) return;
    setBusy(true);
    setFailed(false);
    setText("");
    try { await onAsk(words); } catch { setText((now) => now || words); setFailed(true); } finally { setBusy(false); }
  }

  return (
    <>
      <style href="bora-model-compare" precedence="default">
        {css}
      </style>
      <section className={className ? `bora-versus-ai ${className}` : "bora-versus-ai"} aria-label={question}>
        <header>
          <h3>{question}</h3>
          <button type="button" className="bora-versus-ai__new" aria-pressed={onlyNew} onClick={() => setOnlyNew(!onlyNew)}><i />Only what differs</button>
        </header>
        <div ref={columns} className="bora-versus-ai__columns" data-pointing={topic ? "" : undefined} data-new={onlyNew || undefined} onPointerLeave={() => point(undefined)} style={{ ["--count" as string]: answers.length }}>
          {answers.map((answer) => (
            <article key={answer.id} aria-label={answer.name}>
              <div className="bora-versus-ai__name"><span aria-hidden="true">{answer.logo}</span><strong>{answer.name}</strong>{answer.took && <small>{answer.took}</small>}
                {onRemove && answers.length > 2 && <button type="button" aria-label={`Take ${answer.name} out`} onClick={() => onRemove(answer.id)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 4.5 7 7M11.5 4.500l-7 7" /></svg></button>}
              </div>
              <div className="bora-versus-ai__text" tabIndex={0} role="group" aria-label={`Answer of ${answer.name}`}>
                {answer.intro && <p className="bora-versus-ai__intro">{answer.intro}</p>}
                {answer.points.map((item) => {
                  const who = saidBy(item.topic), alone = who.length === 1;
                  return (
                    <div key={item.topic} className="bora-versus-ai__fold" data-shared={!alone || undefined}><div>
                      <div className="bora-versus-ai__point" data-topic={item.topic} data-on={topic === item.topic || undefined} onPointerEnter={(event) => event.pointerType === "mouse" && point(item.topic, event.currentTarget)} onClick={(event) => point(topic === item.topic ? undefined : item.topic, event.currentTarget)}>
                        <h4>{item.title}</h4>
                        <p>{item.text}</p>
                        <span className="bora-versus-ai__who">{alone ? <>Only {answer.name}</> : <><span aria-hidden="true">{who.map((other) => <span key={other.id}>{other.logo}</span>)}</span>{who.length === answers.length ? "All agree on this" : who.map((other) => other.name).join(" and ")}</>}</span>
                      </div>
                    </div></div>
                  );
                })}
              </div>
              <button type="button" className="bora-versus-ai__go" onClick={() => onContinue(answer.id)}>Continue with {answer.name}</button>
            </article>
          ))}
        </div>
        {onAsk && (
          <form onSubmit={ask}>
            <input value={text} aria-label="Ask all of them" placeholder={`Ask all ${["", "", "two", "three", "four"][answers.length] ?? "of them"}`} onChange={(event) => setText(event.target.value)} />
            <button type="submit" aria-label="Send" disabled={!text.trim() || busy}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3.500M4 7.200l4-4 4 4" /></svg></button>
            {failed && <p role="alert">It wasn’t sent. Your text is still here.</p>}
          </form>
        )}
      </section>
    </>
  );
}

const css = `
.bora-versus-ai {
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
:where(.dark, [data-theme="dark"]) .bora-versus-ai {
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
.bora-versus-ai { box-sizing: border-box; width: 100%; overflow: hidden; border-radius: 26px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 14px; line-height: 1.5; container-type: inline-size; }
.bora-versus-ai :is(h3, h4, p) { margin: 0; }
.bora-versus-ai button { font: inherit; color: inherit; cursor: pointer; }
.bora-versus-ai svg { width: 16px; height: 16px; }
.bora-versus-ai button > svg { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.bora-versus-ai header { display: flex; align-items: start; justify-content: space-between; gap: 24px; padding: 26px 26px 22px; }
.bora-versus-ai h3 { max-width: 22em; font-size: 22px; font-weight: 500; line-height: 1.2; letter-spacing: -0.03em; text-wrap: balance; }
.bora-versus-ai__new { display: flex; flex: none; align-items: center; gap: 9px; height: 36px; padding: 0 14px 0 9px; border: 0; border-radius: 14px; background: var(--_subtle); font-size: 13.500px !important; }
.bora-versus-ai__new i { width: 18px; height: 18px; border-radius: 7px 3px 7px 3px; box-shadow: inset 0 0 0 1.5px var(--_line); transition: box-shadow 420ms var(--_ease); }
.bora-versus-ai__new[aria-pressed="true"] i { box-shadow: inset 0 0 0 9px #c4822a; }
.bora-versus-ai__columns { display: grid; grid-template-columns: repeat(var(--count), minmax(0, 1fr)); border-block: 1px solid var(--_edge); }
.bora-versus-ai article { display: flex; flex-direction: column; min-width: 0; height: 408px; }
.bora-versus-ai article + article { border-inline-start: 1px solid var(--_edge); }
.bora-versus-ai__name { display: flex; align-items: center; gap: 9px; height: 52px; padding: 0 12px 0 22px; }
.bora-versus-ai__name > span { display: flex; }
.bora-versus-ai__name strong { font-weight: 550; }
.bora-versus-ai__name small { color: var(--_muted); font-size: 12.500px; font-variant-numeric: tabular-nums; }
.bora-versus-ai__name button { display: grid; place-items: center; width: 30px; height: 30px; margin-inline-start: auto; padding: 0; border: 0; border-radius: 10px; background: none; color: var(--_muted); opacity: 0; transition: opacity 240ms, background-color 240ms; }
.bora-versus-ai article:hover .bora-versus-ai__name button, .bora-versus-ai__name button:focus-visible { opacity: 1; }
.bora-versus-ai__name button:hover { background: var(--_subtle); }
.bora-versus-ai__text { position: relative; flex: 1; min-height: 0; padding: 2px 8px 22px; overflow-y: auto; scrollbar-width: none; mask-image: linear-gradient(#000 calc(100% - 34px), transparent); }
.bora-versus-ai__intro { padding: 0 14px 10px; color: var(--_muted); }
.bora-versus-ai__fold { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 560ms var(--_ease), opacity 380ms; }
.bora-versus-ai__fold > div { min-height: 0; overflow: hidden; }
[data-new] .bora-versus-ai__fold[data-shared] { grid-template-rows: 0fr; opacity: 0; }
.bora-versus-ai__point { padding: 9px 14px; border-radius: 16px 6px 16px 6px; transition: background-color 320ms, opacity 320ms; }
.bora-versus-ai h4 { font-size: 14px; font-weight: 550; }
[data-pointing] .bora-versus-ai__point:not([data-on]) { opacity: 0.62; }
.bora-versus-ai__point[data-on] { background: color-mix(in srgb, #c4822a 13%, transparent); }
.bora-versus-ai__who { display: flex; align-items: center; gap: 7px; height: 0; overflow: hidden; color: var(--_muted); font-size: 12.500px; opacity: 0; transition: height 420ms var(--_ease), opacity 260ms; }
.bora-versus-ai__point[data-on] .bora-versus-ai__who, [data-new] .bora-versus-ai__who { height: 24px; opacity: 1; }
.bora-versus-ai__point[data-on] .bora-versus-ai__who { color: var(--_ink); }
.bora-versus-ai__who > span { display: flex; gap: 4px; }
.bora-versus-ai__who svg { width: 13px; height: 13px; }
.bora-versus-ai__go { align-self: start; height: 36px; margin: 4px 22px 20px; padding: 0 15px; border: 0; border-radius: 14px; background: var(--_subtle); font-weight: 500 !important; font-size: 13.500px !important; transition: background-color 260ms, color 260ms; }
.bora-versus-ai__go:hover { background: var(--_primary); color: var(--_on-primary) !important; }
.bora-versus-ai form { position: relative; width: min(100% - 32px, 560px); margin: 16px auto; }
.bora-versus-ai form input { box-sizing: border-box; width: 100%; height: 50px; padding: 0 58px 0 20px; border: 0; border-radius: 20px; background: var(--_subtle); color: inherit; font: inherit; font-size: 15px; }
.bora-versus-ai form input::placeholder { color: var(--_muted); opacity: 1; }
.bora-versus-ai form button { position: absolute; top: 7px; right: 7px; display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 14px; background: var(--_primary); color: var(--_on-primary); transition: opacity 260ms, scale 420ms var(--_ease); }
.bora-versus-ai form button:disabled { opacity: 0.3; scale: 0.92; cursor: default; }
.bora-versus-ai form p { padding: 8px 20px 0; color: var(--_danger); font-size: 13px; }
.bora-versus-ai :is(button, input, .bora-versus-ai__text):focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
@container (max-width: 640px) {
  .bora-versus-ai header { flex-direction: column; gap: 16px; padding: 22px 20px 18px; }
  .bora-versus-ai__columns { grid-template-columns: repeat(var(--count), 84%); overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
  .bora-versus-ai article { scroll-snap-align: start; }
}
@media (hover: none) { .bora-versus-ai__name button { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .bora-versus-ai * { transition: none !important; } }
`;
