# Stagger List

Calm staggered entrance for steps, search results or cards with a capped total cascade.

- **Use it when:** A short list enters view and benefits from gentle pacing.
- **Not when:** The list updates rapidly or has hundreds of rows.

```bash
npx shadcn@latest add marcosotomac/boraui/stagger-list
```

```tsx
import { StaggerList } from "@/components/boraui/stagger-list";

<StaggerList gap={8}>
  {items.map((item) => <div key={item.id}>{item.label}</div>)}
</StaggerList>
```

## Props

- `children: ReactNode` Direct children enter one after another once in view.
- `stagger?: number` Milliseconds between items. Total cascade is capped so long lists stay brisk.
- `gap?: number` Space between items in pixels. Defaults to 8.

## Good to know

- Total cascade delay is capped at 420 ms so longer lists never drag.
