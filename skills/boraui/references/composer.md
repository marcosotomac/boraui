# Composer

A message box with attachments, stop and a draft that survives a failed send.

- **Use it when:** People write to an assistant or to each other.
- **Not when:** It is a search or a single field in a form. Use Text Field.

```bash
npx shadcn@latest add marcosotomac/boraui/composer
```

```tsx
import { Composer } from "@/components/boraui/composer";

<Composer
  onSend={({ text, files }) => send(text, files)}
  busy={status === "streaming"}
  onStop={stop}
  accept="image/*,.pdf"
/>
```

## Props

- `onSend: (message: { text: string; files: File[] }) => void | Promise<void>` Return a promise that settles once the message is accepted. If it rejects, an untouched draft comes back.
- `busy?: boolean` An answer is being written: Send becomes Stop. Typing the next message still works.
- `onStop?: () => void`
- `placeholder?: string`
- `label?: string` Accessible name of the text field.
- `accept?: string` Turns on attachments by button, paste and drop. Same syntax as an input: "image/*,.pdf".
- `maxFiles?: number`
- `tools?: ReactNode` Controls on the left of the bar, for example a model menu.
- `autoFocus?: boolean`

## Good to know

- Enter sends, Shift Enter adds a line, and confirming a word in Japanese, Chinese or Korean doesn't send.
- The draft clears at once. A failed send restores it only if you have not started a new draft.
- accept is checked in the browser only. Validate files on the server too.
