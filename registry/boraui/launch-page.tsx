"use client";

import type { ReactNode } from "react";
import { AgentMark, agentCharacters, agentHues, type AgentCharacter, type AgentHue } from "./agent-mark";

export type LaunchPageProps = {
  brand: ReactNode;
  /** Words and agents in one sentence. The agents stand among the words. */
  headline: (string | { character: AgentCharacter; hue: AgentHue })[];
  description: ReactNode;
  /** Main link or button, repeated at the end. */
  action: ReactNode;
  links?: { label: string; href: string }[];
  /** Logos of the apps and models it works with, under the action. */
  logos?: { label: string; items: ReactNode[] };
  /** What it does, each with a live piece of the product. */
  stories: { title: string; text: string; agent: { character: AgentCharacter; hue: AgentHue }; demo: ReactNode }[];
  /** Last words before the action. */
  closing: string;
  footer?: ReactNode;
  className?: string;
};

/** A product page where the agents stand between the words and follow the visitor with their eyes. */
export function LaunchPage({ brand, headline, description, action, links, logos, stories, closing, footer, className }: LaunchPageProps) {
  const spoken = headline.filter((part) => typeof part === "string").join(" ").replace(/\s+/g, " ");
  return (
    <>
      <style href="bora-launch-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-launch ${className}` : "bora-launch"}>
        <header>
          <strong>{brand}</strong>
          {links && <nav aria-label="Product">{links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}</nav>}
        </header>
        <div className="bora-launch__hero">
          <h1 aria-label={spoken}>
            <span aria-hidden="true">
              {headline.map((part, index) => typeof part === "string" ? <span key={index}>{part} </span> : (
                <span key={index} className="bora-launch__cast" style={{ animationDelay: `${200 + index * 110}ms` }}><AgentMark name={part.character} {...part} size={64} label={null} follow /></span>
              ))}
            </span>
          </h1>
          <p>{description}</p>
          {action}
          {logos && <div className="bora-launch__logos"><span>{logos.label}</span><div>{logos.items.map((logo, index) => <span key={index}>{logo}</span>)}</div></div>}
        </div>
        <div className="bora-launch__stories">
          {stories.map((story) => (
            <section key={story.title} aria-label={story.title}>
              <div>
                <AgentMark name={story.title} {...story.agent} size={56} label={null} follow />
                <h2>{story.title}</h2>
                <p>{story.text}</p>
              </div>
              <div className="bora-launch__demo" data-hue={story.agent.hue}>{story.demo}</div>
            </section>
          ))}
        </div>
        <div className="bora-launch__end">
          <h2>{closing}</h2>
          {action}
          <div className="bora-launch__crowd" aria-hidden="true">
            {agentCharacters.map((character, index) => <span key={character}><AgentMark name={character} character={character} hue={agentHues[(index * 5 + (index > 5 ? 1 : 0)) % agentHues.length]} size={92} label={null} follow /></span>)}
          </div>
        </div>
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-launch {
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
:where(.dark, [data-theme="dark"]) .bora-launch {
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
.bora-launch { box-sizing: border-box; width: 100%; min-width: 0; overflow: clip; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; }
.bora-launch > header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 20px; padding: 22px clamp(20px, 5cqw, 56px); }
.bora-launch > header strong { font-weight: 600; letter-spacing: -0.02em; }
.bora-launch nav { display: flex; flex-wrap: wrap; gap: 4px; }
.bora-launch nav a { padding: 6px 12px; border-radius: 10px; color: var(--_muted); font-size: 14px; text-decoration: none; transition: color 200ms; }
.bora-launch a:focus-visible { outline: 2px solid var(--_focus); }
.bora-launch__hero { display: grid; justify-items: center; gap: 24px; padding: clamp(48px, 9cqw, 104px) clamp(20px, 5cqw, 56px) clamp(56px, 10cqw, 120px); text-align: center; }
.bora-launch h1 { max-width: 15em; margin: 0; font-size: clamp(36px, 8cqw, 82px); font-weight: 500; line-height: 1.12; letter-spacing: -0.055em; text-wrap: balance; }
.bora-launch__cast { display: inline-block; width: 0.98em; height: 0.8em; margin-inline-end: 0.16em; vertical-align: -0.06em; transform-origin: 50% 100%; animation: bora-launch-rise 900ms var(--_ease) both; transition: transform 500ms var(--_ease); }
.bora-launch__cast .bora-mark { width: 0.95em !important; height: 0.95em !important; margin-top: -0.15em; }
.bora-launch__hero p, .bora-launch section > div:not(.bora-launch__demo) > p { max-width: 33em; margin: 0; color: var(--_muted); text-wrap: pretty; }
.bora-launch__hero p { font-size: clamp(16px, 2cqw, 20px); line-height: 1.5; }
.bora-launch__logos { display: grid; justify-items: center; gap: 16px; margin-top: 34px; color: var(--_muted); font-size: 13px; }
.bora-launch__logos div { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.bora-launch__logos div span { display: grid; place-items: center; width: 54px; height: 54px; border-radius: 21px 8px 21px 8px; background: #fff; color: #18181b; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.06), 0 8px 20px -12px rgb(0 0 0 / 0.25); transition: transform 460ms var(--_ease), border-radius 460ms var(--_ease); }
.bora-launch__stories { display: grid; gap: clamp(56px, 9cqw, 112px); padding: 0 clamp(16px, 5cqw, 56px); }
.bora-launch__stories > section { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: 28px; }
.bora-launch section > div > h2, .bora-launch__end h2 { margin: 16px 0 10px; font-size: clamp(27px, 4cqw, 42px); font-weight: 500; line-height: 1.1; letter-spacing: -0.04em; text-wrap: balance; }
.bora-launch__demo { --_tint: #71717a; display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; min-width: 0; min-height: 380px; box-sizing: border-box; padding: clamp(14px, 4cqw, 40px); border-radius: 56px 16px 56px 16px; background: color-mix(in oklab, var(--_tint) 14%, var(--_surface)); }
.bora-launch__demo[data-hue="blue"] { --_tint: #3b7dd8; }
.bora-launch__demo[data-hue="violet"] { --_tint: #7c5fd3; }
.bora-launch__demo[data-hue="teal"] { --_tint: #12a094; }
.bora-launch__demo[data-hue="pink"] { --_tint: #dd5f9c; }
.bora-launch__demo[data-hue="green"] { --_tint: #6ba035; }
.bora-launch__end { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 26px; padding-top: clamp(80px, 13cqw, 160px); text-align: center; }
.bora-launch__end h2 { max-width: 14em; margin: 0; padding-inline: 20px; font-size: clamp(32px, 6cqw, 62px); letter-spacing: -0.05em; }
.bora-launch__crowd { display: flex; justify-content: center; width: 100%; height: 108px; margin-top: 40px; overflow: clip; overflow-clip-margin: 0; }
.bora-launch__crowd span { flex: none; width: 82px; transition: transform 600ms var(--_ease); }
.bora-launch__crowd span { transform: translateY(30px); }
.bora-launch__crowd span:nth-child(3n + 1) { transform: translateY(42px); }
.bora-launch__crowd span:nth-child(3n) { transform: translateY(22px); }
.bora-launch footer { padding: 22px clamp(20px, 5cqw, 56px); border-top: 1px solid var(--_edge); color: var(--_muted); font-size: 13px; }
@container (min-width: 820px) { .bora-launch__stories > section { grid-template-columns: minmax(0, 4fr) minmax(0, 6fr); gap: 56px; } .bora-launch__stories > section:nth-child(even) > :first-child { order: 1; } .bora-launch__stories > section:nth-child(even) { grid-template-columns: minmax(0, 6fr) minmax(0, 4fr); } }
@keyframes bora-launch-rise { 0% { opacity: 0; transform: translateY(0.3em) scale(0.8, 0.4); } 55% { opacity: 1; transform: translateY(-0.12em) scale(0.95, 1.1); } 100% { transform: none; } }
@media (hover: hover) { .bora-launch nav a:hover { color: var(--_ink); } .bora-launch__logos div span:hover { transform: translateY(-5px); border-radius: 27px; } .bora-launch__crowd span:hover { transform: translateY(6px); } .bora-launch__cast:hover { transform: translateY(-0.12em) rotate(-6deg); } }
@media (prefers-reduced-motion: reduce) { .bora-launch *, .bora-launch__cast { animation: none !important; transition: none !important; } }
`;
