"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AgentFlock, type FlockMember } from "../../registry/boraui/agent-flock";
import { AgentIcon } from "../../registry/boraui/agent-icon";
import { AgentMark } from "../../registry/boraui/agent-mark";
import { AgentRouter, type RoutedLetter } from "../../registry/boraui/agent-router";
import { AgentWatch, type WatchedStep } from "../../registry/boraui/agent-watch";
import { AiLogo, aiBrandName, type AiBrand } from "../../registry/boraui/ai-logo";
import { AppLogo, appTitle, type AppName } from "../../registry/boraui/app-logo";
import { Button } from "../../registry/boraui/button";
import { CommitCalendar } from "../../registry/boraui/commit-calendar";
import { CrewSidebar, type SidebarAgent } from "../../registry/boraui/crew-sidebar";
import { HatchScreen } from "../../registry/boraui/hatch-screen";
import { JobLine, type Job, type JobWorker } from "../../registry/boraui/job-line";
import { LogoBreeze } from "../../registry/boraui/logo-breeze";
import { PortraitKite } from "../../registry/boraui/portrait-kite";
import { SetupScreen } from "../../registry/boraui/setup-screen";
import { Switch } from "../../registry/boraui/switch";
import { TextField } from "../../registry/boraui/text-field";
import { toast } from "../../registry/boraui/toast";
import { YearMeadow } from "../../registry/boraui/year-meadow";
import { contributions } from "../../content/creator";
import { kitePrint } from "./interactive";
import { Desktop } from "../desktop";
import { AcmeLogo } from "./acme";
import { wait, type Examples } from "./shared";

const logo = (app: AppName, size = 18) => <AppLogo app={app} size={size} label={null} />;
const say = (title: string) => () => void toast({ title });

/** Adds one every time, while the page is in view. */
function useBeat(ms: number, on = true) {
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (!on || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => !document.hidden && setBeat((n) => n + 1), ms);
    return () => clearInterval(timer);
  }, [ms, on]);
  return beat;
}

const helpers = [
  { id: "a", name: "Perplexity", brand: "perplexity", task: "Find what five shops charge" },
  { id: "b", name: "ChatGPT", brand: "openai", task: "Name the three plans" },
  { id: "c", name: "Gemini", brand: "gemini", task: "Draw the comparison" },
  { id: "d", name: "Cursor", brand: "cursor", task: "Build the page" },
  { id: "e", name: "Mistral", brand: "mistral", task: "Translate it to French" },
] satisfies { id: string; name: string; brand: AiBrand; task: string }[];
const talk = [["Claude", "Perplexity", "Look at the prices of the five shops nearest to us"], ["Perplexity", "ChatGPT", "Most have three plans, from $9 to $49"], ["ChatGPT", "Gemini", "Solo, Team and House. Put Team in the middle"], ["Gemini", "Cursor", "The drawing is ready, use it as it is"], ["Cursor", "Mistral", "The words are in one file, translate that"], ["Mistral", "Claude", "Done. I left the names in English"]];
function Flock({ open }: { open?: boolean }) {
  const beat = useBeat(2600) % 7;
  const members: FlockMember[] = helpers.map((member, i) => ({ ...member, status: i < beat ? "success" : i === beat ? "running" : "queued" }));
  const [from, to, text] = talk[Math.min(beat, 5)];
  return <AgentFlock title="New prices" lead={{ name: "Claude", brand: "claude" }} members={members} last={{ from, to, text }} defaultOpen={open} />;
}

const release: (WatchedStep & { ms: number })[] = [
  { title: "Read 38 changes", logo: logo("github"), ms: 2300 },
  { title: "Collected 14 issues", logo: logo("linear"), ms: 1700 },
  { title: "Wrote the notes", logo: logo("notion"), ms: 5200 },
  { title: "Published 3.2", logo: logo("github"), ms: 3100 },
  { title: "Told the team", logo: logo("slack"), ms: 600 },
];
const doing = ["Reading the changes", "Collecting the issues", "Writing the notes", "Publishing 3.2", "Telling the team"];
function Watch() {
  const [at, setAt] = useState(1);
  const [status, setStatus] = useState<"running" | "paused" | "waiting" | "done">("running");
  const [since, setSince] = useState(0);
  useEffect(() => { setSince(Date.now()); }, [at, status]);
  useEffect(() => {
    if (status !== "running") return;
    const timer = setTimeout(() => {
      if (at + 1 === 3) setStatus("waiting");
      else if (at + 1 === release.length) setStatus("done");
      setAt(at + 1);
    }, 3200);
    return () => clearTimeout(timer);
  }, [at, status]);
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 14, width: "100%" }}>
      <AgentWatch
        agent="Publisher" brand="claude" job="Release 3.2 of the web app" status={status} total={release.length} cost={`$0.0${2 + at}`}
        steps={release.slice(0, at)}
        now={at < release.length ? { title: doing[at], logo: release[at].logo, startedAt: since } : undefined}
        ask={status === "waiting" ? { command: "gh release create v3.2 --notes-file notes.md", onAllow: () => setStatus("running"), onDeny: () => { setStatus("paused"); toast({ title: "It won’t publish. The notes are saved." }); } } : undefined}
        onPause={() => setStatus("paused")} onResume={() => setStatus(at === 3 ? "waiting" : "running")} onStop={() => { setStatus("paused"); toast({ title: "Publisher stopped" }); }}
      />
      {(status === "done" || status === "paused") && <Button size="sm" variant="ghost" onClick={() => { setAt(0); setStatus("running"); }}>Watch it again</Button>}
    </div>
  );
}

