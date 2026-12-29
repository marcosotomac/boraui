# Drawer Scene

A wooden drawer of folders. Write a name and the right folder comes up, or pull one out by hand.

- **Use it when:** Explaining that everything is kept in one place and can be found.
- **Not when:** People have to find real files. Use File Tree.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration-drawer
```

```tsx
import { IllustrationDrawer } from "@/components/boraui/illustration-drawer";

<IllustrationDrawer
  title="Shipments"
  folders={[{ id: "osaka", name: "Osaka", lines: ["Ceramics, 214 boxes", "Closed 3 November"] }]}
/>
```

## Props

- `folders: DrawerFolder[]`
- `title: string` What is kept in it. It is engraved on the brass plate.
- `placeholder?: string`
- `defaultQuery?: string` What is already written in the search.
- `onOpen?: (folder: DrawerFolder) => void`

## Types

```ts
export type DrawerFolder = { id: string; name: string; /** Two short lines, seen when the folder comes up. */ lines?: [string, string] };
```

## Good to know

- The search looks at names first, then at the lines written on each folder.
- Every folder is a button, so the keyboard can pull them out too.
