# Model Picker

Compare and switch AI models with official brand marks, context windows, cost and capabilities.

- **Use it when:** People choose between models with different strengths, limits or prices.
- **Not when:** There are two or three plain choices with no metadata. Use Menu.

```bash
npx shadcn@latest add marcosotomac/boraui/model-picker
```

```tsx
import { ModelPicker } from "@/components/boraui/model-picker";

<ModelPicker
  models={models}
  value={model}
  onChange={setModel}
/>
```

## Props

- `models: ModelOption[]`
- `value: string` Currently selected model id.
- `onChange: (id: string) => void`
- `label?: string` Accessible name of the picker.
- `align?: "start" | "end"` Alignment of the popover relative to the trigger.
- `disabled?: boolean`

## Types

```ts
export type ModelOption = {
  id: string;
  /** Display name of the model. */
  name: string;
  /** Official AI brand logo rendered next to the model name. */
  brand?: AiBrand;
  /** Provider or family, like "Anthropic" or "OpenAI". */
  provider?: string;
  /** One-line guidance on when to pick this model. */
  description?: string;
  /** Context window size in tokens. */
  contextWindow?: number;
  /** Short cost label, like "$3 / 1M". */
  cost?: string;
  /** Speed label: "fast", "balanced" or "deep". */
  speed?: "fast" | "balanced" | "deep";
  /** Capabilities such as "Reasoning", "Tools", "Vision". */
  capabilities?: string[];
  disabled?: boolean;
};

// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";
```

## Good to know

- Uses native popover positioning so the list is never clipped by a card or sidebar.
- Search ignores accents and matches name, provider, speed and capabilities.
