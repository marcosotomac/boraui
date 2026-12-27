# Grain Logo

Logos and words made of grains. A gust takes one apart and leaves the next, and your hand goes through them like through sand.

- **Use it when:** A few logos or words deserve a moment: an opening, a list of integrations.
- **Not when:** People need to compare them. Show them all in a row.

```bash
npx shadcn@latest add marcosotomac/boraui/grain-logo
```

```tsx
import { GrainLogo } from "@/components/boraui/grain-logo";

<GrainLogo
  every={4}
  shapes={[
    { id: "slack", label: "Slack", mark: <AppLogo app="slack" label={null} /> },
    { id: "hello", label: "Hello", mark: "hello" },
  ]}
/>
```

## Props

- `shapes: { id: string; label: string; mark: string | ReactNode }[]` Words, or drawings such as an app logo. Between two and eight.
- `defaultShape?: string` The one that starts.
- `every?: number` Seconds before the next one comes. Zero waits for people.
- `onChange?: (id: string) => void`
- `label?: string`

## Good to know

- Every logo keeps its own colors.
- It rests when nothing moves and when it is out of view.
- With reduced motion, the next one appears without the trip.
