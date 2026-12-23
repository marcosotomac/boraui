# Sources

Citations that show the exact words behind a claim, and a pile of sources that opens.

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
export type Source = {
  title: string;
  url: string;
  /** The words the answer leans on. */
  snippet?: string;
  /** The logo of the place, for example an App Logo. A page is drawn without it. */
  logo?: ReactNode;
};
```

## Good to know

- Also exports Citation. Rest on it, or focus it, to read the snippet.
- Each source takes a logo. Without one it shows a small page.
- Only http and https become links, since URLs may come from a model.
