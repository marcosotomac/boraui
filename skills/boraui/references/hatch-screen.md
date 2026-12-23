# Hatch Screen

Setting up an assistant feels like raising one. It hatches from what it reads, finds its voice and opens its eyes.

- **Use it when:** Someone creates the assistant of their company for the first time.
- **Not when:** They already have agents and add another. Use Create Agent Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/hatch-screen
```

```tsx
import { HatchScreen } from "@/components/boraui/hatch-screen";

<HatchScreen
  brand="Acme"
  onLearn={(site) => crawl(site)}
  tones={[{ id: "warm", label: "Warm, like a neighbor", sample: "Of course! You have 30 days." }]}
  onAsk={(question, agent) => answer(question, agent)}
  onFinish={(agent) => save(agent)}
/>
```

## Props

- `brand: ReactNode`
- `onLearn: (site: string) => Promise<number>` Reads a site. Resolves with how many pages it learned from, rejects when it can't be read.
- `tones: { id: string; label: string; sample: string }[]` The ways it can speak, each with the same answer said that way.
- `characters?: AgentCharacter[]` The bodies to choose from. Four to six.
- `onAsk: (question: string, agent: HatchedAgent) => Promise<string>` Answers a first question, to try it before finishing.
- `onFinish: (agent: HatchedAgent) => void | Promise<void>` Called at the end. Reject to stay on the last step.

## Types

```ts
// from "@/components/boraui/agent-mark"
export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";

export type HatchedAgent = { sites: string[]; tone: string; character: AgentCharacter; hue: AgentHue; name: string };

// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";
```

## Good to know

- onLearn resolves with how many pages it read, and rejects when the site doesn’t open.
- Write every tone as the same answer said in another way, so people hear only the voice change.
- It contains the h1 of the page.
