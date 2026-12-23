"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AgentFlock } from "../registry/boraui/agent-flock";
import { AgentMark } from "../registry/boraui/agent-mark";
import { AppLogo, type AppName } from "../registry/boraui/app-logo";
import { CommitCalendar } from "../registry/boraui/commit-calendar";
import { LogoBreeze } from "../registry/boraui/logo-breeze";
import { RewriteText } from "../registry/boraui/rewrite-text";
import { SegmentedControl } from "../registry/boraui/segmented-control";
import { SourceTether } from "../registry/boraui/source-tether";
import { TechLogo, techNames, techTitle, type TechName } from "../registry/boraui/tech-logo";
import { toast } from "../registry/boraui/toast";
import { YearMeadow } from "../registry/boraui/year-meadow";

/** Counts while it can be seen. */
function useTurn(ms: number, count: number) {
  const root = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const seen = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting) timer = setInterval(() => setTurn((n) => (n + 1) % count), ms);
    }, { threshold: 0.4 });
    seen.observe(root.current!);
    return () => { clearInterval(timer); seen.disconnect(); };
  }, [ms, count]);
  return [root, turn] as const;
}

const talk = [["You ask", "Which station sold the most last Sunday?"], ["It writes the query and checks it", "SELECT TOP 1 station, SUM(liters) FROM sales WHERE day = '2026-12-20' GROUP BY station"], ["You get", "Station 7, with 12% more than the Sunday before."]];
function Query() {
  const [root, turn] = useTurn(3600, talk.length);
  return (
    <div ref={root} className="ask-demo" data-turn={turn}>
      <span>{talk[turn][0]}</span>
      <p><RewriteText>{talk[turn][1]}</RewriteText></p>
      <ol aria-hidden="true">{talk.map((_, i) => <li key={i} data-on={i === turn || undefined} />)}</ol>
    </div>
  );
}

const channels = ["Facebook", "Instagram", "Website"] as const;
const doors = { Facebook: <AppLogo app="facebook" size={18} label={null} />, Instagram: <AppLogo app="instagram" size={18} label={null} />, Website: <TechLogo tech="chrome" size={18} label={null} /> };
const said = [["Facebook", "Do you have it in white? Yes, and I can hold one for you"], ["Instagram", "Sent the catalog, and they want a visit on Thursday"], ["Website", "New contact saved in Odoo"]];
function Channels() {
  const [root, turn] = useTurn(2800, 3);
  return (
    <div ref={root}>
      <AgentFlock title="Three agents, three doors" lead={{ name: "Sales" }} defaultOpen members={channels.map((name, i) => ({ id: name, name, logo: doors[name], task: i === turn ? "is answering" : "listens", status: i === turn ? "running" : "queued" }))} last={{ from: said[turn][0], to: "Sales", text: said[turn][1] }} />
    </div>
  );
}

const Paper = ({ scanned }: { scanned?: boolean }) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 4.500C6 3.400 6.700 3 7.600 3H14l4.500 4.600V19c0 1.300-.6 2-1.800 2H7.800C6.600 21 6 20.400 6 19.200Z" /><path d="M14 3v4.800h4.500" />{scanned ? <path d="M3 13.500h18" stroke="#dd5f9c" /> : <path d="M9.500 12.500h5.500M9.500 16h3.500" />}</svg>;
const Documents = () => (
  <SourceTether
    answer={["The storage contract ", { text: "ends on June 30", source: "contract" }, " and still covers ", { text: "42 pallets", source: "sap" }, ". ", { text: "The scanned annex", source: "annex" }, " lets you extend it once."]}
    sources={[{ id: "contract", title: "Storage contract.pdf", detail: "Page 4", logo: <Paper /> }, { id: "sap", title: "SAP Business One", detail: "Stock, today", logo: <AppLogo app="sap" size={22} label={null} /> }, { id: "annex", title: "Annex B, scanned", detail: "Read with OCR", logo: <Paper scanned /> }]}
  />
);

