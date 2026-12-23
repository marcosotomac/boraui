# Handoff Card

One agent gives its work to another, and you see exactly what goes with it.

- **Use it when:** Work moves between agents, or from an agent to a person.
- **Not when:** An agent only calls a helper and keeps the work. Use Agent Tree.

```bash
npx shadcn@latest add marcosotomac/boraui/handoff-card
```

```tsx
import { HandoffCard } from "@/components/boraui/handoff-card";

<HandoffCard
  from="Researcher"
  to="Writer"
  task="Write the pricing page copy"
  status="passing"
  reason="The comparison is done."
  carries={[{ label: "Competitor notes", detail: "3 pages" }]}
/>
```

## Props

- `from: string` The agent that lets go of the work.
- `to: string` The agent, or person, that takes it.
- `task: string` What the next one has to do.
- `status: HandoffStatus`
- `reason?: ReactNode` Why it was passed on, or why it came back.
- `carries?: { label: string; detail?: string }[]` What travels with the task. Nothing else is known to the next agent.

## Types

```ts
export type HandoffStatus = "passing" | "accepted" | "returned";
```

## Good to know

- List in carries what the next agent really receives. Missing context is the usual reason a handoff fails.
