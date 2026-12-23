"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AgentMark, type AgentCharacter, type AgentHue } from "./agent-mark";
import { SignIn, type SignInProps } from "./sign-in";

export type SignInPageProps = {
  brand: ReactNode;
  title: string;
  description?: ReactNode;
  /** Everything the Sign In block takes. */
  signIn: Omit<SignInProps, "className">;
  className?: string;
};

type Mood = "idle" | "reading" | "private" | "shown" | "sorry" | "glad";

const cast: { character: AgentCharacter; hue: AgentHue; size: number; x: number; y: number }[] = [
  { character: "peaks", hue: "violet", size: 28, x: 24, y: 27 },
  { character: "dome", hue: "green", size: 23, x: 51, y: 29 },
  { character: "crest", hue: "teal", size: 35, x: 3, y: -7 },
  { character: "sprout", hue: "pink", size: 25, x: 36, y: -5 },
  { character: "puff", hue: "blue", size: 40, x: 57, y: -12 },
];

/** Signing in with the team at the door. They read the email along with you and close their eyes for the password. */
export function SignInPage({ brand, title, description, signIn, className }: SignInPageProps) {
  const root = useRef<HTMLDivElement>(null);
  const [mood, setMood] = useState<Mood>("idle");
  const [caret, setCaret] = useState(0);

  // How it went stays on their faces until someone types again
  const rest = () => setMood((now) => (now === "sorry" || now === "glad" ? now : "idle"));
  // The type of the password field says whether it is on show
  const read = () => requestAnimationFrame(() => {
    const field = root.current?.querySelector<HTMLInputElement>('[name="password"]');
    const active = document.activeElement;
    if (!root.current?.contains(active)) return;
    if (field && (active === field || field.parentElement?.contains(active))) setMood(field.type === "password" ? "private" : "shown");
    else if (active instanceof HTMLInputElement) {
      setMood("reading");
      setCaret(Math.min(1, active.value.length / 26));
    } else rest();
  });

  const look: Partial<Record<Mood, [number, number]>> = { reading: [0.35 + caret * 0.65, 0.5], shown: [-1, -0.9], glad: [0.6, -0.5] };
  return (
    <>
      <style href="bora-sign-in-page" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-door ${className}` : "bora-door"} data-mood={mood} onFocus={read} onInput={read} onClick={read} onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && rest()}>
        <div className="bora-door__team">
          <strong>{brand}</strong>
          <div>
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </div>
          <div className="bora-door__cast" aria-hidden="true">
            {cast.map((one, index) => (
              <span key={one.character} style={{ "--size": one.size, "--x": one.x, "--y": one.y, "--at": index } as CSSProperties}>
                <AgentMark name={one.character} character={one.character} hue={one.hue} size={100} label={null} follow look={look[mood]} status={mood === "private" ? "queued" : mood === "sorry" ? "error" : undefined} />
              </span>
            ))}
          </div>
        </div>
        <div className="bora-door__form">
          <SignIn {...signIn} onSubmit={async (values) => {
            try {
              const message = await signIn.onSubmit(values);
              setMood(message ? "sorry" : "glad");
              return message;
            } catch (error) {
              setMood("sorry");
              throw error;
            }
          }} />
        </div>
      </div>
    </>
  );
}

const css = `
.bora-door {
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
:where(.dark, [data-theme="dark"]) .bora-door {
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
.bora-door { width: 100%; min-width: 0; min-height: 100%; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; display: grid; }
.bora-door :is(h1, p) { margin: 0; }
.bora-door__team { position: relative; display: flex; flex-direction: column; gap: 26px; min-width: 0; margin: 10px; padding: 24px 24px 0; border-radius: 52px 16px 52px 16px; overflow: clip; background: color-mix(in oklab, #4d8fd6 15%, var(--_surface)); }
.bora-door__team strong { font-size: 17px; font-weight: 600; letter-spacing: -0.02em; }
.bora-door h1 { max-width: 9em; font-size: clamp(34px, 5.4cqw, 68px); font-weight: 500; line-height: 1.04; letter-spacing: -0.055em; text-wrap: balance; }
.bora-door__team p { max-width: 24em; margin-top: 14px; color: color-mix(in oklab, var(--_ink) 72%, transparent); text-wrap: pretty; }
.bora-door__cast { position: relative; aspect-ratio: 2.6; margin: auto -24px 0; }
.bora-door__cast > span { position: absolute; bottom: calc(var(--y) * 1%); left: calc(var(--x) * 1%); width: calc(var(--size) * 1%); transform-origin: 50% 100%; animation: bora-door-arrive 900ms calc(var(--at) * 80ms) var(--_ease) backwards; transition: transform 700ms cubic-bezier(0.3, 1.5, 0.5, 1) calc(var(--at) * 35ms); }
.bora-door__cast > span .bora-mark[class] { display: block; width: 100% !important; height: auto !important; aspect-ratio: 1; opacity: 1; }
.bora-door[data-mood="reading"] .bora-door__cast > span { transform: rotate(4deg); }
.bora-door[data-mood="private"] .bora-door__cast > span { transform: scale(1.04, 0.9); }
.bora-door[data-mood="shown"] .bora-door__cast > span { transform: rotate(-6deg); }
.bora-door[data-mood="sorry"] .bora-door__cast > span { transform: scale(1.02, 0.94) rotate(-2deg); }
.bora-door[data-mood="glad"] .bora-door__cast > span { animation: bora-door-hop 700ms calc(var(--at) * 70ms) var(--_ease) 2; }
.bora-door__form { display: grid; place-items: center; min-width: 0; padding: 36px 20px; }
.bora-door__form .bora-signin { padding: 0; background: none; box-shadow: none; }
@container (min-width: 820px) { .bora-door__team { padding: 34px 44px 0; } .bora-door__cast { aspect-ratio: 1.9; margin-inline: -30px; } }
.bora-door { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr; }
@media (min-width: 820px) { .bora-door { grid-template-columns: minmax(0, 11fr) minmax(0, 9fr); grid-template-rows: minmax(0, 1fr); } }
@keyframes bora-door-arrive { from { opacity: 0; transform: translateY(60%) scaleY(0.6); } 60% { transform: translateY(-4%) scaleY(1.06); } }
@keyframes bora-door-hop { 0%, 100% { transform: none; } 20% { transform: scale(1.08, 0.86); } 55% { transform: translateY(-16%) scale(0.95, 1.08); } }
@media (prefers-reduced-motion: reduce) { .bora-door * { animation: none !important; transition: none !important; } }
`;
