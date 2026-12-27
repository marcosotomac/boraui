# Agent Consensus

Compares parallel proposals from multiple agents with converging lanes to pick or merge them.

- **Use it when:** Several agents propose competing answers or plans and a person chooses the winner.
- **Not when:** One agent hands off sequentially to another. Use Handoff Card.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-consensus
```

```tsx
import { AgentConsensus } from "@/components/boraui/agent-consensus";

<AgentConsensus
  question="How should we handle retries?"
  agreement="majority"
  proposals={proposals}
  onChoose={(proposal) => applyProposal(proposal.id)}
  onSynthesize={(all) => mergeProposals(all)}
/>
```

## Props

- `question: string` What the agents were asked to judge or solve.
- `agreement: ConsensusState` Whether the agents reached agreement or diverged.
- `summary?: string` Short plain-language summary of where they agree or split.
- `proposals: ConsensusProposal[]` Each agent's proposal.
- `chosenId?: string` Currently picked proposal id when controlled.
- `chooseLabel?: string` Label for the confirm action.
- `onChoose?: (proposal: ConsensusProposal) => void | Promise<void>` Called when the person picks one proposal. Rejecting keeps the choice open.
- `onSynthesize?: (proposals: ConsensusProposal[]) => void | Promise<void>` Optional action to merge points across proposals instead of picking one.

## Types

```ts
export type ConsensusState = "unanimous" | "majority" | "split";

export type ConsensusProposal = {
  id: string;
  /** Name of the agent that produced this proposal. */
  agent: string;
  /** Official AI brand logo shown beside the agent's role. */
  brand?: AiBrand;
  /** Short role or model label, like "Security" or "Opus". */
  role?: string;
  /** One-line headline of what this agent recommends. */
  summary: string;
  /** Short reasoning or supporting points. */
  points?: string[];
  /** Caveat or trade-off noted by the agent. */
  risk?: string;
  /** Confidence from 0 to 100. */
  confidence?: number;
  /** Marks the proposal aligned with the majority when agents agree. */
  aligned?: boolean;
};

// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";
```

## Good to know

- A rejected choice keeps the proposals open and shows the error so you can try again.
- After a decision succeeds, focus moves to the status confirmation.
