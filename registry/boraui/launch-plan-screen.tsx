"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AiLogo, type AiBrand } from "./ai-logo";
import { DeskFrame, DeskIcon, type DeskFrameProps } from "./desk-frame";
import { feel } from "./touch-feel";

export type PlanStep = {
  id: string;
  title: string;
  /** What it is about, in a sentence. */
  about: string;
  /** The repository it touches. */
  repo: string;
  branch: string;
  /** Steps that have to be done first. */
  needs?: string[];
  /** Who did it, if it is done. */
  doneBy?: AiBrand;
};
export type LaunchPlanScreenProps = {
  frame: Omit<DeskFrameProps, "children">;
  /** The steps, in any order. The track draws itself from what each one needs. */
  steps: PlanStep[];
  agents: { brand: AiBrand; name: string; /** Why it can’t work right now. */ problem?: string }[];
  log: { id: string; title: string; note: string; time: string }[];
  /** Resolves when the agent finishes. What waited for it opens up. */
  onLaunch: (step: string, agent: AiBrand) => Promise<void>;
};

const GAP = 146, HEAD = 58;

/** A launch as a railway. Steps are stations, agents ride the track, and every arrival opens the stretch behind it. Drag an agent onto an open station. */
export function LaunchPlanScreen({ frame, steps, agents, log, onLaunch }: LaunchPlanScreenProps) {
  const map = useRef<HTMLDivElement>(null), live = useRef(true), [wide, setWide] = useState(1000);
  const [mine, setMine] = useState<Record<string, { state: "busy" | "done"; by: AiBrand }>>({}), [news, setNews] = useState<typeof log>([]), [pick, setPick] = useState<string>(), [agent, setAgent] = useState(agents.find((one) => !one.problem)?.brand), [drag, setDrag] = useState<{ brand: AiBrand; x: number; y: number; on?: string }>();
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  useLayoutEffect(() => { const el = map.current!, watch = new ResizeObserver(() => setWide(el.offsetWidth)); setWide(el.offsetWidth); watch.observe(el); return () => watch.disconnect(); }, []);

  const plan = useMemo(() => {
    const find = (id: string) => steps.find((one) => one.id === id), deep = (one: PlanStep, seen: string[] = []): number => seen.includes(one.id) ? 0 : Math.max(-1, ...(one.needs ?? []).flatMap((id) => find(id) ? [deep(find(id)!, [...seen, one.id])] : [])) + 1;
    const cols: PlanStep[][] = [], y = new Map<string, number>();
    steps.forEach((one) => (cols[deep(one)] ??= []).push(one));
    const most = Math.max(...cols.map((col) => col.length));
    // Each step sits as near as it can to the ones it needs, so the tracks don't cross
    cols.forEach((col) => { const mean = (one: PlanStep) => { const ys = (one.needs ?? []).map((id) => y.get(id) ?? 0); return ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : 0; }; col.sort((a, b) => mean(a) - mean(b)).forEach((one, i) => y.set(one.id, HEAD + (i + (most - col.length) / 2) * GAP)); });
    return { col: new Map(cols.flatMap((col, i) => col.map((one) => [one.id, i] as const))), y, cols: cols.length, high: HEAD + (most - 1) * GAP + 82 };
  }, [steps]);
  const x = (id: string) => 88 + (plan.col.get(id)! / Math.max(1, plan.cols - 1)) * (wide - 176), at = (id: string) => ({ x: x(id), y: plan.y.get(id)! });
  const way = (from: string, to: string) => { const a = at(from), b = at(to), half = (b.x - a.x) / 2; return a.y === b.y ? `M${a.x} ${a.y}H${b.x}` : `M${a.x} ${a.y}h${half * 0.35}C${a.x + half * 1.15} ${a.y} ${a.x + half * 0.85} ${b.y} ${a.x + half * 1.65} ${b.y}H${b.x}`; };

  const by = (one: PlanStep) => mine[one.id]?.by ?? one.doneBy, done = (id: string) => mine[id]?.state === "done" || !!steps.find((one) => one.id === id)?.doneBy, waits = (one: PlanStep) => (one.needs ?? []).filter((id) => !done(id));
  const state = (one: PlanStep) => done(one.id) ? "done" : mine[one.id] ? "busy" : waits(one).length ? "shut" : "open";
  const open = steps.filter((one) => state(one) === "open"), shown = steps.find((one) => one.id === pick) ?? open[0] ?? steps.find((one) => state(one) === "busy") ?? steps.at(-1)!, now = state(shown), after = (id: string) => steps.filter((one) => one.needs?.includes(id)), name = (brand?: AiBrand) => agents.find((one) => one.brand === brand)?.name ?? "", left = steps.filter((one) => state(one) !== "done").length;
  // Drawn in layers, so no tie ever lies across a lit rail
  const tracks = steps.flatMap((one) => (one.needs ?? []).map((from) => ({ id: `${from} ${one.id}`, d: way(from, one.id), lit: done(from) && state(one) !== "shut" })));
  // On a phone the track is longer than the screen, so it opens where the work is
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => { const box = scroll.current!; if (box.scrollWidth > box.clientWidth) box.scrollLeft = x(shown.id) - box.clientWidth / 2; }, [wide, pick]);
  const free = (one: PlanStep) => after(one.id).filter((next) => (next.needs ?? []).every((id) => id === one.id || done(id)));
  const tell = (id: string, title: string, note: string) => setNews((was) => [{ id: `${id}${title}${was.length}`, title, note, time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) }, ...was]);
  async function launch(one: PlanStep, who = agent) {
    if (!who || state(one) !== "open") return;
    feel("tap"); setPick(one.id); setMine((was) => ({ ...was, [one.id]: { state: "busy", by: who } })); tell(one.id, one.title, `${name(who)} took it`);
    try { await onLaunch(one.id, who); if (!live.current) return; feel("done"); setMine((was) => ({ ...was, [one.id]: { state: "done", by: who } })); setPick(undefined); tell(one.id, one.title, `${name(who)} finished it`); }
    catch { if (!live.current) return; feel("wrong"); setMine(({ [one.id]: _, ...rest }) => rest); tell(one.id, one.title, "It didn’t finish. You can send it again"); }
  }
  function follow(event: React.PointerEvent, brand: AiBrand) { const box = map.current!.getBoundingClientRect(), k = box.width / map.current!.offsetWidth, p = { x: (event.clientX - box.left) / k, y: (event.clientY - box.top) / k }; setDrag({ brand, ...p, on: open.find((one) => Math.hypot(at(one.id).x - p.x, at(one.id).y - p.y) < 60)?.id }); }

  return (
    <DeskFrame {...frame}>
      <style href="bora-launch-plan-screen" precedence="default">
        {css}
      </style>
      <div className="bora-railway" data-drag={drag ? "" : undefined}>
        <section className="bora-railway__yard" aria-label="Track">
          <header><p aria-live="polite"><strong>{left ? `${left} ${left === 1 ? "step" : "steps"} to go` : "Everything arrived"}</strong> {open.length ? `${open.length} open now` : left ? "Wait for the next arrival" : "You can launch"}</p><ul><li>Done</li><li>Open</li><li>Closed</li></ul></header>
          <div ref={scroll} className="bora-railway__scroll"><div ref={map} className="bora-railway__map" style={{ height: plan.high }}>
            <svg width={wide} height={plan.high} aria-hidden="true">{["ties", "rail", "light"].map((part) => <g key={part} data-part={part}>{tracks.map((one) => <path key={one.id} d={one.d} pathLength={part === "light" ? 100 : undefined} data-lit={one.lit || undefined} />)}</g>)}</svg>
            <ol>{steps.map((one) => { const how = state(one), who = by(one); return (
              <li key={one.id} data-state={how} data-on={one.id === shown.id || undefined} data-near={drag?.on === one.id || undefined} style={{ transform: `translate(${at(one.id).x}px, ${at(one.id).y}px)` }}>
                <button type="button" aria-pressed={one.id === shown.id} aria-label={`${one.title}. ${how === "done" ? `Done by ${name(who)}` : how === "busy" ? `${name(who)} is working` : how === "open" ? "Open" : `Closed until ${waits(one).join(" and ")}`}`} onClick={() => { feel("tick"); setPick(one.id); }}>
                  <span className="bora-railway__stop">{who ? <AiLogo key={who} brand={who} size={27} label={null} /> : how === "shut" ? <DeskIcon name="lock" size={16} /> : <DeskIcon name="plus" size={18} />}{how === "done" && <i><DeskIcon name="check" size={11} /></i>}</span>
                  <span className="bora-railway__name"><small>{one.id}</small>{one.title}</span>
                </button></li>); })}</ol>
            {Object.entries(mine).map(([id, job]) => { const from = steps.find((one) => one.id === id)?.needs?.[0]; return job.state === "busy" && from ? <span key={id} className="bora-railway__ride" style={{ offsetPath: `path("${way(from, id)}")` } as CSSProperties} aria-hidden="true"><AiLogo brand={job.by} size={20} label={null} /></span> : null; })}
            {drag && <span className="bora-railway__hold" data-on={drag.on ? "" : undefined} style={{ transform: `translate(${drag.on ? at(drag.on).x : drag.x}px, ${drag.on ? at(drag.on).y : drag.y}px)` }} aria-hidden="true"><AiLogo brand={drag.brand} size={28} label={null} /></span>}
          </div></div>
          <div className="bora-railway__depot" role="group" aria-label="Agents"><p>Drag one onto an open station</p>{agents.map((one) => { const did = steps.filter((step) => state(step) === "done" && by(step) === one.brand).length, busy = Object.values(mine).filter((job) => job.by === one.brand && job.state === "busy").length; return (
            <button key={one.brand} type="button" aria-pressed={agent === one.brand} disabled={!!one.problem} data-away={drag?.brand === one.brand || undefined}
              onClick={() => { feel("tick"); setAgent(one.brand); }} onPointerDown={(event) => { if (event.button) return; event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.dataset.from = `${event.clientX} ${event.clientY}`; }}
              onPointerMove={(event) => { const el = event.currentTarget; if (!el.hasPointerCapture(event.pointerId)) return; const [fx, fy] = (el.dataset.from ?? "0 0").split(" ").map(Number); if (drag || Math.hypot(event.clientX - fx, event.clientY - fy) > 5) follow(event, one.brand); }}
              onPointerUp={() => { if (drag) { setAgent(one.brand); const to = steps.find((step) => step.id === drag.on); if (to) launch(to, one.brand); } setDrag(undefined); }} onPointerCancel={() => setDrag(undefined)}>
              <AiLogo brand={one.brand} size={26} label={null} /><span><strong>{one.name}</strong><small>{one.problem ?? (busy ? busy === 1 ? "On the track" : `On ${busy} steps` : did ? `Finished ${did}` : "Ready")}</small></span></button>); })}</div>
        </section>
        <div className="bora-railway__low">
          <section className="bora-railway__step" aria-label={shown.title}><div key={shown.id}><p><small>{shown.id}</small><span className="bora-desk__state" data-tone={now === "done" ? "good" : now === "shut" ? undefined : "main"}>{now === "done" ? `Done by ${name(by(shown))}` : now === "busy" ? `${name(by(shown))} is on it` : now === "open" ? "Open" : `Closed until ${waits(shown).join(" and ")}`}</span></p>
            <h3>{shown.title}</h3><p>{shown.about}</p>
            <dl><div><dt>Where</dt><dd>{shown.repo}</dd></div><div><dt>Branch</dt><dd><code>{shown.branch}</code></dd></div><div><dt>{now === "done" ? "Opened" : "It opens"}</dt><dd>{(now === "done" ? after(shown.id) : free(shown)).map((one) => one.title).join(", ") || (after(shown.id).length ? "Nothing until the other track arrives" : "The launch")}</dd></div></dl></div>
            <footer>{now === "open" ? <button type="button" className="bora-desk__btn" data-main="" disabled={!agent} onClick={() => launch(shown)}>{agent && <AiLogo brand={agent} size={17} label={null} />}Send {name(agent)}</button> : <span>{now === "busy" ? "You can keep going with another open station." : now === "shut" ? "It opens by itself." : ""}</span>}</footer></section>
          <section className="bora-railway__log" aria-label="Arrivals"><h3>Arrivals</h3><ol aria-live="polite">{[...news, ...log].slice(0, 5).map((one) => <li key={one.id}><time>{one.time}</time><strong>{one.title}</strong><span>{one.note}</span></li>)}</ol></section>
        </div>
      </div>
    </DeskFrame>
  );
}

