import type { CSSProperties, ReactNode } from "react";
import { AgentMark } from "./agent-mark";

export type FolderHue = "blue" | "violet" | "teal" | "pink" | "green" | "sand";

export type FolderNestProps = {
  name: string;
  /** How much it holds and who sees it: "5 files, shared". */
  detail: ReactNode;
  onOpen: () => void;
  /** Up to three things that look out of it: app logos, small images, previews. */
  peek?: ReactNode[];
  hue?: FolderHue;
  /** The agent working inside right now. */
  agent?: string;
  className?: string;
};

/** A folder that shows what it keeps. Come closer and the papers look out to see who it is. */
export function FolderNest({ name, detail, onOpen, peek = [], hue = "blue", agent, className }: FolderNestProps) {
  return (
    <>
      <style href="bora-folder-nest" precedence="default">
        {css}
      </style>
      <button type="button" className={className ? `bora-nest ${className}` : "bora-nest"} data-hue={hue} onClick={onOpen}>
        <span className="bora-nest__folder" aria-hidden="true">
          <svg viewBox="0 0 200 140" preserveAspectRatio="none"><path d="M0 34C0 14 8 6 26 6h40c18 0 20 18 40 18h72c15 0 22 8 22 24v78c0 9-5 14-14 14H14c-9 0-14-5-14-14Z" /></svg>
          {peek.slice(0, 3).map((item, i) => <span key={i} className="bora-nest__paper" style={{ "--i": i, "--n": Math.min(3, peek.length) } as CSSProperties}>{item}</span>)}
          <span className="bora-nest__front">{agent && <AgentMark name={agent} status="running" size={38} label={null} />}</span>
        </span>
        <b>{name}</b>
        <small>{agent ? `${agent} is working here` : detail}</small>
      </button>
    </>
  );
}

const css = `
.bora-nest {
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
:where(.dark, [data-theme="dark"]) .bora-nest {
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
.bora-nest { --_tint: #3b7dd8; display: grid; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; padding: 0 0 4px; border: 0; border-radius: 26px 10px 14px 14px; background: none; color: var(--_ink); font: inherit; font-size: 14px; line-height: 20px; text-align: start; cursor: pointer; }
.bora-nest[data-hue="violet"] { --_tint: #7c5fd3; }
.bora-nest[data-hue="teal"] { --_tint: #12a094; }
.bora-nest[data-hue="pink"] { --_tint: #dd5f9c; }
.bora-nest[data-hue="green"] { --_tint: #6ba035; }
.bora-nest[data-hue="sand"] { --_tint: #c08a3e; }
.bora-nest:focus-visible { outline: 2px solid var(--_focus); outline-offset: 5px; }
.bora-nest__folder { position: relative; display: block; height: 128px; margin-bottom: 11px; perspective: 620px; }
.bora-nest__folder > svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: color-mix(in oklab, var(--_tint) 52%, var(--_surface)); }
.bora-nest__paper { position: absolute; bottom: 37px; left: calc(50% + (var(--i) - (var(--n) - 1) / 2) * 27%); display: grid; place-items: start center; box-sizing: border-box; width: 58px; height: 68px; margin-left: -29px; padding-top: 11px; border-radius: 15px 5px 0 0; background: #fff; color: #18181b; box-shadow: 0 1px 6px rgb(0 0 0 / 0.12); rotate: calc((var(--i) - (var(--n) - 1) / 2) * 5deg); transition: transform 520ms cubic-bezier(0.3, 1.500, 0.5, 1) calc(var(--i) * 35ms); }
.bora-nest__front { position: absolute; inset: 42% 0 0; display: flex; align-items: end; justify-content: end; padding: 9px 12px; border-radius: 8px 8px 14px 14px; background: color-mix(in oklab, var(--_tint) 30%, var(--_surface)); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.35); transform-origin: 50% 100%; transition: transform 520ms var(--_ease); }
.bora-nest b, .bora-nest small { overflow: hidden; padding-inline: 4px; text-overflow: ellipsis; white-space: nowrap; }
.bora-nest b { font-weight: 550; letter-spacing: -0.012em; }
.bora-nest small { color: var(--_muted); font-size: 13px; }
.bora-nest:focus-visible .bora-nest__paper { transform: translateY(-21px); }
.bora-nest:is(:focus-visible, :active) .bora-nest__front { transform: rotateX(-24deg); }
@media (hover: hover) { .bora-nest:hover .bora-nest__paper { transform: translateY(-21px); } .bora-nest:hover .bora-nest__front { transform: rotateX(-24deg); } }
@media (prefers-reduced-motion: reduce) { .bora-nest * { transition: none !important; } }
`;
