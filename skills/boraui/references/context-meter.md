# Context Meter

How full the context window is, and what fills it.

- **Use it when:** Long conversations can run out of room.
- **Not when:** Showing money or quotas. Use Usage Overview.

```bash
npx shadcn@latest add marcosotomac/boraui/context-meter
```

```tsx
import { ContextMeter } from "@/components/boraui/context-meter";

<ContextMeter
  limit={200_000}
  parts={[
    { label: "Conversation", tokens: 64_000 },
    { label: "Files", tokens: 38_000 },
  ]}
/>
```

## Props

- `parts: { label: string; tokens: number }[]` What fills the window. The four largest get a color, the rest becomes Other.
- `limit: number` Size of the model's context window, in tokens.
- `action?: { label: string; onClick: () => void }` Adds a button, for example to compact the conversation.

## Good to know

- It warns from 80%.
