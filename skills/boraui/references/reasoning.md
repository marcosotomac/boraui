# Reasoning

A tangle while it thinks. It pulls straight and ties a bow when the answer is clear.

- **Use it when:** The model spends time reasoning before it answers.
- **Not when:** Showing tool activity. Use Tool Call.

```bash
npx shadcn@latest add marcosotomac/boraui/reasoning
```

```tsx
import { Reasoning } from "@/components/boraui/reasoning";

<Reasoning
  streaming={streaming}
  startedAt={startedAt}
  durationMs={duration}
  steps={[
    { title: "Read both plans", detail: "Annual is $228, paid once." },
    { title: "Did the sums", detail: "Annual saves $36 a year." },
  ]}
/>
```

## Props

- `children?: ReactNode` The reasoning summary your provider lets you show.
- `steps?: { title: string; detail?: string; logo?: ReactNode }[]` The same thinking as a line of steps. While streaming, the last one is the one in progress.
- `streaming?: boolean`
- `startedAt?: number` Epoch ms. Shows a live timer while streaming.
- `durationMs?: number` Total time in ms, shown once it ends.
- `label?: string` What it is working on right now.
- `defaultOpen?: boolean`

## Good to know

- Show only the reasoning your provider allows.
- Pass steps, a summary as children, or both.
