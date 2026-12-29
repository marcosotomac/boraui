"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AiLogo } from "../../registry/boraui/ai-logo";
import { AppLogo } from "../../registry/boraui/app-logo";
import { BranchBridge } from "../../registry/boraui/branch-bridge";
import { BuildStrip } from "../../registry/boraui/build-strip";
import { ClimbBars } from "../../registry/boraui/climb-bars";
import { CommitGlow } from "../../registry/boraui/commit-glow";
import { DegreeBars } from "../../registry/boraui/degree-bars";
import { FlightArc } from "../../registry/boraui/flight-arc";
import { Glance, GlanceScrub, useGlide } from "../../registry/boraui/glance";
import { LiveIsland, type IslandTask } from "../../registry/boraui/live-island";
import { LoadDials } from "../../registry/boraui/load-dials";
import { PingLine } from "../../registry/boraui/ping-line";
import { PulseZones } from "../../registry/boraui/pulse-zones";
import { RunMap } from "../../registry/boraui/run-map";
import { SafeDial } from "../../registry/boraui/safe-dial";
import { SleepSteps, type SleepStage } from "../../registry/boraui/sleep-steps";
import { WaterFill } from "../../registry/boraui/water-fill";
import type { Examples } from "./shared";
import "./glances.css";

/** The same numbers on the server and here. */
const chance = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Counts while it is on screen, and rests when nobody looks. */
function useBeat(every: number) {
  const box = useRef<HTMLDivElement>(null), [beat, setBeat] = useState(0);
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const watch = new IntersectionObserver(([entry]) => { clearInterval(timer); if (entry.isIntersecting) timer = setInterval(() => { if (!document.hidden) setBeat((now) => now + 1); }, every); });
    watch.observe(box.current!);
    return () => { watch.disconnect(); clearInterval(timer); };
  }, [every]);
  return [box, beat] as const;
}
type Bare = { bare?: boolean };
const Vercel = () => <svg viewBox="0 0 34 34" role="img" aria-label="Vercel"><path fill="#fff" d="m17 4 16 27H1Z" /></svg>;

