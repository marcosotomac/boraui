import type { ReactNode } from "react";

export type KeyFigure = {
  label: string;
  /** Already formatted: "$1.24M". */
  value: ReactNode;
  /** Compared with before: 18.2 is up 18.2%. */
  change?: number;
  /** Set it when going down is the good news, like churn. */
  lowerIsBetter?: boolean;
  /** The recent past, oldest first. Eight to twenty points. */
  trail?: number[];
};

export type KeyFiguresProps = {
  figures: KeyFigure[];
  /** What the change compares with: "than last year". */
  than?: string;
  className?: string;
};

/** The few numbers that answer the question, each with the breeze that brought it here. */
export function KeyFigures({ figures, than, className }: KeyFiguresProps) {
  return (
    <>
      <style href="bora-key-figures" precedence="default">
        {css}
      </style>
      <dl className={className ? `bora-figures ${className}` : "bora-figures"}>
        {figures.map((figure) => {
          const good = figure.change === undefined || figure.change === 0 ? undefined : figure.change > 0 !== Boolean(figure.lowerIsBetter);
          return (
            <div key={figure.label}>
              <dt>{figure.label}</dt>
              <dd><b>{figure.value}</b></dd>
              {figure.change !== undefined && <dd className="bora-figures__change" data-good={good}><Breeze up={figure.change >= 0} />{Math.abs(figure.change)}% {figure.change >= 0 ? "more" : "less"} {than}</dd>}
              {figure.trail && figure.trail.length > 1 && <Trail points={figure.trail} />}
            </div>
          );
        })}
      </dl>
    </>
  );
}

const Breeze = ({ up }: { up: boolean }) => (
  <svg viewBox="0 0 16 12" aria-hidden="true"><path d={up ? "M1.500 9.500c3.500 1.500 4-3 6.500-2.500S11 6 14 2M10.500 1.800 14.200 1.700l.2 3.700" : "M1.500 2.500c3.500-1.500 4 3 6.500 2.500S11 6 14 10M10.500 10.200l3.700.1.2-3.700"} /></svg>
);

function Trail({ points }: { points: number[] }) {
  const [low, high] = [Math.min(...points), Math.max(...points)];
  const at = points.map((value, i) => [(i / (points.length - 1)) * 100, 28 - ((value - low) / (high - low || 1)) * 24]);
  const d = at.map(([x, y], i) => (i ? `C${(at[i - 1][0] + x) / 2} ${at[i - 1][1]} ${(at[i - 1][0] + x) / 2} ${y} ${x} ${y}` : `M${x} ${y}`)).join("");
  return <dd className="bora-figures__trail" aria-hidden="true"><svg viewBox="0 0 100 32" preserveAspectRatio="none"><path d={d} /></svg></dd>;
}

const css = `
.bora-figures {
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
:where(.dark, [data-theme="dark"]) .bora-figures {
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
.bora-figures { display: grid; grid-template-columns: repeat(auto-fit, minmax(132px, 1fr)); gap: 20px 28px; width: 100%; margin: 0; color: var(--_muted); font-size: 13px; line-height: 19px; text-align: start; }
.bora-figures > div { min-width: 0; }
.bora-figures dd { margin: 0; }
.bora-figures b { display: block; margin: 1px 0 3px; color: var(--_ink); font-size: 30px; font-weight: 500; line-height: 36px; letter-spacing: -0.045em; }
.bora-figures__change { display: flex; align-items: center; gap: 6px; }
.bora-figures__change[data-good="true"] { color: var(--_success); }
.bora-figures__change[data-good="false"] { color: var(--_danger); }
.bora-figures__change svg { flex: none; width: 16px; height: 12px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.600; }
.bora-figures .bora-figures__trail { margin-top: 10px; }
.bora-figures__trail svg { display: block; width: 100%; height: 30px; overflow: visible; fill: none; stroke: var(--_chart); stroke-linecap: round; stroke-width: 1.750; }
.bora-figures__trail path { vector-effect: non-scaling-stroke; }
`;
