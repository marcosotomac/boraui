# Token Flow

Architectural flow conduit showing prompt, cached, reasoning and output tokens with throughput and cost.

- **Use it when:** Showing how one turn or run spent tokens and whether prompt caching helped.
- **Not when:** Showing how full the context window is. Use Context Meter.

```bash
npx shadcn@latest add marcosotomac/boraui/token-flow
```

```tsx
import { TokenFlow } from "@/components/boraui/token-flow";

<TokenFlow
  input={14_200}
  cached={38_600}
  reasoning={4_180}
  output={1_420}
  tokensPerSec={86}
  ttftMs={340}
  cost={0.0412}
  streaming={streaming}
/>
```

## Props

- `input: number` Fresh prompt tokens sent to the model.
- `cached?: number` Tokens served from prompt cache.
- `reasoning?: number` Hidden reasoning tokens used before answering.
- `output: number` Visible answer or tool-call tokens emitted.
- `tokensPerSec?: number` Output generation speed in tokens per second.
- `ttftMs?: number` Time to first token, in milliseconds.
- `cost?: number` Estimated cost of the call, in currency units.
- `currency?: string` ISO currency code. Defaults to USD.
- `streaming?: boolean` Shows living wind packets flowing through the conduit while tokens arrive.
- `label?: string` Heading label. Defaults to "Token flow".

## Good to know

- Derives total tokens and cache hit rate automatically.
- Flow packets pause cleanly when prefers-reduced-motion is set.
