"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AiLogo, type AiBrand } from "../registry/boraui/ai-logo";
import { AppLogo } from "../registry/boraui/app-logo";
import { BoraIcon } from "./mac-icons";
import "./mac-apps.css";

const Line = ({ d, size = 16, box = 20 }: { d: string; size?: number; box?: number }) => <svg className="ma-line" viewBox={`0 0 ${box} ${box}`} width={size} height={size} aria-hidden="true"><path d={d} /></svg>;
const glyph = {
  stack: "M5.5 3.500h9M4 6.200h12M5 9h10a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2Z",
  eye: "M2 10s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5ZM10 7.700a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6Z",
  command: "M7.5 7.500h5v5h-5zM7.5 7.5V5.300a2.2 2.2 0 1 0-2.2 2.200zM12.5 7.500h2.200a2.2 2.2 0 1 0-2.2-2.200zM12.5 12.500v2.200a2.2 2.2 0 1 0 2.2-2.200zM7.5 12.5H5.300a2.2 2.2 0 1 0 2.2 2.200z",
  plus: "M10 4v12M4 10h12", prompt: "m3.5 5 5 5-5 5M10 15h7", cross: "m5.5 5.5 9 9m0-9-9 9",
  grow: "M11.5 4H16v4.5M16 4l-4.5 4.5M8.5 16H4v-4.5M4 16l4.5-4.5", split: "M3.5 5h13v10h-13zM10 5v10", down: "m6 8 4 4 4-4", side: "M4 4h12v12H4zM8 4v12", right: "m8 5 5 5-5 5",
  search: "M8.8 3.800a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12.5 12.500l4 4", filter: "M3 6h14M5.5 10h9M8 14h4", folder: "M3 6a1.5 1.5 0 0 1 1.5-1.500h3L9.5 7h6A1.5 1.5 0 0 1 17 8.5V14a1.5 1.5 0 0 1-1.5 1.500h-11A1.5 1.5 0 0 1 3 14Z",
  write: "M15.5 10.5V15a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.500h4.5M8 12l.5-2.5L15 3l2 2-6.5 6.5Z",
  laptop: "M4.5 4.500h11v8h-11zM2.5 15.500h15", branch: "M6 6.500v7M6 6.500a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4ZM6 16.900a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4ZM14 6.500a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4ZM14 6.500c0 4-8 2.5-8 7",
  commit: "M2 10h5M13 10h5M10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z", page: "M5 3h7l3.5 3.5V17H5zM10 8v5M7.5 10.500h5", clip: "m15.5 9-5.8 5.800a3 3 0 0 1-4.3-4.300l6.3-6.300a2 2 0 0 1 2.9 2.900l-6.1 6.100a1 1 0 0 1-1.5-1.500l5.3-5.2",
  mic: "M10 3a2.2 2.2 0 0 1 2.2 2.200v4a2.2 2.2 0 0 1-4.4 0v-4A2.2 2.2 0 0 1 10 3ZM5 9.500a5 5 0 0 0 10 0M10 14.5V17", up: "M10 16V4.5M5 9l5-5 5 5", gear: "M10 7.300a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4ZM10 2.500v2.2M10 15.300v2.2M2.5 10h2.2M15.3 10h2.2M4.7 4.700l1.6 1.6M13.7 13.700l1.6 1.6M4.7 15.300l1.6-1.6M13.7 6.300l1.6-1.6", chart: "M4 16v-5M10 16V4M16 16V8", list: "M4.5 4h11v12h-11zM7 7.500h6M7 10h6M7 12.500h4", foot: "M4 4h12v12H4zM4 12h12",
  back: "M15.5 10h-11m4.5-5-5 5 5 5", next: "M4.5 10h11M11 5l5 5-5 5", again: "M15.5 8A6 6 0 1 0 16 11.5M16 4v4h-4", star: "m10 3.5 2 4.2 4.500.6-3.3 3.200.8 4.6-4-2.2-4 2.200.8-4.6L3.5 8.300l4.5-.6Z", tune: "M3.5 7h6M14 7h2.5M3.5 13H6M10.5 13h6M11.8 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM8.2 11a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z", piece: "M4 7h3.300c-.8-3.5 4.2-3.5 3.4 0H14v3.300c3.5-.8 3.5 4.2 0 3.4V17H4Z",
};
/** A second that passes only while it is needed. */
function useSeconds(on: boolean, from = 0) {
  const [time, tick] = useState(from);
  useEffect(() => { if (!on) return; const timer = setInterval(() => tick((now) => now + 1), 1000); return () => clearInterval(timer); }, [on]);
  return [time, tick] as const;
}

