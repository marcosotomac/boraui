# Live Island

What is going on, in one drop of ink. It stretches when you touch it, splits in two when there is more than one thing, and becomes one again when they end.

- **Use it when:** Things go on while people do something else: a run, a call, a build.
- **Not when:** It is news, not something going on. Use Toast.

```bash
npx shadcn@latest add marcosotomac/boraui/live-island
```

```tsx
import { LiveIsland } from "@/components/boraui/live-island";

<LiveIsland
  tasks={[{ id: "run", icon: <AiLogo brand="claude" />, title: "Fixing the checkout", short: "62%", progress: 0.62 }]}
/>
```

## Props

- `tasks: IslandTask[]` What is going on, the most important first.
- `label?: string`
- `sound?: boolean`

## Types

```ts
export type IslandTask = {
  id: string;
  /** Who does it or where: a logo, a small ring, a face. */
  icon: ReactNode;
  title: string;
  /** What fits when it is closed: a time, a percentage. */
  short: ReactNode;
  /** One line more when it opens. */
  text?: ReactNode;
  /** From 0 to 1. */
  progress?: number;
  color?: string;
  /** Buttons or anything else, when it opens. */
  children?: ReactNode;
  /** It needs you: the island opens on its own. */
  urgent?: boolean;
};
```

## Good to know

- The first task is the main one, and the second waits in the drop.
- Mark a task as urgent and the island opens on its own.
- It closes with Escape, with a press outside or on itself.
