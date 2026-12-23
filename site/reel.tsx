"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { components } from "../content/components";
import { contributions } from "../content/creator";
import { AgentMark } from "../registry/boraui/agent-mark";
import { AgentRouter, type RoutedLetter } from "../registry/boraui/agent-router";
import { AgentWatch } from "../registry/boraui/agent-watch";
import { AiLogo, aiBrandName, type AiBrand } from "../registry/boraui/ai-logo";
import { AppLogo, appTitle, type AppName } from "../registry/boraui/app-logo";
import { CommitCalendar } from "../registry/boraui/commit-calendar";
import { HatchScreen } from "../registry/boraui/hatch-screen";
import { JobLine, type Job } from "../registry/boraui/job-line";
import { LogoBreeze } from "../registry/boraui/logo-breeze";
import { TechLogo, techNames, techTitle } from "../registry/boraui/tech-logo";
import { TextReveal } from "../registry/boraui/text-reveal";
import { YearMeadow } from "../registry/boraui/year-meadow";
import { Drawing } from "./creator-architecture";
import { Copilot } from "./creator-copilot";
import { CreatorScene } from "./creator-scene";
import { Finder } from "./finder";
import "./landing.css";
import "./reel.css";

const logo = (app: AppName, size = 18) => <AppLogo app={app} size={size} label={null} />;

/** Seconds since it appeared. */
function useSeconds() {
  const [time, setTime] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const timer = setInterval(() => setTime((performance.now() - start) / 1000), 50);
    return () => clearInterval(timer);
  }, []);
  return time;
}

const steps = [
  { title: "Read 38 changes", doing: "Reading the changes", app: "github", ms: 2300 },
  { title: "Collected 14 issues", doing: "Collecting the issues", app: "linear", ms: 1700 },
  { title: "Wrote the notes", doing: "Writing the notes", app: "notion", ms: 5200 },
  { title: "Published 3.2", doing: "Publishing 3.2", app: "github", ms: 3100 },
  { title: "Told the team", doing: "Telling the team", app: "slack", ms: 600 },
] as const;
function Watch() {
  const time = useSeconds();
  const [yes, setYes] = useState<number>();
  const [born] = useState(() => Date.now());
  const at = yes === undefined ? Math.min(3, Math.floor(time / 0.85)) : Math.min(5, 3 + Math.floor((time - yes) / 0.75));
  const status = at === 5 ? "done" : at === 3 && yes === undefined ? "waiting" : "running";
  return (
    <AgentWatch agent="Publisher" brand="claude" job="Release 3.2 of the web app" status={status} total={5} cost={`$0.0${2 + at}`}
      steps={steps.slice(0, at).map((step) => ({ title: step.title, logo: logo(step.app), ms: step.ms }))}
      now={at < 5 ? { title: steps[at].doing, logo: logo(steps[at].app), startedAt: born + (yes === undefined ? at * 850 : (yes + (at - 3) * 0.75) * 1000) } : undefined}
      ask={status === "waiting" ? { command: "gh release create v3.2", onAllow: () => setYes(time), onDeny() {} } : undefined} onPause={() => {}} onStop={() => {}} />
  );
}

