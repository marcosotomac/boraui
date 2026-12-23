"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { Status } from "./status-icon";

/** Twelve characters drawn by hand on a 32-unit grid, and where each one has its eyes. */
const characters = {
  sail: ["M14 4h13a1.5 1.5 0 0 1 1.5 1.5V18A10.5 10.5 0 0 1 18 28.5H5A1.5 1.5 0 0 1 3.5 27V14.5A10.5 10.5 0 0 1 14 4Z", 16, 15.5],
  puff: ["M8.5 27a6 6 0 0 1-2-11.7 9.3 9.3 0 0 1 17.7-3A7.5 7.5 0 0 1 23 27Z", 15, 18],
  drop: ["M18 2.5c-.5 5.5 9 8.5 9 16.5 0 6-4.8 10-11 10S5 25 5 19C5 11 15.5 10.5 18 2.5Z", 16, 19],
  crest: ["M4 28.5V17C4 8.5 10.5 3.5 18 3.5c6 0 10.5 3.8 10.5 8 0 3-3 4.5-5.2 3 .7 5.5 2.2 9.5 4.7 14Z", 13.5, 14.5],
  kite: ["M14 4c1.2-1.2 2.8-1.2 4 0l9.5 9.3c1 1 1 2.300.2 3.4L18.2 28c-1.2 1.4-3.2 1.4-4.4 0L4.3 16.7c-.9-1.1-.8-2.400.2-3.4Z", 16, 15],
  pebble: ["M4 19.5C3 11.5 9.5 6 17 6s12.5 5 11.5 12.5-6.5 9.5-12.5 9.5S5 27 4 19.5Z", 17, 16.5],
  peaks: ["M3.5 25C4.5 16 6.5 8 10.5 8c3.5 0 4 4.5 6 4.5S19.5 5 23 5c4 0 5 10.5 5.5 20 .1 2-1.2 3.5-3.2 3.5H6.7c-2 0-3.4-1.5-3.2-3.5Z", 16, 19],
  clover: ["M16 6.5A6.3 6.3 0 0 1 25.8 12a6.3 6.3 0 0 1-.3 10.3A6.3 6.3 0 0 1 16 26a6.3 6.3 0 0 1-9.5-3.7A6.3 6.3 0 0 1 6.2 12 6.3 6.3 0 0 1 16 6.5Z", 16, 16],
  dome: ["M3 21.5C3 13 9 7 16 7s13 6 13 14.5c0 3.5-2 5.5-5.5 5.5h-15C5 27 3 25 3 21.5Z", 16, 18],
  reed: ["M10 28.5C5.5 21.5 5.5 12 10 6.5c4-5 12.5-3.5 14.5 2.5 2 6.5 1 13.5-1 19.5Z", 15.5, 13],
  sprout: ["M15 10c.3-3.7-1.8-6-5.5-6.2C15 1 18.8 3.5 19 8.2c6 .5 9.5 5 9.5 10.3 0 6-5.2 10-12.5 10S3.5 24.5 3.5 18.5C3.5 13 8 10 15 10Z", 16, 18],
  curl: ["M27 27.5c-6 2-15 1.5-19.5-3C2 19 3.5 9.5 10.5 6c6-3 14-1 15.5 4.5 1 4-3 6.5-6 4.5 0 5 2.5 9.5 7 12.5Z", 13.5, 14.5],
} satisfies Record<string, [path: string, eyesX: number, eyesY: number]>;

export type AgentCharacter = keyof typeof characters;
export const agentCharacters = Object.keys(characters) as AgentCharacter[];
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";
export const agentHues: AgentHue[] = ["blue", "violet", "teal", "pink", "green", "ink"];

export type AgentMarkProps = {
  /** The same name always gets the same character. */
  name: string;
  /** Changes its expression: it looks around while running and closes its eyes while queued. */
  status?: Status;
  /** Side in pixels. */
  size?: number;
  /** Choose the character yourself instead of letting the name decide. */
  character?: AgentCharacter;
  /** Choose the color yourself instead of letting the name decide. */
  hue?: AgentHue;
  /** The eyes follow the pointer. For large, friendly moments, not for lists. */
  follow?: boolean;
  /** Where it looks, from -1 to 1: [right, down]. Wins over follow. */
  look?: [x: number, y: number];
  /** Defaults to the name. Pass null when the name is written beside it. */
  label?: string | null;
  className?: string;
};

