# Wind Tabs

Tabs whose marker fills like a sail, with panels that come in from the side you are heading to.

- **Use it when:** Two to five views share the same place.
- **Not when:** The choice changes a value, not a view. Use Segmented Control.

```bash
npx shadcn@latest add marcosotomac/boraui/wind-tabs
```

```tsx
import { WindTabs } from "@/components/boraui/wind-tabs";

<WindTabs
  label="Run details"
  value={tab}
  onChange={setTab}
  tabs={[{ id: "steps", label: "Steps", count: 4, panel: <Steps /> }, { id: "files", label: "Files", panel: <Files /> }]}
/>
```

## Props

- `label: string` What the tabs are about, for screen readers.
- `tabs: WindTab[]`
- `value: string`
- `onChange: (id: string) => void`

## Types

```ts
export type WindTab = {
  id: string;
  label: string;
  /** How many things wait inside. */
  count?: number;
  icon?: ReactNode;
  panel: ReactNode;
};
```

## Good to know

- Arrow keys, Home and End move between tabs.
- Only the open panel is on the page. Keep its state outside if it must survive.
