# Limit Notch

What is left of every AI you pay for, in a tab on the edge. The card glides from one to the next, and its figures turn into the new ones.

- **Use it when:** People work with several AIs, each one with its own limits.
- **Not when:** There is only one limit. Use Context Meter or Usage Overview.

```bash
npx shadcn@latest add marcosotomac/boraui/limit-notch
```

```tsx
import { LimitNotch } from "@/components/boraui/limit-notch";

<LimitNotch
  agents={[{
    id: "claude",
    name: "Claude Max",
    logo: <AiLogo brand="claude" label={null} />,
    limits: [{ label: "5h limit", used: 38, passed: 30, resets: "3h 31m" }],
    days: tokensPerDay,
  }]}
/>
```

## Props

- `agents: LimitAgent[]` Between one and six.
- `side?: "right" | "left"` The edge it grows from.
- `defaultOpen?: string` The one that starts open.
- `label?: string`

## Types

```ts
export type LimitAgent = {
  id: string;
  name: string;
  plan?: string;
  logo: ReactNode;
  /** The first one is the ring and the number. The second one is the thin ring inside. */
  limits: AgentLimit[];
  facts?: { label: string; value: string }[];
  /** Tokens per day, the last one is today. */
  days?: number[];
};

export type AgentLimit = {
  /** Like "5h limit" or "Weekly limit". */
  label: string;
  /** How much is spent, from 0 to 100. */
  used: number;
  /** How much of its time has gone by, from 0 to 100. Draws the tick, and tells if you are ahead of it. */
  passed?: number;
  /** Like "3h 29m". */
  resets?: string;
};
```

## Good to know

- The tick is the time that has gone by. When you spend faster than it, the color changes and it says so.
- Pass over the days to read each one.
- A press keeps the card open. Escape or a press outside closes it.
- The place it lives in needs about 560 pixels of height.