/* Rex */
type Out = { say: ReactNode; me?: boolean };
const files = ["app", "content", "registry", "site", "skills", "AGENTS.md", "package.json", "README.md"];
const answers: Record<string, (rest: string) => ReactNode> = {
  help: () => <>Try <b>ls</b>, <b>agents</b>, <b>bora add dock</b>, <b>git log</b>, <b>rex list</b>, <b>date</b> or <b>clear</b></>,
  ls: () => <span className="rex-files">{files.map((name) => <span key={name} data-kind={name.includes(".") ? undefined : "folder"}>{name}</span>)}</span>,
  agents: () => <>{"claude   "}<i data-c="amber">working</i>{"   app-dock.tsx\ncodex    "}<i data-c="green">done</i>{"      142 tests passed\ncursor   "}<i data-c="blue">waiting</i>{"   needs your yes"}</>,
  bora: (rest) => { const name = rest.replace(/^add\s*/, "").trim() || "app-dock"; return <>{"$ npx shadcn add marcosotomac/boraui/"}{name}{"\n"}<i data-c="green">✔</i>{` Created 1 file:\n  - components/boraui/${name}.tsx`}</>; },
  git: () => <>{"* "}<i data-c="amber">a41c9e2</i>{" feat(dock): put Rex and T3 Code in it\n* "}<i data-c="amber">9d02b71</i>{" fix(mac): pour from the right place\n* "}<i data-c="amber">57f6f8d</i>{" feat(keys): hear each key from its side"}</>,
  rex: () => "#  LABEL   BLOCKS  ACTIVE\n1  boraui  3       *\n2  tests   1\n3  deploy  1",
  date: () => new Date().toString().slice(0, 24),
  whoami: () => "marco",
  pwd: () => "/Users/marco/boraui",
};
const star = ["·", "✢", "✳", "✶", "✻", "✽"];
function Claude() {
  const [time] = useSeconds(true, 38);
  const [turn, setTurn] = useState(0);
  useEffect(() => { const timer = setInterval(() => setTurn((now) => now + 1), 130); return () => clearInterval(timer); }, []);
  const step = Math.min(4, Math.floor((time - 38) / 4));
  return (
    <div className="rex-claude">
      <div className="rex-hello"><AiLogo brand="claude-code" size={44} label={null} /><p><b>Claude Code</b>{"\n"}<s>Opus · Claude Max{"\n"}~/boraui</s></p></div>
      <p className="rex-me">❯ make the dock feel like a real Mac</p>
      <p><i data-c="white">⏺</i> <b>Read</b>(registry/boraui/app-dock.tsx){"\n"}<s>{"  ⎿  Read 221 lines"}</s></p>
      {step > 0 && <div className="rex-in"><p><i data-c="green">⏺</i> <b>Update</b>(registry/boraui/app-dock.tsx){"\n"}<s>{"  ⎿  Added 2 lines, removed 1 line"}</s></p><pre><span data-del>{" 88 -  const near = 1 - far / 120;"}</span><span data-add>{" 88 +  const near = Math.cos((far / 150) * Math.PI);"}</span><span data-add>{" 89 +  const scale = 1 + near * 0.9;"}</span></pre></div>}
      {step > 1 && <p className="rex-in"><i data-c="green">⏺</i> <b>Bash</b>(pnpm test dock){"\n"}<s>{"  ⎿  "}</s><i data-c="green">✓</i><s> 12 passed (1.4s)</s></p>}
      {step > 2 && <p className="rex-in"><i data-c="white">⏺</i> The wave follows a cosine now, so neighbours{"\n"}  swell with the one you point at.</p>}
      <p className="rex-busy"><i>{star[turn % star.length]}</i> Pouring… <s>({time}s · ↓ {(1.2 + (time - 38) * 0.11).toFixed(1)}k tokens · esc to interrupt)</s></p>
    </div>
  );
}
function Codex() {
  const checks = ["dock.test.tsx", "mac-desktop.test.tsx", "limit-notch.test.tsx", "charts.test.tsx", "sounds.test.tsx"];
  const [time] = useSeconds(true);
  const done = Math.min(checks.length, Math.floor(time / 2));
  return <div><p><b>{">_ OpenAI Codex"}</b> <s>gpt-6.3-astra · high</s></p><p>› run every test and fix what breaks</p>{checks.slice(0, done).map((name, i) => <p key={name} className="rex-in rex-tight"><i data-c="green">✓</i> {name} <s>{12 + i * 7} tests</s></p>)}<p className="rex-busy">{done < checks.length ? <><i>•</i> Working <s>({time}s)</s></> : <><i data-c="green">•</i> Everything passes. Nothing to fix.</>}</p></div>;
}
function Shell({ start }: { start: Out[] }) {
  const [out, setOut] = useState(start);
  const [text, setText] = useState("");
  const [past, setPast] = useState<string[]>([]);
  const [back, setBack] = useState(0);
  const end = useRef<HTMLFormElement>(null);
  useEffect(() => { const box = end.current?.closest(".rex-out"); if (box) box.scrollTop = box.scrollHeight; }, [out]);
  function run(event: FormEvent) {
    event.preventDefault();
    const asked = text.trim(), [name, ...rest] = asked.split(/\s+/);
    setText("");
    setBack(0);
    if (asked) setPast([asked, ...past]);
    if (name === "clear") { setOut([]); return; }
    const say = !asked ? null : Object.hasOwn(answers, name) ? answers[name](rest.join(" ")) : <>fish: Unknown command: {name}. Try <b>help</b></>;
    setOut((all) => [...all, { say: asked, me: true }, ...(say ? [{ say }] : [])].slice(-40));
  }
  const where = <span><i data-c="green">➜</i>  <i data-c="teal">boraui</i> <i data-c="blue">git:(</i><i data-c="red">main</i><i data-c="blue">)</i> </span>;
  return (
    <div onClick={(event) => { if (!getSelection()?.toString()) event.currentTarget.querySelector("input")?.focus({ preventScroll: true }); }}>
      {out.map((one, i) => <p key={i} className="rex-tight">{one.me && where}{one.say}</p>)}
      <form ref={end} onSubmit={run}>{where}<input aria-label="Rex, type a command" value={text} autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => { const step = event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0; if (!step) return; event.preventDefault(); const next = Math.max(0, Math.min(past.length, back + step)); setBack(next); setText(next ? past[next - 1] : ""); }} /></form>
    </div>
  );
}
const tabs: { id: string; icon: ReactNode; news?: boolean; panes: { id: string; icon: ReactNode; name: string; path?: string; body: ReactNode }[] }[] = [
  { id: "boraui", icon: <AiLogo brand="claude-code" size={15} label={null} />, panes: [
    { id: "claude", icon: <AiLogo brand="claude" size={14} label={null} />, name: "claude", path: "~/boraui", body: <Claude /> },
    { id: "codex", icon: <AiLogo brand="openai" size={14} label={null} />, name: "codex", path: "~/boraui", body: <Codex /> },
    { id: "fish", icon: <Line d={glyph.prompt} size={14} />, name: "fish", path: "~/boraui", body: <Shell start={[{ say: "agents", me: true }, { say: answers.agents("") }]} /> },
  ] },
  { id: "deploy", icon: <AppLogo app="github" size={15} label={null} />, news: true, panes: [{ id: "deploy", icon: <Line d={glyph.prompt} size={14} />, name: "fish", path: "~/boraui", body: <Shell start={[{ say: "wrangler pages deploy out", me: true }, { say: <>✨ Success! Uploaded 214 files (3.1 sec){"\n"}🌎 Deploying...{"\n"}✨ Deployment complete! Take a peek over at <u>https://boraui.pages.dev</u></> }]} /> }] },
  { id: "notes", icon: <Line d={glyph.prompt} size={14} />, panes: [{ id: "notes", icon: <Line d={glyph.prompt} size={14} />, name: "fish", path: "~", body: <Shell start={[{ say: "help", me: true }, { say: answers.help("") }]} /> }] },
];
export function RexApp() {
  const [tab, open] = useState("boraui");
  const [focus, setFocus] = useState("claude");
  const [big, setBig] = useState("");
  return (
    <div className="rex">
      <header data-drag>
        <Line d={glyph.stack} size={19} />
        <div role="tablist" aria-label="Rex tabs">{tabs.map((one) => <button key={one.id} type="button" role="tab" aria-selected={one.id === tab} onClick={() => { open(one.id); setFocus(one.panes[0].id); setBig(""); }}><i data-news={(one.news && one.id !== tab) || undefined}>{one.icon}</i>{one.id}</button>)}</div>
        <span><Line d={glyph.eye} size={19} /><Line d={glyph.command} size={18} /><Line d={glyph.plus} size={18} /></span>
      </header>
      {tabs.map((one) => (
        <div key={one.id} className="rex-panes" data-count={big ? 1 : one.panes.length} hidden={one.id !== tab}>
          {one.panes.map((pane) => (
            <section key={pane.id} aria-label={`${pane.name} ${pane.path}`} data-focus={focus === pane.id || undefined} hidden={!!big && big !== pane.id} onPointerDown={() => setFocus(pane.id)} onFocus={() => setFocus(pane.id)}>
              <h4>{pane.icon}<b>{pane.name}</b> {pane.path}{one.panes.length > 1 && <button type="button" aria-label={big ? `Show every pane` : `Expand ${pane.name}`} onClick={() => setBig(big ? "" : pane.id)}><Line d={big ? glyph.cross : glyph.grow} size={15} /></button>}</h4>
              <div className="rex-out">{pane.body}</div>
            </section>
          ))}
        </div>
      ))}
    </div>
  );
}

/* T3 Code */
type Said = { me?: boolean; text: string; tools?: string[]; took?: string };
type Thread = { id: string; title: string; ai: AiBrand; model: string; branch: string; ago: string; plus: number; less: number; said: Said[] };
const first: Thread[] = [
  { id: "dock", title: "Put Rex and T3 Code in the dock", ai: "claude", model: "Opus 5.6 High", branch: "dock-apps", ago: "2m", plus: 412, less: 96, said: [
    { me: true, text: "Put Rex and T3 Code in the dock of the Mac. Both have to look real." },
    { text: "I drew both icons, gave each one a window that works and left the lights over the app, like the real ones do. The dock grows without moving its neighbours.", tools: ["Read app-dock.tsx", "Edited mac-desktop.tsx", "Ran 145 tests"], took: "3m 12s" },
  ] },
  { id: "keys", title: "Make the keyboard sound real", ai: "openai", model: "6.3 Astra High", branch: "key-sounds", ago: "1h", plus: 188, less: 41, said: [
    { me: true, text: "The keys sound like a toy. I want aluminium under them." },
    { text: "Each key now has a way down and a way up, lasts about 25 milliseconds and comes from its side of the desk. Space and return are lower.", tools: ["Read ui-sound.tsx", "Edited mac-keyboard.tsx"], took: "6m 40s" },
  ] },
  { id: "nav", title: "Group the header in one sheet", ai: "cursor", model: "Composer", branch: "header", ago: "3h", plus: 260, less: 74, said: [
    { me: true, text: "Ten links in a row is too many. Find an order." },
    { text: "Three groups now: Interface, Visuals and Feel. One sheet flows between them, and Command K searches from any page.", tools: ["Read library-nav.tsx", "Edited 6 files"], took: "4m 05s" },
  ] },
];
const replies = [
  ["On it. I’ll read what is there before touching anything.", "Done. It was a small change, and the tests pass. Look at it on the right, then commit it when you like."],
  ["Good idea. Let me see how the rest of the app does it.", "It’s ready. I kept the names you already use, so nothing else had to move."],
  ["I’ll start with the case that breaks and go out from there.", "Fixed, with a test that would have caught it. Nothing else changed."],
];
const steps = ["Reading mac-desktop.tsx", "Editing mac-apps.tsx", "Running the tests"];
const lap = (time: number) => (time < 60 ? `${time}s` : `${Math.floor(time / 60)}m ${time % 60}s`);
export function T3App() {
  const [threads, setThreads] = useState(first);
  const [at, open] = useState("dock");
  const [text, setText] = useState("");
  const [find, setFind] = useState("");
  const [run, setRun] = useState<{ id: string; turn: number; step: number }>();
  const [settled, showSettled] = useState(true);
  const [card, showCard] = useState(true);
  const [side, showSide] = useState(true);
  const [time, setTime] = useSeconds(!!run);
  const list = useRef<HTMLDivElement>(null);
  const thread = threads.find(({ id }) => id === at)!;
  const busy = run?.id === at;

  useEffect(() => {
    if (!run) return;
    const [, answer] = replies[run.turn % replies.length];
    const timer = setTimeout(() => {
      if (run.step < steps.length) { setRun({ ...run, step: run.step + 1 }); return; }
      setThreads((all) => all.map((one) => one.id === run.id ? { ...one, ago: "now", plus: one.plus + 24 + run.turn * 7, less: one.less + 5, said: [...one.said, { text: answer, tools: ["Read 3 files", "Edited mac-apps.tsx", "Ran 145 tests"], took: lap(6) }] } : one));
      setRun(undefined);
    }, 1500);
    return () => clearTimeout(timer);
  }, [run]);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [thread.said.length, run?.step, at]);

  function send(event?: FormEvent) {
    event?.preventDefault();
    const asked = text.trim();
    if (!asked || run) return;
    setText("");
    setTime(0);
    setThreads((all) => all.map((one) => (one.id === at ? { ...one, title: one.said.length ? one.title : asked.slice(0, 44), said: [...one.said, { me: true, text: asked }] } : one)));
    setRun({ id: at, turn: threads.reduce((sum, one) => sum + one.said.length, 0), step: 0 });
  }
  function start() {
    const empty = threads.find((one) => !one.said.length);
    const id = empty?.id ?? `new-${threads.length}`;
    if (!empty) setThreads([{ id, title: "New thread", ai: "claude", model: "Opus 5.6 High", branch: "main", ago: "now", plus: 0, less: 0, said: [] }, ...threads]);
    open(id);
  }
  const shown = threads.filter(({ title }) => title.toLowerCase().includes(find.trim().toLowerCase()));
  const row = (one: Thread) => (
    <button key={one.id} type="button" className="t3-thread" aria-current={one.id === at || undefined} onClick={() => open(one.id)}>
      <span><i><BoraIcon /></i>boraui{run?.id === one.id ? <em><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" /></svg>Working {lap(time)}</em> : <small>{one.ago}</small>}</span>
      <b>{one.title}</b><span>{one.branch}<AiLogo brand={one.ai} size={13} label={null} /></span>
    </button>
  );
  const working = shown.filter(({ id }) => id === run?.id), rest = shown.filter(({ id }) => id !== run?.id);
  return (
    <div className="t3" data-side={side || undefined}>
      <aside aria-label="Threads" inert={!side}>
        <header data-drag><b>T3</b> Code</header>
        <div className="t3-find"><Line d={glyph.search} /><input aria-label="Search threads" placeholder="Search" value={find} onChange={(event) => setFind(event.target.value)} /><button type="button" aria-label="New thread" onClick={start}><Line d={glyph.write} size={17} /></button></div>
        <div className="t3-list">
          {working.length > 0 && <><h4>Working <span>{working.length}</span></h4>{working.map(row)}</>}
          <h4><button type="button" aria-expanded={settled} onClick={() => showSettled(!settled)}>Settled <span>{rest.length}<Line d={glyph.right} size={12} /></span></button></h4>
          {settled && rest.map(row)}
        </div>
        <footer aria-hidden="true"><Line d={glyph.gear} size={17} /><Line d={glyph.branch} size={17} /><Line d={glyph.chart} size={17} /></footer>
      </aside>
      <main>
        <header data-drag><button type="button" aria-label="Threads" aria-pressed={side} onClick={() => showSide(!side)}><Line d={glyph.side} size={17} /></button><i><BoraIcon /></i><span>boraui</span><span>/</span><b>{thread.title}</b><button type="button" aria-label="Details of the thread" aria-pressed={card} onClick={() => showCard(!card)}><Line d={glyph.list} size={17} /></button></header>
        <div className="t3-room">
          <div ref={list} className="t3-said" role="log" aria-label="Conversation" tabIndex={0}>
            {!thread.said.length && !busy && <div className="t3-empty"><BoraIcon /><p>What should we build in boraui?</p></div>}
            {thread.said.map((one, i) => one.me ? <p key={`${at}${i}`} data-me>{one.text}</p> : (
              <div key={`${at}${i}`}><small>Worked for {one.took}</small>{one.tools?.map((tool) => <span key={tool}><Line d={/^Ran/.test(tool) ? glyph.prompt : /^Edit/.test(tool) ? glyph.write : glyph.page} size={14} />{tool}</span>)}<p>{one.text}</p></div>
            ))}
            {busy && <div><small>Working for {lap(time)}</small><p>{replies[run.turn % replies.length][0]}</p>{steps.slice(0, run.step).map((step, i) => <span key={step} data-now={i === run.step - 1 || undefined}><Line d={[glyph.page, glyph.write, glyph.prompt][i]} size={14} />{step}</span>)}</div>}
          </div>
          <form onSubmit={send}>
            <textarea aria-label="Ask T3 Code" rows={2} placeholder="Ask anything. @ files, $ skills, / commands" value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(); } }} />
            <div><Line d={glyph.clip} size={17} /><span><AiLogo brand={thread.ai} size={15} label={null} />{thread.model}</span><Line d={glyph.mic} size={16} />
              {busy ? <button type="button" data-stop aria-label="Stop" onClick={() => { setThreads((all) => all.map((one) => one.id === at ? { ...one, said: [...one.said, { text: "Stopped. Nothing was changed.", took: lap(time) }] } : one)); setRun(undefined); }}><i /></button>
                : <button type="submit" aria-label="Send" disabled={!text.trim() || !!run}><Line d={glyph.up} size={17} /></button>}</div>
          </form>
        </div>
        {card && <div className="t3-card">
          <p><Line d={glyph.laptop} />MacBook Pro<Line d={glyph.folder} /></p><p><AiLogo brand="cursor" size={15} label={null} />Open in Cursor<Line d={glyph.down} size={14} /></p><hr />
          <p><Line d={glyph.branch} />{thread.branch}<Line d={glyph.down} size={14} /></p><p data-quiet><Line d={glyph.commit} />Commit<Line d={glyph.down} size={14} /></p>
          <p><Line d={glyph.page} />Changes<span><ins>+{thread.plus}</ins> <del>−{thread.less}</del></span></p>
        </div>}
      </main>
    </div>
  );
}

/* Tailscale */
const machines = [["macbook-pro", "macOS", "100.84.12.7"], ["iphone", "iOS", "100.101.4.31"], ["build-server", "Linux", "100.77.203.18"], ["home-nas", "Linux", "100.92.60.4"], ["old-thinkpad", "Windows", "100.118.9.52"]];
export function TailscaleApp() {
  const [on, setOn] = useState(true);
  const [copied, setCopied] = useState("");
  useEffect(() => { if (!copied) return; const timer = setTimeout(() => setCopied(""), 1400); return () => clearTimeout(timer); }, [copied]);
  return (
    <div className="tail" data-on={on || undefined}>
      <header data-drag><div><b>marco’s tailnet</b><small>{on ? "Connected" : "Not connected"}</small></div><button type="button" role="switch" aria-checked={on} aria-label="Tailscale" onClick={() => setOn(!on)}><i /></button></header>
      <div className="tail-map" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} data-lit={[3, 4, 5, 7].includes(i) || undefined} style={{ transitionDelay: `${i * 34}ms` }} />)}</div>
      <h4>My devices</h4>
      <ul>{machines.map(([name, system, address], i) => <li key={name}><button type="button" disabled={!on} onClick={() => { void navigator.clipboard?.writeText(address).catch(() => {}); setCopied(name); }}><i data-off={i === 4 || undefined} style={{ transitionDelay: `${i * 60}ms` }} /><span><b>{name}</b><small>{i ? system : `${system}, this device`}</small></span><code>{copied === name ? "Copied" : address}</code></button></li>)}</ul>
    </div>
  );
}