const mail: [string, string, AppName, string, number][] = [
  ["Refund for order 4821", "Maria, by email", "gmail", "billing", 0.94], ["The new password fails", "Jonas, on WhatsApp", "whatsapp", "help", 0.91], ["Prices for 40 people", "Lena, by email", "outlook", "sales", 0.97],
  ["Error 502 since noon", "Bolt, in Slack", "slack", "help", 0.88], ["I want to talk to a person", "Unknown, by email", "gmail", "ana", 0.41], ["Change the billing address", "Kai, in Slack", "slack", "billing", 0.96], ["Do you ship to Cusco?", "Rosa, on Instagram", "instagram", "sales", 0.93], ["Invoice 2215, twice", "Hugo, by email", "outlook", "billing", 0.95],
];
function Router({ pace = 1.250, count = 8 }: { pace?: number; count?: number }) {
  const time = useSeconds();
  const [moved, setMoved] = useState<Record<string, string>>({});
  const seen = Math.min(count, Math.floor(time / pace) + 1);
  const letters: RoutedLetter[] = mail.slice(0, seen).map(([title, from, app, desk, sure], i) => ({ id: `${i}`, title, from, logo: logo(app), sure, desk: moved[i] ?? (time > (i + 0.45) * pace ? desk : undefined) }));
  return <AgentRouter router="Postman" letters={letters} onCorrect={(id, desk) => setMoved({ ...moved, [id]: desk })} desks={[{ id: "billing", name: "Billing", note: "Money", brand: "claude" }, { id: "help", name: "Helper", note: "Things that break", brand: "openai" }, { id: "sales", name: "Seller", note: "New customers", brand: "gemini" }, { id: "ana", name: "Ana", note: "When it isn’t sure", person: true }]} />;
}

const work: [string, AppName][] = [["Answer Hooli", "gmail"], ["Match invoice 2215", "stripe"], ["Sum up the call", "zoom"], ["Order 10482", "shopify"], ["Tag 12 issues", "linear"], ["Reply in #help", "slack"], ["Update the sheet", "google-sheets"], ["File the contract", "google-drive"]];
const job = (n: number): Job => ({ id: `job-${n}`, title: work[n % work.length][0], logo: logo(work[n % work.length][1]) });
function Line({ pace = 0.8 }: { pace?: number }) {
  const turn = Math.floor(useSeconds() / pace);
  const hands = (["claude", "openai", "gemini", "deepseek"] as AiBrand[]).map((brand, i) => ({ id: brand, name: aiBrandName(brand), brand, job: job(i + 4 * Math.floor((turn + 3 - i) / 4)) }));
  const first = 4 + turn;
  const size = 9 - (turn % 3);
  return <JobLine label="Things to do for customers" waiting={Array.from({ length: size }, (_, i) => job(first + i))} workers={hands} done={137 + turn} depth={Array.from({ length: 18 }, (_, i) => 5 + Math.round(4 * Math.sin((i + turn) * 0.7) + 1.500 * Math.sin((i + turn) * 1.700)))} onPause={() => {}} />;
}

const Hatch = () => (
  <HatchScreen brand="Acme" onLearn={() => new Promise((done) => setTimeout(() => done(68), 1300))} onFinish={() => {}}
    tones={[{ id: "warm", label: "Warm, like a neighbor", sample: "Of course! You can return the lamp within 30 days, no questions asked." }, { id: "short", label: "Short and clear", sample: "You can return the lamp within 30 days." }, { id: "bright", label: "Playful, with a wink", sample: "The lamp didn’t shine for you? Return it within 30 days, no hard feelings." }]}
    onAsk={() => new Promise((done) => setTimeout(() => done("Yes, you have 30 days, and we pay for the box to come back."), 700))} />
);

function Year({ turn = 4.2 }: { turn?: number }) {
  const time = useSeconds();
  return <div key={time < turn ? "calendar" : "meadow"} className="reel-year">{time < turn ? <CommitCalendar label="Contributions" days={contributions} /> : <YearMeadow label="Contributions" days={contributions} />}</div>;
}

const apps: AppName[] = ["gmail", "slack", "notion", "figma", "stripe", "github", "linear", "shopify", "google-drive", "instagram", "whatsapp", "dropbox"];
const brands: AiBrand[] = ["claude", "openai", "gemini", "kimi", "deepseek", "mistral", "grok", "qwen", "perplexity", "cursor"];
const Logos = () => (
  <div className="reel-logos">
    <LogoBreeze label="Models" speed={46} items={brands.map((brand) => ({ name: aiBrandName(brand), logo: <AiLogo brand={brand} size={24} label={null} /> }))} />
    <LogoBreeze label="Apps" speed={-34} items={apps.map((app) => ({ name: appTitle(app), logo: logo(app, 24) }))} />
    <LogoBreeze label="Tools" speed={54} named={false} items={techNames.map((tech) => ({ name: techTitle(tech), logo: <TechLogo tech={tech} size={30} label={null} /> }))} />
  </div>
);

