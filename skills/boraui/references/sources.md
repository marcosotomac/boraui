# Sources

Numbered citations inside an answer, and the list they point to.

- **Use it when:** An answer relies on documents or web pages.
- **Not when:** There is one link. Put it in the text.

```bash
npx shadcn@latest add marcosotomac/boraui/sources
```

```tsx
import { Sources, Citation } from "@/components/boraui/sources";

<p>Refunds take 5 days <Citation number={1} source={sources[0]} /></p>
<Sources items={sources} />
```

## Props

- `items: Source[]` In the order the answer cites them.
- `defaultOpen?: boolean`

## Types

```ts
export type Source = { title: string; url: string; snippet?: string };
```

## Good to know

- Also exports Citation.
- Only http and https become links, since URLs may come from a model.
