# Welcome Steps

The first questions of an app, on a departure board that turns its letters as people choose.

- **Use it when:** A few answers change what people see first.
- **Not when:** You can guess the answers, or ask later.

```bash
npx shadcn@latest add marcosotomac/boraui/welcome-steps
```

```tsx
import { WelcomeSteps } from "@/components/boraui/welcome-steps";

<WelcomeSteps
  steps={[{ id: "role", row: "You are", title: "What do you do most days?", options: [{ id: "build", label: "I build things", short: "Builder" }] }]}
  onDone={save}
/>
```

## Props

- `steps: WelcomeStep[]`
- `onDone: (answers: Record<string, string[]>) => void | Promise<void>` Every answer, by step.
- `skippable?: boolean` Lets people leave a question for later.
- `doneTitle?: string` Shown once it is over.
- `doneText?: string`

## Types

```ts
export type WelcomeStep = {
  id: string;
  title: string;
  text?: string;
  /** What the row of the board is called, such as "You are". */
  row: string;
  options: { id: string; label: string; note?: string; icon?: ReactNode; /** What the board shows, up to ten letters. Defaults to the label. */ short?: string }[];
  /** Lets people choose several. */
  many?: boolean;
};
```

## Good to know

- The board is decoration. Screen readers get the questions and the answers.
- A word on the board has up to ten letters. Use short for longer ones.
- With reduced motion the letters change without turning.
