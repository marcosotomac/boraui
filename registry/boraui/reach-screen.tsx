"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AppLogo, appTitle, type AppName } from "./app-logo";
import { DeskFrame, DeskIcon, type DeskFrameProps } from "./desk-frame";
import { RollingNumber } from "./rolling-number";
import { SegmentedControl } from "./segmented-control";
import { feel } from "./touch-feel";

export type ReachFlow = { /** The kind of piece: Long talks, Field notes… */ format: string; app: AppName; minutes: number; /** Leave it out when the app doesn’t say. */ earned?: number };
export type ReachScreenProps = {
  frame: Omit<DeskFrameProps, "children">;
  flows: ReachFlow[];
  /** Pieces of the period, the best first. */
  pieces: { id: string; title: string; format: string; app: AppName; minutes: number; earned: number; when: string }[];
  onTell?: (app: AppName) => void;
};

const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n), count = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n), W = 1000, H = 344, GAP = 20;
/** What a thousand minutes paid, only where it is known. */
const rate = (list: ReachFlow[]) => { const known = list.filter((one) => one.earned !== undefined); const minutes = known.reduce((a, one) => a + one.minutes, 0); return minutes ? (known.reduce((a, one) => a + one.earned!, 0) / minutes) * 1000 : 0; };

/** Moves a list of numbers toward the new one, so the bands pour instead of jumping. */
function usePour(goal: number[]) {
  const [now, setNow] = useState(goal), at = useRef(goal), key = goal.map((n) => n.toFixed(2)).join();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || at.current.length !== goal.length) { at.current = goal; setNow(goal); return; }
    const from = at.current, start = performance.now(); let frame = 0;
    const step = (time: number) => { const t = Math.min(1, Math.max(0, (time - start) / 820)), k = 1 - (1 - t) ** 4; at.current = from.map((n, i) => n + (goal[i] - n) * k); setNow(at.current); if (t < 1) frame = requestAnimationFrame(step); };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key]);
  return now.length === goal.length ? now : goal;
}

