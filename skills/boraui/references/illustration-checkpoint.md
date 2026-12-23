# Checkpoint Scene

A wind creature rewinds to a saved snapshot and branches onto a verified path.

- **Use it when:** Explaining agent checkpoints, rollbacks or safe experimentation.
- **Not when:** Showing real snapshots. Use Checkpoint Tree.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration-checkpoint
```

```tsx
import { IllustrationCheckpoint } from "@/components/boraui/illustration-checkpoint";

<IllustrationCheckpoint />
```

## Props

- `label?: string` Describe the scene only when surrounding text does not.
