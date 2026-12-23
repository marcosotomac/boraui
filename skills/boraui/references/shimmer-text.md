# Shimmer Text

A soft light passes over the text while something happens.

- **Use it when:** Work is in progress and you can say what it is.
- **Not when:** Nothing is happening.

```bash
npx shadcn@latest add marcosotomac/boraui/shimmer-text
```

```tsx
import { ShimmerText } from "@/components/boraui/shimmer-text";

<ShimmerText active={running}>Reading 12 files</ShimmerText>
```

## Props

- `children: string` Say what is happening: "Reading 12 files".
- `active?: boolean` Turn it off when the work ends. The text stays.

## Good to know

- The text itself never fades, so it is always readable.