const kinds: [string, AppName][] = [["Answer Hooli", "gmail"], ["Match invoice 2215", "stripe"], ["Sum up the call", "zoom"], ["Order 10482", "shopify"], ["Tag 12 issues", "linear"], ["Reply in #help", "slack"], ["Update the sheet", "google-sheets"], ["File the contract", "google-drive"]];
const job = (n: number): Job => ({ id: `job-${n}`, title: kinds[n % kinds.length][0], logo: logo(kinds[n % kinds.length][1]) });
const hands = (["claude", "openai", "gemini", "deepseek"] as AiBrand[]).map((brand) => ({ id: brand, name: aiBrandName(brand), brand }));
type LineState = { next: number; waiting: Job[]; workers: JobWorker[]; done: number; failed: number; depth: number[] };
const firstLine: LineState = { next: 11, waiting: [4, 5, 6, 7, 8, 9, 10].map(job), workers: hands.map((hand, i) => ({ ...hand, job: job(i) })), done: 137, failed: 3, depth: [2, 3, 6, 9, 12, 11, 9, 8, 5, 4, 3, 5, 8, 11, 9, 8, 7, 7] };
/** One worker finishes, takes the next one, and sometimes somebody else joins the line. */
function advance(now: LineState): LineState {
  const free = now.next % hands.length;
  const joins = now.waiting.length < 3 ? 3 : now.waiting.length > 9 ? 0 : now.next % 3 === 0 ? 2 : 1;
  const [taken, ...rest] = now.waiting;
  const waiting = [...rest, ...Array.from({ length: joins }, (_, i) => job(now.next + i))];
  return { next: now.next + Math.max(1, joins), waiting, workers: now.workers.map((worker, i) => (i === free ? { ...worker, job: taken } : worker)), done: now.done + 1, failed: now.failed, depth: [...now.depth.slice(1), waiting.length] };
}
function Line() {
  const [state, setState] = useState(firstLine);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => !document.hidden && setState(advance), 1500);
    return () => clearInterval(timer);
  }, [paused]);
  const { next: _, ...line } = state;
  return <JobLine label="Things to do for customers" {...line} paused={paused} onPause={setPaused} onRetry={() => setState((now) => ({ ...now, failed: 0, waiting: [...now.waiting, ...Array.from({ length: now.failed }, (_, i) => job(now.next + i))], next: now.next + now.failed }))} />;
}

const inbox: (Omit<RoutedLetter, "id" | "desk"> & { to: string })[] = [
  { title: "Refund for order 4821", from: "Maria, by email", logo: logo("gmail"), to: "billing", sure: 0.94 },
  { title: "The new password fails", from: "Jonas, on the site", logo: logo("whatsapp"), to: "help", sure: 0.91 },
  { title: "Prices for 40 people", from: "Lena, by email", logo: logo("outlook"), to: "sales", sure: 0.97 },
  { title: "You’ll hear from my lawyer", from: "Unknown, by email", logo: logo("gmail"), to: "ana", sure: 0.41 },
  { title: "Change the billing address", from: "Kai, in Slack", logo: logo("slack"), to: "billing", sure: 0.96 },
  { title: "Error 502 since noon", from: "Bolt, in Slack", logo: logo("slack"), to: "help", sure: 0.88 },
];
function Router() {
  const [on, setOn] = useState(true);
  const beat = useBeat(1500, on);
  const [moved, setMoved] = useState<Record<string, string>>({});
  // Two beats for each letter: one to read it, one to send it
  const seen = Math.min(inbox.length * 4, Math.floor(beat / 2) + 5);
  const letters: RoutedLetter[] = Array.from({ length: seen }, (_, i) => { const { to, ...letter } = inbox[i % inbox.length]; const id = `letter-${i}`; const read = i < seen - 1 || beat % 2 === 1; return { ...letter, id, desk: moved[id] ?? (read ? to : undefined) }; }).slice(-12);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 18, width: "100%", justifyItems: "center" }}>
      <AgentRouter
        router="Postman"
        letters={letters}
        desks={[
          { id: "billing", name: "Billing", note: "Money and invoices", brand: "claude" },
          { id: "help", name: "Helper", note: "Things that break", brand: "openai" },
          { id: "sales", name: "Seller", note: "New customers", brand: "gemini" },
          { id: "ana", name: "Ana", note: "When it isn’t sure", person: true },
        ]}
        onCorrect={(id, desk) => { setMoved((all) => ({ ...all, [id]: desk })); toast({ title: "Thanks. It will remember that." }); }}
      />
      <Button size="sm" variant="secondary" onClick={() => setOn(!on)}>{on ? "Hold the mail" : "Let it in"}</Button>
    </div>
  );
}

