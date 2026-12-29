# Degree Bars

The temperature between the coldest and the warmest of the day. Give it onChange and it turns into a thermostat you slide.

- **Use it when:** A value between two ends, where warm and cold mean something.
- **Not when:** The scale has no feeling. Use Range Slider.

```bash
npx shadcn@latest add marcosotomac/boraui/degree-bars
```

```tsx
import { DegreeBars } from "@/components/boraui/degree-bars";

<DegreeBars value={23} low={16} high={27} side="Clear" onChange={setDegrees} />
```

## Props

- `value: number`
- `low: number` The coldest and the warmest on the scale.
- `high: number`
- `onChange?: (value: number) => void` Lets people set it, as a thermostat.
- `step?: number`
- `side?: string` One word for how it is.
- `icon?: React.ReactNode`
- `label?: string`
- `bare?: boolean`

## Good to know

- The bars make room for the white one.