const Wind = () => <svg className="reel-wind" viewBox="0 0 1280 720" preserveAspectRatio="none" aria-hidden="true">{Array.from({ length: 13 }, (_, i) => <path key={i} pathLength="1" style={{ "--i": i } as CSSProperties} d={`M-20 ${520 + i * 13}C${300 + i * 8} ${660 - i * 20} ${560 - i * 6} ${160 + i * 26} 1300 ${120 + i * 17}`} />)}</svg>;
const Mark = () => <svg className="reel-mark" viewBox="0 0 64 64" aria-hidden="true"><path pathLength="1" d="M8 14h30a9 9 0 0 1 0 18H18" /><path pathLength="1" d="M8 32h34a9 9 0 0 1 0 18H8" /></svg>;
const Cast = () => <div className="reel-cast">{([["Scout", "crest", "blue"], ["Echo", "puff", "ink"], ["Pip", "sprout", "blue"], ["Rio", "peaks", "teal"], ["Uma", "drop", "green"]] as const).map(([name, character, hue], i) => <span key={name} style={{ "--i": i } as CSSProperties}><AgentMark name={name} character={character} hue={hue} size={92} follow label={null} /></span>)}</div>;

const Title = ({ children }: { children: string }) => <h1><TextReveal stagger={70}>{children}</TextReveal></h1>;
const Beside = ({ title, tint, width, scale, children }: { title: string; tint: string; width: number; scale: number; children: ReactNode }) => <div className="reel-shot reel-beside" data-tint={tint}><Wind /><Title>{title}</Title><div className="reel-piece" style={{ width, "--scale": scale } as CSSProperties}>{children}</div></div>;
const Below = ({ title, tint, width, scale, children }: { title: string; tint: string; width: number; scale: number; children: ReactNode }) => <div className="reel-shot reel-below" data-tint={tint}><Wind /><Title>{title}</Title><div className="reel-piece" style={{ width, "--scale": scale } as CSSProperties}>{children}</div></div>;

const Open = () => <div className="reel-shot reel-open" data-tint="sky"><Wind /><Cast /><Title>Interfaces for AI agents</Title></div>;
const End = () => <CreatorScene className="reel-end"><Mark /><Title>BoraUI</Title><p className="maker-lead">Free and open source React components for AI agents.</p><p className="reel-by">boraui.pages.dev</p></CreatorScene>;

const library = components.map((item) => ({ ...item, text: [item.name, item.slug, item.kind, item.description, item.useWhen].join(" ").toLowerCase() }));
const Search = () => <section className="hello reel-search"><h1>Interfaces for AI agents</h1><Finder items={library} start={["approval-card", "tide-chart", "agent-room", "composer", "illustration-kites", "voice-session"]} /></section>;
const Plan = ({ of }: { of: "itbcp" | "meditech" | "bsf" }) => <div className="arch reel-plan"><Drawing of={of} /></div>;

