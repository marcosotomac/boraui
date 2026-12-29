# Drill Sidebar

A long list of places, one level at a time. A line with more inside slides you in, and the search looks through every level at once.

- **Use it when:** A console or documentation with dozens of pages in clear groups.
- **Not when:** People need to see two levels at the same time. Use Rail Sidebar.

```bash
npx shadcn@latest add marcosotomac/boraui/drill-sidebar
```

```tsx
import { DrillSidebar } from "@/components/boraui/drill-sidebar";

<DrillSidebar
  brand={<Logo />}
  groups={[{ title: "Build", items: [{ id: "database", label: "Database", icon: <Table />, groups: [{ items: [{ id: "tables", label: "Tables" }] }] }] }]}
  value={page}
  onChange={setPage}
>
  <Page />
</DrillSidebar>
```

## Props

- `brand: ReactNode`
- `groups: DrillGroup[]`
- `value: string`
- `onChange: (id: string) => void`
- `foot?: DrillItem[]` What stays at the bottom of the first level.
- `find?: string` The words of the search.
- `label?: string`
- `children?: ReactNode`

## Types

```ts
export type DrillGroup = { title?: string; items: DrillItem[] };

export type DrillItem = { id: string; label: string; icon?: ReactNode; /** A word at the end of the line. */ note?: string; /** What is inside. The line becomes a door. */ groups?: DrillGroup[] };
```

## Good to know

- Going back puts you on the line you came from. Escape does the same.
- It starts open at the level of its value.
- Enter takes the first result of the search.
