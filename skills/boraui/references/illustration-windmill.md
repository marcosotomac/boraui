# Windmill

A mill whose sails are the models you can choose.

- **Use it when:** Saying that a product works with many models.
- **Not when:** People have to choose one. Use Model Picker.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration-windmill
```

```tsx
import { IllustrationWindmill } from "@/components/boraui/illustration-windmill";

<IllustrationWindmill brands={["claude", "openai", "gemini", "deepseek", "kimi"]} />
```

## Props

- `brands?: AiBrand[]` Five to eight models, one on each sail.
- `label?: string | null` Describes the picture. Pass null when the text beside it already does.

## Types

```ts
// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";
```
