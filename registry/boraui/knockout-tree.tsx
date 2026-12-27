"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { feel } from "./touch-feel";

export type KnockoutSide = { id: string; name: string; logo?: ReactNode; score?: number | string };
export type KnockoutMatch = {
  id: string;
  /** When it is, or how it ended: "Sat 18:00", "Final". */
  when?: string;
  live?: boolean;
  sides: [KnockoutSide?, KnockoutSide?];
  /** The id of the side that goes on. */
  winner?: string;
};
export type KnockoutTreeProps = {
  /** From the first round to the final. Each one has half the matches of the one before. */
  rounds: { name: string; matches: KnockoutMatch[] }[];
  /** The round it starts at, from 0. */
  defaultRound?: number;
  /** Shown instead of a name nobody has yet. */
  unknown?: string;
  label?: string;
  className?: string;
};

const CARD = 92, UNIT = 118, GAP = 44;

/** Everyone's way to the final. Pass over a name and its whole path lights up; go round by round and the tree folds and opens. */
export function KnockoutTree({ rounds, defaultRound = 0, unknown = "To be known", label = "Knockout", className }: KnockoutTreeProps) {
  const root = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(0);
  const [at, setAt] = useState(defaultRound);
  const [over, setOver] = useState<string>();
  const [kept, setKept] = useState<string>();
  useLayoutEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWide(entry.contentRect.width));
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, []);

  const shown = Math.min(rounds.length, wide < 520 ? 1 : wide < 800 ? 2 : 3), first = Math.max(0, Math.min(at, rounds.length - shown));
  const col = ((wide || 780) + GAP) / shown, card = col - GAP;
  const lit = over ?? kept;
  const y = (round: number, i: number) => (i + 0.5) * UNIT * 2 ** (round - first);
  const height = Math.max(rounds[first].matches.length * UNIT, UNIT * 2);
  const lift = (height - rounds[first].matches.length * UNIT) / 2;
  const go = (by: number) => { const next = Math.max(0, Math.min(rounds.length - shown, first + by)); if (next !== first) feel("tick"); setAt(next); };
  const last = rounds.at(-1)!.matches[0], champion = last?.sides.find((side) => side && side.id === last.winner);

  return (
    <>
      <style href="bora-knockout-tree" precedence="default">
        {css}
      </style>
      <section aria-label={label} className={className ? `bora-cup ${className}` : "bora-cup"} data-lit={lit ? "" : undefined}
        onKeyDown={(event: KeyboardEvent) => { const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0; if (by) { event.preventDefault(); go(by); } }}>
        <header>
          <div className="bora-cup__names"><div style={{ transform: `translateX(${-first * col}px)` }}>{rounds.map((round, r) => { const on = r >= first && r < first + shown; return <h3 key={round.name} aria-hidden={!on} data-on={on || undefined} style={{ width: col }}>{round.name}</h3>; })}</div></div>
          {rounds.length > shown && <nav aria-label="Rounds">{[-1, 1].map((by) => <button key={by} type="button" aria-label={by < 0 ? "Round before" : "Next round"} disabled={by < 0 ? !first : first >= rounds.length - shown} onClick={() => go(by)}><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d={by < 0 ? "M12 4.5 6.5 10l5.5 5.5" : "M8 4.5 13.5 10 8 15.5"} /></svg></button>)}</nav>}
        </header>
        <div ref={root} className="bora-cup__field" style={{ height }} onPointerLeave={() => setOver(undefined)}>
          <div style={{ transform: `translate(${-first * col}px, ${lift}px)`, visibility: wide ? undefined : "hidden" }}>
            {rounds.map((round, r) => round.matches.map((match, i) => {
              const here = r >= first && r < first + shown, mid = y(r, i), up = r < rounds.length - 1 ? y(r + 1, Math.floor(i / 2)) : mid;
              const goes = !!lit && match.winner === lit, inside = !!lit && match.sides.some((side) => side?.id === lit), final = r === rounds.length - 1;
              return (
                <div key={match.id} data-here={here || undefined} data-in={inside || undefined} data-round={r} inert={!here} style={{ "--_i": Math.min(i, 8) } as CSSProperties}>
                  {!final && <i aria-hidden="true" data-down={up > mid || undefined} data-lit={goes || undefined} style={{ left: r * col + card, width: GAP / 2, transform: `translateY(${Math.min(mid, up)}px)`, height: Math.abs(up - mid) }} />}
                  {!!r && <i aria-hidden="true" className="bora-cup__in" data-lit={(inside && rounds[r - 1].matches.some((one) => one.winner === lit)) || undefined} style={{ left: r * col - GAP / 2, width: GAP / 2, transform: `translateY(${mid}px)` }} />}
                  <article aria-label={match.sides.map((side) => side ? `${side.name}${side.score !== undefined ? ` ${side.score}` : ""}` : unknown).join(", ")} style={{ width: card, height: CARD, transform: `translate(${r * col}px, ${mid - CARD / 2}px)` }}>
                    {match.when && <p data-live={match.live || undefined}>{match.when}</p>}
                    {match.sides.map((side, s) => {
                      if (!side) return <span key={s} className="bora-cup__none">{unknown}</span>;
                      const won = match.winner === side.id;
                      return (
                        <button key={s} type="button" aria-pressed={kept === side.id} aria-label={`${side.name}${side.score !== undefined ? `, ${side.score}` : ""}${won ? ", goes on" : ""}`} data-won={won || undefined} data-lost={(!!match.winner && !won) || undefined} data-lit={lit === side.id || undefined}
                          onPointerEnter={(event) => { if (event.pointerType !== "touch") setOver(side.id); }} onClick={() => { feel("tap"); setKept(kept === side.id ? undefined : side.id); }}>
                          <span aria-hidden="true">{side.logo ?? side.name[0]}</span><strong>{side.name}</strong><b>{side.score}</b>
                        </button>
                      );
                    })}
                  </article>
                </div>
              );
            }))}
          </div>
        </div>
        <p className="bora-cup__said" aria-live="polite">{champion ? <>{champion.logo && <span aria-hidden="true">{champion.logo}</span>}{champion.name} won it.</> : `Showing ${rounds.slice(first, first + shown).map((round) => round.name).join(", ")}.`}</p>
      </section>
    </>
  );
}

