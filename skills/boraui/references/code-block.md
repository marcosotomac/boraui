# Code Block

Code with color, line numbers and notes from the agent on the exact line.

- **Use it when:** Showing code or terminal output people may copy.
- **Not when:** Showing what changed. Use File Diff.

```bash
npx shadcn@latest add marcosotomac/boraui/code-block
```

```tsx
import { CodeBlock } from "@/components/boraui/code-block";

<CodeBlock
  title="checkout.ts"
  code={code}
  highlight={[5]}
  notes={[{ line: 5, text: "This ignored the count before." }]}
/>
```

## Props

- `code: string` The raw code. This is what Copy puts on the clipboard.
- `title?: string` File name or language, shown in the bar.
- `logo?: ReactNode` A small logo before the title.
- `highlight?: number[]` Lines to look at, counted from 1.
- `notes?: { line: number; text: string }[]` What the agent has to say about a line, counted from 1.
- `children?: ReactNode` Markup of the same code from your own highlighter, for example Shiki. It replaces the built-in colors, line numbers and notes.

## Good to know

- The built-in colors cover the languages people paste most. Pass children to use your own highlighter.
- Line numbers are drawn, so they never end up on the clipboard.
