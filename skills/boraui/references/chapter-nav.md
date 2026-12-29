# Chapter Nav

A shelf with every product drawn, and under it the bar of the one you are reading. The shelf stays behind, the bar comes with you and shows the price.

- **Use it when:** One product has its own long page among several.
- **Not when:** You have one product. Use Quiet Nav.

```bash
npx shadcn@latest add marcosotomac/boraui/chapter-nav
```

```tsx
import { ChapterNav } from "@/components/boraui/chapter-nav";

<ChapterNav
  title="Deck 2"
  chapters={[{ name: "Deck 2", href: "/deck", art: <DeckDrawing />, note: "New" }]}
  links={[{ label: "Sound", href: "#sound" }]}
  price="From $640"
  action={{ label: "Buy", href: "/buy" }}
/>
```

## Props

- `chapters: Chapter[]` The other products, each with its drawing.
- `title: string` The one this page is about.
- `links: { label: string; href: string }[]` Its parts. With #id they follow the reading.
- `action: { label: string; href: string }` The button at the end.
- `price?: string` Said beside the button once the page moves.
- `label?: string`

## Types

```ts
export type Chapter = { name: string; href: string; /** A small picture of it, about 64 by 48. */ art: ReactNode; /** One word under the name. */ note?: string };
```

## Good to know

- Links with #id follow the reading by themselves.
- A hairline under the bar shows how far you are.
