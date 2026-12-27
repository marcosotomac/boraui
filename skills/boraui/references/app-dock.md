# App Dock

A dock on soft ground. It rises into a hill where the pointer walks, and the apps ride it.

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

- `items: { id: string; label: string; icon: ReactNode; href?: string; /** Has something open. */ on?: boolean }[]` Between four and twelve. Each one opens a page or runs something.
- `onOpen?: (id: string) => void` Called with the one that was pressed.
- `size?: number` Side of each app at rest, in pixels.
- `label?: string`

## Good to know

- With the keyboard, the hill follows the focus.
- It stops working when nothing moves, and stays flat with reduced motion.
