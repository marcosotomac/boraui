# Text Reveal

Words come into focus one by one, once.

- **Use it when:** The headline of a page.
- **Not when:** Body text, or more than one headline per page.

```bash
npx shadcn@latest add marcosotomac/boraui/text-reveal
```

```tsx
import { TextReveal } from "@/components/boraui/text-reveal";

<h1><TextReveal>Show what your agent is doing</TextReveal></h1>
```

## Props

- `children: string` Words appear one after another, once, when the text scrolls into view.
- `stagger?: number` Milliseconds between words. The whole text never takes more than a second.
