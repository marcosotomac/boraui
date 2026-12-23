# Memory Screen

Inspect the passage an agent retrieved and control which documents it can use next.

- **Use it when:** An agent answers questions from a private collection.
- **Not when:** You only need to cite the answer. Use Sources.

```bash
npx shadcn@latest add marcosotomac/boraui/memory-screen
```

```tsx
import { MemoryScreen } from "@/components/boraui/memory-screen";

<MemoryScreen
  agent={agent.name}
  sources={sources}
  onAccessChange={setRetrievalAccess}
  onImport={indexDocuments}
/>
```

## Props

- `agent: string` The agent whose retrieval permissions are being edited.
- `sources: MemorySource[]` Source ids must be unique within the agent.
- `onAccessChange?: (id: string, enabled: boolean) => void` Change retrieval access in the host app. Without it, the view is read-only.
- `onImport?: SourceImportProps["onImport"]` Add accepted documents to sources in the host app.
- `extensions?: SourceImportProps["extensions"]`

## Types

```ts
export type MemorySource = {
  id: string;
  name: string;
  enabled: boolean;
  lastMatch?: { question: string; passage: string };
};

// from "@/components/boraui/source-import"
export type SourceImportProps = {
  /** The agent that will be allowed to retrieve these documents. */
  agent: string;
  /** Resolve when the entire batch has been accepted. Reject to keep it for retry. */
  onImport: (files: File[]) => Promise<void> | void;
  extensions?: SourceDropzoneProps["extensions"];
  className?: string;
};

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

- Each source carries id, name, enabled and an optional lastMatch with question and passage.
- Enforce permissions on the server. Only include excerpts this viewer may read.
- Key the screen by agent id when switching agents.
