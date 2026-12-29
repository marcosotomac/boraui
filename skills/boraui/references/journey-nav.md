# Journey Nav

A search that is the whole bar. Scroll and it folds into a capsule, press it and it opens again where you pressed.

- **Use it when:** People arrive to look for something with a place, a date and a number.
- **Not when:** The search is one box. Use Command Menu.

```bash
npx shadcn@latest add marcosotomac/boraui/journey-nav
```

```tsx
import { JourneyNav } from "@/components/boraui/journey-nav";

<JourneyNav
  brand={<Logo />}
  kinds={[{ id: "cabins", label: "Cabins", art: <Cabin /> }]}
  fields={[{ id: "where", label: "Where", hint: "A lake, a bay", options: [{ label: "Puerto Fuy", text: "Under the pines" }] }]}
  short={["Anywhere"]}
  onSearch={(asked, kind) => search(asked, kind)}
/>
```

## Props

- `brand: ReactNode`
- `home?: string`
- `kinds: JourneyKind[]`
- `fields: JourneyField[]` Three read best.
- `short: string[]` What the capsule says when nothing is chosen, one for each field.
- `onSearch: (asked: Record<string, string>, kind: string) => void`
- `actions?: ReactNode`
- `search?: string`

## Types

```ts
export type JourneyKind = { id: string; label: string; /** A small picture before the name. */ art?: ReactNode };

export type JourneyField = { id: string; label: string; /** Said while nothing is chosen. */ hint: string; /** Pick one of these. */ options?: JourneyOption[]; /** Or count some of these. */ counters?: { label: string; text?: string; one: string; many: string; max?: number }[] };

export type JourneyOption = { label: string; text?: string; icon?: ReactNode };
```

## Good to know

- Choosing takes you to the next field by itself.
- Counters put their total into words: 2 adults, 1 dog.
