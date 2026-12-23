# Question Card

The agent asks something with ready answers, and room for your own words.

- **Use it when:** The agent can't continue without a decision.
- **Not when:** It needs permission to act. Use Approval Card.

```bash
npx shadcn@latest add marcosotomac/boraui/question-card
```

```tsx
import { QuestionCard } from "@/components/boraui/question-card";

<QuestionCard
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
- `options: { value: string; label: string; description?: string }[]` Two to five options. Put the one you recommend first and say why in its description.
- `multiple?: boolean` Lets the person pick several.
- `allowOther?: boolean` Adds a field to answer in their own words.
- `onAnswer: (answer: { values: string[]; other?: string }) => void | Promise<void>` Return a promise: the card waits for it and keeps the answer if it rejects.
- `onSkip?: () => void` Adds a Skip button.

## Good to know

- The answer is kept if saving fails.
