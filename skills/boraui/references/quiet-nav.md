# Quiet Nav

A dark bar that says little. Its sheet hangs from the end, keeps its groups in a tray, and what you are not looking at steps back.

- **Use it when:** A tool for people who work in it all day.
- **Not when:** Your page is light and playful. Use Nav Sheet.

```bash
npx shadcn@latest add marcosotomac/boraui/quiet-nav
```

```tsx
import { QuietNav } from "@/components/boraui/quiet-nav";

<QuietNav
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
- foot puts one line of news under the tray.
