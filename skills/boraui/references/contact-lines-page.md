# Contact Lines Page

Contact as a switchboard. Take the plug to a line, and whoever is there picks up.

- **Use it when:** There are several ways to reach you, each with its own person.
- **Not when:** There is only one way. Use a link.

```bash
npx shadcn@latest add marcosotomac/boraui/contact-lines-page
```

```tsx
import { ContactLinesPage } from "@/components/boraui/contact-lines-page";

<ContactLinesPage
  title="Pick a line"
  lines={[{
    id: "email",
    label: "Email",
    description: "Anything that needs a file.",
    icon: <AppLogo app="gmail" size={24} label={null} />,
    who: { name: "Ana", role: "Customer care", mark: <AgentMark name="Ana" size={56} label={null} /> },
    answer: "Writes back in about three hours.",
    action: <a href="mailto:hello@acme.com">Write to Ana</a>,
  }]}
/>
```

## Props

- `header?: ReactNode`
- `title: string`
- `description?: ReactNode`
- `lines: ContactLine[]` Four to eight ways to reach you.
- `defaultLine?: string` The line that starts connected.
- `onConnect?: (id: string) => void`
- `footer?: ReactNode`

## Types

```ts
export type ContactLine = {
  id: string;
  label: string;
  /** What this line is for. */
  description: string;
  /** The real logo of the channel, or an icon. */
  icon: ReactNode;
  /** Who picks up. */
  who: { name: string; role: string; mark: ReactNode };
  /** How long they take: "Answers in about 4 minutes". */
  answer: string;
  /** The button or link that starts the conversation. */
  action: ReactNode;
};
```

## Good to know

- The lines are radio buttons, so the plug also moves with the arrows or one press.
- Dragging is an extra. Letting go far from a line takes the plug back.
