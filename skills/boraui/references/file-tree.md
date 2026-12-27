# File Tree

Files on a thread that runs from the top to the one that is open. It shows what changed and who is writing.

- **Use it when:** People move around a project, or watch an agent work in it.
- **Not when:** There is one level. Use a list.

```bash
npx shadcn@latest add marcosotomac/boraui/file-tree
```

```tsx
import { FileTree } from "@/components/boraui/file-tree";

<FileTree
  items={[{ id: "app", name: "app", items: [{ id: "app/page.tsx", name: "page.tsx", icon: <TechLogo tech="react" size={17} label={null} />, added: 12 }] }]}
  value={file}
  onOpen={setFile}
  defaultOpen={["app"]}
/>
```

## Props

- `items: TreeItem[]`
- `value?: string` The file that is open.
- `onOpen: (id: string) => void`
- `defaultOpen?: string[]` Folders that start open.
- `label?: string`

## Types

```ts
export type TreeItem = {
  /** Unique, such as its path. */
  id: string;
  name: string;
  /** The logo of the language. Folders draw their own. */
  icon?: ReactNode;
  /** Makes it a folder. */
  items?: TreeItem[];
  /** Lines that changed. */
  added?: number;
  removed?: number;
  /** The agent writing in it right now. */
  agent?: string;
};
```

## Good to know

- Arrows move and open folders, and typing a name goes to it.
- When the open file is inside a closed folder, the thread ends at the folder.
