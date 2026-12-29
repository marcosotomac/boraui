# Glass Nav

A pane of dark glass that floats over the page. Its edge catches the light of the pointer, and it leaves while you read.

- **Use it when:** The first screen is a picture and the bar should not cut it.
- **Not when:** People need the bar at all times. Set hide to false.

```bash
npx shadcn@latest add marcosotomac/boraui/glass-nav
```

```tsx
import { GlassNav } from "@/components/boraui/glass-nav";

<GlassNav
  brand={<Logo />}
  items={[{ label: "Product", groups: [{ title: "Plan", links: [{ label: "Briefs", text: "What has to be true", href: "/briefs" }] }] }, { label: "Pricing", href: "/pricing" }]}
  actions={<><a href="/login">Log in</a><a href="/start">Sign up</a></>}
/>
```

## Props

- `brand: ReactNode`
- `home?: string` Where the logo goes.
- `items: NavItem[]`
- `actions?: ReactNode` Sign in, search: what goes at the end. The last one is the filled one.
- `hide?: boolean` Leaves while the page goes down, and comes back when it goes up.
- `defaultOpen?: string` The name that starts open.
- `label?: string`

## Types

```ts
// from "@/components/boraui/nav-sheet"
export type NavItem = { label: string; href?: string; /** With groups it opens. Without them it is a link. */ groups?: NavGroup[]; /** Something to look at, at the end of the sheet. */ aside?: ReactNode; /** A line across the bottom of the sheet. */ foot?: ReactNode };

// from "@/components/boraui/nav-sheet"
export type NavGroup = { title: string; links: NavLink[] };

// from "@/components/boraui/nav-sheet"
export type NavLink = { label: string; href: string; /** A short line under it. */ text?: string; icon?: ReactNode };
```

## Good to know

- Arrows go along the names, Arrow Down goes into the sheet and Escape comes back. On a phone it folds into a page with parts that open.
- It comes back as soon as the page goes up, and never leaves while something in it has the focus.