const shots: Record<string, [seconds: number, node: ReactNode][]> = {
  launch: [
    [3.300, <Open key="open" />],
    [6.400, <Beside key="watch" title="Watch an agent work" tint="peach" width={400} scale={1.500}><Watch /></Beside>],
    [6.200, <Below key="router" title="Send work to the right desk" tint="lilac" width={1140} scale={1}><Router pace={0.95} count={6} /></Below>],
    [4.300, <Beside key="line" title="Keep the line moving" tint="mint" width={560} scale={1.250}><Line pace={0.65} /></Beside>],
    [7.800, <div key="hatch" className="reel-shot reel-full"><Hatch /></div>],
    [6.800, <Below key="year" title="Make a year worth a walk" tint="sky" width={960} scale={1.120}><Year turn={2.700} /></Below>],
    [3.600, <Below key="logos" title="With the logos you know" tint="peach" width={1280} scale={1}><Logos /></Below>],
    [5, <End key="end" />],
  ],
  watch: [[9.5, <Below key="watch" title="It asks before it acts" tint="peach" width={400} scale={1.350}><Watch /></Below>]],
  router: [[12, <Below key="router" title="Every letter finds its desk" tint="lilac" width={1140} scale={1}><Router pace={1.150} count={6} /></Below>]],
  line: [[10, <Below key="line" title="Work that waits, on a line" tint="mint" width={560} scale={1.150}><Line /></Below>]],
  hatch: [[24, <div key="hatch" className="reel-shot reel-full"><Hatch /></div>]],
  year: [[13, <Below key="year" title="A year of commits, two ways" tint="sky" width={960} scale={1.150}><Year turn={5.200} /></Below>]],
  search: [[14.500, <Search key="search" />]],
  copilot: [[16.400, <div key="copilot" className="reel-shot reel-copilot"><h1>Ask ten million rows a question</h1><div className="story"><Copilot /></div></div>]],
  itbcp: [[5, <Plan key="plan" of="itbcp" />]],
  meditech: [[5, <Plan key="plan" of="meditech" />]],
  bsf: [[5, <Plan key="plan" of="bsf" />]],
  logos: [[9, <Below key="logos" title="Go on, throw it" tint="peach" width={1280} scale={1.300}><Logos /></Below>]],
};
export type ShotName = keyof typeof shots;

/** Waits for the recorder to start the clock, then plays the scenes one after another. */
export function Reel({ shot }: { shot: string }) {
  const scenes = shots[shot];
  const [at, setAt] = useState(-1);
  const [cursor, setCursor] = useState<{ x: number; y: number; down: boolean }>();
  useEffect(() => {
    document.documentElement.dataset.reel = `${scenes.reduce((sum, [seconds]) => sum + seconds, 0)}`;
    const roll = () => {
      setAt(0);
      let sum = 0;
      scenes.slice(0, -1).forEach(([seconds], i) => { sum += seconds; setTimeout(() => setAt(i + 1), sum * 1000); });
    };
    const move = (event: PointerEvent) => setCursor({ x: event.clientX, y: event.clientY, down: event.buttons > 0 });
    addEventListener("roll", roll);
    for (const name of ["pointermove", "pointerdown", "pointerup"] as const) addEventListener(name, move, true);
    return () => { removeEventListener("roll", roll); for (const name of ["pointermove", "pointerdown", "pointerup"] as const) removeEventListener(name, move, true); };
  }, [scenes]);
  return (
    <div className="reel" data-shot={shot}>
      {scenes.map(([, node], i) => (i === at || i === at - 1) && <div key={i} className="reel-scene" data-state={i === at ? (i ? "in" : "first") : "out"}>{node}</div>)}
      {at > 0 && <svg key={at} className="reel-gust" viewBox="0 0 1280 720" preserveAspectRatio="none" aria-hidden="true">{[180, 330, 500].map((y, i) => <path key={y} pathLength="1" style={{ "--i": i } as CSSProperties} d={`M-40 ${y + 60}C260 ${y - 90} 520 ${y + 130} 800 ${y}S1160 ${y - 70} 1320 ${y - 20}`} />)}</svg>}
      {cursor && <svg className="reel-cursor" data-down={cursor.down || undefined} style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }} viewBox="0 0 30 34" aria-hidden="true"><path d="M4 3.500c-.6-1.600.9-2.700 2.300-1.900l19.500 11.600c1.700 1 1.300 3.100-.6 3.500l-7.300 1.500c-.9.200-1.500.6-2 1.400l-3.600 6.600c-1 1.700-3 1.400-3.500-.5Z" /></svg>}
    </div>
  );
}
