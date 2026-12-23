# Context Fold

Fold the history of a conversation into a single memory.

- **Use it when:** Explain when older messages become a summary.
- **Not when:** People need to inspect individual messages. Use Conversation.

```bash
npx shadcn@latest add marcosotomac/boraui/context-fold
```

```tsx
import { ContextFold } from "@/components/boraui/context-fold";

<ContextFold compact={hasSummary} label="Earlier messages" summary="Saved to memory" />
```

## Props

- `compact: boolean` Set after the agent replaces older messages with a summary.
- `summary: string` The short summary to reveal on the folded note.
- `label: string` Describe the original context, for example "18 earlier messages".

## Good to know

- Compact only after the agent has saved a summary. The animation is reversible.
