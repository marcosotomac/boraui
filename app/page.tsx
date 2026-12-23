import Link from "next/link";
import { skillCommand } from "../content/agent-prompt";
import { components } from "../content/components";
import { sections } from "../content/sections";
import { AgentMark } from "../registry/boraui/agent-mark";
import { TextReveal } from "../registry/boraui/text-reveal";
import { AgentRunDemo } from "../site/agent-run-demo";
import { CreatorScene } from "../site/creator-scene";
import { CopyCommand } from "../site/copy-command";
import { Tile } from "../site/tile";

const showcase = [
  ["components", ["agent-room", "soft-send", "autonomy-dial", "run-replay"]],
  ["blocks", ["draft-review"]],
  ["screens", ["agent-chat-screen"]],
  ["pages", ["launch-page"]],
  ["illustrations", ["illustration-courier", "illustration-garden"]],
  ["motion", ["reasoning-bloom", "context-fold"]],
] as const;

export default function Home() {
  return (
    <>
      <section className="hero wrap">
        <div className="hero-copy">
          <Link href="/components/agent-mark" className="cast" aria-label="Meet the agent characters">
            <AgentMark follow name="Scout" character="crest" hue="teal" status="running" size={52} />
            <AgentMark follow name="Echo" character="puff" hue="violet" size={60} />
            <AgentMark follow name="Pip" character="sprout" hue="pink" size={52} />
          </Link>
          <h1><TextReveal>Interfaces for AI agents</TextReveal></h1>
          <p className="lead">Open-source React components for following a run, handing off work and deciding what happens next.</p>
          <div className="hero-links">
            <Link href="/components">Explore components</Link>
            <Link href="/screens">View screens</Link>
          </div>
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
      <div className="wrap showcase" id="components">
        {showcase.map(([section, slugs]) => (
          <section key={section} id={section === "components" ? "agents" : section} aria-labelledby={`${section}-title`}>
            <div className="showcase-head">
              <h2 id={`${section}-title`}>{sections[section].title}</h2>
              <Link href={`/${section}`}>All {section}</Link>
            </div>
            <div className="grid" data-wide={slugs.length === 1 || undefined}>
              {slugs.map((slug) => <Tile key={slug} item={components.find((c) => c.slug === slug)!} heading="h3" />)}
            </div>
          </section>
        ))}
      </div>

      <section className="wrap section split" id="skill">
        <div>
          <h2>Teach your coding agent to use it well</h2>
          <p className="lead">The skill tells Claude Code, Cursor and other agents which piece fits, how to connect it to real data, and what to check before they finish.</p>
        </div>
        <div>
          <CopyCommand command={skillCommand} />
          <p className="note"><Link href="/agents">Set up your coding agent →</Link></p>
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
