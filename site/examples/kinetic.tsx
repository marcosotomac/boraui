"use client";

import { useEffect, useState } from "react";
import { Button } from "../../registry/boraui/button";
import { ContextFold } from "../../registry/boraui/context-fold";
import { IllustrationBeacon } from "../../registry/boraui/illustration-beacon";
import { IllustrationCourier } from "../../registry/boraui/illustration-courier";
import { IllustrationGarden } from "../../registry/boraui/illustration-garden";
import { ReasoningBloom, type ReasoningBloomProps } from "../../registry/boraui/reasoning-bloom";
import { SegmentedControl } from "../../registry/boraui/segmented-control";
import { VoiceSession } from "../../registry/boraui/voice-session";
import type { Examples } from "./shared";

type Phase = ReasoningBloomProps["phase"];

function Bloom() {
  const [phase, change] = useState<Phase>("thinking");
  return (
    <div className="bloom-study">
      <ReasoningBloom phase={phase} size={204} />
      <SegmentedControl<Phase> label="Agent activity" options={[
        { value: "idle", label: "Rest" }, { value: "listening", label: "Listen" },
        { value: "thinking", label: "Think" }, { value: "speaking", label: "Speak" },
      ]} value={phase} onChange={change} />
    </div>
  );
}

function Fold() {
  const [compact, setCompact] = useState(false);
  return (
    <div className="center" style={{ width: "100%" }}>
      <ContextFold compact={compact} summary="One memory saved" label="18 messages · 3 tool calls" />
      <Button variant="secondary" onClick={() => setCompact(!compact)}>{compact ? "Unfold history" : "Compact context"}</Button>
    </div>
  );
}

const conversation = [
  { phase: "idle", text: "Try a sample conversation. Your microphone stays off." },
  { phase: "listening", text: "“What changed in the last release?”", delay: 2600 },
  { phase: "thinking", text: "Checking the release notes…", delay: 2400 },
  { phase: "speaking", text: "You can now interrupt a reply and pick up where you left off.", delay: 4600 },
  { phase: "idle", text: "Session ended. Start again to replay." },
] as const;

export function useVoiceDemo() {
  const [index, setIndex] = useState(0);
  const turn = conversation[index];
  useEffect(() => {
    if (!("delay" in turn)) return;
    const timer = setTimeout(() => setIndex(index + 1), turn.delay);
    return () => clearTimeout(timer);
  }, [index, turn]);

  return { agent: "Echo", phase: turn.phase, transcript: turn.text,
    onStart: () => setIndex(1), onEnd: () => setIndex(conversation.length - 1), onInterrupt: () => setIndex(1) };
}

function Voice() {
  const session = useVoiceDemo();
  return <VoiceSession {...session} />;
}

export const kinetic: Examples = {
  "illustration-courier": [["Tap to change the sky", <IllustrationCourier />], ["Daybreak", <IllustrationCourier initialSky="dawn" />]],
  "illustration-beacon": [["Follow the light", <IllustrationBeacon />], ["At rest", <IllustrationBeacon initialLight={false} />]],
  "illustration-garden": [["Choose an app", <IllustrationGarden />], ["Developer tools", <IllustrationGarden apps={["github", "linear", "figma"]} />]],
  "reasoning-bloom": [["Change the agent’s state", <Bloom />], ["Listening", <ReasoningBloom phase="listening" />]],
  "context-fold": [["Compact and restore", <Fold />]],
  "voice-session": [["Simulated conversation, no microphone", <Voice />]],
};
