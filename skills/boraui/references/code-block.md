# Code Block

Code with copy and wrap, ready for your highlighter.

- **Use it when:** Showing code or terminal output people may copy.
- **Not when:** Showing what changed. Use File Diff.

```bash
npx shadcn@latest add marcosotomac/boraui/code-block
```

```tsx
import { CodeBlock } from "@/components/boraui/code-block";

<CodeBlock title="checkout.ts" code={code} />
```

## Props

- `code: string` The raw code. This is what Copy puts on the clipboard.
- `title?: string` File name or language, shown in the bar.
- `children?: ReactNode` Highlighted markup of the same code, for example from Shiki. Plain text without it.
