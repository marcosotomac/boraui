# Voice Session

A voice agent that shows when it can hear you and lets you interrupt an answer.

- **Use it when:** You already have audio events and a transcript.
- **Not when:** You need to record or transcribe audio. This is the interface only.

```bash
npx shadcn@latest add marcosotomac/boraui/voice-session
```

```tsx
import { VoiceSession } from "@/components/boraui/voice-session";

<VoiceSession
  agent="Echo"
  phase={session.phase}
  transcript={session.transcript}
  partial={session.streaming}
  onStart={connect}
  onEnd={disconnect}
  onInterrupt={stopReply}
/>
```

## Props

- `agent: string`
- `phase: ReasoningBloomProps["phase"]` Connect to the transport state. The block itself never requests microphone access.
- `transcript?: string` Partial or final transcript of the current turn.
- `partial?: boolean` True until the turn has finished streaming.
- `onStart: () => void`
- `onEnd: () => void`
- `onInterrupt?: () => void` Stop the current response without disconnecting.

## Types

```ts
// from "@/components/boraui/reasoning-bloom"
export type ReasoningBloomProps = {
  /** Drive the flower with events from a voice or text session. */
  phase: "idle" | "listening" | "thinking" | "speaking";
  /** Width and height in pixels. */
  size?: number;
  /** Pass null to hide it alongside a live transcript. */
  label?: string | null;
  className?: string;
};
```

## Good to know

- The demo plays a scripted exchange without using the microphone. Connect your own audio transport in your app.
