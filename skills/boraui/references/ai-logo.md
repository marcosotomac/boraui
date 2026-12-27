# AI Logo

The real logos of Claude, Codex, Antigravity, Kimi and fourteen more.

- **Use it when:** Saying which model or product does the work.
- **Not when:** It would suggest a partnership or an endorsement that doesn't exist.

```bash
npx shadcn@latest add marcosotomac/boraui/ai-logo
```

```tsx
import { AiLogo } from "@/components/boraui/ai-logo";

<AiLogo brand="claude" size={24} />
```

## Props

- `brand: AiBrand` The product or company.
- `size?: number` Side in pixels.
- `label?: string | null` Defaults to the brand's name. Pass null when the name is written beside it.

## Types

```ts
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";
```

## Good to know

- The marks belong to their owners. Don't recolor, stretch or redraw them.
- The vector files come from Lobe Icons, under the MIT license.
