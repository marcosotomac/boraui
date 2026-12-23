"use client";

import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { projects } from "../content/creator";
import { AiLogo, type AiBrand } from "../registry/boraui/ai-logo";
import { AppLogo, type AppName } from "../registry/boraui/app-logo";
import { TechLogo } from "../registry/boraui/tech-logo";
import { Marks } from "./creator-work";
import "./creator-demos.css";

/** What each project does, in miniature. They play alone while you see them, and stop when you take over. */
const Playing = createContext(true);
const vars = (values: Record<string, string | number>) => values as CSSProperties;

function useBeat(beats: number, ms: number, rest: number): [number, (beat: number) => void, RefObject<HTMLDivElement | null>] {
  const playing = useContext(Playing);
  const ref = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);
  const [seen, setSeen] = useState(false);
  const [taken, setTaken] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setBeat(rest);
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.45 });
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, [rest]);
  useEffect(() => {
    if (!playing || !seen || taken) return;
    const timer = setInterval(() => setBeat((now) => (now + 1) % beats), ms);
    return () => clearInterval(timer);
  }, [playing, seen, taken, beats, ms]);
  return [beat, (next) => { setTaken(true); setBeat(next); }, ref];
}

function Slide({ label, value, max = 100, text, onChange }: { label: string; value: number; max?: number; text: string; onChange: (value: number) => void }) {
  return <span className="demo-slide" style={vars({ "--at": value / max })}><i /><input type="range" min={0} max={max} value={value} aria-label={label} aria-valuetext={text} onChange={(event) => onChange(Number(event.target.value))} /></span>;
}

function Choices({ label, names, at, onPick }: { label: string; names: ReactNode[]; at: number; onPick: (at: number) => void }) {
  return <div className="demo-choices" role="group" aria-label={label}>{names.map((name, i) => <button key={i} type="button" aria-pressed={i === at} onClick={() => onPick(i)}>{name}</button>)}</div>;
}

const notes = [["gotcha", "Stripe sends the same event twice"], ["rule", "Look for the event ID first"], ["rule", "Money is always in cents"], ["decision", "Taxes are added last"], ["decision", "Dates are stored in UTC"], ["pattern", "Format them in the browser"]];
const tasks: { logo: AppName; name: string; link: string }[] = [{ logo: "stripe", name: "Fix the refund webhook", link: "mitigates" }, { logo: "google-sheets", name: "Round the invoice total", link: "relates to" }, { logo: "linear", name: "Add a filter by date", link: "depends on" }];
function Memory() {
  const [at, pick, ref] = useBeat(3, 3600, 0);
  return (
    <div className="mini demo-memory" ref={ref}>
      <div className="demo-tasks" role="group" aria-label="What the agent has to do">
        <AiLogo brand="claude" size={24} label={null} />
        {tasks.map((task, i) => <button key={task.name} type="button" aria-label={task.name} aria-pressed={i === at} onClick={() => pick(i)}><AppLogo app={task.logo} size={18} label={null} /><span><span>{task.name}</span></span></button>)}
      </div>
      <svg key={at} className="demo-memory__link" viewBox="0 0 200 40" aria-hidden="true"><path pathLength="1" d="M6 38C16 6 60 12 100 12s84-6 94 26" /></svg>
      <em key={`${at}-link`}>{tasks[at].link}</em>
      <ul>{notes.map(([kind, text], i) => <li key={text} data-out={i >> 1 === at || undefined} aria-hidden={i >> 1 !== at} style={vars({ "--i": i, "--side": i % 2 })}><small>{kind}</small>{text}</li>)}</ul>
      <p><TechLogo tech="sqlite" size={20} label={null} />mem.db<span>On this machine</span></p>
    </div>
  );
}

