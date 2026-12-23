# Story Page

A customer’s story, with one piece of their work carried along by the agents who did it.

- **Use it when:** A real customer has results you can measure.
- **Not when:** You have a quote and nothing else. Put it on the launch page.

```bash
npx shadcn@latest add marcosotomac/boraui/story-page
```

```tsx
import { StoryPage } from "@/components/boraui/story-page";

<StoryPage
  customer="Miga, a bakery in Lisbon"
  title="The bread is hot and the orders are already in"
  intro="Forty cafés send their orders every night."
  facts={[{ value: "2 h", label: "of sleep back every night" }]}
  journey={{ title: "One order, from a phone to the oven", steps }}
  chapters={chapters}
/>
```

## Props

- `header?: ReactNode` A Site Header.
- `customer: ReactNode` Name or logo of the customer.
- `title: string`
- `intro: ReactNode`
- `art?: ReactNode` A picture beside the title: a photo or an illustration.
- `facts: { value: string; label: string }[]` Two to four results, measured.
- `journey?: { title: string; steps: StoryStep[] }` One piece of work followed from start to end, three to five steps.
- `chapters: { title: string; body: ReactNode }[]`
- `quote?: { text: string; name: string; role: string; photo?: ReactNode }`
- `action?: ReactNode` What to read or do next.
- `footer?: ReactNode`

## Types

```ts
export type StoryStep = {
  /** "02:10" */
  time: string;
  agent: string;
  title: string;
  detail?: string;
  /** Logo of the app where it happened. */
  logo?: ReactNode;
};
```

## Good to know

- It contains the h1 of the page.
- Only publish names, words and numbers the customer has approved.
