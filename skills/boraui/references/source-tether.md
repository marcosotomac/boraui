# Source Tether

Every claim holds a string to its source. Touch one end and the other answers.

- **Use it when:** People need to check where each part of an answer came from.
- **Not when:** The answer has one source. Use Sources.

```bash
npx shadcn@latest add marcosotomac/boraui/source-tether
```

```tsx
import { SourceTether } from "@/components/boraui/source-tether";

<SourceTether
  answer={["The budget is still ", { text: "$18,400", source: "sheet" }, "."]}
  sources={[{ id: "sheet", title: "Launch budget", detail: "Row 4", href: "/files/budget" }]}
/>
```

## Props

- `answer: (string | { text: string; source: string })[]` The answer. A claim is a piece of it with the id of the source behind it.
- `sources: TetherSource[]`
- `label?: string` Name of the list of sources.

## Types

```ts
export type TetherSource = {
  id: string;
  title: string;
  /** Where in it: "Page 4", "Tuesday, 10:20". */
  detail?: string;
  logo?: ReactNode;
  /** Opens the source itself. */
  href?: string;
};
```

## Good to know

- Hover, focus or press a claim. Pressing keeps the string, and Escape lets it go.
- Touching a source pulls every claim that depends on it.
