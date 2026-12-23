# Text Swap

One label melts into the next, and the width follows.

- **Use it when:** A short label changes in place, like Save to Saved.
- **Not when:** The text is longer than a line.

```bash
npx shadcn@latest add marcosotomac/boraui/text-swap
```

```tsx
import { TextSwap } from "@/components/boraui/text-swap";

<TextSwap>{saved ? "Saved" : "Save"}</TextSwap>
```

## Props

- `children: string` When it changes, the old text melts into the new one and the width follows.
