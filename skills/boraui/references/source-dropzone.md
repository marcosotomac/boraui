# Source Dropzone

Choose local documents for an agent to read.

- **Use it when:** You need a file picker for retrieval sources.
- **Not when:** You need to review the entire batch. Use Source Import.

```bash
npx shadcn@latest add marcosotomac/boraui/source-dropzone
```

```tsx
import { SourceDropzone } from "@/components/boraui/source-dropzone";

<SourceDropzone extensions={[".md", ".txt"]} onFiles={setFiles} />
```

## Props

- `onFiles: (files: File[]) => void` Receives the accepted documents. File contents stay local.
- `extensions?: string[]` Extensions including the leading dot.
- `limit?: number` Remaining slots in the current batch.
- `disabled?: boolean`

## Good to know

- Drop files or use the keyboard to browse. Verify authorization, content and file limits on the server.
