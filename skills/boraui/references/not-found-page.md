# Not Found Page

A missing page, with somebody already looking for it.

- **Use it when:** An address leads nowhere.
- **Not when:** The page exists but failed to load. Say so, and offer to try again.

```bash
npx shadcn@latest add marcosotomac/boraui/not-found-page
```

```tsx
import { NotFoundPage } from "@/components/boraui/not-found-page";

<NotFoundPage action={<a href="/">Go home</a>} />
```

## Props

- `title?: string`
- `description?: ReactNode`
- `action: ReactNode` The way back: a link home, a search field.

## Good to know

- It contains the h1 of the page.
