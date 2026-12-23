# Deep Signal

A little jellyfish follows your pointer. Tap to turn its lantern on or off.

- **Use it when:** Give an idle agent a quiet companion.
- **Not when:** Use a status indicator for connection health.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration-beacon
```

```tsx
import { IllustrationBeacon } from "@/components/boraui/illustration-beacon";

<IllustrationBeacon initialLight />
```

## Props

- `initialLight?: boolean` Start with the lantern glowing.
- `onLightChange?: (lit: boolean) => void` Called when the visitor switches the lantern on or off.
- `label?: string`
