"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type UiSoundProps = {
  /** What makes the sound: a button, a card or a whole list. */
  children: ReactNode;
  /** Played when it is pressed, also with the keyboard. */
  press?: SoundName;
  /** Played when the mouse comes in. Browsers only allow it after the first press on the page. */
  hover?: SoundName;
  /** From 0 to 1. */
  volume?: number;
  className?: string;
};

/** Gives what it wraps a sound. Every sound is made in the browser, so there are no files to load. */
export function UiSound({ children, press, hover, volume, className }: UiSoundProps) {
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const box = root.current;
    if (!box) return;
    // Ready before it is needed, so the first one is on time too
    for (const name of [press, hover]) if (name) void renderSound(name);
    const click = (event: MouseEvent) => { if (press && !(event.target as HTMLElement).closest(":disabled")) playSound(press, { volume }); };
    const enter = (event: PointerEvent) => { if (hover && event.pointerType === "mouse") playSound(hover, { volume }); };
    box.addEventListener("click", click);
    box.firstElementChild?.addEventListener("pointerenter", enter as EventListener);
    const inner = box.firstElementChild;
    return () => { box.removeEventListener("click", click); inner?.removeEventListener("pointerenter", enter as EventListener); };
  }, [press, hover, volume]);
  return <span ref={root} className={className} style={{ display: "contents" }}>{children}</span>;
}

const MUTED = "bora.muted";
const RATE = 44100;
let speaker: AudioContext | undefined;
const ready = new Map<SoundName, Promise<AudioBuffer>>();

/** Whether this person turned the sounds off. */
export function soundsMuted() {
  try { return localStorage.getItem(MUTED) === "1"; } catch { return false; }
}
/** Turns every sound off or on, and remembers it. */
export function muteSounds(muted: boolean) {
  try { localStorage.setItem(MUTED, muted ? "1" : "0"); } catch { /* Private windows forget it */ }
}

/** Plays a sound now, from the left (side -1) to the right (side 1). Returns how long it lasts in seconds, or 0 if it can't be heard. */
export function playSound(name: SoundName, { volume = 0.6, pitch = 1, side = 0 }: { volume?: number; pitch?: number; side?: number } = {}): Promise<number> {
  return sound(name, volume, pitch, side);
}
async function sound(name: SoundName, volume: number, pitch: number, side: number) {
  if (typeof AudioContext === "undefined" || soundsMuted()) return 0;
  // Without a press on the page the browser would hold it and play it late
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return 0;
  speaker ??= new AudioContext({ latencyHint: "interactive" });
  if (speaker.state === "suspended") await speaker.resume();
  const buffer = await renderSound(name);
  const source = speaker.createBufferSource(), level = speaker.createGain();
  source.buffer = buffer;
  source.playbackRate.value = pitch;
  level.gain.value = Math.min(1, Math.max(0, volume));
  if (side && speaker.createStereoPanner) {
    const place = speaker.createStereoPanner();
    place.pan.value = Math.min(1, Math.max(-1, side));
    source.connect(level).connect(place).connect(speaker.destination);
  } else source.connect(level).connect(speaker.destination);
  source.start();
  return buffer.duration / pitch;
}

/** Makes a sound once and keeps it. Useful to draw its wave or save it as a file. */
export function renderSound(name: SoundName): Promise<AudioBuffer> {
  let made = ready.get(name);
  if (!made) ready.set(name, (made = compose(sounds[name])));
  return made;
}

async function compose({ long, play, close }: Sound) {
  const room = new OfflineAudioContext(1, Math.ceil(RATE * long), RATE);
  const out = room.createGain(), air = room.createConvolver(), wet = room.createGain();
  // A small wooden room, so nothing sounds like it was born inside a chip
  const echo = room.createBuffer(1, RATE * 0.34, RATE), drops = echo.getChannelData(0), chance = dice(9);
  for (let i = 0; i < drops.length; i++) drops[i] = (chance() * 2 - 1) * (1 - i / drops.length) ** 4 * 0.5;
  air.buffer = echo;
  // What is under your hand is heard from so near that the room barely answers
  wet.gain.value = close ? 0.03 : 0.16;
  out.connect(room.destination);
  out.connect(air).connect(wet).connect(room.destination);
  play(instruments(room, out));
  const made = await room.startRendering();
  const data = made.getChannelData(0), fade = Math.min(data.length, RATE * 0.03);
  let top = 0;
  for (const value of data) top = Math.max(top, Math.abs(value));
  for (let i = 0; i < data.length; i++) data[i] *= (0.82 / (top || 1)) * Math.min(1, (data.length - i) / fade);
  return made;
}

