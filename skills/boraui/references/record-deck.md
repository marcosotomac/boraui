# Record Deck

A run pressed on vinyl. Let it play, push the record back with your hand or put the needle where you want.

- **Use it when:** Going back over something that took time, such as a run, a call or a song.
- **Not when:** People need an exact moment. Use Run Replay.

```bash
npx shadcn@latest add marcosotomac/boraui/record-deck
```

```tsx
import { RecordDeck } from "@/components/boraui/record-deck";

<RecordDeck
  title="Checkout fix"
  length={312}
  marks={[{ at: 0, label: "Read the issue" }, { at: 46, label: "Found the bug", note: "tax.ts, line 88" }]}
  onMove={(second) => seek(second)}
>
  <AiLogo brand="claude-code" size={26} />
</RecordDeck>
```

## Props

- `title: string` What is on the record.
- `length: number` How long it lasts, in seconds.
- `marks: RecordMark[]` The moments that matter, in order. Each one leaves a wider groove.
- `children?: ReactNode` Printed in the middle, such as a logo.
- `paper?: string` Color of the paper in the middle, such as #b5452b.
- `speed?: number` Seconds that pass in each second of play.
- `onMove?: (second: number) => void` Called while it moves, with the second under the needle.
- `sound?: boolean` The rub of the needle when you move the record by hand.

## Types

```ts
export type RecordMark = { at: number; label: string; note?: string };
```

## Good to know

- It doesn’t play audio. Connect yours with onMove.
- The record is a slider: the arrows move a second, Page Up and Page Down a tenth, and space plays.
- The rub of the needle is made in the browser, and only while a hand moves it.
