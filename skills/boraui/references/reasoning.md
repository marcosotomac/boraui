# Reasoning

What the model is thinking about, folded away under its time.

- **Use it when:** The model spends time reasoning before it answers.
- **Not when:** Showing tool activity. Use Tool Call.

```bash
npx shadcn@latest add marcosotomac/boraui/reasoning
```

```tsx
import { Reasoning } from "@/components/boraui/reasoning";

<Reasoning streaming={streaming} startedAt={startedAt} durationMs={duration}>
  {summary}
</Reasoning>
```

## Props

- `children?: ReactNode` The reasoning summary your provider lets you show.
- `streaming?: boolean`
- `startedAt?: number` Epoch ms. Shows a live timer while streaming.
- `durationMs?: number` Total time in ms, shown once it ends.
- `label?: string` What it is working on right now.
- `defaultOpen?: boolean`

## Good to know

- Show only the reasoning your provider allows.
