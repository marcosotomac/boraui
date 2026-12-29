# Space Sidebar

Tabs that stand on their side, in spaces with a color each. Swipe the list and the next space comes with its color, while your favorites stay where they are.

- **Use it when:** People keep many things open and change between parts of their life.
- **Not when:** The places are always the same. Use Rail Sidebar.

```bash
npx shadcn@latest add marcosotomac/boraui/space-sidebar
```

```tsx
import { SpaceSidebar } from "@/components/boraui/space-sidebar";

<SpaceSidebar
  favorites={[{ id: "mail", title: "Mail", icon: <Mail />, address: "mail.example.com" }]}
  spaces={[{ id: "work", name: "Work", icon: <Folder />, color: "#cfdbd3", dark: "#27352d", pinned: [], today: [] }]}
  value={tab}
  onChange={(next) => setTab(next.id)}
>
  <View />
</SpaceSidebar>
```

## Props

- `favorites: SpaceTab[]` The squares that follow you to every space.
- `spaces: Space[]`
- `value: string`
- `onChange: (tab: SpaceTab) => void`
- `onClose?: (tab: SpaceTab) => void` Called when a tab of today is closed.
- `onNew?: () => void`
- `children?: ReactNode`

## Types

```ts
export type SpaceTab = { id: string; title: string; icon: ReactNode; /** What its address says. */ address?: string };

export type Space = { id: string; name: string; icon: ReactNode; /** The color of the whole window. */ color: string; /** Its color at night. */ dark?: string; pinned: SpaceTab[]; today: SpaceTab[] };
```

## Good to know

- The spaces follow a trackpad or a finger, with no code of yours.
- Close the tab you are on and the next one opens.
