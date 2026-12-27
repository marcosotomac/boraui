"use client";

import { useEffect } from "react";
import { playSound, type SoundName } from "./ui-sound";

export type TouchFeelProps = {
  /** Also plays a very soft sound. It’s the only feel a trackpad or a mouse can have. */
  sound?: boolean;
  /** Parts of the page that answer on their own, as a CSS selector. */
  skip?: string;
};

/** How each thing feels, in milliseconds of buzz and rest. */
const buzz = { key: [6], tap: [9], tick: [4], on: [7, 26, 13], off: [9], done: [10, 44, 10, 44, 22], wrong: [26, 46, 26] } satisfies Record<string, number[]>;
export type Feel = keyof typeof buzz;
const voice: Record<Feel, SoundName> = { key: "type", tap: "tap-soft", tick: "tick", on: "switch-on", off: "switch-off", done: "success", wrong: "limit" };

let knob: HTMLLabelElement | undefined;

/** Makes the phone answer. Call it from a press: browsers ignore it otherwise. */
export function feel(kind: Feel = "tap") {
  if (typeof navigator === "undefined" || !matchMedia("(pointer: coarse)").matches) return;
  if (navigator.vibrate) { navigator.vibrate(buzz[kind]); return; }
  // Safari has no vibration, but its own switch does click under the finger
  if (!knob) {
    knob = document.createElement("label");
    knob.ariaHidden = "true";
    knob.style.display = "none";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    input.tabIndex = -1;
    knob.append(input);
    document.head.append(knob);
  }
  knob.click();
}

const PRESS = "a[href], button, summary, label, select, [role=button], [role=option], [role=menuitem], [role=tab], [role=radio]";

/** Put it once in your layout, and everything people press answers: a buzz on phones, and a soft click if you want it. */
export function TouchFeel({ sound = false, skip }: TouchFeelProps) {
  useEffect(() => {
    let last = 0;
    const answer = (kind: Feel, target: EventTarget | null) => {
      if (!(target instanceof Element) || knob?.contains(target) || (skip && target.closest(skip))) return;
      const now = performance.now();
      // A label and its input are one press, and a slider can't buzz all the time
      if (now - last < 45) return;
      last = now;
      feel(kind);
      if (sound) void playSound(voice[kind], { volume: kind === "tick" ? 0.12 : 0.22 });
    };
    const press = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!event.isTrusted || !target.closest?.(PRESS) || target.closest("[aria-disabled=true]")) return;
      if (target.closest("label")?.querySelector("input[type=checkbox]") || target.matches("input[type=checkbox]")) return;
      answer("tap", target);
    };
    const change = (event: Event) => { const input = event.target as HTMLInputElement; if (event.isTrusted && input.type === "checkbox") answer(input.checked ? "on" : "off", input); };
    const slide = (event: Event) => { if ((event.target as HTMLInputElement).type === "range") answer("tick", event.target); };
    addEventListener("click", press, true);
    addEventListener("change", change, true);
    addEventListener("input", slide, true);
    return () => { removeEventListener("click", press, true); removeEventListener("change", change, true); removeEventListener("input", slide, true); };
  }, [sound, skip]);
  return null;
}
