"use client";

import { useState } from "react";
import { AgentIcon, agentIconNames, type AgentIconName } from "../registry/boraui/agent-icon";
import { CopyCommand } from "./copy-command";

export function IconPicker({ compact = false }: { compact?: boolean }) {
  const [name, pick] = useState<AgentIconName>("memory");
  return (
    <div className="icon-picker" data-compact={compact || undefined}>
      <div className="icon-grid">
        {agentIconNames.map((icon) => (
          <button key={icon} type="button" title={icon} aria-label={icon} aria-pressed={name === icon} onClick={() => pick(icon)}>
            <AgentIcon name={icon} size={compact ? 21 : 29} />
            {!compact && icon}
          </button>
        ))}
      </div>
      <CopyCommand label="Copy icon markup" key={name} command={`<AgentIcon name="${name}" />`} />
    </div>
  );
}
