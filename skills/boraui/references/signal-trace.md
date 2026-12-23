# Signal Trace

Three streams of evidence converge on a single agent.

- **Use it when:** Show retrieval or handoff activity without inventing progress.
- **Not when:** You know the exact number of steps. Use Task Plan.

```bash
npx shadcn@latest add marcosotomac/boraui/signal-trace
```

```tsx
import { SignalTrace } from "@/components/boraui/signal-trace";

<SignalTrace active={retrieving} label={retrieving ? "Reading sources" : "Ready"} />
```

## Props

- `active?: boolean` Set to false when the receiving agent acknowledges the handoff.
- `label?: string` Give the signal a name only when there is no text describing it.
