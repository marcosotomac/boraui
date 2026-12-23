"use client";

import { useState } from "react";
import { REPO } from "../content/components";
import { skillCommand } from "../content/agent-prompt";
import { AiLogo, aiBrandName } from "../registry/boraui/ai-logo";
import { AgentMark } from "../registry/boraui/agent-mark";
import { SmoothHeight } from "../registry/boraui/smooth-height";
import { CopyCommand } from "./copy-command";

const tools = ["claude-code", "codex", "cursor", "other"] as const;
type Tool = typeof tools[number];
const name = (tool: Tool) => tool === "other" ? "Other agents" : aiBrandName(tool);

const mcpConfig = JSON.stringify({
  mcpServers: { boraui: { command: "npx", args: ["-y", `github:${REPO}`] } },
}, null, 2);

function Instructions({ tool }: { tool: Tool }) {
  if (tool === "claude-code") return (
    <>
      <p>In Claude Code 2.1.275 or later, run this slash command to add the skill and the MCP tools.</p>
      <CopyCommand command={`/plugin install boraui --marketplace ${REPO}`} />
    </>
  );
  if (tool === "codex") return (
    <>
      <p>Run these commands in your terminal to register the marketplace and install the BoraUI plugin.</p>
      <CopyCommand command={`codex plugin marketplace add ${REPO}\ncodex plugin add boraui@boraui`} />
    </>
  );
  return (
    <>
      <p>With Node.js 20 or later installed, add BoraUI to {tool === "cursor" ? "Cursor’s MCP settings" : "your MCP client"}. Merge the entry with your existing servers.</p>
      <CopyCommand command={mcpConfig} label="Copy MCP configuration" />
      {tool === "other" && <p>For agents without MCP, share the <a href="/llms.txt">component index</a> and the Markdown reference from the component page.</p>}
    </>
  );
}

export function AgentSetup() {
  const [tool, select] = useState<Tool>("claude-code");
  return (
    <div className="setup-picker">
      <div className="setup-tools" role="radiogroup" aria-label="Coding agent">
        {tools.map((id) => (
          <label key={id}>
            <input type="radio" name="coding-agent" checked={id === tool} onChange={() => select(id)} />
            {id === "other" ? <AgentMark name="Scout" character="crest" hue="teal" follow size={32} label={null} /> :
              <AiLogo brand={id} label={null} size={27} />}
            {name(id)}
          </label>
        ))}
      </div>
      <SmoothHeight>
        <div className="setup-instructions" key={tool}>
          <h2>{tool === "other" ? "Connect an MCP client" : `Set up ${name(tool)}`}</h2>
          <Instructions tool={tool} />
          <details>
            <summary>Install only the skill</summary>
            <p>Run this in your project folder and choose your agent when prompted.</p>
            <CopyCommand command={skillCommand} label="Copy skill command" />
          </details>
        </div>
      </SmoothHeight>
    </div>
  );
}
