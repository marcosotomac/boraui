"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { AgentMark, agentCharacters, agentHues } from "./agent-mark";
import { RollingNumber } from "./rolling-number";

export type PricingPlan = {
  id: string;
  name: string;
  /** Who it is for, in a few words. */
  note: string;
  /** For each month, in the currency of the page. */
  price: number;
  /** The most work it includes in a month. */
  limit: number;
  features: ReactNode[];
  action: ReactNode;
};

export type PricingPageProps = {
  /** A Site Header. */
  header?: ReactNode;
  title: string;
  description: ReactNode;
  /** From the smallest to the largest. */
  plans: PricingPlan[];
  /** The amounts to choose from, eight to twelve. Each one wakes another agent. */
  amounts: number[];
  /** The index of the amount to begin with. */
  defaultAmount?: number;
  /** What people pay for: "jobs". */
  unit: string;
  /** Turns an amount into something people can picture: "About 60 emails a day". */
  picture?: (amount: number) => string;
  currency?: string;
  /** Set it explicitly so the server and the browser agree. */
  locale?: string;
  /** Logos that every plan includes. */
  included?: { label: string; items: ReactNode[] };
  questions?: { question: string; answer: ReactNode }[];
  footer?: ReactNode;
  className?: string;
};

/** Prices by the work people hand over. Moving the amount wakes the agents who would do it. */
export function PricingPage({ header, title, description, plans, amounts, defaultAmount = 3, unit, picture, currency = "USD", locale = "en-US", included, questions, footer, className }: PricingPageProps) {
  const [index, setIndex] = useState(defaultAmount);
  const amount = amounts[index];
  const fit = plans.find((plan) => plan.limit >= amount) ?? plans[plans.length - 1];
  const number = (value: number) => value.toLocaleString(locale);
  const money = { style: "currency", currency, maximumFractionDigits: 0 } as const;
  return (
    <>
      <style href="bora-pricing-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-pricing ${className}` : "bora-pricing"}>
        {header}
        <div className="bora-pricing__hero">
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="bora-pricing__dial" style={{ "--count": amounts.length } as CSSProperties}>
          <div className="bora-pricing__crew" aria-hidden="true">
            {amounts.map((value, at) => (
              <span key={value} data-awake={at <= index || undefined}>
                <AgentMark name={String(at)} character={agentCharacters[(at * 5 + 3) % agentCharacters.length]} hue={agentHues[at % 5]} status={at <= index ? undefined : "queued"} size={72} label={null} follow />
              </span>
            ))}
          </div>
          <input type="range" min={0} max={amounts.length - 1} value={index} onChange={(event) => setIndex(Number(event.target.value))} aria-label={`${unit} a month`} aria-valuetext={`${number(amount)} ${unit} a month. ${fit.name} fits.`} />
          <div className="bora-pricing__said">
            <p><b><RollingNumber value={amount} locale={locale} /></b> {unit} a month</p>
            {picture && <p>{picture(amount)}</p>}
          </div>
        </div>
        <div className="bora-pricing__plans">
          {plans.map((plan) => (
            <section key={plan.id} data-fit={plan === fit || undefined} aria-label={plan.name}>
              <div className="bora-pricing__name">
                <h2>{plan.name}</h2>
                <span className="bora-pricing__fit" aria-hidden={plan === fit ? undefined : true}>Fits you</span>
              </div>
              <p>{plan.note}</p>
              <p className="bora-pricing__price"><b>{new Intl.NumberFormat(locale, money).format(plan.price)}</b><span>{plan.price > 0 ? "a month" : "for good"}</span></p>
              {plan.action}
              <ul>
                <li>Up to {number(plan.limit)} {unit}</li>
                {plan.features.map((feature, at) => <li key={at}>{feature}</li>)}
              </ul>
            </section>
          ))}
        </div>
        {included && <div className="bora-pricing__included"><p>{included.label}</p><div>{included.items.map((item, at) => <span key={at}>{item}</span>)}</div></div>}
        {questions && (
          <div className="bora-pricing__questions">
            <h2>Before you decide</h2>
            <div>
              {questions.map((item) => <details key={item.question}><summary>{item.question}</summary><div>{item.answer}</div></details>)}
            </div>
          </div>
        )}
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-pricing {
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
:where(.dark, [data-theme="dark"]) .bora-pricing {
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
.bora-pricing { box-sizing: border-box; width: 100%; min-width: 0; overflow: clip; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; }
.bora-pricing :is(p, h1, h2, ul) { margin: 0; }
.bora-pricing__hero { display: grid; justify-items: center; gap: 18px; padding: clamp(36px, 5cqw, 64px) 20px 0; text-align: center; }
.bora-pricing h1 { max-width: 13em; font-size: clamp(36px, 6.4cqw, 76px); font-weight: 500; line-height: 1.05; letter-spacing: -0.055em; text-wrap: balance; }
.bora-pricing__hero p { max-width: 32em; color: var(--_muted); font-size: clamp(16px, 1.6cqw, 19px); line-height: 1.5; text-wrap: pretty; }
.bora-pricing__dial { width: min(100% - 40px, 1120px); margin: clamp(26px, 5cqw, 64px) auto 0; container-type: inline-size; }
.bora-pricing__crew { display: grid; grid-template-columns: repeat(var(--count), minmax(0, 1fr)); align-items: end; }
.bora-pricing__crew > span { display: block; transform: translateY(20%) scale(0.86, 0.6); transform-origin: 50% 100%; transition: transform 620ms cubic-bezier(0.3, 1.7, 0.5, 1); }
.bora-pricing__crew > span[data-awake] { transform: translateY(20%) scale(1.24); }
.bora-pricing__crew .bora-mark { display: block; width: 100% !important; height: auto !important; aspect-ratio: 1; }
.bora-pricing__crew .bora-mark[data-status="queued"] { opacity: 0.32; }
.bora-pricing__dial input { --_thumb: calc(100cqw / var(--count)); display: block; width: 100%; height: 34px; margin: 0; border-radius: 12px; background: none; appearance: none; cursor: grab; }
.bora-pricing__dial input:active { cursor: grabbing; }
.bora-pricing__dial input:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-pricing__dial input::-webkit-slider-runnable-track { height: 12px; border-radius: 6px; background: var(--_subtle); }
.bora-pricing__dial input::-moz-range-track { height: 12px; border-radius: 6px; background: var(--_subtle); }
.bora-pricing__dial input::-webkit-slider-thumb { width: var(--_thumb); height: 12px; border-radius: 10px 4px 10px 4px; background: var(--_primary); appearance: none; }
.bora-pricing__dial input::-moz-range-thumb { width: var(--_thumb); height: 12px; border: 0; border-radius: 10px 4px 10px 4px; background: var(--_primary); }
.bora-pricing__said { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 2px 20px; margin-top: 8px; color: var(--_muted); }
.bora-pricing__said b { color: var(--_ink); font-size: 26px; font-weight: 500; letter-spacing: -0.03em; }
.bora-pricing__plans { display: grid; gap: 16px; width: min(100% - 40px, 1120px); margin: clamp(36px, 5cqw, 60px) auto 0; }
.bora-pricing__plans > section { display: grid; align-content: start; gap: 14px; min-width: 0; padding: 26px; border-radius: 34px 12px 34px 12px; background: var(--_subtle); transition: transform 560ms var(--_ease), background-color 420ms, box-shadow 560ms var(--_ease); }
.bora-pricing__plans > section[data-fit] { background: var(--_surface); box-shadow: 0 0 0 1.5px var(--_primary), 0 34px 60px -34px rgb(0 0 0 / 0.4); }
.bora-pricing__plans > section > p { color: var(--_muted); }
.bora-pricing__name { display: flex; justify-content: space-between; align-items: center; }
.bora-pricing__name h2 { font-size: 21px; font-weight: 500; letter-spacing: -0.03em; }
.bora-pricing__fit { padding: 3px 12px; border-radius: 12px 5px 12px 5px; background: var(--_primary); color: var(--_on-primary); font-size: 13px; line-height: 20px; opacity: 0; transform: translateX(-10px) skewX(-12deg); transition: opacity 260ms, transform 520ms var(--_ease); }
[data-fit] > .bora-pricing__name .bora-pricing__fit { opacity: 1; transform: none; }
.bora-pricing__price { display: flex; align-items: baseline; gap: 8px; }
.bora-pricing__price b { color: var(--_ink); font-size: 46px; font-weight: 500; line-height: 1.1; letter-spacing: -0.055em; }
.bora-pricing__plans ul { display: grid; gap: 9px; margin-top: 8px; padding: 0; font-size: 15px; line-height: 22px; list-style: none; }
.bora-pricing__plans li { padding-inline-start: 24px; background: no-repeat 0 6px / 14px 10px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 10' fill='none' stroke='%2385858d' stroke-width='1.6' stroke-linecap='round'%3E%3Cpath d='M1 5.500c2-3 4-3 6 0s4 2.500 6-1.500'/%3E%3C/svg%3E"); }
.bora-pricing__included { display: grid; justify-items: center; gap: 16px; padding: clamp(48px, 7cqw, 84px) 20px 0; color: var(--_muted); text-align: center; }
.bora-pricing__included div { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px 26px; color: var(--_ink); }
.bora-pricing__questions { display: grid; gap: 22px; width: min(100% - 40px, 1120px); margin: clamp(56px, 8cqw, 104px) auto 0; }
.bora-pricing__questions h2 { font-size: clamp(26px, 3.4cqw, 38px); font-weight: 500; line-height: 1.1; letter-spacing: -0.04em; }
.bora-pricing__questions details { border-bottom: 1px solid var(--_edge); }
.bora-pricing__questions summary { padding: 18px 34px 18px 0; background: no-repeat 100% 50% / 18px 12px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 12' fill='none' stroke='%2385858d' stroke-width='1.6' stroke-linecap='round'%3E%3Cpath d='M2 3c2 5 5 6.500 7 6.500S14 8 16 3'/%3E%3C/svg%3E"); font-size: 18px; letter-spacing: -0.015em; list-style: none; cursor: pointer; }
.bora-pricing__questions summary::-webkit-details-marker { display: none; }
.bora-pricing__questions summary:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; border-radius: 8px; }
.bora-pricing__questions details > div { max-width: 38em; padding-bottom: 22px; color: var(--_muted); animation: bora-pricing-unfold 420ms var(--_ease); }
.bora-pricing footer { margin-top: clamp(56px, 8cqw, 104px); padding: 22px clamp(20px, 5cqw, 56px); border-top: 1px solid var(--_edge); color: var(--_muted); font-size: 13px; }
@container (min-width: 820px) { .bora-pricing__plans { grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); } .bora-pricing__plans { grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); grid-template-columns: none; } .bora-pricing__plans > section[data-fit] { transform: translateY(-12px); } .bora-pricing__questions { grid-template-columns: minmax(0, 4fr) minmax(0, 7fr); } }
@keyframes bora-pricing-unfold { from { opacity: 0; transform: translateY(-8px); } }
@media (prefers-reduced-motion: reduce) { .bora-pricing * { animation: none !important; transition: none !important; } }
`;
