"use client";

import { useMemo, useRef, useState, type CSSProperties } from "react";
import { DeskFrame, DeskIcon, type DeskFrameProps } from "./desk-frame";
import { feel } from "./touch-feel";

export type Rollout = {
  id: string;
  app: string;
  version: string;
  platform: string;
  /** Sessions without a crash, in percent: 99.62. */
  rate: number;
  /** How many of the stages it has passed. */
  stage: number;
  since: string;
  crashes?: { title: string; where: string; count: number }[];
};
export type RolloutScreenProps = {
  frame: Omit<DeskFrameProps, "children">;
  figures: { label: string; value: string; note: string; bars: number[] }[];
  /** Every build of the last weeks, by platform. They are the dots. */
  builds: { platform: string; rates: number[] }[];
  /** Where the scale of the dots begins, in percent. */
  from?: number;
  releases: Rollout[];
  /** Names of the stages, from the first people to everybody. */
  stages: string[];
  /** The rate a build has to reach to go on. */
  gate: number;
  onGate: (rate: number) => void;
  onRollBack: (release: string) => void | Promise<void>;
};

const R = 4.6, W = 780, LEFT = 74, ROW = 84;
/** Puts each dot as near its line as the ones before it allow. */
function swarm(xs: number[]) {
  const put: { x: number; y: number; i: number }[] = [];
  xs.map((x, i) => ({ x, i })).sort((a, b) => a.x - b.x).forEach(({ x, i }) => {
    const near = put.filter((dot) => x - dot.x < R * 2.2);
    let y = 0;
    for (let n = 1; near.some((dot) => Math.hypot(dot.x - x, dot.y - y) < R * 2.2) && n < 60; n++) y = Math.ceil(n / 2) * 2.4 * (n % 2 ? 1 : -1);
    put.push({ x, y: Math.max(-ROW / 2 + 6, Math.min(ROW / 2 - 6, y)), i });
  });
  return put;
}

