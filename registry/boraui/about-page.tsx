"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";

export type AboutPageProps = {
  header?: ReactNode;
  title: string;
  description?: ReactNode;
  /** Four to seven people. Each one is a coin with a face and a back. */
  people: { id: string; name: string; role: string; face: ReactNode; back: string }[];
  /** The years that mattered. A coin rolls from one to the next. */
  years: { year: string; title: string; text: string }[];
  /** A few numbers that are true. */
  numbers?: { value: string; label: string }[];
  footer?: ReactNode;
  className?: string;
};

const metals = [["#dfa646", "#9a6716"], ["#a9b8c6", "#5f7183"], ["#c58a5c", "#7f4c26"]];

/** A company told with coins: the people roll in, turn around and take you through the years. */
export function AboutPage({ header, title, description, people, years, numbers = [], footer, className }: AboutPageProps) {
  const id = useId();
  const [turned, setTurned] = useState<string>();
  const [at, setAt] = useState(years.length - 1);
  const last = Math.max(1, years.length - 1);

  return (
    <>
      <style href="bora-about-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-about ${className}` : "bora-about"}>
        {header}
        <ul className="bora-about__coins" aria-label="The team">
          {people.map((one, index) => {
            const [metal, edge] = metals[index % metals.length];
            return (
              <li key={one.id} style={{ "--metal": metal, "--rim": edge, "--i": index, "--from": people.length - index } as CSSProperties}>
                <button type="button" aria-pressed={turned === one.id} aria-label={`${one.name}: ${one.back}`} onClick={() => setTurned(turned === one.id ? undefined : one.id)}>
                  <span aria-hidden="true"><span>{one.face}</span><span>{one.back}</span></span>
                </button>
                <strong>{one.name}</strong>
                <small>{one.role}</small>
              </li>
            );
          })}
        </ul>
        <div className="bora-about__intro">
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {numbers.length > 0 && <dl>{numbers.map((one) => <div key={one.label}><dt>{one.label}</dt><dd>{one.value}</dd></div>)}</dl>}
        <section className="bora-about__years" aria-label="Our years" style={{ "--at": at / last, "--turn": `${at * 360}deg` } as CSSProperties}>
          <div key={at} className="bora-about__story"><h2>{years[at]?.title}</h2><p>{years[at]?.text}</p></div>
          <fieldset>
            <legend>Choose a year</legend>
            <span className="bora-about__roll" aria-hidden="true"><i /></span>
            {years.map((one, index) => <label key={one.year} style={{ "--x": index / last } as CSSProperties}><input type="radio" name={id} checked={index === at} onChange={() => setAt(index)} />{one.year}</label>)}
          </fieldset>
        </section>
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-about {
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
:where(.dark, [data-theme="dark"]) .bora-about {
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
.bora-about { display: flex; flex-direction: column; box-sizing: border-box; width: 100%; min-width: 0; min-height: 100%; overflow: clip; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; }
.bora-about :is(h1, h2, p, dl, dd) { margin: 0; }
.bora-about__coins { display: flex; flex-wrap: wrap; justify-content: center; gap: 26px clamp(14px, 3cqw, 40px); margin: 10px 10px 0; padding: 46px 20px 34px; border-radius: 52px 16px 52px 16px; overflow: clip; background: #22303c; color: #fff; list-style: none; }
.bora-about__coins li { display: grid; justify-items: center; text-align: center; line-height: 21px; }
.bora-about__coins button { width: clamp(104px, 12cqw, 158px); aspect-ratio: 1; margin: 0 0 16px; padding: 0; border: 0; border-radius: 50%; background: none; color: #17222c; font: inherit; cursor: pointer; perspective: 800px; animation: bora-about-roll 1700ms calc(var(--from) * 90ms) cubic-bezier(0.2, 0.75, 0.25, 1) backwards; }
.bora-about__coins button > span { position: relative; display: block; height: 100%; transform-style: preserve-3d; transition: transform 1000ms cubic-bezier(0.3, 1.25, 0.4, 1); }
.bora-about__coins button > span > span { position: absolute; inset: 0; display: grid; place-items: center; box-sizing: border-box; padding: 18%; border-radius: 50%; background: radial-gradient(circle closest-side, var(--metal) 0 84%, var(--rim) 85% 87%, #0000 88%), repeating-conic-gradient(var(--rim) 0 1.500deg, #0000 1.500deg 6deg), var(--metal); backface-visibility: hidden; }
.bora-about__coins button > span > span:first-child > * { width: 100% !important; height: auto !important; }
.bora-about__coins button > span > span:last-child { padding: 15%; font-size: clamp(11.5px, 1.1cqw, 14px); font-weight: 550; line-height: 1.25; transform: rotateY(180deg); }
.bora-about__coins button[aria-pressed="true"] > span { transform: rotateY(180deg); }
.bora-about__coins button:focus-visible { outline: 3px solid #f0b04f; outline-offset: 5px; }
.bora-about__coins strong { font-weight: 550; letter-spacing: -0.02em; }
.bora-about__coins small { color: #c9d4de; font-size: 13.5px; }
.bora-about__intro { display: grid; gap: 16px; padding: 50px clamp(20px, 5cqw, 64px) 34px; }
.bora-about h1 { max-width: 11em; font-size: clamp(36px, 5.6cqw, 72px); font-weight: 500; line-height: 1.03; letter-spacing: -0.055em; text-wrap: balance; }
.bora-about__intro p { max-width: 29em; color: var(--_muted); text-wrap: pretty; }
.bora-about dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 24px; padding: 6px clamp(20px, 5cqw, 64px) 48px; }
.bora-about dl > div { display: flex; flex-direction: column-reverse; justify-content: start; }
.bora-about dt { color: var(--_muted); font-size: 14.5px; line-height: 21px; }
.bora-about dd { font-size: clamp(36px, 4.6cqw, 60px); font-weight: 500; line-height: 1.1; letter-spacing: -0.05em; }
.bora-about__years { margin: 0 10px 10px; padding: 40px clamp(20px, 4cqw, 54px) 28px; border-radius: 52px 16px 52px 16px; background: #f3ecdd; color: #22303c; }
.bora-about__story { min-height: 150px; animation: bora-about-word 720ms var(--_ease); }
.bora-about h2 { max-width: 16em; font-size: clamp(27px, 3.600cqw, 46px); font-weight: 500; line-height: 1.08; letter-spacing: -0.045em; text-wrap: balance; }
.bora-about__story p { max-width: 34em; margin-top: 12px; color: #4b5763; text-wrap: pretty; }
.bora-about fieldset { position: relative; height: 96px; min-width: 0; margin: 26px 22px 0; padding: 0; border: 0; border-bottom: 0; }
.bora-about fieldset::before { content: ""; position: absolute; top: 52px; right: -22px; left: -22px; height: 2px; border-radius: 2px; background: #22303c; opacity: 0.3; }
.bora-about :is(legend, fieldset input) { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); }
.bora-about label { position: absolute; bottom: 0; left: calc(var(--x) * 100%); min-width: 44px; padding: 58px 4px 6px; color: #4b5763; font-size: 14.5px; font-variant-numeric: tabular-nums; text-align: center; white-space: nowrap; cursor: pointer; translate: -50%; transition: color 300ms; }
.bora-about label:has(:checked) { color: #22303c; font-weight: 600; }
.bora-about label:has(:focus-visible) { outline: 2px solid #1d5296; border-radius: 10px; }
.bora-about__roll { position: absolute; top: 6px; left: calc(var(--at) * 100%); width: 46px; height: 46px; translate: -50%; transition: left 1100ms cubic-bezier(0.4, 0, 0.2, 1); }
.bora-about__roll i { position: absolute; inset: 0; border-radius: 50%; background: linear-gradient(#22303c 0 0) 50% 24% / 5px 11px no-repeat, radial-gradient(circle, #dfa646 0 60%, #9a6716 61% 64%, #dfa646 65%); rotate: var(--turn); transition: rotate 1100ms cubic-bezier(0.4, 0, 0.2, 1); }
.bora-about footer { padding: 12px 30px 26px; color: var(--_muted); font-size: 13px; line-height: 20px; }
@media (hover: hover) { .bora-about__coins button:not([aria-pressed="true"]):hover > span { transform: rotateY(28deg) rotateX(-6deg); } }
@container (min-width: 860px) { .bora-about__intro { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); align-items: end; padding-block: 64px 44px; } }
@keyframes bora-about-roll { from { transform: translateX(-110cqw) rotate(-900deg); } }
@keyframes bora-about-word { from { opacity: 0; transform: translateY(16px); } }
@media (prefers-reduced-motion: reduce) { .bora-about * { animation: none !important; transition: none !important; } }
`;
