# Model Compare

One question answered by several models, side by side. Point at an idea and see who else had it.

- **Use it when:** People choose a model or want a second opinion.
- **Not when:** Only one answer matters. Use Agent Chat.

```bash
npx shadcn@latest add marcosotomac/boraui/model-compare
```

```tsx
import { ModelCompare } from "@/components/boraui/model-compare";

<ModelCompare
  question="Should we raise the price?"
  answers={[{ id: "claude", name: "Claude", logo: <AiLogo brand="claude" size={18} label={null} />, points }]}
  onContinue={openChat}
  onAsk={askAll}
/>
```

## Props

- `question: string`
- `answers: ModelAnswer[]` Two or three fit side by side.
- `onContinue: (id: string) => void` Goes on with one of them.
- `onAsk?: (text: string) => void | Promise<void>` Asks all of them again. Reject to get the text back.
- `onRemove?: (id: string) => void` Lets people take one out while more than two are left.

## Types

```ts
export type ModelAnswer = {
  id: string;
  name: string;
  logo: ReactNode;
  /** How long it took, such as "3.2 s". */
  took?: string;
  intro?: string;
  /** Points with the same topic in two answers are about the same thing. */
  points: { topic: string; title: string; text: string }[];
};
```

## Good to know

- Points with the same topic light up together, with the pointer or the keyboard.
- “Only what differs” hides what they all agree on.
