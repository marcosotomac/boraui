"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { REPO } from "../content/components";
import { installCommand, skillCommand } from "../content/agent-prompt";
import { AiLogo, aiBrandName, type AiBrand } from "../registry/boraui/ai-logo";

const skill = (agent: string) => `${skillCommand} -a ${agent}`;
const ways: { id: AiBrand | "shadcn"; name: string; command: string }[] = [
  { id: "claude-code", name: aiBrandName("claude-code"), command: `/plugin install boraui --marketplace ${REPO}` },
  { id: "codex", name: aiBrandName("codex"), command: `codex plugin marketplace add ${REPO} && codex plugin add boraui@boraui` },
  { id: "cursor", name: aiBrandName("cursor"), command: skill("cursor") },
  { id: "antigravity", name: aiBrandName("antigravity"), command: skill("antigravity") },
  { id: "copilot", name: aiBrandName("copilot"), command: skill("github-copilot") },
  { id: "kimi", name: aiBrandName("kimi"), command: skill("kimi-code-cli") },
  { id: "shadcn", name: "shadcn", command: installCommand("approval-card") },
];

/** Choose your agent, and the command becomes the one it understands. A press copies it. */
export function HelloInstall() {
  const [at, choose] = useState(0);
  const [said, say] = useState<"" | "Copied" | "Select it to copy">("");
  const row = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const way = ways[at];

  useEffect(() => { const last = ways.findIndex(({ id }) => id === localStorage.getItem("agent")); if (last > 0) choose(last); }, []);
  useLayoutEffect(() => {
    const label = row.current!.querySelectorAll("label")[at];
    pill.current!.style.transform = `translateX(${label.offsetLeft}px)`;
  }, [at]);
  useEffect(() => { if (!said) return; const timer = setTimeout(() => say(""), 1800); return () => clearTimeout(timer); }, [said]);

  return (
    <div className="hello-install">
      <div ref={row} className="hello-install__ways" role="radiogroup" aria-label="Your coding agent">
        <span ref={pill} aria-hidden="true" />
        {ways.map(({ id, name }, i) => (
          <label key={id} title={name}>
            <input type="radio" name="hello-agent" aria-label={name} checked={i === at} onChange={() => { choose(i); say(""); localStorage.setItem("agent", id); }} />
            {id === "shadcn" ? <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true"><path d="M20 12 12 20M18.5 4 4 18.5" /></svg> : <AiLogo brand={id} size={20} label={null} />}
          </label>
        ))}
      </div>
      <button type="button" className="hello-install__command" aria-label={`Copy the command for ${way.name}`} data-said={said || undefined}
        onClick={() => navigator.clipboard ? navigator.clipboard.writeText(way.command).then(() => say("Copied"), () => say("Select it to copy")) : say("Select it to copy")}>
        <code key={way.id}>{way.command}</code>
        <span aria-hidden="true"><svg viewBox="0 0 20 20" width="18" height="18"><path className="hello-install__sheets" d="M7.5 6V5a2 2 0 0 1 2-2H15a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2h-1M5 7.5h5.5a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.5a2 2 0 0 1 2-2Z" /><path className="hello-install__check" d="m4.5 10.5 3.7 3.7 7.3-8.4" pathLength="1" /></svg></span>
      </button>
      <p role="status">{said}</p>
    </div>
  );
}