/** The same chance every time, so a sound never changes between visits. */
function dice(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
}

type Kit = ReturnType<typeof instruments>;
type Sound = { family: string; use: string; long: number; close?: boolean; play: (kit: Kit) => void };

function instruments(room: OfflineAudioContext, out: AudioNode) {
  const hiss = room.createBuffer(1, RATE * 2, RATE), grains = hiss.getChannelData(0), chance = dice(42);
  for (let i = 0; i < grains.length; i++) grains[i] = chance() * 2 - 1;

  /** One pure voice that can slide, with a soft start and a natural end. */
  function tone(from: number, at: number, long: number, loud: number, { to = from, soft = 0.003, shape = "sine" as OscillatorType } = {}) {
    const voice = room.createOscillator(), level = room.createGain();
    voice.type = shape;
    voice.frequency.setValueAtTime(from, at);
    if (to !== from) voice.frequency.exponentialRampToValueAtTime(to, at + long * 0.8);
    level.gain.setValueAtTime(0.0001, at);
    level.gain.exponentialRampToValueAtTime(loud, at + soft);
    level.gain.exponentialRampToValueAtTime(0.0001, at + soft + long);
    voice.connect(level).connect(out);
    voice.start(at);
    voice.stop(at + soft + long + 0.02);
  }
  /** Air through a gap: wind, paper, sand. */
  function air(from: number, at: number, long: number, loud: number, { to = from, tight = 1, swell = 0.3, kind = "bandpass" as BiquadFilterType } = {}) {
    const source = room.createBufferSource(), gap = room.createBiquadFilter(), level = room.createGain();
    source.buffer = hiss;
    source.loop = true;
    gap.type = kind;
    gap.Q.value = tight;
    gap.frequency.setValueAtTime(from, at);
    gap.frequency.exponentialRampToValueAtTime(to, at + long);
    level.gain.setValueAtTime(0.0001, at);
    level.gain.exponentialRampToValueAtTime(loud, at + Math.max(0.001, long * swell));
    level.gain.exponentialRampToValueAtTime(0.0001, at + long);
    source.connect(gap).connect(level).connect(out);
    source.start(at, (at * 0.7) % 1);
    source.stop(at + long + 0.02);
  }
  /** Things that ring have several voices at once, and the high ones die first. */
  const ring = (parts: [number, number, number][]) => (note: number, at = 0, loud = 0.5, long = 1) => {
    for (const [times, share, last] of parts) if (note * times < 16000) tone(note * times, at, last * long, loud * share, { soft: 0.0015 });
  };
  const marimba = ring([[1, 1, 0.42], [3.93, 0.24, 0.13], [9.2, 0.07, 0.05]]);
  const glass = ring([[1, 0.8, 0.9], [2.76, 0.32, 0.5], [5.4, 0.17, 0.28], [8.93, 0.08, 0.15]]);
  const bell = ring([[0.5, 0.35, 1.5], [1, 0.8, 1.2], [1.19, 0.3, 0.9], [2, 0.34, 0.7], [2.74, 0.2, 0.45], [4.1, 0.1, 0.25]]);
  const string = ring([[1, 0.8, 0.62], [2.002, 0.42, 0.42], [3.006, 0.24, 0.27], [4.01, 0.13, 0.18], [5.02, 0.08, 0.12]]);
  const steel = ring([[1, 0.5, 0.3], [1.51, 0.4, 0.24], [2.33, 0.34, 0.18], [3.87, 0.22, 0.12], [6.12, 0.13, 0.08]]);
  /** A knuckle on a board. */
  function wood(note: number, at = 0, loud = 0.6) {
    tone(note, at, 0.055, loud, { to: note * 0.72, soft: 0.001 });
    tone(note * 2.42, at, 0.026, loud * 0.42, { soft: 0.001 });
    air(note * 5, at, 0.014, loud * 0.5, { tight: 1.4, swell: 0.08 });
  }
  /** A key: down, and a lighter up. */
  function key(note: number, at = 0, loud = 0.5) {
    air(note * 3.4, at, 0.012, loud, { tight: 0.9, swell: 0.05 });
    tone(note, at, 0.034, loud * 0.6, { to: note * 0.6, soft: 0.001 });
    air(note * 5.2, at + 0.052, 0.009, loud * 0.4, { tight: 1.2, swell: 0.05 });
  }
  /**
   * Two hard things that touch. Each part of what they are made of answers with
   * its own voice: how high, how many milliseconds it lasts, how loud and how rough.
   */
  function strike(at: number, loud: number, parts: [number, number, number, number][], seed = 1) {
    const order = dice(seed * 7919), made = room.createBuffer(1, Math.ceil(RATE * 0.12), RATE), data = made.getChannelData(0);
    for (const [high, last, share, rough] of parts) {
      const turn = order() * Math.PI * 2, pull = Math.min(1, (high * 1.6) / RATE);
      let grit = 0;
      for (let i = 0; i < data.length; i++) {
        const now = i / RATE;
        grit += (order() * 2 - 1 - grit) * pull;
        const voice = Math.sin(2 * Math.PI * high * now + turn) * (1 - rough) + Math.sin(2 * Math.PI * high * now) * grit * rough * 6;
        data[i] += voice * share * loud * Math.exp((-now * 1000) / last) * Math.min(1, now / 0.00025);
      }
    }
    const source = room.createBufferSource();
    source.buffer = made;
    source.connect(out);
    source.start(at);
  }
  /** Fibres that bend one after another. */
  function paper(at: number, long: number, loud: number, bright = 3600) {
    const order = dice(Math.round(bright + long * 1000));
    air(bright, at, long, loud * 0.3, { tight: 0.6, to: bright * 0.7 });
    for (let i = 0; i < long * 90; i++) air(bright * (0.6 + order()), at + order() * long, 0.006 + order() * 0.016, loud * (0.2 + order() * 0.55), { tight: 1.6, swell: 0.1 });
  }
  /** A bubble that pops: the smaller, the higher. */
  const drop = (note: number, at = 0, loud = 0.5, long = 0.09) => tone(note, at, long, loud, { to: note * 2.1, soft: 0.004 });
  return { tone, air, marimba, glass, bell, string, steel, wood, key, strike, paper, drop };
}

