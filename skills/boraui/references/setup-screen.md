# Setup Screen

The first minutes in an app, walked together. Every step climbs a bit more of the hill, and the view opens at the top.

- **Use it when:** New people need a few things ready before the app is useful.
- **Not when:** There is one thing to fill in. Ask for it when it is needed.

```bash
npx shadcn@latest add marcosotomac/boraui/setup-screen
```

```tsx
import { SetupScreen } from "@/components/boraui/setup-screen";

<SetupScreen
  title="Two minutes to the top"
  at={at}
  onMove={setAt}
  steps={[{ id: "apps", label: "Your apps", title: "What may your agents open?", description: "They only read.", content: <Apps />, ready: apps.length > 0 }]}
  arrival={<a href="/today">Go to Today</a>}
/>
```

## Props

- `title: ReactNode`
- `steps: SetupStep[]` Three to six.
- `at: number` The index of the open step. The length of steps means they have arrived.
- `onMove: (at: number) => void`
- `guide?: { name: string; character?: AgentCharacter; hue?: AgentHue }` Who walks with them.
- `arrival: ReactNode` Shown at the top of the hill, once everything is ready.

## Types

```ts
export type SetupStep = {
  id: string;
  label: string;
  title: string;
  description: ReactNode;
  content: ReactNode;
  /** Enough to go on. */
  ready?: boolean;
  /** People may leave it for later. */
  optional?: boolean;
};

// from "@/components/boraui/agent-mark"
export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";

// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";
```

## Good to know

- Set ready to false to hold the Continue button, and optional to offer Later.
- The flags take people back to steps they have finished.
