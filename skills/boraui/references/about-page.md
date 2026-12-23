# About Page

A company told with coins: the people roll in, turn around and take you through the years.

- **Use it when:** People want to know who is behind the product.
- **Not when:** The team is large. Show a few people and link to the rest.

```bash
npx shadcn@latest add marcosotomac/boraui/about-page
```

```tsx
import { AboutPage } from "@/components/boraui/about-page";

<AboutPage
  title="A small company with a long memory"
  people={[{ id: "ana", name: "Ana", role: "Customer care", face: <AgentMark name="Ana" size={80} label={null} />, back: "Answers letters by hand" }]}
  years={[{ year: "2021", title: "A bakery asked for help", text: "It began on a weekend." }]}
/>
```

## Props

- `header?: ReactNode`
- `title: string`
- `description?: ReactNode`
- `people: { id: string; name: string; role: string; face: ReactNode; back: string }[]` Four to seven people. Each one is a coin with a face and a back.
- `years: { year: string; title: string; text: string }[]` The years that mattered. A coin rolls from one to the next.
- `numbers?: { value: string; label: string }[]` A few numbers that are true.
- `footer?: ReactNode`

## Good to know

- A photo also works as the face of a coin.
- Keep the back of a coin under six words.
- The years are radio buttons, so the arrows roll the coin.
