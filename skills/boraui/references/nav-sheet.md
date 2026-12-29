# Nav Sheet

The sheet all the others are made with. It slides from one name to the next and takes the size of what it holds.

- **Use it when:** You want your own look over a menu that already works.
- **Not when:** One of the others already looks like you.

```bash
npx shadcn@latest add marcosotomac/boraui/nav-sheet
```

```tsx
import { NavSheet } from "@/components/boraui/nav-sheet";

<NavSheet
  brand={<Logo />}
  items={[{ label: "Product", groups: [{ title: "Plan", links: [{ label: "Briefs", text: "What has to be true", href: "/briefs" }] }] }, { label: "Pricing", href: "/pricing" }]}
  actions={<><a href="/login">Log in</a><a href="/start">Sign up</a></>}
  align="item"
/>
```

## Props

- `brand: ReactNode`
- `home?: string` Where the logo goes.
- `items: NavItem[]`
- `actions?: ReactNode` Sign in, search: what goes at the end.
- `align?: "item" | "end" | "bar"` Where the sheet hangs from: under each name, from the end of the bar, or as wide as the bar.
- `veil?: boolean` Darkens the page while the sheet is open.
- `defaultOpen?: string` The name that starts open.
- `label?: string`

## Types

```ts
export type NavItem = { label: string; href?: string; /** With groups it opens. Without them it is a link. */ groups?: NavGroup[]; /** Something to look at, at the end of the sheet. */ aside?: ReactNode; /** A line across the bottom of the sheet. */ foot?: ReactNode };

export type NavGroup = { title: string; links: NavLink[] };

export type NavLink = { label: string; href: string; /** A short line under it. */ text?: string; icon?: ReactNode };
```

## Good to know

- Arrows go along the names, Arrow Down goes into the sheet and Escape comes back. On a phone it folds into a page with parts that open.
- useNavScroll tells you how far the page has gone, and finds what scrolls by itself.
- Change its colors with the --_ variables of .bora-navsheet.
