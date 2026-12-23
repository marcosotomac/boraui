import Link from "next/link";
import { agentPrompt } from "../../content/agent-prompt";
import { components, REPO } from "../../content/components";
import { detailPath } from "../../content/sections";
import { AgentSetup } from "../../site/agent-setup";
import { CopyCommand } from "../../site/copy-command";
import { IllustrationBeacon } from "../../registry/boraui/illustration-beacon";
import { meta } from "../../site/seo";
import "./agents.css";

export const metadata = meta({
  title: "Skill and MCP server for coding agents",
  description: "Give Claude Code, Codex, Cursor or Copilot BoraUI’s component references, types and interaction guidelines.",
  path: "/agents",
  card: "agents",
});

export default function AgentsPage() {
  const example = components.find((c) => c.slug === "illustration-beacon")!;
  return (
    <div className="wrap catalog setup">
      <div className="setup-intro">
        <h1>BoraUI for coding agents</h1>
        <p className="lead">Give your agent the types, examples and interaction notes for all {components.length} pieces. Pick the tool you use to get started.</p>
      </div>
      <AgentSetup />
      <p className="setup-availability">These commands use the <a href={`https://github.com/${REPO}`}>main branch</a>. Local changes become available after publication.</p>
      <section className="setup-example">
        <IllustrationBeacon />
        <div>
          <h2>Try a handoff</h2>
          <p>Send your agent the instructions for <Link href={detailPath(example)}>{example.name}</Link>. Tell it where the lantern should appear and which event should switch it on.</p>
          <CopyCommand prompt command={agentPrompt(example)} />
          <details><summary>Read the prompt</summary><p>{agentPrompt(example)}</p></details>
        </div>
      </section>
      <div className="setup-resources">
        <Link href="/components">Explore components</Link>
        <a href={`https://github.com/${REPO}/tree/main/skills/boraui`}>Read the skill</a>
        <a href="/llms.txt">Browse llms.txt</a>
      </div>
    </div>
  );
}
