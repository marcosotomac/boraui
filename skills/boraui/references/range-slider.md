# Range Slider

One value, six ways to feel it: a string, a wave, a tank, a bead, a ruler and stops.

- **Use it when:** Choosing an amount where the feeling matters as much as the number.
- **Not when:** People know the exact number. Use Text Field.

```bash
npx shadcn@latest add marcosotomac/boraui/range-slider
```

```tsx
import { RangeSlider } from "@/components/boraui/range-slider";

<RangeSlider
  variant="tank"
  label="Monthly budget"
  max={500}
  step={10}
  format={(value) => "$" + value}
  value={budget}
  onChange={setBudget}
/>
```

## Props

- `label: string` Shown above the slider, and its accessible name.
- `value: number`
- `onChange: (value: number) => void`
- `min?: number`
- `max?: number`
- `step?: number`
- `variant?: "string" | "wave" | "tank" | "bead" | "ruler" | "stops"` string bends under your hand, wave moves like water, tank fills up, bead carries its value, ruler slides below a needle and stops snaps to names.
- `format?: (value: number) => string` Turns the number into words, for the eye and for screen readers.
- `stops?: string[]` The names of the stops, one for each step. Only for the stops variant.
- `disabled?: boolean`

## Good to know

- Below there is always a native range input, so keys, touch and screen readers work the same in the six.
- format is also what a screen reader says.
- Use stops when each step has a name.
