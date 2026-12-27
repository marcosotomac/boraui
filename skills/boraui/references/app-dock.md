# App Dock

The dock you already know how to use. Apps swell under the pointer, the glass stretches with them, and they hop when they open.

- **Use it when:** A few apps or places are always one press away.
- **Not when:** There are more than twelve. Use Command Menu.

```bash
npx shadcn@latest add marcosotomac/boraui/app-dock
```

```tsx
import { AppDock } from "@/components/boraui/app-dock";

<AppDock
  items={[{ id: "slack", label: "Slack", icon: <AppLogo app="slack" size={28} label={null} />, on: true }]}
  onOpen={open}
/>
```

## Props

- `items: DockItem[]` Between four and fourteen. Each one opens a page or runs something.
- `onOpen?: (id: string) => void` Called with the one that was pressed.
- `size?: number` Side of each app at rest, in pixels.
- `zoom?: number` How much the app under the pointer grows. 1 keeps them all the same.
- `label?: string`

## Types

```ts
export type DockItem = {
  id: string;
  label: string;
  icon: ReactNode;
  /** The color of its tile. White if you leave it out. */
  tile?: string;
  href?: string;
  /** Has something open: it gets the dot. */
  on?: boolean;
  /** Draws the thin line before this one, like the one that keeps the trash apart. */
  apart?: boolean;
};
```

## Good to know

- With the keyboard, the apps swell where the focus is.
- It gets smaller before it gets wider than its place.
- Set on when the app has opened. Until then it hops.
- Nothing swells or hops with reduced motion or on a touch screen.
