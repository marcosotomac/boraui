"use client";

import { useEffect, useState } from "react";
import { AgentIcon } from "../registry/boraui/agent-icon";
import { Button } from "../registry/boraui/button";

export function CopyCommand({ command, compact, prompt, label = "Copy command" }: { command: string; compact?: boolean; prompt?: boolean; label?: string }) {
  const [state, setState] = useState<"Copy" | "Copied" | "Failed">("Copy");
  useEffect(() => {
    if (state === "Copy" || (prompt && state === "Failed")) return;
    const timer = setTimeout(() => setState("Copy"), 1600);
    return () => clearTimeout(timer);
  }, [state, prompt]);
  function copy() {
    if (!navigator.clipboard) return setState("Failed");
    navigator.clipboard.writeText(command).then(() => setState("Copied"), () => setState("Failed"));
  }
  if (prompt) {
    return (
      <div className="agent-copy">
        <Button variant="secondary" onClick={copy} icon={<AgentIcon name={state === "Copied" ? "approve" : "agent"} size={20} />}>
          <span aria-live="polite">{state === "Copied" ? "Prompt copied" : "Copy for your agent"}</span>
        </Button>
        {state === "Failed" && (
          <label role="alert">Copy the prompt manually
            <textarea readOnly value={command} onFocus={(event) => event.currentTarget.select()} rows={6} />
          </label>
        )}
      </div>
    );
  }
  const button = (
    <Button size="sm" variant="ghost" className="command__copy" title={state === "Copy" ? label : state}
      aria-label={state === "Copy" ? label : state} onClick={copy}
      icon={<AgentIcon name={state === "Copied" ? "approve" : state === "Failed" ? "interrupt" : "source"} size={18} />}>
      {compact ? undefined : state}
    </Button>
  );
  if (compact) return button;
  return (
    <div className="command">
      <code tabIndex={0} role="group" aria-label={label}>{command}</code>
      {button}
    </div>
  );
}
