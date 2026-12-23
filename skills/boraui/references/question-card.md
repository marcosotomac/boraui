# Question Card

The agent looks over the card at the answer you point to, and leaves room for your own words.

- **Use it when:** The agent can't continue without a decision.
- **Not when:** It needs permission to act. Use Approval Card.

```bash
npx shadcn@latest add marcosotomac/boraui/question-card
```

```tsx
import { QuestionCard } from "@/components/boraui/question-card";

<QuestionCard
  asker={{ name: "Designer" }}
  question="Which plan should the page show first?"
  options={[
    { value: "annual", label: "Annual", description: "Most customers choose it." },
    { value: "monthly", label: "Monthly" },
  ]}
  allowOther
  onAnswer={({ values, other }) => reply(values, other)}
/>
```

## Props

- `question: string` One question at a time.
- `options: { value: string; label: string; description?: string; logo?: ReactNode; preview?: ReactNode }[]` Two to five options. Put the one you recommend first and say why in its description. A preview is a small picture of the choice.
- `asker?: { name: string; character?: AgentCharacter; hue?: AgentHue }` Who is asking. It looks over the card at the answer you point to.
- `multiple?: boolean` Lets the person pick several.
- `allowOther?: boolean` Adds a field to answer in their own words.
- `onAnswer: (answer: { values: string[]; other?: string }) => void | Promise<void>` Return a promise: the card waits for it and keeps the answer if it rejects.
- `onSkip?: () => void` Adds a Skip button.

## Types

```ts
// from "@/components/boraui/agent-mark"
export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";

// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";
```

## Good to know

- The answer is kept if saving fails.
- Inside the card, the number keys pick an answer.
- Give each option a preview to choose by picture, or a logo to choose by app.
