import type { ReactNode } from "react";
import { AgentMark } from "./agent-mark";

export type StoryStep = {
  /** "02:10" */
  time: string;
  agent: string;
  title: string;
  detail?: string;
  /** Logo of the app where it happened. */
  logo?: ReactNode;
};

export type StoryPageProps = {
  /** A Site Header. */
  header?: ReactNode;
  /** Name or logo of the customer. */
  customer: ReactNode;
  title: string;
  intro: ReactNode;
  /** A picture beside the title: a photo or an illustration. */
  art?: ReactNode;
  /** Two to four results, measured. */
  facts: { value: string; label: string }[];
  /** One piece of work followed from start to end, three to five steps. */
  journey?: { title: string; steps: StoryStep[] };
  chapters: { title: string; body: ReactNode }[];
  quote?: { text: string; name: string; role: string; photo?: ReactNode };
  /** What to read or do next. */
  action?: ReactNode;
  footer?: ReactNode;
  className?: string;
};

/** A customer's story, with one piece of their work carried along by the agents who did it. */
export function StoryPage({ header, customer, title, intro, art, facts, journey, chapters, quote, action, footer, className }: StoryPageProps) {
  return (
    <>
      <style href="bora-story-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-story ${className}` : "bora-story"}>
        {header}
        <div className="bora-story__hero" data-art={art ? true : undefined}>
          <div>
            <p className="bora-story__customer">{customer}</p>
            <h1>{title}</h1>
            <p className="bora-story__intro">{intro}</p>
          </div>
          {art && <div className="bora-story__art">{art}</div>}
        </div>
        <dl>
          {facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
        </dl>
        {journey && (
          <section className="bora-story__journey" aria-label={journey.title}>
            <h2>{journey.title}</h2>
            <ol>
              {journey.steps.map((step, index) => (
                <li key={index}>
                  <div className="bora-story__path" aria-hidden="true">
                    <svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 20C16 2 34 2 50 20S84 38 100 20" /></svg>
                    <AgentMark name={step.agent} size={58} label={null} follow />
                  </div>
                  <div>
                    <p className="bora-story__time"><time>{step.time}</time> {step.agent}{step.logo}</p>
                    <h3>{step.title}</h3>
                    {step.detail && <p>{step.detail}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
        <div className="bora-story__chapters">
          {chapters.map((chapter) => <section key={chapter.title} aria-label={chapter.title}><h2>{chapter.title}</h2><div>{chapter.body}</div></section>)}
        </div>
        {quote && (
          <figure>
            <blockquote>{quote.text}</blockquote>
            <figcaption>{quote.photo}<span><b>{quote.name}</b> {quote.role}</span></figcaption>
          </figure>
        )}
        {action && <div className="bora-story__end">{action}</div>}
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-story {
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
:where(.dark, [data-theme="dark"]) .bora-story {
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
.bora-story { box-sizing: border-box; width: 100%; min-width: 0; overflow: clip; background: var(--_surface); color: var(--_ink); font-size: 17px; line-height: 28px; text-align: start; container-type: inline-size; }
.bora-story :is(p, h1, h2, h3, ol, dl, dd, figure, blockquote) { margin: 0; padding: 0; list-style: none; }
.bora-story > :is(.bora-story__hero, dl, .bora-story__chapters, figure, .bora-story__end) { width: min(100% - 40px, 1160px); margin-inline: auto; }
.bora-story__hero { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: 32px; padding-top: clamp(24px, 3cqw, 40px); }
.bora-story__customer { display: flex; align-items: center; gap: 10px; font-weight: 500; }
.bora-story h1 { margin-top: 18px; font-size: clamp(36px, 5.6cqw, 72px); font-weight: 500; line-height: 1.04; letter-spacing: -0.055em; text-wrap: balance; }
.bora-story__intro { max-width: 32em; margin-top: 20px !important; color: var(--_muted); font-size: clamp(17px, 1.6cqw, 19px); text-wrap: pretty; }
.bora-story__art { display: grid; grid-template-columns: minmax(0, 1fr); min-width: 0; overflow: clip; border-radius: 64px 18px 64px 18px; background: var(--_subtle); }
.bora-story dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 20px 32px; margin-top: clamp(36px, 5cqw, 64px); }
.bora-story dl div { display: flex; flex-direction: column-reverse; justify-content: flex-end; gap: 4px; }
.bora-story dd { font-size: clamp(38px, 5.4cqw, 66px); font-weight: 500; line-height: 1.05; letter-spacing: -0.06em; font-variant-numeric: tabular-nums; }
.bora-story dt { max-width: 15em; color: var(--_muted); font-size: 15px; line-height: 22px; }
.bora-story__journey { box-sizing: border-box; width: min(100% - 20px, 1240px); margin: clamp(56px, 7cqw, 96px) auto 0; padding: clamp(32px, 4.4cqw, 56px) 0 clamp(20px, 4.4cqw, 56px); overflow: clip; border-radius: 64px 18px 64px 18px; background: #17233a; color: #eef3fb; }
.bora-story__journey h2 { padding-inline: clamp(24px, 3.4cqw, 40px); }
.bora-story h2 { font-size: clamp(26px, 3.4cqw, 40px); font-weight: 500; line-height: 1.12; letter-spacing: -0.04em; text-wrap: balance; }
.bora-story__journey ol { display: grid; margin-top: 30px; padding-inline: 24px; }
.bora-story__journey li { display: grid; grid-template-columns: 58px minmax(0, 1fr); gap: 18px; padding-bottom: 28px; }
.bora-story__path svg { display: none; }
.bora-story__path .bora-mark[data-hue] { --_surface: #17233a; }
.bora-story__path .bora-mark[data-hue="blue"] { --_hue: #7db0f5; }
.bora-story__path .bora-mark[data-hue="violet"] { --_hue: #ab96f0; }
.bora-story__path .bora-mark[data-hue="teal"] { --_hue: #4dc4b6; }
.bora-story__path .bora-mark[data-hue="pink"] { --_hue: #ee92bd; }
.bora-story__path .bora-mark[data-hue="green"] { --_hue: #a3cf72; }
.bora-story__path .bora-mark[data-hue="ink"] { --_hue: #d4d4d8; }
.bora-story__time { display: flex; align-items: center; gap: 8px; color: #b3c1d8; font-size: 14px; line-height: 22px; }
.bora-story__time time { color: #eef3fb; font-variant-numeric: tabular-nums; }
.bora-story h3 { margin-top: 4px; font-size: 19px; font-weight: 500; line-height: 25px; letter-spacing: -0.02em; text-wrap: balance; }
.bora-story h3 + p { margin-top: 6px; color: #b3c1d8; font-size: 15px; line-height: 23px; }
.bora-story__chapters { display: grid; gap: clamp(40px, 5cqw, 64px); margin-top: clamp(56px, 7cqw, 96px); }
.bora-story__chapters > section { display: grid; gap: 14px; }
.bora-story__chapters > section > div { display: grid; gap: 18px; max-width: 36em; color: color-mix(in oklab, var(--_ink) 80%, transparent); text-wrap: pretty; }
.bora-story figure { margin-top: clamp(56px, 8cqw, 104px); }
.bora-story blockquote { max-width: 20em; font-size: clamp(28px, 4.6cqw, 56px); font-weight: 500; line-height: 1.12; letter-spacing: -0.045em; text-wrap: balance; }
.bora-story figcaption { display: flex; align-items: center; gap: 14px; margin-top: 24px; color: var(--_muted); font-size: 15px; line-height: 21px; }
.bora-story figcaption b { display: block; color: var(--_ink); font-weight: 500; }
.bora-story__end { margin-top: clamp(48px, 6cqw, 80px); }
.bora-story footer { margin-top: clamp(56px, 7cqw, 96px); padding: 22px clamp(20px, 5cqw, 56px); border-top: 1px solid var(--_edge); color: var(--_muted); font-size: 13px; line-height: 20px; }
@container (min-width: 820px) {
  .bora-story__hero[data-art] { grid-template-columns: minmax(0, 11fr) minmax(0, 10fr); gap: 56px; }
  .bora-story__chapters > section { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 40px; }
  .bora-story__journey ol { grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); padding-inline: 0; }
  .bora-story__journey li { display: block; padding: 0; }
  .bora-story__journey li > div:last-child { padding-inline: clamp(24px, 3.4cqw, 40px) 0; }
  .bora-story__path { position: relative; height: 108px; margin-bottom: 18px; }
  .bora-story__path svg { position: absolute; bottom: 0; display: block; width: 100%; height: 44px; fill: none; stroke: #6d83a8; stroke-width: 1.6; }
  .bora-story__path svg path { vector-effect: non-scaling-stroke; }
  .bora-story__path .bora-mark { position: absolute; bottom: 32px; left: clamp(24px, 3.4cqw, 40px); animation: bora-story-ride 5s ease-in-out infinite; }
  .bora-story__journey li:nth-child(even) .bora-mark { animation-delay: -2.2s; }
}
@keyframes bora-story-ride { 0%, 100% { transform: rotate(-5deg); } 50% { transform: translateY(-7px) rotate(4deg); } }
@media (prefers-reduced-motion: reduce) { .bora-story__path .bora-mark { animation: none !important; } }
`;
