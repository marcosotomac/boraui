# Source Import

Review the files an agent will be able to use before adding them to memory.

- **Use it when:** People need to check a batch before indexing it.
- **Not when:** Files are temporary chat attachments. Use Composer.

```bash
npx shadcn@latest add marcosotomac/boraui/source-import
```

```tsx
import { SourceImport } from "@/components/boraui/source-import";

<SourceImport agent={agent.name} onImport={indexDocuments} />
```

## Props

- `agent: string` The agent that will be allowed to retrieve these documents.
- `onImport: (files: File[]) => Promise<void> | void` Resolve when the entire batch has been accepted. Reject to keep it for retry.
- `extensions?: SourceDropzoneProps["extensions"]`

## Types

```ts
// from "@/components/boraui/source-dropzone"
export type SourceDropzoneProps = {
  /** Receives the accepted documents. File contents stay local. */
  onFiles: (files: File[]) => void;
  /** Extensions including the leading dot. */
  extensions?: string[];
  /** Remaining slots in the current batch. */
  limit?: number;
  disabled?: boolean;
  className?: string;
};
```

## Good to know

- Accepts up to eight documents at a time. A rejected batch stays available to retry.
