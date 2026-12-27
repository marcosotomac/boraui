"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent, type PointerEvent as Press, type ReactNode } from "react";
import { feel } from "./touch-feel";
import { playSound } from "./ui-sound";

export type SignInSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  logo?: ReactNode;
  /** The accounts people already have. The first ones get more room. */
  providers?: { id: string; name: string; logo: ReactNode }[];
  onProvider?: (id: string) => void | Promise<void>;
  /** Leave it out to hide the passkey. */
  onPasskey?: () => void | Promise<void>;
  /** Sends the code. */
  onEmail: (email: string) => void | Promise<void>;
  /** Checks it. Reject with a reason to let them try again. */
  onCode: (code: string, email: string) => void | Promise<void>;
  /** How many figures the code has. */
  digits?: number;
  terms?: ReactNode;
  sound?: boolean;
};

type Step = "ways" | "email" | "code" | "key" | "done";
const DEPTH: Record<Step, number> = { ways: 0, email: 1, key: 1, code: 2, done: 3 };
const why = (error: unknown) => (error instanceof Error && error.message ? error.message : "It didn’t work. Try again.");

/** Signing in without leaving the page. One sheet that grows and shrinks with each step, takes the code as you type it, and goes away with a push. */
export function SignInSheet({ open, onOpenChange, title = "Come in", logo, providers = [], onProvider, onPasskey, onEmail, onCode, digits = 6, terms, sound = true }: SignInSheetProps) {
  const box = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>("ways");
  const [back, setBack] = useState(false);
  const [height, setHeight] = useState<number>();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState("");
  const [wrong, setWrong] = useState("");
  const [wait, setWait] = useState(0);
  const cells = useRef<HTMLInputElement>(null);
  const closing = useRef(false);

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const go = (next: Step) => { setBack(DEPTH[next] < DEPTH[step]); setWrong(""); setBusy(""); setStep(next); if (next === "code") setCode(""); };

  useEffect(() => {
    const el = box.current!;
    if (open && !el.open) {
      closing.current = false;
      setStep("ways"); setBack(false); setCode(""); setWrong(""); setBusy("");
      el.showModal();
      if (!calm()) sheet.current!.animate([{ transform: "translateY(calc(100% + 40px))" }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    } else if (!open && el.open && !closing.current) {
      closing.current = true;
      const end = () => { el.close(); el.removeAttribute("data-leaving"); closing.current = false; sheet.current!.style.transform = ""; };
      if (calm()) { end(); return; }
      el.setAttribute("data-leaving", "");
      sheet.current!.animate([{}, { transform: "translateY(calc(100% + 40px))" }], { duration: 320, easing: "cubic-bezier(0.5, 0, 0.8, 0.4)", fill: "forwards" }).finished.then((trip) => { end(); trip.cancel(); }, end);
    }
  }, [open]);
  useLayoutEffect(() => {
    const watch = new ResizeObserver(([entry]) => { const next = entry.borderBoxSize[0].blockSize; if (next) setHeight(next); });
    watch.observe(inner.current!);
    return () => watch.disconnect();
  }, [step]);
  // Each step hands the focus to what you need next
  useEffect(() => { if (box.current?.open) inner.current?.querySelector<HTMLElement>("input, [data-first]")?.focus({ preventScroll: true }); }, [step]);
  useEffect(() => { if (!wait) return; const next = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(next); }, [wait]);

  function finish() {
    feel("done");
    if (sound) void playSound("success", { volume: 0.35 });
    go("done");
    setTimeout(() => { if (box.current?.open) onOpenChange(false); }, 1700);
  }
  async function run(name: string, job: () => void | Promise<void> | undefined, then: () => void) {
    if (busy) return;
    feel("tap");
    setBusy(name);
    setWrong("");
    try { await job(); setBusy(""); then(); } catch (error) { setBusy(""); setWrong(why(error)); feel("wrong"); }
  }
  const sendMail = (event?: FormEvent) => { event?.preventDefault(); void run("email", () => onEmail(email.trim()), () => { setWait(30); go("code"); }); };
  async function check(value: string) {
    const next = value.replace(/\D/g, "").slice(0, digits);
    setCode(next);
    setWrong("");
    if (next.length > code.length) { feel("tick"); if (sound) void playSound("type", { volume: 0.2 }); }
    if (next.length < digits || busy) return;
    setBusy("code");
    try { await onCode(next, email.trim()); finish(); } catch (error) {
      setBusy("");
      setWrong(why(error));
      feel("wrong");
      if (!calm()) cells.current?.parentElement?.animate([0, -9, 7, -5, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420, easing: "ease-out" });
      setCode("");
      cells.current?.focus();
    }
  }
  function pull(event: Press<HTMLElement>) {
    if (event.button || (event.target as Element).closest("button, input, a")) return;
    const el = sheet.current!, grip = event.currentTarget, start = event.clientY, id = event.pointerId;
    let last = start, when = event.timeStamp, fast = 0;
    grip.setPointerCapture(id);
    const move = (next: PointerEvent) => {
      const y = next.clientY - start;
      fast = fast * 0.5 + ((next.clientY - last) / Math.max(1, next.timeStamp - when)) * 0.5;
      last = next.clientY; when = next.timeStamp;
      el.style.transform = `translateY(${y > 0 ? y : -(Math.abs(y) ** 0.7)}px)`;
    };
    const end = (next: PointerEvent) => {
      grip.removeEventListener("pointermove", move); grip.removeEventListener("pointerup", end); grip.removeEventListener("pointercancel", end);
      if (next.clientY - start > el.offsetHeight * 0.32 || fast > 0.6) { onOpenChange(false); return; }
      const from = el.style.transform;
      el.style.transform = "";
      if (from && !calm()) el.animate([{ transform: from }, { transform: "none" }], { duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    };
    grip.addEventListener("pointermove", move); grip.addEventListener("pointerup", end); grip.addEventListener("pointercancel", end);
  }

  const wide = providers.slice(0, 2), rest = providers.slice(2), spin = <i className="bora-comein__spin" aria-hidden="true" />;
  const head: Record<Step, [string, string]> = {
    ways: [title, ""], email: ["What is your email?", "We send you a code. There is no password to remember."], code: ["Write the code", `It went to ${email || "your email"}.`], key: ["Look at your device", "It asks for your face, your finger or your PIN."], done: ["You are in", ""],
  };
  return (
    <>
      <style href="bora-sign-in-sheet" precedence="default">
        {css}
      </style>
      <dialog ref={box} className="bora-comein" aria-label={title} onCancel={(event) => { event.preventDefault(); onOpenChange(false); }} onClick={(event) => { if (event.target === event.currentTarget) onOpenChange(false); }}>
        <div ref={sheet} className="bora-comein__sheet" style={{ height }} onPointerDown={pull}>
          <span className="bora-comein__grip" aria-hidden="true" />
          <span className="bora-comein__say" role="status">{step === "done" ? head.done[0] : ""}</span>
          {step !== "done" && <nav>{step !== "ways" ? <button type="button" aria-label="Back" onClick={() => go(step === "code" ? "email" : "ways")}><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M12 4.5 6.5 10l5.5 5.5" /></svg></button> : <span />}<button type="button" aria-label="Close" onClick={() => onOpenChange(false)}><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="m5.5 5.5 9 9m0-9-9 9" /></svg></button></nav>}
          <div ref={inner} key={step} className="bora-comein__step" data-back={back || undefined}>
            {step === "ways" && logo && <span className="bora-comein__logo" aria-hidden="true">{logo}</span>}
            {step === "key" && <span className="bora-comein__key" aria-hidden="true"><i /><i /><svg viewBox="0 0 48 48" width="48" height="48"><circle cx="18" cy="24" r="9" /><path d="M27 24h15v7M35 24v5" /><circle cx="16" cy="24" r="1.6" fill="currentColor" /></svg></span>}
            {step === "done" && <svg className="bora-comein__done" viewBox="0 0 72 72" width="72" height="72" aria-hidden="true"><circle cx="36" cy="36" r="33" pathLength="1" /><path d="m23 37.5 9 9L50 27" pathLength="1" /></svg>}
            <h2>{head[step][0]}</h2>{head[step][1] && <p>{head[step][1]}</p>}
            {step === "ways" && (
              <div className="bora-comein__ways">
                <button type="button" data-main="" data-first="" onClick={() => go("email")}><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="3.4" /><path d="m4.5 8 6 4.6a2.5 2.5 0 0 0 3 0L19.5 8" /></svg>Go on with email</button>
                {wide.length > 0 && <div>{wide.map((one) => <button key={one.id} type="button" onClick={() => void run(one.id, () => onProvider?.(one.id), finish)}><span aria-hidden="true">{busy === one.id ? spin : one.logo}</span>{one.name}</button>)}</div>}
                {(rest.length > 0 || onPasskey) && <div>{rest.map((one) => <button key={one.id} type="button" aria-label={one.name} onClick={() => void run(one.id, () => onProvider?.(one.id), finish)}><span aria-hidden="true">{busy === one.id ? spin : one.logo}</span></button>)}
                  {onPasskey && <button type="button" onClick={() => { go("key"); setTimeout(async () => { try { await onPasskey(); finish(); } catch (error) { go("ways"); setWrong(why(error)); feel("wrong"); } }, 500); }}><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><circle cx="8.5" cy="12" r="4.5" /><path d="M13 12h8v3.5M17.5 12v2.5" /></svg>Passkey</button>}</div>}
              </div>
            )}
            {step === "email" && (
              <form onSubmit={sendMail}><input type="email" required aria-label="Your email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => { setEmail(event.target.value); setWrong(""); }} /><button type="submit" data-main="" disabled={!!busy || !email.trim()}>{busy ? <>{spin}Sending it</> : "Send me the code"}</button></form>
            )}
            {step === "code" && (
              <><div className="bora-comein__code" data-busy={busy || undefined}>
                <input ref={cells} inputMode="numeric" autoComplete="one-time-code" aria-label={`The code, ${digits} figures`} aria-invalid={!!wrong || undefined} maxLength={digits} value={code} readOnly={!!busy} onChange={(event) => void check(event.target.value)}
                  onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => { if (event.key.startsWith("Arrow")) event.preventDefault(); }} onSelect={(event) => { const el = event.currentTarget; if (el.selectionStart !== el.value.length) el.setSelectionRange(el.value.length, el.value.length); }}
                  onPaste={(event: ClipboardEvent) => { event.preventDefault(); void check(event.clipboardData.getData("text")); }} />
                {Array.from({ length: digits }, (_, i) => <span key={i} aria-hidden="true" data-now={i === code.length || undefined} data-gap={digits === 6 && i === 3 ? "" : undefined}>{code[i] && <b>{code[i]}</b>}</span>)}
              </div>
              <button type="button" className="bora-comein__again" disabled={!!wait || !!busy} onClick={() => void run("again", () => onEmail(email.trim()), () => setWait(30))}>{wait ? `Send another in ${wait}` : "Send another one"}</button></>
            )}
            <p className="bora-comein__wrong" role="alert">{wrong}</p>
            {step === "ways" && terms && <small>{terms}</small>}
          </div>
        </div>
      </dialog>
    </>
  );
}

const css = `
.bora-comein {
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
:where(.dark, [data-theme="dark"]) .bora-comein {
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
.bora-comein { box-sizing: border-box; width: 100%; max-width: none; height: 100%; max-height: none; margin: 0; padding: 0; overflow: hidden; border: 0; background: none; color: var(--_ink); font-size: 1rem; line-height: 1.45; }
.bora-comein::backdrop { background: rgb(20 18 16 / 0.42); -webkit-backdrop-filter: blur(5px); backdrop-filter: blur(5px); animation: bora-comein-in 360ms; }
.bora-comein[data-leaving]::backdrop { opacity: 0; transition: opacity 300ms; }
.bora-comein button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.bora-comein__sheet { position: absolute; bottom: 14px; left: 0; right: 0; box-sizing: border-box; width: min(100% - 20px, 400px); max-height: calc(100dvh - 28px); margin: 0 auto; overflow: hidden auto; border-radius: 36px; background: var(--_surface); box-shadow: var(--_shadow-float); text-align: center; touch-action: none; transition: height 520ms cubic-bezier(0.22, 1, 0.36, 1); }
@media (min-width: 640px) and (min-height: 640px) { .bora-comein__sheet { bottom: 9vh; } }
.bora-comein__grip { position: absolute; top: 9px; left: 50%; z-index: 1; width: 38px; height: 5px; margin-left: -19px; border-radius: 3px; background: var(--_line); opacity: 0.45; }
.bora-comein__say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.bora-comein nav { position: absolute; inset: 18px 18px auto; z-index: 1; display: flex; justify-content: space-between; pointer-events: none; }
.bora-comein nav > button { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--_subtle); pointer-events: auto; transition: scale 260ms var(--_ease); }
.bora-comein nav > button:active { scale: 0.9; }
.bora-comein :is(nav, .bora-comein__ways) svg, .bora-comein__key > svg { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.bora-comein__step { box-sizing: border-box; padding: 68px 24px 24px; animation: bora-comein-next 520ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-comein__step[data-back] { animation-name: bora-comein-back; }
.bora-comein__logo { display: grid; justify-content: center; margin: -8px 0 16px; }
.bora-comein h2 { margin: 0; font-size: 1.55rem; font-weight: 550; letter-spacing: -0.03em; line-height: 1.2; text-wrap: balance; }
.bora-comein__step > p { margin: 7px auto 0; max-width: 30ch; color: var(--_muted); overflow-wrap: anywhere; }
.bora-comein__ways { display: grid; gap: 8px; margin-top: 26px; }
.bora-comein__ways > div { display: flex; gap: 8px; }
.bora-comein__ways button, .bora-comein form > button { display: flex; flex: 1; align-items: center; justify-content: center; gap: 10px; min-height: 54px; border-radius: 27px; background: var(--_subtle); font-weight: 500; transition: scale 280ms var(--_ease), background-color 200ms, opacity 240ms; }
.bora-comein__ways button:hover { background: color-mix(in srgb, var(--_ink) 9%, var(--_surface)); }
.bora-comein__ways button:active, .bora-comein form > button:active { scale: 0.97; }
.bora-comein :is(.bora-comein__ways, form) button[data-main] { background: var(--_primary); color: var(--_on-primary); }
.bora-comein__ways button > span { display: grid; place-items: center; min-width: 22px; }
.bora-comein form { display: grid; gap: 8px; margin-top: 24px; }
.bora-comein form > input { box-sizing: border-box; width: 100%; height: 56px; margin: 0; padding: 0 24px; border: 0; border-radius: 28px; outline: 0; background: var(--_subtle); color: inherit; font: inherit; font-size: 1.06rem; text-align: center; transition: box-shadow 260ms; }
.bora-comein form > input:focus { box-shadow: inset 0 0 0 1.5px var(--_line); }
.bora-comein form > input::placeholder { color: var(--_muted); }
.bora-comein form > button:disabled { opacity: 0.4; cursor: default; }
.bora-comein__code { position: relative; display: flex; justify-content: center; gap: 7px; margin-top: 26px; }
.bora-comein__code > input { position: absolute; inset: 0; z-index: 1; width: 100%; margin: 0; padding: 0; border: 0; outline: 0; background: none; color: transparent; font-size: 16px; caret-color: transparent; }
.bora-comein__code > input::selection { background: none; }
.bora-comein__code > span { display: grid; place-items: center; flex: 1; max-width: 48px; height: 60px; border-radius: 17px; background: var(--_subtle); font-size: 1.6rem; font-weight: 500; font-variant-numeric: tabular-nums; transition: box-shadow 220ms, translate 300ms var(--_ease); }
.bora-comein__code > span[data-gap] { margin-left: 9px; }
.bora-comein__code > input:focus ~ span[data-now] { box-shadow: inset 0 0 0 1.75px var(--_ink); translate: 0 -2px; }
.bora-comein__code b { font-weight: inherit; animation: bora-comein-figure 360ms cubic-bezier(0.3, 1.5, 0.5, 1); }
.bora-comein__code[data-busy] > span { animation: bora-comein-wave 1.1s infinite; }
.bora-comein__code[data-busy] > span:nth-child(3) { animation-delay: 90ms; } .bora-comein__code[data-busy] > span:nth-child(4) { animation-delay: 180ms; } .bora-comein__code[data-busy] > span:nth-child(5) { animation-delay: 270ms; } .bora-comein__code[data-busy] > span:nth-child(6) { animation-delay: 360ms; } .bora-comein__code[data-busy] > span:nth-child(7) { animation-delay: 450ms; }
.bora-comein .bora-comein__again { min-height: 44px; margin-top: 12px; padding: 0 14px; color: var(--_ink); font-size: 0.94rem; font-variant-numeric: tabular-nums; }
.bora-comein .bora-comein__again:disabled { color: var(--_muted); cursor: default; }
.bora-comein__step > .bora-comein__wrong { color: var(--_danger); font-size: 0.94rem; }
.bora-comein__wrong:empty { display: none; }
.bora-comein__wrong:not(:empty) { margin-top: 14px; }
.bora-comein__step > small { display: block; max-width: 38ch; margin: 18px auto 0; color: var(--_muted); font-size: 0.84rem; }
.bora-comein__key { position: relative; display: grid; place-items: center; width: 96px; height: 96px; margin: 6px auto 22px; border-radius: 50%; background: var(--_subtle); }
.bora-comein__key > i { position: absolute; inset: 0; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--_line); animation: bora-comein-call 2.2s infinite; }
.bora-comein__key > i + i { animation-delay: 1.1s; }
.bora-comein__done { display: block; margin: -14px auto 18px; fill: none; stroke: var(--_success); stroke-width: 3.6; stroke-linecap: round; stroke-linejoin: round; }
.bora-comein__done > * { stroke-dasharray: 1; animation: bora-comein-draw 680ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.bora-comein__done > path { animation-delay: 240ms; }
.bora-comein__spin { display: block; width: 18px; height: 18px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: bora-comein-turn 800ms linear infinite; }
.bora-comein button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
@keyframes bora-comein-in { from { opacity: 0; } }
@keyframes bora-comein-next { from { opacity: 0; filter: blur(8px); transform: translateX(46px); } }
@keyframes bora-comein-back { from { opacity: 0; filter: blur(8px); transform: translateX(-46px); } }
@keyframes bora-comein-figure { from { opacity: 0; transform: translateY(12px) scale(0.6); } }
@keyframes bora-comein-wave { 30% { translate: 0 -6px; } 60% { translate: 0 0; } }
@keyframes bora-comein-call { from { opacity: 0.8; transform: scale(1); } to { opacity: 0; transform: scale(1.65); } }
@keyframes bora-comein-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes bora-comein-turn { to { rotate: 360deg; } }
@media (prefers-reduced-motion: reduce) { .bora-comein *, .bora-comein::backdrop { transition: none !important; animation: none !important; } }
`;
