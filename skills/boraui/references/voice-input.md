# Voice Input

Type, or press the microphone and see your voice become words.

- **Use it when:** People can say what they need, then correct it before sending.
- **Not when:** It is a live spoken conversation. This one only writes what it hears.

```bash
npx shadcn@latest add marcosotomac/boraui/voice-input
```

```tsx
import { VoiceInput } from "@/components/boraui/voice-input";

<VoiceInput
  onListen={(heard, level) => {
    const session = startSpeechToText({ onText: heard, onVolume: level });
    return () => session.stop();
  }}
  onSend={send}
/>
```

## Props

- `onSend: (text: string) => void | Promise<void>` Return a promise: if it rejects, the text comes back.
- `onListen: (heard: (text: string) => void, level: (volume: number) => void) => () => void` Start listening with your own speech to text. Call heard with all the words so far and level with the volume from 0 to 1. Return a function that stops.
- `busy?: boolean` The answer is on its way, so sending waits.
- `placeholder?: string`
- `label?: string` Accessible name of the field.

## Good to know

- It never touches the microphone. Bring your own speech to text and call heard and level.
- What was already written stays, and the voice is added after it.
- Escape or the button stops listening. Nothing is sent on its own.