/* Helium */
const places = [{ id: "home", path: "/", name: "BoraUI", icon: <BoraIcon /> }, { id: "charts", path: "/charts", name: "Charts", icon: <Line d={glyph.chart} size={15} /> }, { id: "creator", path: "/creator", name: "Creator", icon: <img src="/creator/marco-small.jpg" alt="" /> }];
export function HeliumApp({ start = "home" }: { start?: string }) {
  const [at, setAt] = useState(start);
  const [seen, setSeen] = useState([start]);
  const [lap, again] = useState(0);
  const step = places.findIndex(({ id }) => id === at), place = places[step];
  const go = (id: string) => { setAt(id); setSeen((all) => (all.includes(id) ? all : [...all, id])); };
  return (
    <div className="helium">
      <header data-drag>
        <span><Line d={glyph.side} /><button type="button" aria-label="Previous tab" disabled={!step} onClick={() => go(places[step - 1].id)}><Line d={glyph.back} /></button><button type="button" aria-label="Next tab" disabled={step === places.length - 1} onClick={() => go(places[step + 1].id)}><Line d={glyph.next} /></button><button type="button" aria-label="Reload" onClick={() => again(lap + 1)}><Line d={glyph.again} /></button></span>
        <p><Line d={glyph.tune} size={14} /><span>boraui.pages.dev{place.path === "/" ? "" : place.path}</span><Line d={glyph.star} size={14} /></p>
        <span><Line d={glyph.piece} /><img src="/creator/marco-small.jpg" alt="" /></span>
      </header>
      <nav aria-label="Helium tabs">{places.map(({ id, name, icon }) => <button key={id} type="button" aria-label={name} title={name} aria-current={id === at || undefined} onClick={() => go(id)}>{icon}</button>)}</nav>
      <div>{places.filter(({ id }) => seen.includes(id)).map(({ id, path, name }) => <iframe key={`${id}${id === at ? lap : ""}`} src={path} title={name} data-shown={id === at || undefined} />)}</div>
    </div>
  );
}
