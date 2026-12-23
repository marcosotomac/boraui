# Customers Page

A wall of customers. Press one and it takes room to speak, while the others step aside.

- **Use it when:** You have six or more customers with something to say.
- **Not when:** You have one great story. Use Story Page.

```bash
npx shadcn@latest add marcosotomac/boraui/customers-page
```

```tsx
import { CustomersPage } from "@/components/boraui/customers-page";

<CustomersPage
  title="They do the work"
  customers={[{ id: "miga", name: "Miga", logo: <MigaLogo />, quote: "Now I bake.", person: "Rosa Pinto", role: "Baker", result: "2 h", resultLabel: "more sleep" }]}
/>
```

## Props

- `header?: ReactNode`
- `title: string`
- `description?: ReactNode`
- `customers: CustomerStory[]` Six to twelve. Use only words that they really said.
- `defaultOpen?: string` The one that starts open.
- `footer?: ReactNode`

## Types

```ts
export type CustomerStory = {
  id: string;
  name: string;
  /** Their real logo. */
  logo: ReactNode;
  quote: string;
  person: string;
  role: string;
  /** One number that matters to them: "11 h", "3×". */
  result?: string;
  resultLabel?: string;
  /** The link to the whole story. */
  link?: ReactNode;
};
```

## Good to know

- Use real words and real logos, with permission.
- Only the open tile is in the page for screen readers, and its button says that it is open.