/** Where the time people give you goes, and what comes back. Minutes enter on the left; turn them into money and watch which band swells. */
export function ReachScreen({ frame, flows, pieces, onTell }: ReachScreenProps) {
  const id = useId().replace(/\W/g, ""), [size, setSize] = useState<"minutes" | "earned">("minutes"), [over, setOver] = useState<{ format?: string; app?: AppName }>({}), [pin, setPin] = useState<string>();
  const formats = [...new Set(flows.map((one) => one.format))], apps = [...new Set(flows.map((one) => one.app))], total = (list: ReachFlow[], what: "minutes" | "earned") => list.reduce((sum, one) => sum + (one[what] ?? 0), 0), known = rate(flows);
  const focus = { format: over.format ?? (over.app ? undefined : pin), app: over.app }, lit = (one: ReachFlow) => (!focus.format || one.format === focus.format) && (!focus.app || one.app === focus.app), some = !!(focus.format || focus.app);
  // Heights of every band on its two sides, in the order the lists are drawn
  const weigh = (one: ReachFlow) => size === "minutes" ? one.minutes : one.earned ?? 0, sum = flows.reduce((a, one) => a + weigh(one), 0), room = H - GAP * (Math.max(formats.length, apps.length) - 1), goal = flows.map((one) => (weigh(one) / sum) * room), thick = usePour(goal);
  const lay = (names: string[], of: (one: ReachFlow) => string, then: (one: ReachFlow) => string, rest: string[]) => { const high = names.map((name) => flows.reduce((a, one, i) => a + (of(one) === name ? thick[i] : 0), 0)), space = names.length > 1 ? (H - high.reduce((a, b) => a + b, 0)) / (names.length - 1) : 0; let y = 0; const start = new Map<number, number>(), node = new Map<string, { y: number; h: number }>(); names.forEach((name, n) => { node.set(name, { y, h: high[n] }); let inside = y; rest.forEach((other) => flows.forEach((one, i) => { if (of(one) === name && then(one) === other) { start.set(i, inside); inside += thick[i]; } })); y += high[n] + space; }); return { start, node }; };
  const a = lay(formats, (one) => one.format, (one) => one.app, apps), b = lay(apps, (one) => one.app, (one) => one.format, formats);
  const best = flows.filter((one) => one.earned !== undefined).sort((x, y) => y.earned! / y.minutes - x.earned! / x.minutes)[0], silent = apps.filter((app) => flows.some((one) => one.app === app && one.earned === undefined)), quiet = total(flows.filter((one) => one.earned === undefined), "minutes"), list = pieces.filter((one) => !pin || one.format === pin);
  const enter = (part: typeof over) => ({ onPointerEnter: () => setOver(part), onPointerLeave: () => setOver({}), onFocus: () => setOver(part), onBlur: () => setOver({}) });
  return (
    <DeskFrame {...frame}>
      <style href="bora-reach-screen" precedence="default">
        {css}
      </style>
      <div className="bora-pour">
        <dl className="bora-pour__sum"><div><dt>Time people gave you</dt><dd><RollingNumber value={total(flows.filter(lit), "minutes")} format={{ notation: "compact", maximumFractionDigits: 2 }} /> <small>minutes</small></dd></div><div><dt>What came back</dt><dd><RollingNumber value={total(flows.filter(lit), "earned")} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} /></dd></div><div><dt>For a thousand minutes</dt><dd>{rate(flows.filter(lit)) ? <RollingNumber value={rate(flows.filter(lit))} format={{ style: "currency", currency: "USD" }} /> : "Unknown"}</dd></div>{quiet > 0 && <div><dt>Nobody told you</dt><dd data-quiet="">{count(quiet)} <small>minutes on {silent.map((app) => appTitle(app)).join(", ")}</small></dd></div>}</dl>
        <section className="bora-desk__card" aria-label="From time to money"><header><h3>From time to money</h3><span>{size === "minutes" ? "Each band is time" : "Each band is money"}</span><SegmentedControl label="What the bands measure" value={size} onChange={(next) => { feel("tick"); setSize(next); }} options={[{ value: "minutes", label: "Minutes" }, { value: "earned", label: "Money" }]} /></header>
          <div className="bora-pour__flow">
            <ul className="bora-pour__in">{formats.map((format) => { const mine = flows.filter((one) => one.format === format), node = a.node.get(format)!; return <li key={format} style={{ top: `${((node.y + node.h / 2) / H) * 100}%` }} data-off={(some && !mine.some(lit)) || undefined}><button type="button" aria-pressed={pin === format} {...enter({ format })} onClick={() => { feel("tick"); setPin(pin === format ? undefined : format); }}><strong>{format}</strong><span>{size === "minutes" ? `${count(total(mine, "minutes"))} min` : money(total(mine, "earned"))}</span></button></li>; })}</ul>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={flows.map((one) => `${one.format} on ${appTitle(one.app)}: ${count(one.minutes)} minutes, ${one.earned === undefined ? "money unknown" : money(one.earned)}`).join(". ")}>
              <defs><pattern id={`${id}h`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9" stroke="var(--_line)" strokeWidth="2.5" opacity=".5" /></pattern></defs>
              {flows.map((one, i) => ({ one, i })).sort((x, y) => Number(x.one === best) - Number(y.one === best) || Number(x.one.earned !== undefined) - Number(y.one.earned !== undefined)).map(({ one, i }) => { const y0 = a.start.get(i)!, y1 = b.start.get(i)!, h = Math.max(0, thick[i] - 1), strong = one === best; return h > 0.2 && <path key={`${one.format}${one.app}`} d={`M8 ${y0}C${W * 0.46} ${y0} ${W * 0.54} ${y1} ${W - 8} ${y1}V${y1 + h}C${W * 0.54} ${y1 + h} ${W * 0.46} ${y0 + h} 8 ${y0 + h}Z`} data-best={strong || undefined} data-off={(some && !lit(one)) || undefined} data-on={(some && lit(one)) || undefined} fill={one.earned === undefined ? `url(#${id}h)` : undefined} {...enter({ format: one.format, app: one.app })} />; })}
              {[...a.node.values()].map((node, i) => <rect key={i} width="6" y={node.y} height={Math.max(1, node.h - 1)} rx="3" />)}{[...b.node.values()].map((node, i) => <rect key={i} x={W - 6} width="6" y={node.y} height={Math.max(1, node.h - 1)} rx="3" />)}
            </svg>
            <ul className="bora-pour__out">{apps.map((app) => { const mine = flows.filter((one) => one.app === app), node = b.node.get(app)!, mute = mine.every((one) => one.earned === undefined); return <li key={app} style={{ top: `${((node.y + node.h / 2) / H) * 100}%` }} data-off={(some && !mine.some(lit)) || undefined}><div {...enter({ app })}><AppLogo app={app} size={22} label={null} /><p><strong>{appTitle(app)}</strong>{mute ? <span>Doesn’t say what it paid</span> : <span>{money(total(mine.filter(lit), "earned") || total(mine, "earned"))}, <b data-good={rate(mine) > known || undefined}>${rate(mine).toFixed(2)}</b> for a thousand</span>}{mute && onTell && <button type="button" onClick={() => onTell(app)}>Tell it yourself</button>}</p></div></li>; })}</ul>
          </div></section>
        <div className="bora-pour__low">
          <section className="bora-pour__next" aria-label="What to do next"><p><AppLogo app={best.app} size={20} label={null} />Do more of this</p><h3>{best.format}, on {appTitle(best.app)}</h3><p>A thousand minutes there pay ${((best.earned! / best.minutes) * 1000).toFixed(2)}. That is {(((best.earned! / best.minutes) * 1000 / known - 1) * 100).toFixed(0)}% more than your average, and only {((best.minutes / total(flows, "minutes")) * 100).toFixed(0)}% of your time goes there.</p><button type="button" className="bora-desk__btn" onClick={() => { feel("tap"); setPin(pin === best.format ? undefined : best.format); }}>{pin === best.format ? "See everything" : "See where it goes"}</button></section>
          <section className="bora-desk__card" aria-label="Pieces"><header><h3>Pieces</h3><span>{pin ?? "All of them"}</span>{pin && <button type="button" className="bora-pour__clear" onClick={() => setPin(undefined)}>Clear</button>}</header><ol className="bora-pour__list">{list.slice(0, 5).map((one) => <li key={one.id}><AppLogo app={one.app} size={18} label={appTitle(one.app)} /><p><strong>{one.title}</strong><span>{one.format}, {one.when}</span></p><span>{count(one.minutes)} min</span><b>{money(one.earned)}</b></li>)}{!list.length && <li><DeskIcon name="folder" /><p>Nothing here yet.</p></li>}</ol></section>
        </div>
      </div>
    </DeskFrame>
  );
}

