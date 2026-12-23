# Site Header

The top of a public page, with links that fold into a menu when they don’t fit.

- **Use it when:** Pages people can visit without an account.
- **Not when:** They are inside the app. Use App Shell.

```bash
npx shadcn@latest add marcosotomac/boraui/site-header
```

```tsx
import { SiteHeader } from "@/components/boraui/site-header";

<SiteHeader
  brand={<a href="/">Acme</a>}
  links={[{ label: "Pricing", href: "/pricing" }, { label: "Changelog", href: "/changelog" }]}
  current="/pricing"
  action={<a href="/start">Start free</a>}
/>
```

## Props

- `brand: ReactNode` Name or logo, already linked if it leads home.
- `links: { label: string; href: string }[]`
- `current?: string` The href of the page people are on.
- `action?: ReactNode` One button.
