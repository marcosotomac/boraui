# Composer

Where people ask. It carries the model, the freedom of the agent, the voice, the folder and the apps without getting in the way.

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
  autonomy={{ options: levels, value: level, onChange: setLevel }}
  models={{ options: models, value: model, onChange: setModel }}
  folders={{ options: folders, value: folder, onChange: setFolder }}
  apps={{ logos: connected, onClick: openApps }}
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
- `actions?: MenuItem[]` More entries for the plus button, after files.
- `autonomy?: { options: ComposerChoice[]; value: string; onChange: (id: string) => void }` How far the agent may go alone, from asking always to full freedom. Drawn as one, two or three gusts.
- `models?: { options: ComposerChoice[]; value: string; onChange: (id: string) => void }` Who answers. Give each model its real logo.
- `onDictate?: (heard: (text: string, final: boolean) => void) => () => void` Starts your speech to text and returns how to stop it. Call `heard` with each result: partial words show in gray until one is final.
- `folders?: { options: ComposerChoice[]; value?: string; onChange: (id: string | undefined) => void; label?: string }` Where the agent works, under the message.
- `apps?: { logos: ReactNode[]; label?: string; onClick: () => void }` Logos of the connected apps, under the message.
- `tools?: ReactNode` Your own controls on the left of the bar.
- `autoFocus?: boolean`

## Types

```ts
// from "@/components/boraui/menu"
export type MenuItem =
  | "separator"
  | {
      label: string;
      description?: string;
      icon?: ReactNode;
      /** Shown on the right. The menu doesn't listen for it. */
      shortcut?: string;
      /** Set it on every item of a single choice, such as a model picker. */
      checked?: boolean;
      danger?: boolean;
      disabled?: boolean;
      onSelect: () => void;
    };

export type ComposerChoice = {
  id: string;
  name: string;
  description?: string;
  /** A logo or an icon, 16 to 18 pixels wide. */
  logo?: ReactNode;
};
```

## Good to know

- Only onSend is required. Each part shows up when you pass its data.
- Enter sends, Shift Enter adds a line, and confirming a word in Japanese, Chinese or Korean doesn’t send.
- The draft clears at once. A failed send restores it if nobody typed in the meantime.
- onDictate never touches the microphone. Connect it to your own speech to text.