/** Two threads drawn to scale: 45 minutes, and 3. */
function Threads() {
  const wave = (length: number) => { let d = "M4 20"; for (let x = 4; x < length; x += 24) d += `q6-15 12 0t12 0`; return d; };
  return (
    <div className="threads-demo">
      <p><span><TechLogo tech="unity" size={20} label="Unity" />By hand</span><b>30 to 60 minutes</b></p>
      <svg viewBox="0 0 460 40" aria-hidden="true"><path d={wave(450)} pathLength="1" /></svg>
      <p><span><TechLogo tech="unity" size={20} label="Unity" /><AgentMark name="Pip" character="sprout" hue="teal" size={26} label={null} />With an agent</span><b>About 3 minutes</b></p>
      <svg viewBox="0 0 460 40" aria-hidden="true"><path d="M4 20q6-15 12 0t12 0" pathLength="1" /></svg>
    </div>
  );
}

const places = { titanius: "Titanius Consulting", meditech: "Meditech Solutions", utec: "UTEC", iise: "IISE UTEC", tokyo: "The University of Tokyo", mckinsey: "McKinsey & Company" };
export type PlaceName = keyof typeof places;

/** The real mark of a company or a university. */
export const Place = ({ of, size = 34 }: { of: PlaceName; size?: number }) => <img className="maker-place" src={`/creator/${of}.jpg`} width={size} height={size} alt="" />;

/** What it was built with, as logos. */
export function Tools({ names }: { names: readonly (TechName | AppName)[] }) {
  return <ul className="maker-tools" aria-label="Built with">{names.map((name) => <li key={name}>{(techNames as string[]).includes(name) ? <TechLogo tech={name as TechName} size={22} /> : <AppLogo app={name as AppName} size={22} />}</li>)}</ul>;
}

const daily: TechName[] = ["python", "langgraph", "fastapi", "typescript", "react", "postgresql", "docker", "kubernetes", "airflow", "redis", "langchain", "aws", "sqlserver", "unity", "opentelemetry"];
export const Stack = () => <LogoBreeze label="What I work with" named={false} items={daily.map((tech) => ({ name: techTitle(tech), logo: <TechLogo tech={tech} size={30} /> }))} />;

const demos = { query: Query, channels: Channels, documents: Documents, threads: Threads };

export function Story({ place, title, children, tools, demo, sample }: { place: keyof typeof places; title: string; children: ReactNode; tools: readonly (TechName | AppName)[]; demo: keyof typeof demos; sample?: boolean }) {
  const Demo = demos[demo];
  return (
    <article className="story">
      <div>
        <p className="story__place"><Place of={place} />{places[place]}</p>
        <h3>{title}</h3>
        <p>{children}</p>
        <Tools names={tools} />
      </div>
      <figure>
        <Demo />
        {sample && <figcaption>Sample data</figcaption>}
      </figure>
    </article>
  );
}

export function CopyEmail({ email }: { email: string }) {
  return <button type="button" className="maker-button" data-quiet onClick={() => navigator.clipboard.writeText(email).then(() => toast({ title: "Address copied", tone: "success" }), () => toast({ title: email }))}>Copy the address</button>;
}

export function Links({ links }: { links: { app: "github" | "linkedin" | "x"; href: string; name: string }[] }) {
  return <ul className="maker-links">{links.map((link) => <li key={link.app}><a href={link.href}><AppLogo app={link.app} size={22} label={link.name} /></a></li>)}</ul>;
}

/** The same year in two ways. */
export function Year({ days }: { days: { date: string; count: number }[] }) {
  const [view, setView] = useState("calendar");
  return (
    <div className="maker-year">
      <SegmentedControl label="See it as" options={[{ value: "calendar", label: "Calendar" }, { value: "meadow", label: "Meadow" }]} value={view} onChange={setView} />
      {view === "calendar" ? <CommitCalendar label="Contributions on GitHub, day by day" days={days} /> : <YearMeadow label="Contributions on GitHub, day by day" days={days} walker={{ name: "Pip", character: "sprout", hue: "pink" }} />}
    </div>
  );
}

/** A few small logos, side by side. */
export const Marks = ({ names }: { names: readonly TechName[] }) => <span className="maker-marks">{names.map((name) => <TechLogo key={name} tech={name} size={20} />)}</span>;
