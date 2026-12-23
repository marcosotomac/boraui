# Folder Nest

A folder that shows what it keeps. Come closer and the papers look out to see who it is.

- **Use it when:** People choose between a few folders.
- **Not when:** There are more than about twenty. Use Data Table.

```bash
npx shadcn@latest add marcosotomac/boraui/folder-nest
```

```tsx
import { FolderNest } from "@/components/boraui/folder-nest";

<FolderNest name="Winter launch" detail="12 files, shared" peek={[<AppLogo key="figma" app="figma" label={null} />]} onOpen={open} />
```

## Props

- `name: string`
- `detail: ReactNode` How much it holds and who sees it: "5 files, shared".
- `onOpen: () => void`
- `peek?: ReactNode[]` Up to three things that look out of it: app logos, small images, previews.
- `hue?: FolderHue`
- `agent?: string` The agent working inside right now.

## Types

```ts
export type FolderHue = "blue" | "violet" | "teal" | "pink" | "green" | "sand";
```
