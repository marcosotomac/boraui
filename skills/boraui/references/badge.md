# Badge

A word or two about the state of something.

- **Use it when:** A state helps to scan a list.
- **Not when:** It is only there to add color.

```bash
npx shadcn@latest add marcosotomac/boraui/badge
```

```tsx
import { Badge } from "@/components/boraui/badge";

<Badge tone="success">Paid</Badge>
```

## Props

- `children: ReactNode`
- `tone?: "neutral" | "info" | "success" | "warning" | "danger"` Color only supports the words. Never rely on it alone.
