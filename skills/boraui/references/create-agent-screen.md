# Create Agent Screen

Bringing an agent to life: it watches you while you decide who it is.

- **Use it when:** Someone creates or personalizes an agent.
- **Not when:** They change limits of an existing one. Use Settings Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/create-agent-screen
```

```tsx
import { CreateAgentScreen } from "@/components/boraui/create-agent-screen";

<CreateAgentScreen
  levels={levels}
  onCreate={(agent) => createAgent(agent)}
  next={(agent) => <a href="/chat">Say hello to {agent.name}</a>}
/>
```

## Props

- `levels: AutonomyLevel[]` From the least freedom to the most, as in Autonomy Dial.
- `defaultValue?: Partial<NewAgent>`
- `onCreate: (agent: NewAgent) => void | Promise<void>` Reject to keep the form and let the person try again.
- `next?: (agent: NewAgent) => ReactNode` Shown once the agent exists: a link to its first chat, for example.

## Types

```ts
// from "@/components/boraui/autonomy-dial"
export type AutonomyLevel = {
  value: string;
  /** One or two words. */
  label: string;
  /** What changes for the person at this level. */
  description: string;
  /** What the agent does without asking. */
  alone?: string[];
  /** What it still asks about. */
  asks?: string[];
};

export type NewAgent = { name: string; purpose: string; character: AgentCharacter; hue: AgentHue; autonomy: string };

// from "@/components/boraui/agent-mark"
export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";

// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";
```

## Good to know

- If onCreate rejects, everything typed stays.
