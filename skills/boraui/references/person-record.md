# Person Record

All you know about a customer: who they are, how often you talk and what you promised.

- **Use it when:** Sales or support open one person at a time.
- **Not when:** They compare many people. Use a table.

```bash
npx shadcn@latest add marcosotomac/boraui/person-record
```

```tsx
import { PersonRecord } from "@/components/boraui/person-record";

<PersonRecord
  name="Marta Quispe"
  role="Head of operations at Andina Café"
  summary={summary}
  facts={facts}
  onEdit={saveFact}
  contact={[{ month: "January", count: 4 }]}
  events={events}
  tasks={tasks}
  onTask={finish}
  notes={notes}
  onNotes={setNotes}
  onWrite={write}
/>
```

## Props

- `name: string`
- `role: string`
- `photo?: ReactNode` Instead of the initials.
- `position?: string` The place in the list, such as "12 of 340".
- `onPrevious?: () => void`
- `onNext?: () => void`
- `summary: string` One or two sentences on who they are and where things stand.
- `facts: PersonFact[]`
- `onEdit?: (id: string, value: string) => void | Promise<void>` Lets people correct a fact in its place. Reject to put the old one back.
- `contact: { month: string; count: number }[]` Contacts per month, oldest first.
- `events: PersonEvent[]` Newest first.
- `tasks: PersonTask[]`
- `onTask: (id: string, done: boolean) => void`
- `notes: string`
- `onNotes: (text: string) => void`
- `onWrite: () => void`

## Types

```ts
export type PersonFact = { id: string; label: string; value: string; /** Shown before the value, such as the logo of a company. */ logo?: ReactNode; /** Makes the value a link. */ href?: string };

export type PersonEvent = { id: string; who: string; did: string; when: string; logo?: ReactNode };

export type PersonTask = { id: string; text: string; due: string; done: boolean };
```

## Good to know

- Facts are corrected in their place: Enter saves and Escape leaves it as it was.
