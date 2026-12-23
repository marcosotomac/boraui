# Contact Letter Page

Contact as a letter. It folds, gets its stamp and flies away while you watch.

- **Use it when:** People write to you once, and a person will answer.
- **Not when:** They need an answer right now. Use Contact Lines Page.

```bash
npx shadcn@latest add marcosotomac/boraui/contact-letter-page
```

```tsx
import { ContactLetterPage } from "@/components/boraui/contact-letter-page";

<ContactLetterPage
  title="Write us a letter"
  to="Acme"
  topics={[{ id: "help", label: "Something broke", icon: <AgentIcon name="trace" size={19} /> }]}
  reply="Ana reads the letters each morning."
  onSend={({ name, email, topic, message }) => save(name, email, topic, message)}
/>
```

## Props

- `header?: ReactNode`
- `title: string`
- `description?: ReactNode`
- `to: string` Who the letter is for: "Acme".
- `topics: { id: string; label: string; icon: ReactNode }[]` What people write about. Each one is a stamp.
- `onSend: (letter: ContactLetter) => void | Promise<void>` Return a promise: if it rejects, the letter unfolds with every word in place.
- `reply: ReactNode` What happens next, in one sentence.
- `footer?: ReactNode`

## Types

```ts
export type ContactLetter = { name: string; email: string; topic: string; message: string };
```

## Good to know

- It is a real form: the browser checks the fields and can fill in the name and the email.
- If onSend rejects, the letter unfolds with every word still there.
- With reduced motion it goes straight to the answer.
