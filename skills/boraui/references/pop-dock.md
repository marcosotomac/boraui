# Pop Dock

A dock that opens into what you asked for, and changes shape as you go from one to another.

- **Use it when:** A few quick panels that are always at hand.
- **Not when:** The panels are full pages. Use App Shell.

```bash
npx shadcn@latest add marcosotomac/boraui/pop-dock
```

```tsx
import { PopDock } from "@/components/boraui/pop-dock";

<PopDock
  items={[{ id: "agents", label: "Agents", icon: <AgentIcon name="agent" />, content: <Agents /> }]}
/>
```

## Props

- `items: PopDockItem[]` Three to six places, each with something small to do or to read.
- `defaultOpen?: string` The one that starts open. Closed without it.
- `label?: string` Accessible name.

## Types

```ts
export type PopDockItem = { id: string; label: string; icon: ReactNode; content: ReactNode; badge?: number };
```

## Good to know

- It opens upwards, so place it at the bottom.
- Escape or pressing the same button closes it.
