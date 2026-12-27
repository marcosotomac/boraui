import Link from "next/link";
import { skillCommand } from "../content/agent-prompt";
import { components } from "../content/components";
import { sectionOf, sections, type Section } from "../content/sections";
import { AgentIcon, agentIconNames } from "../registry/boraui/agent-icon";
import { AiLogo } from "../registry/boraui/ai-logo";
import { SoundCount } from "../site/sound-count";
import { TextReveal } from "../registry/boraui/text-reveal";
import { AgentRunDemo } from "../site/agent-run-demo";
import { CopyCommand } from "../site/copy-command";
import { CreatorScene } from "../site/creator-scene";
import { Finder } from "../site/finder";
import { HelloInstall } from "../site/hello-install";
import { Miniature } from "../site/miniature";
import { SoundMeadow } from "../site/sound-meadow";
import { homeData, meta, StructuredData } from "../site/seo";
import "../site/landing.css";

const TITLE = "BoraUI, open-source React components for AI agents";
export const metadata = {
  ...meta({ title: TITLE, description: `${components.length} free React components, blocks, screens and animations to follow AI agents, approve what they do and chat with them. MIT licensed, installs with shadcn.`, path: "/", card: "boraui" }),
  title: { absolute: TITLE },
};

const card = (slug: string) => {
  const { name, kind, description } = components.find((item) => item.slug === slug)!;
  return { slug, name, kind, description };
};
const library = components.map((item) => ({ ...card(item.slug), text: [item.name, item.slug, item.kind, sections[sectionOf(item.kind)].title, item.description, item.useWhen].join(" ").toLowerCase() }));
const start = ["approval-card", "tide-chart", "agent-room", "composer", "illustration-kites", "voice-session"];

/** The piece that stands at each door. */
const doors: [Section, string?][] = [["screens", "mission-screen"], ["components", "decision-deck"], ["sounds"], ["interactive", "desk-lamp"], ["illustrations", "illustration-garden"], ["motion", "token-flow"], ["icons"], ["blocks", "agent-crew"], ["pages", "sign-in-page"]];
const count = (part: Section) => part === "icons" ? agentIconNames.length : part === "sounds" ? <SoundCount /> : components.filter((item) => sectionOf(item.kind) === part).length;

export default function Home() {
  return (
    <>
      <StructuredData graph={homeData} />
      <section className="hello">
        <Link href="/creator" className="hello__by"><img src="/creator/marco-small.jpg" alt="" width={30} height={30} /><span>Made by <b>Marco Soto Maceda</b></span></Link>
        <h1><TextReveal>Interfaces for AI agents</TextReveal></h1>
        <Finder items={library} start={start} />
        <HelloInstall />
      </section>

      <section className="wrap doors" aria-labelledby="doors-title">
        <h2 id="doors-title">{components.length} pieces, and every one is free</h2>
        <div className="doors__grid">
          {doors.map(([part, slug]) => (
            <article key={part} className="door" data-part={part}>
              {slug ? <Miniature item={card(slug)} still={part !== "interactive"} /> : part === "sounds" ? <SoundMeadow /> : <div className="door__icons" aria-hidden="true">{agentIconNames.slice(0, 20).map((name) => <AgentIcon key={name} name={name} size={30} />)}</div>}
              <header><h3><Link href={`/${part}`}>{sections[part].title}</Link></h3><span>{count(part)}</span></header>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap step-in" aria-labelledby="step-title">
        <div>
          <h2 id="step-title">It works. You decide.</h2>
          <p className="lead">The agent fixed the total and ran the tests. It won’t touch production until you say so. Go ahead, press Deploy.</p>
        </div>
        <div className="run-stage">
          <svg className="wind" viewBox="0 0 560 460" preserveAspectRatio="none" aria-hidden="true">
            {Array.from({ length: 22 }, (_, i) => (
              <path key={i} d={`M-5 ${320 + i * 7} C180 ${440 - i * 10}, 300 ${-120 + i * 22}, 565 ${70 + 10 * i}`} />
            ))}
          </svg>
          <AgentRunDemo />
        </div>
      </section>

      <section className="wrap teach" id="skill" aria-labelledby="skill-title">
        <div>
          <h2 id="skill-title">Your coding agent already knows how</h2>
          <p className="lead">One command teaches it which piece fits, how to connect it to real data and what to check before it finishes.</p>
        </div>
        <div>
          <ul className="teach__brands" aria-label="Works with">{(["claude-code", "codex", "cursor", "copilot", "gemini"] as const).map((brand) => <li key={brand}><AiLogo brand={brand} size={28} /></li>)}</ul>
          <CopyCommand command={skillCommand} />
          <Link className="teach__more" href="/agents">Set up your coding agent</Link>
        </div>
      </section>
      <CreatorScene className="maker-band">
        <p className="maker-hello">Made by</p>
        <h2>Marco Soto Maceda</h2>
        <p className="maker-lead">AI Software Engineer in Lima. I build agents for companies, and the screens that help people trust them.</p>
        <div className="maker-actions"><Link className="maker-button" href="/creator">Meet the creator</Link></div>
      </CreatorScene>
    </>
  );
}