const css = `
.bora-pour { display: grid; gap: 14px; padding: 4px 22px 20px; } .bora-pour__sum { display: flex; flex-wrap: wrap; gap: 10px 0; } .bora-pour__sum > div { padding: 0 32px; } .bora-pour__sum > div:first-child { padding-left: 0; } .bora-pour__sum > div + div { border-left: 1px solid var(--_hair); } .bora-pour__sum :is(dt, small) { color: var(--_muted); } .bora-pour__sum dd { font-size: 28px; font-weight: 540; letter-spacing: -0.045em; line-height: 38px; } .bora-pour__sum small { font-size: 14px; font-weight: 440; letter-spacing: -0.01em; } .bora-pour__sum [data-quiet] { color: var(--_muted); }
.bora-pour__flow { display: grid; grid-template-columns: 148px minmax(0, 1fr) 224px; height: 344px; margin: 6px 0 4px; } .bora-pour__flow svg:not(li svg) { display: block; width: 100%; height: 100%; } .bora-pour__flow ul { position: relative; } .bora-pour__flow li { position: absolute; right: 0; left: 0; transform: translateY(-50%); transition: opacity 280ms; } .bora-pour__flow li[data-off] { opacity: 0.32; }
.bora-pour__in button { display: grid; width: calc(100% - 9px); padding: 7px 10px; border-radius: 12px; text-align: right; transition: background-color 240ms; } .bora-pour__in button:hover { background: var(--_subtle); } .bora-pour__in button[aria-pressed="true"] { background: var(--_raise); } .bora-pour__in span { color: var(--_muted); } .bora-pour__out li > div { display: grid; grid-template-columns: 24px minmax(0, 1fr); align-items: start; gap: 11px; padding-left: 16px; } .bora-pour__out li svg { margin-top: 1px; } .bora-pour__out p { display: grid; justify-items: start; } .bora-pour__out span { color: var(--_muted); } .bora-pour__out b { font-weight: 500; } .bora-pour__out b[data-good] { color: color-mix(in srgb, var(--_accent) 70%, var(--_ink)); font-weight: 560; } .bora-pour__out button, .bora-pour .bora-pour__clear { min-height: 24px; color: var(--_ink); text-decoration: underline; text-decoration-color: var(--_line); text-underline-offset: 3px; }
.bora-pour__flow path:not(pattern path, li path) { transition: opacity 280ms, fill 280ms; } .bora-pour__flow path:not([fill], pattern path, li path) { fill: color-mix(in srgb, var(--_ink) 10%, var(--_surface)); } .bora-pour__flow path[data-best]:not([fill]) { fill: color-mix(in srgb, var(--_accent) 52%, var(--_surface)) !important; } .bora-pour__flow path[data-on]:not([fill]) { fill: color-mix(in srgb, var(--_accent) 60%, var(--_surface)) !important; } .bora-pour__flow path[data-off] { opacity: 0.35; } .bora-pour__flow rect { fill: var(--_ink); }
.bora-pour__low { display: grid; grid-template-columns: 330px minmax(0, 1fr); gap: 14px; } .bora-pour__next { display: flex; flex-direction: column; align-items: start; padding: 17px 19px 18px; border-radius: 19px; background: var(--_raise); } .bora-pour__next > p:first-child { display: flex; align-items: center; gap: 9px; color: var(--_muted); } .bora-pour__next h3 { margin: 9px 0 5px; font-size: 20px; letter-spacing: -0.03em; line-height: 25px; text-wrap: balance; } .bora-pour__next h3 + p { color: color-mix(in srgb, var(--_ink) 74%, transparent); text-wrap: pretty; } .bora-pour__next .bora-desk__btn { margin-top: auto; } .bora-pour__next h3 + p { padding-bottom: 14px; }
.bora-pour__list li { display: grid; grid-template-columns: 22px minmax(0, 1fr) auto 62px; align-items: center; gap: 13px; min-height: 48px; animation: bora-pour-in 420ms var(--_ease); } .bora-pour__list li + li { border-top: 1px solid var(--_hair); } .bora-pour__list p { display: grid; } .bora-pour__list p strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .bora-pour__list span { color: var(--_muted); } .bora-pour__list b { font-weight: 540; text-align: right; }
@keyframes bora-pour-in { from { opacity: 0; filter: blur(4px); transform: translateY(5px); } }
@container (max-width: 1040px) { .bora-pour__low { grid-template-columns: minmax(0, 1fr); } }
@container (max-width: 720px) { .bora-pour { padding: 4px 12px 14px; } .bora-pour__sum > div { flex: 1 0 40%; box-sizing: border-box; padding: 0 12px; } .bora-pour__sum > div:nth-child(odd) { padding-left: 0; border-left: 0; } .bora-pour__sum dd { font-size: 23px; line-height: 30px; } .bora-pour__sum dd small { display: block; line-height: 18px; } .bora-pour__list li { grid-template-columns: 22px minmax(0, 1fr) auto; } .bora-pour__list li > span { display: none; } .bora-pour__flow { grid-template-columns: 74px minmax(0, 1fr) 98px; } .bora-pour__in span { white-space: nowrap; } .bora-pour__in button { width: calc(100% - 4px); padding: 6px 2px; font-size: 12px; line-height: 16px; } .bora-pour__out li > div { grid-template-columns: minmax(0, 1fr); gap: 3px; padding-left: 9px; font-size: 12.5px; line-height: 16px; } .bora-pour .bora-pour__clear, .bora-pour__out button { min-height: 32px; } }
@media (prefers-reduced-motion: reduce) { .bora-pour * { transition: none !important; animation: none !important; } }
`;