/** One line decides who goes on. Drag the gate across every build you shipped, and the ones that fall short stop where they are. */
export function RolloutScreen({ frame, figures, builds, from = 98, releases, stages, gate, onGate, onRollBack }: RolloutScreenProps) {
  const plot = useRef<SVGSVGElement>(null), [pick, setPick] = useState<string>(), [back, setBack] = useState<Record<string, "busy" | "done">>({}), [over, setOver] = useState<{ x: number; y: number; rate: number; platform: string }>();
  const at = (rate: number) => LEFT + ((rate - from) / (100 - from)) * (W - LEFT - 14), dots = useMemo(() => builds.map((row) => swarm(row.rates.map(at))), [builds, from]);
  const held = releases.filter((one) => one.rate < gate && one.stage < stages.length && !back[one.id]), shown = releases.find((one) => one.id === pick) ?? held[0] ?? releases[0], isHeld = held.includes(shown), all = builds.flatMap((row) => row.rates), pass = all.filter((rate) => rate >= gate).length, high = builds.length * ROW, most = Math.max(1, ...(shown.crashes ?? []).map((crash) => crash.count));
  const move = (rate: number) => { const next = Math.round(Math.max(from, Math.min(99.95, rate)) * 20) / 20; if (next !== gate) { feel("tick"); onGate(next); } };
  const point = (event: React.PointerEvent) => { const box = plot.current!.getBoundingClientRect(); return { x: ((event.clientX - box.left) / box.width) * W, y: ((event.clientY - box.top) / box.height) * (high + 26) }; };
  async function roll() { feel("tap"); setBack((was) => ({ ...was, [shown.id]: "busy" })); try { await onRollBack(shown.id); feel("done"); setBack((was) => ({ ...was, [shown.id]: "done" })); } catch { setBack(({ [shown.id]: _, ...rest }) => rest); } }
  return (
    <DeskFrame {...frame}>
      <style href="bora-rollout-screen" precedence="default">
        {css}
      </style>
      <div className="bora-rollout">
        <dl className="bora-rollout__tiles">
          {figures.map((figure) => { const top = Math.max(...figure.bars); return <div key={figure.label}><dt>{figure.label}</dt><dd>{figure.value}</dd><dd>{figure.note}</dd><i aria-hidden="true">{figure.bars.map((bar, i) => <b key={i} style={{ height: `${Math.max(6, (bar / top) * 100)}%`, "--i": i } as CSSProperties} />)}</i></div>; })}
          <div data-held={held.length > 0 || undefined}><dt>Held at the gate</dt><dd>{held.length}</dd><dd>{held.length ? held.map((one) => one.app).join(", ") : "Everything goes on"}</dd></div>
        </dl>
        <div className="bora-rollout__mid">
          <section className="bora-desk__card" aria-label="Sessions without a crash"><header><h3>Sessions without a crash</h3><span>{pass} of {all.length} builds pass</span><strong>{gate.toFixed(2)}%</strong></header>
            <div className="bora-rollout__plot">
              <svg ref={plot} viewBox={`0 0 ${W} ${high + 26}`} role="img" aria-label={builds.map((row) => `${row.platform}: ${row.rates.filter((rate) => rate >= gate).length} of ${row.rates.length} builds pass`).join(". ")} onPointerMove={(event) => { const p = point(event); let best: typeof over, far = 15; dots.forEach((row, r) => row.forEach((dot) => { const d = Math.hypot(dot.x - p.x, dot.y + r * ROW + ROW / 2 - p.y); if (d < far) { far = d; best = { x: dot.x, y: dot.y + r * ROW + ROW / 2, rate: builds[r].rates[dot.i], platform: builds[r].platform }; } })); setOver(best); }} onPointerLeave={() => setOver(undefined)}>
                <rect x={LEFT - 8} width={Math.max(0, at(gate) - LEFT + 8)} height={high} rx="10" className="bora-rollout__short" />
                {Array.from({ length: 5 }, (_, i) => from + ((100 - from) * i) / 4).map((tick) => <g key={tick}><path d={`M${at(tick)} 0V${high}`} /><text x={at(tick)} y={high + 20} textAnchor={tick === 100 ? "end" : "middle"}>{tick % 1 ? tick.toFixed(1) : tick}%</text></g>)}
                {dots.map((row, r) => <g key={r}><text x="0" y={r * ROW + ROW / 2 + 4}>{builds[r].platform}</text>{row.map((dot) => <circle key={dot.i} cx={dot.x} cy={dot.y + r * ROW + ROW / 2} r={R} data-short={builds[r].rates[dot.i] < gate || undefined} style={{ "--i": dot.i } as CSSProperties} />)}</g>)}
                {over && <circle className="bora-rollout__ring" cx={over.x} cy={over.y} r={R + 3.5} />}
              </svg>
              <div className="bora-rollout__gate" role="slider" tabIndex={0} aria-label="Gate" aria-valuemin={from} aria-valuemax={99.95} aria-valuenow={gate} aria-valuetext={`${gate.toFixed(2)}%, ${held.length} held`} style={{ left: `${(at(gate) / W) * 100}%` }}
                onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); feel("tap"); }} onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) move(from + ((point(event).x - LEFT) / (W - LEFT - 14)) * (100 - from)); }}
                onKeyDown={(event) => { const by = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05, PageUp: 0.25, PageDown: -0.25 }[event.key]; if (by) { event.preventDefault(); move(gate + by); } }}><i /></div>
              {over && <p className="bora-rollout__tip" style={{ left: `${(over.x / W) * 100}%`, top: `${(over.y / (high + 26)) * 100}%` }}><strong>{over.rate.toFixed(2)}%</strong> {over.platform}</p>}
            </div>
          </section>
          <section className="bora-desk__card bora-rollout__held" aria-label={shown.app} data-held={isHeld || undefined}><header><DeskIcon name={isHeld ? "lock" : back[shown.id] ? "back" : "check"} /><h3>{shown.app} {shown.version}</h3></header>
            <p>{back[shown.id] === "done" ? "Everybody is on the version before. Nobody has to do anything." : isHeld ? <>It stopped at <b>{stages[shown.stage - 1]}</b>. It is {(gate - shown.rate).toFixed(2)} points short of the gate.</> : shown.stage === stages.length ? "Everybody has it." : <>It goes on to <b>{stages[shown.stage]}</b> by itself, {(shown.rate - gate).toFixed(2)} points over the gate.</>}</p>
            {shown.crashes?.length ? <ul key={shown.id}>{shown.crashes.map((crash) => <li key={crash.title}><p><strong>{crash.title}</strong><span>{crash.count.toLocaleString("en-US")}</span></p><code>{crash.where}</code><i style={{ width: `${(crash.count / most) * 100}%` }} /></li>)}</ul> : <p className="bora-rollout__calm">No crash worth showing.</p>}
            <button type="button" className="bora-desk__btn" data-main={isHeld || undefined} disabled={!!back[shown.id]} onClick={roll}><DeskIcon name={back[shown.id] === "done" ? "check" : "back"} size={16} />{back[shown.id] === "done" ? "Rolled back" : back[shown.id] ? "Rolling back…" : "Roll it back"}</button></section>
        </div>
        <section className="bora-desk__card" aria-label="On their way"><header><h3>On their way</h3><span>{releases.length} releases</span></header>
          <ul className="bora-rollout__list">{releases.map((one) => { const stop = held.includes(one), gone = back[one.id] === "done", all = one.stage === stages.length; return <li key={one.id}><button type="button" aria-pressed={one.id === shown.id} onClick={() => { feel("tick"); setPick(one.id); }}><strong>{one.app}</strong><span>{one.version}</span><span>{one.platform}</span><span className="bora-rollout__steps" data-held={stop || undefined} data-gone={gone || undefined}>{stages.map((stage, i) => <i key={stage} title={stage} data-on={(i < one.stage && !gone) || undefined} />)}<em>{gone ? "None" : stages[one.stage - 1]}</em></span><b data-short={one.rate < gate || undefined}>{one.rate.toFixed(2)}%</b><span className="bora-desk__state" data-tone={gone ? undefined : stop ? "bad" : all ? "good" : "main"}>{gone ? "Rolled back" : stop ? "Held" : all ? "Everybody" : "Going out"}</span><small>{one.since}</small></button></li>; })}</ul></section>
      </div>
    </DeskFrame>
  );
}

