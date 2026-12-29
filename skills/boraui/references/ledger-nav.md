# Ledger Nav

A bar that lies flat on the page and stands up as a card when you open it. Bar and sheet are one paper, ruled in columns.

- **Use it when:** You have many products and each needs a line that explains it.
- **Not when:** You have fewer than eight links in total.

```bash
npx shadcn@latest add marcosotomac/boraui/ledger-nav
```

```tsx
import { LedgerNav } from "@/components/boraui/ledger-nav";

<LedgerNav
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
- aside keeps its own column, for an event or a story.
