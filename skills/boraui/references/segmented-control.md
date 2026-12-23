# Segmented Control

Two to five options with a pill that slides between them.

- **Use it when:** Switching a view or a period.
- **Not when:** Options are long or many. Use Menu.

```bash
npx shadcn@latest add marcosotomac/boraui/segmented-control
```

```tsx
import { SegmentedControl } from "@/components/boraui/segmented-control";

<SegmentedControl
  label="Period"
  options={[{ value: "7d", label: "7 days" }, { value: "30d", label: "30 days" }]}
  value={period}
  onChange={setPeriod}
/>
```

## Props

- `label: string` Accessible name of the group.
- `options: { value: Value; label: string }[]` Two to five short options. Use a menu for more.
- `value: Value`
- `onChange: (value: Value) => void`