const sounds: { name: string; note: string; logo: ReactNode }[] = [{ name: "Zoom", note: "Call", logo: <AppLogo app="zoom" size={26} label={null} /> }, { name: "Discord", note: "App", logo: <AppLogo app="discord" size={26} label={null} /> }, { name: "TikTok", note: "Tab in Chrome", logo: <AppLogo app="tiktok" size={26} label={null} /> }];
function Mixer() {
  const [beat, set, ref] = useBeat(2, 3400, 1);
  const [volumes, setVolumes] = useState([110, 80, 60]);
  const call = beat === 1;
  return (
    <div className="mini demo-mixer" ref={ref}>
      <div className="demo-mixer__bar" aria-hidden="true"><TechLogo tech="apple" size={15} label={null} /><span /><svg viewBox="0 0 20 16"><path d="M3 5v6M8 2v12M13 4v8M18 6v4" /></svg>9:41</div>
      <div className="demo-mixer__panel">
        {sounds.map(({ name, note, logo }, i) => {
          const heard = i === 0 ? (call ? volumes[0] : 0) : Math.round(volumes[i] * (call ? 0.2 : 1));
          return (
            <div key={name} data-quiet={heard < 25 || undefined}>
              {logo}<span className="demo-mixer__name">{name}<small>{i || call ? note : "No call"}</small></span>
              <Slide label={`Volume of ${name}`} max={150} value={heard} text={`${heard}%`} onChange={(value) => { setVolumes(volumes.map((old, n) => (n === i ? Math.round(i && call ? Math.min(150, value * 5) : value) : old))); set(i === 0 ? 1 : beat); }} />
              <span className="demo-mixer__wave" style={vars({ "--loud": heard / 100 })} aria-hidden="true"><i /><i /><i /><i /></span>
            </div>
          );
        })}
        <button type="button" onClick={() => set(call ? 0 : 1)}>{call ? "Hang up" : "Answer the call"}<small>{call ? "The rest went down" : "The rest will go down"}</small></button>
      </div>
    </div>
  );
}

const shelf = ["#f2b84b", "#e98a6d", "#7fb5a0", "#8da2dd", "#d58fb4", "#a6b765"];
const Page = () => (
  <div className="demo-page">
    <div className="demo-page__hero"><svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax slice"><circle cx="72" cy="20" r="9" fill="#fff2c4" /><path d="M0 44c18-16 30-12 46-2s34 0 54-12v30H0Z" fill="#7566c4" /><path d="M0 54c24-10 46-4 62-2s26-4 38-8v16H0Z" fill="#54469f" /></svg><b>Good light</b></div>
    <div className="demo-page__shelf">{shelf.map((color) => <span key={color}><svg viewBox="0 0 40 40"><path d="M13 9h14l6 14H7Z" fill={color} /><path d="M20 23v9M14 33h12" stroke="#3a3558" strokeWidth="2" strokeLinecap="round" /></svg><i /></span>)}</div>
    <div className="demo-page__foot"><i /><i /></div>
  </div>
);
function Phones() {
  const [beat, set, ref] = useBeat(4, 1900, 1);
  const [own, setOwn] = useState<number>();
  const at = own ?? [0, 45, 100, 45][beat];
  return (
    <div className="mini demo-phones" ref={ref} style={vars({ "--at": at / 100 })} data-held={own !== undefined || undefined}>
      <div className="demo-phones__set" aria-hidden="true">{["laptop", "tablet", "phone"].map((kind) => <div key={kind} data-kind={kind}><div><Page /><u key={own === undefined ? beat : "held"} /></div></div>)}</div>
      <div className="demo-phones__film"><span><i />REC</span><Slide label="Scroll the three devices" value={at} text={`${at}% of the page`} onChange={(value) => { set(beat); setOwn(value); }} /><span>60 fps</span></div>
    </div>
  );
}

