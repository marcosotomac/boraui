"use client";

import { AppShell, type AppShellProps } from "./app-shell";
import { VoiceSession, type VoiceSessionProps } from "./voice-session";

export type VoiceScreenProps = {
  shell: Omit<AppShellProps, "children">;
  session: VoiceSessionProps;
  /** Finalized turns in chronological order. */
  turns: { id: string; speaker: string; text: string }[];
};

export function VoiceScreen({ shell, session, turns }: VoiceScreenProps) {
  return (
    <AppShell {...shell}>
      <style href="bora-voice-screen" precedence="default">{css}</style>
      <div className="bora-voice-screen">
        <VoiceSession {...session} />
        <div className="bora-voice-screen__notes" role="log" aria-label="Transcript">
          {turns.map((turn) => <p key={turn.id}><strong>{turn.speaker}</strong>{turn.text}</p>)}
        </div>
      </div>
    </AppShell>
  );
}

const css = `
.bora-voice-screen { width: min(100%, 600px); margin: auto; display: grid; grid-template-columns: minmax(0,1fr); justify-items: center; align-content: center; gap: 24px; padding: 24px 16px; min-height: 100%; box-sizing: border-box; }
.bora-voice-screen > .bora-voice { box-shadow: none; }
.bora-voice-screen__notes { width: 100%; max-height: 220px; overflow: auto; }
.bora-voice-screen__notes p { margin: 0; display: grid; grid-template-columns: minmax(60px, 20%) minmax(0,1fr); gap: 10px; padding: 12px 0; line-height: 1.6; overflow-wrap: anywhere; border-top: 1px solid color-mix(in srgb, currentColor 10%, transparent); }
.bora-voice-screen__notes strong { font-weight: 550; }
`;