const css = `
.bora-rollout { display: grid; gap: 14px; padding: 4px 22px 20px; }
.bora-rollout__tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-radius: 19px; box-shadow: 0 0 0 1px var(--_edge); }
.bora-rollout__tiles > div { position: relative; padding: 14px 18px 15px; } .bora-rollout__tiles > div + div { border-left: 1px solid var(--_hair); }
.bora-rollout__tiles :is(dt, dd) { color: var(--_muted); } .bora-rollout__tiles dt + dd { color: var(--_ink); font-size: 27px; font-weight: 540; letter-spacing: -0.04em; line-height: 35px; } .bora-rollout__tiles > [data-held] dt + dd { color: var(--_danger); }
.bora-rollout__tiles i { position: absolute; right: 18px; bottom: 18px; display: flex; align-items: flex-end; gap: 2px; height: 34px; } .bora-rollout__tiles i b { width: 4px; border-radius: 1.5px; background: color-mix(in srgb, var(--_ink) 24%, transparent); transform-origin: 50% 100%; animation: bora-rollout-up 700ms calc(var(--i) * 28ms) var(--_ease) backwards; } .bora-rollout__tiles i b:last-child { background: var(--_accent); }
.bora-rollout__mid { display: grid; grid-template-columns: minmax(0, 1fr) 310px; gap: 14px; }
.bora-rollout header strong { color: var(--_accent); font-size: 15px; }
.bora-rollout__plot { position: relative; user-select: none; } .bora-rollout__plot svg { display: block; width: 100%; overflow: visible; touch-action: pan-y; }
.bora-rollout__plot path { stroke: var(--_hair); stroke-dasharray: 2 4; } .bora-rollout__plot text { fill: var(--_muted); font-size: 12.5px; }
.bora-rollout__short { fill: color-mix(in srgb, var(--_danger) 7%, transparent); }
.bora-rollout__plot circle { fill: color-mix(in srgb, var(--_ink) 48%, var(--_surface)); transition: fill 300ms; animation: bora-rollout-dot 600ms calc(var(--i) * 9ms) var(--_ease) backwards; } .bora-rollout__plot circle[data-short] { fill: var(--_danger); } .bora-rollout__plot .bora-rollout__ring { fill: none; stroke: var(--_ink); stroke-width: 1.5; animation: none; }
.bora-rollout__gate { position: absolute; top: -7px; bottom: 8.4%; width: 44px; margin-left: -22px; cursor: ew-resize; touch-action: none; border-radius: 14px; } .bora-rollout__gate::before { content: ""; position: absolute; top: 0; bottom: 0; left: 21px; width: 2px; border-radius: 1px; background: var(--_accent); }
.bora-rollout__gate i { position: absolute; top: 50%; left: 14px; width: 16px; height: 34px; margin-top: -17px; border-radius: 8px; background: var(--_accent); box-shadow: 0 0 0 4px var(--_surface), 0 6px 14px rgb(0 0 0 / 0.4); transition: scale 320ms var(--_ease); } .bora-rollout__gate i::before { content: ""; position: absolute; inset: 11px 5px; border-inline: 1.5px solid rgb(0 0 0 / 0.45); } .bora-rollout__gate:active i { scale: 1.14; }
.bora-rollout__tip { position: absolute; z-index: 3; margin: 0; padding: 5px 11px !important; border-radius: 13px; background: var(--_primary); color: var(--_on-primary); font-size: 12.5px; white-space: nowrap; transform: translate(-50%, calc(-100% - 13px)); pointer-events: none; }
.bora-rollout__held { display: flex; flex-direction: column; } .bora-rollout__held > header { color: var(--_success); } .bora-rollout__held[data-held] > header { color: var(--_danger); } .bora-rollout__held h3 { color: var(--_ink); } .bora-rollout__held > p { color: var(--_muted); text-wrap: pretty; } .bora-rollout__held > p b { color: var(--_ink); font-weight: 540; }
.bora-rollout__held ul { display: grid; gap: 11px; margin: 14px 0; } .bora-rollout__held li { animation: bora-rollout-in 460ms var(--_ease) backwards; } .bora-rollout__held li + li { animation-delay: 60ms; } .bora-rollout__held li p { display: flex; justify-content: space-between; gap: 10px; } .bora-rollout__held li p span, .bora-rollout__held code { color: var(--_muted); } .bora-rollout__held code { display: block; overflow: hidden; font: 12px/18px ui-monospace, "SF Mono", Menlo, monospace; text-overflow: ellipsis; white-space: nowrap; } .bora-rollout__held li i { display: block; height: 3px; margin-top: 5px; border-radius: 2px; background: color-mix(in srgb, var(--_danger) 74%, transparent); }
.bora-rollout__held .bora-rollout__calm { margin: 20px 0; } .bora-rollout__held .bora-desk__btn { margin-top: auto; min-height: 38px; border-radius: 19px; }
.bora-rollout__list li > button { display: grid; grid-template-columns: 1.5fr 0.8fr 0.9fr 1.9fr 0.8fr 1fr 0.8fr; align-items: center; gap: 12px; width: calc(100% + 20px); min-height: 41px; margin: 0 -10px; padding: 0 10px; border-radius: 12px; transition: background-color 220ms; } .bora-rollout__list li + li { border-top: 1px solid var(--_hair); } .bora-rollout__list button:hover { background: var(--_subtle); } .bora-rollout__list button[aria-pressed="true"] { background: var(--_raise); }
.bora-rollout__list button > :is(span, small) { color: var(--_muted); font-size: inherit; } .bora-rollout__list button > .bora-desk__state { color: var(--_ink); } .bora-rollout__list button > small { text-align: right; } .bora-rollout__list b { font-weight: 520; } .bora-rollout__list b[data-short] { color: var(--_danger); }
.bora-rollout__steps { display: flex; align-items: center; gap: 3px; } .bora-rollout__steps i { flex: 1; max-width: 24px; height: 6px; border-radius: 3px; background: var(--_hair); transition: background-color 400ms; } .bora-rollout__steps i[data-on] { background: var(--_accent); } .bora-rollout__steps[data-held] i[data-on] { background: var(--_danger); } .bora-rollout__steps em { margin-left: 8px; font-style: normal; }
@keyframes bora-rollout-up { from { transform: scaleY(0); } } @keyframes bora-rollout-dot { from { opacity: 0; transform: translateX(-18px); } } @keyframes bora-rollout-in { from { opacity: 0; filter: blur(5px); transform: translateY(7px); } }
@container (max-width: 1040px) { .bora-rollout__mid { grid-template-columns: minmax(0, 1fr); } .bora-rollout__held .bora-desk__btn { margin-top: 14px; } }
@container (max-width: 700px) { .bora-rollout { padding: 4px 12px 14px; } .bora-rollout__tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } .bora-rollout__tiles > div { padding: 12px 14px; } .bora-rollout__tiles > div:nth-child(3) { border-left: 0; } .bora-rollout__tiles > div:nth-child(n + 3) { border-top: 1px solid var(--_hair); } .bora-rollout__tiles i { display: none; } .bora-rollout__tiles dt + dd { font-size: 21px; line-height: 29px; } .bora-rollout__plot text { font-size: 25px; } .bora-rollout__plot svg { height: auto; } .bora-rollout__plot g > path ~ text { display: none; } .bora-rollout__list li > button { grid-template-columns: 1fr auto auto; padding: 9px 10px; gap: 4px 12px; } .bora-rollout__list button > :nth-child(3), .bora-rollout__list button > small { display: none; } .bora-rollout__steps { grid-column: 1 / 3; grid-row: 2; } }
@media (prefers-reduced-motion: reduce) { .bora-rollout * { transition: none !important; animation: none !important; } }
`;