const loop = [["Observe", "The lamp floats 1.2 m over the table"], ["Act", "Moves the lamp down 1.2 m"], ["Verify", "New screenshot, clean log. It’s right"]];
function Cube() {
  const [at, pick, ref] = useBeat(3, 2700, 2);
  return (
    <div className="mini demo-cube" ref={ref} data-at={at}>
      <svg viewBox="0 0 540 226" aria-hidden="true">
        <path className="c-floor" d="M270 44 486 130 270 216 54 130Z" />
        <path className="c-grid" d="M324 65.500 108 151.500M378 87 162 173M432 108.500 216 194.500M216 65.500 432 151.500M162 87 378 173M108 108.500 324 194.500" />
        <path className="c-leg" d="M196 128v36M270 158v36M344 128v36" />
        <path className="c-side" d="M184 122v10l86 34 86-34v-10l-86 34Z" /><path className="c-top" d="M270 88l86 34-86 34-86-34Z" />
        <ellipse className="c-glow" cx="270" cy="122" rx="60" ry="23" /><ellipse className="c-shade" cx="270" cy="122" rx="19" ry="7.500" />
        <path className="c-gap" d="M306 74v46M300 74h12M300 120h12" /><text className="c-gap" x="318" y="102">1.2 m</text>
        <g className="c-lamp"><ellipse cx="270" cy="121" rx="17" ry="6.500" /><path className="c-pole" d="M270 120V84" /><path className="c-hood" d="M255 58h30l13 28c-14 6-42 6-56 0Z" /><g className="c-axis"><path d="M270 120V38M264 46l6-9 6 9" /><path d="M270 120l44 17M304 139l10-2-6-8" /><path d="M270 120l-44 17M236 139l-10-2 6-8" /></g></g>
        <path className="c-frame" d="M196 42v-20h24M320 22h24v20M344 146v20h-24M220 166h-24v-20" />
        <path className="c-check" pathLength="1" d="M394 44l12 12 23-26" />
      </svg>
      <p>{loop[at][1]}</p>
      <Choices label="Steps of the agent" names={loop.map(([name]) => name)} at={at} onPick={pick} />
    </div>
  );
}

const branches: { brand: AiBrand; name: string; own: string[]; inner: { brand: AiBrand; name: string; own: string[] } }[] = [
  { brand: "codex", name: "Codex", own: ["Starting", "Asked for help", "Reading it", "Done"], inner: { brand: "claude", name: "Claude Code", own: ["Waiting", "Reading 14 files", "Done", "Done"] } },
  { brand: "claude", name: "Claude Code", own: ["Starting", "Asked for help", "Reading it", "Done"], inner: { brand: "codex", name: "Codex", own: ["Waiting", "Running the tests", "Done", "Done"] } },
];
const wires = [["M104 150C160 150 150 76 208 76", "M330 76H424"], ["M104 150C160 150 150 224 208 224", "M330 224H424"]];
function Crew() {
  const [beat, , ref] = useBeat(4, 2100, 3);
  const [stopped, setStopped] = useState([false, false]);
  const running = stopped.filter((stop) => !stop).length;
  return (
    <div className="mini demo-crew" ref={ref} data-beat={beat}>
      <svg viewBox="0 0 540 300" preserveAspectRatio="none" aria-hidden="true">
        {wires.map((pair, i) => pair.map((d, n) => <g key={d} data-stopped={stopped[i] || undefined}><path d={d} />{!stopped[i] && beat !== 3 && (n === 0 ? beat !== 1 : beat !== 0) && <path key={beat} className="demo-crew__run" data-back={beat === 2 || undefined} pathLength="1" d={d} style={vars({ "--late": beat === 2 && n === 0 ? "900ms" : "0ms" })} />}</g>))}
      </svg>
      <div className="demo-crew__node" style={vars({ "--x": "12%", "--y": "50%" })} data-lead><b>Pi</b><small>{running ? (beat === 3 ? (running === 2 ? "Both are back" : "It’s back") : `${running} at work`) : "All stopped"}</small></div>
      {branches.map((branch, i) => [branch, branch.inner].map((agent, n) => (
        <div key={`${i}-${n}`} className="demo-crew__node" style={vars({ "--x": n ? "83.500%" : "48%", "--y": i ? "74.600%" : "25.300%" })} data-off={stopped[i] || (n === 1 && beat === 0) || undefined} data-done={(!stopped[i] && agent.own[beat] === "Done") || undefined}>
          <AiLogo brand={agent.brand} size={24} label={null} /><span>{agent.name}<small>{stopped[i] ? "Stopped" : agent.own[beat]}</small></span>
          {n === 0 && <button type="button" aria-label={`${stopped[i] ? "Start" : "Stop"} ${agent.name} and its helper`} onClick={() => setStopped(stopped.map((stop, k) => (k === i ? !stop : stop)))}><svg viewBox="0 0 16 16" aria-hidden="true">{stopped[i] ? <path d="M5.500 3.500v9l7-4.500Z" /> : <path d="M4.500 4.500h7v7h-7Z" />}</svg></button>}
        </div>
      )))}
    </div>
  );
}