/** An agent's face: a small wind creature that looks the way the agent feels. */
export function AgentMark({ name, status, size = 32, character, hue, follow, look, label = name, className }: AgentMarkProps) {
  const root = useRef<HTMLSpanElement>(null);
  const tracking = follow && !look;
  useEffect(() => {
    if (!tracking) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = root.current?.getBoundingClientRect();
        if (!box) return;
        const x = event.clientX - box.x - box.width / 2;
        const y = event.clientY - box.y - box.height / 2;
        const far = Math.max(160, Math.hypot(x, y));
        root.current!.style.setProperty("--look-x", String(x / far));
        root.current!.style.setProperty("--look-y", String(y / far));
      });
    };
    addEventListener("pointermove", onMove, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener("pointermove", onMove); };
  }, [tracking]);
  let sum = 7;
  for (const letter of name.trim().toLowerCase()) sum = Math.imul(sum ^ letter.codePointAt(0)!, 12427) >>> 0;
  sum = (sum ^ (sum >>> 15)) >>> 0;
  const [body, x, y] = characters[character ?? agentCharacters[sum % agentCharacters.length]];
  const eyes = EYES[status ?? "success"];
  return (
    <>
      <style href="bora-agent-mark" precedence="default">
        {css}
      </style>
      <span className={className ? `bora-mark ${className}` : "bora-mark"} ref={root} style={{ width: size, height: size, ...(look && { "--look-x": look[0], "--look-y": look[1] }) } as CSSProperties} data-hue={hue ?? agentHues[Math.floor(sum / 12) % agentHues.length]} data-status={status} role={label ? "img" : undefined} aria-label={label ?? undefined} aria-hidden={label ? undefined : true}>
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path className="bora-mark__body" d={body} />
          <g transform={`translate(${x} ${y})`}>
            <g className="bora-mark__eyes">
              {eyes ? <path d={eyes} /> : <><ellipse cx="-4" rx="1.8" ry="2.6" /><ellipse cx="4" rx="1.8" ry="2.6" /></>}
            </g>
          </g>
        </svg>
      </span>
    </>
  );
}

/** Open eyes unless the state asks for another look. */
const EYES: Partial<Record<Status, string>> = {
  queued: "M-6 .5c1.2 1.3 2.8 1.3 4 0M2 .5c1.2 1.3 2.8 1.3 4 0",
  skipped: "M-6 .5c1.2 1.3 2.8 1.3 4 0M2 .5c1.2 1.3 2.8 1.3 4 0",
  error: "M-6 .8l4-2.2M6 .8l-4-2.2",
};

const css = `
.bora-mark {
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
:where(.dark, [data-theme="dark"]) .bora-mark {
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
.bora-mark { --_hue: #3f3f46; display: inline-block; flex: none; }
.bora-mark[data-hue="blue"] { --_hue: #3b7dd8; }
.bora-mark[data-hue="violet"] { --_hue: #7c5fd3; }
.bora-mark[data-hue="teal"] { --_hue: #12897f; }
.bora-mark[data-hue="pink"] { --_hue: #c9568f; }
.bora-mark[data-hue="green"] { --_hue: #55852b; }
:where(.dark, [data-theme="dark"]) .bora-mark { --_hue: #d4d4d8; }
:where(.dark, [data-theme="dark"]) .bora-mark[data-hue="blue"] { --_hue: #7db0f5; }
:where(.dark, [data-theme="dark"]) .bora-mark[data-hue="violet"] { --_hue: #ab96f0; }
:where(.dark, [data-theme="dark"]) .bora-mark[data-hue="teal"] { --_hue: #4dc4b6; }
:where(.dark, [data-theme="dark"]) .bora-mark[data-hue="pink"] { --_hue: #ee92bd; }
:where(.dark, [data-theme="dark"]) .bora-mark[data-hue="green"] { --_hue: #a3cf72; }
.bora-mark svg { display: block; width: 100%; height: 100%; overflow: visible; }
.bora-mark__body { fill: var(--_hue); transform-origin: 16px 28px; transition: fill 300ms; }
.bora-mark__eyes { fill: var(--_surface); translate: calc(var(--look-x, 0) * 2.6px) calc(var(--look-y, 0) * 2.4px); transition: translate 260ms var(--_ease); }
.bora-mark__eyes path { fill: none; stroke: var(--_surface); stroke-width: 1.8; stroke-linecap: round; }
.bora-mark[data-status="queued"], .bora-mark[data-status="skipped"] { opacity: 0.55; }
.bora-mark[data-status="waiting"] .bora-mark__eyes { transform: translateY(-2.5px); animation: bora-mark-ask 2.8s var(--_ease) infinite; }
.bora-mark[data-status="running"] .bora-mark__body { animation: bora-mark-sway 2.4s ease-in-out infinite; }
.bora-mark[data-status="running"] .bora-mark__eyes { animation: bora-mark-look 4.8s ease-in-out infinite; }
@keyframes bora-mark-sway { 0%, 100% { transform: skewX(-3deg); } 50% { transform: skewX(4deg) scaleY(0.97); } }
@keyframes bora-mark-look {
  0%, 18% { transform: translateX(-1.8px); }
  26%, 44% { transform: translate(1.8px, 0.8px); }
  50% { transform: translate(1.8px, 0.8px) scaleY(0.1); }
  56%, 74% { transform: translate(1.8px, 0.8px); }
  84%, 100% { transform: translateX(-1.8px); }
}
@keyframes bora-mark-ask { 0%, 60%, 100% { transform: translateY(-2.5px); } 66% { transform: translateY(-2.5px) scaleY(0.1); } 72% { transform: translateY(-2.5px); } }
@media (prefers-reduced-motion: reduce) { .bora-mark .bora-mark__body, .bora-mark .bora-mark__eyes { animation: none; transition: none; } }
`;
