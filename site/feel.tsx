"use client";

import { useEffect, useState } from "react";
import { Button } from "../registry/boraui/button";
import { TouchFeel } from "../registry/boraui/touch-feel";
import { playSound } from "../registry/boraui/ui-sound";

const KEY = "bora.feel";

/** Everything on the site answers when you press it. This switch adds a soft click, and stays off until someone wants it. */
export function Feel() {
  const [sound, setSound] = useState(false);
  useEffect(() => setSound(localStorage.getItem(KEY) === "1"), []);
  return (
    <>
      <TouchFeel sound={sound} skip=".sounds, .feels, .bora-keys, .feel-toggle" />
      <Button variant="ghost" className="feel-toggle" aria-pressed={sound} aria-label="Soft clicks" title={sound ? "Soft clicks are on" : "Soft clicks are off"}
        onClick={() => { const next = !sound; setSound(next); localStorage.setItem(KEY, next ? "1" : "0"); void playSound(next ? "switch-on" : "switch-off", { volume: 0.35 }); }}
        icon={<svg className="feel-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 20v-8.5a2.5 2.5 0 0 1 5 0V20Z" /><path className="feel-glyph__near" d="M6 12.5a5.5 5.5 0 0 1 11 0" /><path className="feel-glyph__far" d="M2.5 12.5a9 9 0 0 1 18 0" /></svg>} />
    </>
  );
}
