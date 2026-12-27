# Attach Tray

Files that fall into a tray. Bring them over and it opens; each one goes up inside its own icon, and you can look at it or hear it right there.

- **Use it when:** People add a few files to a message, a form or an agent.
- **Not when:** Every file needs a review before it goes in. Use Source Import.

```bash
npx shadcn@latest add marcosotomac/boraui/attach-tray
```

```tsx
import { AttachTray } from "@/components/boraui/attach-tray";

<AttachTray
  accept="image/*,.pdf"
  onUpload={async (file, progress) => ({ url: await upload(file, progress) })}
  onChange={setFiles}
/>
```

## Props

- `defaultFiles?: TrayFile[]`
- `onUpload: (file: File, progress: (done: number) => void) => Promise<void | { url?: string }>` Sends one file. Call progress as it goes, and reject with a reason people understand.
- `onRetry?: (id: string, progress: (done: number) => void) => Promise<void | { url?: string }>` Tries again with a file that was already here when it failed.
- `onRemove?: (id: string) => void`
- `onChange?: (files: TrayFile[]) => void` Called with every change, once it settles.
- `accept?: string` As the accept of an input: "image/*,.pdf".
- `max?: number`
- `maxSize?: number` The biggest file, in megabytes.
- `sound?: boolean`
- `title?: string`

## Types

```ts
export type TrayFile = {
  id: string;
  name: string;
  /** In bytes. */
  size: number;
  /** As browsers say it: "image/png", "audio/mpeg". */
  type?: string;
  /** Where the picture or the sound is, to look at it or hear it. */
  url?: string;
  /** Goes from 0 to 1. Leave it out when it is already up. */
  progress?: number;
  /** What went wrong. It brings a button to try again. */
  error?: string;
};
```

## Good to know

- Reject with a reason people understand and the row offers to try again.
- Pictures open from their own icon, and sounds play in the row.
- What does not fit says why, by name.
