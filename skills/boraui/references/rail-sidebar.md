# Rail Sidebar

A strip of places that never leaves and, beside it, everything in the one you are in. Dark, dense and quick to fold.

- **Use it when:** A tool with teams, projects and many views, used all day.
- **Not when:** There are fewer than ten places. Use Chat Sidebar.

```bash
npx shadcn@latest add marcosotomac/boraui/rail-sidebar
```

```tsx
import { RailSidebar } from "@/components/boraui/rail-sidebar";

<RailSidebar
  brand={<Logo />}
  places={[{ id: "home", label: "Home", icon: <Home /> }, { id: "inbox", label: "Inbox", icon: <Inbox />, news: true }]}
  place={place}
  onPlace={setPlace}
  title="Home"
  sections={[{ title: "Favorites", items: [{ id: "receipts", label: "Offline receipts", icon: <Cube /> }] }]}
  value={view}
  onChange={setView}
>
  <Page />
</RailSidebar>
```

## Props

- `brand: ReactNode` The mark at the top of the strip.
- `places: RailPlace[]`
- `place: string`
- `onPlace: (id: string) => void`
- `foot?: ReactNode` Your face, at the foot of the strip.
- `title: string`
- `actions?: ReactNode` Buttons beside the title.
- `sections: RailSection[]`
- `value: string`
- `onChange: (id: string) => void`
- `children?: ReactNode`

## Types

```ts
export type RailPlace = { id: string; label: string; icon: ReactNode; /** Something new there. */ news?: boolean };

export type RailSection = { title?: string; items: RailItem[]; /** Starts folded. */ folded?: boolean };

export type RailItem = { id: string; label: string; icon?: ReactNode; count?: number; /** What hangs from it. */ items?: RailItem[] };
```

## Good to know

- Any item with items inside folds like a section does.
- With the side folded, resting on the strip brings it over the page for a look.