const brands: AiBrand[] = ["claude", "openai", "gemini", "kimi", "deepseek", "mistral", "grok", "qwen", "perplexity", "cursor"];
const tools: AppName[] = ["gmail", "slack", "notion", "figma", "stripe", "github", "linear", "shopify", "google-drive", "dropbox"];
const Breeze = () => (
  <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 6, width: "100%" }}>
    <LogoBreeze label="Apps it works with" items={tools.map((app) => ({ name: appTitle(app), logo: logo(app, 22) }))} />
    <LogoBreeze label="Models it works with" speed={-26} items={brands.map((brand) => ({ name: aiBrandName(brand), logo: <AiLogo brand={brand} size={22} label={null} /> }))} />
  </div>
);

const hours = [4, 2, 1, 1, 2, 5, 9, 14, 22, 31, 38, 35, 24, 29, 41, 44, 39, 33, 26, 19, 14, 11, 8, 6].map((runs, i) => ({ label: `${String(i).padStart(2, "0")}:00 to ${String(i + 1).padStart(2, "0")}:00`, runs, failed: i === 13 ? 2 : undefined }));
function Side() {
  const [current, onNavigate] = useState("support");
  const [agents, setAgents] = useState<SidebarAgent[]>([
    { id: "support", name: "Support", note: "215 replies today", apps: ["gmail", "shopify", "stripe"], on: true, status: "running" },
    { id: "publisher", name: "Publisher", note: "Would like to post", apps: ["notion", "instagram", "slack"], on: true, status: "waiting" },
    { id: "archivist", name: "Archivist", note: "Files the meetings", apps: ["zoom", "google-drive"], on: false },
  ]);
  return (
    <div className="frame" style={{ width: 268, height: 700 }}>
      <CrewSidebar
        workspace={{ name: "Acme", logo: <AcmeLogo /> }}
        nav={[{ id: "team", label: "Agents", icon: <AgentIcon name="agent" size={19} />, count: 8 }, { id: "yes", label: "Needs a yes", icon: <AgentIcon name="approve" size={19} />, count: 2 }, { id: "runs", label: "Runs", icon: <AgentIcon name="trace" size={19} /> }]}
        current={current} onNavigate={onNavigate} agents={agents} hours={hours} account="Ana Ruiz"
        onToggle={(id, on) => setAgents((all) => all.map((agent) => (agent.id === id ? { ...agent, on } : agent)))}
      />
    </div>
  );
}

const Hatch = () => (
  <Desktop height={820}>
    <HatchScreen
      brand="Acme"
      onLearn={async (site) => { await wait(1900); if (site.includes("broken")) throw new Error("closed"); return 12 + (site.length * 7) % 60; }}
      tones={[
        { id: "warm", label: "Warm, like a neighbor", sample: "Of course! You can return the lamp within 30 days, no questions asked. Want me to send you the label?" },
        { id: "short", label: "Short and clear", sample: "You can return the lamp within 30 days. I can send you the label." },
        { id: "bright", label: "Playful, with a wink", sample: "The lamp didn’t shine for you? You can return it within 30 days. I can send you the label, and no hard feelings." },
      ]}
      onAsk={async (_, agent) => { await wait(1100); return agent.tone === "short" ? "Yes, within 30 days. It’s on your returns page." : "Yes, you have 30 days, and we pay for the box to come back. I read it on your returns page."; }}
      onFinish={async (agent) => { await wait(900); toast({ title: `${agent.name} is on your site`, tone: "success" }); }}
    />
  </Desktop>
);

