# Ember Page

The page of a product with heat in it: an ember breathes behind the headline while the real thing works in front of it.

- **Use it when:** Launching a product people understand by watching it work.
- **Not when:** They already have an account. Use Home Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/ember-page
```

```tsx
import { EmberPage } from "@/components/boraui/ember-page";

<EmberPage
  brand={{ name: "Tallow", logo: <Logo /> }}
  lines={["Your month closes", "while you have dinner."]}
  text="Tallow matches every payment with its paper."
  action={{ label: "Close December", href: "/start" }}
  month="December"
  entries={entries}
  {...rest}
/>
```

## Props

- `brand: { name: string; logo: ReactNode }`
- `links: { label: string; href: string }[]`
- `lines: string[]` The headline, line by line. Only the last one shines.
- `text: string`
- `action: { label: string; href: string }`
- `month: string` The month being closed in the hero.
- `entries: EmberEntry[]`
- `apps: AppName[]`
- `headings: { apps: string; books: string[]; how: string[]; rules: string[]; pricing: string[] }` Headings of the sections, line by line.
- `books: { accounts: { id: string; name: string; from: AppName; amount: number; note: string }[]; questions: { ask: string; answer: string; from: string[] }[] }` The books, and what people ask them. Each answer lights the accounts it comes from.
- `steps: { title: string; text: string }[]` Three steps. Each one gets its own drawing.
- `differences: number[]` Differences of the month, in dollars. The slider decides which ones close alone.
- `proof: { label: string; total: number; parts: { label: string; amount: number; from: AppName }[] }` A figure and everything behind it.
- `plans: EmberPlan[]`
- `notes: string[]` What people said, scattered over the last screen.
- `closing: string[]`
- `footer: { label: string; href: string }[]`

## Types

```ts
export type EmberEntry = { id: string; what: string; amount: number; /** Where the money shows up, and where it is explained. */ from: AppName; to: AppName; by: AiBrand; /** Only a person can explain this one. */ ask?: string };

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";

// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";

export type EmberPlan = { name: string; price: [monthly: number, yearly: number] | string; text: string; points: string[]; action: string };
```

## Good to know

- It contains the h1 of the page.
- The month in the hero closes line by line, and waits when it reaches one with a question. It only runs while it is on screen.
- With reduced motion nothing moves: the month goes straight to its question.
- The figure in proof is the sum of its parts. Keep it that way.