const css = `
.bora-railway { display: grid; gap: 14px; padding: 2px 22px 20px; }
.bora-railway__yard { position: relative; overflow: hidden; border-radius: 22px; background: radial-gradient(90% 120% at 50% -10%, color-mix(in srgb, var(--_accent) 7%, transparent), transparent 70%), color-mix(in srgb, var(--_ink) 2.5%, var(--_surface)); box-shadow: 0 0 0 1px var(--_edge); }
.bora-railway__yard > header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 16px; padding: 17px 20px 0; color: var(--_muted); } .bora-railway__yard > header strong { margin-right: 6px; color: var(--_ink); font-size: 15px; } .bora-railway__yard > header ul { display: flex; gap: 16px; } .bora-railway__yard > header li { display: flex; align-items: center; gap: 7px; font-size: 12.5px; } .bora-railway__yard > header li::before { content: ""; box-sizing: border-box; width: 9px; height: 9px; border-radius: 3px; background: var(--_accent); } .bora-railway__yard > header li:nth-child(2)::before { border: 1.5px solid var(--_accent); background: none; } .bora-railway__yard > header li:nth-child(3)::before { background: color-mix(in srgb, var(--_ink) 20%, transparent); }
.bora-railway__scroll { overflow: auto hidden; scrollbar-width: none; } .bora-railway__map { position: relative; min-width: 760px; } .bora-railway__map svg:not(li svg, span svg) { position: absolute; inset: 0; }
.bora-railway__map > svg path { fill: none; stroke: color-mix(in srgb, var(--_ink) 11%, var(--_surface)); stroke-width: 13; stroke-dasharray: 2 9; } .bora-railway__map > svg [data-part="rail"] path { stroke: color-mix(in srgb, var(--_ink) 17%, var(--_surface)); stroke-width: 3; stroke-dasharray: none; }
.bora-railway__map > svg [data-part="light"] path { stroke: var(--_accent); stroke-width: 3; stroke-dasharray: 100; stroke-dashoffset: 100; transition: stroke-dashoffset 1300ms var(--_ease); } .bora-railway__map > svg [data-part="light"] path[data-lit] { stroke-dashoffset: 0; }
.bora-railway__map li { position: absolute; top: 0; left: 0; width: 0; height: 0; } .bora-railway__map li > button { position: absolute; top: -27px; left: -72px; display: grid; justify-items: center; gap: 9px; width: 144px; border-radius: 18px; text-align: center; }
.bora-railway__stop { position: relative; display: grid; place-items: center; box-sizing: border-box; width: 54px; height: 54px; border-radius: 18px; background: #1d1d1f; color: var(--_muted); box-shadow: inset 0 0 0 1px var(--_edge), 0 0 0 6px var(--_surface); transition: scale 420ms cubic-bezier(0.3, 1.5, 0.5, 1), box-shadow 320ms, background-color 320ms; } :where([data-tone="light"]) .bora-railway__stop { background: #fff; } .bora-railway__stop > svg { animation: bora-railway-in 520ms var(--_ease) backwards; }
.bora-railway li button:hover .bora-railway__stop { scale: 1.06; } .bora-railway li button:active .bora-railway__stop { scale: 0.96; } .bora-railway li[data-on] .bora-railway__stop { box-shadow: inset 0 0 0 1px var(--_edge), 0 0 0 3px var(--_surface), 0 0 0 5px var(--_ink); }
.bora-railway li[data-state="open"] .bora-railway__stop { background: color-mix(in srgb, var(--_accent) 15%, var(--_surface)); color: var(--_accent); } .bora-railway li[data-state="open"] .bora-railway__stop::before { content: ""; position: absolute; inset: 0; border-radius: 18px; box-shadow: inset 0 0 0 1.5px var(--_accent); animation: bora-railway-call 2.4s var(--_ease) infinite; } .bora-railway li[data-near] .bora-railway__stop { scale: 1.2; background: var(--_accent); }
.bora-railway li[data-state="busy"] .bora-railway__stop > svg { animation: bora-railway-in 500ms 900ms var(--_ease) backwards; } .bora-railway li[data-state="busy"] .bora-railway__stop::after { content: ""; position: absolute; inset: -1px; padding: 2.5px; border-radius: 19px; background: conic-gradient(from var(--bora-railway-turn), transparent 15%, var(--_accent)); mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); animation: bora-railway-turn 1.5s linear infinite; }
.bora-railway__stop > i { position: absolute; right: -5px; bottom: -5px; display: grid; place-items: center; width: 19px; height: 19px; border-radius: 50%; background: var(--_accent); color: #17150f; box-shadow: 0 0 0 3px var(--_surface); animation: bora-railway-pop 520ms cubic-bezier(0.3, 1.6, 0.5, 1); } .bora-railway__stop > i svg { stroke-width: 3; }
.bora-railway__name { display: grid; line-height: 17px; font-weight: 500; text-wrap: balance; } .bora-railway__name small { color: var(--_muted); font-size: 12px; font-weight: 440; } .bora-railway li[data-state="shut"] .bora-railway__name { color: var(--_muted); font-weight: 440; }
.bora-railway__ride, .bora-railway__hold { position: absolute; top: 0; left: 0; z-index: 3; display: grid; place-items: center; pointer-events: none; } .bora-railway__ride { width: 34px; height: 34px; border-radius: 12px; background: #2a2a2d; box-shadow: 0 8px 18px rgb(0 0 0 / 0.5); offset-rotate: 0deg; offset-distance: 100%; opacity: 0; animation: bora-railway-ride 1250ms cubic-bezier(0.5, 0, 0.2, 1); }
.bora-railway__hold { width: 52px; height: 52px; margin: -26px; border-radius: 18px; background: #2c2c2f; box-shadow: 0 18px 34px rgb(0 0 0 / 0.5), inset 0 1px 0 rgb(255 255 255 / 0.14); } .bora-railway__hold[data-on] { transition: transform 240ms var(--_ease); } .bora-railway[data-drag] { cursor: grabbing; user-select: none; }
.bora-railway__depot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 12px 14px 14px 20px; border-top: 1px solid var(--_hair); } .bora-railway__depot > p { flex: 1; min-width: 200px; color: var(--_muted); }
.bora-railway__depot > button { display: flex; align-items: center; gap: 11px; min-width: 172px; min-height: 50px; padding: 5px 16px 5px 11px; border-radius: 16px; background: color-mix(in srgb, var(--_ink) 4%, transparent); touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab; transition: background-color 240ms, box-shadow 240ms, opacity 240ms; } .bora-railway__depot > button:hover:not(:disabled) { background: color-mix(in srgb, var(--_ink) 8%, transparent); } .bora-railway__depot > button[aria-pressed="true"] { box-shadow: inset 0 0 0 1.5px var(--_accent); } .bora-railway__depot > button:disabled { cursor: not-allowed; } .bora-railway__depot > button:disabled > svg, .bora-railway__depot > button[data-away] > svg { opacity: 0.35; } .bora-railway__depot > button span { display: grid; line-height: 17px; } .bora-railway__depot small { color: var(--_muted); font-size: 12px; } .bora-railway__depot :disabled small { color: var(--_danger); }
.bora-railway__low { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 14px; } .bora-railway__step, .bora-railway__log { padding: 17px 20px 18px; border-radius: 22px; box-shadow: 0 0 0 1px var(--_edge); } .bora-railway__step { display: flex; flex-direction: column; } .bora-railway__step > div { flex: 1; animation: bora-railway-in 420ms var(--_ease); }
.bora-railway__step p:first-child { display: flex; justify-content: space-between; color: var(--_muted); } .bora-railway__step small { font-size: inherit; } .bora-railway__step h3 { margin: 3px 0 4px; font-size: 20px; letter-spacing: -0.03em; line-height: 27px; } .bora-railway__step h3 + p { max-width: 58ch; color: var(--_muted); text-wrap: pretty; }
.bora-railway__step dl { margin: 13px 0 15px; } .bora-railway__step dl > div { display: grid; grid-template-columns: 82px minmax(0, 1fr); padding: 4px 0; } .bora-railway__step dt { color: var(--_muted); } .bora-railway__step code { font: 12.5px/19px ui-monospace, "SF Mono", Menlo, monospace; } .bora-railway__step footer { display: flex; align-items: center; min-height: 38px; color: var(--_muted); } .bora-railway__step .bora-desk__btn { min-height: 38px; padding: 0 18px 0 14px; border-radius: 19px; }
.bora-railway__log ol { margin-top: 9px; } .bora-railway__log li { display: grid; grid-template-columns: 48px minmax(0, 1fr); padding: 7px 0; animation: bora-railway-in 560ms var(--_ease); } .bora-railway__log :is(time, span) { color: var(--_muted); } .bora-railway__log strong { overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; } .bora-railway__log span { grid-column: 2; } .bora-railway__log li + li { border-top: 1px solid var(--_hair); }
@property --bora-railway-turn { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
@keyframes bora-railway-turn { to { --bora-railway-turn: 360deg; } } @keyframes bora-railway-in { from { opacity: 0; filter: blur(5px); scale: 0.96; } } @keyframes bora-railway-pop { from { scale: 0; } } @keyframes bora-railway-call { from { opacity: 0.9; } 70%, to { opacity: 0; scale: 1.42; } } @keyframes bora-railway-ride { from { offset-distance: 0%; opacity: 0; scale: 0.6; } 14%, 86% { opacity: 1; scale: 1; } to { offset-distance: 100%; opacity: 0; scale: 1.2; } }
@container (max-width: 760px) { .bora-railway { padding: 2px 12px 14px; } .bora-railway__low { grid-template-columns: minmax(0, 1fr); } .bora-railway__depot { padding: 12px; } .bora-railway__depot > p { flex-basis: 100%; } .bora-railway__depot > button { flex: 1 1 40%; min-width: 0; gap: 9px; padding: 5px 8px 5px 10px; white-space: nowrap; } }
@container (max-width: 400px) { .bora-railway__depot > button { flex-basis: 100%; } }
@media (prefers-reduced-motion: reduce) { .bora-railway *, .bora-railway *::before, .bora-railway *::after { transition: none !important; animation: none !important; } }
`;