const past = Array.from({ length: 133 }, (_, i) => (chance(i) < 0.26 ? 0 : Math.ceil(chance(i + 400) ** 2 * 5)));
function Commits({ bare }: Bare) {
  const [box, beat] = useBeat(3600);
  return <div ref={box}><CommitGlow bare={bare} days={[...past.slice(0, -1), past[132] + beat]} /></div>;
}
function Build({ bare, ends = "ready" }: Bare & { ends?: "ready" | "failed" }) {
  const [box, beat] = useBeat(420), at = beat % 40, part = Math.min(1, (at + 6) / 30), over = ends === "failed" ? at >= 17 : at >= 25;
  return <div ref={box}><BuildStrip bare={bare} status={over ? ends : "building"} progress={ends === "failed" ? Math.min(0.72, part) : part} seconds={38 + Math.min(at, ends === "failed" ? 17 : 25) * 2} branch={ends === "failed" ? "try-new-router" : "main"} commit={ends === "failed" ? "b81d03e" : "7e2c4fa"} logo={<Vercel />} /></div>;
}
const ping = (i: number, high: number) => 40 + Math.sin(i / 7) * 9 + Math.sin(i / 2.7) * 4 + chance(i) * 9 + (high && i % 46 > 33 && i % 46 < 41 ? high : 0);
function Ping({ bare, high = 0 }: Bare & { high?: number }) {
  const [box, beat] = useBeat(900);
  return <div ref={box}><PingLine bare={bare} values={Array.from({ length: 46 }, (_, i) => ping(i + beat, high))} limit={high ? 90 : undefined} label={high ? "Search" : "API"} side={high ? "Search" : "API p95"} times={["09:09", "09:39", "10:09"]} /></div>;
}
function Water({ bare, still }: Bare & { still?: boolean }) {
  const [value, set] = useState(1.6);
  return <WaterFill bare={bare} value={value} goal={2.5} onChange={still ? undefined : set} />;
}
function Load({ bare, hot }: Bare & { hot?: boolean }) {
  const [box, beat] = useBeat(1700);
  return <div ref={box}><LoadDials bare={bare} label={hot ? "Busy machine" : "Machine"} items={[{ id: "cpu", label: "CPU", value: hot ? 90 + chance(beat) * 9 : Math.round(56 + (chance(beat + 3) - 0.5) * (beat ? 34 : 0)) }, { id: "ram", label: "RAM", value: Math.round(71 + (chance(beat + 9) - 0.5) * (beat ? 8 : 0)) }]} /></div>;
}
function Bridge({ bare }: Bare) {
  const [merged, setMerged] = useState(false);
  useEffect(() => { if (!merged) return; const back = setTimeout(() => setMerged(false), 5200); return () => clearTimeout(back); }, [merged]);
  return <BranchBridge bare={bare} number={248} added={184} removed={32} commits={["Remove the tax line", "Round once", "Test two rates"]} merged={merged} onMerge={() => setMerged(true)} />;
}
const beatAt = (i: number): [number, number] => { const mid = 128 + Math.sin(i / 4.6) * 11 + Math.sin(i / 1.9) * 4; return [Math.round(mid - 3 - chance(i) * 3), Math.round(mid + 3 + chance(i + 50) * 5)]; };
function Pulse({ bare }: Bare) {
  const [box, beat] = useBeat(1900), history = Array.from({ length: 36 }, (_, i) => beatAt(i + beat));
  return <div ref={box}><PulseZones bare={bare} bpm={history[35][1]} history={history} /></div>;
}
const Flight = ({ bare, landed }: Bare & { landed?: boolean }) => landed ? <FlightArc from="CUZ" to="LIM" departs="06:10" arrives="07:35" minutes={85} progress={1} color="#5fe08a" /> : <FlightArc bare={bare} from="LIM" to="CDG" departs="19:35" arrives="14:20" minutes={705} progress={0.52} />;
const hill = Array.from({ length: 48 }, (_, i) => 334 + Math.exp(-(((i - 23) / 7.5) ** 2)) * 62 + Math.exp(-(((i - 51) / 9) ** 2)) * 110 + Math.sin(i) * 3 + chance(i) * 3);
const Climb = ({ bare }: Bare) => <ClimbBars bare={bare} heights={hill} times={["−30 min", "−15", "Now"]} />;
const way: [number, number][] = [[30, 146], [50, 138], [44, 104], [98, 86], [88, 46], [146, 27], [160, 82], [187, 76], [199, 118], [148, 133], [138, 97], [112, 101]];
function Run({ bare, going }: Bare & { going?: boolean }) {
  const [box, beat] = useBeat(700);
  return <div ref={box}><RunMap bare={bare} distance={5.24} seconds={1602} route={way} progress={going ? (beat % 60) / 50 : 1} /></div>;
}
function Degrees({ bare, set: hand }: Bare & { set?: boolean }) {
  const [value, set] = useState(hand ? 21 : 23);
  return hand ? <DegreeBars value={value} low={15} high={28} onChange={set} label="Living room" side={value < 19 ? "Cooling" : value > 23 ? "Warming" : "Just right"} /> : <DegreeBars bare={bare} value={value} low={16} high={27} side="Clear" />;
}
const night: [SleepStage, number][] = [["light", 24], ["deep", 22], ["light", 21], ["dream", 19], ["light", 30], ["deep", 34], ["light", 25], ["dream", 40], ["awake", 5], ["light", 26], ["deep", 26], ["light", 32], ["dream", 24], ["light", 38], ["dream", 17], ["awake", 4], ["light", 17], ["dream", 27], ["light", 40]];
const Sleep = ({ bare }: Bare) => <SleepSteps bare={bare} start="23:16" stages={night.map(([stage, minutes]) => ({ stage, minutes }))} />;

/** All of them on one black wall. */
export const GlanceWall = () => <div className="g-wall"><div><Commits bare /></div><div><Load bare /></div><div><Ping bare /></div><div><Sleep bare /></div><div><Bridge bare /></div><div><Flight bare /></div><div><Pulse bare /></div><div><Climb bare /></div><div><Run bare /></div><div><Water bare /></div><div><Build bare /></div><div><Degrees bare /></div></div>;

