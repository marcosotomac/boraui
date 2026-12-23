# Pricing Page

Prices by the work people hand over. Moving the amount wakes the agents who would do it.

- **Use it when:** What people pay depends on how much they use.
- **Not when:** There is one price. Say it in a sentence.

```bash
npx shadcn@latest add marcosotomac/boraui/pricing-page
```

```tsx
import { PricingPage } from "@/components/boraui/pricing-page";

<PricingPage
  title="Pay for work, not for seats"
  description="You only pay for what the agents finish."
  unit="jobs"
  amounts={[100, 250, 1000, 2500, 5000, 10000, 20000, 30000]}
  picture={(amount) => "About " + Math.round(amount / 30) + " emails a day"}
  plans={plans}
/>
```

## Props

- `header?: ReactNode` A Site Header.
- `title: string`
- `description: ReactNode`
- `plans: PricingPlan[]` From the smallest to the largest.
- `amounts: number[]` The amounts to choose from, eight to twelve. Each one wakes another agent.
- `defaultAmount?: number` The index of the amount to begin with.
- `unit: string` What people pay for: "jobs".
- `picture?: (amount: number) => string` Turns an amount into something people can picture: "About 60 emails a day".
- `currency?: string`
- `locale?: string` Set it explicitly so the server and the browser agree.
- `included?: { label: string; items: ReactNode[] }` Logos that every plan includes.
- `questions?: { question: string; answer: ReactNode }[]`
- `footer?: ReactNode`

## Types

```ts
export type PricingPlan = {
  id: string;
  name: string;
  /** Who it is for, in a few words. */
  note: string;
  /** For each month, in the currency of the page. */
  price: number;
  /** The most work it includes in a month. */
  limit: number;
  features: ReactNode[];
  action: ReactNode;
};
```

## Good to know

- It contains the h1 of the page.
- It marks the smallest plan whose limit covers the amount. Arrow keys move the amount too.
