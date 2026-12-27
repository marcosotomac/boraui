# People Row

Faces that make room for your hand. The row parts under the cursor like tall grass, and one name follows you along it.

- **Use it when:** You show who is here: a team, the agents of a project, who liked something.
- **Not when:** People need to choose someone from many. Use Mention Input.

```bash
npx shadcn@latest add marcosotomac/boraui/people-row
```

```tsx
import { PeopleRow } from "@/components/boraui/people-row";

<PeopleRow
  people={[{ id: "ana", name: "Ana Ríos", src: "/ana.jpg" }, { id: "claude", name: "Claude", note: "Writing", logo: <AiLogo brand="claude" /> }]}
  max={5}
/>
```

## Props

- `people: RowPerson[]`
- `max?: number` How many you see before the rest fold into a number.
- `size?: number` Side of each one, in pixels.
- `onPick?: (id: string) => void` Turns each one into a button.
- `defaultOpen?: boolean`
- `label?: string`

## Types

```ts
export type RowPerson = {
  id: string;
  name: string;
  /** A photo. Without it or a logo, you get their initials. */
  src?: string;
  /** A logo instead of a face, for agents. */
  logo?: ReactNode;
  /** What they do now. It goes under the name. */
  note?: string;
  /** Puts a small light on them. */
  on?: boolean;
};
```

## Good to know

- The rest fold into a number. Press it and they come out.
- Without a photo or a logo, you get their initials.
- With onPick each one is a button, and the name also follows the keyboard.
