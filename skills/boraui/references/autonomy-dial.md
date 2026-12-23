# Autonomy Dial

How far an agent may go alone, with the consequences in view.

- **Use it when:** Someone decides how much an agent can do without asking.
- **Not when:** Each permission is set on its own. Use Switch, as in Settings Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/autonomy-dial
```

```tsx
import { AutonomyDial } from "@/components/boraui/autonomy-dial";

<AutonomyDial
  levels={[
    { value: "ask", label: "Ask first", description: "It waits for your yes.", asks: ["Refunds"] },
    { value: "routine", label: "Routine", description: "It asks about the rest.", alone: ["Refunds under $50"] },
  ]}
  value={level}
  onChange={setLevel}
/>
```

## Props

- `levels: AutonomyLevel[]` From the least freedom to the most. Three to five work best.
- `value: string`
- `onChange: (value: string) => void`
- `label?: string` Question above the dial.
- `disabled?: boolean`

## Types

```ts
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
```

## Good to know

- The dial is only the interface. Enforce the limits on the server.
