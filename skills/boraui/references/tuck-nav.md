# Tuck Nav

The two lines of an app. When the page moves the first one leaves, and the logo comes down to stand beside the tabs.

- **Use it when:** An app with teams, projects and a row of places inside each one.
- **Not when:** It is a public page. Use any of the others.

```bash
npx shadcn@latest add marcosotomac/boraui/tuck-nav
```

```tsx
import { TuckNav } from "@/components/boraui/tuck-nav";

<TuckNav
  brand={<Logo />}
  trail={[{ label: "Project", places: [{ id: "shop", name: "storefront" }], value: "shop" }]}
  tabs={[{ id: "over", label: "Overview" }, { id: "traces", label: "Traces", count: 3 }]}
  value={tab}
  onChange={setTab}
/>
```

## Props

- `brand: ReactNode`
- `home?: string`
- `trail: { label: string; places: TuckPlace[]; value: string }[]` Each step of the way opens a list you can search.
- `onMove?: (step: number, place: TuckPlace) => void`
- `tabs: TuckTab[]`
- `value: string`
- `onChange: (tab: string) => void`
- `actions?: ReactNode` Search, bell, your face: what goes at the end of the first line.
- `label?: string`

## Types

```ts
export type TuckPlace = { id: string; name: string; /** A short word beside it: a plan, a branch. */ note?: string; mark?: ReactNode };

export type TuckTab = { id: string; label: string; /** Something waiting there. */ count?: number };
```

## Good to know

- The logo follows the scroll itself, so it never jumps.
- Each step of the way opens a list you can search with the keyboard.
