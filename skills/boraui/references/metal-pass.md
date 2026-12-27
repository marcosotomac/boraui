# Metal Pass

A pass cut from brushed metal. The light moves with your hand, and it turns over when you press it.

- **Use it when:** A membership, a ticket or the plan of an account.
- **Not when:** It holds a payment card. Use Card Pocket.

```bash
npx shadcn@latest add marcosotomac/boraui/metal-pass
```

```tsx
import { MetalPass } from "@/components/boraui/metal-pass";

<MetalPass
  title="Founders"
  name="Ana Torres"
  note="Since 2026"
  number="No. 0142"
  metal="navy"
  back={<p>Bring a friend on Fridays.</p>}
/>
```

## Props

- `name: string` Who carries it.
- `title: string` What it opens, such as a plan or an event.
- `note?: string` A short line under the name.
- `number?: string` Engraved in the corner.
- `logo?: ReactNode` A logo or a mark.
- `back?: ReactNode` What the back says. With it, a press turns the card.
- `metal?: "navy" | "steel" | "brass"` The metal.

## Good to know

- Without a back it only follows the light.
- Three metals: navy, steel and brass.
