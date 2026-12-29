# Ping Line

How fast something answers, as it happens. The line flows to the left without a jump, and its head glows where you are now.

- **Use it when:** A measure arrives every second or two.
- **Not when:** The data is still. Use Sparkline.

```bash
npx shadcn@latest add marcosotomac/boraui/ping-line
```

```tsx
import { PingLine } from "@/components/boraui/ping-line";

<PingLine values={lastMinute} side="p95" limit={120} times={["09:09", "09:39", "10:09"]} />
```

## Props

- `values: number[]` The last measures, the newest at the end. Add one and drop the first to make it run.
- `unit?: string`
- `label?: string` What is measured.
- `side?: string`
- `limit?: number` From here on the line turns red.
- `times?: string[]` Words under the line, spread from start to end.
- `color?: string`
- `bare?: boolean`

## Good to know

- Add a value and drop the first one: it learns the pace on its own.
- From limit on it turns red.
