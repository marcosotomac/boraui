# Mega Nav

The bar of a big shop. One sheet comes down for all of it, changes size as you go along, and its lines fall in one after another.

- **Use it when:** A public site with many places to go, in clear groups.
- **Not when:** There are fewer than eight links. Use Site Header.

```bash
npx shadcn@latest add marcosotomac/boraui/mega-nav
```

```tsx
import { MegaNav } from "@/components/boraui/mega-nav";

<MegaNav
  brand={<Logo />}
  items={[{ label: "Boats", href: "/boats", groups: [{ title: "Explore", links: [{ label: "Coast 12", href: "/boats/coast-12" }] }] }]}
  actions={<SearchButton />}
/>
```

## Props

- `brand: ReactNode`
- `home?: string` Where the logo goes.
- `items: MegaItem[]`
- `actions?: ReactNode` Search, bag, account: what goes at the end.
- `label?: string`

## Types

```ts
export type MegaItem = {
  label: string;
  /** Where it goes. With groups, it is also the first link of the sheet. */
  href: string;
  /** The first group is the big one. */
  groups?: { title: string; links: MegaLink[] }[];
  /** A picture for the right side. */
  aside?: ReactNode;
};

export type MegaLink = { label: string; href: string };
```

## Good to know

- The first group is the big one, and it starts with a link to all of it.
- On narrow places it becomes a whole page, one level at a time.
- The arrow down goes into the sheet, and Escape comes back.
