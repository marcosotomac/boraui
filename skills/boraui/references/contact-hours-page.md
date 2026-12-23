# Contact Hours Page

Contact as a day. Move the sun and see who is awake to talk with you.

- **Use it when:** Your team lives in different cities and people book a call.
- **Not when:** Everyone keeps the same hours. Use a list of free hours.

```bash
npx shadcn@latest add marcosotomac/boraui/contact-hours-page
```

```tsx
import { ContactHoursPage } from "@/components/boraui/contact-hours-page";

<ContactHoursPage
  title="Find an hour when we are both awake"
  visitor={{ city: "Mexico City", utcOffset: -6 }}
  day="Tuesday, January 12"
  people={[{ id: "ana", name: "Ana", role: "Customer care", city: "Lima", utcOffset: -5, from: 8, to: 17 }]}
  onBook={({ person, hour }) => book(person, hour)}
/>
```

## Props

- `header?: ReactNode`
- `title: string`
- `description?: ReactNode`
- `people: ContactPerson[]`
- `visitor: { city: string; utcOffset: number }` Where the visitor is. Every hour is shown in this city.
- `day: string` The day of the call, already written: "Tuesday, January 12".
- `defaultHour?: number` The hour in view at first, in the city of the visitor.
- `onBook: (call: { person: string; hour: number }) => void | Promise<void>` The hour is the one of the visitor, from 0 to 23.5. Return a promise to wait for it.
- `footer?: ReactNode`

## Types

```ts
export type ContactPerson = {
  id: string;
  name: string;
  role: string;
  city: string;
  /** Hours from UTC on that day: -5, 5.5. */
  utcOffset: number;
  /** Working hours in their own city, from 0 to 24. */
  from: number;
  to: number;
  character?: AgentCharacter;
  hue?: AgentHue;
};

// from "@/components/boraui/agent-mark"
export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";

// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";
```

## Good to know

- The sun is a native range input: drag it or use the arrows.
- utcOffset is the one of that day, so think of summer time.
- It knows working hours, not calendars. Check that the hour is free in onBook.
