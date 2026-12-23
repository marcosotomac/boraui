# Token Stream

Newly streamed text chunks settle softly into focus without disturbing earlier words.

- **Use it when:** Live assistant prose arrives chunk by chunk.
- **Not when:** The full text is already static. Use Text Reveal or plain text.

```bash
npx shadcn@latest add marcosotomac/boraui/token-stream
```

```tsx
import { TokenStream } from "@/components/boraui/token-stream";

<TokenStream text={streamedText} streaming={status === "streaming"} />
```

## Props

- `text: string` Text emitted so far. New characters fade in without disturbing earlier text.
- `streaming?: boolean` Shows a calm trailing wind bar while more tokens are arriving.

## Good to know

- Folds older chunks automatically so long responses keep a shallow DOM.
- Instant with no blur or pulsing cursor when prefers-reduced-motion is set.
