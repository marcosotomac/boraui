# Smooth Height

Content changes size and the space around it glides along.

- **Use it when:** A card gains or loses content.
- **Not when:** It wraps a long page or a list that grows all the time.

```bash
npx shadcn@latest add marcosotomac/boraui/smooth-height
```

```tsx
import { SmoothHeight } from "@/components/boraui/smooth-height";

<SmoothHeight>{open ? <Details /> : <Summary />}</SmoothHeight>
```

## Props

- `children: ReactNode` When this content changes size, the space around it glides to the new height.
