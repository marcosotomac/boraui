"use client";

import { useId, useRef, useState, type ReactNode } from "react";

export type ContactLetter = { name: string; email: string; topic: string; message: string };

export type ContactLetterPageProps = {
  header?: ReactNode;
  title: string;
  description?: ReactNode;
  /** Who the letter is for: "Acme". */
  to: string;
  /** What people write about. Each one is a stamp. */
  topics: { id: string; label: string; icon: ReactNode }[];
  /** Return a promise: if it rejects, the letter unfolds with every word in place. */
  onSend: (letter: ContactLetter) => void | Promise<void>;
  /** What happens next, in one sentence. */
  reply: ReactNode;
  footer?: ReactNode;
  className?: string;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Contact as a letter. It folds, gets its stamp and flies away while you watch. */
export function ContactLetterPage({ header, title, description, to, topics, onSend, reply, footer, className }: ContactLetterPageProps) {
  const id = useId();
  const [stage, setStage] = useState<"writing" | "folding" | "flying" | "sent">("writing");
  const [name, setName] = useState("");
  const [topic, setTopic] = useState(topics[0]?.id ?? "");
  const [failed, setFailed] = useState(false);
  const paper = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const stamp = topics.find((one) => one.id === topic);

  async function send() {
    const data = new FormData(paper.current!);
    const letter = { name: name.trim(), topic, email: String(data.get("email")), message: String(data.get("message")).trim() };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setFailed(false);
    setStage("folding");
    try {
      await Promise.all([onSend(letter), wait(calm ? 0 : 2500)]);
    } catch {
      setFailed(true);
      setStage("writing");
      return;
    }
    setStage("flying");
    await wait(calm ? 0 : 1250);
    setStage("sent");
    requestAnimationFrame(() => done.current?.focus({ preventScroll: true }));
  }
  function again() {
    paper.current?.reset();
    setName("");
    setStage("writing");
  }

  return (
    <>
      <style href="bora-contact-letter-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-post ${className}` : "bora-post"} data-stage={stage}>
        {header}
        <div className="bora-post__main">
          <div className="bora-post__intro">
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </div>
          <div className="bora-post__desk">
            <form ref={paper} inert={stage !== "writing"} onSubmit={(event) => { event.preventDefault(); send(); }}>
              <span className="bora-post__stamp" aria-hidden="true"><span key={topic}>{stamp?.icon}</span></span>
              <p className="bora-post__dear">Dear {to},</p>
              <p>My name is <input name="name" required autoComplete="name" aria-label="Your name" placeholder="your name" value={name} onChange={(event) => setName(event.target.value)} /> and I’m writing about</p>
              <fieldset>
                <legend>What it is about</legend>
                {topics.map((one) => <label key={one.id}><input type="radio" name={`${id}-topic`} value={one.id} checked={one.id === topic} onChange={() => setTopic(one.id)} /><span aria-hidden="true">{one.icon}</span>{one.label}</label>)}
              </fieldset>
              <textarea name="message" required rows={4} aria-label="Your message" placeholder="Tell us in your own words" />
              <p>You can write back to <input name="email" type="email" required autoComplete="email" aria-label="Your email" placeholder="you@company.com" /></p>
              <div className="bora-post__end">
                <span><small>Yours,</small><em>{name || " "}</em></span>
                <button type="submit">Send the letter</button>
              </div>
              {failed && <p className="bora-post__error" role="alert">The letter came back. Every word is still here, so try again.</p>}
            </form>
            <div className="bora-post__post" aria-hidden="true">
              <i className="bora-post__back" />
              <i className="bora-post__flap" />
              <div className="bora-post__folds"><i /><i /><i /></div>
              <div className="bora-post__front">
                <svg viewBox="0 0 400 240" preserveAspectRatio="none"><path d="M0 8Q100 82 185 128q15 8 30 0Q300 82 400 8v208q0 24-24 24H10Q0 240 0 230Z" /><path d="M6 234 150 112M392 232 250 112" /></svg>
                <span>{to}</span>
                <b>{stamp?.icon}</b>
                <svg className="bora-post__mark" viewBox="0 0 110 60"><path d="M4 14q12-9 24 0t24 0M4 26q12-9 24 0t24 0M4 38q12-9 24 0t24 0" /><circle cx="78" cy="28" r="24" /><circle cx="78" cy="28" r="17" /><path d="M68 28h20" /></svg>
              </div>
            </div>
            <svg className="bora-post__wind" viewBox="0 0 600 400" aria-hidden="true"><path pathLength={1} d="M40 330C170 380 250 300 300 230S450 90 590 40" /><path pathLength={1} d="M10 290C150 340 240 260 290 200S430 60 560 10" /><path pathLength={1} d="M90 370C210 400 300 330 345 262S480 130 600 90" /></svg>
            <div className="bora-post__sent" role="status">
              {stage === "sent" && <><h2 ref={done} tabIndex={-1}>It’s on its way{name && `, ${name.trim().split(" ")[0]}`}.</h2><p>{reply}</p><button type="button" onClick={again}>Write another one</button></>}
            </div>
          </div>
        </div>
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-post {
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
:where(.dark, [data-theme="dark"]) .bora-post {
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
.bora-post { --_wood: #1f3d37; --_paper: #fbf6ea; --_pen: #22303f; --_kraft: #d8b283; display: flex; flex-direction: column; box-sizing: border-box; width: 100%; min-width: 0; min-height: 100%; overflow: clip; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; }
.bora-post :is(h1, h2, p) { margin: 0; }
.bora-post__main { flex: 1; display: grid; gap: 34px; margin: 10px; padding: 36px 20px; border-radius: 52px 16px 52px 16px; background: var(--_wood); color: #fff; }
.bora-post h1 { max-width: 9em; font-size: clamp(36px, 5.6cqw, 72px); font-weight: 500; line-height: 1.03; letter-spacing: -0.055em; text-wrap: balance; }
.bora-post__intro p { max-width: 25em; margin-top: 18px; color: #d3e2dc; text-wrap: pretty; }
.bora-post__desk { position: relative; display: grid; align-items: center; min-width: 0; perspective: 1500px; }
.bora-post form { position: relative; z-index: 2; box-sizing: border-box; width: min(560px, 100%); margin-inline: auto; padding: 34px clamp(20px, 5cqw, 44px) 30px; border-radius: 6px 22px 6px 22px; background: var(--_paper); color: var(--_pen); box-shadow: 0 2px 4px rgb(0 0 0 / 0.16), 0 40px 70px -30px rgb(0 0 0 / 0.55); font-size: 17px; line-height: 38px; rotate: 1.2deg; animation: bora-post-lands 1100ms var(--_ease) backwards; transition: rotate 700ms var(--_ease); }
.bora-post form:focus-within { rotate: 0deg; }
.bora-post__dear { padding-inline-end: 80px; font-size: 25px; font-weight: 500; letter-spacing: -0.03em; }
.bora-post form > p > input { box-sizing: border-box; min-width: 0; max-width: 100%; height: 32px; margin: 0 3px; padding: 0 4px; border: 0; border-bottom: 1.5px solid rgb(34 48 63 / 0.5); border-radius: 0; outline: 0; background: none; color: #1d5296; font: inherit; line-height: 30px; field-sizing: content; transition: border-color 200ms, background-color 200ms; }
.bora-post form > p > input[type="email"] { min-width: 190px; }
.bora-post :is(input, textarea)::placeholder { color: rgb(34 48 63 / 0.66); opacity: 1; }
.bora-post :is(form > p > input, textarea):focus { border-color: #1d5296; background-color: rgb(29 82 150 / 0.07); }
.bora-post :is(form > p > input, textarea):focus-visible { outline: 2px solid rgb(29 82 150 / 0.55); outline-offset: 1px; border-radius: 4px; }
.bora-post fieldset { display: flex; flex-wrap: wrap; gap: 6px; min-width: 0; margin: 5px 0 13px; padding: 0; border: 0; }
.bora-post legend, .bora-post label input { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); }
.bora-post label { position: relative; display: inline-flex; align-items: center; gap: 8px; min-height: 38px; padding: 0 14px 0 11px; border-radius: 16px 6px 16px 6px; background: rgb(34 48 63 / 0.07); font-size: 14px; line-height: 20px; cursor: pointer; transition: background-color 260ms, color 260ms, translate 420ms var(--_ease); }
.bora-post label > span { display: grid; }
.bora-post label:has(:checked) { background: var(--_pen); color: #fff; }
.bora-post label:has(:focus-visible) { outline: 2px solid #1d5296; outline-offset: 2px; }
.bora-post textarea { display: block; box-sizing: border-box; width: 100%; min-height: 152px; max-height: 304px; margin: 0; padding: 0 4px; border: 0; outline: 0; background: repeating-linear-gradient(#0000 0 36.5px, rgb(34 48 63 / 0.17) 36.5px 38px) local; color: #1d5296; font: inherit; resize: none; field-sizing: content; }
.bora-post form > textarea + p { margin-top: 10px; }
.bora-post__end { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 14px; margin-top: 16px; }
.bora-post__end > span { min-width: 0; }
.bora-post small { display: block; font-size: 14px; line-height: 20px; }
.bora-post em { display: block; max-width: 250px; min-height: 40px; overflow: hidden; color: #1d5296; font-family: "Snell Roundhand", "Segoe Script", "Brush Script MT", cursive; font-size: 29px; line-height: 40px; text-overflow: ellipsis; white-space: nowrap; }
.bora-post__main button { min-height: 46px; margin: 0; padding: 0 22px; border: 0; border-radius: 20px 7px 20px 7px; background: var(--_wood); color: #fff; font: inherit; font-size: 15px; font-weight: 500; line-height: 22px; cursor: pointer; transition: scale 300ms var(--_ease), background-color 200ms; }
.bora-post__main button:active { scale: 0.96; }
.bora-post__main button:focus-visible { outline: 2px solid #1d5296; outline-offset: 3px; }
.bora-post__error { color: #a3271b; font-size: 14px; line-height: 21px; padding-top: 12px; }
.bora-post__stamp, .bora-post__front b { position: absolute; top: 26px; right: 26px; display: grid; place-items: center; width: 58px; height: 68px; background: #f0b04f; color: #22303f; rotate: 5deg; mask: linear-gradient(#000 0 0) center / calc(100% - 8px) calc(100% - 8px) no-repeat, radial-gradient(circle 2.8px, #0000 94%, #000) -5px -5px / 9.700px 9.800px; }
.bora-post__stamp > span { display: grid; animation: bora-post-stamp 460ms cubic-bezier(0.3, 1.5, 0.5, 1); }
.bora-post__post { position: absolute; top: 50%; left: 50%; z-index: 1; width: min(440px, 88%); aspect-ratio: 5 / 3; translate: -50% -50%; transform-style: preserve-3d; visibility: hidden; }
.bora-post__post > * { position: absolute; }
.bora-post__back { inset: 0; border-radius: 4px 4px 24px 10px; background: #b58d5e; }
.bora-post__flap { inset: 0 0 auto; height: 58%; background: #c79f6f; clip-path: polygon(0 0, 100% 0, 54% 94%, 50% 100%, 46% 94%); transform: rotateX(180deg); transform-origin: 50% 0; }
.bora-post__folds { inset: 0; }
.bora-post__folds i { position: absolute; right: 4%; left: 4%; height: 62%; top: 19%; background: repeating-linear-gradient(#0000 0 21px, rgb(34 48 63 / 0.13) 21px 22px), var(--_paper); box-shadow: 0 6px 18px -8px rgb(0 0 0 / 0.4); }
.bora-post__folds i:nth-child(1) { transform: translateY(-100%); transform-origin: 50% 100%; }
.bora-post__folds i:nth-child(3) { transform: translateY(100%); }
.bora-post__front { inset: 0; color: var(--_pen); }
.bora-post__front > svg:first-child { position: absolute; inset: 0; width: 100%; height: 100%; fill: var(--_kraft); stroke: #b58d5e; stroke-width: 1.2; filter: drop-shadow(0 -2px 5px rgb(0 0 0 / 0.14)); }
.bora-post__front span { position: absolute; bottom: 16%; left: 9%; font-size: 21px; font-weight: 550; letter-spacing: -0.03em; }
.bora-post__front b { top: auto; right: 7%; bottom: 13%; }
.bora-post__front .bora-post__mark { position: absolute; right: 13%; bottom: 14%; width: 112px; fill: none; stroke: #22303f; stroke-width: 2; stroke-linecap: round; }
.bora-post[data-stage="folding"] form, .bora-post:is([data-stage="flying"], [data-stage="sent"]) form { visibility: hidden; animation: none; }
.bora-post:is([data-stage="folding"], [data-stage="flying"]) .bora-post__post { visibility: visible; }
[data-stage="folding"] .bora-post__post { animation: bora-post-hover 2.400s 2500ms ease-in-out infinite; }
[data-stage="folding"] :is(.bora-post__back, .bora-post__front) { animation: bora-post-rise 700ms 620ms var(--_ease) backwards; }
[data-stage="folding"] .bora-post__flap { animation: bora-post-rise 700ms 620ms var(--_ease) backwards, bora-post-close 620ms 1650ms cubic-bezier(0.5, 0, 0.3, 1) forwards; }
[data-stage="folding"] .bora-post__folds { animation: bora-post-in 1000ms 700ms cubic-bezier(0.5, 0, 0.2, 1) both; }
[data-stage="folding"] .bora-post__folds i:nth-child(1) { animation: bora-post-fold-top 480ms 60ms cubic-bezier(0.5, 0, 0.3, 1) both; }
[data-stage="folding"] .bora-post__folds i:nth-child(3) { animation: bora-post-fold-bottom 480ms 300ms cubic-bezier(0.5, 0, 0.3, 1) both; }
[data-stage="folding"] .bora-post__front b { animation: bora-post-press 420ms 2050ms cubic-bezier(0.3, 1.5, 0.5, 1) backwards; }
[data-stage="folding"] .bora-post__mark { animation: bora-post-press 300ms 2300ms var(--_ease) backwards; }
[data-stage="flying"] .bora-post__post { animation: bora-post-fly 1250ms cubic-bezier(0.55, 0, 0.7, 0.4) forwards; }
[data-stage="flying"] .bora-post__folds { visibility: hidden; }
[data-stage="flying"] .bora-post__flap { transform: none; }
.bora-post__wind { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; fill: none; stroke: #f0b04f; stroke-width: 2; stroke-linecap: round; pointer-events: none; }
.bora-post__wind path { stroke-dasharray: 0.3 1.4; stroke-dashoffset: 0.31; opacity: 0; }
[data-stage="flying"] .bora-post__wind path { opacity: 1; animation: bora-post-wind 1150ms 180ms ease-in both; }
[data-stage="flying"] .bora-post__wind path:nth-child(2) { animation-delay: 270ms; }
[data-stage="flying"] .bora-post__wind path:nth-child(3) { animation-delay: 330ms; }
.bora-post__sent { position: absolute; inset: 0; z-index: 3; display: grid; align-content: center; justify-items: start; gap: 16px; width: min(480px, 100%); margin-inline: auto; pointer-events: none; }
.bora-post__sent > * { pointer-events: auto; animation: bora-post-word 800ms var(--_ease) backwards; }
.bora-post__sent > :nth-child(2) { animation-delay: 110ms; }
.bora-post__sent > :nth-child(3) { animation-delay: 220ms; }
.bora-post h2 { outline: 0; font-size: clamp(31px, 4.6cqw, 54px); font-weight: 500; line-height: 1.06; letter-spacing: -0.05em; }
.bora-post__sent p { color: #d3e2dc; }
.bora-post__sent > button { margin-top: 8px; background: #f0b04f; color: #22303f; }
.bora-post__sent > button:focus-visible { outline-color: #fff; }
.bora-post footer { padding: 14px 30px 26px; color: var(--_muted); font-size: 13px; line-height: 20px; }
@container (max-width: 480px) { .bora-post__stamp { top: -16px; right: 16px; } .bora-post__dear { padding-inline-end: 60px; } }
@container (min-width: 860px) { .bora-post__main { grid-template-columns: minmax(0, 9fr) minmax(0, 11fr); gap: 5cqw; padding: 56px 5cqw; } .bora-post__intro { align-self: center; } }
@media (pointer: coarse) { .bora-post label { min-height: 44px; } }
@keyframes bora-post-lands { from { opacity: 0; transform: translateY(70px) rotate(5deg) scale(0.96); } }
@keyframes bora-post-stamp { from { opacity: 0; transform: scale(0.4) rotate(-20deg); } }
@keyframes bora-post-fold-top { from { transform: translateY(-100%); } to { transform: translateY(-100%) rotateX(-179deg); } }
@keyframes bora-post-fold-bottom { from { transform: translateY(100%); transform-origin: 50% 0; } to { transform: translateY(100%) rotateX(179deg); transform-origin: 50% 0; } }
@keyframes bora-post-in { 0% { transform: none; } 45% { transform: translateY(-72%); } 100% { transform: translateY(4%) scale(0.98); } }
@keyframes bora-post-rise { from { opacity: 0; transform: translateY(120px); } }
@keyframes bora-post-close { from { transform: rotateX(180deg); } to { transform: rotateX(0.1deg) translateZ(1px); } }
@keyframes bora-post-press { from { opacity: 0; scale: 1.7; } }
@keyframes bora-post-hover { 50% { transform: translateY(-7px) rotate(-0.6deg); } }
@keyframes bora-post-fly { 0% { transform: none; } 24% { transform: translate(-22px, 26px) rotate(5deg) scale(0.97); } 100% { transform: translate(62cqw, -520px) rotate(-24deg) scale(0.34); } }
@keyframes bora-post-wind { from { stroke-dashoffset: 0.31; } to { stroke-dashoffset: -1.050; } }
@keyframes bora-post-word { from { opacity: 0; transform: translateY(24px); } }
@media (prefers-reduced-motion: reduce) { .bora-post * { animation: none !important; transition: none !important; } .bora-post__post { display: none; } }
`;