function Own() {
  const [at, setAt] = useState<number>(), line = useRef<SVGPathElement>(null), left = Array.from({ length: 30 }, (_, i) => Math.round(100 - i * 1.4 - Math.sin(i / 3) * 4)), here = Math.round((at ?? 1) * 29);
  useGlide(left, (now) => line.current!.setAttribute("d", `M${now.map((value, i) => `${((i * 412) / 29).toFixed(1)} ${(90 - value * 0.8).toFixed(1)}`).join("L")}`), { from: 50, stagger: 12 });
  return <Glance label="Battery" value={left[here]} unit="%" side={at === undefined ? "6 h left" : `${29 - here} min ago`} color="#5fe08a" icon={<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" strokeWidth="2.6"><rect x="2" y="9" width="26" height="16" rx="5" /><rect x="5.5" y="12.5" width="14" height="9" rx="2" fill="currentColor" stroke="none" /><path d="M31.5 14.5v5" strokeLinecap="round" /></svg>}><GlanceScrub label="Battery, minute by minute" steps={29} at={at} text={`${left[here]} percent`} onMove={setAt}><svg viewBox="0 0 412 92" aria-hidden="true"><path ref={line} fill="none" stroke="#5fe08a" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />{at !== undefined && <rect x={at * 412 - 0.75} width="1.5" height="92" fill="#fff" />}</svg></GlanceScrub></Glance>;
}

const Bars = () => <span className="g-bars" aria-hidden="true"><i /><i /><i /><i /></span>;
function Island() {
  const [box, beat] = useBeat(1000), [on, setOn] = useState({ run: true, song: false, call: false }), [asked, setAsked] = useState(false), [from, setFrom] = useState(0);
  const part = Math.min(1, 0.3 + (beat - from) * 0.02), clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const tasks: IslandTask[] = [
    ...(on.call ? [{ id: "call", icon: <AppLogo app="zoom" size={24} label={null} />, title: "Monday review", text: "Lucía, Omar and you", short: clock(125 + beat), color: "#6fc7f7", children: <div className="g-do"><button type="button" data-no="" onClick={() => setOn({ ...on, call: false })}>Leave</button></div> }] : []),
    ...(on.run ? [{ id: "run", icon: <AiLogo brand="claude" size={24} label={null} />, title: asked ? "Can I push to main?" : "Fixing the checkout", text: asked ? "3 files, every test passes" : "Running 145 tests", short: asked ? "Now" : `${Math.round(part * 100)}%`, progress: part, color: "#ffb05c", urgent: asked, children: asked ? <div className="g-do"><button type="button" onClick={() => { setAsked(false); }}>Not yet</button><button type="button" data-yes="" onClick={() => { setAsked(false); setOn({ ...on, run: false }); }}>Push it</button></div> : undefined }] : []),
    ...(on.song ? [{ id: "song", icon: <span className="g-cover" />, title: "South Wind", text: "Marea", short: <Bars />, color: "#5fe08a", children: <div className="g-song"><span>{clock(48 + (beat % 100))}</span><i><b style={{ width: `${28 + (beat % 100) * 0.6}%` }} /></i><span>2:51</span></div> }] : []),
  ];
  const flip = (id: "run" | "song" | "call") => { if (!on.run && id === "run") setFrom(beat); setAsked(false); setOn({ ...on, [id]: !on[id] }); };
  return (
    <div ref={box} className="g-island"><LiveIsland tasks={tasks} />
      <div className="g-keys"><button type="button" aria-pressed={on.run} onClick={() => flip("run")}>An agent works</button><button type="button" aria-pressed={on.song} onClick={() => flip("song")}>Music</button><button type="button" aria-pressed={on.call} onClick={() => flip("call")}>A call</button><button type="button" disabled={!on.run || asked} onClick={() => setAsked(true)}>It needs a yes</button></div></div>
  );
}

const solo = (node: ReactNode) => <div className="g-one">{node}</div>;
export const glances: Examples = {
  glance: [["All of them, alive", <GlanceWall />], ["One of your own", solo(<Own />)]],
  "commit-glow": [["Pass your hand over the lights", solo(<Commits />)]],
  "build-strip": [["Until it is ready", solo(<Build />)], ["When it fails", solo(<Build ends="failed" />)]],
  "ping-line": [["As it happens", solo(<Ping />)], ["When it gets slow", solo(<Ping high={62} />)]],
  "water-fill": [["Drag the water", solo(<Water />)], ["Only to look at", solo(<Water still />)]],
  "load-dials": [["Come close to see what is left", solo(<Load />)], ["Too much", solo(<Load hot />)]],
  "branch-bridge": [["Press the last point to merge", solo(<Bridge />)]],
  "pulse-zones": [["At its real pace", solo(<Pulse />)]],
  "flight-arc": [["Take the plane and fly ahead", solo(<Flight />)], ["When it lands", solo(<Flight landed />)]],
  "climb-bars": [["Run a finger over the hill", solo(<Climb />)]],
  "run-map": [["Go back to any point", solo(<Run />)], ["While you run", solo(<Run going />)]],
  "degree-bars": [["Set it", solo(<Degrees set />)], ["Only to look at", solo(<Degrees />)]],
  "sleep-steps": [["Walk through the night", solo(<Sleep />)]],
  "live-island": [["Start things and touch it", <Island />]],
  "safe-dial": [["Turn it to each number", <SafeDial title="Send 12,400 invoices" combination={[24, 71, 8]} onOpen={() => new Promise((done) => setTimeout(done, 700))}><div className="g-safe"><AppLogo app="stripe" size={44} label={null} /><strong>They are on their way</strong><span>12,400 invoices, $1.8 M</span></div></SafeDial>]],
};
