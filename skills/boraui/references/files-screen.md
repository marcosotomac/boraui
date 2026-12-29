# Files Screen

Everything people and agents have made, told by day and by who touched it last.

- **Use it when:** Agents write files next to people.
- **Not when:** Files are only context for one answer. Use Source Import.

```bash
npx shadcn@latest add marcosotomac/boraui/files-screen
```

```tsx
import { FilesScreen } from "@/components/boraui/files-screen";

<FilesScreen
  shell={shell}
  folders={folders}
  files={files}
  onOpenFolder={openFolder}
  onOpenFile={openFile}
  onNewFolder={newFolder}
  onUpload={upload}
/>
```

## Props

- `shell: Omit<AppShellProps, "title" | "actions" | "children" | "panel" | "panelLabel">` Everything App Shell needs except its title and content.
- `folders: (Omit<FolderNestProps, "onOpen" | "className"> & { id: string })[]`
- `files: WorkFile[]`
- `onOpenFolder: (id: string) => void`
- `onOpenFile: (id: string) => void`
- `onNewFolder: () => void`
- `onUpload: (files: File[]) => void` Receives files dropped anywhere on the page, or chosen with the button.

## Types

```ts
// from "@/components/boraui/app-shell"
export type AppShellProps = {
  workspace: { name: string; logo?: ReactNode };
  /** The main places of the app. */
  nav: ShellItem[];
  /** More places under a title: agents, projects, recent chats. */
  groups?: { label: string; items: ShellItem[] }[];
  /** The id of the open place. */
  current: string;
  onNavigate: (id: string) => void;
  /** Shows the search button. Open a Command Menu here. */
  onSearch?: () => void;
  /** The person, at the bottom of the sidebar. */
  account?: ReactNode;
  /** Title of the open place. */
  title: ReactNode;
  /** Buttons on the right of the title. */
  actions?: ReactNode;
  children: ReactNode;
  /** A second sheet on the right. It moves under the page when there is no room. */
  panel?: ReactNode;
  /** Starts with a narrow sidebar, for pages that need the room. */
  defaultSlim?: boolean;
  /** Accessible name of the panel. */
  panelLabel?: string;
  className?: string;
};

// from "@/components/boraui/app-shell"
export type ShellItem = {
  id: string;
  label: string;
  /** 18 pixels wide. */
  icon?: ReactNode;
  /** The name of an agent, to show its creature instead of an icon. */
  agent?: string;
  status?: Status;
  /** How many things wait inside. */
  count?: number;
};

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";

// from "@/components/boraui/folder-nest"
export type FolderNestProps = {
  name: string;
  /** How much it holds and who sees it: "5 files, shared". */
  detail: ReactNode;
  onOpen: () => void;
  /** Up to three things that look out of it: app logos, small images, previews. */
  peek?: ReactNode[];
  hue?: FolderHue;
  /** The agent working inside right now. */
  agent?: string;
  className?: string;
};

// from "@/components/boraui/folder-nest"
export type FolderHue = "blue" | "violet" | "teal" | "pink" | "green" | "sand";

export type WorkFile = {
  id: string;
  name: string;
  kind: "document" | "sheet" | "slides" | "image" | "pdf" | "design";
  /** Where it lives, to show its logo. */
  app?: AppName;
  /** The last one who touched it. */
  by: { name: string; agent?: boolean };
  /** "Rewrote the second page". It says more than a date. */
  did: string;
  /** The day it belongs to: "Today", "Monday". Files come newest first. */
  day: string;
  /** A picture of the first page. Without it, the file draws its own kind. */
  preview?: ReactNode;
};

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- Files can be dropped anywhere on the page.
- Pass a preview to show the real first page. Without it each kind of file draws its own.
