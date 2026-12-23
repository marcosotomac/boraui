# Night Courier

A tiny pilot carries a paper plane across the valley. Tap to fly from dusk to dawn.

- **Use it when:** A message has left the outbox.
- **Not when:** Use Draft Review if the message still needs approval.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration-courier
```

```tsx
import { IllustrationCourier } from "@/components/boraui/illustration-courier";

<IllustrationCourier initialSky="night" />
```

## Props

- `initialSky?: "dawn" | "night"` The horizon changes as the message arrives.
- `label?: string`
