"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { AgentMark, agentHues, type AgentCharacter, type AgentHue } from "./agent-mark";
import { Button } from "./button";
import { RewriteText } from "./rewrite-text";

export type HatchedAgent = { sites: string[]; tone: string; character: AgentCharacter; hue: AgentHue; name: string };

export type HatchScreenProps = {
  brand: ReactNode;
  /** Reads a site. Resolves with how many pages it learned from, rejects when it can't be read. */
  onLearn: (site: string) => Promise<number>;
  /** The ways it can speak, each with the same answer said that way. */
  tones: { id: string; label: string; sample: string }[];
  /** The bodies to choose from. Four to six. */
  characters?: AgentCharacter[];
  /** Answers a first question, to try it before finishing. */
  onAsk: (question: string, agent: HatchedAgent) => Promise<string>;
  /** Called at the end. Reject to stay on the last step. */
  onFinish: (agent: HatchedAgent) => void | Promise<void>;
  className?: string;
};

type Site = { url: string; state: "reading" | "known" | "failed"; pages?: number };
const STEPS = ["What it reads", "How it speaks", "How it looks", "Say hello"];
const tidy = (value: string) => value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/+$/, "");

/** Setting up an assistant feels like raising one. It hatches from what it reads, finds its voice and opens its eyes. */
export function HatchScreen({ brand, onLearn, tones, characters = ["crest", "puff", "sprout", "peaks", "drop"], onAsk, onFinish, className }: HatchScreenProps) {
  const id = useId();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState("");
  const [sites, setSites] = useState<Site[]>([]);
  const [problem, setProblem] = useState("");
  const [tone, setTone] = useState(tones[0].id);
  const [character, setCharacter] = useState(characters[0]);
  const [hue, setHue] = useState<AgentHue>("teal");
  const [name, setName] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const known = sites.filter((site) => site.state === "known");
  const pages = known.reduce((sum, site) => sum + (site.pages ?? 0), 0);
  const born = step > 0 || known.length > 0;
  const agent: HatchedAgent = { sites: known.map((site) => site.url), tone, character, hue, name: name.trim() || "Your assistant" };
  const says = answer || (step === 1 || step === 2 ? tones.find((item) => item.id === tone)!.sample : step === 3 ? `Hello! I’m ${agent.name}. Ask me something.` : "");

  const moved = useRef(false);
  useEffect(() => { if (moved.current) title.current?.focus(); }, [step]);
  function go(next: number) { moved.current = true; setProblem(""); setStep(next); }
  async function learn(event: FormEvent) {
    event.preventDefault();
    const url = tidy(draft);
    if (!/^[^\s/]+\.[^\s/]{2,}(\/\S*)?$/.test(url)) { setProblem("Write an address like acme.com"); return; }
    if (sites.some((site) => site.url === url && site.state !== "failed")) { setDraft(""); return; }
    setProblem("");
    setDraft("");
    setSites((all) => [...all.filter((site) => site.url !== url), { url, state: "reading" }]);
    const done = (next: Omit<Site, "url">) => setSites((all) => all.map((site) => (site.url === url ? { url, ...next } : site)));
    try { done({ state: "known", pages: await onLearn(url) }); } catch { done({ state: "failed" }); setProblem(`${url} didn’t open. Check the address, or try another.`); }
  }
  async function hello(event: FormEvent) {
    event.preventDefault();
    if (!question.trim() || busy) return;
    setBusy(true);
    setProblem("");
    try { setAnswer(await onAsk(question.trim(), agent)); setQuestion(""); } catch { setProblem("It didn’t answer. Try again."); }
    setBusy(false);
  }
  async function finish() {
    setBusy(true);
    try { await onFinish(agent); } catch { setProblem("That didn’t work. Try again."); }
    setBusy(false);
  }

  const forward = <Button size="lg" onClick={() => go(step + 1)} disabled={step === 0 && !known.length}>Continue</Button>;
  return (
    <>
      <style href="bora-hatch-screen" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-hatch ${className}` : "bora-hatch"} data-step={step} data-born={born || undefined}>
        <section className="bora-hatch__ask" aria-label="Set up your assistant">
          <header><strong>{brand}</strong>
            <ol aria-label="Steps">{STEPS.map((label, i) => <li key={label} aria-current={i === step ? "step" : undefined} data-done={i < step || undefined}><span>{label}</span><svg viewBox="0 0 34 10" aria-hidden="true"><path pathLength="1" d="M2 6c5-6 9 5 15 0S27 2 32 5" /></svg></li>)}</ol>
          </header>
          <div className="bora-hatch__card" key={step}>
            {step === 0 && (
              <>
                <h1 ref={title} tabIndex={-1}>What should it read first?</h1>
                <p>Your site, your help center, your docs. It learns only from what you give it.</p>
                <form onSubmit={learn} noValidate>
                  <input value={draft} onChange={(event) => { setDraft(event.target.value); setProblem(""); }} placeholder="acme.com" aria-label="Address of a site" inputMode="url" autoCapitalize="none" autoComplete="url" aria-invalid={problem ? true : undefined} aria-describedby={`${id}problem`} />
                  <Button type="submit" variant={known.length ? "secondary" : "primary"}>Read it</Button>
                </form>
                {sites.length > 0 && (
                  <ul className="bora-hatch__sites" aria-live="polite">
                    {sites.map((site) => <li key={site.url} data-state={site.state}><b>{site.url}</b><span>{site.state === "reading" ? "Reading" : site.state === "failed" ? "Didn’t open" : `${site.pages} pages`}</span><button type="button" aria-label={`Forget ${site.url}`} onClick={() => setSites((all) => all.filter((item) => item.url !== site.url))}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" aria-hidden="true"><path d="M4 4.300C6.500 7.200 8 9 12 11.700M11.800 4C9 7.400 7.500 8.500 4.200 12" /></svg></button></li>)}
                  </ul>
                )}
              </>
            )}
            {step === 1 && (
              <>
                <h1 ref={title} tabIndex={-1}>How should it speak?</h1>
                <p>Same question, same facts. Listen to it change.</p>
                <fieldset className="bora-hatch__tones"><legend>Way of speaking</legend>{tones.map((item) => <label key={item.id}><input type="radio" name={`${id}tone`} checked={tone === item.id} onChange={() => setTone(item.id)} />{item.label}</label>)}</fieldset>
              </>
            )}
            {step === 2 && (
              <>
                <h1 ref={title} tabIndex={-1}>Who is it?</h1>
                <p>People will meet it in your site, your chat and your emails.</p>
                <fieldset className="bora-hatch__bodies"><legend>Body</legend>{characters.map((item) => <label key={item}><input type="radio" name={`${id}body`} aria-label={item} checked={character === item} onChange={() => setCharacter(item)} /><AgentMark name={item} character={item} hue={hue} size={50} label={null} /></label>)}</fieldset>
                <fieldset className="bora-hatch__hues"><legend>Color</legend>{agentHues.map((item) => <label key={item} data-hue={item}><input type="radio" name={`${id}hue`} aria-label={item} checked={hue === item} onChange={() => setHue(item)} /></label>)}</fieldset>
                <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Give it a name" aria-label="Name" maxLength={24} />
              </>
            )}
            {step === 3 && (
              <>
                <h1 ref={title} tabIndex={-1}>Say hello</h1>
                <p>Ask what your customers ask. You can change everything later.</p>
                <form onSubmit={hello}>
                  <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Can I return a lamp?" aria-label="Your question" />
                  <Button type="submit" variant="secondary" loading={busy && !!question}>Ask</Button>
                </form>
              </>
            )}
            <p id={`${id}problem`} className="bora-hatch__problem" role="alert">{problem}</p>
          </div>
          <footer>{step > 0 ? <Button size="lg" variant="ghost" onClick={() => { setAnswer(""); go(step - 1); }}>Back</Button> : <span />}{step < 3 ? forward : <Button size="lg" loading={busy && !question} onClick={finish}>Let it work</Button>}</footer>
        </section>
        <section className="bora-hatch__world" aria-label="Your assistant">
          <svg className="bora-hatch__land" viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true"><path d="M0 92C120 20 260 34 360 76s170 22 240-26v210H0Z" /><path d="M0 164c150-60 270-34 380-6s160 6 220-22v124H0Z" /></svg>
          <div className="bora-hatch__sheets" aria-hidden="true">{sites.filter((site) => site.state !== "failed").slice(-5).map((site, i) => <span key={site.url} data-state={site.state} style={{ "--i": i } as CSSProperties}><b>{site.url[0].toUpperCase()}</b><svg viewBox="0 0 40 26"><path d="M3 4c11-1 22 1 34 0M3 13c12 1 20-1 30 0M3 22c8-1 13 1 19 0" /></svg></span>)}</div>
          <div className="bora-hatch__life" style={{ "--grown": born ? 0.62 + step * 0.13 : 0.5 } as CSSProperties}>
            {says && <div className="bora-hatch__says" role="status"><RewriteText>{says}</RewriteText></div>}
            <div className="bora-hatch__body" aria-hidden="true">
              {born ? <AgentMark name="new" character={character} hue={hue} status={busy || sites.some((site) => site.state === "reading") ? "running" : step === 3 && answer ? "success" : undefined} size={210} label={null} follow /> : <svg viewBox="0 0 100 100"><path d="M51 9c22 1 34 27 33 49-1 20-14 33-34 33S17 78 16 58C15 35 30 8 51 9Z" /><path d="M31 38c6-4 9 3 15 0M56 60c6-4 9 3 15 0M34 73c5-3 8 2 12 0" /></svg>}
            </div>
            <i aria-hidden="true" />
          </div>
          <p>{!born ? sites.some((site) => site.state === "reading") ? "Something moves in there" : "Not born yet" : step === 0 ? `It read ${pages} pages and opened its eyes` : step === 3 || name.trim() ? agent.name : `Knows ${pages} pages`}</p>
        </section>
      </div>
    </>
  );
}

const css = `
.bora-hatch {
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
:where(.dark, [data-theme="dark"]) .bora-hatch {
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
.bora-hatch { display: grid; grid-template-columns: minmax(0, 1fr); grid-auto-columns: minmax(0, 0.82fr); box-sizing: border-box; width: 100%; height: 100%; min-height: 720px; padding: 8px; background: var(--_surface); color: var(--_ink); font-size: 15px; line-height: 23px; text-align: start; container-type: inline-size; }
.bora-hatch :is(h1, p, ul, ol, fieldset) { margin: 0; padding: 0; border: 0; color: inherit; list-style: none; }
.bora-hatch li { margin: 0; }
.bora-hatch legend { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.bora-hatch__ask { display: flex; order: 1; flex-direction: column; box-sizing: border-box; min-width: 0; padding: 20px clamp(14px, 4cqw, 48px) 22px; }
.bora-hatch__ask > header { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 34px; }
.bora-hatch__ask > header strong { font-weight: 600; letter-spacing: -0.02em; }
.bora-hatch__ask ol { display: flex; gap: 5px; }
.bora-hatch__ask ol span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.bora-hatch__ask ol svg { display: block; width: 34px; height: 10px; fill: none; stroke: var(--_edge); stroke-linecap: round; stroke-width: 2.500; transition: stroke 420ms; }
.bora-hatch__ask ol li[data-done] svg { stroke: var(--_line); }
.bora-hatch__ask ol li[aria-current] svg { stroke: var(--_ink); }
.bora-hatch__card { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; width: 100%; max-width: 440px; margin: auto; padding: 34px 0; animation: bora-hatch-in 620ms var(--_ease); }
.bora-hatch h1 { outline: 0; font-size: clamp(32px, 4cqw, 50px); font-weight: 500; line-height: 1.05; letter-spacing: -0.05em; text-wrap: balance; }
.bora-hatch__card > p:not(.bora-hatch__problem) { margin-bottom: 14px; color: var(--_muted); text-wrap: pretty; }
.bora-hatch form { display: flex; align-items: center; gap: 6px; padding: 5px; border-radius: 22px 8px 22px 8px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_line), var(--_shadow); }
.bora-hatch form:focus-within { box-shadow: 0 0 0 2px var(--_focus); }
.bora-hatch form > input, .bora-hatch__card > input { box-sizing: border-box; flex: 1; min-width: 0; height: 42px; margin: 0; padding: 0 13px; border: 0; outline: 0; background: none; color: inherit; font: inherit; font-size: 16px; }
.bora-hatch__card > input { height: 50px; border-radius: 20px 7px 20px 7px; box-shadow: 0 0 0 1px var(--_line); }
.bora-hatch__card > input:focus-visible { box-shadow: 0 0 0 2px var(--_focus); }
.bora-hatch input::placeholder { color: var(--_muted); opacity: 1; }
.bora-hatch__sites { display: grid; gap: 6px; }
.bora-hatch__sites li { display: flex; align-items: center; gap: 10px; min-height: 42px; padding: 0 6px 0 15px; border-radius: 17px 6px 17px 6px; background: var(--_subtle); font-size: 14px; animation: bora-hatch-in 460ms var(--_ease); }
.bora-hatch__sites b { flex: 1; min-width: 0; overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bora-hatch__sites span { color: var(--_muted); font-size: 13px; }
.bora-hatch__sites li[data-state="known"] span { color: var(--_success); }
.bora-hatch__sites li[data-state="failed"] span { color: var(--_danger); }
.bora-hatch__sites button { display: grid; place-items: center; width: 32px; height: 32px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--_muted); cursor: pointer; }
.bora-hatch__sites button:focus-visible { outline: 2px solid var(--_focus); }
.bora-hatch__sites button svg { width: 15px; height: 15px; }
.bora-hatch__tones { display: grid; gap: 8px; }
.bora-hatch__tones label { display: flex; align-items: center; min-height: 52px; padding: 0 19px; border-radius: 21px 7px 21px 7px; background: var(--_subtle); cursor: pointer; transition: border-radius 420ms var(--_ease), background-color 220ms, color 220ms; }
.bora-hatch__tones label:has(:checked) { border-radius: 26px; background: var(--_primary); color: var(--_on-primary); }
.bora-hatch fieldset { min-width: 0; }
.bora-hatch fieldset input { position: absolute; width: 1px; height: 1px; opacity: 0; }
.bora-hatch fieldset label:has(:focus-visible) { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-hatch__bodies, .bora-hatch__hues { display: flex; flex-wrap: wrap; gap: 8px; }
.bora-hatch__bodies label { display: grid; flex: 1 1 64px; max-width: max(calc(25% - 6px), 64px); place-items: center; height: 84px; border-radius: 28px 10px 28px 10px; background: var(--_subtle); cursor: pointer; transition: box-shadow 260ms, border-radius 420ms var(--_ease); }
.bora-hatch__bodies label:has(:checked) { border-radius: 30px; background: var(--_surface); box-shadow: 0 0 0 2px var(--_ink); }
.bora-hatch__hues { margin-block: 6px 10px !important; }
.bora-hatch__hues label { --_dot: #3b7dd8; width: 34px; height: 34px; border-radius: 14px 5px 14px 5px; background: var(--_dot); cursor: pointer; transition: border-radius 420ms var(--_ease), box-shadow 220ms; }
.bora-hatch__hues label[data-hue="violet"] { --_dot: #7c5fd3; }
.bora-hatch__hues label[data-hue="teal"] { --_dot: #12a094; }
.bora-hatch__hues label[data-hue="pink"] { --_dot: #dd5f9c; }
.bora-hatch__hues label[data-hue="green"] { --_dot: #6ba035; }
.bora-hatch__hues label[data-hue="ink"] { --_dot: #55555c; }
.bora-hatch__hues label:has(:checked) { border-radius: 50%; box-shadow: 0 0 0 3px var(--_surface), 0 0 0 5px var(--_ink); }
.bora-hatch__problem { min-height: 21px; color: var(--_danger); font-size: 14px; line-height: 21px; }
.bora-hatch__ask > footer { display: flex; justify-content: space-between; width: 100%; max-width: 440px; margin: 0 auto; }
.bora-hatch__world { position: relative; display: grid; align-items: end; justify-items: center; min-width: 0; min-height: 330px; overflow: hidden; border-radius: 44px 14px 44px 14px; background: linear-gradient(#273a74, #7c7fb6 46%, #f0b9a5); transition: background-color 900ms; }
.bora-hatch__world::before { content: ""; position: absolute; inset: 0; background: linear-gradient(#7fb8ec, #c6e2f7 58%, #fdf0d3); opacity: 0; transition: opacity 1400ms var(--_ease); }
.bora-hatch[data-born] .bora-hatch__world::before { opacity: 1; }
.bora-hatch__land { position: absolute; inset: auto 0 0; width: 100%; height: 40%; }
.bora-hatch__land path { fill: #7fae95; transition: fill 1400ms; }
.bora-hatch__land path + path { fill: #568c78; }
.bora-hatch:not([data-born]) .bora-hatch__land path { fill: #56708a; }
.bora-hatch:not([data-born]) .bora-hatch__land path + path { fill: #3c5672; }
.bora-hatch__life { position: relative; display: grid; justify-items: center; width: 100%; padding-bottom: clamp(56px, 10cqw, 116px); }
.bora-hatch__body { width: 210px; height: 210px; margin-top: calc((var(--grown) - 1) * 210px); transform: scale(var(--grown)); transform-origin: 50% 100%; transition: transform 1100ms cubic-bezier(0.3, 1.500, 0.5, 1), margin-top 1100ms var(--_ease); }
.bora-hatch__body > svg { width: 100%; overflow: visible; fill: #fff7e4; stroke: #dcc9a0; stroke-linecap: round; stroke-width: 2.500; transform-origin: 50% 90%; animation: bora-hatch-rock 2.800s ease-in-out infinite; }
.bora-hatch__body > svg path + path { fill: none; }
.bora-hatch__body > .bora-mark { animation: bora-hatch-born 1100ms cubic-bezier(0.3, 1.700, 0.5, 1); }
.bora-hatch__life > i { width: calc(150px * var(--grown)); height: 12px; margin-top: -9px; border-radius: 50%; background: rgb(20 40 40 / 0.2); filter: blur(5px); }
.bora-hatch__says { position: relative; z-index: 1; box-sizing: border-box; width: max-content; max-width: min(calc(100% - 36px), 380px); margin-bottom: 18px; padding: 15px 20px; border-radius: 28px 28px 28px 8px; background: var(--_surface); box-shadow: var(--_shadow-float); animation: bora-hatch-in 520ms var(--_ease); }
.bora-hatch__world > p { position: absolute; right: 0; bottom: 20px; left: 0; color: #fff; font-size: 14px; font-weight: 500; text-align: center; text-shadow: 0 1px 8px rgb(20 50 45 / 0.6); }
.bora-hatch__sheets { position: absolute; inset: 0; }
.bora-hatch__sheets > span { position: absolute; top: calc(12% + mod(var(--i) * 17%, 34%)); left: calc(10% + var(--i) * 17%); display: grid; gap: 5px; width: 54px; padding: 10px 10px 12px; border-radius: 14px 5px 14px 5px; background: #fffdf6; color: #2b2b33; box-shadow: 0 14px 28px -12px rgb(10 20 50 / 0.5); font-size: 15px; line-height: 17px; }
.bora-hatch__sheets svg { width: 100%; fill: none; stroke: #b9b3a2; stroke-linecap: round; stroke-width: 2.500; }
.bora-hatch__sheets > span[data-state="reading"] { animation: bora-hatch-drift 2.200s ease-in-out infinite alternate; }
.bora-hatch__sheets > span[data-state="known"] { top: 78%; left: 50%; opacity: 0; transform: translateX(-50%) scale(0.2) rotate(40deg); transition: top 900ms cubic-bezier(0.6, 0, 0.7, 0.4), left 900ms var(--_ease), transform 900ms ease-in, opacity 300ms 680ms; }
@container (min-width: 860px) {
  .bora-hatch__ask, .bora-hatch__world { grid-row: 1; }
  .bora-hatch__ask { order: 0; }
  .bora-hatch > * { min-height: 0; }
}
@keyframes bora-hatch-in { from { opacity: 0; transform: translateY(14px); } }
@keyframes bora-hatch-rock { 0%, 62%, 100% { transform: rotate(0); } 70% { transform: rotate(-5deg); } 78% { transform: rotate(5deg); } 86% { transform: rotate(-3deg); } 94% { transform: rotate(2deg); } }
@keyframes bora-hatch-born { 0% { transform: scale(0.7, 0.4); } 55% { transform: scale(0.92, 1.14); } }
@keyframes bora-hatch-drift { from { transform: translateY(-8px) rotate(-7deg); } to { transform: translateY(9px) rotate(6deg); } }
@media (hover: hover) { .bora-hatch__tones label:hover { border-radius: 26px; } }
@media (prefers-reduced-motion: reduce) { .bora-hatch *, .bora-hatch__world::before { animation: none !important; transition: none !important; } }
`;
