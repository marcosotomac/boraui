# Page Sidebar

Pages inside pages. The icon of a page turns into its arrow when you come near, and a new one starts with its name under your hands.

- **Use it when:** People write and organize their own pages.
- **Not when:** The places are fixed. Use Drill Sidebar.

```bash
npx shadcn@latest add marcosotomac/boraui/page-sidebar
```

```tsx
import { PageSidebar } from "@/components/boraui/page-sidebar";

<PageSidebar
  name="Osprey Studio"
  mark={<Logo />}
  shelves={[{ title: "Shared", pages: [{ id: "hand", name: "Handbook", icon: "📗", pages: [{ id: "first", name: "Your first week" }] }] }]}
  value={page}
  onChange={(next) => setPage(next.id)}
  onEdit={save}
>
  <Page />
</PageSidebar>
```

## Props

- `name: string` The workspace.
- `mark: ReactNode` Its picture.
- `shortcuts?: { label: string; icon: ReactNode; count?: number; onPress?: () => void }[]` Search, home, inbox.
- `shelves: PageShelf[]`
- `value: string`
- `onChange: (page: SidePage) => void`
- `onEdit?: (page: SidePage) => void` Called with every page added or renamed.
- `defaultOpen?: string[]` Pages that start open.
- `foot?: { label: string; icon: ReactNode; onPress?: () => void }[]` Trash, settings: what stays at the bottom.
- `children?: ReactNode`

## Types

```ts
export type PageShelf = { title: string; pages: SidePage[] };

export type SidePage = { id: string; name: string; /** One emoji, or anything small. Without it a sheet is drawn. */ icon?: ReactNode; pages?: SidePage[] };
```

## Good to know

- Arrows go up and down the pages, Right opens one and Left closes it. F2 or two clicks change a name.
- Every page can have pages: the plus adds one inside and opens it.
