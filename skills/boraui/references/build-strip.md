# Build Strip

A build you can follow without reading the log. The strips light up one by one, and close into a single piece when it is ready.

- **Use it when:** A build, a deploy or an upload with a known end.
- **Not when:** You don’t know how long it takes. Use Shimmer Text.

```bash
npx shadcn@latest add marcosotomac/boraui/build-strip
```

```tsx
import { BuildStrip } from "@/components/boraui/build-strip";

<BuildStrip status="building" progress={0.7} seconds={72} branch="main" commit="7e2c4fa" logo={<Vercel />} />
```

## Props

- `status: "building" | "ready" | "failed"`
- `progress: number` From 0 to 1.
- `seconds: number` How long it has taken.
- `branch: string`
- `commit: string`
- `logo?: ReactNode` The mark of who builds it.
- `words?: Partial<Record<"building" | "ready" | "failed", string>>` The word for each status.
- `bare?: boolean`

## Good to know

- When it fails, the strips that were lit turn red and fall back.
- Change the words for each status with words.
