# Brand Page

Brand rules you can touch: pull the logo, copy a color and write with the letters.

- **Use it when:** Press, partners or your own team use your brand.
- **Not when:** You document components. Use a design system site.

```bash
npx shadcn@latest add marcosotomac/boraui/brand-page
```

```tsx
import { BrandPage } from "@/components/boraui/brand-page";

<BrandPage
  title="Take our name, treat it well"
  logo={<Logo />}
  minWidth={72}
  colors={[{ name: "Night", hex: "#14293d", note: "Most of the page" }]}
  type={{ name: "Geist", sample: "Write me something" }}
/>
```

## Props

- `header?: ReactNode`
- `title: string`
- `description?: ReactNode`
- `logo: ReactNode` The logo, drawn with currentColor. It fills the width it gets.
- `minWidth?: number` Width in pixels below which the logo is no longer clear.
- `colors: { name: string; hex: string; note?: string }[]` The colors, from the most used to the least. Pressing one copies it.
- `type: { name: string; family?: string; sample: string }` The voice of the letters. Visitors can write their own words in it.
- `action?: ReactNode` For example, buttons to download the files.
- `footer?: ReactNode`

## Good to know

- Draw the logo with currentColor and a viewBox, so that it can take any size.
- Colors need six digits. The page picks dark or light text for each one.
