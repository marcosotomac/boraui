"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { AgentMark } from "../registry/boraui/agent-mark";
import { AppLogo, type AppName } from "../registry/boraui/app-logo";
import { CommitCalendar } from "../registry/boraui/commit-calendar";
import { LogoBreeze } from "../registry/boraui/logo-breeze";
import { SegmentedControl } from "../registry/boraui/segmented-control";
import { TechLogo, techNames, techTitle, type TechName } from "../registry/boraui/tech-logo";
import { toast } from "../registry/boraui/toast";
import { YearMeadow } from "../registry/boraui/year-meadow";
import { Architecture } from "./creator-architecture";
import { Playing, PlayIcon, usePlaying } from "./creator-beat";
import { Copilot } from "./creator-copilot";
import { Channels, Documents } from "./creator-stories";

/** Two threads drawn to scale: 45 minutes, and 3. */
function Threads() {
  const wave = (length: number) => { let d = "M4 20"; for (let x = 4; x < length; x += 24) d += `q6-15 12 0t12 0`; return d; };
  return (
    <div className="threads-demo">
      <p><span><TechLogo tech="unity" size={20} label="Unity" />By hand</span><b>30 to 60 minutes</b></p>
      <svg viewBox="0 0 460 40" aria-hidden="true"><path d={wave(450)} pathLength="1" /></svg>
      <p><span><TechLogo tech="unity" size={20} label="Unity" /><AgentMark name="Pip" character="sprout" hue="blue" size={26} label={null} />With an agent</span><b>About 3 minutes</b></p>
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

const demos = { copilot: Copilot, channels: Channels, documents: Documents, threads: Threads };

export function Story({ place, title, children, tools, demo, full, wide, plan }: { place: keyof typeof places; title: string; children: ReactNode; tools: readonly (TechName | AppName)[]; demo: keyof typeof demos; full?: boolean; wide?: boolean; plan?: ComponentProps<typeof Architecture>["of"] }) {
  const Demo = demos[demo];
  const [playing, toggle] = usePlaying();
  return (
    <article className="story" data-paused={!playing || undefined} data-wide={wide || undefined}>
      <div>
        <p className="story__place"><Place of={place} />{places[place]}</p>
        <h3>{title}</h3>
        <p>{children}</p>
        <Tools names={tools} />
        {plan && <Architecture of={plan} />}
      </div>
      <figure data-full={full}>
        <Playing value={playing}><Demo /></Playing>
        {full && <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle}><PlayIcon playing={playing} /></button>}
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
      {view === "calendar" ? <CommitCalendar label="Contributions on GitHub, day by day" days={days} /> : <YearMeadow label="Contributions on GitHub, day by day" days={days} walker={{ name: "Pip", character: "sprout", hue: "blue" }} />}
    </div>
  );
}

/** A few small logos, side by side. */
export const Marks = ({ names }: { names: readonly TechName[] }) => <span className="maker-marks">{names.map((name) => <TechLogo key={name} tech={name} size={20} />)}</span>;