// Notes in hertz
const [G3, A3, C4, D4, E4, G4, A4, C5, D5, E5, G5, A5, C6, D6, E6, G6] = [196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568];

const sounds = {
  // Agents
  "agent-wake": { family: "Agents", use: "The agent starts", long: 1.1, play: ({ string, air }) => { air(300, 0, 0.4, 0.06, { to: 1500 }); string(G4, 0.06, 0.4); string(D5, 0.17, 0.42); string(A5, 0.29, 0.34, 1.2); } },
  "agent-think": { family: "Agents", use: "It is thinking, in a loop", long: 1.2, play: ({ marimba }) => { [E4, G4, D4, A4].forEach((note, i) => marimba(note, i * 0.26, 0.34 - i * 0.03, 0.8)); } },
  "agent-tool": { family: "Agents", use: "It picks up a tool", long: 0.4, play: ({ steel, wood }) => { wood(420, 0, 0.4); steel(1180, 0.045, 0.3, 0.7); } },
  "agent-handoff": { family: "Agents", use: "One agent passes work to another", long: 0.8, play: ({ string, air }) => { string(D5, 0, 0.42, 0.6); air(700, 0.05, 0.24, 0.09, { to: 2600, swell: 0.6 }); string(A4, 0.27, 0.42, 0.9); } },
  "agent-ask": { family: "Agents", use: "It needs your answer", long: 1, play: ({ marimba, glass }) => { marimba(D5, 0, 0.45); marimba(D5, 0.13, 0.34); glass(G5, 0.28, 0.34, 0.7); } },
  "agent-done": { family: "Agents", use: "The run finished well", long: 1.4, play: ({ string, glass }) => { [G4, C5, E5].forEach((note, i) => string(note, i * 0.085, 0.4)); glass(C6, 0.27, 0.32, 1); } },
  "agent-stop": { family: "Agents", use: "You stopped it", long: 0.6, play: ({ string, wood }) => { string(E4, 0, 0.42, 0.32); string(A3, 0.1, 0.46, 0.4); wood(150, 0.1, 0.5); } },
  "approve": { family: "Agents", use: "You say yes", long: 0.9, play: ({ wood, marimba }) => { wood(240, 0, 0.7); marimba(G4, 0.05, 0.4); marimba(D5, 0.13, 0.46, 1.2); } },
  "decline": { family: "Agents", use: "You say no", long: 0.5, play: ({ wood, marimba }) => { wood(210, 0, 0.6); marimba(E4, 0.045, 0.36, 0.6); marimba(C4, 0.14, 0.36, 0.7); } },
  // Taps
  "tap": { family: "Taps", use: "Any button", long: 0.18, play: ({ wood }) => wood(520, 0, 0.6) },
  "tap-soft": { family: "Taps", use: "A quiet button", long: 0.18, play: ({ tone }) => tone(330, 0, 0.07, 0.5, { to: 210, soft: 0.004 }) },
  "tap-glass": { family: "Taps", use: "A clear button", long: 0.4, play: ({ glass }) => glass(1760, 0, 0.4, 0.28) },
  "tap-stone": { family: "Taps", use: "A heavy button", long: 0.22, play: ({ wood, tone }) => { wood(880, 0, 0.4); tone(120, 0, 0.08, 0.6, { to: 70, soft: 0.001 }); } },
  "tap-steel": { family: "Taps", use: "A precise button", long: 0.3, play: ({ steel }) => steel(1640, 0, 0.4, 0.42) },
  "brush": { family: "Taps", use: "The cursor passes over", long: 0.14, play: ({ air }) => air(2600, 0, 0.07, 0.4, { to: 3600, tight: 1.2 }) },
  "tick": { family: "Taps", use: "The cursor changes row", long: 0.1, play: ({ air, tone }) => { air(4200, 0, 0.008, 0.5, { tight: 2, swell: 0.05 }); tone(1900, 0, 0.012, 0.3, { soft: 0.0008 }); } },
  // Switches
  "switch-on": { family: "Switches", use: "Turn something on", long: 0.3, play: ({ key, tone }) => { key(700, 0, 0.5); tone(620, 0.03, 0.1, 0.34, { to: 930 }); } },
  "switch-off": { family: "Switches", use: "Turn something off", long: 0.3, play: ({ key, tone }) => { key(560, 0, 0.5); tone(760, 0.03, 0.1, 0.3, { to: 430 }); } },
  "check": { family: "Switches", use: "Tick a box", long: 0.3, play: ({ wood, marimba }) => { wood(640, 0, 0.36); marimba(A5, 0.03, 0.36, 0.42); } },
  "uncheck": { family: "Switches", use: "Untick a box", long: 0.25, play: ({ wood, marimba }) => { wood(480, 0, 0.36); marimba(E5, 0.03, 0.28, 0.32); } },
  "notch": { family: "Switches", use: "A slider passes a step", long: 0.1, play: ({ wood }) => wood(980, 0, 0.5) },
  "limit": { family: "Switches", use: "A slider reaches the end", long: 0.24, play: ({ wood, tone }) => { wood(310, 0, 0.6); tone(95, 0, 0.1, 0.5, { to: 60 }); } },
  "lock": { family: "Switches", use: "Something is now locked", long: 0.4, play: ({ steel, wood }) => { steel(940, 0, 0.26, 0.3); wood(280, 0.085, 0.7); steel(620, 0.088, 0.3, 0.5); } },
  // Messages
  "send": { family: "Messages", use: "A message leaves", long: 0.5, play: ({ air, tone }) => { air(500, 0, 0.26, 0.34, { to: 4200, tight: 0.9, swell: 0.55 }); tone(390, 0, 0.16, 0.4, { to: 880, soft: 0.01 }); } },
  "receive": { family: "Messages", use: "A message arrives", long: 0.6, play: ({ marimba }) => { marimba(E5, 0, 0.42, 0.7); marimba(A5, 0.085, 0.42, 1); } },
  "type": { family: "Messages", use: "A letter", long: 0.12, play: ({ key }) => key(520, 0, 0.6) },
  "type-space": { family: "Messages", use: "The space bar", long: 0.16, play: ({ key, wood }) => { key(300, 0, 0.6); wood(190, 0.004, 0.3); } },
  "type-enter": { family: "Messages", use: "The enter key", long: 0.2, play: ({ key, wood }) => { key(380, 0, 0.7); wood(240, 0.004, 0.44); wood(330, 0.07, 0.16); } },
  "mention": { family: "Messages", use: "Someone names you", long: 0.8, play: ({ glass, marimba }) => { marimba(G5, 0, 0.4, 0.6); glass(D6, 0.09, 0.3, 0.6); } },
  "voice-open": { family: "Messages", use: "It starts to listen", long: 0.5, play: ({ tone, drop }) => { drop(420, 0, 0.4, 0.1); tone(840, 0.09, 0.2, 0.3, { soft: 0.012 }); } },
  "voice-close": { family: "Messages", use: "It stops listening", long: 0.5, play: ({ tone }) => { tone(840, 0, 0.1, 0.32, { soft: 0.008 }); tone(620, 0.09, 0.18, 0.34, { to: 400, soft: 0.01 }); } },
  // Desk. The finger lands first, then the cap meets the metal
  "key-down": { family: "Desk", use: "A laptop key goes down", long: 0.13, close: true, play: ({ strike }) => { strike(0, 0.16, [[2300, 1.6, 0.7, 0.9], [900, 3, 0.5, 0.7]], 3); strike(0.006, 0.6, [[215, 11, 0.2, 0.25], [390, 8, 0.3, 0.35], [760, 6, 0.36, 0.5], [1240, 4.6, 0.52, 0.55], [2150, 3, 0.62, 0.6], [3600, 2, 0.6, 0.7], [6200, 1.1, 0.44, 0.8]], 5); } },
  "key-up": { family: "Desk", use: "The key comes back", long: 0.1, close: true, play: ({ strike }) => { strike(0, 0.6, [[520, 5, 0.3, 0.4], [1080, 4, 0.42, 0.5], [1850, 3, 0.55, 0.6], [3050, 2, 0.5, 0.8], [4900, 1.2, 0.36, 0.95]], 11); strike(0.0045, 0.2, [[1500, 2.4, 0.6, 0.7], [2700, 1.5, 0.5, 0.8]], 12); } },
  "key-space": { family: "Desk", use: "The space bar", long: 0.17, close: true, play: ({ strike }) => { strike(0, 0.14, [[1900, 1.8, 0.7, 0.9]], 21); strike(0.006, 0.6, [[165, 15, 0.3, 0.2], [295, 11, 0.42, 0.3], [560, 8, 0.44, 0.45], [980, 6, 0.5, 0.5], [1700, 3.8, 0.54, 0.6], [2900, 2.3, 0.5, 0.7]], 22); strike(0.0105, 0.26, [[340, 8, 0.4, 0.3], [1150, 4.5, 0.5, 0.6], [2300, 2.2, 0.36, 0.8]], 23); } },
  "key-return": { family: "Desk", use: "The return key", long: 0.15, close: true, play: ({ strike }) => { strike(0, 0.15, [[2100, 1.7, 0.7, 0.9]], 31); strike(0.006, 0.6, [[185, 13, 0.24, 0.2], [335, 9, 0.36, 0.3], [650, 7, 0.42, 0.45], [1090, 5, 0.52, 0.5], [1900, 3.2, 0.58, 0.6], [3200, 2, 0.54, 0.7]], 32); strike(0.0085, 0.16, [[900, 4, 0.6, 0.6], [2500, 2, 0.4, 0.8]], 33); } },
  "mouse-down": { family: "Desk", use: "A glass mouse clicks", long: 0.13, close: true, play: ({ strike }) => { strike(0, 0.6, [[240, 11, 0.34, 0.2], [640, 6, 0.36, 0.35], [1580, 5, 0.52, 0.3], [2650, 3.4, 0.6, 0.45], [3850, 2.4, 0.66, 0.5], [6400, 1.1, 0.42, 0.85]], 41); strike(0.0026, 0.24, [[1720, 4, 0.5, 0.4], [4300, 1.6, 0.6, 0.7]], 42); } },
  "mouse-up": { family: "Desk", use: "The mouse lets go", long: 0.11, close: true, play: ({ strike }) => { strike(0, 0.6, [[330, 7, 0.2, 0.25], [820, 4.5, 0.28, 0.4], [1950, 4, 0.5, 0.35], [3150, 2.8, 0.62, 0.45], [4650, 1.9, 0.62, 0.55], [7300, 0.9, 0.36, 0.9]], 51); strike(0.002, 0.18, [[2300, 2.6, 0.5, 0.5]], 52); } },
  // Notices
  "notice": { family: "Notices", use: "Something new, no hurry", long: 1.2, play: ({ glass }) => { glass(A5, 0, 0.36, 0.8); glass(E6, 0.1, 0.24, 0.9); } },
  "bell": { family: "Notices", use: "Something worth looking at", long: 2, play: ({ bell }) => bell(E5, 0, 0.5) },
  "success": { family: "Notices", use: "It worked", long: 1.1, play: ({ marimba, glass }) => { [C5, E5, G5].forEach((note, i) => marimba(note, i * 0.07, 0.42)); glass(C6, 0.21, 0.24, 0.7); } },
  "warning": { family: "Notices", use: "Take care", long: 0.8, play: ({ string }) => { string(A4, 0, 0.44, 0.5); string(A4, 0.17, 0.44, 0.7); } },
  "error": { family: "Notices", use: "It didn’t work", long: 0.7, play: ({ string, wood }) => { wood(170, 0, 0.5); string(D4, 0, 0.36, 0.45); string(277.2, 0.015, 0.36, 0.5); string(G3, 0.14, 0.4, 0.6); } },
  "offline": { family: "Notices", use: "The connection is lost", long: 0.9, play: ({ tone }) => { [C5, A4, D4].forEach((note, i) => tone(note, i * 0.13, 0.22, 0.4, { to: note * 0.94, soft: 0.01 })); } },
  "online": { family: "Notices", use: "The connection is back", long: 0.9, play: ({ tone }) => { [D4, A4, D5].forEach((note, i) => tone(note, i * 0.11, 0.24, 0.4, { to: note * 1.02, soft: 0.01 })); } },
  // Wind
  "gust": { family: "Wind", use: "A panel comes in", long: 0.8, play: ({ air }) => { air(260, 0, 0.6, 0.6, { to: 1300, tight: 1.6, swell: 0.55 }); air(900, 0.1, 0.42, 0.18, { to: 3000, tight: 2, swell: 0.5 }); } },
  "breeze-out": { family: "Wind", use: "A panel leaves", long: 0.7, play: ({ air }) => air(1500, 0, 0.5, 0.5, { to: 280, tight: 1.5, swell: 0.18 }) },
  "kite-up": { family: "Wind", use: "Something rises", long: 0.9, play: ({ air, string }) => { air(400, 0, 0.55, 0.3, { to: 2600, tight: 2.4, swell: 0.7 }); string(D5, 0.34, 0.22, 0.6); string(A5, 0.42, 0.24, 0.8); } },
  "sail": { family: "Wind", use: "Cloth fills with air", long: 0.6, play: ({ air, tone }) => { air(700, 0, 0.12, 0.5, { to: 240, tight: 0.7, swell: 0.12 }); tone(110, 0.01, 0.16, 0.6, { to: 62, soft: 0.006 }); air(1800, 0.12, 0.3, 0.12, { to: 700, swell: 0.3 }); } },
  "sand": { family: "Wind", use: "Something turns to dust", long: 1.2, play: ({ air, paper }) => { paper(0, 0.8, 0.24, 6200); air(5200, 0, 1, 0.24, { to: 1900, tight: 0.8, swell: 0.3 }); } },
  "chimes": { family: "Wind", use: "A calm moment", long: 2.2, play: ({ glass }) => { [E6, A5, G6, D6, C6].forEach((note, i) => glass(note, i * 0.13 + (i % 2) * 0.04, 0.26 - i * 0.02, 1.2)); } },
  // Paper
  "page": { family: "Paper", use: "Turn a page", long: 0.6, play: ({ paper, air }) => { paper(0, 0.3, 0.36, 3800); air(1200, 0.02, 0.36, 0.2, { to: 3200, swell: 0.6 }); } },
  "fold": { family: "Paper", use: "Put something away", long: 0.5, play: ({ paper, wood }) => { paper(0, 0.13, 0.5, 3000); wood(230, 0.15, 0.3); } },
  "tear": { family: "Paper", use: "Cut or discard", long: 0.6, play: ({ paper }) => { paper(0, 0.42, 0.7, 4600); } },
  "stamp": { family: "Paper", use: "Sign or approve a document", long: 0.5, play: ({ tone, wood, paper }) => { tone(130, 0, 0.12, 0.9, { to: 58, soft: 0.001 }); wood(300, 0, 0.4); paper(0.01, 0.07, 0.24, 2600); wood(420, 0.2, 0.12); } },
  "envelope": { family: "Paper", use: "Close and send a letter", long: 0.7, play: ({ paper, wood, air }) => { paper(0, 0.22, 0.4, 3300); wood(260, 0.27, 0.42); air(900, 0.32, 0.26, 0.2, { to: 3600, swell: 0.7 }); } },
  // Movement
  "pick-up": { family: "Movement", use: "Grab a card", long: 0.24, play: ({ drop, wood }) => { wood(560, 0, 0.24); drop(300, 0.008, 0.4, 0.08); } },
  "put-down": { family: "Movement", use: "Drop a card", long: 0.3, play: ({ wood, tone }) => { wood(260, 0, 0.7); tone(140, 0, 0.09, 0.4, { to: 80 }); } },
  "snap": { family: "Movement", use: "It falls into place", long: 0.24, play: ({ steel, wood }) => { wood(720, 0, 0.5); steel(2100, 0.004, 0.14, 0.4); } },
  "open": { family: "Movement", use: "A menu opens", long: 0.3, play: ({ tone, air }) => { tone(280, 0, 0.12, 0.4, { to: 560, soft: 0.008 }); air(1800, 0, 0.09, 0.12, { to: 3400 }); } },
  "close": { family: "Movement", use: "A menu closes", long: 0.3, play: ({ tone, air }) => { tone(520, 0, 0.11, 0.4, { to: 250, soft: 0.006 }); air(2800, 0, 0.07, 0.1, { to: 1300 }); } },
  "bubble": { family: "Movement", use: "Something small appears", long: 0.22, play: ({ drop }) => drop(480, 0, 0.6, 0.1) },
  "delete": { family: "Movement", use: "It goes to the bin", long: 0.5, play: ({ tone, air, wood }) => { air(2400, 0, 0.16, 0.24, { to: 500 }); tone(400, 0, 0.16, 0.36, { to: 130 }); wood(170, 0.17, 0.5); } },
  "undo": { family: "Movement", use: "It comes back", long: 0.5, play: ({ tone, wood }) => { tone(230, 0, 0.18, 0.36, { to: 620, soft: 0.01 }); wood(560, 0.17, 0.34); } },
  // Money
  "coin": { family: "Money", use: "A payment arrives", long: 0.9, play: ({ steel, glass }) => { steel(2350, 0, 0.3, 0.6); glass(2960, 0.07, 0.34, 0.7); } },
  "paid": { family: "Money", use: "You paid", long: 1.1, play: ({ wood, glass, marimba }) => { wood(300, 0, 0.5); marimba(G5, 0.05, 0.4, 0.6); glass(D6, 0.14, 0.32, 0.9); } },
  "count": { family: "Money", use: "A figure goes up", long: 0.7, play: ({ wood }) => { for (let i = 0; i < 9; i++) wood(640 + i * 46, 0.4 * (i / 9) ** 0.75, 0.22 + i * 0.03); } },
  "receipt": { family: "Money", use: "A receipt comes out", long: 0.8, play: ({ air, paper }) => { for (let i = 0; i < 11; i++) air(2700 + (i % 3) * 260, i * 0.042, 0.026, 0.4, { tight: 3, swell: 0.2 }); paper(0.49, 0.08, 0.7, 4200); } },
} satisfies Record<string, Sound>;

export type SoundName = keyof typeof sounds;
/** Every sound, in order. */
export const soundNames = Object.keys(sounds) as SoundName[];
/** What each sound is for and the family it belongs to. */
export const soundInfo = (name: SoundName) => ({ family: sounds[name].family, use: sounds[name].use, long: sounds[name].long });
