"use client";

import { AgentMark, type AgentCharacter, type AgentHue } from "./agent-mark";
import { FocusFan } from "./focus-fan";
import { TextSwap } from "./text-swap";

export type FanAgent = { id: string; name: string; specialty: string; hue?: AgentHue; character?: AgentCharacter };

export type AgentFanProps = {
  /** Three to five specialists. */
  agents: FanAgent[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
  className?: string;
};

export function AgentFan({ agents, value, onChange, label = "Choose an agent", className }: AgentFanProps) {
  const selected = agents.find((agent) => agent.id === value);
  if (!agents.length) return null;
  return (
    <div className={className ? `bora-agent-fan ${className}` : "bora-agent-fan"}>
      <style href="bora-agent-fan" precedence="default">{css}</style>
      <FocusFan label={label} value={value} onChange={onChange} items={agents.map((agent) => ({
        id: agent.id,
        label: agent.name,
        face: <span className="bora-agent-fan__face">
          <AgentMark name={agent.name} hue={agent.hue} character={agent.character} follow={value === agent.id} size={52} label={null} />
          {agent.name}
        </span>,
      }))} />
      <div role="status">{selected && <TextSwap>{selected.specialty}</TextSwap>}</div>
    </div>
  );
}

const css = `
.bora-agent-fan { display: grid; width: 100%; grid-template-columns: minmax(0,1fr); justify-items: center; gap: 18px; font-size: 14px; line-height: 1.45; text-align: center; }
.bora-agent-fan__face { display: grid; gap: 6px; justify-items: center; max-width: 88%; font-weight: 500; overflow-wrap: anywhere; }
.bora-agent-fan__face .bora-mark { max-width: 16cqi; max-height: 16cqi; }
.bora-agent-fan .bora-swap { white-space: normal; max-width: 100%; }
.bora-agent-fan [role=status] { max-width: 100%; overflow-wrap: anywhere; }
`;