const css = `
.bora-cup {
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
:where(.dark, [data-theme="dark"]) .bora-cup {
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
.bora-cup { width: 100%; color: var(--_ink); font-size: 0.92rem; line-height: 1.35; text-align: left; }
.bora-cup button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; }
.bora-cup > header { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.bora-cup__names { flex: 1; min-width: 0; overflow: hidden; }
.bora-cup__names > div { display: flex; transition: transform 720ms var(--_ease); }
.bora-cup h3 { flex: none; margin: 0; color: var(--_muted); font-size: 0.92rem; font-weight: 500; opacity: 0; transition: opacity 360ms; }
.bora-cup h3[data-on] { opacity: 1; }
.bora-cup nav { display: flex; gap: 4px; }
.bora-cup nav > button { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--_subtle); cursor: pointer; transition: opacity 200ms, scale 300ms var(--_ease); }
.bora-cup nav > button:active { scale: 0.92; }
.bora-cup nav > button:disabled { opacity: 0.35; cursor: default; }
.bora-cup nav path { fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.bora-cup__field { position: relative; margin: 0 -8px; padding: 0 8px; overflow: clip; overflow-clip-margin: 8px; transition: height 720ms var(--_ease); }
.bora-cup__field > div { position: relative; transition: transform 720ms var(--_ease); }
.bora-cup__field > div > div { opacity: 0; transition: opacity 420ms; }
.bora-cup__field > div > div[data-here] { opacity: 1; }
.bora-cup__field i { position: absolute; top: 0; box-sizing: border-box; border: 0 solid var(--_line); border-top-width: 1.5px; border-right-width: 1.5px; border-radius: 0 10px 0 0; opacity: 0.45; transition: transform 720ms var(--_ease), height 720ms var(--_ease), left 720ms var(--_ease), border-color 260ms, opacity 260ms; }
.bora-cup__field i:not([data-down], .bora-cup__in) { border-top-width: 0; border-bottom-width: 1.5px; border-radius: 0 0 10px 0; }
.bora-cup__field i.bora-cup__in { height: 0; border-right-width: 0; border-radius: 0; }
.bora-cup__field i[data-lit] { z-index: 1; border-color: var(--_warm); opacity: 1; }
.bora-cup { --_warm: #b5452b; }
:where(.dark, [data-theme="dark"]) .bora-cup { --_warm: #e2a043; }
.bora-cup article { position: absolute; top: 0; left: 0; display: flex; flex-direction: column; justify-content: center; box-sizing: border-box; padding: 5px; border-radius: 20px; background: var(--_surface); box-shadow: var(--_shadow); transition: transform 720ms var(--_ease), width 720ms var(--_ease), opacity 320ms, box-shadow 320ms; }
.bora-cup[data-lit] article { opacity: 0.42; }
.bora-cup[data-lit] [data-in] > article { opacity: 1; }
.bora-cup article > p { position: absolute; top: -9px; right: 16px; margin: 0; padding: 1px 9px; border-radius: 10px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge); color: var(--_muted); font-size: 0.75rem; }
.bora-cup article > p[data-live] { background: var(--_warm); color: #fff; }
:where(.dark, [data-theme="dark"]) .bora-cup article > p[data-live] { color: #1c1509; }
.bora-cup article > :is(button, .bora-cup__none) { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; align-items: center; gap: 10px; height: 41px; padding: 0 13px 0 9px; border-radius: 15px; text-align: left; cursor: pointer; transition: background-color 260ms; }
.bora-cup article > .bora-cup__none { display: flex; padding-left: 14px; color: var(--_muted); cursor: default; }
.bora-cup article > button > span { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; }
.bora-cup article strong { overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bora-cup article b { font-weight: 550; font-variant-numeric: tabular-nums; }
.bora-cup article > button[data-lost] :is(strong, b) { color: var(--_muted); font-weight: 400; }
.bora-cup article > button[data-lost] > span { opacity: 0.55; }
.bora-cup article > button[data-lit] { background: color-mix(in srgb, var(--_warm) 13%, transparent); }
.bora-cup button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-cup__said { display: flex; align-items: center; gap: 9px; margin: 16px 0 0; color: var(--_muted); }
.bora-cup__said > span { display: grid; }
@media (prefers-reduced-motion: reduce) { .bora-cup, .bora-cup * { transition: none !important; } }
`;