const connectable: [AppName, string][] = [["gmail", "Reads what customers write and drafts replies"], ["slack", "Asks you things where you already are"], ["google-calendar", "Finds a free hour"], ["notion", "Keeps your notes up to date"]];
const Rows = ({ children }: { children: ReactNode }) => <div style={{ display: "grid", gap: 16 }}>{children}</div>;
function Setup() {
  const [at, setAt] = useState(1);
  const [apps, setApps] = useState<AppName[]>(["gmail"]);
  const [company, setCompany] = useState("Acme");
  const [people, setPeople] = useState("");
  const [task, setTask] = useState("");
  const tasks = ["Answer returns", "Prepare my mornings", "Chase late invoices"];
  return (
    <Desktop height={880}>
      <div tabIndex={0} role="group" aria-label="First minutes" style={{ height: "100%", overflow: "hidden auto" }}>
        <SetupScreen
          title="Two minutes to the top, Ana"
          at={at}
          onMove={setAt}
          steps={[
            { id: "name", label: "Your place", title: "What do we call this place?", description: "Your team sees it at the top of every page.", ready: company.trim() !== "", content: <TextField label="Company or team" value={company} onChange={(event) => setCompany(event.target.value)} /> },
            { id: "apps", label: "Your apps", title: "What may your agents open?", description: "They only read until you say something else. Close any door whenever you like.", ready: apps.length > 0, content: <Rows>{connectable.map(([app, can]) => <div key={app} style={{ display: "flex", alignItems: "center", gap: 16 }}>{logo(app, 26)}<div style={{ flex: 1 }}><Switch label={appTitle(app)} description={can} checked={apps.includes(app)} onChange={(event) => setApps(event.target.checked ? [...apps, app] : apps.filter((item) => item !== app))} /></div></div>)}</Rows> },
            { id: "people", label: "Your people", title: "Who else is coming?", description: "Agents ask whoever knows, not always you.", optional: true, ready: people.trim() ? true : undefined, content: <TextField label="Their emails" hint="Separate them with commas" placeholder="marta@acme.com, joao@acme.com" value={people} onChange={(event) => setPeople(event.target.value)} /> },
            { id: "task", label: "First job", title: "What would you gladly stop doing?", description: "It starts with one small thing and shows you before it acts.", ready: task !== "", content: <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{tasks.map((item) => <Button key={item} variant={task === item ? "primary" : "secondary"} aria-pressed={task === item} onClick={() => setTask(item)}>{item}</Button>)}</div> },
          ]}
          arrival={<div style={{ display: "grid", justifyItems: "center", gap: 14, padding: "10px 0", textAlign: "center" }}><h2 style={{ margin: 0, fontSize: 38, fontWeight: 500, letterSpacing: "-0.045em", lineHeight: 1.1 }}>Nice view, isn’t it?</h2><p style={{ margin: "0 0 10px", color: "var(--soft)" }}>{task || "Your first job"} is already on its way. You’ll see the first result here in a few minutes.</p><span style={{ display: "flex", gap: 8 }}><Button size="lg" onClick={say("Opening Today")}>Go to Today</Button><Button size="lg" variant="ghost" onClick={() => setAt(0)}>Climb it again</Button></span></div>}
        />
      </div>
    </Desktop>
  );
}

const Kite = () => (
  <div style={{ position: "relative", width: "100%", height: 520 }}>
    <PortraitKite src={kitePrint} alt="A red cloth with a low sun" home={[0.56, 0.36]} hand={[0.22, 0.93]} />
    <span style={{ position: "absolute", left: "22%", top: "93%", translate: "-50% -22%" }}><AgentMark name="Bora" character="crest" hue="teal" size={58} label={null} follow /></span>
  </div>
);

export const crew: Examples = {
  "portrait-kite": [["Grab it, or press it", <Kite key="kite" />]],
  "commit-calendar": [["Find the busiest week", <CommitCalendar key="calendar" label="Contributions on GitHub" days={contributions} />]],
  "year-meadow": [["Walk through a year", <YearMeadow key="meadow" label="Contributions on GitHub" days={contributions} />]],
  "agent-flock": [["Open the group", <Flock key="closed" />], ["Already open", <Flock key="open" open />]],
  "agent-watch": [["It will ask for a yes", <Watch />]],
  "job-line": [["Pause it, or try the failed ones again", <Line />]],
  "agent-router": [["Move a letter to teach it", <Router />]],
  "logo-breeze": [["Throw the string", <Breeze />]],
  "crew-sidebar": [["Put one to sleep, read an hour", <Side />]],
  "hatch-screen": [["Give it something to read", <Hatch />]],
  "setup-screen": [["Climb the hill", <Setup />]],
};
