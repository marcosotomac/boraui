# Reasoning Bloom

A folded flower listens, thinks and speaks with the agent.

- **Use it when:** A voice or chat session needs an expressive presence.
- **Not when:** The viewer needs an exact run history. Use Run Replay.

```bash
npx shadcn@latest add marcosotomac/boraui/reasoning-bloom
```

```tsx
import { ReasoningBloom } from "@/components/boraui/reasoning-bloom";

<ReasoningBloom phase={session.phase} size={180} />
```

## Props

- `phase: "idle" | "listening" | "thinking" | "speaking"` Drive the flower with events from a voice or text session.
- `size?: number` Width and height in pixels.
- `label?: string | null` Pass null to hide it alongside a live transcript.

## Good to know

- Set --bora-bloom to keep your brand color in every pose. With reduced motion each state has its own silhouette.