const tongues = [["en", "English", "Can you hear me well?", "Yes, and I understand it all"], ["pt", "Português", "Você me ouve bem?", "Sim, e entendo tudo"], ["ja", "日本語", "よく聞こえますか？", "はい、全部わかります"]];
function Voices() {
  const [beat, set, ref] = useBeat(4, 2300, 1);
  const [tongue, setTongue] = useState(0);
  const [lang, , hello, reply] = tongues[tongue];
  const says = [{ lang: "es", text: beat < 2 ? "¿Me escuchas bien?" : "Sí, y te entiendo todo", on: beat !== 2 }, { lang, text: beat < 2 ? hello : reply, on: beat !== 0 }];
  const talking = beat < 2 ? 0 : 1;
  return (
    <div className="mini demo-voices" ref={ref}>
      {says.map((side, i) => (
        <div key={i} className="demo-voices__side" data-talks={(talking === i && beat % 2 === 0) || undefined}>
          <svg viewBox="0 0 220 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            {i ? <><path d="M50 152c2-34 26-46 60-46s58 12 60 46Z" fill="#f0b64f" /><path d="M99 88h22v24c-6 8-16 8-22 0Z" fill="#8a5638" /><path d="M82 58c0-22 11-32 28-32s28 10 28 32-11 40-28 40-28-18-28-40Z" fill="#a0684a" /><path d="M78 60c-6-28 10-46 33-46 24 0 38 16 31 46-4-14-10-20-18-22-14 6-32 4-38 2-4 4-6 10-8 20Z" fill="#2b2230" /></> : <><path d="M72 44c-14 40-10 66-2 80h82c8-18 10-44-4-80Z" fill="#5b2f2a" /><path d="M48 152c2-32 28-42 62-42s60 10 62 42Z" fill="#4f8fd0" /><path d="M99 90h22v24c-6 8-16 8-22 0Z" fill="#d99a78" /><path d="M83 58c0-22 11-32 27-32s27 10 27 32-11 40-27 40-27-18-27-40Z" fill="#efb794" /><path d="M78 64c-4-32 10-48 33-48s36 16 32 48c-6-16-14-24-24-28-10 10-28 14-41 28Z" fill="#6d3a33" /></>}
            <g className="v-face"><path d="M97 60v3M123 60v3" /><ellipse cx="110" cy="80" rx="7" ry="2" /></g>
          </svg>
          <p lang={side.lang} data-on={side.on || undefined}>{side.text}</p>
        </div>
      ))}
      <svg key={beat} className="demo-voices__wave" data-back={talking === 1 || undefined} viewBox="0 0 120 40" aria-hidden="true"><path pathLength="1" d="M4 20q6-16 12 0t12 0q5-26 10 0t10 0q6-34 12 0t12 0q5-26 10 0t10 0q6-16 12 0t12 0" /></svg>
      <Choices label="Language of the other person" names={tongues.map(([code, name]) => <span key={code} lang={code}>{name}</span>)} at={tongue} onPick={(next) => { setTongue(next); set(1); }} />
    </div>
  );
}

const demos: Record<(typeof projects)[number]["id"], () => ReactNode> = { memory: Memory, mixer: Mixer, phones: Phones, cube: Cube, crew: Crew, voices: Voices };

export function Demos() {
  const [playing, setPlaying] = useState(true);
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false); }, []);
  return (
    <Playing value={playing}>
      <header className="maker-demos__head"><div><h2 id="open-title">Open source</h2><p>Tools I needed for my own work, free to use. Try them here.</p></div><button type="button" onClick={() => setPlaying(!playing)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d={playing ? "M4.500 3h2.500v10H4.500ZM9 3h2.500v10H9Z" : "M5 3v10l8-5Z"} /></svg>{playing ? "Pause" : "Play"}</button></header>
      <ul className="maker-projects" data-paused={!playing || undefined}>
        {projects.map((project) => { const Demo = demos[project.id]; return <li key={project.id}><Demo /><a href={project.href}><span><b>{project.name}</b><Marks names={project.made} /></span><p>{project.text}</p></a></li>; })}
      </ul>
    </Playing>
  );
}
